import { getOklabDistance } from '../source/folia/src/utils/themeColorMath.ts';
import * as theme from '../models/Melanin-Fusion-5/foliaTheme.mjs';
import * as nano from '../models/Malvi-Nano-6/malvi6.mjs';
// Render all pasted material as text nodes. Neither input nor image pixels leave this document.
const el=id=>document.getElementById(id), ctx=el('painting').getContext('2d');
const node=(tag,txt='',cls='')=>{const n=document.createElement(tag);n.textContent=txt;n.className=cls;return n};
const labels={
 full:['全词着色预览','Color all words'],chroma:['彩度','Chroma'],first16:['词色索引 · 前 16 处','Word colors · first 16 spans'],
 same:['同词异色','Same word'],apples:['两个「苹果」，两种词色。点「交换红绿」或直接编辑原文。','Two apples, two colors. Swap the modifiers or edit the text.'],
 appleTitle:['绿色苹果和红色苹果','Green apple and red apple'],reversed:['红色苹果和绿色苹果','Red apple and green apple'],appleNote:['图 9 · 关闭「随语境变色」比较两处词色。','Figure 9 · Toggle contextual color to compare the two occurrences.'],
 compare:['并排对照 ↗','Compare side by side ↗'],swap:['交换红绿','Swap red and green'],resetApple:['重置示例','Reset example'],
 occurrences:['按出现位置着色','Colors by occurrence'],positions:['处','spans'],
 detail:['点击词条可定位单次出现。预览校正了对比度，色值列表保留原始预测。','Select an occurrence to locate it. Previews adjust contrast. Codes show raw predictions.'],
 seed:['种子','Seed'],diversity:['变化幅度','Variation'],reroll:['换一版','Shuffle'],back:['上一版','Previous'],original:['还原原版','Original'],
 invalid:['种子应为 0 到 4294967295 之间的整数。','Enter an integer from 0 to 4294967295.'],
 start:['原版不受幅度影响，点击「换一版」预览变化。','Shuffle to use this amount. Seed 0 keeps the original.'],
 zero:['调高变化幅度后可换一版。','Increase variation to shuffle.'],
 local:['本地推理 · 离线可用','On-device · Offline ready'],head:['字里有色','Color between the lines'],
 fusion:['不到 4 MB 的 SDK，在本机为每个词和整首歌配色。','Color every word and the whole song on device with an SDK under 4 MB.'],
 nano:['2.49 MB，实时提取多语言关键词和短语，按语境着色。','Find multilingual phrases and color them in context, in 2.49 MB.'],
 input:['歌词或正文','Text'],list:['词表 · 每行一个','One term per line'],txt:['导入文本','Open text'],sample:['换个例子','Next example'],
 export:['导出 JSON ↓','Export JSON ↓'],cover:['封面引导','Cover guidance'],off:['关闭引导','Disable'],upload:['更换封面','Choose image'],
 auto:['自动选色','Auto swatch'],power:['引导强度','Strength'],manual:['逐词上色','Word list mode'],phrases:['识别短语','Detect phrases'],
 cut:['选词门槛','Threshold'],context:['随语境变色','Contextual color'],separate:['区分相近色','Separate similar colors'],
 note:['自动选词最多返回 16 个词。点击词条，在两块预览中定位。','Up to 16 keywords. Select a term to mark it in both previews.'],
 rank:['词色索引','Word colors'],day:['浅色','Light'],night:['深色','Dark'],words:['词','terms'],empty:['请先输入文字','Enter some text'],
 none:['没有选中词条','No terms selected'],applied:['实际引导','Applied'],base:['使用文字配色','Text palette'],pick:['指定','Selected'],
 bad:['无法读取输入，请更换文件或缩短文本。','Cannot read input. Try a different file or shorter text.'],
 code:['代码与许可 · MIT','Code & notices · MIT'],
 grant:['模型公共许可不授权分享改编模型。chthollyphile/folia-major 官方发行另有特许，其他 fork 不自动享有。','The public model license does not cover sharing adaptations. The separate grant for official chthollyphile/folia-major releases does not extend automatically to forks.'],
 thanks:['感谢','Thanks to'],thanks2:['提供 Folia 主题缓存数据集，并感谢所有为数据集贡献数据的 Folia Cloud Cache 用户。','for providing the Folia theme cache dataset and to every Folia Cloud Cache user who contributed data.']
};
const appleLine='绿色苹果和红色苹果';
let priorText='',appleText=appleLine,priorContext=false,appleContext=true;
const examples=['细雨越过长堤，傍晚的灯一盏盏亮起。\n白鹭掠过水面，耳边只剩潮汐。\n远处的蓝色列车，驶进山与海之间。\n我把橘色的云，悄悄收进信笺。','A copper moon above the quiet pier,\nthe last ferry folds a silver wake.\nWarm light gathers in the windows,\nwhile the river carries winter away.','旧书店门口的紫藤，\n在风里摇晃着一串小小的铃铛。\n从泛黄的书页里落下，\n一张通往春天的车票。'];
const lists=['温暖的\n海\n与\n冰冷的\n海','golden\nclouds\nabove\nquiet\nwater','粉色的\n花\n与\n淡紫的\n花'];
let lang=0,mode='fusion',idx=0,manual=false,saved='',list=lists[0],colorList=[],choice=-1,active=true,data,cache,key,seq=0,importSeq=0;
const t=k=>labels[k][lang];
function artwork(){
 const g=ctx.createLinearGradient(0,0,0,600);
 for(const [a,c] of [[0,'#395d81'],[.43,'#f6b88a'],[.68,'#e6cbbc'],[1,'#153e51']])g.addColorStop(a,c);
 ctx.fillStyle=g;ctx.fillRect(0,0,600,600);
 const circle=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill()};
 circle(418,227,92,'#ffebb4');
 for(const [i,h] of [300,339,390].entries()){
   ctx.beginPath();ctx.moveTo(0,600);
   for(let x=0;x<=600;x++)ctx.lineTo(x,h+(1-i*.32)*Math.sin(x/85-2*i)*43+8*Math.sin(x/27)+2*Math.sin(x/7));
   ctx.lineTo(600,600);ctx.fillStyle=['#827485','#385e71','#173e50'][i];ctx.fill();
 }
 ctx.fillStyle='#307588';ctx.fillRect(0,388,600,212);
 let seed=418;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<1850;i++){
    const x=random()*600,y=389+random()*211;
    ctx.fillStyle=Math.abs(x-420)<random()*110?'#f3c596ad':random()<.5?'#173d5755':'#bbe0da55';
    ctx.fillRect(x,y,4+random()*42,random()*3);
 }
 ctx.fillStyle='#102f40';ctx.beginPath();ctx.moveTo(0,371);ctx.lineTo(272,515);ctx.lineTo(600,565);ctx.lineTo(600,600);ctx.lineTo(0,600);ctx.fill();
 for(let x=0;x<130;x+=9){ctx.beginPath();const y=380+x*.58;ctx.moveTo(x-30,y+25);ctx.lineTo(x,y-random()*120-20);ctx.lineTo(x+30,y+25);ctx.fill()}
 ctx.font='italic 32px Georgia';ctx.fillStyle='#fff8e4';ctx.fillText('Low tide',30,565);
}
function swatches(){
 const small=document.createElement('canvas');small.width=small.height=50;
 const c=small.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(el('painting'),0,0,50,50);
 colorList=theme.extractThemeColorsFromPixels(c.getImageData(0,0,50,50).data,5);choice=-1;active=true;
}
function card(title,side,bg,fg,acc,spans,text){
 const box=node('article');box.style.background=bg;box.style.color=fg;
 const line=node('div',side?'02  /  DARK':'01  /  LIGHT','flag'),hex=node('button',bg);
 hex.onclick=()=>{el('status').textContent=bg};line.append(hex);
 const area=node('div','','lyrics');let pos=0;
 for(const item of spans){
    if(item.start<pos)continue;
    area.append(text.slice(pos,item.start));const mark=node('span',text.slice(item.start,item.end));
    mark.style.color=side?item.dark:item.light;mark.dataset.word=item.word;mark.dataset.start=String(item.start);area.append(mark);pos=item.end;
 }
 area.append(text.slice(pos));box.append(line,node('h2',title),area);
 const strip=node('div','','strip');
 for(const v of acc){
    const b=node('button');b.style.background=v;b.title=v;b.setAttribute('aria-label',v);
    b.onclick=()=>{el('status').textContent=v};strip.append(b);
 }
 box.append(strip);return box;
}
function markTerms(w,start){
 for(const s of document.querySelectorAll('[data-word]'))s.toggleAttribute('data-picked',s.dataset.word===w&&(start===undefined||s.dataset.start===String(start)));
}
// Keep only recent seed numbers in memory. Re-evaluate them under the current cover
// settings so a slider move never counts as a new theme.
const recent=[];
const seedValue=()=>Number(el('seed').value);
const settings=()=>({
    seed:seedValue(),chroma:+el('chroma').value/100,diversity:+el('diversity').value/100,
    colors:active?(choice<0?colorList:[colorList[choice]]):[],power:+el('power').value/100
});
function resetVariants(){
    recent.length=0;
    el('seed').value='0';
    el('diversity').value='60';
    el('chroma').value='50';
}
function distance(a,b){
    let total=0;
    for(const side of ['light','dark']){
        for(const key of ['backgroundColor','primaryColor','secondaryColor','accentColor']){
            total+=getOklabDistance(a[side][key],b[side][key]);
        }
    }
    return total/8;
}
function shuffle(){
    if(!cache||!data||el('reroll').disabled)return;
    const opts=settings();
    const prior=[data,...recent.slice(-3).map(seed=>cache({...opts,seed}).theme)];
    let best=-Infinity,next;
    const draws=crypto.getRandomValues(new Uint32Array(12));
    for(const seed of draws){
        if(!seed||seed===opts.seed||recent.includes(seed))continue;
        const candidate=cache({...opts,seed}).theme;
        const gap=Math.min(...prior.map(p=>distance(candidate,p)));
        const fresh=prior.every(p=>p.light.name!==candidate.light.name&&p.dark.name!==candidate.dark.name);
        const different=data.light.name!==candidate.light.name||data.dark.name!==candidate.dark.name;
        const score=gap+(fresh ? 0.012 : 0)+(different ? 0.02 : 0);
        if(gap>0&&score>best){best=score;next=seed}
    }
    if(next===undefined)return;
    recent.push(opts.seed);
    if(recent.length>20)recent.shift();
    el('seed').value=String(next);
    render();
}
function render(){
 const isTheme=mode==='fusion',full=isTheme&&el('full').checked;
 const text=isTheme?el('text').value:el('text').value.trim();
 el('saturation').textContent=el('chroma').value+'%';
 el('rank').textContent=t(mode==='apples'?'occurrences':'rank');
 if(mode==='apples')document.querySelector('[data-t=appleTitle]').textContent=t(text===appleLine?'appleTitle':text==='红色苹果和绿色苹果'?'reversed':'occurrences');
 el('panels').classList.toggle('shortSample',mode==='apples'&&text.length<=14);
 el('swapApple').disabled=!/[红绿]/u.test(text);
 el('amount').textContent=el('diversity').value+'%';
 el('reroll').disabled=true;
 el('back').disabled=!recent.length;
 el('original').disabled=el('seed').value==='0'&&el('diversity').value==='60'&&el('chroma').value==='50';
 el('count').textContent=String(Array.from(text).length);
 el('value').textContent=el('power').value+'%';el('cutnum').textContent=(+el('cut').value/100).toFixed(2);
 el('auto').textContent=choice<0?t('auto'):t('pick')+' '+colorList[choice];
 el('painting').style.opacity=active?'1':'.35';
 el('swatches').replaceChildren(...colorList.map((col,i)=>{
    const b=node('button');b.style.background=col;b.setAttribute('aria-label',col);b.title=col;
    b.setAttribute('aria-pressed',String(i===choice&&active));b.onclick=()=>{choice=i;active=true;render()};return b;
 }));
 el('save').disabled=true;el('panels').replaceChildren();el('terms').replaceChildren();el('total').textContent='';
 el('status').textContent='';data=null;
 if(!text.trim()){el('status').textContent=t('empty');return}
 try{
    let spans=[],terms=[],pal;
    if(isTheme){
        const valid=/^[0-9]{1,10}$/.test(el('seed').value)&&seedValue()<=0xffffffff;
        el('seed').setAttribute('aria-invalid',String(!valid));
        if(!valid){el('status').textContent=t('invalid');return}
        if(key!==text){cache=theme.prepare({lyrics:text});key=text;recent.length=0;el('back').disabled=true}
        const opts=settings(),result=cache(opts);
        el('reroll').disabled=!opts.diversity;
        data=result.theme;pal=[data.light,data.dark];
        el('status').textContent=result.guide?t('applied')+' '+Math.round(result.guide.power*100)+'%':t('base');
        if(!opts.diversity)el('status').textContent=t('zero');
        if(full){
            const map=cache.paintLyrics({chroma:opts.chroma,lightBackground:pal[0].backgroundColor,darkBackground:pal[1].backgroundColor});
            spans=map.spans.map(({start,end,paletteIndex:i})=>({
                word:text.slice(start,end),start,end,light:map.palette.light[i],dark:map.palette.dark[i]
            }));
            terms=spans.slice(0,16);
        }else{
            terms=pal[0].wordColors.map(({word,color},i)=>({word,light:color,dark:pal[1].wordColors[i].color}));
            const ordered=terms.slice().sort((a,b)=>b.word.length-a.word.length);
            for(let i=0;i<text.length;){
              const item=ordered.find(o=>text.startsWith(o.word,i));
              if(!item){i++;continue}
              spans.push({...item,start:i,end:i+item.word.length});i+=item.word.length;
            }
        }
    }else{
        const opts={lightBackground:'#fff8ed',darkBackground:'#122f37',contextual:el('context').checked,separateColors:el('separate').checked};
        if(manual){
            const words=text.split(/\r?\n/).map(w=>w.trim()).filter(Boolean);let offset=0;
            terms=data=nano.colorize(words,opts);
            spans=terms.map(item=>{const start=text.indexOf(item.word,offset);offset=start+item.word.length;return {...item,start,end:offset}});
        }else{
            data=nano.analyze(text,mode==='apples'?{...opts,separateColors:false}:
                {...opts,threshold:+el('cut').value/100,limit:16,phrases:el('phrases').checked});
            spans=data.occurrences.slice().sort((a,b)=>a.start-b.start);
            // The demo compares occurrences. Collapsing by word would hide the second apple.
            terms=mode==='apples'?spans:data.keywords;
        }
        pal=[{backgroundColor:opts.lightBackground,primaryColor:'#334041',name:t('day')},{backgroundColor:opts.darkBackground,primaryColor:'#dde9ee',name:t('night')}];
    }
    el('panels').replaceChildren(...pal.map((v,i)=>{
        const strip=isTheme?[v.backgroundColor,v.primaryColor,v.secondaryColor,v.accentColor]:terms.map(x=>i?x.dark:x.light);
        return card(v.name,i,v.backgroundColor,v.primaryColor,strip.slice(0,16),spans,text);
    }));
    if(full&&spans.length>terms.length)el('rank').textContent=t('first16');
    el('total').textContent=(full?spans:terms).length+' '+t(mode==='apples'||full?'positions':'words');
    if(!terms.length)el('terms').textContent=t('none');
    for(const x of terms){
        const b=node('button'),chip=node('i');
        b.append(chip,document.createTextNode(x.word));chip.style.background='linear-gradient(90deg,'+x.light+' 50%,'+x.dark+' 50%)';
        if(mode==='apples'){
            chip.style.background='linear-gradient(90deg,'+x.rawLight+' 50%,'+x.rawDark+' 50%)';
            b.append(node('small','['+x.start+', '+x.end+')  '+x.rawLight.toUpperCase()+' / '+x.rawDark.toUpperCase()));
        }else if(x.score!==undefined)b.append(node('small',x.score.toFixed(2)));
        b.title=mode==='apples'?x.rawLight+' / '+x.rawDark:x.light+' / '+x.dark;b.onclick=()=>{markTerms(x.word,mode==='apples'||full?x.start:undefined);el('status').textContent=x.word+' · '+b.title};
        el('terms').append(b);
    }
    el('runtime').textContent=isTheme?'FUSION  /  SDK 1.2.0':'WORD  /  06  ·  '+nano.backend().toUpperCase();
    el('save').disabled=false;
 }catch{data=null;el('status').textContent=t('bad')}
}
function show(){
 document.documentElement.lang=lang?'en':'zh-CN';
 document.querySelectorAll('[data-t]').forEach(n=>n.textContent=t(n.dataset.t));
 el('lang').textContent=lang?'中文':'EN';
 el('variants').hidden=mode!=='fusion';
 const apples=mode==='apples';
 el('appleBar').hidden=!apples;
 el('manualOpt').hidden=el('separateOpt').hidden=apples;
 el('sample').textContent=t(apples?'resetApple':'sample');
 el('note').textContent=t(apples?'detail':'note');
 el('hint').textContent=t(mode);el('cover').hidden=mode!=='fusion';el('opts').hidden=mode==='fusion';
 el('selection').hidden=manual||apples;document.querySelector('label[for=text]').textContent=t(manual?'list':'input');
 for(const id of ['fusion','nano','apples'])el(id).setAttribute('aria-pressed',String(id===mode));
 render();
}
function switchMode(name,words){
 if(name!==mode||words!==manual)importSeq++;
 if(mode==='apples'&&name!=='apples'){
    appleText=el('text').value;appleContext=el('context').checked;
    el('text').value=priorText;el('context').checked=priorContext;
 }
 if(manual!==words){
    if(words){saved=el('text').value;el('text').value=list}else{list=el('text').value;el('text').value=saved}
    manual=words;el('manual').checked=words;el('context').checked=words;
 }
 if(name==='apples'&&mode!=='apples'){
    priorText=el('text').value;priorContext=el('context').checked;
    el('text').value=appleText;el('context').checked=appleContext;
 }
 mode=name;show();
}
el('lang').onclick=()=>{lang=1-lang;show()};
el('fusion').onclick=()=>switchMode('fusion',false);el('nano').onclick=()=>switchMode('nano',manual);
el('apples').onclick=()=>switchMode('apples',false);
el('swapApple').onclick=()=>{
 el('text').value=el('text').value.replace(/[红绿]/gu,c=>c==='红'?'绿':'红');
 render();
};
el('manual').onchange=()=>switchMode('nano',el('manual').checked);
el('clear').onclick=()=>{active=false;render()};el('auto').onclick=()=>{active=true;choice=-1;render()};
el('reroll').onclick=shuffle;
el('chroma').oninput=render;
el('full').onchange=render;
el('original').onclick=()=>{resetVariants();render()};
el('back').onclick=()=>{if(recent.length){el('seed').value=String(recent.pop());render()}};
el('seed').oninput=()=>{recent.length=0;render()};
el('diversity').oninput=()=>{
    render();
    if(data&&seedValue()===0&&+el('diversity').value)el('status').textContent=t('start');
};
el('sample').onclick=()=>{
 if(mode==='apples'){el('text').value=appleLine;el('context').checked=true;render();return}
 resetVariants();idx=(idx+1)%examples.length;el('text').value=(manual?lists:examples)[idx];render()};
