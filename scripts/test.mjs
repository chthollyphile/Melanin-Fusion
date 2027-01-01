import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import yaml from 'js-yaml';
import * as fusion from '../models/Melanin-Fusion-5/foliaTheme.mjs';
import * as malvi from '../models/Malvi-Nano-6/malvi6.mjs';
// Validate each Hub payload as its own installation, and exercise the static app with networking disabled.
const F='Melanin-Fusion-5',M='Malvi-Nano-6',S='Folia-Color-Lab',base='release/huggingface/';
const read=p=>fs.readFileSync(p,'utf8'), json=p=>JSON.parse(read(p));
const orig=await import('../tmp/rebuilt/foliaTheme.mjs');
const current=await import('../'+base+F+'/foliaTheme.mjs'),ranker=await import('../'+base+M+'/malvi6.mjs');
const samples=['长堤的灯火渐渐亮起，晚风拂过河湾。','雨が静かに降る。','The blue tide carries a golden spark.','바람이 바다를 지나간다','🌅 山与海','灯'.repeat(850)];
const cards={};
for(const id of [F,M,S]){
    const c=read(base+id+'/README.md');
    const meta=yaml.load(c.split('---')[1]);
    assert.equal(meta.license,id===S?'mit':'cc-by-nc-nd-4.0');
    if(id===S){assert.equal(meta.sdk,'static');assert.equal(meta.app_file,'index.html')}
    cards[id]=meta.license;
    for(const link of c.matchAll(/\]\(([^)]+)\)/g))if(!link[1].startsWith('https:'))assert(fs.existsSync(base+id+'/'+link[1]),link[1]);
}
assert.equal(yaml.load(read('CITATION.cff')).authors[0].name,'chthollyphile');
for(const lyrics of samples){
    const input={lyrics,colors:['#8d4231','#203047']};
    assert.deepEqual(fusion.generate(input),orig.generate(input));
    assert.deepEqual(fusion.generate(input),current.generate(input));
    assert.deepEqual(ranker.analyze(lyrics),malvi.analyze(lyrics));
    for(const span of ranker.analyze(lyrics).occurrences)assert.equal(lyrics.slice(span.start,span.end),span.word);
    const render=current.prepare({lyrics});
    assert.deepEqual(render(),render({colors:['#888888']}));
    assert.deepEqual(render(),render({colors:input.colors,power:0}));
}
for(const id of [F,M]){
    const proc=spawnSync(process.execPath,['cli.mjs',...(id===M?['analyze']:[])],{input:samples[0],encoding:'utf8',cwd:base+id});
    assert.equal(proc.status,0,proc.stderr);
    const ref=id===F?fusion.generate({lyrics:samples[0]}).theme:malvi.analyze(samples[0]);
    assert.deepEqual(JSON.parse(proc.stdout),JSON.parse(JSON.stringify(ref)));
}
const browser=await chromium.launch({headless:true});
let shots=0;
try{
 for(const fallback of [false,true]){
    const ctx=await browser.newContext({offline:true,viewport:{width:1380,height:950},acceptDownloads:true});
    if(fallback)await ctx.addInitScript(()=>{globalThis.WebAssembly=undefined});
    const p=await ctx.newPage(),errors=[];
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    p.on('pageerror',err=>errors.push(err.message));
    await p.goto(pathToFileURL(base+S+'/index.html').href);
    const q=id=>p.locator('#'+id);
    await p.locator('article').last().waitFor({timeout:5000});
    const download=async()=>{
       const saved=p.waitForEvent('download',{timeout:6000});await q('save').click();
       const file=await saved;
       return json(await file.path());
    };
    if(!fallback){await p.screenshot({path:'demo/preview.png',fullPage:true});shots++}
    await q('clear').click();
    const lyrics=await q('text').inputValue();
    assert.deepEqual(await download(),JSON.parse(JSON.stringify(fusion.generate({lyrics}).theme)));
    await q('swatches').locator('button').first().click();
    assert.equal(await q('swatches').locator('[aria-pressed="true"]').count(),1);
    await q('power').press('Home');assert.equal(await q('value').textContent(),'0%');
    const gray=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=8;const x=c.getContext('2d');x.fillStyle='#999';x.fillRect(0,0,8,8);return c.toDataURL().split(',')[1]});
    await q('power').press('End');
    await q('image').setInputFiles({name:'neutral.png',mimeType:'image/png',buffer:Buffer.from(gray,'base64')});
    await p.getByText('使用文字配色',{exact:true}).waitFor({timeout:4000});
    await q('nano').click();await q('lang').click();
    const result=await download();
    const expected=malvi.analyze(lyrics,{lightBackground:'#fff8ed',darkBackground:'#122f37',minContrast:4.5});
    assert.deepEqual(result.wordColors,expected.wordColors);
    assert.deepEqual(result.occurrences.map(r=>[r.word,r.start,r.end]),expected.occurrences.map(r=>[r.word,r.start,r.end]));
    await q('manual').check();
    assert.equal((await download()).length,5);
    await q('context').uncheck();await q('separate').check();
    await q('manual').uncheck();await q('phrases').uncheck();
    await q('import').setInputFiles({name:'probe.lrc',mimeType:'text/plain',buffer:Buffer.from('[00:01.0]the amber sky')});
    await p.waitForFunction(()=>document.querySelector('#text').value==='the amber sky');
    await q('fusion').click();
    await q('text').fill('');assert(await q('save').isDisabled());await q('sample').click();
    for(const width of [390,820,1280]){
       await p.setViewportSize({width,height:840});
       const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelectorAll('article').length]);
       assert(dims[0]<=width&&dims[1]===2,JSON.stringify(dims));
       if(!fallback&&width===390)await p.screenshot({path:'tmp/mobile.png',fullPage:true});
    }
    assert.deepEqual(errors,[]);
    await ctx.close();
 }
 console.log({cards,chromium:browser.version(),engines:['SIMD','JS'],samples:samples.length,shots});
}finally{await browser.close()}
