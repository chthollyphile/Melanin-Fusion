import {prepare} from '../models/Malvi-Nano-6/malvi6.mjs';
// Both panels use the same tokens and selection. Only the position-dependent correction changes.
const el=id=>document.getElementById(id);
const node=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
function show(id,text,items){
    const sentence=node('div'),rows=node('ol');
    sentence.className='sentence';
    let pos=0;
    for(const item of items){
        const {start,end}=item, color=el('dark').checked?item.rawDark:item.rawLight;
        const word=text.slice(start,end),mark=node('span',word),chip=node('i');
        mark.style.setProperty('--sw',color);
        mark.style.color=el('dark').checked?item.dark:item.light;
        chip.style.background=color;
        sentence.append(text.slice(pos,start),mark);
        pos=end;
        const row=node('li');
        row.append(chip,node('b',word),node('small','['+start+', '+end+')'),node('code',color.toUpperCase()));
        rows.append(row);
    }
    sentence.append(text.slice(pos));
    el(id).replaceChildren(sentence,rows);
}
function run(){
    const text=el('line').value;
    const paint=prepare(text);
    document.body.classList.toggle('night',el('dark').checked);
    const opts={lightBackground:'#fffefa',darkBackground:'#102f2b',minContrast:3.2,...(el('all').checked?{threshold:0,limit:0}:{})};
    for(const id of ['stable','local'])show(id,text,paint({...opts,contextual:id==='local'}).occurrences);
    el('swap').disabled=!/[红绿]/u.test(text);
}
el('line').oninput=run;
for(const name of ['dark','all'])el(name).onchange=run;
for(const b of document.querySelectorAll('[data-s]'))b.onclick=()=>{el('line').value=b.dataset.s;run()};
el('swap').onclick=()=>{el('line').value=el('line').value.replace(/[红绿]/gu,c=>c==='红'?'绿':'红');run()};
run();
