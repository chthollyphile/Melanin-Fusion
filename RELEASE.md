# Melanin-Fusion · 发布与复核

主仓库 [chthollyphile/Melanin-Fusion](https://github.com/chthollyphile/Melanin-Fusion)。GitHub 首页提供 [English](README.md) 与 [简体中文](README.zh-CN.md) 两种版本。使用 `npm run readme:art` 生成项目横幅和语境对照图，色值取自已归档的 Nano 测量结果。

官方 Hub 页面

[Folia Color Lab](https://huggingface.co/spaces/itamiArika/Folia-Color-Lab) · [Melanin-Fusion-5](https://huggingface.co/itamiArika/Melanin-Fusion-5) · [Malvi-Nano-6](https://huggingface.co/itamiArika/Malvi-Nano-6)

本地构建脚本只生成发布内容，不自动创建仓库或推送。

## SDK 1.2.0

Run `npm run package:sdk12` once per clean output folder to produce the SDK-only bundle with sample maps, hashes and license files. The Hub model contains the same five SDK files and `sdk.json`. It does not require the CLI or declaration file in browsers.

用 `npm run package:sdk12` 生成含样例、校验值、许可文件的独立 SDK 包。Hub 的模型文件与其一致，版本及摘要见 `sdk.json`。旧版配色接入方式见 [SDK 指南](scripts/sdk12.md)。

## 发布目录

| 本地目录 | Hub 仓库类型 | 建议名称 |
|---|---|---|
| release/huggingface/Melanin-Fusion-5 | Model | Melanin-Fusion-5 |
| release/huggingface/Malvi-Nano-6 | Model | Malvi-Nano-6 |
| release/huggingface/Folia-Color-Lab | Space / Static | Folia-Color-Lab |

每个目录均以自己的 README.md 为根，无需上传父目录。两张模型卡用 cc-by-nc-nd-4.0 标识模型。Space 用 mit 标识程序，并明确内嵌模型材料的单独许可。两种 SDK 均使用自定义 JavaScript，不声明 Transformers 或虚构 pipeline_tag。静态 Space 入口 index.html 已内嵌模型，source.zip 提供同版本源码及构建说明。无需服务器密钥。

## 本地检查

在仓库根目录运行 python -m pip install -r requirements-dev.txt 和 npm ci，首次使用 Playwright 环境时运行 npx playwright install chromium。使用 Node 22 或更高版本、Python 3.11 或更高版本，依次执行 npm run build 和 npm test。英文论文使用 Typst 构建，跨运行环境 PDF 文件散列可能不同。对照 research/artifacts.json 复核关键模型文件。release/SHA256SUMS 记录当前发布物，分包内另附各自的 SHA256SUMS。若重做原生内核校验，按 source/README.md 执行。

## 许可与版本

两个模型仓库以 CC BY-NC-ND 4.0 为主许可，Space 以 MIT 标注演示程序。Folia 主应用仍为 AGPLv3。论文与原创图文保留 CC BY-NC-SA 4.0。对照 [授权范围](LICENSE.md) 与 [Folia 官方特许](OFFICIAL-GRANT.md) 核实各部分。

## 公开前检查

- 由权利人核实缓存数据与派生词表、量化语义表示、名称候选的发行范围，特别是官方商业发行所需的权利。致谢不能替代授权。保持原始数据和单曲文件不公开。
- 核对 MIT 版权与许可声明、[共用组件清单](licenses/FOLIA-COMPONENTS.md)和源码下载入口。主应用整体仍为 AGPLv3。模型官方特许独立于代码许可。
- 各目录的文件对应上方相应 Hub 仓库的根目录。更换命名空间时一并更新模型卡链接和 Space 的 models 列表，再执行打包和核对。不要从开发目录直接整树上传。
- 预览模型卡、英文 PDF、授权说明、源码下载、静态 Space 及手机布局。下载两个 SDK 检查指纹，确认复现示例。确认后再调整可见性并公布固定版本链接。

发布规范见 [Model cards](https://huggingface.co/docs/hub/model-cards)、[Hub licenses](https://huggingface.co/docs/hub/repositories-licenses) 和 [Spaces configuration](https://huggingface.co/docs/hub/spaces-config-reference)。模型与程序分开说明的依据见 [CC 法律文本](https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode.en)、[Creative Commons FAQ](https://creativecommons.org/faq/) 、[MIT](https://opensource.org/license/mit) 和 [AGPLv3](https://spdx.org/licenses/AGPL-3.0-only.html)。
