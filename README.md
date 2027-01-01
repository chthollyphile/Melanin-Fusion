# Folia Models

**[chthollyphile](https://github.com/chthollyphile)** · 本地推理 · JavaScript / WebAssembly · [Coloring Language in Under Four Megabytes](output/pdf/Folia-Models.pdf)

[Folia Color Lab](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [同词异色 · Live comparison](https://itamiarika-folia-color-lab.static.hf.space/context.html) · [Melanin-Fusion-5](https://huggingface.co/itamiArika/Melanin-Fusion-5) · [Malvi-Nano-6](https://huggingface.co/itamiArika/Malvi-Nano-6)

[在线体验 Malvi Type](https://malvi.cielaniska.top/) · [离线 Demo](demo/index.html) · [中文交互图解](demo/trace.html) · [模型与代码许可](LICENSE.md) · [官方商业特许](OFFICIAL-GRANT.md) · [实验记录](research/README.md) · [Hugging Face 交接](RELEASE.md)

## Coloring Language in Under Four Megabytes

**Same word, different colors.** Type “绿色苹果和红色苹果” (green apple and red apple). With context enabled, Malvi-Nano-6 gives the first “苹果” a muted green (`#8A935C`) and the second a red (`#DD413B`). Switch context off and both become `#D0403E`. These are raw predictions for light mode, before display contrast correction.

**One encoding, many palettes.** Melanin-Fusion-5 turns lyrics into two named themes, eight interface colors and a color for each word or phrase. Keep the lyrics, change the seed or steer the palette with cover colors. The **3.96 MB SDK** runs locally and includes the Nano components it uses.

**不到 4 MB，从一个词到整首歌。** 输入「绿色苹果和红色苹果」，开启语境着色，Nano 给前一个「苹果」橄榄绿（`#8A935C`），给后一个「苹果」红色（`#DD413B`）。关掉语境着色，两处都是 `#D0403E`。以上是浅色模式下未经显示对比度校正的原始预测。

**歌词只需编码一次。** Fusion 生成一对有名字的明暗主题、八个界面色和逐词配色。换个种子就能试另一版，也可以用封面主色引导。完整 SDK 为 **3.96 MB**，已经包含所需的 Nano 组件，推理在本机完成。

**Multilingual keyword and phrase extraction in 2.49 MB.** The standalone [Malvi-Nano-6](models/Malvi-Nano-6) module ranks words and phrases as you type. Its learned semantic table stores 16 four-bit values per vector, down from 384 FP32 values offline. That is **a 192× reduction in storage per vector** (1,536 to 8 bytes), excluding indices and other weights.

**2.49 MB 的多语言选词与短语模型。** 独立版 Malvi-Nano-6 可以随输入实时重排关键词和短语。离线提取的 384 维 FP32 语义向量压成 16 个 4 位数，每条向量从 1,536 字节减至 8 字节。**192 倍**仅指向量本身，不含索引和其他权重。

[Try both models](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [Swap red and green / 交换红绿](https://itamiarika-folia-color-lab.static.hf.space/#apples) · [Read the paper / 英文论文](output/pdf/Folia-Models.pdf)

| Warm operation · 热推理任务 | Median · 中位数 | p95 |
|---|---:|---:|
| Nano · short text edit / 短文本编辑 | **0.10 ms** | 0.30 ms |
| Fusion 1.2 · full song to themes / 原文生成整曲主题 | **2.8 ms** | 4.5 ms |
| Fusion 1.2 · one more theme / 已编码后每个主题变体 | **0.15 ms** | 0.213 ms |
| Fusion 1.2 · first full word map / 已编码后首次全词着色 | 1.4 ms | 2.9 ms |

Ryzen 7 9700X, Chromium 153 Worker. [Nano](research/results/comparisons/apples.json) includes segmentation, inference and messaging for 2,000 edits of 1–9 Chinese characters. [Fusion](research/results/fusion5/sdk-1.2.0.json) uses 500 D4 validation songs, text only. Each cached sample averages eight renders after one encoding pass. Timings exclude UI work and the demo’s seed selection. Device and load matter.

测试使用 Ryzen 7 9700X 和 Chromium 153 Worker。Nano 统计 2,000 次 1–9 字中文编辑，含分词、推理和线程通信。Fusion 使用 D4 验证集 500 首歌的纯文本。变体耗时先将每首歌连续生成 8 版的时间除以 8，再跨歌统计。计时均不含界面绘制和演示页选种，结果随设备和负载变化。

The [Fusion SDK](models/Melanin-Fusion-5) totals 3,964,177 bytes including the CLI and types. Its three runtime files total 3,959,018 bytes. The standalone Nano module is 2,494,086 bytes. MB uses decimal units. The demo bundles both models. 输入语言和分词会影响结果，语言标签不代表各语种表现相同。Demo 同时加载两款模型，以上体积均按单款计算。

## SDK 1.2.0 · 全词着色

The five SDK files match **1.2.0-rc.3** byte for byte. The learned weights are unchanged. `paintLyrics` colors each occurrence in context by default. `rank` exposes the full ranking before overlap resolution. For an existing theme, `prepareLyrics({ lyrics }).fillLyrics(theme, { highlight: 1 })` fills gaps and keeps supplied colors, including manual overrides. Check their contrast separately.

正式版的五个文件与 **1.2.0-rc.3** 完全一致，沿用原权重。`paintLyrics` 默认按语境逐次着色，`rank` 返回消解重叠前的完整排名。已有主题可以用 `prepareLyrics` 和 `fillLyrics` 补齐缺色，保留原有及手动词色。已有颜色的对比度需要单独检查。

**Migration · 迁移** — `chroma` ranges from 0 to 1 and defaults to **0.5**. Pass `chroma: 0` on each call to match 1.1 theme colors. Use the original, untrimmed text for half-open UTF-16 offsets. **新版彩度默认 0.5**，范围 0–1。每次调用传 `chroma: 0` 可复现 1.1 配色。位置为原文中左闭右开的 UTF-16 区间，请保留首尾空格和换行。

![Folia Color Lab](demo/preview.png)

## Run locally · 运行

Open `demo/index.html` offline, or run the examples below with Node 22+ and Intl.Segmenter. Keep `foliaTheme.mjs`, `weights.mjs` and `weights.bin` together. The standalone word model needs only `malvi6.mjs`.

下载到本机后，双击 demo/index.html 即可体验。输入的正文、导入的 TXT / LRC 及封面在本机处理。支持中英文界面和 JSON 导出。直接运行模型可使用支持 Intl.Segmenter 的 Node 22 或更高版本。

```js
import {prepare} from './models/Melanin-Fusion-5/foliaTheme.mjs';
import {analyze, colorize} from './models/Malvi-Nano-6/malvi6.mjs';

const lyrics = '风把晚霞送到河岸，灯火映在水里。';
const paint = prepare({lyrics});
const {theme} = paint();
console.log(paint.paintLyrics({
    lightBackground: theme.light.backgroundColor,
    darkBackground: theme.dark.backgroundColor
}));
console.log(paint({seed: 42, diversity: 0.6}).theme);
console.log(paint({colors: ['#367b93'], power: 0.75}).theme);
console.log(analyze('绿色苹果和红色苹果', {contextual: true}).occurrences);
console.log(colorize(['暖色的', '海', '与', '冰冷的', '海'], {contextual: true}));
```

```sh
node models/Melanin-Fusion-5/cli.mjs --seed 42 --diversity 0.6 lyrics.txt "#367b93"
node models/Malvi-Nano-6/cli.mjs analyze lyrics.txt
```

浏览器集成时将 foliaTheme.mjs、weights.mjs 和 weights.bin 一同部署，保持文件名与相对位置。使用同源模块 Worker。weights.bin 包含内部压缩数据，静态服务器按普通二进制文件发送。Malvi-Nano-6 只需 malvi6.mjs。参阅 [Fusion 类型](models/Melanin-Fusion-5/foliaTheme.d.mts) 与 [Malvi 用法](models/Malvi-Nano-6/USAGE.md)。

## Shuffle · 换一版

Choose **Color all words** for a contextual preview, then vary chroma or switch palettes. **Shuffle** compares up to 12 local seeds. **Previous** revisits a seed. The theme JSON keeps its existing format and omits the full occurrence map. Keep the seed, diversity, chroma, cover settings, text and SDK version for replay.

「全词着色预览」按出现位置显示词色，预览位置表不会写入主题 JSON。彩度 50% 为新版默认，0% 对应 1.1 的原色。

自动生成使用种子 0。点击「换一版」后可调整变化幅度、点「上一版」回退或「还原原版」。页面在本机比较 12 个随机种子，优先选择与当前及最近三版有明显色差、名称较少重复的方案。封面调整保留种子。JSON 仍然只含明暗主题，非零变体的文件名记录种子和幅度百分数。要完整复现，保留相同版本、原文与分词、封面色板、强度和彩度，也可直接保存最终 JSON。

- `generate({lyrics, seed, diversity})` 与 `prepare({lyrics})({seed, diversity})` 均可用。种子取 0 至 4294967295 的整数。省略种子、种子为 0 或幅度为 0 时精确复用原版。非零种子的幅度默认为 0.6，范围为 0 至 1。
- 非零种子和原文共同决定采样。推理层按词的语境得分和颜色选择参考方向，在 OKLab 中比较八个变化方向，协调调整两套主题，再做封面引导与对比度校正。成对名称从原来的前十名中按分数抽取。词序不变。纯音乐可用标题，完全无文字时走内置配色。不同种子可能产生相同名称或近似颜色。
- [SDK 1.1 历史实验](research/results/fusion5/variants-v1.1.json)的 500 首验证歌中，纯文字跨歌近重复率从 13.40% 降至 3.68%，配色误差从 5.06 升至 5.61。变体用于探索。默认输出保留原模型的判断，未重训或修改权重。复用已编码歌曲后单个变体的批内平均耗时中位数为 0.175 ms，未计页面挑选和渲染。

## 研究结果

新版[英文论文](output/pdf/Folia-Models.pdf)第 7–10 页给出两个模型的训练过程与选模依据，第 11–15 页比较外部方法和多语言迁移。第 14 页的[同词异色实验](demo/context.html)可以离线运行。第 16–17 页保留内部基线与消融，第 18–19 页分别给出整曲推理、复用状态和全文着色的计时。[实验协议与复核方式](research/benchmark/README.md)区分公开测试材料与需要原 D4 环境的实验。

在 D4 的 500 首测试歌上，第五版相对于 Fusion-4 原候选，歌词与色板的配对增益从 1.7738 升至 1.8610。每 1,000 个标题中的不同名称从 633 增至 798，主要得益于复用惩罚。词与词色联合 F1 为 37.86%，略低于原候选的 37.99%。独立 Nano 6 相比 Nano 5 的关键词 F1 从 59.03% 升至 63.20%。背景与任务不同，不能跨任务直接比较联合 F1。

[系统架构](output/figures/architecture.svg)与[歌词示例](output/figures/worked-example.svg)分别见论文第 2、4 页。第 5 页展示 [Malvi-Nano-6 的候选重排与双头注意力](output/figures/malvi-nano-6.svg)，第 6 页展示 [Melanin-Fusion-5 的共享层和训练范围](output/figures/melanin-fusion-5.svg)。两页均列出层宽及稠密层参数量。

在完整仓库中运行 `node scripts/trace.mjs` 可重算示例。`node scripts/architecture.mjs` 用定版模型核对两幅注意力热图及各层权重形状，不需要训练数据。

英文技术论文、[Typst 源稿](paper/Folia-Models.typ)、[BibTeX](paper/citation.bib) 与 [CITATION.cff](CITATION.cff) 一并提供。报告未经同行评审。公开材料支持推理重建和汇总结果核对，没有开放完整训练流水线与原始数据。

## 构建与发布

完整仓库可按 [RELEASE.md](RELEASE.md) 构建。release 目录由脚本生成，本地发布材料包括两个 Model 目录、一个 Static Space、独立下载包、研究压缩包和 SHA-256 文件。没有自动上传任务。独立分包按各自 README 使用，不需要再从整仓库构建。

## Credits and licenses · 致谢与许可

We thank [furry-maimai-fork](https://github.com/furry-maimai-fork) for the Folia theme cache dataset and all Folia Cloud Cache users who contributed. Inference and demo code use MIT. Model materials use CC BY-NC-ND 4.0. The additional commercial grant for official [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) releases does not extend automatically to forks. Contact [chthollyphile](https://github.com/chthollyphile) for separate permission.

感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 **Folia 主题缓存数据集**，感谢所有为数据集贡献数据的 **Folia Cloud Cache 用户**。详见 [NOTICE.md](NOTICE.md)。

模型材料使用 **CC BY-NC-ND 4.0**，推理代码、内核和 Demo 采用 **[MIT](licenses/MIT.txt)**。指定的 [Folia 共用组件](licenses/FOLIA-COMPONENTS.md)可选 MIT 或 AGPL-3.0-only，主应用和研究方法代码节选保留 AGPLv3。[官方模型特许](OFFICIAL-GRANT.md) 适用于 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) 官方发行。其他 fork 不会自动获得模型的商业使用及商业分发权。模型公共许可不授权公开分享改编模型。论文和原创图文继续使用 CC BY-NC-SA 4.0。如需单独授权，请直接联系 [chthollyphile](https://github.com/chthollyphile)。

## English

Two offline JavaScript models are provided. Use Melanin-Fusion-5 for named light and dark themes, or Malvi-Nano-6 for term selection and word colors. The local demo supports English. The technical paper is in English. No hosted API is required.

Model materials are licensed under CC BY-NC-ND 4.0. The public model license does not authorize sharing adaptations. The SDKs, kernels and demos use MIT. Shared components listed in the license map offer MIT OR AGPL-3.0-only. The main Folia application remains AGPLv3. The original paper and documentation are CC BY-NC-SA 4.0. The additional commercial model grant for official Folia releases does not automatically cover forks. Contact [chthollyphile](https://github.com/chthollyphile) for separate model authorization. We thank [furry-maimai-fork](https://github.com/furry-maimai-fork) for providing the Folia theme cache dataset and all Folia Cloud Cache users who contributed data.
