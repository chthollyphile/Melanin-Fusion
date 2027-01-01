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
- theme-generation
- color-palette
---
# Melanin-Fusion-5

**[chthollyphile](https://github.com/chthollyphile) · Melanin-Fusion · Joint on-device theme generation**

[**Coloring Language in Under Four Megabytes**](Folia-Models.pdf) · [BibTeX](citation.bib) · [Source / 推理源码](source.zip) · [Figure 9 · Live context comparison](https://itamiarika-folia-color-lab.static.hf.space/context.html)

**One encoding, many palettes.** Turn lyrics into two named themes, eight interface colors and contextual colors for every word or phrase. Change the seed, adjust chroma or guide the palette with cover colors, all on device. The **3.96 MB SDK** includes its Malvi-Nano-6 components. No second model download is needed.

**不到 4 MB，从逐词着色到整曲配色。** 编码一次歌词，得到一对有名字的明暗主题、八个界面色和随语境变化的逐词配色。换个种子试另一版，或用封面主色引导。完整 SDK 为 **3.96 MB**，内含所需的 Malvi-Nano-6 组件，推理在本机完成。

**2.8 ms per song, 0.15 ms for another theme.** On 500 D4 validation songs in a warm Chromium 153 Worker on a Ryzen 7 9700X, text-to-theme latency was 2.8 ms median and 4.5 ms p95. After encoding, the per-song average for eight variants was 0.15 ms median and 0.213 ms p95 per variant. These measurements exclude UI drawing and the demo’s seed selection.

**整曲中位数 2.8 ms，复用编码后每版 0.15 ms。** [正式版实测](results/sdk-1.2.0.json)使用 Ryzen 7 9700X、Chromium 153 Worker 和 500 首 D4 验证歌。整曲纯文本热推理 p95 为 4.5 ms。变体先按每首连续生成 8 版取均值，再跨歌统计，p95 为 0.213 ms。均不含页面绘制和选种。

## SDK 1.2.0 · 全词着色

The five SDK files match **1.2.0-rc.3** byte for byte. The learned weights are unchanged. `paintLyrics` colors each occurrence in context by default. `rank` exposes the full ranking before overlap resolution. For an existing theme, `prepareLyrics({ lyrics }).fillLyrics(theme, { highlight: 1 })` fills gaps and keeps supplied colors, including manual overrides. Check their contrast separately.

正式版的五个文件与 **1.2.0-rc.3** 完全一致，沿用原权重。`paintLyrics` 默认按语境逐次着色，`rank` 返回消解重叠前的完整排名。已有主题可以用 `prepareLyrics` 和 `fillLyrics` 补齐缺色，保留原有及手动词色。已有颜色的对比度需要单独检查。

**Migration · 迁移** — `chroma` ranges from 0 to 1 and defaults to **0.5**. Pass `chroma: 0` on each call to match 1.1 theme colors. Use the original, untrimmed text for half-open UTF-16 offsets. **新版彩度默认 0.5**，范围 0–1。每次调用传 `chroma: 0` 可复现 1.1 配色。位置为原文中左闭右开的 UTF-16 区间，请保留首尾空格和换行。

[SDK manifest · 文件与校验值](sdk.json) · [RC3 replay · 兼容性验证](results/rendering-rc3.json)

[Try both models in Folia Color Lab](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [Companion model · Malvi-Nano-6](https://huggingface.co/itamiArika/Malvi-Nano-6)

## Run locally · 本地使用

Download this folder. Keep the three runtime files foliaTheme.mjs, weights.mjs and weights.bin together. Use a recent Node release with Intl.Segmenter. No Python, GPU, API key or hosted inference is required. In a browser, use an ES module Worker and serve weights.bin unchanged from the same directory.

```js
import { prepare } from './foliaTheme.mjs';
const render = prepare({ lyrics: '云影落入长河，风从远岸来。' });
const plain = render().theme;
const map = render.paintLyrics({
    lightBackground: plain.light.backgroundColor,
    darkBackground: plain.dark.backgroundColor
});
console.log(map.spans, map.palette);
const alternate = render({ seed: 42, diversity: 0.6 }).theme;
const guided = render({ colors: ['#347e91', '#e4ac76'], power: 0.75 }).theme;
console.log(plain.light.name, guided.dark.backgroundColor);
```

```sh
node cli.mjs --seed 42 --diversity 0.6 lyrics.txt "#347e91"
```

封面可先缩至 50×50，传 RGBA 像素给 extractThemeColorsFromPixels(pixels, 5)。缺图、弱色或力度为零时保留歌词配色。图片解码和取色在主模型外完成。纯音乐可用 title 与 instrumental。API 见 [类型声明](foliaTheme.d.mts)。

## Optional variations · 主题变体

彩度为 0 时可复现早期默认主题。点击演示页的「换一版」或为推理传入非零种子即可探索其他配色和名称。种子为 0 到 4294967295 的整数，变化幅度为 0 到 1，默认 0.6。种子或幅度为 0 时返回原版。保留相同的 SDK、文字、分词、主色、引导强度、种子、彩度和幅度可复现选中的方案。

Both `generate({ lyrics, seed, diversity })` and the renderer returned by `prepare` accept the options. The seed is an unsigned 32-bit integer. Omitting it, setting it to zero or setting diversity to zero preserves the original output. Diversity ranges from 0 to 1 and defaults to 0.6. Reuse the renderer to change the cover strength or sample another variant without encoding the song again.

For text inputs the runtime conditions a local sampler on the source and seed. It uses contextual keyword scores and colors to guide eight possible OKLab rotations, adjusts paired palette roles, then applies cover guidance and contrast correction. Names are sampled as intact pairs from the ten highest scoring pairs. Keywords retain their order. With no usable text the built-in generator handles the seed. Names can repeat. No weights changed.

In [SDK 1.1 validation](results/variants-v1.1.json), 500 songs under both cover policies gave 1,000 exact default matches to v1.0.0. Seeds 1–8 at diversity 0.6 yielded eight distinct palettes per song and policy. Across songs, mean text-only near duplicates fell from 13.40% to 3.68%, while palette error rose from 5.06 to 5.61 and pairing gain fell from 1.78 to 1.62. The measurements cover fixed seeds. The demo also considers recent choices. These results do not measure human preference.

SDK 1.2.0 totals **3,964,177 bytes** for all five SDK files, or **3,959,018 bytes** for the three runtime files. The hosted Lab also includes the standalone Nano demo. Language tags indicate example inputs. Results vary with language and segmentation.

The [full-map replay](results/rendering-rc3.json) covered 148,838 segmented tokens in 139,109 non-overlapping spans, including 8,082 phrases. This measures coverage, not color accuracy. All 1,000 theme comparisons with SDK 1.1 at `chroma: 0` matched across two cover settings. The paper reports the original model and the RC3 evaluation under their original version names.

[全文复测](results/rendering-rc3.json)中，139,109 个无重叠区间覆盖了全部 148,838 个分词，其中有 8,082 个短语区间。这衡量的是覆盖范围，不能据此判断颜色是否符合个人偏好。两种封面条件下，`chroma: 0` 的 1,000 组主题都与 1.1 完全一致。

## Method and validation · original default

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

Pairing gain versus Fusion-4 increased by 0.0872 (paired 95% interval 0.0519 to 0.1208). Name diversity increased with a reuse penalty. Title accuracy and word-color quality did not improve conclusively. The paper measured v1.0.0 at 3,945,815 bytes with a warm Chromium Worker p50/p95 of 2.8/4.8 ms on a Ryzen 7 9700X. Full calls can exceed 4 ms. This repository contains a custom JS runtime. It does not expose a Transformers pipeline.

## Limitations · 局限

The evaluation reuses a historical test set. Colors reflect teacher annotations, not a universal aesthetic preference. The finite Chinese title bank can repeat names and produce poor matches on rare or multilingual inputs. Rounding, fonts, background images and real visual layouts affect readability. Review outputs in the target interface. Do not infer personal traits or emotional state from a palette. The release excludes raw cache records and individual songs. See [paper](Folia-Models.pdf), [aggregate results](results/test-scores.json) and [source](source.zip).

## Credits and license · 署名与许可

感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 Folia 主题缓存数据集，感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。We thank furry-maimai-fork for providing the Folia theme cache dataset and all contributing Folia Cloud Cache users.

模型材料按 [CC BY-NC-ND 4.0](LICENSE) 提供，代码按 [MIT](licenses/MIT.txt) 提供。只有 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) 的官方发行享有[额外模型许可](OFFICIAL-GRANT.md)。其他 fork 若需商业使用、商业分发或公开分享模型改编材料，须单独联系 [chthollyphile](https://github.com/chthollyphile) 获得授权。

The license badge applies to model materials. Code and kernels use [MIT](licenses/MIT.txt). Forks do not inherit the official commercial model grant. Contact [chthollyphile](https://github.com/chthollyphile) for separate authorization. [Full scope](LICENSE.md) · [Provenance](NOTICE.md).

The public model license allows noncommercial sharing of the original materials with attribution. It does not authorize sharing adapted model materials. The original paper and documentation remain under [CC BY-NC-SA 4.0](licenses/CC-BY-NC-SA-4.0.txt).
