# Malvi-Nano-6

把 `malvi6.mjs` 和同名的 `.d.mts` 放进项目即可。权重、分词兼容层和计算内核都在这个模块中。它可以单独从歌词中选词，也能只为给定的词表着色。推理过程不联网，不依赖 Carmi、Xanth 或服务器。

## 使用

```js
import { analyze, keywords, colorize, prepare } from './malvi6.mjs';

const text = '落日越过河湾，蓝色的纸船在晚风里打转。';
const selected = keywords(text);
const result = analyze(text, {
    lightBackground: '#fcf9f3',
    darkBackground: '#181b27',
    minContrast: 3.2,
});
const { light, dark } = result.wordColors;

const render = prepare(text);
const onDay = render({ background: '#fcf9f3', separateColors: true });
const onNight = render({ background: '#181b27' });
const wider = render.keywords({ threshold: 0.10, limit: 20 });

const colored = colorize(['温暖', '的', '海', '而', '冰冷', '的', '海'], {
    contextual: true,
    background: '#181b27',
});
```

### 输入原文

- `keywords(text, options?)` 返回按分数降序排列的 `{ word, score }` 列表，跳过着色。分数用来排序，不代表人工满意的概率。
- `analyze(text, options?)` 返回去重的 `keywords`、逐次命中的 `occurrences`、适合写入 Folia 主题的 `wordColors.light` 与 `wordColors.dark`。把两个列表分别赋给主题两端的 `wordColors`，其他字段留给原来的主题模型。
- `prepare(text, { phrases, tokens }?)` 保留该次输入的特征，返回可调用的渲染函数。换背景、门槛或上限时可复用。调用 `render.rank()` 可看筛选前的候选，`render.keywords()` 可只取选词。换原文或分词时重新调用 `prepare`。
- 每次命中的 `start` 和 `end` 是 UTF-16 半开区间，满足 `text.slice(start, end) === word`。候选发生重叠时，优先为分数高的词分配可用位置。一个词仍可在原文的其他位置出现。
- SDK 和演示页都默认 `threshold: 0.15`、`limit: 16`，分数相等时也入选。阈值范围为 0 至 1，数量为非负整数，0 表示不限数量。可能返回空列表。手工复筛时，演示页「扩大候选」使用 0.10 和 20。
- 默认识别短语。已知短语最长四个分词，可跨单个半角空格。新的汉字和假名组合仅从连续、无空格的分词里提出。额外短语进入重排还要和原有单词竞争名额。传 `phrases: false` 可只用原分词。
- `segment(text)` 返回原文的 `{ word, start, end }` 列表。自动分词需要 `Intl.Segmenter`。需要固定分词边界时，可传入自己的 `tokens`，每项必须与原文对应、按序且不重叠，不能漏掉原文的文字和数字。

### 输入词表

`colorize(words, options?)` 接受任意非空词语组成的字符串数组，按顺序输出，保留重复词。短语可以作为一项传入。数组为空时返回空数组。该入口忽略选词流程，只接受着色选项。

### 词色与阅读对比度

- `rawLight`、`rawDark` 是背景校正前的颜色。传入 `lightBackground`、`darkBackground` 分别校正 `light`、`dark`。单独的 `background` 控制当前预览色 `color`，省略时取 `light`。输入颜色使用六位十六进制 `#RRGGBB`。
- 指定背景时，`minContrast` 默认 4.5，支持 1 到 4.5。接入现有 Folia 主题可沿用 3.2。没有给出的背景不会触发对比度限制。
- `separateColors: true` 尝试拉开比较接近的前景色。优先保留排在前面的颜色，再按原色相轻微改变明度与彩度，并对最终十六进制颜色复查对比度。只处理每端前 64 个不同的词色组合，已处理的相同词色再次出现时复用结果。保留原始色值，不能保证所有相近颜色都能区分。
- SDK 和演示页的「自动选词」默认同词同色，忽略大小写。演示页切换到「逐词上色」或在此模式下恢复默认时，会打开「随语境变色」。传入 `contextual: true` 后，模型会在前后各四个分词内判断修饰关系，可让同一词在不同位置使用不同颜色。该开关只影响逐次出现的颜色和 `colorize`，自动选词的去重词表保持稳定。该分支主要依赖合成监督，复杂句式、跨句修饰和陌生语言的表现有局限。
- 两个开关同时打开时，自动选词先调整去重词表。某次出现的任一端原始色值因语境改变时，该位置的两端都只校正对比度，跳过近色调整。`colorize` 则先处理语境，再对整份有序词表调整近色。
- `model` 包含版本和默认配置，`backend()` 返回 `simd` 或 `js`。禁用 WebAssembly 时使用纯 JavaScript。处理大量歌词时建议放在模块 Worker 中，按歌调用。

## 命令行

需要支持 ES 模块和 `Intl.Segmenter` 的现代 Node。输入为 UTF-8，词表文件每行一个词。省略文件参数或传 `-` 时读取标准输入，输出为 JSON。

```powershell
node cli.mjs analyze text.txt
node cli.mjs keywords text.txt '{"threshold":0.15,"limit":16}'
node cli.mjs colorize words.txt '{"contextual":true}'
```

从 Nano 5 迁移时可沿用原来的接口。Nano 5 独立包默认门槛为 0.35，Nano 6 改为 0.15。需要沿用旧调用参数时可以显式传入 0.35。不同模型的分数分布和短语范围有变化，结果会不同。
