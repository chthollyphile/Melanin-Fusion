"""Paired evaluation of public SDK results at 0.15/16, with immutable labels and backgrounds."""

import sys

import numpy as np
from malvi5.coverage import supported
from malvi5.dataset import CACHE as OLD
from malvi5.dataset import load, read, save, sha
from malvi5.score import aligned, errors, interval, lab, measure, replay

from .assemble import DIST
from .common import REPORT
from .references import compare_versions
from .replay import PRIOR, corpus, sdk
from .selection import verified


def given(path, labels):
    rows = sdk(path, "terms", [list(x) for x in labels])
    targets = []
    pairs = []
    for ref, result in zip(labels, rows, strict=True):
        for truth, pred in zip(ref.values(), result, strict=True):
            targets.append(truth)
            pairs.append(pred)
    has = np.asarray([[True, bool(y)] for _, y in targets])
    goal = lab([s for a, b in targets for s in (a, b or a)])
    dist = np.linalg.norm(
        lab([v for pair in pairs for v in pair]) - goal, axis=-1
    ).reshape(-1, 2)
    err = (dist * has).sum(1) / has.sum(1)
    return {
        "terms": len(err),
        "dark": int(has[:, 1].sum()),
        "uniform": float(err.mean()),
        "within10": float((err <= 10).mean()),
    }, err


def summary(rows, lengths):
    return {
        name: measure(rows[mask])
        for name, mask in {
            "full": lengths > 0,
            "long": lengths >= 400,
            "medium": (lengths >= 200) & (lengths < 400),
            "short": lengths < 200,
        }.items()
    }


def spread(rows):
    # A per-word nearest-neighbor distance, averaged within each song and then across songs.
    pairs = [pair for _, entries in rows for _, *pair in entries]
    encoded = lab([v for p in pairs for v in p]).reshape(-1, 2, 3)
    offset = 0
    distances = []
    for _, entries in rows:
        k = len(entries)
        if k > 1:
            v = encoded[offset : offset + k]
            d = np.linalg.norm(v[None] - v[:, None], axis=-1)
            d[np.arange(k), np.arange(k)] = np.inf
            distances.append(d.min(1))
        offset += k
    return {
        str(m): np.mean([np.mean(d < m, axis=0) for d in distances], axis=0).tolist()
        for m in (1, 2, 3)
    }


def surfaces(path, texts, refs):
    request = {"texts": texts, "target": [list(r.values()) for r in refs]}
    out = sdk(path, "web", request)
    targets = [
        dict(zip(ref, values, strict=True))
        for ref, values in zip(refs, out["refs"], strict=True)
    ]
    results = {}
    for i, group in enumerate(zip(*out["lists"], strict=True)):
        rows = list(group)
        numeric = aligned(rows, targets)
        stage = "plain" if i == 0 else "separated"
        results[stage] = {"metrics": measure(numeric), "near": spread(rows)}
        if i == 0:
            base = numeric
        else:
            if not np.array_equal(numeric[:, :5], base[:, :5]):
                raise ValueError("Spacing changed selections")
            results[stage]["paired"] = interval(base, numeric)
    return results, base


def contextual(positions, refs):
    stable = []
    local = []
    truth = []
    total = 0
    changed = 0
    for items, ref in zip(positions, refs, strict=True):
        for word, l, d, a, b in items:
            total += 1
            changed += (l, d) != (a, b)
            if word.casefold() not in ref:
                continue
            stable.extend((l, d))
            local.extend((a, b))
            truth.extend(ref[word.casefold()])
    return {
        "total": total,
        "changed": changed,
        "matched": len(stable) // 2,
        "original": float(errors(stable, truth).mean()),
        "contextual": float(errors(local, truth).mean()),
        "shift_over_3": float((errors(stable, local) > 3).mean()),
    }


def uncommon(rows, refs, words):
    path = OLD / "mixed-lex.json"
    if sha(path) != read(REPORT / "lex.json")["lex_sha"]:
        raise ValueError("Changed lexical baseline")
    lex = read(path)
    hits = returned = eligible = new_phrases = phrase_hits = 0
    for (_, entries), ref, tokens in zip(rows, refs, words, strict=True):
        single = {w.casefold() for w in tokens}
        eligible += sum(not supported(lex, w) for w in ref)
        for w, *_ in entries:
            term = w.casefold()
            if not supported(lex, term):
                returned += 1
                hits += term in ref
                new_phrases += term not in single
                phrase_hits += term not in single and term in ref
    return {
        "eligible": eligible,
        "hits": hits,
        "returned": returned,
        "new_phrases": new_phrases,
        "phrase_hits": phrase_hits,
    }


