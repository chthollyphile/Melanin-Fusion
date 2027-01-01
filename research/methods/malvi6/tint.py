"""Shrink per-word OKLab residuals toward the global predictor, then test 4-bit deployable tables."""

import numpy as np
import torch
from malvi5.dataset import CACHE as OLD
from malvi5.dataset import read, save, sha
from malvi5.export import fingerprint, table

from .common import CACHE, REPORT
from .pigment import evaluate, fetch


def compressed_prior(data, size, reg, width, rounds):
    # Joint precision favors accurate hue while robust per-side weights tolerate outlier references.
    values = torch.zeros(size, 2, 3)
    for _ in range(rounds):
        total = torch.zeros_like(values)
        weight = torch.zeros(size, 2)
        for task in ("keywords", "d1"):
            d = data[("train", task)]
            ix = d["ids"].long()
            diff = d["target"] - d["base"]
            err = (diff - values[ix]).square().sum(2)
            w = d["present"] * ((err + width**2) / (72 + width**2)).rsqrt()
            total.index_add_(0, ix, diff * w[:, :, None])
            weight.index_add_(0, ix, w)
        values = total / (weight[:, :, None] + reg)
    return values


def mapping(keys):
    path = OLD / "mixed-lex.json"
    if sha(path) != read(REPORT / "lex.json")["lex_sha"]:
        raise ValueError("Word table changed")
    lex = read(path)
    h, c = table("mixed", 1)
    code = {
        (int(k), int(v) >> 24): i for i, (k, v) in enumerate(zip(h, c, strict=True))
    }
    # Filter by actual key as well as fingerprint. Validation-only keys cannot allocate a slot.
    counts = torch.zeros(len(keys), dtype=torch.int32)
    ids = torch.full_like(counts, -1)
    for j, k in enumerate(keys):
        if k in lex and sum(lex[k][1:]) >= 2:
            counts[j] = sum(lex[k][1:])
            ids[j] = code[fingerprint(k)]
    return counts, ids, len(h)


def pack_tint(values, counts, ids, n, cut, step):
    keep = (counts >= cut).nonzero().flatten()
    keep = keep[ids[keep].argsort()]
    target = ids[keep]
    if int(target.min()) < 0 or len(target.unique()) != len(target):
        raise ValueError("Invalid color table slots")
    flag = np.zeros(n, np.uint8)
    flag[target.numpy()] = 1
    flag = np.packbits(flag, bitorder="little")
    levels = torch.round(values[keep] / step).clamp(-7, 7)
    decoded = torch.zeros_like(values)
    decoded[keep] = levels * step
    signed = levels.numpy().reshape(-1, 6).astype("i1")
    raw = (signed[:, ::2] + 7) | ((signed[:, 1::2] + 7) << 4)
    return decoded, flag, raw.astype("u1")


def run():
    data, keys = fetch()
    counts, ids, n = mapping(keys)
    ablation = {}
    best = float("inf")
    for rounds, width in ((1, 3), (4, 1.5), (4, 5), (1, 15)):
        for reg in (1.0, 2.0, 4.0):
            values = compressed_prior(data, len(keys), reg, width, rounds)
            ev = evaluate(data, values)
            tag = f"{rounds}-{width}-{reg}"
            ablation[tag] = ev
            if ev["loss"] < best:
                best = ev["loss"]
                choice = tag
                master = values
    print("full", choice, ablation[choice], flush=True)
    packages = []
    for cut in (2, 3, 5, 8, 12, 20):
        for step in (0.4, 0.6, 0.9):
            decoded, flag, raw = pack_tint(master, counts, ids, n, cut, step)
            ev = evaluate(data, decoded)
            packages.append(
                {
                    "cut": cut,
                    "step": step,
                    "metrics": ev,
                    "entries": len(raw),
                    "bytes": len(flag) + raw.size,
                }
            )
    loss = min(x["metrics"]["loss"] for x in packages)
    pick = min(
        (x for x in packages if x["metrics"]["loss"] <= loss + 0.008),
        key=lambda p: (p["bytes"], p["metrics"]["loss"]),
    )
    _, flag, raw = pack_tint(master, counts, ids, n, pick["cut"], pick["step"])
    path = CACHE / "offsets.bin"
    path.write_bytes(flag.tobytes() + raw.tobytes())
    out = {
        "method": choice,
        "ablations": ablation,
        "packages": packages,
        "selection": pick,
        "sha": sha(path),
    }
    save(REPORT / "offsets.json", out)
    print("deployed table", pick, flush=True)


if __name__ == "__main__":
    run()
