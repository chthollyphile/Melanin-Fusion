"""Produce training-only lexical and character priors from the existing local MiniLM checkpoint."""

import json

import numpy as np
from malvi5.dataset import CACHE as OLD
from malvi5.dataset import SOURCE, read, save, sha
from malvi5.export import fingerprint
from malvi5.terms import bucket

from .common import CACHE, REPORT, baseline

MODEL = "98a01d88b7de996cdea58c32ca71208c09968d143798814b2ea09d3439dc334f"
TOK = "2c3387be76557bd40970cec13153b3bbf80407865484b209e655e5e4729076b8"
MIN_COUNT = 4


def keys():
    raw = OLD / "mixed-lex.json"
    if sha(raw) != read(REPORT / "lex.json")["lex_sha"]:
        raise ValueError("Training vocabulary changed")
    characters = CACHE / "characters.bin"
    if sha(characters) != read(REPORT / "lex.json")["character_sha"]:
        raise ValueError("Character table changed")
    chars = [chr(int(c)) for c in np.fromfile(characters, dtype="<f4")[::3]]
    # Admission uses only saturated count buckets available after subtracting the training song.
    words = [k for k, (d, _, b) in read(raw).items() if math_count(d, b) >= MIN_COUNT]
    words.sort(key=fingerprint)
    return words, chars


def math_count(doc, extra):
    return round(np.expm1(bucket(doc) / 20) + np.expm1(bucket(extra) / 20))


def vectors(vocab):
    import onnxruntime as ort
    from tokenizers import Tokenizer

    model = SOURCE / "weights/model_quint8_avx2.onnx"
    tok = SOURCE / "weights/tokenizer.json"
    if (sha(model), sha(tok)) != (MODEL, TOK):
        raise ValueError("Local MiniLM changed")
    tokenizer = Tokenizer.from_file(str(tok))
    tokenizer.no_padding()
    tokenizer.no_truncation()
    opt = ort.SessionOptions()
    opt.intra_op_num_threads = 5
    sess = ort.InferenceSession(str(model), opt, providers=["CPUExecutionProvider"])
    samples = [(i, tokenizer.encode(w).ids[:48]) for i, w in enumerate(vocab)]
    samples.sort(key=lambda r: len(r[1]))
    out = np.zeros((len(vocab), 384), dtype="f")
    for j in range(0, len(samples), 128):
        batch = samples[j : j + 128]
        ids = np.ones((len(batch), len(batch[-1][1])), np.int64)
        mask = np.zeros_like(ids)
        for r, (_, seq) in enumerate(batch):
            ids[r, : len(seq)] = seq
            mask[r, : len(seq)] = 1
        args = {
            "input_ids": ids,
            "attention_mask": mask,
            "token_type_ids": np.zeros_like(ids),
        }
        z = sess.run(None, {p.name: args[p.name] for p in sess.get_inputs()})[0]
        for r, (i, seq) in enumerate(batch):
            if len(seq) > 2:
                out[i] = z[r, 1 : len(seq) - 1].mean(0)
        if j % 8192 == 0:
            print(j, len(samples), flush=True)
    if not np.isfinite(out).all():
        raise ValueError("Invalid embedding")
    return out


def generate():
    baseline()
    words, chars = keys()
    vocab = list(dict.fromkeys(words + chars))
    ids = {k: i + 1 for i, k in enumerate(vocab)}
    x = vectors(vocab)
    x -= x.mean(0)
    x /= np.maximum(x.std(0), 0.01)
    x = np.vstack([np.zeros((1, 384), np.float32), np.clip(x, -4, 4)])
    path = CACHE / "semantic.npz"
    np.savez(
        path,
        x=x,
        words=np.asarray([ids[w] for w in words], np.int32),
        chars=np.asarray([ids[w] for w in chars], np.int32),
    )
    result = {
        "min_count": MIN_COUNT,
        "model": MODEL,
        "tokenizer": TOK,
        "sha": sha(path),
        "words": len(words),
        "characters": len(chars),
        "unique": len(vocab),
    }
    save(REPORT / "semantic.json", result)
    print(result, flush=True)


def lookup():
    words, chars = keys()
    path = CACHE / "semantic.npz"
    info = read(REPORT / "semantic.json")
    if info["sha"] != sha(path) or info["min_count"] != MIN_COUNT:
        raise ValueError("Semantic cache mismatch")
    with np.load(path) as lib:
        return (
            lib["x"],
            dict(zip(words, lib["words"], strict=True)),
            dict(zip(chars, lib["chars"], strict=True)),
        )


def indices(part, words, chars):
    spec = read(REPORT / f"rank-{part}.json")
    path = CACHE / f"rank-{part}.jsonl"
    if part not in ("validation", "train") or sha(path) != spec["index"]:
        raise ValueError("Rank input mismatch")
    seq = np.zeros((spec["views"], 52, 4), np.int32)
    with path.open(encoding="utf8") as f:
        for i, line in enumerate(f):
            _, _, items = json.loads(line)
            for j, (key, _) in enumerate(items):
                seq[i, j, 0] = words.get(key, 0)
                seq[i, j, 1:] = [
                    chars.get(c, 0)
                    for c in (
                        key[0],
                        key[-1],
                        key[len(key) // 2] if len(key) > 2 else "",
                    )
                ]
    return seq


if __name__ == "__main__":
    generate()
