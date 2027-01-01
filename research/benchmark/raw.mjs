import fs from 'node:fs';
import * as m from '../../models/Malvi-Nano-6/malvi6.mjs';
import {performance} from 'node:perf_hooks';
// Score raw strings before inspecting labels. Return native decisions, word positions and a separate rank list.
const input=JSON.parse(fs.readFileSync(0,'utf8'));
const docs=input.texts.map(text=>{
    const tokens=m.segment(text);
    const a=tokens.slice(0,input.bound??tokens.length);
    const s=input.bound?text.slice(0,a.at(-1).end):text;
    const p=m.prepare(s,{tokens:a});
    const output=p({threshold:.15,limit:16});
    const gaps=a.map((t,i)=>i===0?'|':a[i-1].end===t.start?'+':s.slice(a[i-1].end,t.start)===' '?' ':'|').join('');
    return [s,a.map(t=>t.word),gaps,p.rank().map(t=>t.word),output.keywords.map(t=>[t.word,t.light,t.dark])];
});
process.stdout.write(JSON.stringify(docs));
