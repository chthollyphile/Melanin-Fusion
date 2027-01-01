"""Fit an explicit null decision on both clean and padded windows, including non-target anchors."""

import argparse
from time import perf_counter

import torch
from malvi5.dataset import save
from malvi5.nets import device
from torch.nn import functional as F

from .augment import data
from .common import REPORT, SEEDS
from .cue import Locator, evaluate, infer, materialize, stay
from .examples import persist
from .hints import Hinted, Syntax, expand
from .probes import evaluate_pairs, stress

CFG = {"epochs": 22, "steps": 110, "batch": 256, "lr": 0.003, "blend": 0.66}


def make(mode):
    if mode == "padded":
        return Locator()
    if mode == "syntax":
        return Syntax()
    if mode == "blind":
        return Hinted(blind=True)
    if mode in ("hinted", "gated"):
        return Hinted(masked=mode == "gated")
    raise ValueError(mode)


def sample(n, count):
    return torch.randint(n, (count,), device=device())


def padded(net, corpus, index, guards=False):
    ids = corpus["guards" if guards else "ids"][index]
    prior = corpus["base"][ids[:, 0]]
    return net(corpus["x"][ids], ids != 0, prior)


@torch.no_grad()
def assess(net, val, extended, examples):
    ev = evaluate(net, val)
    pred = padded(net, extended, slice(None))[0]
    values = pred.reshape(-1, 2, 2, 2, 3).mean(3).cpu().numpy()
    trial = evaluate_pairs(examples, values)
    ev["extended"] = trial
    # Penalize collateral changes explicitly. Do not select a model only by its clean synthetic accuracy.
    ev["quality"] = (
        1.3 * ev["strict"]
        + trial["strict"]
        - 0.05 * ev["synthetic"]
        - 1.25 * (ev["real"] - ev["original"])
        - 2 * ev["shifts"]
        - 0.08 * ev["retention_error"]
    )
    return ev


def fit(seed, scale, raw, val, aug, extended, examples, mode="padded"):
    start = perf_counter()
    torch.manual_seed(seed)
    name = f"{mode}-{scale}-{seed}"
    net = make(mode).to(device())
    opt = torch.optim.AdamW(net.parameters(), lr=CFG["lr"], weight_decay=0.025)
    lr = torch.optim.lr_scheduler.CosineAnnealingLR(opt, CFG["epochs"], eta_min=0.00025)
    b, n = CFG["batch"], raw["n"]
    null = torch.zeros(b, dtype=torch.long, device=device())
    history = []
    best = -float("inf")
    for ep in range(1, CFG["epochs"] + 1):
        net.train()
        for _ in range(CFG["steps"]):
            a = sample(n, b)
            u = sample(len(aug["ids"]), b)
            real = sample(len(raw["ids"]) - n, b) + n
            p, z, c = infer(net, raw, torch.cat([a, real]))
            _, l, m = padded(net, aug, u)
            label = torch.cat([raw["answer"][a], aug["answer"][u]])
            goal = torch.cat([raw["color"][a], aug["color"][u]])
            cues = torch.cat([c[:b], m])[
                torch.arange(2 * b, device=device()), label - 1
            ]
            point = F.cross_entropy(torch.cat([z[:b], l]), label)
            hue = F.smooth_l1_loss(cues, goal, beta=0.55)
            ref = F.smooth_l1_loss(p[:b], raw["target"][a])
            _, old, _ = stay(net, raw, sample(len(raw["guards"]), b))
            _, guard, _ = padded(net, aug, sample(len(aug["guards"]), b), True)
            protect = F.cross_entropy(old, null) + F.cross_entropy(guard, null)
            keep = F.cross_entropy(z[b:], null)
            loss = point + 0.18 * hue + 0.09 * ref + 0.1 * protect + scale * keep
            opt.zero_grad(set_to_none=True)
            loss.backward()
            opt.step()
        lr.step()
        result = assess(net, val, extended, examples)
        history.append(result)
        if result["quality"] > best:
            best = result["quality"]
            chosen = ep
            checksum = persist(name, net)
    ev = history[chosen - 1]
    info = {
        "name": name,
        "mode": mode,
        "seed": seed,
        "scale": scale,
        "cfg": CFG,
        "history": history,
        "selected": ev,
        "epoch": chosen,
        "sha": checksum,
    }
    save(REPORT / (name + ".json"), info)
    print(
        name,
        chosen,
        [
            round(ev[k], 4)
            for k in ("strict", "real", "shifts", "retention_error", "quality")
        ],
        ev["extended"],
        round(perf_counter() - start, 1),
        flush=True,
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--scales", nargs="+", type=float, default=[0.1, 0.45])
    p.add_argument("--seeds", nargs="+", type=int, default=SEEDS)
    p.add_argument(
        "--modes",
        nargs="+",
        choices=["padded", "hinted", "gated", "syntax", "blind"],
        default=["padded"],
    )
    args = p.parse_args()
    raw, val = materialize("train"), materialize("validation")
    aug, extended = data("augment"), data("stress")
    examples = list(stress())
    if "padded" in args.modes:
        for seed in args.seeds:
            for scale in args.scales:
                fit(seed, scale, raw, val, aug, extended, examples)
    if set(args.modes) - {"padded"}:
        expand({"train": raw, "validation": val, "augment": aug, "stress": extended})
        for seed in args.seeds:
            for mode in args.modes:
                if mode != "padded":
                    for scale in args.scales:
                        fit(seed, scale, raw, val, aug, extended, examples, mode)
