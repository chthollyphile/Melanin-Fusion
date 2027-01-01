"""Choose the export using only development data, then verify the freeze before any held-out replay."""

import shutil
import sys
from statistics import mean

from malvi5.dataset import D4, PINS, read, save, sha

from .assemble import CANDIDATES, DIST, emit
from .calibrate import recipe
from .common import BASE_SHA, CAP, REPORT, SEEDS, THRESHOLD, baseline
from .compress import SEMANTICS
from .neighbors import LARGE
from .neighbors import MODES as NEIGHBORS
from .rank import VARIANTS as FIRST
from .relation import VARIANTS as POSITION
from .replay import PRIOR, corpus, quick
from .structure import MODES as STRUCTURE

FAMILIES = [FIRST, SEMANTICS, POSITION, STRUCTURE, NEIGHBORS, LARGE]
TOLERANCE = 0.0025
MAX_BYTES = 2_500_000
TARGETS = {"full_f1": 0.65, "long_f1": 0.60, "p5": 0.83}
LOCKED = [
    "alternatives",
    "lex",
    "semantic",
    "role",
    "pigment",
    "calibration",
    "offsets",
    "proposal",
    "pool",
    "experiments",
    "packages",
    "augment",
    "stress",
    *[
        f"{k}-{split}"
        for k in ("spans", "rank", "structure", "neighbors")
        for split in ("train", "validation")
    ],
]


def archive():
    candidates = [mode for family in FAMILIES for mode in family]
    names = [f"context-{mode}-{seed}" for mode in candidates for seed in SEEDS]
    names.extend(recipe())
    for prefix in [
        "proposal",
        "rank-soft",
        "cue-0.15",
        "cue-0.8",
        "padded-0.1",
        "padded-0.45",
    ]:
        names.extend(f"{prefix}-{s}" for s in SEEDS)
    trials = {}
    for name in names:
        info = read(REPORT / (name + ".json"))
        if info["history"][info["epoch"] - 1] != info["selected"]:
            raise ValueError("Invalid epoch: " + name)
        trials[name] = {k: v for k, v in info.items() if k != "history"}
    summary = {}
    for mode in candidates:
        pool = [trials[f"context-{mode}-{s}"] for s in SEEDS]
        best = max(pool, key=lambda v: v["selected"]["score"])
        summary[mode] = {
            "average": mean(x["selected"]["score"] for x in pool),
            "top": best["name"],
            "full": mean(x["selected"]["full"]["f1"] for x in pool),
            "long": mean(x["selected"]["long"]["f1"] for x in pool),
        }
    environment = trials[f"rank-soft-{SEEDS[0]}"]
    save(
        REPORT / "experiments.json",
        {
            "training_torch": environment["torch"],
            "device": environment["device"],
            "seeds": SEEDS,
            "families": summary,
            "trials": trials,
        },
    )
    return trials, summary


def shortlist(trials, summary):
    # Prefer approaches that work across seeds. Include character-only and narrower comparisons.
    high = max(x["average"] for x in summary.values())
    accepted = {mode for mode, r in summary.items() if r["average"] >= high - TOLERANCE}
    return [
        v
        for v in trials.values()
        if v.get("mode") in accepted
        or v.get("name")
        in {
            summary["script"]["top"],
            summary["rich"]["top"],
            summary["adjacent"]["top"],
        }
    ]


def packages():
    baseline()
    trials, summary = archive()
    probes = corpus("validation")
    reference = quick(PRIOR, probes)
    options = {}
    for item in shortlist(trials, summary):
        name = item["name"]
        path = CANDIDATES / (name + ".mjs")
        model = emit(item, path, half=True)
        if model["bytes"] > MAX_BYTES:
            print(name, "over size limit", model["bytes"], flush=True)
            options[name] = {"model": model, "development": None}
            continue
        validation = quick(path, probes)
        drift = abs(item["selected"]["score"] - validation["score"])
        if drift > 0.0015:
            raise ValueError(f"Rerank and SDK diverged in {name}: {drift}")
        options[name] = {"model": model, "development": validation, "delta": drift}
        print(
            name,
            model["bytes"],
            *[round(validation[k]["f1"], 5) for k in ("full", "long", "clip")],
            round(validation["full"]["p5"], 5),
            round(validation["score"], 5),
            flush=True,
        )
    save(
        REPORT / "packages.json",
        {
            "baseline": reference,
            "versions": options,
            "limit": MAX_BYTES,
            "targets": TARGETS,
            "tolerance": TOLERANCE,
        },
    )


def qualifies(base, current):
    if not current:
        return False
    full = current["full"]
    return (
        full["f1"] > base["full"]["f1"]
        and full["p5"] > base["full"]["p5"]
        and full["joint_f1"] > base["full"]["joint_f1"]
        and current["clip"]["f1"] >= base["clip"]["f1"]
        and current["long"]["f1"] > base["long"]["f1"]
    )


def reaches_targets(metrics):
    return (
        metrics["full"]["f1"] >= TARGETS["full_f1"]
        and metrics["long"]["f1"] >= TARGETS["long_f1"]
        and metrics["full"]["p5"] >= TARGETS["p5"]
    )


def winner():
    info = read(REPORT / "packages.json")
    pool = info["versions"]
    options = [
        name
        for name, v in pool.items()
        if v["model"]["bytes"] <= MAX_BYTES
        and qualifies(info["baseline"], v["development"])
    ]
    if not options:
        raise ValueError("No eligible standalone modules")
    name = max(
        options,
        key=lambda k: (
            reaches_targets(pool[k]["development"]),
            pool[k]["development"]["score"],
            -pool[k]["model"]["bytes"],
        ),
    )
    return name, pool[name]["model"]


def hashes():
    return {name: sha(REPORT / (name + ".json")) for name in LOCKED}


def verified():
    baseline()
    f = read(REPORT / "freeze.json")
    p = DIST / "malvi6.mjs"
    if (
        f["sources"] != PINS
        or f["snapshot"] != D4.name
        or f["files"] != hashes()
        or f["baseline"] != BASE_SHA
        or winner() != (f["package"], f["model"])
        or sha(p) != f["model"]["sha256"]
        or p.stat().st_size != f["model"]["bytes"]
        or f["model"]["meta"]["threshold"] != THRESHOLD
        or f["model"]["meta"]["limit"] != CAP
    ):
        raise ValueError("Frozen inputs or package changed")
    return f


def freeze():
    baseline()
    name, record = winner()
    src = CANDIDATES / (name + ".mjs")
    if sha(src) != record["sha256"]:
        raise ValueError("Candidate changed")
    info = {
        "snapshot": D4.name,
        "sources": PINS,
        "baseline": BASE_SHA,
        "model": record,
        "package": name,
        "files": hashes(),
        "selection": "Prefer eligible packages meeting all three validation targets, then maximize weighted score and prefer fewer bytes. No test or personal labels used.",
    }
    path = REPORT / "freeze.json"
    if path.exists() and info != read(path):
        raise ValueError("Refusing to change an existing selection")
    DIST.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, DIST / "malvi6.mjs")
    save(path, info)
    print(verified()["model"], flush=True)


if __name__ == "__main__":
    {"packages": packages, "freeze": freeze, "check": verified}[sys.argv[1]]()
