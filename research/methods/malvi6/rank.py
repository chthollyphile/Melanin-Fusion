"""Train residual within-song rerankers on the frozen SDK's candidate order and scores."""

import argparse
import math
from time import perf_counter

import torch
from malvi5.dataset import save
from malvi5.nets import device
from torch import nn
from torch.nn import functional as F

from .common import REPORT, SEEDS
from .examples import Standard, persist
from .pool import measure, training, validation

CFG = {
    "width": 48,
    "steps": 110,
    "batch": 160,
    "epochs": 14,
    "lr": 0.0025,
    "full": 0.75,
}
VARIANTS = {
    "linear": {"attention": False, "soft": 0.0, "pair": 0.0, "columns": 64},
    "local": {"attention": False, "soft": 1.0, "pair": 0.14, "columns": 320},
    "single": {"attention": True, "soft": 0.0, "pair": 0.14, "columns": 320},
    "multi": {"attention": True, "soft": 1.0, "pair": 0.14, "columns": 320},
    "compact": {"attention": True, "soft": 1.0, "pair": 0.14, "columns": 128},
}


class Context(Standard):
    def __init__(self, config):
        d = config["columns"]
        super().__init__(d)
        self.columns = d
        self.stem = nn.Linear(d, CFG["width"])
        self.attention = config["attention"]
        if self.attention:
            self.qkv = nn.Linear(CFG["width"], 24)
        self.out = nn.Sequential(
            nn.Linear(CFG["width"] + 8 * int(self.attention), 24),
            nn.SiLU(),
            nn.Dropout(0.1),
            nn.Linear(24, 1),
        )
        nn.init.zeros_(self.out[-1].weight)
        nn.init.zeros_(self.out[-1].bias)

    def inputs(self, x):
        return self.transform(x[:, :, : self.columns])

    def forward(self, x, mask):
        c = self.inputs(x)
        h = F.silu(self.stem(F.dropout(c, p=0.06, training=self.training)))
        h = F.dropout(h, p=0.17, training=self.training)
        if self.attention:
            q, k, v = self.qkv(h).chunk(3, -1)
            z = (q @ k.transpose(1, 2)) / math.sqrt(8)
            a = z.masked_fill(~mask[:, None], -1e6).softmax(2)
            h = torch.cat([h, a @ v], 2)
        return x[:, :, 0] + self.out(h).squeeze(-1)


def objective(z, y, m, pair, focused=False):
    a = m.float()
    den = a.sum(1).clamp_min(1)
    point = (F.binary_cross_entropy_with_logits(z, y, reduction="none") * a).sum(
        1
    ) / den
    if not pair:
        return point.mean()
    margin = z[:, :, None] - z[:, None, :]
    wt = (y[:, :, None] - y[:, None, :]).clamp_min(0) * a[:, :, None] * a[:, None, :]
    if focused:
        ranks = z.detach().masked_fill(~m, -1e6).argsort(1, descending=True).argsort(1)
        gain = torch.sigmoid((15.5 - ranks) / 2.3) + 0.35 * torch.sigmoid(
            (4.5 - ranks) / 1.2
        )
        wt *= 0.25 + (gain[:, :, None] - gain[:, None, :]).abs()
    rank = (wt * F.softplus(-margin)).sum((1, 2)) / wt.sum((1, 2)).clamp_min(1)
    return (point + pair * rank).mean()


@torch.no_grad()
def evaluate(net, val):
    x, mask, spans = val
    net.eval()
    z = net(x, mask).masked_fill(~mask, -1e8)
    return measure(z.cpu().numpy(), spans)


def summarize(name, ep, ev, elapsed=0):
    print(
        name,
        ep,
        round(ev["score"], 5),
        {key: round(ev[key]["f1"], 5) for key in ("full", "long", "clip")},
        round(ev["full"]["p5"], 4),
        ev["full"]["new_hits"],
        ev["full"]["novel"],
        round(elapsed, 1),
        "s",
        flush=True,
    )


def fit(mode, seed, data, val, *, variants=VARIANTS, net_cls=Context, config=CFG):
    start = perf_counter()
    name = f"context-{mode}-{seed}"
    torch.manual_seed(seed)
    cfg = variants[mode]
    x, t = data
    net = net_cls(cfg).to(device())
    net.standardize(x[::5, :, : cfg["columns"]][t[::5, :, 0] > 0])
    ema = None
    if config.get("decay"):
        import copy

        ema = copy.deepcopy(net).eval()
        ema.requires_grad_(False)
    opt = torch.optim.AdamW(net.parameters(), lr=config["lr"], weight_decay=0.05)
    schedule = torch.optim.lr_scheduler.CosineAnnealingLR(
        opt, config["epochs"], eta_min=0.00018
    )
    best = -math.inf
    log = []
    b = config["batch"]
    view = (torch.arange(b, device=device()) >= int(config["full"] * b)).long()
    if cfg.get("length_power"):
        # Sample continuously by token count, never by hit rate or a validation length boundary.
        weights = x[::2, 0, 13].expm1().clamp(80, 960).pow(cfg["length_power"])
        picker = torch.multinomial(
            weights, b * config["steps"] * config["epochs"], replacement=True
        ).view(-1, b)
    for ep in range(1, config["epochs"] + 1):
        net.train()
        for step in range(config["steps"]):
            sampled = (
                picker[(ep - 1) * config["steps"] + step]
                if cfg.get("length_power")
                else torch.randint(len(x) // 2, (b,), device=device())
            )
            ij = 2 * sampled + view
            batch = t[ij]
            mask = batch[:, :, 0] > 0
            y = torch.lerp(batch[:, :, 1], batch[:, :, 2], cfg["soft"])
            z = net(x[ij], mask)
            loss = objective(z, y, mask, cfg["pair"], cfg.get("focus", False))
            opt.zero_grad(set_to_none=True)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(net.parameters(), 1.5)
            opt.step()
            if ema is not None:
                with torch.no_grad():
                    for a, bias in zip(ema.parameters(), net.parameters(), strict=True):
                        a.lerp_(bias, 1 - config["decay"])
        schedule.step()
        current = ema if ema is not None else net
        ev = evaluate(current, val)
        log.append(ev)
        if ev["score"] > best:
            best = ev["score"]
            chosen = ep
            checksum = persist(name, current)
    details = {
        "name": name,
        "mode": mode,
        "seed": seed,
        "epoch": chosen,
        "sha": checksum,
        "selected": log[chosen - 1],
        "training": config,
        "variant": cfg,
        "history": log,
    }
    save(REPORT / (name + ".json"), details)
    summarize(name, chosen, details["selected"], perf_counter() - start)
    return details


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--modes", nargs="+", choices=VARIANTS, default=list(VARIANTS))
    p.add_argument("--seeds", nargs="+", type=int, default=SEEDS)
    args = p.parse_args()
    val = validation()
    x, m, spans = val
    base = measure(x[:, :, 0].masked_fill(~m, -1e8).cpu().numpy(), spans, False)
    summarize("within-pool baseline", 0, base)
    save(REPORT / "baseline-pool.json", base)
    data = training()
    for seed in args.seeds:
        for mode in args.modes:
            fit(mode, seed, data, val)
