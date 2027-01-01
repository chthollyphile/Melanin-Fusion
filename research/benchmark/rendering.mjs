import {inputs} from '../../../folia-theme-system/tools/data.mjs';
import {sha} from '../../../folia-theme-system/tools/paths.mjs';
import {readable,getContrastRatio} from '../../../folia-theme-system/experiments/Melanin-Fusion-4/runs/checks.mjs';
import {rebuild} from '../../scripts/rebuild.mjs';
import * as model from '../../models/Melanin-Fusion-5/foliaTheme.mjs';
import * as nano from '../../models/Malvi-Nano-6/malvi6.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
await rebuild('tmp/compat11',true);
const old=await import('../../tmp/compat11/foliaTheme.mjs');
const ref=JSON.parse(fs.readFileSync('research/results/fusion5/inputs.json')).audit.validation;
for(const n of [13250,17328])assert.equal(sha(fs.readFileSync('../folia-theme-model/data/D4/snapshot-'+n+'/validation.jsonl')),ref.sha);
const data=inputs('validation',true);
const out={snapshot:17328,split:'validation',n:data.length,sha:ref.sha,model:'1.2.0-rc.3',baseline:0,accentTotal:0,accentChanged:0,wordTotal:0,wordChanged:0,textMaps:0,textSpans:0,phrases:0,tokens:0,covered:0,ranks:0,stable:0,contrastMin:100,underFloor:0};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(const [i,{lyrics,colors}] of data.entries()){
    const p=model.prepare({lyrics}),q=old.prepare({lyrics});
    for(const opts of [{},{colors}]){
        const raw=p({...opts,chroma:0}),base=q(opts),fresh=p(opts);
        assert(same(raw,base),'old theme '+i);out.baseline++;
        assert(readable(fresh.theme),'contrast '+i);
        for(const s of ['light','dark']){
            const a=raw.theme[s],b=fresh.theme[s];
            for(const k of ['backgroundColor','primaryColor','secondaryColor','name'])assert.equal(a[k],b[k]);
            out.accentTotal++;out.accentChanged+=Number(a.accentColor!==b.accentColor);
            assert(same(a.wordColors.map(r=>r.word),b.wordColors.map(r=>r.word)));
            for(let j=0;j<a.wordColors.length;j++){
                out.wordTotal++;out.wordChanged+=Number(a.wordColors[j].color!==b.wordColors[j].color);
            }
        }
    }
    const t=p().theme,br={lightBackground:t.light.backgroundColor,darkBackground:t.dark.backgroundColor};
    const a=p.paintLyrics({...br,chroma:0}),b=p.paintLyrics(br);
    assert(same(a.spans,b.spans),'span stability '+i);out.stable++;
    const tokens=nano.segment(lyrics),rank=nano.prepare(lyrics).rank();
    assert(same(rank,p.rank()),'rank '+i);out.ranks++;
    out.textMaps++;out.textSpans+=b.spans.length;
    let end=0,j=0;
    for(const z of b.spans){
        assert(z.start>=end&&z.end>z.start);end=z.end;
        if(z.kind==='phrase')out.phrases++;
        for(const s of ['light','dark']){
            const ratio=getContrastRatio(b.palette[s][z.paletteIndex],t[s].backgroundColor);
            out.contrastMin=Math.min(ratio,out.contrastMin);
            if(ratio<3.2)out.underFloor++;
        }
    }
    for(const w of tokens){
        out.tokens++;
        while(j<b.spans.length&&b.spans[j].end<=w.start)j++;
        if(j<b.spans.length&&b.spans[j].start<=w.start&&b.spans[j].end>=w.end)out.covered++;
    }
}
console.log(out);
const archived=JSON.parse(fs.readFileSync('research/results/fusion5/rendering-rc3.json'));
for(const [k,v] of Object.entries(out)){
    if(k==='contrastMin')assert(Math.abs(v-archived[k])<1e-9);
    else assert.equal(v,archived[k],k);
}