el('image').onchange=async e=>{
 const f=e.target.files[0],ticket=++seq;if(!f)return;
 try{
   const img=await createImageBitmap(f);
   if(ticket!==seq){img.close();return}
   ctx.clearRect(0,0,600,600);ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,600,600);img.close();
   swatches();render();
 }catch{el('status').textContent=t('bad')}
 e.target.value='';
};
el('import').onchange=async e=>{
 const f=e.target.files[0],ticket=++importSeq;if(!f)return;
 try{
    let s=await f.text();if(ticket!==importSeq)return;
    if(/\.lrc$/i.test(f.name))s=s.replace(/^\s*(?:\[[^\]\n]*\]\s*)+/gm,'').replace(/<\d+:\d+(?:\.\d+)?>/g,'');
    resetVariants();el('text').value=s;render();
 }catch{el('status').textContent=t('bad')}
 e.target.value='';
};
el('save').onclick=()=>{
 if(!data)return;
 const a=node('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const variant=mode==='fusion'&&seedValue()&&+el('diversity').value?'-seed'+seedValue()+'-d'+el('diversity').value:'';
 a.href=url;a.download=mode==='fusion'?'Melanin-Fusion-5'+variant+'.json':'Malvi-Nano-6.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
let timer;
el('text').oninput=()=>{if(mode==='apples'){render();return}el('save').disabled=true;el('reroll').disabled=true;clearTimeout(timer);timer=setTimeout(render,130)};
for(const id of ['context','separate','phrases','power','cut'])el(id).oninput=render;
el('text').value=examples[0];artwork();swatches();
if(location.hash==='#apples')switchMode('apples',false);else show();
