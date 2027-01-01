import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as malvi from '../models/Malvi-Nano-6/malvi6.mjs';

// Audit the paper's layer counts and collect the two attention maps from the released SDK.
const read=path=>fs.readFileSync(path,'utf8');
const json=path=>JSON.parse(read(path));
const root='source/system/experiments/';
const standalone=read('models/Malvi-Nano-6/malvi6.mjs');
const trace=json('paper/trace.json');
const records=source=>JSON.parse(source.match(/^const layout=(.*);$/m)[1]);
const layout=records(standalone);
assert.deepEqual(layout,records(read(root+'Melanin-Fusion-5/runs/nano.mjs')));
const song=JSON.parse(read(root+'Melanin-Fusion-4/runs/song.mjs').match(/^const offsets=(.*);$/m)[1]).base;
const fusion=json(root+'Melanin-Fusion-5/runs/weights.json');
const lengths=fields=>Object.fromEntries(Object.entries(fields).map(([key,v])=>[key,v[1]]));
const sizes=fields=>Object.fromEntries(Object.entries(fields).map(([key,v])=>[key,typeof v==='string'?Buffer.from(v,'base64').length/(key==='qt'?2:4):1]));
function group(fields,keys){
    const widths=[],params=[];
    for(const key of keys){
        const [w,b]=key.split('/');
        const bias=b!==undefined?fields[b]:fields[key+'.bias'];
        const weight=fields[b!==undefined?w:key+'.weight'];
        assert(Number.isInteger(weight/bias));
        if(!widths.length)widths.push(weight/bias);
        assert.equal(widths.at(-1),weight/bias);
        widths.push(bias);
        params.push(weight+bias);
    }
    return {widths,params,count:sum(params)};
}
const sum=a=>a.reduce((x,y)=>x+y,0);
const total=m=>sum(Object.values(m).map(r=>r.count));
const dense=(fields,spec)=>{
    const result={};
    for(const [name,keys] of Object.entries(spec))result[name]=group(fields,keys.split(' '));
    assert.equal(total(result),sum(Object.entries(fields).filter(([k])=>/\.(weight|bias)$/.test(k)).map(([,n])=>n)));
    return result;
};
const nano=dense(lengths(layout),{
    encoder:'base.encoder.0 base.encoder.2',initial:'r.net.0 r.net.3 r.net.5',proposal:'p.net.0 p.net.2',
    stem:'a.stem',qkv:'a.qkv',residual:'a.out.0 a.out.3',base:'base.head.0 base.head.2',
    color:'c.net.0 c.net.3 c.net.5',cue:'cue.token.0 cue.token.2',modifier:'cue.point.0 cue.point.2 cue.point.4'
});
const prior=dense(lengths(song),{
    window:'backbone.head.0 backbone.head.2',token:'head.token.0',rank:'head.rank.0 head.rank.2',
    att:'head.att',base:'head.palette.0 head.palette.3',selector:'select.scorer.0 select.scorer.3'
});
const gate=group(sizes(fusion.gate),['w/bias']);
const correctors=fusion.words.map(w=>group(sizes(w),['0','2']));
const weights=sizes(fusion.weights);
const unbiased=(key,out)=>{
    const count=weights[key+'.weight'];
    assert(Number.isInteger(count/out) && !(key+'.bias' in weights));
    return {widths:[count/out,out],params:[count],count};
};
const joint={
    context:group(weights,['context']),adapt:unbiased('adapt',24),rank:group(weights,['rank']),
    span:unbiased('span',1),pool:unbiased('pool',1),tint:group(weights,['tint']),
    palette:group(weights,['wp/bp']),name:group(weights,['qt/bt'])
};
assert.equal(total(joint),sum(Object.entries(weights).filter(([k])=>!['mu','sd','scale'].includes(k)).map(([,n])=>n)));
const counts={
    nanoDense:total(nano),nanoRank:nano.stem.count+nano.qkv.count+nano.residual.count,
    nanoOptional:nano.cue.count+nano.modifier.count,prior:total(prior),gate:gate.count,
    corrections:sum(correctors.map(r=>r.count)),joint:total(joint),
    shared:total(joint)-joint.palette.count-joint.name.count
};
counts.dense=counts.nanoDense+counts.prior+counts.gate+counts.corrections+counts.joint;

// The measurement is made after the softmax denominator is available, before any rank sort.
const probe=standalone.replace('function attend(h, rows, w) {',
    'export const measurement={}; function attend(h, rows, w) { measurement.terms=rows.map(r=>r.word); measurement.maps=[[],[]];')
    .replace('const dest = row.length + 8 * k;',
        'measurement.maps[k][i]=Array.from(prob,s=>Math.exp(s-max)/total); const dest = row.length + 8 * k;');
const url='data:text/javascript;base64,'+Buffer.from(probe).toString('base64');
const observed=await import(url);
const result=observed.prepare(trace.text).rank();
assert.deepEqual(result,malvi.prepare(trace.text).rank());
assert.deepEqual(result.map(r=>[r.word,+r.score.toFixed(8)]),trace.trace.map(r=>[r.word,r.score]));
const {terms,maps}=observed.measurement;
assert.equal(terms.length,trace.trace.length);
for(const rows of maps){
    assert.equal(rows.length,terms.length);
    for(const row of rows){
        assert.equal(row.length,terms.length);
        assert(Math.abs(sum(row)-1)<1e-6 && row.every(x=>x>=0 && x<=1));
    }
}
const pairs=sizes(json(root+'Melanin-Fusion-5/runs/bank.json')).b;
const info={pairs,nano,prior,gate,correctors,joint,counts,terms,maps:maps.map(m=>m.map(row=>row.map(x=>+x.toFixed(8))))};
const output=JSON.stringify(info,null,2)+'\n';
if(process.argv.includes('--refresh'))fs.writeFileSync('paper/architecture.json',output);
else assert.equal(read('paper/architecture.json'),output);
console.log('Layer counts and attention maps verified.',counts);
