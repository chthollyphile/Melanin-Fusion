# Fusion 全文着色候选

在完整模型仓库根目录运行。Node 22 及以上，使用仓库锁定的 esbuild 和 Playwright。所有输入均为仓库示例或合成文本。

- `npm run source` 复核已发布的 1.1。构建时以 `source/system/compat11/` 内的快照替换同名模块，其余编码、计算内核和参数共用。
- `npm run test:sdk12` 在独立临时目录从可读源码构建，检查 JS 与 WASM、旧版主题、独立 Nano 及输入边界。如果已有同版本交接标记，也核对文件摘要。
- `npm run candidate:sdk12 -- tmp/my-sdk12-build` 写入一个尚不存在的目录，校验成功才写 `READY.json`。省略路径时使用 `tmp/folia-sdk12-candidate`，已有快照会保留。产物包含接口说明、类型、样例、许可与摘要。
- `node --expose-gc scripts/benchSdk12.mjs` 和 `node scripts/workerSdk12.mjs` 读取交接目录，分别输出 `tmp/sdk12-node.json` 与 `tmp/sdk12-worker.json`。可传其他候选目录作第一个参数。后者在回环地址提供固定的本地模块和二进制，使用独立无头 Chromium，测试结束关闭服务。
- `npm test` 还会复核原发行物、演示和文档，需要先准备 1.1 的本地构建与 `requirements-dev.txt` 对应的 Python 依赖。

## 接入

`prepare(song)` 仍返回主题生成函数。保持同一首歌、原始歌词和分词的函数引用，调用 `paint.rank()` 获取未消除重叠的完整排名。用 `paint.paintLyrics({lightBackground, darkBackground})` 获取默认全量、按位置消除重叠且带语境的词色。背景应取当前实际显示的两套主题，切换明暗可直接共用索引。显式 `tokens` 相对原始歌词，起点包含、终点不包含，单位为 UTF-16，不能与旧 `words` 同传。标题或纯音乐只绘制主题。协议见 `source/system/experiments/Melanin-Fusion-5/lyrics.d.mts`。不要将全文位置表或排名写入同步主题。

### 浓度和已有主题

`generate`、主题绘制函数、`paintLyrics`、`fillLyrics` 分别接受 `chroma`，取值 0 到 1，默认 0.5。0 复现未增强的生成结果。旧版显示增强仍然生效时请显式传 0，避免重复增强。不要将校准后的 HEX 当作可逆原始参数。Folia 的滑条百分比需除以 100。

已有主题可使用 `prepareLyrics({lyrics}).fillLyrics(theme, {highlight: 1, chroma: 0.5})`，绕过整曲主题和命名头。传入现有明暗主题原色，手动词色和已有词色不做增强或对比度改写。应用可通过每个区间的 `lightSource` 和 `darkSource` 区分来源。比例仅作用于补色。示例、接入边界及返回值见候选包的 README 和 fill.json。

## 维护范围

`source/system/experiments/Melanin-Fusion-5/lyrics.mjs` 在内置 Nano 的工作区清空前保留精简特征，按实际调用延迟着色。选词和背景校色分开缓存。完整帧不离开该次 prepare，释放函数引用即可淘汰这一首歌。核心候选继续参与主题编码和名称生成，全文排名不改变核心列表。通过相同输入的 1.1 结果锁定原有语义。

只将通过摘要核对的运行材料用于获准的本地联调。模型材料、SDK、共用组件和研究代码的许可范围见仓库根目录的 [许可说明](../LICENSE.md)、[署名致谢](../NOTICE.md) 与 [官方额外许可](../OFFICIAL-GRANT.md)。
