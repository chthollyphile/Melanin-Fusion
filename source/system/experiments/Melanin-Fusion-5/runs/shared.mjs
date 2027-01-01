import {jointFrame,colorsFor,firstPass} from './nano.mjs';
import {composeTokens} from '../../Melanin-Fusion-4/runs/song.mjs';
import table from '../../Melanin-Fusion-2/runs/table.json' with {type:'json'};
// Accumulate a second, importance-weighted summary from the same contextual rows.
const bytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const packed=bytes(table.q),scale=new Float32Array(bytes(table.scale).buffer);
const lookup=new Map(table.tokens.map((s,i)=>[s,i+1]));
function normalize(sum){
 const mean=sum.reduce((a,x)=>a+x/64,0);
 const sd=Math.sqrt(sum.reduce((a,x)=>a+(x-mean)**2/64,1e-5));
 return Float32Array.from(sum,v=>(v-mean)/sd);
}
function pool(rows,frame){
 const sum=new Float64Array(64),focus=new Float64Array(64),v=new Float32Array(64);
 const imp=new Float32Array(frame.raw.length);
 for(const r of frame.rows)for(const [i,j] of r.places)for(let a=i;a<=j;a++)imp[a]=Math.max(imp[a],r.score);
 function add(j,f){
  if(!j)return;
  const a=scale[j];
  for(let i=0;i<32;i++){
   const byte=packed[j*32+i];
   v[2*i]+=Math.fround(((byte&15)-7)*a)*f;
   v[2*i+1]+=Math.fround(((byte>>4)-7)*a)*f;
  }
 }
 for(const r of rows){
  v.fill(0);add(lookup.get(r.key),1);
  if(r.key.length>1)for(const c of r.key)if(c>='一'&&c<='鿿')add(lookup.get(c),.55);
  const w=Math.log1p(Math.min(6,r.count))*(1+.11*Math.tanh(r.original));
  const factor=.25+1.75*imp[r.first];
  for(let j=0;j<64;j++){
   const z=v[j]*(1+.12*Math.max(-1,Math.min(1,r.values[64+j])))*w;
   sum[j]+=z;focus[j]+=z*factor;
  }
 }
 return {lex:normalize(sum),focus:normalize(focus)};
}
export function encode(text,tokens,leaveOut,aligned){
 const frame=aligned?firstPass(aligned,true):jointFrame(text,tokens,leaveOut);
 const paint=composeTokens(frame.tokens.map(t=>t.word),frame.raw,rows=>pool(rows,frame));
 const {hidden,colors}=paint.features(),{pooled,lex,focus,n}=paint.shared();
 const song=new Float32Array(608);
 song.set(hidden);song.set(pooled,96);song.set(lex,480);song.set(focus,544);
 const words=colorsFor(frame);
 return {paint,song,colors,words,n,frame};
}
