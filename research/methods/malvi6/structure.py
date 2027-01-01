"""Compare structural cues and top-of-list loss using exactly the same ranking candidates."""

import argparse

import numpy as np
import torch
from malvi5.dataset import read

from .common import CACHE, REPORT, SEEDS
from .compress import admitted, inputs, semantic
from .examples import fingerprint
from .rank import fit
from .relation import DISTANT, Relation


def variant(base=128, soft=0.6, dim=16, focus=False):
    v = semantic(
        width=dim,
        count=8,
        soft=soft,
        columns=base + 48,
        relative=True,
        structure=True,
        focus=focus,
    )
    if focus:
        v["pair"] = 0.42
    return v


MODES = {
    "stanza": variant(),
    "verse": variant(base=320),
    "emphasis": variant(focus=True),
    "meter": variant(soft=1, dim=12),
}


def extra(part, mask):
    data = read(REPORT / f"structure-{part}.json")
    common = read(REPORT / f"rank-{part}.json")
    path = CACHE / f"structure-{part}.bin"
    if (
        data["index"] != common["index"]
        or data["source"] != common["source"]
        or data["sha"] != fingerprint(path)
        or data["width"] != 48
    ):
        raise ValueError("Inconsistent discourse alignment")
    unpacked = np.fromfile(path, dtype="<f4").reshape(-1, 48)
    if len(unpacked) != int(mask.sum()) or not np.isfinite(unpacked).all():
        raise ValueError("Incorrect number or range of contextual features")
    seq = torch.zeros(*mask.shape, 48, device=mask.device)
    seq[mask] = torch.from_numpy(unpacked).to(mask.device)
    return seq


def merged(raw, other, config):
    d = config["columns"] - 48
    return admitted(
        torch.cat([raw[:, :, :d], other, raw[:, :, -4:]], 2), config["min_count"]
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--modes", nargs="+", choices=MODES, default=list(MODES))
    p.add_argument("--seeds", nargs="+", type=int, default=SEEDS)
    args = p.parse_args()
    table, (x, t), (v, m, s) = inputs()
    a = extra("train", t[:, :, 0] > 0)
    b = extra("validation", m)
    for seed in args.seeds:
        for mode in args.modes:
            cfg = MODES[mode]
            fit(
                mode,
                seed,
                (merged(x, a, cfg), t),
                (merged(v, b, cfg), m, s),
                variants=MODES,
                net_cls=lambda q: Relation(q, table),
                config=DISTANT,
            )
