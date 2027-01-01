"""Reuse the compact semantic dictionary on the immediate left and right of each candidate."""

import argparse
import json

import numpy as np
import torch
from malvi5.dataset import CACHE as OLD
from malvi5.dataset import load, read, save, sha
from malvi5.prepare import crop

from .common import CACHE, REPORT, SEEDS
from .compress import inputs
from .pool import WIDTH
from .rank import fit
from .relation import DISTANT, Relation
from .semantic import lookup, math_count
from .structure import extra, merged, variant

MODES = {
    "near": {**variant(), "neighbors": 2},
    "around": {**variant(soft=1.0), "neighbors": 4},
    "couplet": {**variant(soft=0.5, focus=True), "neighbors": 4},
    "sequence": {**variant(soft=0.7, dim=12), "neighbors": 4},
}


LARGE = {
    "horizon": {
        **variant(soft=0.7, focus=True),
        "neighbors": 4,
        "hidden": 64,
        "length_power": 0.45,
    },
    "versewide": {
        **variant(soft=0.75),
        "neighbors": 8,
        "hidden": 64,
        "length_power": 0.45,
    },
    "span": {**variant(soft=0.65, focus=True), "neighbors": 6, "hidden": 48},
}
LONG = {**DISTANT, "epochs": 49, "lr": 0.00165, "decay": 0.987}


def create(part, words, chars, lex):
    train = part == "train"
    ws, _, _, gaps = load(part)
    path = CACHE / f"rank-{part}.jsonl"
    meta = read(REPORT / f"rank-{part}.json")
    if sha(path) != meta["index"]:
        raise ValueError("Order mismatch")
    answer = np.zeros((meta["views"], WIDTH, 8), np.int32)
    with path.open(encoding="utf8") as f:
        for i, line in enumerate(f):
            song, size, items = json.loads(line)
            tokens, sep = crop(
                ws[song], gaps[song], -1 if train and size else size, song
            )
            for j, (_, places) in enumerate(items):
                a, b = places[0]
                for k, idx in enumerate(
                    (a - 1, b + 1, a - 2, b + 2, a - 3, b + 3, a - 4, b + 4)
                ):
                    if idx < 0 or idx >= len(tokens):
                        continue
                    if any(
                        sep[z] == "|" for z in range(min(idx, b) + 1, max(idx, a) + 1)
                    ):
                        continue
                    term = tokens[idx].lower()
                    known = words.get(term, 0)
                    if known:
                        d, _, e = lex[term]
                        if math_count(d - int(train), e) < 8:
                            known = 0
                    answer[i, j, k] = known or chars.get(term[-1 if idx < a else 0], 0)
    path = CACHE / f"neighbors-{part}.npy"
    np.save(path, answer)
    info = {"sha": sha(path), "terms": int((answer > 0).sum()), "index": meta["index"]}
    save(REPORT / f"neighbors-{part}.json", info)
    print(part, info, flush=True)


def neighbors(part):
    path = CACHE / f"neighbors-{part}.npy"
    log = read(REPORT / f"neighbors-{part}.json")
    if (
        sha(path) != log["sha"]
        or read(REPORT / f"rank-{part}.json")["index"] != log["index"]
    ):
        raise ValueError("Surrounding vocabulary changed")
    return torch.from_numpy(np.load(path)).float()


def attach(x, addons, context, cfg):
    if cfg["min_count"] != 8:
        raise ValueError("Wrong admission rule")
    return torch.cat([merged(x, addons, cfg), context[:, :, : cfg["neighbors"]]], dim=2)


def run(args):
    if args.cache:
        _, words, chars = lookup()
        table = OLD / "mixed-lex.json"
        if sha(table) != read(REPORT / "lex.json")["lex_sha"]:
            raise ValueError("Unrecognized vocabulary")
        lex = read(table)
        for part in ("validation", "train"):
            create(part, words, chars, lex)
        return
    table, (x, t), (v, m, s) = inputs()
    a, b = extra("train", t[:, :, 0] > 0), extra("validation", m)
    left, right = neighbors("train").to(x.device), neighbors("validation").to(x.device)
    variants = LARGE if args.large else MODES
    for seed in args.seeds:
        for mode in args.modes or list(variants):
            if mode not in variants:
                raise ValueError("Unsupported mode for this recipe")
            cfg = variants[mode]
            fit(
                mode,
                seed,
                (attach(x, a, left, cfg), t),
                (attach(v, b, right, cfg), m, s),
                variants=variants,
                net_cls=lambda q: Relation(q, table),
                config=LONG if args.large else DISTANT,
            )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--cache", action="store_true")
    p.add_argument("--large", action="store_true")
    p.add_argument("--modes", nargs="+", choices=[*MODES, *LARGE])
    p.add_argument("--seeds", nargs="+", type=int, default=SEEDS)
    run(p.parse_args())
