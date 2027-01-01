# 实验材料说明

作者 [chthollyphile](https://github.com/chthollyphile)。感谢 [furry-maimai-fork](https://github.com/furry-maimai-fork) 提供 Folia 主题缓存数据集，感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。

## 复核路径

1. artifacts.json 记录原始定版 ZIP 和发行 SDK 各文件 SHA-256。发行包增加了许可、源码与论文，外层压缩包的 SHA-256 会与研究归档不同。
2. results/malvi6 下的 test.json、validation.json 是独立词级任务汇总。full 为无背景，on_xanth 为固定背景，web 是演示背景并校正参考颜色。不要把它们同整曲系统分数混作同一任务。
3. results/fusion5 下的 test-scores.json 和 validation-scores.json 保存完整 SDK 评价。around、release、F5 分别指原第四版、替换 Nano 6 定版的第四版和联合训练第五版。text 与 cover 分别为无封面和允许主色引导的全体结果。
4. test-joint.json 用相同读出规则比较训练控制组。test-controls.json 是模型冻结后的干预，不能把置换差值解释成训练收益。primary.json 和 extra.json 按种子保存训练记录。replay-hashes.json 记录作者在内部数据环境独立复跑的一致性。
5. methods 是研究源码节选，主要用于审阅损失、训练及评价方式。保留了指向内部实验环境的相对导入，单凭这里的片段无法重新训练。公开包独立支持本地推理、Demo 构建、关键结果核对及部署代码重建。

## 数据边界

沿用 D4 snapshot-17328，9,946 / 500 / 500，Nano 6 另用 D1 正词及词色监督。未提供内部数据、用户记录、逐歌标签、训练语料或原始封面。原始主题缓存及其底层材料权利未转移给本仓库使用者。模型包含训练所得的词汇表和标题候选。署名致谢不构成对底层数据授权状态的保证。数据贡献者及其他权利人可通过维护者主页联系处理问题。
