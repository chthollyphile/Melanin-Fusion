<p align="center">
  <img src="assets/readme/melanin-fusion.svg" width="100%" alt="Melanin-Fusion · Coloring Language in Under Four Megabytes">
</p>

<p align="center">
  <a href="https://github.com/chthollyphile/Melanin-Fusion/releases/latest"><img src="https://img.shields.io/github/v/release/chthollyphile/Melanin-Fusion?style=flat-square&amp;logo=github&amp;logoColor=white&amp;label=Release&amp;color=117865" alt="Latest GitHub release"></a>
  <a href="https://github.com/chthollyphile/Melanin-Fusion/stargazers"><img src="https://img.shields.io/github/stars/chthollyphile/Melanin-Fusion?style=flat-square&amp;logo=github&amp;logoColor=white&amp;label=Stars&amp;color=d39a26" alt="GitHub stars"></a>
  <a href="https://github.com/chthollyphile/Melanin-Fusion/releases"><img src="https://img.shields.io/github/downloads/chthollyphile/Melanin-Fusion/total?style=flat-square&amp;logo=github&amp;logoColor=white&amp;label=Downloads&amp;color=3178ad" alt="GitHub release asset downloads across all versions"></a>
  <br>
  <a href="https://huggingface.co/itamiArika/Melanin-Fusion-5"><img src="https://img.shields.io/badge/Hugging%20Face-Models-ffcd51?style=flat-square&amp;logo=huggingface&amp;logoColor=ffcd51" alt="Hugging Face · Models"></a>
  <a href="source/README.md"><img src="https://img.shields.io/badge/WebAssembly-SIMD-6354C9?style=flat-square&amp;logo=webassembly&amp;logoColor=white" alt="WebAssembly SIMD"></a>
  <a href="licenses/MIT.txt"><img src="https://img.shields.io/badge/Code-MIT-2d709c?style=flat-square&amp;logo=opensourceinitiative&amp;logoColor=white" alt="Inference and demo code · MIT"></a>
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/Models-CC%20BY--NC--ND%204.0-964964?style=flat-square&amp;logo=creativecommons&amp;logoColor=white" alt="Models · CC BY-NC-ND 4.0"></a>
</p>

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

<h3 align="center">One word, two colors. One song, many palettes.</h3>

<p align="center">
  Two small models for multilingual keywords, contextual word colors and paired light and dark themes.<br>Run locally in a browser or Node.js. Your text stays on your device.
</p>

<p align="center">
  <a href="https://huggingface.co/spaces/itamiArika/Folia-Color-Lab"><strong>Live demo ↗</strong></a>
  &nbsp; · &nbsp; <a href="output/pdf/Folia-Models.pdf">Paper</a>
  &nbsp; · &nbsp; <a href="https://github.com/chthollyphile/Melanin-Fusion/releases/download/v1.2.0/Melanin-Fusion-5-SDK-1.2.0.zip">Download SDK</a>
  &nbsp; · &nbsp; <a href="https://malvi.cielaniska.top/">Malvi Type</a>
  &nbsp; · &nbsp; <a href="research/benchmark/README.md">Benchmarks</a>
</p>

## See context change a color

In **绿色苹果和红色苹果** (“green apple and red apple”), the noun 苹果 appears twice. Turn context off and both apples get the same red. Turn it on and the first apple picks up the green of its modifier.

<p><a href="https://itamiarika-folia-color-lab.static.hf.space/#apples"><picture><source media="(max-width: 600px)" srcset="assets/readme/context-narrow.svg"><img src="assets/readme/context.svg" width="100%" alt="Malvi-Nano-6 raw light-mode colors. Off, both #D0403E. On, #8A935C and #DD413B."></picture></a></p>

