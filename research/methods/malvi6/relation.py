"""Compare a second local attention head with longer optimization of the same global head."""

import argparse
import math

import torch
from torch import nn
from torch.nn import functional as F

from .common import SEEDS
from .compress import Compressed, admitted, inputs, semantic
from .rank import CFG, fit

DISTANT = {**CFG, "steps": 105, "epochs": 32, "full": 0.8, "decay": 0.982, "lr": 0.0019}
VARIANTS = {
    "steady": semantic(width=16, count=8, soft=0.6),
    "adjacent": semantic(width=16, count=8, soft=0.6, relative=True),
    "vicinity": semantic(width=16, count=8, soft=1.0, relative=True, columns=128),
    "glyph": semantic(width=24, count=8, soft=0.6, relative=True, chars_only=True),
}


class Relation(Compressed):
    def __init__(self, config, table):
        super().__init__(config, table)
        if config.get("relative"):
            width = config.get("hidden", CFG["width"])
            if width != CFG["width"]:
                self.stem = nn.Linear(self.stem.in_features, width)
            self.qkv = nn.Linear(width, 48)
            self.out[0] = nn.Linear(width + 16, 24)

    def forward(self, x, mask):
        if not self.cfg.get("relative"):
            return super().forward(x, mask)
        c = F.dropout(self.inputs(x), p=0.08, training=self.training)
        h = F.dropout(F.silu(self.stem(c)), p=0.20, training=self.training)
        q, k, v = self.qkv(h).view(*h.shape[:2], 2, 24).transpose(1, 2).chunk(3, -1)
        where = x[:, :, 18] * x[:, :, 13].expm1()
        distance = (where[:, :, None] - where[:, None, :]).abs()
        z = q @ k.transpose(2, 3) / math.sqrt(8)
        z[:, 1] -= torch.log1p(distance * 0.25) * 1.6
        a = z.masked_fill(~mask[:, None, None], -1e6).softmax(-1)
        pool = (a @ v).transpose(1, 2).flatten(2)
        return x[:, :, 0] + self.out(torch.cat([h, pool], 2)).squeeze(-1)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--modes", nargs="+", choices=VARIANTS, default=list(VARIANTS))
    p.add_argument("--seeds", nargs="+", type=int, default=SEEDS)
    args = p.parse_args()
    table, (x, t), (v, m, s) = inputs()
    for seed in args.seeds:
        for mode in args.modes:
            threshold = VARIANTS[mode]["min_count"]
            fit(
                mode,
                seed,
                (admitted(x, threshold), t),
                (admitted(v, threshold), m, s),
                variants=VARIANTS,
                net_cls=lambda cfg: Relation(cfg, table),
                config=DISTANT,
            )
