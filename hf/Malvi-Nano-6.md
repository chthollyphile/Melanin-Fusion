---
license: cc-by-nc-nd-4.0
language:
- zh
- en
- ja
- ko
tags:
- folia
- on-device
- javascript
- webassembly
- keyword-extraction
- phrase-ranking
- contextual-color
---
# Malvi-Nano-6

**[chthollyphile](https://github.com/chthollyphile) · Folia · Contextual phrase ranking and word color**

[**Coloring Language in Under Four Megabytes**](Folia-Models.pdf) · [BibTeX](citation.bib) · [Figure 9 · Live context comparison](https://itamiarika-folia-color-lab.static.hf.space/context.html)

在「绿色苹果和红色苹果」中，同一名词出现两次。开启 `contextual: true` 后，按 `occurrences` 的起止位置取色，两处「苹果」就能各自响应附近的修饰词。[下载离线对照页](context.html)。

To keep repeated words distinct, render the spans in `analyze(text, { contextual: true }).occurrences`. The type-level keyword list has a single color pair for each word.

从原文提取关键词、短语、出现位置和明暗词色，或直接给一组词上色。正式配置为 versewide-431。独立使用时无需整曲主题模型。

A standalone JavaScript module for keyword extraction, UTF-16 text spans and foreground colors. It uses two attention heads, relative positions and up to eight neighboring terms to rerank a shortlist. Compact lexical and character representations are embedded. There is no runtime dependency on MiniLM or an inference server.

[Try Malvi Type in your browser](https://malvi.cielaniska.top/). It colors all words and detected phrases locally. The demo removes the keyword threshold and term cap used for the benchmark.

[Try both models in Folia Color Lab](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [Companion model · Melanin-Fusion-5](https://huggingface.co/itamiArika/Melanin-Fusion-5)

## Run locally

Use a recent Node or browser with Intl.Segmenter. Download malvi6.mjs. The module includes the weights and SIMD kernel, with a JavaScript fallback. See [API details](USAGE.md) and [types](malvi6.d.mts).

```js
import { analyze, colorize } from './malvi6.mjs';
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

## Training and evaluation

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

## Limitations · 局限

Results vary with segmentation, script, rare words and the supplied background. The default stabilizes repeated words. The optional occurrence tint was tested on synthetic modifier swaps and is not guaranteed to improve real lyrics. Reference lists omit some plausible terms. Do not compare the background-free joint score directly to the full theme system. There is no hosted Transformers inference endpoint in this bundle. No raw cache data or song-level examples are distributed.

## Credits and license · 署名与许可

感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 Folia 主题缓存数据集，感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。We thank furry-maimai-fork for providing the Folia theme cache dataset and all contributing Folia Cloud Cache users.

模型材料按 [CC BY-NC-ND 4.0](LICENSE) 发布，程序按 [MIT](licenses/MIT.txt) 发布。仅 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) 官方发行享有[额外模型许可](OFFICIAL-GRANT.md)。Fork 不自动继承商业授权。如需商业使用、商业分发或公开分享模型改编材料，请单独联系 [chthollyphile](https://github.com/chthollyphile)。

The badge covers the model data embedded in the module. Program code and kernels use [MIT](licenses/MIT.txt). Forks need separate authorization for commercial model use or distribution. [License scope](LICENSE.md) · [Provenance](NOTICE.md).

The public model license allows noncommercial sharing of the original materials with attribution. It does not authorize sharing adapted model materials. The original paper and documentation remain under [CC BY-NC-SA 4.0](licenses/CC-BY-NC-SA-4.0.txt).
