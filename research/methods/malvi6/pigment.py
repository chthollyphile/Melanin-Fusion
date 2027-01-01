"""Rebuild color inputs at the delivered 5-bit precision and measure robust word-specific offsets."""

import numpy as np
import torch
from malvi5.dataset import load, read, save, sha
from malvi5.nets import checkpoint
from malvi5.prepare import backbone, color_arrays, color_inputs
from nano2 import grams

from .common import CACHE, REPORT, baseline

TASKS = ("lyrics", "keywords", "d1")
SPLITS = ("train", "validation")


def quantized():
    enc = backbone()
    origin = enc.q.double()
    peak = origin.abs().amax(1, keepdim=True).clamp_min(1.0)
    enc.q = ((origin * 15 / peak).round() * peak / 15).float()
    return enc


@torch.no_grad()
def collect():
    baseline()
    vocab = {}
    data = {}
    for part in SPLITS:
        texts, refs, lists, gaps = load(part)
        for kind, collection in (("keywords", refs), ("lyrics", refs), ("d1", lists)):
            seq, sep = (texts, gaps) if kind == "lyrics" else (None, None)
            data[(part, kind)] = color_arrays(collection, seq, sep, vocab)
    enc = quantized()
    head = checkpoint("color", "d1", 712)[0]
    keys = list(vocab)
    emb = torch.cat(
        [
            enc.encode(
                torch.tensor([grams(w) for w in keys[i : i + 2048]], dtype=torch.int32)
            )
            for i in range(0, len(keys), 2048)
        ]
    )
    for (part, task), d in data.items():
        batches = []
        offset = 0
        emitted = 0
        counts = d["counts"]
        raw = d.pop("raw")
        for i in range(0, len(raw), 384):
            block = raw[i : i + 384]
            n = torch.tensor([len(row) for row in block])
            total = torch.segment_reduce(
                emb[torch.from_numpy(np.concatenate(block))], "sum", lengths=n
            )
            count = counts[i : i + len(block)]
            x = emb[d["ids"][offset : offset + int(count.sum())]]
            offset += len(x)
            is_lyric = task == "lyrics"
            if is_lyric:
                ctx = (total / n[:, None]).repeat_interleave(count, dim=0)
            else:
                ctx = (total.repeat_interleave(count, dim=0) - x) / (n - 1).clamp_min(
                    1
                ).repeat_interleave(count)[:, None]
            batches.append(color_inputs(enc, x, ctx, is_lyric))
            emitted += len(x)
        assert emitted == len(d["ids"])
        d["x"] = torch.cat(batches)
        d["base"] = torch.cat([head(b) for b in d["x"].split(4096)])
        print(part, task, len(d["ids"]), flush=True)
    return data, keys


def cache():
    data, keys = collect()
    path = CACHE / "pigment.pt"
    torch.save((data, keys), path)
    save(REPORT / "pigment.json", {"sha": sha(path), "keys": len(keys), "bits": 5})


def fetch():
    path = CACHE / "pigment.pt"
    if sha(path) != read(REPORT / "pigment.json")["sha"]:
        raise ValueError("Color cache changed")
    return torch.load(path, weights_only=True, map_location="cpu")


def score(pred, d):
    mask = d["present"]
    err = (pred - d["target"]).norm(dim=2)
    loss = (err * mask).sum(1) / mask.sum(1)
    return {"error": float(loss.mean()), "within10": float((loss <= 10).float().mean())}


def prior(data, size, reg, weight, source=("keywords", "d1")):
    # Downweight inconsistent readings using the magnitude of the prior's two-sided residual.
    total = torch.zeros(size, 2, 3)
    mass = torch.zeros(size, 2)
    for k in source:
        d = data[("train", k)]
        ids = d["ids"].long()
        delta = d["target"] - d["base"]
        w = d["present"] * (delta.square().sum(2) + 9).rsqrt() * 8
        w *= weight if k == "keywords" else 1
        total.index_add_(0, ids, delta * w[:, :, None])
        mass.index_add_(0, ids, w)
    return total / (mass[:, :, None] + reg), mass


def evaluate(data, values):
    out = {}
    for k in TASKS:
        d = data[("validation", k)]
        out[k] = score(d["base"] + values[d["ids"]], d)
    out["loss"] = sum(
        w * out[k]["error"] for w, k in zip([0.5, 0.15, 0.35], TASKS, strict=True)
    )
    return out


def sweep():
    data, keys = fetch()
    n = len(keys)
    trials = {}
    base = evaluate(data, torch.zeros(n, 2, 3))
    print("base", base, flush=True)
    for source in (("keywords", "d1"), ("d1",), ("keywords",)):
        for reg in (2, 8, 24):
            for weight in (0.4, 1.0, 2.5) if len(source) > 1 else (1.0,):
                p, _mass = prior(data, n, reg, weight, source)
                ev = evaluate(data, p)
                trials[f"{'+'.join(source)}-{reg}-{weight}"] = ev
    top = min(trials, key=lambda k: trials[k]["loss"])
    print("best", top, trials[top], flush=True)
    save(REPORT / "tint-prior.json", {"base": base, "trials": trials, "selected": top})


if __name__ == "__main__":
    cache()
    sweep()
