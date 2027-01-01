# Melanin-Fusion · Inference source · 推理源码

The readable runtime, edits for the shared head and inputs to the minifier are included here. See LICENSE.md and OFFICIAL-GRANT.md at the archive root. The SDKs, demo code and compiled kernels use [MIT](../licenses/MIT.txt). [Listed Folia components](../licenses/FOLIA-COMPONENTS.md) are available under MIT OR AGPL-3.0-only. The SDKs select MIT. The separate Folia application retains AGPLv3. Learned tables and parameters keep the model license even when represented as JSON, JavaScript literals or opaque byte ranges. In particular, do not apply software terms to every embedded tensor or model terms to embedded executable kernels.

## Melanin-Fusion-5

With the source archive extracted, use Node 22+ and run `npm ci` followed by `node scripts/rebuild.mjs`. The entry lives in system/experiments/Melanin-Fusion-5/sdk.mjs. The script regenerates the browser bundle under tmp/rebuilt. It reads the original model's first tensor block from models/Melanin-Fusion-5/weights.bin to populate the single __MALVI_PAYLOAD__ marker. The learned JSON tables are packaged as model material. Generated names and component order are checked against the frozen bundle. See the binary loader for section lengths and ordering.

## Malvi-Nano-6

The distributed models/Malvi-Nano-6/malvi6.mjs is the editable source module with embedded parameters and a compiled numerical kernel. Run `npm ci` and `node scripts/malvi.mjs` to verify the inlined FoliaColor code against the TypeScript sources in folia. No transpilation is necessary for the rest of this module.

## Optional kernel compilation

Install Zig 0.14.1 or set the ZIG environment variable to the compiler path, then run `node scripts/kernels.mjs`. This produces and checks WASM bytes for the kernels included with this package. The SIMD kernel uses simd.c, the song kernel uses attention.c and dot.c, and the paired name scorer uses pairs.c. The frozen kernels have equivalent JavaScript fallbacks.

## Changes in this release

本目录保留 Folia 的颜色、主题校验和文字处理实现，保留原有版权标注。按第五版实验的实际打包结果应用了生成器、标题偏置和共享编码器路径替换，去除对开发机目录的依赖。系统模型子目录中 .json 参数表、词表、嵌入与模型载荷属于模型材料。原项目使用的完整训练数据、独立实验历史与旧版安装包不属于本次源码。仅下载某个模型的源码时只包含该模型对应的部分。
