import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
// Test the downloaded page, including a typed edit and an order swap with networking disabled.
const b=await chromium.launch();
try{
    const p=await b.newPage({offline:true,viewport:{width:1120,height:830}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())});
    await p.goto(pathToFileURL('demo/context.html').href);
    const codes=async id=>p.locator('#'+id+' li').filter({hasText:'苹果'}).locator('code').allTextContents();
    assert.deepEqual(await codes('stable'),['#D0403E','#D0403E']);
    assert.deepEqual(await codes('local'),['#8A935C','#DD413B']);
    await p.screenshot({path:'tmp/pdfs/review/live.png',fullPage:true});
    await p.click('#swap');assert.deepEqual(await codes('local'),['#DE413B','#8E905B']);
    await p.check('#dark');assert.deepEqual(await codes('local'),['#DD423B','#8E915B']);
    await p.uncheck('#dark');await p.fill('#line','绿色苹果');assert.deepEqual(await codes('local'),['#8E985F']);
    await p.fill('#line','红色苹果');assert.deepEqual(await codes('local'),['#DD3838']);
    await p.check('#all');
    await p.fill('#line','');await p.fill('#line','<div>Hello</div>');
    assert.equal(await p.locator('.sentence div').count(),0);
    for(const width of [375,820,1280]){
        await p.setViewportSize({width,height:800});
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    assert.deepEqual(errors,[]);
    console.log('Both views, repeated words, order swap, typed edits and offline layout verified.');
}finally{await b.close()}
