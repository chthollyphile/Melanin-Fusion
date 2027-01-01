import {decode as unpackParams,naming,themeOf,deltas,choose,assign} from '../Melanin-Fusion-3/heads.mjs';
import char from './runs/char.json' with {type:'json'};
import {fitted,unpack,evidence,title} from '../Melanin-Fusion-2/post.mjs';
export {themeOf,deltas,choose,assign};
export function decode({kind,...rest}){return {kind,...unpackParams(rest)}}
// Infer the keyword weight once, before cover guidance. Short excerpts retain native clipping.
export function adaptive(stats,g){
 let sum=g.bias;
 for(let j=0;j<24;j++)sum+=(stats[j]-g.mu[j])/g.sd[j]*g.w[j];
 return 1/(1+Math.exp(-Math.max(-8,Math.min(8,sum))));
}
function combine(song,beta,out,start){
 for(let j=0;j<64;j++)out[start+j]=song[480+j]+beta*(song[544+j]-song[480+j]);
}
export function predict(row,p,g,cfg){
 const s=row.song,v=new Float32Array(p.w.length/24);
 const beta=({soft:.35,plain:0,focus:1})[p.kind.split('Tone')[0]]??row.beta;
 v.set(s.subarray(0,96));
 combine(s,beta,v,96);
 for(let j=160;j<v.length;j++){
  const k=j-148;
  v[j]=Math.max(-4,Math.min(4,(row.stats[k]-g.mu[k])/g.sd[k]));
 }
 const raw=new Float32Array(24);
 for(let i=0,k=0;i<24;i++){
  let u=p.b[i];for(let j=0;j<v.length;j++)u+=v[j]*p.w[k++];
  raw[i]=u;
 }
 return fitted(row,raw,cfg);
}
const q=unpack(char.q,Int8Array),ids=unpack(char.ids,Uint16Array),scale=unpack(char.scale),prior=unpack(char.prior),bias=unpack(char.b);
function directTitle(text,row,song,t,cfg){
 const x=new Float32Array(160);
 x.set(song.subarray(0,96));combine(row.song,row.beta,x,96);
 const e=evidence(text),a=Float32Array.from(e.a),out=new Float32Array(88);
 for(let i=0,k=0;i<ids.length;i++){
  let y=0;
  for(let j=0;j<160;j++)y+=x[j]*q[k++];
  const v=Math.max(-.6,Math.min(.95,bias[i]+y*scale[i]));
  a[ids[i]]+=cfg.char*v-cfg.penalty*Math.sqrt(prior[i]);
 }
 for(let i=0,k=0;i<64;i++){
  let y=t.b[i];
  for(let j=0;j<song.length;j++)y+=t.w[k++]*song[j];
  out[i+24]=y;
 }
 return title({a,h:e.h},out,cfg);
}
export function name(text,row,t,cfg){
 let song=row.song;
 if(t.kind==='adaptive'){
  song=song.slice();combine(row.song,row.beta,song,544);
 }
 if(cfg.char||cfg.penalty)return directTitle(text,row,song,t,cfg);
 const bonus=cfg.bonus<0?1.5*row.beta:cfg.bonus;
 return naming(text,{song,words:row.words},{t:t.w,tb:t.b},{...cfg,bonus});
}

