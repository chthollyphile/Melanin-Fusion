import bank from '../Melanin-Fusion-2/runs/bank.json' with {type:'json'};
import {title,evidence,unpack,fitted} from '../Melanin-Fusion-2/post.mjs';
import {recolor} from '../Melanin-Fusion-5/runs/nano.mjs';
import {project,sides,roles} from '../../src/palette.mjs';
// Shared readouts are used by the held-out sweep and deployable binary.
const chars=new Map(Array.from(bank.alphabet,(c,i)=>[c,i]));
export const decode=params=>Object.fromEntries(Object.entries(params).map(([k,v])=>[k,typeof v==='string'?unpack(v):v]));
function linear(x,w,b){
 const out=new Float32Array(b.length);
 let i=0;
 const n=x.length;
 for(;i+3<out.length;i+=4){
  let u=b[i],v=b[i+1],a=b[i+2],d=b[i+3];
  for(let j=0,k=i*n;j<n;j++,k++){
   const t=x[j];u+=t*w[k];v+=t*w[k+n];a+=t*w[k+2*n];d+=t*w[k+3*n];
  }
  out[i]=u;out[i+1]=v;out[i+2]=a;out[i+3]=d;
 }
 for(;i<out.length;i++){
  let t=b[i];
  for(let j=0;j<n;j++)t+=x[j]*w[i*n+j];
  out[i]=t;
 }
 return out;
}
export function palette(row,w,mix){
 const v=new Float32Array(160),s=row.song;
 v.set(s.subarray(0,96));
 for(let j=0;j<64;j++)v[j+96]=s[j+480]*(1-w.beta)+s[j+544]*w.beta;
 return fitted(row,linear(v,w.p,w.pb),{mix});
}
export function naming(text,row,w,cfg){
 const out=new Float32Array(88);
 out.set(linear(row.song.subarray(0,w.t.length/64),w.t,w.tb),24);
 const ev=evidence(text);
 if(cfg.bonus){
  const bonus=new Float32Array(ev.a.length);
  for(const {word,score} of row.words.slice(0,16)){
   if(score<.35)continue;
   for(const c of word){const j=chars.get(c);if(j!==undefined)bonus[j]=Math.max(bonus[j],score)}
  }
  ev.a=bonus.map((v,i)=>ev.a[i]+v*cfg.bonus);
 }
 return title(ev,out,cfg);
}
export function deltas(row,params){
 const input=new Float32Array(135);
 input.set(row.song.subarray(480,544),71);
 return row.words.map(({x,score,lab})=>{
  input.set(x);input[64]=score;
  for(let j=0;j<6;j++)input[65+j]=(lab[j]-(j%3?0:60))/12;
  const d=new Float32Array(7);
  for(const w of params){
   const h=linear(input,w['0.weight'],w['0.bias']).map(Math.tanh);
   const v=linear(h,w['2.weight'],w['2.bias']);
   for(let j=0;j<7;j++)d[j]+=v[j]/params.length;
  }
  return d;
 });
}
export function choose(row,ds,cfg){
 return row.words.map(({word,score,lab},i)=>({word,s:Math.log(score/(1-score))+cfg.rank*ds[i][0],lab:lab.map((v,j)=>v+cfg.tint*ds[i][j+1])}))
 .filter(v=>v.s>=Math.log(cfg.cut/(1-cfg.cut))).sort((a,b)=>b.s-a.s).slice(0,16);
}
export function assign(theme,items){
 const bg=theme.light.backgroundColor,dark=theme.dark.backgroundColor;
 const colors=items.map(v=>recolor(v.lab,bg,dark));
 for(const side of sides)theme[side].wordColors=items.map(({word},i)=>({word,color:colors[i][side]}));
 return theme;
}
export function themeOf(p){
 const colors=project(p),theme={};
 sides.forEach((s,i)=>{theme[s]={};roles.forEach((r,j)=>theme[s][r]=colors[4*i+j])});
 return theme;
}
