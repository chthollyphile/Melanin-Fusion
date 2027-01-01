import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { bundle, hash, name, original, out, version } from './sdk12.mjs';
import { bothBackends, example, importAt } from './checkSdk12.mjs';

// A snapshot is usable only after backend checks, hash verification and the last atomic marker.
const root=process.argv[2] ?? out;
assert(/^tmp\/[A-Za-z0-9._/-]+$/.test(root) && !root.split('/').some(x=>x==='..'||x==='.'));
assert(!existsSync(root),'Choose a new folder to preserve existing snapshots');
mkdirSync(root,{recursive:true});
const dir=await bundle(root);
const write=(file,data)=>writeFileSync(join(root,file),typeof data==='string'?data:JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const {simd,js}=await bothBackends(dir);
const sdk=await importAt(dir+'/foliaTheme.mjs');
const paint=sdk.prepare({lyrics:example}), {theme}=paint();
const prefs={threshold:0,limit:0,contextual:true,lightBackground:theme.light.backgroundColor,darkBackground:theme.dark.backgroundColor,minContrast:3.2};
write('example.json',{input:{lyrics:example},options:prefs,rank:paint.rank(),colors:paint.paintLyrics(prefs)});
const side=(backgroundColor,primaryColor,sea,care)=>({
    provider:'Existing AI',backgroundColor,primaryColor,
    wordColors:[{word:'海',color:sea},{word:'Take care',color:care,manual:true}],
});
const existing={light:side('#fcfaf3','#1d262d','#136556','#8a3262'),dark:side('#15222b','#e8f3f8','#70dcb5','#ffaaee')};
const fillOptions={highlight:1,chroma:.5};
write('fill.json',{input:{lyrics:example},theme:existing,options:fillOptions,
    colors:sdk.prepareLyrics({lyrics:example}).fillLyrics(existing,fillOptions)});
write('README.md',[
    '# Melanin-Fusion-5 · SDK '+version,
    '',
    'Run the three runtime files together in a module Worker. Call prepare once for the original text, then reuse the renderer for new seeds and backgrounds. The SDK includes the Nano components it needs. Its five files match RC3 byte for byte.',
    '',
    'Use chroma 0 on each call for 1.1 colors. The new default is 0.5. Pass the two displayed backgrounds for contrast correction. Spans use half-open UTF-16 offsets into the untrimmed lyrics. Use prepareLyrics and fillLyrics for an existing palette. Supplied word colors are preserved, even when contrast is low.',
    '',
    'See example.json for the complete span map and fill.json for filling missing colors. Keep the license and attribution files. Code uses MIT. Model materials use CC BY-NC-ND 4.0. The additional grant for official Folia releases does not extend automatically to forks.',
    '',
    '正式版。基于 chthollyphile 的 Fusion-5 与内含的 Malvi-Nano-6，复用 1.1.0 的原始权重。无需独立 Nano 模块。保留根目录许可、来源、致谢和官方额外许可。',
    '',
    '将 Melanin-Fusion-5 目录中的 foliaTheme.mjs、weights.mjs 和 weights.bin 放在同一目录。在模块 Worker 中运行。类型见 foliaTheme.d.mts。',
    '',
    '~~~js',
    "import { prepare, prepareLyrics } from './Melanin-Fusion-5/foliaTheme.mjs';",
    "const lyrics = '  温暖的海 与 冰冷的海\\r\\nEven the rain whispers, “Take care.”';",
    'const paint = prepare({lyrics});',
    'const rank = paint.rank();',
    'const {theme} = paint({seed:42,diversity:0.6,chroma:0.5});',
    'const {spans,palette,schemaVersion} = paint.paintLyrics({',
    '    threshold:0,limit:0,contextual:true,minContrast:3.2,chroma:0.5,',
    '    lightBackground:theme.light.backgroundColor,darkBackground:theme.dark.backgroundColor,',
    '});',
    '~~~',
    '',
    '## 生成阶段校准',
    '',
    'generate、paint、paintLyrics 和 fillLyrics 分别接受 chroma，范围为 0 到 1，缺省 0.5。0 保留旧版原色，0.5 使用默认校准，1 为更强的校准。每次显式传入同一个值。旧 calibrated 参数仍控制主题首遍与联合预测的选择。仅标题输入会校准强调色，内置回退保持原样。',
    '',
    '接入时只保留一层色度调整。若应用还在使用自己的显示增强，请先显式传 chroma:0。改用 SDK 校准后，停止对其输出再次增强。若要在本地滑条回到旧版原色，保留原始主题与生成参数，不能从已量化的校准色反推原值。',
    '',
    '## 已有 AI 主题只补词色',
    '',
    '~~~js',
    'const reader = prepareLyrics({lyrics});',
    'const filled = reader.fillLyrics(existingTheme, {highlight:1, chroma:0.5});',
    '~~~',
    '',
    'existingTheme 为原主题的 light 与 dark 两端，每端需要 backgroundColor、primaryColor，以及可选的 wordColors。单项为 {word,color,manual?}，使用六位十六进制色。prepareLyrics 只运行内置 Nano 的歌词分析，跳过主题生成和命名。已经有 prepare 返回值时直接调用 paint.fillLyrics 即可。输入主题和来源保持不变。fill.json 给出可运行的合成样例。',
    '',
    '手动词色覆盖原主题的关键词，两者均原样保留，包括调用者自选的低对比度色。SDK 仅对补入的颜色校准色度并按实际背景校正到 minContrast。按整词、短语和连续中日韩子串匹配，忽略大小写，使用 NFC 匹配，跨行不合并。层内长短语优先。返回的每个区间附带 lightSource、darkSource，各自取 manual、theme、melanin、primary。只在一端有原词色且另一端没有补色时，另一端使用正文色。',
    '',
    'highlight 范围为 0 到 1，缺省 1。仅对尚需补色的去重单元按重要性选取，重复出现同步入选。0 只留已有颜色，1 补齐所有有效词。fillLyrics 已处理比例，不要在应用层再按同一比例筛一遍。混合结果的索引仅在本次返回的 palette 内有效，换背景、浓度或比例后请整体更新。不要把运行时索引写入同步主题。',
    '',
    '## 完整模型与位置接口',
    '',
    'prepare 返回值仍可直接调用。主题保留核心词色。rank 返回 Nano 重排后、消除重叠之前的完整候选，允许短语重叠。paintLyrics 优先采用高分词，输出按位置递增的不重叠区间。仅歌词有位置，标题、纯音乐和内置回退返回空数组。',
    '',
    '传入原样歌词，不能预先 trim 或修改换行。可选 tokens 为相对未裁剪歌词的 UTF-16 半开区间 {word,start,end}[]，需顺序、完整、不重叠、逐字切回、单项不跨行，排除标点和空白。与原有 words 互斥。优先省略二者让 SDK 进行语义分词。保留动画分词并按位置对齐。标点和空白没有独立色，回退到正文色或样式默认色。单个空格可位于短语内部。',
    '',
    'paintLyrics 的 schemaVersion 为 1。spans 每项含 start、end、paletteIndex、importance、kind。kind 为 word 或 phrase，按覆盖的语义分词个数区分。importance 是 0 到 1 的排序信号，未校准为概率。palette.light 和 palette.dark 共享索引，元素为六位十六进制小写颜色。相同原始色对共用索引。调色板顺序不依赖背景，适合直接换色。',
    '',
    '示例为默认阈值、上限、语境和对比度。limit 为去重选词数，0 不限。threshold 是含等号的下限。背景必须为 #RRGGBB，缺省一侧不做该侧对比度校正。请把当前实际显示的背景传给 paintLyrics，包括已有同步主题。支持 minContrast 1 到 4.5。',
    '',
    '同一原文和分词复用 paint。背景变化只重算对应一端的可读性，换版的封面不再额外偏移逐次词色。更换输入时释放旧 paint 引用。无全局逐歌缓存。结果不含原文和中间向量，位置、分数和 rank 只在本机使用。',
    '',
    'example.json 为合成样例。manifest.json 含版本、检查结果、文件大小和 SHA-256。',
    '',
].join('\n'));
assert.equal(hash(dir+'/weights.bin'),hash(original+'/weights.bin'));
const entries=readdirSync(root,{recursive:true}).map(p=>String(p).replaceAll('\\','/')).sort();
const files={};
for(const path of entries) if (statSync(join(root,path)).isFile()) files[path]={bytes:statSync(join(root,path)).size,sha256:hash(join(root,path))};
const manifest={name,version,features:{chroma:{default:.5,raw:0},prepareLyrics:true,fillLyrics:true},baseline:'1.1.0',schemaVersion:1,files,checks:{simd,js}};
write('manifest.json',manifest);
for(const [p,v] of Object.entries(files)) assert.equal(hash(join(root,p)),v.sha256);
const runtimeFiles=Object.fromEntries(Object.entries(files).filter(([k])=>k.startsWith(name+'/')));
const ready={features:manifest.features,status:'ready',ready:true,version,sdkVersion:version,model:name,schemaVersion:1,
    snapshot:'.',modelDir:name,entry:name+'/foliaTheme.mjs',manifest:'manifest.json',manifestSha256:hash(root+'/manifest.json'),
    files:runtimeFiles,checks:manifest.checks};
write('READY.json.tmp',ready);
renameSync(root+'/READY.json.tmp',root+'/READY.json');
console.log(resolve(root,'READY.json'),ready);
