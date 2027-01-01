---
title: Folia Color Lab
emoji: 🎨
colorFrom: green
colorTo: yellow
sdk: static
models:
- itamiArika/Melanin-Fusion-5
- itamiArika/Malvi-Nano-6
app_file: index.html
license: mit
pinned: false
short_description: On-device text themes and contextual word colors
---
# Folia Color Lab · 字里有色

**[Melanin-Fusion-5](https://huggingface.co/itamiArika/Melanin-Fusion-5) / [Malvi-Nano-6](https://huggingface.co/itamiArika/Malvi-Nano-6)** · [chthollyphile](https://github.com/chthollyphile)

[**Coloring Language in Under Four Megabytes**](Folia-Models.pdf) · [BibTeX](citation.bib) · [Figure 9 · Live context comparison](https://itamiarika-folia-color-lab.static.hf.space/context.html)

选择「同词异色」试试 **绿色苹果和红色苹果**。点击「交换红绿」，观察两处「苹果」如何随修饰词改变颜色。也可以直接编辑原文，关闭「随语境变色」进行对照。

Open **Same word** to try “绿色苹果和红色苹果” (green apple and red apple). Swap the modifiers, turn contextual color off, or edit the sentence. [Download the offline comparison](context.html).

Choose the first tab to generate a named pair of themes from text and optional cover colors. Choose the second to inspect ranked terms and per-occurrence colors. The page bundles both inference engines. Files and typed content are processed locally. The host still serves the page and may log normal requests. The page itself sends no lyrics or images to an inference server.

**Shuffle** compares up to 12 seeds locally and favors palettes and names unlike recent choices. Use **Previous** to go back, or **Original** for the default. Enter a seed and variation amount to replay a result with the same text and cover settings. Exported JSON keeps the original schema. History stays in memory.

「换一版」可在同一段歌词上轮换主题，调节封面强度会保留种子。点「上一版」回退，点「还原原版」恢复默认配色与命名。变体文件名记录种子和变化幅度百分数，保存 JSON 即可保留选中的主题。

第一项生成明暗主题，第二项可自动选词或按行给词表着色。示例为原创。可下载 [源码及许可](source.zip) 与 [实验论文](Folia-Models.pdf)。

The Space license tag describes the [MIT-licensed demo code](licenses/MIT.txt). The model weights, including inline copies, use [CC BY-NC-ND 4.0](licenses/CC-BY-NC-ND-4.0.txt). See the [license map](LICENSE.md) and [official grant](OFFICIAL-GRANT.md). Forks do not inherit commercial model permissions.

演示代码 MIT，模型 CC BY-NC-ND 4.0。仅 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major) 官方发行另有特许，其他 fork 如需商用、商业分发或公开分享模型改编材料，请先联系 [chthollyphile](https://github.com/chthollyphile)。

感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 Folia 主题缓存数据集，感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。Thanks to furry-maimai-fork for the Folia theme cache dataset and to all contributing Folia Cloud Cache users.

The public model license allows noncommercial sharing of the original materials with attribution. It does not authorize sharing adapted model materials. The original paper and documentation remain under [CC BY-NC-SA 4.0](licenses/CC-BY-NC-SA-4.0.txt).
