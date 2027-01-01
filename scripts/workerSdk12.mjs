import {rebuild} from './rebuild.mjs';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { lyrics29, samples, importAt } from './checkSdk12.mjs';

// Serve only the two exact local SDKs on loopback. Neither lyrics nor outputs cross HTTP.
await rebuild('tmp/compat11',true);
const dir=(process.argv[2]??'models')+'/Melanin-Fusion-5';
const files=new Map();
for (const [key,path] of [['v11','tmp/compat11'],['v12',dir]]) {
    for(const file of ['foliaTheme.mjs','weights.mjs','weights.bin']) files.set('/'+key+'/'+file,readFileSync(path+'/'+file));
}
async function worker() {
    self.onunhandledrejection=e=>postMessage({failure:String(e.reason)});
    const now=()=>performance.now();
    let p,lyrics,opts,existing,standalone;
    const fallback=location.search==='?js';
    if (fallback) self.WebAssembly=undefined;
    const start=now();
    const m=await import('/v12/foliaTheme.mjs');
    const load=now()-start;
    let old;
    const colors=theme=>({lightBackground:theme.light.backgroundColor,darkBackground:theme.dark.backgroundColor,
        threshold:0,limit:0,contextual:true,minContrast:3.2});
    const stats=v=>{
        const a=v.slice().sort((x,y)=>x-y),q=k=>+a[Math.ceil(k*a.length)-1].toFixed(4);
        return {p50:q(.5),p95:q(.95),p99:q(.99),over50:a.filter(x=>x>=50).length};
    };
    self.onmessage=async ({data})=>{
        if(data.op==='echo') return postMessage(null);
        if(data.op==='init'){
            lyrics=data.lyrics;
            const t=now();
            p=m.prepare({lyrics});
            const result=p();
            opts=colors(result.theme);
            const u=now(), map=p.paintLyrics(opts), v=now();
            existing=result.theme;
            standalone=m.prepareLyrics({lyrics});
            return postMessage({load,theme:u-t,map:v-u,value:map,result});
        }
        if(data.op==='send') return postMessage(p.paintLyrics(opts));
        if(data.op==='test'){
            old??=await import('/v11/foliaTheme.mjs');
            const times={};
            for (let i=-24;i<data.n;i++) {
                const take=(k,fn)=>{
                    const t=now(),x=fn(),d=now()-t;
                    if(i>=0) (times[k]??=[]).push(d);
                    return x;
                };
                const o={lyrics,seed:i+300,colors:['#367b93']};
                const a=()=>take('original',()=>old.generate(o));
                const b=()=>take('candidate',()=>m.generate(o));
                const [x,y]=i%2?[a(),b()]:[b(),a()].reverse();
                if(JSON.stringify(x)!==JSON.stringify(m.generate({...o,chroma:0}))) throw Error('Raw theme mismatch');
                if(y.theme.dark.name!==x.theme.dark.name)throw Error('Name changed');
                const lyricsOnly=take('prepareLyrics',()=>m.prepareLyrics({lyrics}));
                take('fillFirst',()=>lyricsOnly.fillLyrics(existing));
                take('fillCached',()=>standalone.fillLyrics(existing,{highlight:(i+99)%101/100}));
                const fresh=take('prepare',()=>m.prepare({lyrics}));
                const first=take('full',()=>fresh.paintLyrics(opts));
                take('same',()=>fresh.paintLyrics(opts));
                const next=take('reroll',()=>{
                    const result=p({seed:i+100,colors:['#4372a1']});
                    return p.paintLyrics(colors(result.theme));
                });
                if(first.spans.length!==next.spans.length) throw Error('Coverage changed');
            }
            postMessage(Object.fromEntries(Object.entries(times).map(([k,v])=>[k,stats(v)])));
        }
    };
    postMessage('ready');
}
const server=createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store');
    if(req.url==='/') {
        res.setHeader('Content-Type','text/html');
        res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self'; script-src 'self' 'wasm-unsafe-eval'");
        return res.end('<!doctype html><meta charset="utf-8"><title>Offline SDK test</title>');
    }
    res.setHeader('Content-Type',req.url.endsWith('.bin')?'application/octet-stream':'text/javascript');
    if(req.url.startsWith('/worker.mjs?')) return res.end('('+worker.toString()+')()');
    if(files.has(req.url)) return res.end(files.get(req.url));
    res.statusCode=404;
    res.end();
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({headless:true});
try {
    const context=await browser.newContext();
    const page=await context.newPage();
    const url='http://127.0.0.1:'+server.address().port;
    await context.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
    await page.goto(url);
    const sdk=await importAt(dir+'/foliaTheme.mjs');
    const out={chromium:browser.version()};
    for (const [label,lyrics,n,backend] of [['normal',lyrics29,120,'wasm'],['fallback',lyrics29,50,'js'],
        ['dense',samples.slice(0,10).join('\n'),64,'wasm'],['long',samples.at(-1),20,'wasm']]) {
        const result=await page.evaluate(async ({lyrics,n,backend})=>{
            const worker=new Worker('/worker.mjs?'+backend,{type:'module'});
            const call=(op)=>new Promise((resolve,reject)=>{
                const timer=setTimeout(()=>{worker.terminate();reject(Error('Timed out on '+op))},30000);
                worker.onmessage=e=>{
                    clearTimeout(timer);
                    if(e.data?.failure)reject(Error(e.data.failure));else resolve(e.data);
                };
                worker.onerror=e=>{clearTimeout(timer);reject(Error(e.message))};
                if(op)worker.postMessage({op,lyrics:op==='init'?lyrics:undefined,n});
            });
            await call();
            const first=await call('init');
            const ms=await call('test');
            for(const op of ['echo','send']){
                const v=[];
                for(let j=0;j<100;j++){
                    const start=performance.now();
                    await call(op);
                    v.push(performance.now()-start);
                }
                v.sort((x,y)=>x-y);
                ms[op]={p50:v[49],p95:v[94],p99:v[98]};
            }
            worker.terminate();
            return {first,ms};
        },{lyrics,n,backend});
        const {first:{value,result:base,...cold},ms}=result;
        const song=sdk.prepare({lyrics});
        const target=song();
        assert.deepEqual(base,target);
        const ref=song.paintLyrics({lightBackground:target.theme.light.backgroundColor,
            darkBackground:target.theme.dark.backgroundColor});
        let maxImportanceError=0;
        // Math.exp differs by a few ulps across V8 versions. Check every other field exactly.
        for(const [i,span] of value.spans.entries()) {
            const score=ref.spans[i].importance;
            maxImportanceError=Math.max(maxImportanceError,Math.abs(span.importance-score));
            span.importance=score;
        }
        assert(maxImportanceError<1e-12);
        assert.deepEqual(value,ref);
        out[label]={backend,n,cold,ms,maxImportanceError,deltaP95:ms.candidate.p95/ms.original.p95-1};
        console.log(label,JSON.stringify(out[label]));
    }
    writeFileSync(process.argv[3]??'tmp/sdk120-worker.json',JSON.stringify(out,null,2)+'\n');
} finally {
    await browser.close();
    server.close();
}
