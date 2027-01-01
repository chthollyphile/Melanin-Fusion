"""Align candidate rows with multiple references and replay the actual nonoverlap policy."""

import math

import numpy as np
import torch
from malvi5.dataset import load, read, save, sha
from malvi5.nets import device
from malvi5.prepare import crop, local_targets

from .common import CACHE, CAP, POOL, REPORT, THRESHOLD, cached
from .examples import fingerprint, records
from .multiple import probabilities

EXTRA = 12
WIDTH = POOL + EXTRA
CUTOFF = math.log(THRESHOLD / (1 - THRESHOLD))


def view_info(part):
    words, refs, _, gaps = load(part)
    aux = cached("alternatives") if part == "train" else [()] * len(words)
    for i, size, items, data in records("rank", part):
        ref = refs[i]
        if size:
            if size != ((20, 40, 80, 160)[i % 4] if part == "train" else 40):
                raise ValueError("Excerpt length changed")
            ws, sep = crop(words[i], gaps[i], -1 if part == "train" else 40, i)
            local = local_targets(ws, sep, ref)
        else:
            local = ref
            ws, sep = words[i], gaps[i]
        if not 0 < len(items) <= WIDTH or not np.isfinite(data).all():
            raise ValueError("Unexpected candidate set")
        targets = probabilities(ref, aux[i])
        keys = [w.casefold() for w, _ in items]
        for w, places in items:
            a, b = places[0]
            if (
                w
                != "".join(
                    (" " if j > a and sep[j] == " " else "") + ws[j]
                    for j in range(a, b + 1)
                ).lower()
            ):
                raise ValueError("Token alignment differs")
        yield (
            data,
            items,
            [k in local for k in keys],
            [targets.get(k, 0) for k in keys],
            len(local),
            len(ws),
        )


def build():
    part = "train"
    spec = read(REPORT / "rank-train.json")
    n = spec["views"]
    data = np.zeros((n, WIDTH, spec["width"]), np.float32)
    targets = np.zeros((n, WIDTH, 3), np.float32)
    for i, (x, items, y, soft, _, _) in enumerate(view_info(part)):
        m = len(items)
        data[i, :m] = x
        targets[i, :m, 0] = 1
        targets[i, :m, 1] = y
        targets[i, :m, 2] = soft
    if i + 1 != n:
        raise ValueError("Truncated set")
    path = CACHE / "pool.pt"
    torch.save((torch.from_numpy(data), torch.from_numpy(targets)), path)
    out = {
        "sha": fingerprint(path),
        "input": sha(REPORT / "rank-train.json"),
        "alt": sha(REPORT / "alternatives.json"),
        "views": n,
        "rows": int(targets[:, :, 0].sum()),
        "hits": int(targets[:, :, 1].sum()),
        "extras": int((targets[:, :, 1] * data[:, :, 2]).sum()),
    }
    save(REPORT / "pool.json", out)
    print(out, flush=True)


def training():
    path = CACHE / "pool.pt"
    spec = read(REPORT / "pool.json")
    if (
        spec["input"] != sha(REPORT / "rank-train.json")
        or spec["alt"] != sha(REPORT / "alternatives.json")
        or spec["sha"] != fingerprint(path)
    ):
        raise ValueError("Training data changed")
    x, targets = torch.load(path, map_location="cpu", weights_only=True)
    return x.to(device()), targets.to(device())


def validation():
    spec = read(REPORT / "rank-validation.json")
    n = spec["views"]
    x = np.zeros((n, WIDTH, spec["width"]), np.float32)
    mask = np.zeros((n, WIDTH), bool)
    spans = []
    for i, (v, items, y, _, total, length) in enumerate(view_info("validation")):
        x[i, : len(items)] = v
        mask[i, : len(items)] = True
        occupancy = [
            [((1 << (b - a + 1)) - 1) << a for a, b in places] for _, places in items
        ]
        spans.append((y, total, length, occupancy, v[:, 2].astype(bool).tolist()))
    return torch.from_numpy(x).to(device()), torch.from_numpy(mask).to(device()), spans


def measure(scores, spans, include=True):
    order = np.argsort(-scores, axis=1, kind="stable").tolist()
    results = []
    for z, idx, (y, total, length, places, novel) in zip(
        scores.tolist(), order, spans, strict=True
    ):
        count = hits = first = five = occupied = add = right = 0
        for k in idx:
            if k >= len(y) or (not include and novel[k]):
                continue
            if five < 5:
                first += y[k]
                five += 1
            if z[k] < CUTOFF:
                if five >= 5:
                    break
                continue
            yes = False
            for bits in places[k]:
                if not (bits & occupied):
                    yes = True
                    occupied |= bits
            if yes:
                count += 1
                hits += y[k]
                add += novel[k]
                right += novel[k] and y[k]
                if count == CAP:
                    break
        results.append([count, total, hits, first, five, length, add, right])

    def metrics(rows):
        n, ref, h, first, five, _, add, right = rows.sum(0).tolist()
        return {
            "f1": 2 * h / (n + ref),
            "p5": first / five,
            "words": n / len(rows),
            "hits": h,
            "novel": add,
            "new_hits": right,
        }

    stats = np.array(results)
    whole = stats[::2]
    a = metrics(whole)
    b = metrics(whole[whole[:, 5] >= 400])
    c = metrics(stats[1::2])
    score = (
        0.55 * a["f1"]
        + 0.1 * b["f1"]
        + 0.15 * a["p5"]
        + 0.15 * c["f1"]
        + 0.05 * c["p5"]
    )
    return {"score": score, "full": a, "long": b, "clip": c}


if __name__ == "__main__":
    build()
