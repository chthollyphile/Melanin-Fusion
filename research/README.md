# 实验材料说明

作者 [chthollyphile](https://github.com/chthollyphile)。感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 Folia 主题缓存数据集，感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。

## 外部对照与多语言迁移

[复核说明](benchmark/README.md)列出候选范围、数据集版本、任务边界和执行顺序。结果见 [comparisons](results/comparisons) 和 [SDK 1.2 候选版验证](results/fusion5/rendering-rc3.json)。用完整仓库的 `npm run paper` 可以从汇总数据生成报告。论文附带可脱机使用的[上下文着色示例](../demo/context.html)。

## SDK 1.2.0 正式版

正式版五个文件与论文中的 RC3 逐字节一致。新一轮 [Chromium Worker 实测](results/fusion5/sdk-1.2.0.json) 在 Ryzen 7 9700X 上使用 500 首 D4 验证歌，纯文本整曲热推理 p50 / p95 为 2.8 / 4.5 ms。每首编码后另生成 8 版，取每首的单版均值后统计为 0.15 / 0.213 ms。未包含界面与演示页选种。首次全文着色另需 1.4 / 2.9 ms。不同轮次负载有别，不能从跨轮时差推出加速比例。

## 复核路径

1. artifacts.json 中的 archive 是原始实验归档的 SHA-256，files 是当前发行 SDK 的逐文件指纹。发行包增加了许可、源码与论文，外层压缩包的 SHA-256 会与研究归档不同。
2. results/malvi6 下的 test.json、validation.json 是独立词级任务汇总。full 为无背景，on_xanth 为固定背景，web 是演示背景并校正参考颜色。不要把它们同整曲系统分数混作同一任务。
3. results/fusion5 下的 test-scores.json 和 validation-scores.json 保存完整 SDK 评价。around、release、F5 分别指原第四版、替换 Nano 6 定版的第四版和联合训练第五版。text 与 cover 分别为无封面和允许主色引导的全体结果。
4. test-joint.json 用相同读出规则比较训练控制组。test-controls.json 是模型冻结后的干预，不能把置换差值解释成训练收益。primary.json 和 extra.json 按种子保存训练记录。replay-hashes.json 记录作者在内部数据环境独立复跑的一致性。
5. methods 是研究源码节选，主要用于审阅损失、训练及评价方式。保留了指向内部实验环境的相对导入，单凭这里的片段无法重新训练。公开包独立支持本地推理、Demo 构建、关键结果核对及部署代码重建。

## v1.1.0 主题变体

[验证汇总](results/fusion5/variants-v1.1.json)使用 D4 验证集，分别评估纯文字与允许主色引导两种条件。对每种条件下的 500 首歌独立运行种子 1 至 8，变化幅度为 0.6。表中 avg 是八次运行的算术平均。每个种子沿用原评估器的曲间近重复定义，另按同首歌八个 HEX 色值组成的有序向量检查种子间是否完全相同。八色不同不保证肉眼一定能分辨。

默认路径与 v1.0.0 的两种输入逐项比较。关键词检查对照同条件的原版，核对顺序和文本。可读性按量化后的实色背景核验主文字、次文字、强调色和逐词颜色。运行时间按文件中说明的交错顺序测量，另列受系统负载影响的分开测量。评估中固定的推理种子与训练种子无关。这里报告开发验证结果，没有为新功能重新使用测试集或 Gold。

## 数据边界

沿用 D4 snapshot-17328，9,946 / 500 / 500，Nano 6 另用 D1 正词及词色监督。未提供内部数据、用户记录、逐歌标签、训练语料或原始封面。原始主题缓存及其底层材料权利未转移给本仓库使用者。模型包含训练所得的词汇表和标题候选。署名致谢不构成对底层数据授权状态的保证。数据贡献者及其他权利人可通过维护者主页联系处理问题。
