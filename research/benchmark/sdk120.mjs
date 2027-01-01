import {chromium} from 'playwright';
import fs from 'node:fs';
import {inputs,quantiles} from '../../../folia-theme-system/tools/data.mjs';
import {sha} from '../../../folia-theme-system/tools/paths.mjs';
import assert from 'node:assert/strict';
import * as model from '../../models/Melanin-Fusion-5/foliaTheme.mjs';
import {rebuild} from '../../scripts/rebuild.mjs';
// All song inputs stay in the local worker. Save aggregate time quantiles only.
const data=inputs('validation',true).map(({lyrics,colors})=>({lyrics,colors}));
assert.equal(data.length,500);
await rebuild('tmp/compat11',true);
import http from "node:http";
let srv;

const b=await chromium.launch();
try{
 const p=await b.newPage();
 const workerCode=String.raw`import {generate,prepare} from './foliaTheme.mjs';
 import {generate as previous} from './previous.mjs'; postMessage(null); self.onmessage=({data})=>{
    const times={sdk11:[],sdk12:[],seeded:[],refresh:[],firstMap:[],rerollMap:[]};
    for(const {lyrics} of data.slice(0,40)){previous({lyrics});generate({lyrics});generate({lyrics,seed:42})}
    for(let r=0;r<3;r++) for(const [i,{lyrics}] of data.entries()){
        for(let j=0;j<3;j++){
            const k=(i+r+j)%3;
            const opts=k===2?{lyrics,seed:42}:{lyrics};
            const call=k===0?previous:generate;
            const t=performance.now();call(opts);
            times[['sdk11','sdk12','seeded'][k]].push(performance.now()-t);
        }
    }
    const out=[];
    for(const {lyrics,colors} of data){
        const render=prepare({lyrics});
        const before=performance.now();
        for(let seed=1;seed<=8;seed++)render({seed});
        times.refresh.push((performance.now()-before)/8);
        const bg=({light,dark})=>({lightBackground:light.backgroundColor,darkBackground:dark.backgroundColor});
        const orig=bg(render().theme);
        const mark=performance.now();
        render.paintLyrics(orig);
        const next=performance.now();
        render.paintLyrics(bg(render({seed:13}).theme));
        times.firstMap.push(next-mark);
        times.rerollMap.push(performance.now()-next);
        out.push([render({seed:42}),render({colors,seed:42}),render({seed:0}),render({colors,seed:0})]);
    }
    postMessage({out,times});
 };`;
 const assets={'/':['text/html','<title>Local worker</title>'],'/worker.mjs':['text/javascript',workerCode]};
 for(const f of ['weights.bin','weights.mjs','foliaTheme.mjs'])assets['/'+f]=[f.endsWith('.bin')?'application/octet-stream':'text/javascript',fs.readFileSync('models/Melanin-Fusion-5/'+f)];
 assets['/previous.mjs']=['text/javascript',fs.readFileSync('tmp/compat11/foliaTheme.mjs')];
 srv=http.createServer((req,res)=>{
    if(!Object.hasOwn(assets,req.url)){res.writeHead(404);res.end();return}
    const [type,body]=assets[req.url];res.writeHead(200,{'Content-Type':type});res.end(body);
 });
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 await p.goto('http://127.0.0.1:'+srv.address().port+'/');
 console.log('Local worker ready');
 p.on('pageerror',e=>console.log(e.message.slice(0,130)));
 const {out,times}=await p.evaluate(d=>new Promise((resolve,reject)=>{
    setTimeout(()=>reject(Error('Worker timeout')),110000);const w=new Worker('./worker.mjs',{type:'module'});w.onmessage=e=>e.data===null?w.postMessage(d):resolve(e.data);w.onerror=e=>reject(Error(e.message));

 }),data);
 const timing=Object.fromEntries(Object.entries(times).map(([k,v])=>[k,quantiles(v)]));
 console.log(b.version(),JSON.stringify(timing),out.length);
 let delta=0, count=0;for(const [i,{lyrics,colors}] of data.entries()){
    const render=model.prepare({lyrics});
    const ref=[render({seed:42}),render({colors,seed:42}),render({seed:0}),render({colors,seed:0})];
    for(let j=0;j<4;j++){
        const x=ref[j].guide,y=out[i][j].guide;
        if(x&&y&&x.power!==y.power){delta=Math.max(delta,Math.abs(x.power-y.power));count++;y.power=x.power}
    }
    assert(sha(JSON.stringify(ref))===sha(JSON.stringify(out[i])),'worker parity '+i);
 }
 assert(delta<1e-12);console.log('Matched 2000 outputs except for guide strength floating point rounding',count,delta);
 const report={version:'1.2.0',processor:'AMD Ryzen 7 9700X',chromium:b.version(),node:process.version,
    corpus:'D4 snapshot-17328 validation',songs:data.length,unit:'ms',chroma:.5,
    setup:'Desktop Chromium Worker, 40 warmups per path, 3 interleaved passes per song, text only, seed 42 for seeded. Filtered swatch replay is checked separately. No DOM work or image decoding.',
    cached:'Per-song average over eight variant renders (seeds 1 to 8) after one preparation. No UI or history-based selection.',
    map:'firstMap times one full map from a prepared song. rerollMap includes rendering seed 13 and refreshing an existing full map, one observation per song.',
    timing,matchedThemes:4*data.length,guidePowerRoundingDifferences:count,maxGuidePowerDifference:delta};
 fs.writeFileSync(process.argv[2]??'tmp/sdk120-worker-d4.json',JSON.stringify(report,null,2)+'\n');
}finally{await b.close();srv?.close()}
