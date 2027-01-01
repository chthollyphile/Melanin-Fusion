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
- theme-generation
- color-palette
---
# Melanin-Fusion-5

**[chthollyphile](https://github.com/chthollyphile) · Folia · Joint on-device theme generation**

输入原文，输出成对命名的明暗主题、八个界面颜色和关键词颜色。可将封面提取出的代表色作为引导。适合音乐播放器和文本阅读器的本地主题预览。每个主题输出可独立保存。

This JavaScript model maps text to paired light and dark themes with names, palettes and highlighted terms. It shares final contextual phrase states with Malvi-Nano-6. It already includes the components it uses. There is no second model download. Language tags indicate supported input examples, not equal accuracy across languages.

[Try both models in Folia Color Lab](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [Companion model · Malvi-Nano-6](https://huggingface.co/itamiArika/Malvi-Nano-6)

## Run locally

Download this folder. Keep the three runtime files foliaTheme.mjs, weights.mjs and weights.bin together. Use a recent Node release with Intl.Segmenter. No Python, GPU, API key or hosted inference is required. In a browser, use an ES module Worker and serve weights.bin unchanged from the same directory.

```js
import { prepare } from './foliaTheme.mjs';
const render = prepare({ lyrics: '云影落入长河，风从远岸来。' });
const plain = render().theme;
const guided = render({ colors: ['#347e91', '#e4ac76'], power: 0.75 }).theme;
console.log(plain.light.name, guided.dark.backgroundColor);
```

```sh
node cli.mjs lyrics.txt "#347e91"
```

封面可先缩至 50×50，传 RGBA 像素给 extractThemeColorsFromPixels(pixels, 5)。缺图、弱色或力度为零时保留歌词配色。图片解码和取色在主模型外完成。纯音乐可用 title 与 instrumental。API 见 [类型声明](foliaTheme.d.mts)。

## Method and validation

The formal Malvi-Nano-6 ranking pass supplies at most 16 candidates. A trainable 24-dimensional contextual block pools them into 156 features. The palette, paired-name, keyword and tint losses update that block. Initial search and attention remain frozen. Nine settings were evaluated at three seeds on D4 snapshot-17328 with 9,946 training, 500 validation and 500 test songs. Selection used validation only.

| D4, 500 songs without a cover | Fusion-4 around | Fusion-4 direct swap | Fusion-5 |
|---|---:|---:|---:|
| Palette error ↓ | 5.0884 | 5.0884 | 5.0690 |
| Within-script pairing gain ↑ | 1.7738 | 1.7738 | 1.8610 |
| Near duplicates ↓ | 11.2% | 11.2% | 10.4% |
| Unique names out of 1,000 | 633 | 633 | 798 |
| Title character F1 | 32.98% | 32.98% | 33.38% |
| Keyword F1 | 63.12% | 63.21% | 63.25% |
| Word and color joint F1 | 37.99% | 37.85% | 37.86% |

Pairing gain versus Fusion-4 increased by 0.0872 (paired 95% interval 0.0519 to 0.1208). Name diversity increased with a reuse penalty. Title accuracy and word-color quality did not improve conclusively. The complete binary SDK payload is 3,945,815 bytes, excluding documentation. Warm Chromium Worker p50/p95 was 2.8/4.8 ms on a Ryzen 7 9700X. Full calls can exceed 4 ms. This repository contains a custom JS runtime. It does not expose a Transformers pipeline.

## Limitations · 局限

The evaluation reuses a historical test set. Colors reflect teacher annotations, not a universal aesthetic preference. The finite Chinese title bank can repeat names and produce poor matches on rare or multilingual inputs. Rounding, fonts, background images and real visual layouts affect readability. Review outputs in the target interface. Do not infer personal traits or emotional state from a palette. The release excludes raw cache records and individual songs. See [paper](Folia-Models.pdf), [aggregate results](results/test-scores.json) and [source](source.zip).

## Credits and license · 署名与许可

感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 Folia 主题缓存数据集，感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。We thank furry-maimai-fork for providing the Folia theme cache dataset and all contributing Folia Cloud Cache users.

模型材料按 [CC BY-NC-ND 4.0](LICENSE) 提供，代码按 [MIT](licenses/MIT.txt) 提供。只有 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) 的官方发行享有[额外模型许可](OFFICIAL-GRANT.md)。其他 fork 若需商业使用、商业分发或公开分享模型改编材料，须单独联系 [chthollyphile](https://github.com/chthollyphile) 获得授权。

The license badge applies to model materials. Code and kernels use [MIT](licenses/MIT.txt). Forks do not inherit the official commercial model grant. Contact [chthollyphile](https://github.com/chthollyphile) for separate authorization. [Full scope](LICENSE.md) · [Provenance](NOTICE.md).

The public model license allows noncommercial sharing of the original materials with attribution. It does not authorize sharing adapted model materials. The original paper and documentation remain under [CC BY-NC-SA 4.0](licenses/CC-BY-NC-SA-4.0.txt).
