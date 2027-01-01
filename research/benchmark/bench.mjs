import {performance} from 'node:perf_hooks';
import fs from 'node:fs';
// One isolated process per SDK. Startup excludes reading the benchmark inputs and Node process launch.
const {kind,texts}=JSON.parse(fs.readFileSync(0,'utf8'));
const start=performance.now();
const m=await import(kind==='nano'?'../../models/Malvi-Nano-6/malvi6.mjs':'../../models/Melanin-Fusion-5/foliaTheme.mjs');
const call=s=>kind==='nano'?m.analyze(s):m.generate({lyrics:s,chroma:0});
call(texts[0]);
const cold=performance.now()-start;
for(const t of texts.slice(0,20))call(t);
const samples=texts.map(t=>{const s=performance.now();call(t);return performance.now()-s}).sort((a,b)=>a-b);
process.stdout.write(JSON.stringify({cold,p50:samples[49],p95:samples[94],rss:process.memoryUsage().rss}));
