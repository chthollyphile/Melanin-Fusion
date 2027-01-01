import {rebuild} from './rebuild.mjs';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { writeFileSync } from 'node:fs';
import { lyrics29, importAt, samples } from './checkSdk12.mjs';

// Interleave paired runs. Isolate first lyrics analysis from encoding, theme rendering and background-only calls.
const root=process.argv[2] ?? 'models';
const now=()=>performance.now();
let start=now();
const m=await importAt(root+'/Melanin-Fusion-5/foliaTheme.mjs');
const coldLoad=now()-start;
start=now();
const first=m.prepare({lyrics:lyrics29});
const r=first();
const coldSong=now()-start;
const prefs={threshold:0,limit:0,contextual:true,minContrast:3.2,lightBackground:r.theme.light.backgroundColor,darkBackground:r.theme.dark.backgroundColor};
start=now();
const index=first.paintLyrics(prefs);
const coldMap=now()-start;
await rebuild('tmp/compat11',true);
const old=await importAt('tmp/compat11/foliaTheme.mjs');
const nano=await importAt('models/Malvi-Nano-6/malvi6.mjs');
const summarize=v=>{
    const sorted=v.slice().sort((a,b)=>a-b),p=k=>+sorted[Math.ceil(v.length*k)-1].toFixed(4);
    return {p50:p(.5),p95:p(.95),p99:p(.99),over50:v.filter(x=>x>=50).length};
};
function trial(lyrics,n) {
    const times={}, input={lyrics}, painter=m.prepare(input), map=painter.paintLyrics(prefs);
    const words=nano.segment(lyrics), distinct=painter.rank().length;
    const existing=old.generate(input).theme;
    const hybrid=m.prepareLyrics(input);
    const measured=(label,fn,save)=>{
        const s=now(),x=fn(),cost=now()-s;
        if(save)(times[label]??=[]).push(cost);
        return x;
    };
    for(let i=-20;i<n;i++) {
        const save=i>=0;
        const previous=()=>measured('original',()=>old.generate(input),save);
        const current=()=>measured('candidate',()=>m.generate(input),save);
        const [a,b]=i%2?[previous(),current()]:[current(),previous()].reverse();
        assert.deepEqual(a,m.generate({...input,chroma:0}));
        assert.equal(a.theme.light.backgroundColor,b.theme.light.backgroundColor);
        const separate=measured('prepareLyrics',()=>m.prepareLyrics(input),save);
        measured('fillFirst',()=>separate.fillLyrics(existing),save);
        measured('fillCached',()=>hybrid.fillLyrics(existing,{highlight:(i+100)%101/100}),save);
        const p=measured('prepare',()=>m.prepare(input),save);
        const result=measured('full',()=>p.paintLyrics(prefs),save);
        measured('rank',()=>p.rank(),save);
        measured('identical',()=>p.paintLyrics(prefs),save);
        measured('newSeedAndBackground',()=>{
            const next=painter({seed:i+1000,colors:['#3972c7']}).theme;
            return painter.paintLyrics({...prefs,lightBackground:next.light.backgroundColor,darkBackground:next.dark.backgroundColor});
        },save);
        measured('clone',()=>structuredClone(result),save);
        measured('nano',()=>nano.analyze(lyrics,prefs),save);
    }
    const ms=Object.fromEntries(Object.entries(times).map(([k,v])=>[k,summarize(v)]));
    const core=painter().theme.dark.wordColors.map(x=>x.word);
    const names=new Set(nano.keywords(lyrics).map(x=>x.word));
    return {n,lines:lyrics.split('\n').length,utf16:lyrics.length,tokens:words.length,distinct,
        core:core.length,overlap:core.filter(x=>names.has(x)).length,spans:map.spans.length,
        palette:map.palette.light.length,bytes:Buffer.byteLength(JSON.stringify(map)),ms,
        generatedPairedP95Change:ms.candidate.p95/ms.original.p95-1};
}
function retired() {
    const refs=[];
    for(let i=0;i<50;i++) {
        const q=m.prepare({lyrics:lyrics29+i});
        q.paintLyrics(prefs);
        refs.push(new WeakRef(q));
    }
    return refs;
}
const results={node:process.version,backend:nano.backend(),cold:{load:coldLoad,firstTheme:coldSong,firstMap:coldMap},
    normal:trial(lyrics29,160), dense:trial(samples.slice(0,10).join('\n'),80),long:trial(samples.at(-1),24)};
if (globalThis.gc) {
    const refs=retired();
    for(let i=0;i<6;i++){await new Promise(setImmediate);globalThis.gc();}
    results.retainedOf50=refs.filter(x=>x.deref()).length;
    assert.deepEqual(first.paintLyrics(prefs),index);
}
const output=JSON.stringify(results,null,2)+'\n';
writeFileSync(process.argv[3]??'tmp/sdk120-node.json',output);
console.log(output);
