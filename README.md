# Folia Models

**[chthollyphile](https://github.com/chthollyphile)** · 本地推理 · JavaScript / WebAssembly · [Coloring Language in Under Four Megabytes](output/pdf/Folia-Models.pdf)

[Folia Color Lab](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [同词异色 · 绿色苹果和红色苹果](https://itamiarika-folia-color-lab.static.hf.space/context.html) · [Melanin-Fusion-5](https://huggingface.co/itamiArika/Melanin-Fusion-5) · [Malvi-Nano-6](https://huggingface.co/itamiArika/Malvi-Nano-6)

[在线体验 Malvi Type](https://malvi.cielaniska.top/) · [离线 Demo](demo/index.html) · [中文交互图解](demo/trace.html) · [模型与代码许可](LICENSE.md) · [官方商业特许](OFFICIAL-GRANT.md) · [实验记录](research/README.md) · [Hugging Face 交接](RELEASE.md)

Melanin-Fusion-5 从文字生成一对明暗主题。Malvi-Nano-6 负责从文本中选词、重排短语和为词着色。两个包都可独立运行。Fusion-5 已集成其所用的 Nano 6 组件，生成主题无需再次加载 Malvi 的独立包。

| 模型 | 适用场景 | 运行材料 | 浏览器整段热推理中位数 |
|---|---|---:|---:|
| [Melanin-Fusion-5](models/Melanin-Fusion-5) | 明暗名称、八色主题、逐词高亮、主色引导和可复现变体 | 3,948,459 字节，含 CLI 和类型 | 4.5 ms 默认 / 4.4 ms 带种子 |
| [Malvi-Nano-6](models/Malvi-Nano-6) | 独立关键词、原文位置、短语排名及语境词色 | 2,494,086 字节，单个 ES 模块 | 1.4 ms |

表中使用 Ryzen 7 9700X 的 Chromium 153 Worker。Fusion-5 为 v1.1.0 在共享机器上的验证集复测，默认和带种子的整曲 p95 分别为 7.6 和 7.5 ms。同轮旧版中位数 4.6 ms，部署延迟受设备和负载影响。Nano-6 沿用论文的独立词级任务测量。[完整口径与验证汇总](research/results/fusion5/variants-v1.1.json)。

![Folia Color Lab](demo/preview.png)

## 运行

下载到本机后，双击 demo/index.html 即可体验。输入的正文、导入的 TXT / LRC 及封面在本机处理。支持中英文界面和 JSON 导出。直接运行模型可使用支持 Intl.Segmenter 的 Node 22 或更高版本。

```js
import {prepare} from './models/Melanin-Fusion-5/foliaTheme.mjs';
import {analyze, colorize} from './models/Malvi-Nano-6/malvi6.mjs';

const lyrics = '风把晚霞送到河岸，灯火映在水里。';
const paint = prepare({lyrics});
console.log(paint().theme);
console.log(paint({seed: 42, diversity: 0.6}).theme);
console.log(paint({colors: ['#367b93'], power: 0.75}).theme);
console.log(analyze(lyrics).occurrences);
console.log(colorize(['暖色的', '海', '与', '冰冷的', '海'], {contextual: true}));
```

```sh
node models/Melanin-Fusion-5/cli.mjs --seed 42 --diversity 0.6 lyrics.txt "#367b93"
node models/Malvi-Nano-6/cli.mjs analyze lyrics.txt
```

浏览器集成时将 foliaTheme.mjs、weights.mjs 和 weights.bin 一同部署，保持文件名与相对位置。使用同源模块 Worker。weights.bin 包含内部压缩数据，静态服务器按普通二进制文件发送。Malvi-Nano-6 只需 malvi6.mjs。参阅 [Fusion 类型](models/Melanin-Fusion-5/foliaTheme.d.mts) 与 [Malvi 用法](models/Malvi-Nano-6/USAGE.md)。

## 换一版 · SDK v1.1.0

自动生成时沿用原版。点击「换一版」后可调整变化幅度、点「上一版」回退或「还原原版」。页面在本机比较 12 个随机种子，优先选择与当前及最近三版有明显色差、名称较少重复的方案。封面调整保留种子。JSON 仍然只含明暗主题，非零变体的文件名记录种子和幅度百分数。要完整复现，保留相同版本、原文与分词、封面色板和强度，也可直接保存最终 JSON。

- `generate({lyrics, seed, diversity})` 与 `prepare({lyrics})({seed, diversity})` 均可用。种子取 0 至 4294967295 的整数。省略种子、种子为 0 或幅度为 0 时精确复用原版。非零种子的幅度默认为 0.6，范围为 0 至 1。
- 非零种子和原文共同决定采样。推理层按词的语境得分和颜色选择参考方向，在 OKLab 中比较八个变化方向，协调调整两套主题，再做封面引导与对比度校正。成对名称从原来的前十名中按分数抽取。词序不变。纯音乐可用标题，完全无文字时走内置配色。不同种子可能产生相同名称或近似颜色。
- [500 首验证歌](research/README.md)中，纯文字跨歌近重复率从 13.40% 降至 3.68%，配色误差从 5.06 升至 5.61。变体用于探索。默认输出保留原模型的判断，未重训或修改权重。复用已编码歌曲后单个变体的批内平均耗时中位数为 0.175 ms，未计页面挑选和渲染。

## 研究结果

新版[英文论文](output/pdf/Folia-Models.pdf)第 7–10 页给出两个模型的训练过程与选模依据，第 11–15 页比较外部方法和多语言迁移。第 14 页的[同词异色实验](demo/context.html)可以离线运行。第 16–17 页保留内部基线与消融，第 18–19 页分别给出整曲推理、复用状态和全文着色的计时。[实验协议与复核方式](research/benchmark/README.md)区分公开测试材料与需要原 D4 环境的实验。

在 D4 的 500 首测试歌上，第五版相对于 Fusion-4 原候选，歌词与色板的配对增益从 1.7738 升至 1.8610。每 1,000 个标题中的不同名称从 633 增至 798，主要得益于复用惩罚。词与词色联合 F1 为 37.86%，略低于原候选的 37.99%。独立 Nano 6 相比 Nano 5 的关键词 F1 从 59.03% 升至 63.20%。背景与任务不同，不能跨任务直接比较联合 F1。

[系统架构](output/figures/architecture.svg)与[歌词示例](output/figures/worked-example.svg)分别见论文第 2、4 页。第 5 页展示 [Malvi-Nano-6 的候选重排与双头注意力](output/figures/malvi-nano-6.svg)，第 6 页展示 [Melanin-Fusion-5 的共享层和训练范围](output/figures/melanin-fusion-5.svg)。两页均列出层宽及稠密层参数量。

在完整仓库中运行 `node scripts/trace.mjs` 可重算示例。`node scripts/architecture.mjs` 用定版模型核对两幅注意力热图及各层权重形状，不需要训练数据。

英文技术论文、[Typst 源稿](paper/Folia-Models.typ)、[BibTeX](paper/citation.bib) 与 [CITATION.cff](CITATION.cff) 一并提供。报告未经同行评审。公开材料支持推理重建和汇总结果核对，没有开放完整训练流水线与原始数据。

## 构建与发布

完整仓库可按 [RELEASE.md](RELEASE.md) 构建。release 目录由脚本生成，本地拟发布材料包括两个 Model 目录、一个 Static Space、独立下载包、研究压缩包和 SHA-256 文件。没有自动上传任务。独立分包按各自 README 使用，不需要再从整仓库构建。

## 致谢与许可

感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 **Folia 主题缓存数据集**，感谢所有为数据集贡献数据的 **Folia Cloud Cache 用户**。详见 [NOTICE.md](NOTICE.md)。

模型材料使用 **CC BY-NC-ND 4.0**，推理代码、内核和 Demo 采用 **[MIT](licenses/MIT.txt)**。指定的 [Folia 共用组件](licenses/FOLIA-COMPONENTS.md)可选 MIT 或 AGPL-3.0-only，主应用和研究方法代码节选保留 AGPLv3。[官方模型特许](OFFICIAL-GRANT.md) 适用于 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) 官方发行。其他 fork 不会自动获得模型的商业使用及商业分发权。模型公共许可不授权公开分享改编模型。论文和原创图文继续使用 CC BY-NC-SA 4.0。如需单独授权，请直接联系 [chthollyphile](https://github.com/chthollyphile)。

## English

Two offline JavaScript models are provided. Use Melanin-Fusion-5 for named light and dark themes, or Malvi-Nano-6 for term selection and word colors. The local demo supports English. The technical paper is in English. No hosted API is required.

Model materials are licensed under CC BY-NC-ND 4.0. The public model license does not authorize sharing adaptations. The SDKs, kernels and demos use MIT. Shared components listed in the license map offer MIT OR AGPL-3.0-only. The main Folia application remains AGPLv3. The original paper and documentation are CC BY-NC-SA 4.0. The additional commercial model grant for official Folia releases does not automatically cover forks. Contact [chthollyphile](https://github.com/chthollyphile) for separate model authorization. We thank [furry-maimai-fork](https://github.com/furry-maimai-fork) for providing the Folia theme cache dataset and all Folia Cloud Cache users who contributed data.
