---
license: cc-by-nc-nd-4.0
language:
- zh
- en
- ja
- ko
tags:
- folia
- melanin-fusion
- on-device
- javascript
- webassembly
- keyword-extraction
- phrase-ranking
- contextual-color
---
# Malvi-Nano-6

**[chthollyphile](https://github.com/chthollyphile) · Melanin-Fusion · Contextual phrase ranking and word color**

[**Coloring Language in Under Four Megabytes**](Folia-Models.pdf) · [BibTeX](citation.bib) · [Source / 推理源码](source.zip) · [Figure 9 · Live context comparison](https://itamiarika-folia-color-lab.static.hf.space/context.html)

**Same word, different colors.** In “绿色苹果和红色苹果” (green apple and red apple), `contextual: true` turns the first “苹果” olive green (`#8A935C`) and the second red (`#DD413B`). With context off, both are `#D0403E`. These are raw light-mode predictions. [Swap the modifiers live](https://itamiarika-folia-color-lab.static.hf.space/#apples).

**同一个「苹果」，两种颜色。** 在「绿色苹果和红色苹果」中，开启 `contextual: true`，两处「苹果」分别得到橄榄绿（`#8A935C`）和红色（`#DD413B`）。关闭后两处都是 `#D0403E`。以上是浅色模式的原始预测。[下载离线对照页](context.html)。

**2.49 MB, one offline module.** Extract multilingual keywords, rank phrases and color individual occurrences as you type. A warm update took **0.10 ms median** (p95 0.30 ms) across 2,000 edits of 1–9 Chinese characters on a Ryzen 7 9700X in a Chromium 153 Worker, including segmentation, inference and messaging, excluding UI drawing. Full songs took **1.4 ms median** in a separate test.

**一个 2.49 MB 的离线模块。** 边输入，边提取多语言关键词、重排短语并按出现位置着色。Ryzen 7 9700X、Chromium 153 Worker 上，2,000 次 1–9 字中文编辑的热更新中位数为 **0.10 ms**，p95 为 0.30 ms。计时含分词、推理和线程通信，不含绘制。另一次整曲测试的中位数为 **1.4 ms**。

The standalone model is unchanged in the v1.2.0 collection. For two colors on a repeated word, read `occurrences`. The `keywords` list merges repeats. 本次仅更新独立版的发布说明及配套材料。请按 `occurrences` 的位置取色，`keywords` 会合并重复词。

从原文提取关键词、短语、出现位置和明暗词色，或直接给一组词上色。正式配置为 versewide-431。独立使用时无需整曲主题模型。

A standalone JavaScript module for keyword extraction, UTF-16 text spans and foreground colors. It uses two attention heads, relative positions and up to eight neighboring terms to rerank a shortlist. Compact lexical and character representations are embedded. There is no runtime dependency on MiniLM or an inference server.

[Try Malvi Type in your browser](https://malvi.cielaniska.top/). It colors all words and detected phrases locally. The demo removes the keyword threshold and term cap used for the benchmark.

[Try both models in Folia Color Lab](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [Companion model · Melanin-Fusion-5](https://huggingface.co/itamiArika/Melanin-Fusion-5)

## Run locally · 本地使用

Use a recent Node or browser with Intl.Segmenter. Download malvi6.mjs. The module includes the weights and SIMD kernel, with a JavaScript fallback. See [API details](USAGE.md) and [types](malvi6.d.mts).

```js
import { analyze, colorize } from './malvi6.mjs';
const apples = analyze('绿色苹果和红色苹果', { contextual: true });
console.log(apples.occurrences.filter(x => x.word === '苹果'));
const result = analyze('云影落入长河，风从远岸来。', {
    threshold: 0.15, limit: 16, lightBackground: '#fff8ed',
    darkBackground: '#122f37', minContrast: 4.5
});
console.log(result.keywords, result.occurrences);
console.log(colorize(['温暖的', '海', '与', '冰冷的', '海'], { contextual: true }));
```

```sh
node cli.mjs analyze text.txt
node cli.mjs colorize words.txt
```

同词默认同色。启用 contextual 后，自动选词的语境结果见 occurrences。separateColors 可增强相近词色的区分。原文区间为 UTF-16 左闭右开。输出颜色并非对词义的事实判定。

## Training and evaluation · 训练与评估

**From 1,536 to 8 bytes per semantic vector.** An offline multilingual MiniLM teacher provides 384 FP32 features. The ranking task trains a 16-dimensional projection packed at four bits per value. The **192×** reduction applies to the vector payload alone, excluding indices and other weights.

**每条语义向量从 1,536 字节压到 8 字节。** 多语言 MiniLM 在离线阶段提供 384 维 FP32 表示，排序训练学得 16 维投影，每维打包为 4 位。**192 倍**仅指语义向量的存储量，不含索引和其他参数。端侧无需运行 MiniLM。

D4 snapshot-17328 contains 9,946 training songs, 500 validation songs and 500 held-out songs. D1 supplied complementary positive terms and color labels. Synthetic modifier examples trained the optional contextual tint branch. Inference uses the first 40 candidates and up to 12 extra proposed spans. The release threshold is 0.15 with at most 16 distinct terms per text.

| D4 test, equal selection settings | Nano 5 | Nano 6 |
|---|---:|---:|
| Full-song keyword F1 | 59.03% | 63.20% |
| Precision at five | 79.08% | 83.08% |
| Long-song F1, 101 songs | 51.33% | 55.81% |
| 40-token excerpt F1 | 54.78% | 58.68% |
| Joint F1 without background | 38.73% | 41.27% |
| Joint F1 on fixed Xanth backgrounds | 34.73% | 36.98% |

Keyword F1 improved 4.17 percentage points (paired 95% interval 3.53 to 4.79). The model matched 5,182 of 8,449 reference terms and returned 7,950 terms. The single JS module is 2,494,086 bytes. On a Ryzen 7 9700X, Chromium Worker p50/p95 was 1.4/2.6 ms with SIMD. [Paper](Folia-Models.pdf) · [Test data summary](results/test.json) · [Source](source.zip).

D4 的 500 首测试歌上，关键词 F1 为 **63.20%**，比 Nano 5 高 4.17 个百分点，前五个关键词的精确率为 **83.08%**。这里比较的是同域标注，不同语言和领域的效果会有差异。短文本交互时延及上下文对照见论文图 9。

## Limitations · 局限

Results vary with segmentation, script, rare words and the supplied background. The default stabilizes repeated words. The optional occurrence tint was tested on synthetic modifier swaps and is not guaranteed to improve real lyrics. Reference lists omit some plausible terms. Do not compare the background-free joint score directly to the full theme system. There is no hosted Transformers inference endpoint in this bundle. No raw cache data or song-level examples are distributed.

## Credits and license · 署名与许可

感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 Folia 主题缓存数据集，感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。We thank furry-maimai-fork for providing the Folia theme cache dataset and all contributing Folia Cloud Cache users.

模型材料按 [CC BY-NC-ND 4.0](LICENSE) 发布，程序按 [MIT](licenses/MIT.txt) 发布。仅 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) 官方发行享有[额外模型许可](OFFICIAL-GRANT.md)。Fork 不自动继承商业授权。如需商业使用、商业分发或公开分享模型改编材料，请单独联系 [chthollyphile](https://github.com/chthollyphile)。

The badge covers the model data embedded in the module. Program code and kernels use [MIT](licenses/MIT.txt). Forks need separate authorization for commercial model use or distribution. [License scope](LICENSE.md) · [Provenance](NOTICE.md).

The public model license allows noncommercial sharing of the original materials with attribution. It does not authorize sharing adapted model materials. The original paper and documentation remain under [CC BY-NC-SA 4.0](licenses/CC-BY-NC-SA-4.0.txt).
