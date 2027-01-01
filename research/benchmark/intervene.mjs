import fs from 'node:fs';
import assert from 'node:assert/strict';
// Evaluate feature removals in memory. No modified model file is created.
const model=fs.readFileSync('models/Malvi-Nano-6/malvi6.mjs','utf8');
const input=JSON.parse(fs.readFileSync(0,'utf8'));
const output={};
for(const [mode,needle,patch] of [
    ['intact','',''],['unigrams','',''],
    ['noSemantic','semanticInput(v, rows[i], w, frame)','v.fill(0,model.columns)'],
    ['noNeighbors','semanticInput(v, rows[i], w, frame)','semanticInput(v, rows[i], w, frame).fill(0,model.columns+4*model.dim)'],
    ['noDistance','if (k) {\n          const d = Math.abs(positions[i] - positions[j]);','if(false) {const d=0;'],
    ['noAttention','vec[dest + 7] = t / total;','vec.fill(0,dest,dest+8);']
]){
    const src=model.replaceAll('\r\n','\n');
    if(needle)assert.equal(src.split(needle).length,2);
    const api=await import('data:text/javascript;base64,'+Buffer.from(src.replace(needle,patch)).toString('base64'));
    output[mode]=input.map(text=>api.prepare(text,{phrases:mode!=='unigrams'})({threshold:.15,limit:16}).keywords.map(x=>[x.word,x.light,x.dark]));
}
process.stdout.write(JSON.stringify(output));
