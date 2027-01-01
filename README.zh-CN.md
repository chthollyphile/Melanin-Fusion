<p align="center">
  <img src="assets/readme/melanin-fusion.svg" width="100%" alt="Melanin-Fusion · Coloring Language in Under Four Megabytes">
</p>

<p align="center">
  <a href="https://github.com/chthollyphile/Melanin-Fusion/releases/latest"><img src="https://img.shields.io/github/v/release/chthollyphile/Melanin-Fusion?style=flat-square&amp;logo=github&amp;logoColor=white&amp;label=Release&amp;color=117865" alt="最新正式版"></a>
  <a href="https://github.com/chthollyphile/Melanin-Fusion/stargazers"><img src="https://img.shields.io/github/stars/chthollyphile/Melanin-Fusion?style=flat-square&amp;logo=github&amp;logoColor=white&amp;label=Stars&amp;color=d39a26" alt="GitHub 星标数"></a>
  <a href="https://github.com/chthollyphile/Melanin-Fusion/releases"><img src="https://img.shields.io/github/downloads/chthollyphile/Melanin-Fusion/total?style=flat-square&amp;logo=github&amp;logoColor=white&amp;label=Downloads&amp;color=3178ad" alt="历次 GitHub Release 附件累计下载量"></a>
  <br>
  <a href="https://huggingface.co/itamiArika/Melanin-Fusion-5"><img src="https://img.shields.io/badge/Hugging%20Face-Models-ffcd51?style=flat-square&amp;logo=huggingface&amp;logoColor=ffcd51" alt="Hugging Face · Models"></a>
  <a href="source/README.md"><img src="https://img.shields.io/badge/WebAssembly-SIMD-6354C9?style=flat-square&amp;logo=webassembly&amp;logoColor=white" alt="WebAssembly SIMD"></a>
  <a href="licenses/MIT.txt"><img src="https://img.shields.io/badge/Code-MIT-2d709c?style=flat-square&amp;logo=opensourceinitiative&amp;logoColor=white" alt="Inference and demo code · MIT"></a>
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/Models-CC%20BY--NC--ND%204.0-964964?style=flat-square&amp;logo=creativecommons&amp;logoColor=white" alt="Models · CC BY-NC-ND 4.0"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

<h3 align="center">同词异色，一曲多彩。</h3>

<p align="center">
  提取多语言关键词，为每个词和整首歌配色。<br>浏览器与 Node.js 本地推理，无需上传。
</p>

<p align="center">
  <a href="https://huggingface.co/spaces/itamiArika/Folia-Color-Lab"><strong>在线体验 ↗</strong></a>
  &nbsp; · &nbsp; <a href="output/pdf/Folia-Models.pdf">英文论文</a>
  &nbsp; · &nbsp; <a href="https://github.com/chthollyphile/Melanin-Fusion/releases/download/v1.2.0/Melanin-Fusion-5-SDK-1.2.0.zip">下载 SDK</a>
  &nbsp; · &nbsp; <a href="https://malvi.cielaniska.top/">Malvi Type</a>
  &nbsp; · &nbsp; <a href="research/benchmark/README.md">评测方法</a>
</p>

## 让同一个词随语境变色

在「**绿色苹果和红色苹果**」中，「苹果」出现了两次。关闭语境着色，两处都是红色。开启后，前一个「苹果」随修饰词变成橄榄绿，后一个保持红色。

<p><a href="https://itamiarika-folia-color-lab.static.hf.space/#apples"><picture><source media="(max-width: 600px)" srcset="assets/readme/context-zh-narrow.svg"><img src="assets/readme/context-zh.svg" width="100%" alt="Malvi-Nano-6 浅色模式的原始预测。关闭时两处均为 #D0403E，开启后分别为 #8A935C 和 #DD413B。"></picture></a></p>

