import {legible,project,sides,roles} from '../../src/palette.mjs';
import {oklabToOklch,oklchToOklab} from 'folia/src/utils/oklab';
import {hexToOklch,oklchToHex,getContrastRatio} from 'folia/src/utils/themeColorMath';
import bank from '../Melanin-Fusion-5/runs/bank.json';
export {getContrastRatio};
export {readable} from '../../src/generate.mjs';
// One score per pair with literal evidence from the input. No second token encoder.
export const unpack=(s,T=Float32Array)=>new T((Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),v=>v.charCodeAt(0))).buffer);
const ids=unpack(bank.pairs,Uint16Array),q=unpack(bank.q,Int8Array),scale=unpack(bank.scale),b=unpack(bank.b);
const chars=new Map(Array.from(bank.alphabet,(c,i)=>[c,i])),bigrams=new Map();
const mask=new Uint8Array(ids.length),pairs=new Uint16Array(ids.length/2);
for(let i=0;i<ids.length;i+=8){
 const seen=new Set(),used=new Set();
 for(let j=i;j<i+8;j++){
  const k=ids[j];
  mask[j]=+!seen.has(k);seen.add(k);
  if(j%2)continue;
  const s=bank.alphabet[k]+bank.alphabet[ids[j+1]];
  if(!bigrams.has(s))bigrams.set(s,bigrams.size+1);
  if(!used.has(s))pairs[j/2]=bigrams.get(s);
  used.add(s);
 }
}
const glyphs=new Uint16Array(65536),links=new Map();for(const [c,j] of chars)glyphs[c.charCodeAt(0)]=j+1;for(const [c,j] of bigrams)links.set(c.charCodeAt(0)*65536+c.charCodeAt(1),j);export function evidence(text){
 const a=new Uint8Array(chars.size),h=new Uint8Array(bigrams.size+1);
 for(let i=0;i<text.length;i++){
  const cp=text.charCodeAt(i),c=glyphs[cp],w=links.get(cp*65536+text.charCodeAt(i+1));
  if(c)a[c-1]=1;
  if(w)h[w]=1;
 }
 return {a,h};
}
function accelerated(){
 if(typeof PAIR_DOT==='undefined'||typeof WebAssembly==='undefined')return null;
 try{
  const {memory,score}=new WebAssembly.Instance(new WebAssembly.Module(unpack(PAIR_DOT,Uint8Array))).exports;
  const weights=new Int8Array(memory.buffer,131072,Math.ceil(b.length/8)*512);
  const x=new Float64Array(memory.buffer,131072+weights.length,64);
  const y=new Float64Array(memory.buffer,x.byteOffset+512,Math.ceil(b.length/8)*8);
  for(let i=0;i<b.length;i++)for(let j=0;j<64;j++)weights[(i>>3)*512+j*8+(i&7)]=q[i*64+j];
  return raw=>{
   x.set(raw.subarray(24,88));
   score(weights.byteOffset,x.byteOffset,y.byteOffset,b.length);
   x.fill(0);
   return y;
  };
 }catch{return null}
}
const dot=accelerated();
export function title({a,h},raw,config,top){
 const values=dot?.(raw);let best=-Infinity,id=0;
 for(let i=0;i<b.length;i++){
  let s=0,hit=0,two=0;
  if(values)s=values[i];else for(let j=0;j<64;j++)s+=raw[24+j]*q[i*64+j];
  for(let j=8*i;j<8*i+8;j++)hit+=mask[j]*a[ids[j]];
  for(let j=4*i;j<4*i+4;j++)two+=h[pairs[j]];
  const v=b[i]+config.semantic*s*scale[i]+config.literal*(hit+two);
  if(v>best){id=i;best=v}
  if(top && (top.length<10 || v>top[9].score)){
    let k=Math.min(9,top.length);
    while(k>0 && v>top[k-1].score){
      top[k]=top[k-1];k--;
    }
    top[k]={score:v,id:i};
  }
 }
 values?.fill(0);
 if(top)for(const entry of top)entry.names=titlePair(entry.id);
 return top?top[0].names:titlePair(id);
}
function titlePair(id){
 let s='';
 for(let j=8*id;j<8*id+8;j++)s+=bank.alphabet[ids[j]];
 return {light:s.slice(0,4),dark:s.slice(4)};
}
export function fitted(row,out,cfg){
 const limits=[3.6,7.7,7.6,10.2,4.6,5.4,7,12];
 return row.colors.map((base,i)=>{
  const delta=base.map((v,j)=>out[3*i+j]-v);
  const f=Math.min(1,Math.max(0,(row.n-3)/21))*Math.min(cfg.mix,limits[i]/Math.max(1e-9,Math.hypot(...delta)));
  return base.map((v,j)=>v+f*delta[j]);
 });
}
export function adjust(theme,row,out,cfg,guided=false){
 const sorted=row.words.map(([word,p,l,d],i)=>({word,score:Math.log(p/(1-p))+cfg.rank*out[88+7*i],l,d,i}))
 .filter(t=>t.score>=Math.log(cfg.cut/(1-cfg.cut))&&t.l&&t.d).sort((a,b)=>b.score-a.score).slice(0,16);
 for(const [side,s] of sides.entries()){
  const t=theme[s],original=guided?new Map(t.wordColors.map(v=>[v.word,v.color])):null;
  t.wordColors=sorted.map(({word,l,d,i})=>{
   const hex=original?.get(word)||(side?d:l),k=89+7*i+3*side;
   const {L,a,b}=oklchToOklab(hexToOklch(hex));
   const rgb=cfg.tint?oklchToHex(oklabToOklch({L:L+cfg.tint*out[k]/100,a:a+cfg.tint*out[k+1]/100,b:b+cfg.tint*out[k+2]/100})):hex;
   return {word,color:legible(rgb,t.backgroundColor,3)};
  });
 }
 return theme;
}
export function render(row,out,cfg,ev){
 const p=project(fitted(row,out,cfg)),theme={},names=title(ev,out,cfg);
 sides.forEach((s,i)=>{
  theme[s]={name:names[s]};
  roles.forEach((r,j)=>theme[s][r]=p[4*i+j]);
 });
 return adjust(theme,row,out,cfg);
}

export function keywordEvidence(ev,words,cfg){
 const a=new Float32Array(ev.a.length),h=new Float32Array(ev.h.length);
 for(let i=0;i<a.length;i++)if(ev.a[i])a[i]=cfg.literal;
 for(let i=0;i<h.length;i++)if(ev.h[i])h[i]=cfg.bi;
 const boosted=new Map();
 for(const r of words){
    const v=1/(1+Math.exp(-r.fused));
    if(v<.25)continue;
    for(const c of r.word){
       const i=chars.get(c);
       if(i!==undefined)a[i]=Math.max(a[i],ev.a[i]*cfg.literal+cfg.word*v);
    }
    const j=bigrams.get(r.word);
    if(j)boosted.set(j,Math.max(boosted.get(j)??0,v));
 }
 for(const [j,v] of boosted)h[j]+=cfg.span*v;
 return {a,h};
}