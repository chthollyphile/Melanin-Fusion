# Melanin-Fusion · 发行材料

![Melanin-Fusion](melanin-fusion.svg)

**One word, two colors. One song, many palettes.** · **同词异色，一曲多彩。**

[Folia Color Lab](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [Melanin-Fusion-5](https://huggingface.co/itamiArika/Melanin-Fusion-5) · [Malvi-Nano-6](https://huggingface.co/itamiArika/Malvi-Nano-6)

**Coloring Language in Under Four Megabytes** · **不到 4 MB，从一个词到整首歌**

Fusion SDK 1.2.0 adds full word color maps and chroma control. Pass `chroma: 0` for 1.1 colors. The standalone Nano module is unchanged. Open Folia Color Lab’s `index.html` offline to compare both models.

Fusion SDK 1.2.0 新增全词着色与彩度控制。设 `chroma: 0` 可复现 1.1 配色。Nano 独立模块不变。

本包由 [chthollyphile](https://github.com/chthollyphile) 维护。以下 ZIP 可分别解压。

- Melanin-Fusion-5.zip 包含完整主题 SDK，保留 weights.bin、weights.mjs、foliaTheme.mjs 三个文件的同级关系。
- Malvi-Nano-6.zip 包含独立选词、短语及词色模块。
- Folia-Color-Lab.zip 中的 index.html 可离线打开，在主题页点「换一版」比较可复现的配色与命名，保留 source.zip 可从页脚取得源码和许可。
- Folia-Research.zip 包含英文技术论文、Typst 源码、BibTeX、方法节选及汇总评测结果。

模型材料适用 CC BY-NC-ND 4.0，推理与演示代码 MIT，研究方法代码节选 AGPLv3。模型公共许可不授权分享改编模型。原创论文与图文使用 CC BY-NC-SA 4.0。请阅读 [许可范围](LICENSE.md) 和 [官方特许](OFFICIAL-GRANT.md)。其他 fork 的模型商业发行须另行联系维护者获取授权。

感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 Folia 主题缓存数据集，感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。

The first two packages are independent SDKs. Open index.html in the extracted Color Lab package to try both offline. The research package includes the English technical paper, editable source, citation and aggregate results. The official model grant does not transfer to forks. See [credits](NOTICE.md).
