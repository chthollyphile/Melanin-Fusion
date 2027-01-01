import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { bundle, hash, out, read, version } from './sdk12.mjs';
import { bothBackends, importAt, verifyMap } from './checkSdk12.mjs';

// Validate a fresh build and exercise combinations of punctuation, supplied segmentation and repeated words.
mkdirSync('tmp',{recursive:true});
const work=mkdtempSync(resolve('tmp','sdk12-test-'));
try {
    const dir=await bundle(work);
    const {simd:native,js}=await bothBackends(dir);
    const m=await importAt(dir+'/foliaTheme.mjs'), nano=await importAt('models/Malvi-Nano-6/malvi6.mjs');
    const reference=await importAt('models/Melanin-Fusion-5/foliaTheme.mjs');
    const parts=['天边','海','sky','Sky','RAIN','Café','cafe\u0301','מרחב','يا','学校','take','care','春天','🌈','1️⃣','42','𐐀','温暖'];
    const gaps=['、',' ','  ','\r\n','\n','!','\t','\n\n','\u2028','🎨','。'];
    let state=79, spans=0;
    const pick=a=>a[(state=Math.imul(state,1664525)+1013904223>>>0)%a.length];
    for (let i=0;i<64;i++) {
        const lyrics='\uFEFF  海 '+Array.from({length:4+i},()=>pick(parts)+pick(gaps)).join('')+' \r\n';
        const tokens=nano.segment(lyrics);
        const opts={threshold:0,limit:0,contextual:true,minContrast:3.2,lightBackground:'#efeeeb',darkBackground:'#271a37'};
        const paint=m.prepare({lyrics}), fixed=m.prepare({lyrics,tokens});
        const expected=nano.prepare(lyrics), map=paint.paintLyrics({...opts,chroma:0});
        assert.deepEqual(paint.rank(),expected.rank());
        assert.deepEqual(fixed.paintLyrics({...opts,chroma:0}),map);
        assert.deepEqual(paint({seed:i,chroma:0}),reference.generate({lyrics,seed:i}));
        verifyMap(lyrics,tokens,map,expected(opts).occurrences,opts);
        spans+=map.spans.length;
        const changed=paint.paintLyrics({...opts,lightBackground:'#555566',darkBackground:'#effffe',minContrast:4.5});
        assert.deepEqual(changed.spans,map.spans);
        assert.deepEqual(paint.paintLyrics({...opts,chroma:0}),map);
        assert.deepEqual(m.prepareLyrics({lyrics,tokens}).paintLyrics(opts),paint.paintLyrics(opts));
    }
    if (existsSync(join(out,'READY.json'))) {
        const r=JSON.parse(read(join(out,'READY.json')));
        if (r.version===version) {
            assert.equal(r.manifestSha256,hash(join(out,r.manifest)));
            for (const [file,{sha256}] of Object.entries(r.files)) {
                assert.equal(hash(join(work,file)),sha256);
                assert.equal(hash(join(out,r.snapshot,file)),sha256);
            }
        }
    }
    console.log({native,js,randomized:{texts:64,spans}});
} finally {
    // Only this invocation's empty-at-creation directory can be removed.
    assert.equal(dirname(work),resolve('tmp'));
    rmSync(work,{recursive:true,force:true});
}
