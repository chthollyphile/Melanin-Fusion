import {analyze} from '../../models/Malvi-Nano-6/malvi6.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
// Probe repeated nouns in raw text. Only our own fixed test sentences enter the aggregate artifact.
const path='research/results/comparisons/apples.json';
const apple='苹果';
const texts=['绿色苹果','红色苹果','绿色苹果和红色苹果','红色苹果和绿色苹果'];
const hits=(text,contextual)=>analyze(text,{contextual}).occurrences
    .filter(o=>o.word===apple).map(({start,end,light,dark})=>({start,end,light,dark}));
const cases=texts.map(text=>({text,stable:hits(text,false),local:hits(text,true)}));
const options={contextual:true,threshold:0,limit:0};
const green='绿色',red='红色';
const nouns='苹果 气球 雨伞 外套 书包 丝带 叶子 花朵 玻璃 石头 灯光 窗帘 汽车 铅笔 房子 眼睛 纸张 蝴蝶 羽毛 帽子 箱子 杯子 葡萄 围巾'.split(' ');
const contrast=x=>parseInt(x.slice(1,3),16)-parseInt(x.slice(3,5),16);
const score=(l,r)=>['light','dark'].every(s=>contrast(r[s])-contrast(l[s])>0);
function test(fn,link,choice){
    let exact=0,changed=0,oriented=0;
    for(const noun of nouns){
        const zz=[[green,red],[red,green]].map(([a,b])=>{
            const s=a+link+noun+'和'+b+link+noun;
            const v=fn(s).occurrences.filter(w=>w.word===noun);
            if(v.length!==2)return null;
            return a===green?v:v.reverse();
        });
        if(zz.some(r=>!r))continue;
        exact++;
        if(zz.every(([x,y])=>x.light!==y.light&&x.dark!==y.dark))changed++;
        if(zz.every(([x,y])=>score(x,y)))oriented++;
    }
    return {link,choice,n:nouns.length,exact,changed,oriented};
}
const report={cases,tests:[]};
for(const link of ['','的'])for(const [name,o] of [['all',options],['default',{contextual:true}],['off',{...options,contextual:false}]]){
    report.tests.push(test(t=>analyze(t,o),link,name));
}
assert.deepEqual(cases[2].local.map(z=>z.light),['#8a935c','#dd413b']);
assert(cases[2].stable.every(z=>z.light==='#d0403e'));
const raw=['绿','绿色','绿色苹',texts[0],'红','红色','红色苹',texts[1],texts[2],texts[3]];
const work=fs.readFileSync('models/Malvi-Nano-6/malvi6.mjs');
function worker(){
    import('./model.mjs').then(m=>{
        self.onmessage=e=>postMessage(m.analyze(e.data,{contextual:true}));
        postMessage(m.backend());
    });
}
const srv=createServer((req,res)=>{
    if(req.url==='/')return res.end('<title>On-device hue test</title>');
    res.setHeader('Content-Type','text/javascript');
    if(req.url==='/model.mjs')return res.end(work);
    if(req.url==='/edit.mjs')return res.end('('+worker.toString()+')()');
    res.statusCode=404;res.end();
});
if(process.argv.includes('--verify')){
    const actual=JSON.parse(fs.readFileSync(path));
    assert.deepEqual(actual.cases,cases);assert.deepEqual(actual.tests,report.tests);
    console.log('Context data verified');
}else{
    await new Promise(r=>srv.listen(0,'127.0.0.1',r));
    const b=await chromium.launch();
    try{
        const p=await b.newPage();
        await p.goto('http://127.0.0.1:'+srv.address().port+'/');
        const bench=await p.evaluate(async ({raw,cases})=>{
            const w=new Worker('/edit.mjs');
            const response=()=>new Promise((r,reject)=>{w.onmessage=e=>r(e.data);w.onerror=e=>reject(Error(e.message))});
            const engine=await response();
            const samples=[],grouped=[];
            const now=()=>performance.now();
            let t=0;
            for(let i=-200;i<2000;i++){
                if(i>=0&&i%20===0)t=now();
                const text=raw[(i+200)%raw.length];
                const s=now();w.postMessage(text);
                const result=await response(),elapsed=now()-s;
                if(i>=0)samples.push(elapsed);
                const known=cases.find(x=>x.text===text);
                if(known){
                    const v=result.occurrences.filter(z=>z.word==='苹果');
                    if(!known.local.every((x,j)=>x.light===v[j].light&&x.dark===v[j].dark))throw Error('Mismatch');
                }
                if(i>=0&&i%20===19)grouped.push((now()-t)/20);
            }
            w.terminate();
            const stats=a=>{a.sort((x,y)=>x-y);return {n:a.length,p50:+a[a.length/2-1].toFixed(4),p95:+a[Math.ceil(.95*a.length)-1].toFixed(4)}};
            return {engine,updates:stats(samples),batchMeans:stats(grouped)};
        },{raw,cases});
        report.benchmark={chromium:b.version(),...bench};
        fs.writeFileSync(path,JSON.stringify(report,null,2)+'\n');
        console.log(report.tests,bench);
    }finally{await b.close();srv.close()}
}
