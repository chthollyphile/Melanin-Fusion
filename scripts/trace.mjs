import fs from 'node:fs';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import * as deployed from '../models/Melanin-Fusion-5/foliaTheme.mjs';
import * as malvi from '../models/Malvi-Nano-6/malvi6.mjs';

// Trace the worked example in a private in-memory build. Both public runtimes remain untouched.
const text='Even the rain whispers, “Take care.”', cover='#116cb7', power=.75;
const read=p=>fs.readFileSync(p,'utf8');
const folia=resolve('source/folia'),base='source/system/experiments/Melanin-Fusion-5';
const path='models/Melanin-Fusion-5';
const bytes=gunzipSync(fs.readFileSync(path+'/weights.bin'));
const size=JSON.parse(read(path+'/weights.mjs').match(/const lengths = (.*);/)[1])[0];
const nano=read(base+'/runs/nano.mjs').replace('__MALVI_PAYLOAD__',bytes.subarray(0,size).toString('base64'));
const code=read(base+'/sdk.mjs')
 .replace('function contextual(words,n){','export const trace={}; function contextual(words,n){trace.pool=[];')
 .replace('mass+=a;', 'trace.pool.push({term:item.word,probability:sigmoid(r),gate:Math.exp(clip(s,1.5)),weight:a}); mass+=a;')
 .replace('const words=row.words=refineWords(row.frame);','trace.first=row.frame.rows.map(r=>[r.word,r.score]); const words=row.words=refineWords(row.frame);')
 .replace('const prediction=fitted(row,rawP,cfg)', 'trace.count=row.n; const prediction=fitted(row,rawP,cfg)');
const result=await build({entryPoints:[base+'/sdk.mjs'],bundle:true,format:'esm',write:false,
 platform:'browser',target:'es2022',alias:{folia,'@':folia+'/src'},
 define:{'import.meta.env':'{"DEV":false,"PROD":true}',PAIR_DOT:JSON.stringify(fs.readFileSync('source/kernels/pairs.wasm').toString('base64'))},
 plugins:[{name:'explain',setup(b){
    b.onLoad({filter:/nano[.]mjs$/},()=>({contents:nano}));
    b.onLoad({filter:/sdk[.]mjs$/},()=>({contents:code,resolveDir:resolve(base)}));
 }}]});
const instrumented=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const render=instrumented.prepare({lyrics:text}),plain=render({chroma:0}),guided=render({colors:[cover],power,chroma:0});
assert.deepEqual(plain,deployed.generate({lyrics:text,chroma:0}));
assert.deepEqual(guided,deployed.generate({lyrics:text,colors:[cover],power,chroma:0}));
const first=new Map(instrumented.trace.first),pool=instrumented.trace.pool;
const rank=malvi.prepare(text).rank();
const chosen=malvi.prepare(text).keywords({threshold:0,limit:16});
assert.deepEqual(chosen.map(r=>r.word),pool.map(r=>r.term));
const total=pool.reduce((z,v)=>z+v.weight,0);
const compact=v=>+v.toFixed(8);
const trace=rank.map(({word,score})=>{
 const a=pool.find(v=>v.term===word);
 return {word,initial:compact(first.get(word)),score:compact(score),...(a?{probability:compact(a.probability),gate:compact(a.gate),weight:compact(a.weight),alpha:compact(a.weight/total)}:{})};
});
const term=word=>trace.find(t=>t.word===word);
assert(term('care').initial>term('Take care').initial && term('care').score<term('Take care').score);
assert(term('rain').score>term('the rain').score);
assert.deepEqual(pool.map(r=>r.term),['rain','whispers','Take care','Even','the']);
assert(Math.abs(trace.reduce((acc,r)=>acc+(r.alpha??0),0)-1)<1e-7);
const output={};
for(const k of ['light','dark']){
 const a=plain.theme[k],b=guided.theme[k];
 assert.equal(a.name,b.name);
 assert.deepEqual(a.wordColors.map(w=>w.word),['rain','whispers','Take care']);
 assert.deepEqual(a.wordColors.map(w=>w.word),b.wordColors.map(w=>w.word));
 const roles=['backgroundColor','primaryColor','secondaryColor','accentColor'];
 output[k]={plain:roles.map(r=>a[r]),guided:roles.map(r=>b[r]),words:a.wordColors};
}
const data=JSON.stringify({text,cover,power,effective:guided.guide.power,tokens:malvi.segment(text),trace,total:compact(total),output},null,2)+'\n';
if(process.argv.includes('--refresh'))fs.writeFileSync('paper/trace.json',data);
else assert.equal(data,read('paper/trace.json'));
console.log('Two official SDKs and both color paths agree.');

// Compare the bounded theme with the optional occurrence map on the same public line.
const occurrence=render.paintLyrics({
    lightBackground:plain.theme.light.backgroundColor,
    darkBackground:plain.theme.dark.backgroundColor,
});
const spans=occurrence.spans.map(({start,end,paletteIndex,importance})=>({
    text:text.slice(start,end),start,end,score:compact(importance),
    light:occurrence.palette.light[paletteIndex],dark:occurrence.palette.dark[paletteIndex]
}));
assert.deepEqual(spans.map(x=>x.text),['Even','the','rain','whispers','Take care']);
const mapped=JSON.stringify(spans,null,2)+'\n';
if(process.argv.includes('--refresh'))fs.writeFileSync('paper/occurrences.json',mapped);
else assert.equal(mapped,read('paper/occurrences.json'));

// Change one modifier while keeping the target word, position and punctuation fixed.
const mood=['Warm','Cold'].map(modifier=>{
    const lyrics=modifier+' rain settles on the quiet sea.';
    const {theme}=deployed.generate({lyrics,chroma:0});
    const word=malvi.analyze(lyrics,{contextual:true}).occurrences.find(x=>x.word==='rain');
    assert.equal(lyrics.slice(word.start,word.end),'rain');
    return {lyrics,colors:['light','dark'].map(side=>({
        rain:word[side],background:theme[side].backgroundColor,accent:theme[side].accentColor,
    }))};
});
const examples=JSON.stringify(mood,null,2)+'\n';
if(process.argv.includes('--refresh'))fs.writeFileSync('paper/mood.json',examples);
else assert.equal(examples,read('paper/mood.json'));
