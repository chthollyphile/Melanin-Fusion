import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
// Check the guide against the released trace and test the rank reversal on small and large screens.
const trace=JSON.parse(fs.readFileSync('paper/trace.json','utf8'));
const b=await chromium.launch({headless:true});
try{
    const p=await b.newPage({offline:true});
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    await p.goto(pathToFileURL('demo/trace.html').href);
    assert.equal(await p.locator('#lyric').textContent(),trace.text);
    const candidates=trace.trace.filter(t=>'alpha' in t);
    const share=t=>(t.alpha*100).toFixed(1)+'%';
    const ranks=async key=>{
        const sorted=trace.trace.slice().sort((a,b)=>b[key]-a[key]);
        assert.deepEqual(await p.locator('.row b:first-of-type').allTextContents(),sorted.map(t=>t.word));
        assert.deepEqual(await p.locator('.row b:last-of-type').allTextContents(),sorted.map(t=>t[key].toFixed(3)));
        if(key==='score')assert.deepEqual(await p.locator('.row span:last-child').allTextContents(),sorted.map(t=>'alpha' in t?'进入池化':'重叠跳过'));
    };
    await ranks('score');
    await p.locator('#before').click();
    await ranks('initial');
    await p.locator('#after').click();
    await ranks('score');
    const buttons=p.locator('#weights button');
    assert.equal(await buttons.count(),candidates.length);
    for(const [i,t] of candidates.entries()){
        await buttons.nth(i).click();
        assert((await p.locator('#formula').textContent()).includes(t.weight.toFixed(4)+' ÷ '+trace.total.toFixed(4)+' ≈ '+share(t)));
    }
    await buttons.filter({hasText:'Take care'}).click();
    assert.deepEqual(await p.locator('.paint p').allTextContents(),[trace.text,trace.text]);
    const swatches=p.locator('#panels small');
    assert.equal(await swatches.nth(0).textContent(),trace.output.light.guided[0].toUpperCase());
    await p.locator('#reset').click();
    assert.equal(await swatches.nth(1).textContent(),trace.output.dark.plain[0].toUpperCase());
    for(const [i,theme] of Object.values(trace.output).entries()){
        const spans=p.locator('.paint p').nth(i).locator('span');
        assert.deepEqual(await spans.allTextContents(),theme.words.map(t=>t.word));
        assert.deepEqual(await spans.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('style'))),theme.words.map(t=>'color:'+t.color));
    }
    await p.locator('#range').fill('75');
    for(const width of [1180,390]){
        await p.setViewportSize({width,height:850});
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
        await p.screenshot({path:'tmp/pdfs/trace-'+width+'.png',fullPage:true});
    }
    assert.deepEqual(errors,[]);
}finally{await b.close()}