[**Swap red and green ↗**](https://itamiarika-folia-color-lab.static.hf.space/#apples) · [Compare both modes](https://itamiarika-folia-color-lab.static.hf.space/context.html) · [Raw predictions](research/results/comparisons/apples.json)

The illustration uses the model’s light-mode predictions before display contrast correction. Try editing either modifier in the live demo.

## Choose a model

| Model | Best for | Download size¹ |
|:--|:--|--:|
| [**Melanin-Fusion-5**](https://huggingface.co/itamiArika/Melanin-Fusion-5) | Paired light and dark themes, cover guidance and full word colors | **3.96 MB** |
| [**Malvi-Nano-6**](https://huggingface.co/itamiArika/Malvi-Nano-6) | Multilingual keywords, ranked phrases and colors by occurrence | **2.49 MB** |

¹ Fusion includes the Nano components it needs. The five SDK files total 3,964,177 bytes, including CLI and types. The browser needs three files totaling 3,959,018 bytes. Standalone Nano is a single 2,494,086-byte module. Package sizes exclude documentation and demos.

<details>
<summary><strong>Preview Folia Color Lab</strong> · Light and dark themes from the same lyrics</summary>

![Folia Color Lab with cover guidance, palette controls and two theme previews](demo/preview.png)

Choose **Color all words** to inspect each occurrence. **Shuffle** compares up to 12 seeds locally, favoring colors and names unlike recent results. **Previous** revisits a seed. The exported theme JSON excludes the full occurrence map. For exact replay, keep the same SDK, input, segmentation, cover swatches, strength, seed, diversity and chroma.

</details>

## Quick start

[Download the SDK with examples](https://github.com/chthollyphile/Melanin-Fusion/releases/download/v1.2.0/Melanin-Fusion-5-SDK-1.2.0.zip) or open [the offline demo](demo/index.html) from a local checkout. The examples below use Node.js 22+ with `Intl.Segmenter` and run from the repository root.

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

Encode once to get two named themes and eight interface colors. Call `render` again with a new seed or pass `colors` and `power` to steer the palette with cover swatches. For an existing theme, `prepareLyrics({ lyrics }).fillLyrics(theme)` fills gaps and preserves supplied colors. Check the contrast of manual overrides separately.

> **Upgrading from 1.1** · SDK 1.2.0 defaults to `chroma: 0.5`. Pass `chroma: 0` on each call for 1.1 colors. All five SDK files match RC3 byte for byte.

### Malvi-Nano-6

```js
import { analyze } from './models/Malvi-Nano-6/malvi6.mjs';

const { occurrences } = analyze('绿色苹果和红色苹果', { contextual: true });
console.log(occurrences.filter(x => x.word === '苹果').map(x => x.light));
// ['#8a935c', '#dd413b']
```

Use `occurrences` for repeated words. The `keywords` list merges them. Offsets are half-open UTF-16 intervals in the original, untrimmed text.

<details>
<summary>Browser integration, CLI and API reference</summary>

Use a same-origin ES module Worker. Keep `foliaTheme.mjs`, `weights.mjs` and `weights.bin` together and serve the binary unchanged. Standalone Nano only needs `malvi6.mjs`.

```sh
node models/Melanin-Fusion-5/cli.mjs --seed 42 --diversity 0.6 lyrics.txt "#367b93"
node models/Malvi-Nano-6/cli.mjs analyze lyrics.txt
```

[SDK 1.2.0](scripts/sdk12.md) · [Fusion API](models/Melanin-Fusion-5/foliaTheme.d.mts) · [Nano API](models/Malvi-Nano-6/USAGE.md) · [Build and package](RELEASE.md)

</details>

## On-device performance

| Warm operation | Median | p95 |
|:--|--:|--:|
| Nano · edit a short phrase | **0.10 ms** | 0.30 ms |
| Nano · analyze a full song | **1.4 ms** | 2.6 ms |
| Fusion · generate both themes from raw lyrics | **2.8 ms** | 4.5 ms |
| Fusion · render another theme after encoding | **0.15 ms** | 0.213 ms |
| Fusion · build the first full word map after encoding | **1.4 ms** | 2.9 ms |

Measured in a Chromium 153 Worker on a Ryzen 7 9700X. The [short-edit test](research/results/comparisons/apples.json) includes segmentation, inference and messaging over 2,000 updates of 1–9 Chinese characters. The [Fusion 1.2.0 run](research/results/fusion5/sdk-1.2.0.json) uses 500 D4 validation songs without covers. The cached metric averages eight renders per song before computing percentiles. The [Nano full-song run](output/pdf/Folia-Models.pdf) was separate. All timings exclude UI drawing and the demo’s seed selection. Latency varies with device and load.

## Inside the models

**Malvi-Nano-6** learns a 16-dimensional projection of a frozen multilingual MiniLM teacher’s 384-dimensional vectors. Packing four bits per value takes each vector from 1,536 to 8 bytes. The **192×** reduction applies only to vector storage, excluding indices and other weights. The teacher stays offline.

**Melanin-Fusion-5** pools contextual phrase representations to predict palette roles and paired names. The browser can reuse this representation across theme variants. On the 500-song D4 test split, within-script pairing gain rose from 1.7738 to 1.8610 over Fusion-4. Joint word-and-color F1 edged down from 37.99% to 37.86%. A reuse penalty accounts for most of the increase in distinct names.

<details>
<summary><strong>Evidence and limitations</strong> · Language coverage, replay and trade-offs</summary>

- Standalone keyword F1 rose from 59.03% for Nano 5 to 63.20% for Nano 6 on D4. Transfer varies with language, domain and segmentation. Contextual colors respond to words and imagery. They do not measure a person’s emotions.
- The [1.2 replay](research/results/fusion5/rendering-rc3.json) recovered all 1,000 earlier themes at `chroma: 0`. With full coloring enabled, 139,109 spans covered 148,838 tokens, including 8,082 phrase spans. Coverage says nothing about aesthetic preference.
- In the [SDK 1.1 variation study](research/results/fusion5/variants-v1.1.json), the near-duplicate rate dropped from 13.40% to 3.68% while palette error rose from 5.06 to 5.61. A zero seed or zero diversity keeps the base prediction. Nonzero seeds default to diversity 0.6.
- The technical report has not been peer reviewed. The release includes inference source, selected methods, evaluation code and aggregate measurements. The full training pipeline, raw cache records and private themes remain outside this repository.

</details>

[System overview](output/figures/architecture.svg) · [Nano architecture](output/figures/malvi-nano-6.svg) · [Fusion architecture](output/figures/melanin-fusion-5.svg) · [Worked example](output/figures/worked-example.svg) · [Interactive walkthrough in Chinese](demo/trace.html)

## Paper and citation

**[Coloring Language in Under Four Megabytes](output/pdf/Folia-Models.pdf)** · chthollyphile, 2027<br>
[Typst source](paper/Folia-Models.typ) · [BibTeX](paper/citation.bib) · [CITATION.cff](CITATION.cff) · [Evaluation protocols](research/benchmark/README.md)

## Credits and licensing

Developed for [Folia](https://github.com/chthollyphile/folia-major) by [chthollyphile](https://github.com/chthollyphile). We thank [furry-maimai-fork](https://github.com/furry-maimai-fork) for providing the **Folia theme cache dataset** and all **Folia Cloud Cache users** who contributed.

| Material | License |
|:--|:--|
| Weights and learned tables, including embedded copies | [CC BY-NC-ND 4.0](licenses/CC-BY-NC-ND-4.0.txt) |
| Inference code, kernels and demos | [MIT](licenses/MIT.txt) |
| [Listed Folia components](licenses/FOLIA-COMPONENTS.md) | MIT or AGPL-3.0-only |
| Folia application and research method excerpts | [AGPLv3](licenses/AGPL-3.0.txt) |
| Original paper, figures and documentation | [CC BY-NC-SA 4.0](licenses/CC-BY-NC-SA-4.0.txt) |

The [additional commercial model grant](OFFICIAL-GRANT.md) covers official releases of [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major). Forks do not inherit it. Contact [chthollyphile](https://github.com/chthollyphile) for commercial use, commercial distribution or permission to share adapted model materials. [Full terms](LICENSE.md) · [Attribution](NOTICE.md)
