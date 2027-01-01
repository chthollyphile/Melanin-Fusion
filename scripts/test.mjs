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
// A prepared renderer must stay deterministic across interleaved calls and cover edits.
for(const song of [...samples.map(lyrics=>({lyrics})),{title:'Silent tides',instrumental:true},{}]){
    const render=current.prepare(song),base=render(),palettes=new Set();
    assert.deepEqual(render({seed:0,diversity:1}),base);
    assert.deepEqual(render({seed:27,diversity:0}),base);
    const names=new Set();
    for(const seed of [1,2,3,42,4294967295]){
        const r=render({seed}),guided=render({seed,colors:['#116cb7']});
        assert.deepEqual(r,render({seed,diversity:0.6}));
        assert.deepEqual(r,current.generate({...song,seed}));
        assert.deepEqual(r,orig.generate({...song,seed}));
        assert.deepEqual(render(),base);
        if(r.source==='builtin')continue;
        for(const side of ['light','dark']){
            assert.equal(r.theme[side].name,guided.theme[side].name);
            assert.deepEqual(r.theme[side].wordColors.map(w=>w.word),base.theme[side].wordColors.map(w=>w.word));
        }
        palettes.add([r.theme.light.accentColor,r.theme.dark.accentColor].join());
        names.add([r.theme.light.name,r.theme.dark.name].join());
    }
    if(base.source!=='builtin')assert(palettes.size>=4&&names.size>=2);
    for(const seed of [-1,1.5,2**32,NaN,Infinity,null,'42'])assert.throws(()=>render({seed}),RangeError);
    for(const diversity of [-1,2,Infinity,NaN,null,'0.3'])assert.throws(()=>render({diversity}),RangeError);
}
const cli=spawnSync(process.execPath,['cli.mjs','--seed','42','-','--diversity','0.75','#116cb7'],
    {input:samples[0],encoding:'utf8',cwd:base+F});
assert.equal(cli.status,0,cli.stderr);
assert.deepEqual(JSON.parse(cli.stdout),JSON.parse(JSON.stringify(current.generate({
    lyrics:samples[0],seed:42,diversity:.75,colors:['#116cb7']
}).theme)));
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
    const asJson=t=>JSON.parse(JSON.stringify(t));
    const render=fusion.prepare({lyrics});
    await q('full').check();
    for(const chroma of [.5,0,1]){
        await q('chroma').fill(String(chroma*100));
        const theme=render({chroma}).theme;
        assert.deepEqual(await download(),asJson(theme));
        const map=render.paintLyrics({chroma,lightBackground:theme.light.backgroundColor,darkBackground:theme.dark.backgroundColor});
        assert(map.spans.length>0);
        for(const [side,i] of [['light',0],['dark',1]]){
            const spans=await p.locator('article').nth(i).locator('[data-start]').evaluateAll(nodes=>nodes.map(s=>[+s.dataset.start,s.textContent,s.style.color]));
            assert.deepEqual(spans,map.spans.map(s=>[s.start,lyrics.slice(s.start,s.end),'rgb('+map.palette[side][s.paletteIndex].slice(1).match(/../g).map(h=>parseInt(h,16)).join(', ')+')']));
        }
    }
    await q('text').fill('  绿色苹果和红色苹果  ');
    await p.locator('[data-word="苹果"][data-start="9"]').last().waitFor({timeout:3000});
    assert.equal(await p.locator('[data-word="苹果"][data-start="9"]').count(),2);
    for(const width of [360,390,820,1380]){
        await p.setViewportSize({width,height:900});
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await q('text').fill(lyrics);
    await q('original').click();
    assert.equal(await q('chroma').inputValue(),'50');
    await q('full').uncheck();
    await q('reroll').click();
    const seed=Number(await q('seed').inputValue());
    assert(seed>0);
    const first=await download();
    assert.deepEqual(first,asJson(render({seed}).theme));
    await q('reroll').click();
    assert.notDeepEqual(await download(),first);
    await q('back').click();
    assert.deepEqual(await download(),first);
    await q('seed').fill('4294967296');
    assert(await q('save').isDisabled());
    await q('seed').fill('42');
    await q('diversity').fill('85');
    assert.deepEqual(await download(),asJson(render({seed:42,diversity:.85}).theme));
    await q('diversity').fill('0');
    assert(await q('reroll').isDisabled());
    assert.deepEqual(await download(),asJson(render().theme));
    await q('diversity').fill('60');
    await q('swatches').locator('button').first().click();
    assert.equal(await q('swatches').locator('[aria-pressed="true"]').count(),1);
    await q('power').press('Home');assert.equal(await q('value').textContent(),'0%');
    assert.equal(await q('seed').inputValue(),'42');
    assert.deepEqual(await download(),asJson(render({seed:42}).theme));
    await q('original').click();
    assert.deepEqual(await download(),asJson(render().theme));
    const gray=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=8;const x=c.getContext('2d');x.fillStyle='#999';x.fillRect(0,0,8,8);return c.toDataURL().split(',')[1]});
    await q('power').press('End');
    await q('image').setInputFiles({name:'neutral.png',mimeType:'image/png',buffer:Buffer.from(gray,'base64')});
    await p.getByText('使用文字配色',{exact:true}).waitFor({timeout:4000});
    await q('apples').click();
    assert.equal(await q('text').inputValue(),'绿色苹果和红色苹果');
    assert(await q('context').isChecked());
    const apples=async()=> (await download()).occurrences.filter(x=>x.word==='苹果').map(x=>x.rawLight);
    assert.deepEqual(await apples(),['#8a935c','#dd413b']);
    assert.equal(await q('terms').locator('button').filter({hasText:'苹果'}).count(),2);
    await q('terms').locator('button').filter({hasText:'苹果'}).last().click();
    assert.equal(await p.locator('[data-picked][data-start="7"]').count(),2);
    assert.equal(await p.locator('[data-picked]').count(),2);
    await q('swapApple').click();
    assert.deepEqual(await apples(),['#de413b','#8e905b']);
    await q('context').uncheck();
    assert.deepEqual(await apples(),['#d0403e','#d0403e']);
    await q('sample').click();
    await q('text').fill('绿色苹果');
    assert.deepEqual(await apples(),['#8e985f']);
    await q('text').fill('红色苹果');
    assert.deepEqual(await apples(),['#dd3838']);
    for(const width of [360,390,820,1380]){
        await p.setViewportSize({width,height:900});
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await q('nano').click();assert(await q('variants').isHidden());await q('lang').click();
    assert.equal(await q('text').inputValue(),lyrics);
    assert(!await q('context').isChecked());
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
