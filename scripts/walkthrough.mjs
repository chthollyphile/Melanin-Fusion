import fs from 'node:fs';
import assert from 'node:assert/strict';
import {prepare} from '../models/Melanin-Fusion-5/foliaTheme.mjs';
// Keep a small, offline companion to the English paper. Every slider position replays an actual call.
const trace=JSON.parse(fs.readFileSync('paper/trace.json','utf8'));
const render=prepare({lyrics:trace.text});
const extract=(t,k)=>{
    assert.deepEqual(t.wordColors.map(w=>w.word),trace.output[k].words.map(w=>w.word));
    return [t.name,t.backgroundColor,t.primaryColor,t.secondaryColor,t.accentColor,...t.wordColors.map(v=>v.color)];
};
const samples=Array.from({length:101},(_,i)=>{
    const {theme}=render({colors:[trace.cover],power:i/100,chroma:0});
    return [extract(theme.light,'light'),extract(theme.dark,'dark')];
});
for(const [i,theme] of ['light','dark'].entries()){
    assert.deepEqual(samples[75][i].slice(1,5),trace.output[theme].guided);
    assert.deepEqual(samples[0][i].slice(1,5),trace.output[theme].plain);
    assert(samples.every(row=>row[i][0]===samples[0][i][0]));
}
const template=fs.readFileSync('scripts/walkthrough.html','utf8');
const data=JSON.stringify({...trace,samples}).replaceAll('<','\\u003c');
fs.writeFileSync('demo/trace.html',template.replace('<script>',()=>'<!-- Demo code only.\n'+fs.readFileSync('licenses/MIT.txt','utf8')+'-->\n<script>').replace('/*TRACE*/',()=>data));