[**交换红绿，实时体验 ↗**](https://itamiarika-folia-color-lab.static.hf.space/#apples) · [并排对照](https://itamiarika-folia-color-lab.static.hf.space/context.html) · [实测色值](research/results/comparisons/apples.json)

图中展示的是浅色模式下的原始预测。演示页还会根据背景校正显示对比度。试着改动任意一处修饰词，观察对应位置的词色变化。

## 选择模型

| 模型 | 适用场景 | 文件体积¹ |
|:--|:--|--:|
| [**Melanin-Fusion-5**](https://huggingface.co/itamiArika/Melanin-Fusion-5) | 生成成对命名的明暗主题、八个界面色，支持封面主色引导和全词着色 | **3.96 MB** |
| [**Malvi-Nano-6**](https://huggingface.co/itamiArika/Malvi-Nano-6) | 提取多语言关键词、重排短语，按每次出现的语境着色 | **2.49 MB** |

¹ Fusion 已集成所需的 Nano 组件，无需重复下载。含命令行和类型声明的五个 SDK 文件共 3,964,177 字节，浏览器只需三个运行文件，共 3,959,018 字节。Nano 独立模块为 2,494,086 字节。以上均不含文档及演示页面。

<details>
<summary><strong>预览 Folia Color Lab</strong> · 同一段歌词的明暗主题</summary>

![Folia Color Lab 的封面引导、彩度控制与明暗主题预览](demo/preview.png)

勾选「全词着色预览」可按位置查看颜色。「换一版」会在本机比较最多 12 个种子，优先选择与近期版本颜色和名称差异较大的方案。「上一版」可回退。导出的 JSON 保存明暗主题，不含全文位置表。要复现配色，请保留 SDK 版本、原文、分词、封面色板、引导强度、种子、变化幅度和彩度。

</details>

## 快速开始

[下载 SDK 与接入示例](https://github.com/chthollyphile/Melanin-Fusion/releases/download/v1.2.0/Melanin-Fusion-5-SDK-1.2.0.zip)，或在本机打开[离线演示](demo/index.html)。以下代码从仓库根目录运行，使用支持 `Intl.Segmenter` 的 Node.js 22 或更高版本。

### Melanin-Fusion-5

```js
import { prepare } from './models/Melanin-Fusion-5/foliaTheme.mjs';

const render = prepare({ lyrics: '风把晚霞送到河岸，灯火映在水里。' });
const { theme } = render();
const map = render.paintLyrics({
    lightBackground: theme.light.backgroundColor,
    darkBackground: theme.dark.backgroundColor
});

console.log(theme.light.name, theme.dark.name);
console.log(map.spans, map.palette);
console.log(render({ seed: 42, diversity: 0.6 }).theme);
```

歌词只需编码一次，就能得到一对有名字的明暗主题和八个界面色。再次调用 `render` 可以换种子，也可以传入 `colors` 和 `power` 用封面主色引导配色。已有主题可用 `prepareLyrics({ lyrics }).fillLyrics(theme)` 补齐缺失的词色。手动设置的颜色会保留，对比度需另行检查。

> **从 1.1 升级** · SDK 1.2.0 默认彩度为 `0.5`。在每次调用中传入 `chroma: 0` 可复现 1.1 配色。五个 SDK 文件与 RC3 逐字节一致。

### Malvi-Nano-6

```js
import { analyze } from './models/Malvi-Nano-6/malvi6.mjs';

const { occurrences } = analyze('绿色苹果和红色苹果', { contextual: true });
console.log(occurrences.filter(x => x.word === '苹果').map(x => x.light));
// ['#8a935c', '#dd413b']
```

同词异色要按 `occurrences` 的位置取色。`keywords` 会合并重复词。所有起止位置都是未裁剪原文中的 UTF-16 左闭右开区间。

<details>
<summary>浏览器接入、命令行与 API 文档</summary>

浏览器中使用同源 ES 模块 Worker。将 `foliaTheme.mjs`、`weights.mjs`、`weights.bin` 放在同一目录，按普通二进制文件发送 `weights.bin`。独立 Nano 只需 `malvi6.mjs`。

```sh
node models/Melanin-Fusion-5/cli.mjs --seed 42 --diversity 0.6 lyrics.txt "#367b93"
node models/Malvi-Nano-6/cli.mjs analyze lyrics.txt
```

[SDK 1.2.0](scripts/sdk12.md) · [Fusion API](models/Melanin-Fusion-5/foliaTheme.d.mts) · [Nano API](models/Malvi-Nano-6/USAGE.md) · [构建与打包](RELEASE.md)

</details>

## 端侧性能

| 热推理任务 | 中位数 | p95 |
|:--|--:|--:|
| Nano · 短文本编辑 | **0.10 ms** | 0.30 ms |
| Nano · 整曲选词与着色 | **1.4 ms** | 2.6 ms |
| Fusion · 从原始歌词生成一对明暗主题 | **2.8 ms** | 4.5 ms |
| Fusion · 复用编码后生成单个主题变体 | **0.15 ms** | 0.213 ms |
| Fusion · 编码后首次生成全词颜色表 | **1.4 ms** | 2.9 ms |

测试使用 Ryzen 7 9700X 和 Chromium 153 Worker。[短文本测试](research/results/comparisons/apples.json)统计 2,000 次 1–9 字中文编辑，含分词、推理和线程通信。[Fusion 1.2.0](research/results/fusion5/sdk-1.2.0.json) 使用 500 首 D4 验证歌，不加封面。变体一项先按每首连续生成 8 版取单版均值，再跨歌计算分位数。[Nano 整曲推理](output/pdf/Folia-Models.pdf)单独测量。所有计时均不含页面绘制及演示页选种，结果随设备和负载变化。

## 模型原理

**Malvi-Nano-6** 从冻结的多语言 MiniLM 教师获取 384 维语义表示，通过排序任务学习 16 维投影，再将每维打包为 4 位。每条向量的存储量从 1,536 字节降至 8 字节。**192 倍**仅指语义向量本身，不含索引和其他参数。端侧无需运行教师模型。

**Melanin-Fusion-5** 汇聚短语的上下文表示，预测配色与成对名称。浏览器可以复用同一份编码来轮换主题。在 500 首 D4 测试歌上，相比 Fusion-4，文字系统内的配对增益从 1.7738 升至 1.8610，词与词色联合 F1 从 37.99% 略降至 37.86%。名称多样性的提升主要来自复用惩罚。

<details>
<summary><strong>实验结果与局限</strong> · 多语言迁移、兼容性与颜色取舍</summary>

- D4 上，独立版的关键词 F1 从 Nano 5 的 59.03% 升至 Nano 6 的 63.20%。跨语言迁移的效果受语种、领域和分词方式影响。语境着色响应文字意象和修饰关系，不能据此判断用户情绪。
- [SDK 1.2 兼容性复测](research/results/fusion5/rendering-rc3.json)中，`chroma: 0` 的 1,000 组主题全部与旧版一致。全词着色的 139,109 个区间覆盖了 148,838 个分词，其中包含 8,082 个短语区间。覆盖范围无法衡量个人审美偏好。
- [SDK 1.1 变体实验](research/results/fusion5/variants-v1.1.json)中，跨歌近重复率从 13.40% 降至 3.68%，配色误差从 5.06 升至 5.61。种子或幅度为 0 时保留原版。非零种子的变化幅度默认为 0.6。
- 英文技术报告未经同行评审。仓库提供推理源码、研究方法节选、评测代码与汇总数据。完整训练流水线、原始缓存记录和私人主题不随仓库发布。

</details>

[系统架构](output/figures/architecture.svg) · [Nano 内部结构](output/figures/malvi-nano-6.svg) · [Fusion 内部结构](output/figures/melanin-fusion-5.svg) · [歌词示例](output/figures/worked-example.svg) · [中文交互图解](demo/trace.html)

## 论文与引用

**[Coloring Language in Under Four Megabytes](output/pdf/Folia-Models.pdf)** · chthollyphile, 2027<br>
[Typst 源稿](paper/Folia-Models.typ) · [BibTeX](paper/citation.bib) · [CITATION.cff](CITATION.cff) · [实验记录](research/README.md)

## 致谢与许可

由 [chthollyphile](https://github.com/chthollyphile) 为 [Folia](https://github.com/chthollyphile/folia-major) 开发。感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 **Folia 主题缓存数据集**，感谢所有为数据集贡献数据的 **Folia Cloud Cache 用户**。

| 材料 | 许可 |
|:--|:--|
| 模型权重及学习所得的表，包括内嵌副本 | [CC BY-NC-ND 4.0](licenses/CC-BY-NC-ND-4.0.txt) |
| 推理代码、计算内核和演示 | [MIT](licenses/MIT.txt) |
| [清单内的 Folia 共用组件](licenses/FOLIA-COMPONENTS.md) | MIT 或 AGPL-3.0-only |
| Folia 主应用与研究方法代码节选 | [AGPLv3](licenses/AGPL-3.0.txt) |
| 原创论文、图表与文档 | [CC BY-NC-SA 4.0](licenses/CC-BY-NC-SA-4.0.txt) |

[额外模型商业特许](OFFICIAL-GRANT.md)仅适用于 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) 的官方发行。其他 fork 不自动继承。商业使用、商业分发或公开分享改编模型材料，请单独联系 [chthollyphile](https://github.com/chthollyphile) 获取授权。[完整许可](LICENSE.md) · [署名与来源](NOTICE.md)
