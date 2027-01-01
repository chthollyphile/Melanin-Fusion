# Evaluation protocols

Run the commands below from the root of the full Melanin-Fusion checkout. The research archive contains the report, figure data, this evaluation code and an offline example. Replaying model inference requires the corresponding SDK files in the checkout. Training the two Folia models is outside this package.

## Public checks

With Node 25.9.0, the locked npm dependencies and a Playwright Chromium installation, use `node research/benchmark/apples.mjs --verify` to reproduce the two palettes, sentence offsets, modifier reversals and the 24-noun controls in Figure 9. Without the flag, the script records a new local worker timing run. Run `node scripts/trace.mjs` to check the original phrase rankings, both rain examples and the full occurrence map. Open `demo/context.html` offline to edit the source. The color underlines use the raw swatches and the letters use a contrast-adjusted preview.

A second independent check needs only the standalone Nano SDK, NumPy, PyArrow and the public legal shard. Obtain [test shard 0](https://huggingface.co/datasets/NCube/europa/blob/a97ec22d37a176f35884b6899d1568c1c39fab87/data/test-00000-of-00010.parquet) of the [EUROPA dataset](https://huggingface.co/datasets/NCube/europa) by Salaün et al. ([ACL 2024](https://aclanthology.org/2024.acl-long.687/)). Store it in `tmp/europa/data/` under its original filename. The repository lists the dataset under MIT. It is not redistributed. Run `python research/benchmark/public.py`. The check verifies the shard digest and the published counts for each language. The test uses no Folia cache, teacher or supervised comparison model.

## Data and evaluation boundaries

- D4 snapshot-17328 contains 9,946 training, 500 validation and 500 historical test songs. The training-only index and statistical baselines use the first partition. The rescaling check uses validation. This is a retrospective comparison with a reused test set. No Gold or private themes are read. Temporary labels, vectors, individual outputs and fitted baseline weights stay under the ignored `tmp/bench/` directory. Use a fresh directory for an independent run and load only locally fitted model caches.
- The legal sample takes the first 100 common CELEX identifiers in SHA-256 order from the pinned shard. The six languages use the same judgments. Each document contributes its first 512 ICU tokens or the entire document when shorter. Candidate positions are half-open UTF-16 intervals. Scoring retains exact case-folded references found in a contiguous one-to-four-token span, without stemming or crossing punctuation. D4 keeps the original reference denominator. Sparse references make the legal probe a transfer diagnostic. It is not a reproduction of the full-document generation benchmark.
- D4 test groups in Figure 7 separate kana-rich inputs first, then use a 65% dominance threshold. A separate validation check in `rendering-rc3.json` uses a plurality rule and different songs. The short tags zh, en, ja and ko in the D4 ranking file are script proxies for Han, ASCII Latin, kana-rich and Hangul. Language tags in the legal comparison are source metadata.
- In `rank.py`, tf1, textrank1, rake and yake use their own candidate rules. The graph and RAKE-style scores are local adaptations. YAKE! 0.4.8 uses ICU-separated text, 4-grams, top 64 and deduplication disabled. Candidate keys are aligned back to source spans. tf, graph, degree, bert and mlp use a 40-word plus 24-span TF-IDF pool. The suffix _match restricts each method to the same intersection with the Nano rank list, as does restricted for Nano itself. This control conditions on Nano's support. It does not remove all proposal bias. The bert score is a KeyBERT-style implementation with cosine similarity, no model fine-tuning or diversity reranker. Native Nano uses 0.15 and 16. nano16 is a separate no-threshold diagnostic.
- Precision at k divides hits after deduplication and overlap resolution by k. Table 8 instead reports the historical pre-resolution top-five ranking metric. A phrase in Table 3 has a two-to-four-token first match. Micro-F1 uses the supplied annotations, including documents on which no prediction matches. For 95% intervals use 2,000 song or judgment bootstraps with seed 431. Pooled legal intervals preserve translation clusters. Historical paired comparisons use 4,000 resamples.
- Word regressions receive term strings. Nano's given-list evaluation also sees their list context. The joint column in Table 5 intersects each set of term colors with the same supervised MLP selections. Compare separately to the complete native pipeline. Readability uses two fixed backgrounds, a 3.2 ratio and the SDK's exact projection. Term novelty means absent from D4 training annotations only.
- The six-language probes use supplied word lists. Red versus blue and warm versus cool use the ordered reference pairs in `probes.py`. The changed cue is adjacent or six intervening words away. The Chinese reversal probe uses raw text and RGB channel differences on the same noun instead. The earlier 2,048-pair synthetic diagnostic uses its own templates. None is an emotion classification test.
- Table 14 uses a single warm pass with 20 warm-up calls. CPU methods run separately, NumPy and OpenMP at two threads, ONNX Runtime at five for the semantic timings. Chronometry is implementation dependent. RSS counts the runtime, input objects and model. Neural baselines are fitted with fixed update budgets. Storage for external methods is an estimate of the numerical payload and index, excluding language libraries. The full MiniLM checkpoint is the quantized AVX2 ONNX model and tokenizer from [revision e8f8c21](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2/tree/e8f8c211226b894fcb81acc59f3b34ba3efd5f42). Its digest is checked before encoding. Quantized execution is batch dependent.

## Author replay

The D4 experiments require the original pinned sibling research checkouts, local reference database, verified preprocessing caches, locally available MiniLM files and the EUROPA shard above. Install the comparison dependencies from `research/benchmark/requirements.txt` with Python 3.12.12 in the existing research environment. Use `OPENBLAS_NUM_THREADS=2`, `OMP_NUM_THREADS=2`, `MKL_NUM_THREADS=2`, `TOKENIZERS_PARALLELISM=false` and `PYTHONDONTWRITEBYTECODE=1`. The separate paper build uses `paper/requirements.txt`.

```sh
python research/benchmark/minilm.py
python research/benchmark/corpora.py
python research/benchmark/pool.py
python research/benchmark/mlp.py
python research/benchmark/rank.py
python research/benchmark/termembed.py
python research/benchmark/wordcolor.py
python research/benchmark/palette.py
python research/benchmark/calibrated.py
python research/benchmark/intervene.py
python research/benchmark/probes.py
python research/benchmark/speed.py
node research/benchmark/apples.mjs --verify
```

Run `node research/benchmark/rendering.mjs` in the full research environment to compare SDK 1.2.0 against the archived RC3 replay and SDK 1.1.0. The released files match RC3 byte for byte. Use `node research/benchmark/sdk120.mjs` for the separate Chromium Worker run in `results/fusion5/sdk-1.2.0.json`. It writes fresh timings to `tmp/sdk120-worker-d4.json`. Both scripts need the sibling research checkout and D4 validation data. The comparison scripts select `chroma: 0` for the original palette target. For the exact earlier runtime and machine-specific timing protocol use the v1.1.1 checkout. No script sends source texts to an external inference service. All published results are aggregate measurements or original demonstration inputs.