def shared(before, after, refs):
    a, b = [], []
    for x, y, ref in zip(before, after, refs, strict=True):
        u = {term.casefold(): p for term, *p in x[1]}
        v = {term.casefold(): p for term, *p in y[1]}
        same = [term for term in ref if term in u and term in v]
        for rows, table in ((a, u), (b, v)):
            rows.append([[], [[term, *table[term]] for term in same]])
    first, second = aligned(a, refs), aligned(b, refs)
    return {
        "terms": int(first[:, 2].sum()),
        "before": measure(first)["error"],
        "after": measure(second)["error"],
        "effect": interval(first, second)["error"],
    }


def given_effect(a, b, labels):
    counts = np.asarray([len(r) for r in labels])
    offsets = np.cumsum(np.r_[0, counts[:-1]])
    change = np.add.reduceat(b - a, offsets)
    ids = np.random.default_rng(5071).integers(0, len(labels), size=(4000, len(labels)))
    boot = change[ids].sum(1) / counts[ids].sum(1)
    return {
        "change": float((b - a).mean()),
        "ci95": np.quantile(boot, [0.025, 0.975]).tolist(),
    }


def compare(part):
    freeze = verified()
    texts, refs, clips, subset, lengths, lists = corpus(part)
    words = load(part)[0]
    theme = replay("xanth", "text", texts)
    backgrounds = [v[2] for v in theme]
    info = {}
    paired = {}
    raw = {}
    probes = {}
    for tag, path in (("nano5", PRIOR), ("nano6", DIST / "malvi6.mjs")):
        items = sdk(path, "full", {"texts": texts, "backgrounds": backgrounds})
        main, on_bg, expanded, places = map(list, zip(*items, strict=True))
        clip = sdk(path, "rank", clips)
        x = aligned(main, refs)
        bg = aligned(on_bg, refs)
        if not np.array_equal(x[:, :5], bg[:, :5]):
            raise ValueError("Background changed selections")
        raw[tag] = main
        colors, web = surfaces(path, texts, refs)
        keyword, reference = given(path, refs)
        supplemental, previous = given(path, lists)
        statistics = {
            "full": x,
            "long": x[lengths >= 400],
            "clip": aligned(clip, subset),
            "on_xanth": bg,
            "web": web,
            "wide": aligned(expanded, refs),
        }
        results = {k: measure(v) for k, v in statistics.items()}
        results.update(
            slices=summary(x, lengths),
            given_d4=keyword,
            given_d1=supplemental,
            swatches=colors,
            positions=contextual(places, refs),
            uncommon=uncommon(main, refs, words),
        )
        if tag == "nano6":
            singles = aligned(sdk(path, "single", texts), refs)
            results["unigrams"] = measure(singles)
            paired["phrases"] = interval(singles, x)
        info[tag] = results
        paired[tag] = statistics
        probes[tag] = (reference, previous)
        print(part, tag, results["full"], flush=True)
    comparison = {
        k: interval(paired["nano5"][k], paired["nano6"][k]) for k in paired["nano5"]
    }
    for i, (k, labels) in enumerate((("given_d4", refs), ("given_d1", lists))):
        comparison[k] = given_effect(probes["nano5"][i], probes["nano6"][i], labels)
    result = {
        "part": part,
        "model": freeze["model"]["sha256"],
        "threshold": 0.15,
        "cap": 16,
        "models": info,
        "joint_limit": 10,
        "effects": comparison,
        "shared": shared(raw["nano5"], raw["nano6"], refs),
        "alternate": compare_versions(part, raw, texts, refs),
        "phrases": paired["phrases"],
        "xanth": measure(aligned(theme, refs)),
    }
    save(REPORT / (part + "-replay.json"), result)


if __name__ == "__main__":
    for split in sys.argv[1:] or ("validation", "test"):
        compare(split)
