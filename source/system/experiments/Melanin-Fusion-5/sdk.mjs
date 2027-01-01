import {segment,refineWords,scoped} from './runs/nano.mjs';
import {decodeTheme} from './decode.mjs';
import {retainLyrics} from './lyrics.mjs';
import {encode} from './runs/shared.mjs';
import {contextVector} from './tokens.mjs';
import {describe} from '../Melanin-Fusion-4/summary.mjs';
import {fitted,unpack,title,evidence,keywordEvidence} from '../Melanin-Fusion-2/post.mjs';
import {decode,deltas} from '../Melanin-Fusion-3/heads.mjs';
import {guided} from '../Melanin-Fusion-4/guide.mjs';
import {sampleName,samplePalette} from './variants.mjs';
import state from './runs/weights.json' with {type:'json'};
import {createGenerator} from '../../src/generate.mjs';
export {extractThemeColorsFromPixels} from 'folia/src/utils/colorExtractor';
// A single pass feeds both the original full-song features and the jointly tuned contextual block.
const cfg=state.config,g=decode(state.gate),models=state.words.map(decode);
const w=Object.fromEntries(Object.entries(state.weights).map(([k,v])=>[k,unpack(v,k==='qt'?Int16Array:Float32Array)]));
const tw=Float32Array.from(w.qt,(q,i)=>q*w.scale[Math.floor(i/764)]);
const clip=(x,h)=>Math.min(h,Math.max(-h,x));
const sigmoid=x=>1/(1+Math.exp(-x));
function vec(x,weight,bias){
 const result=new Float32Array(bias.length);
 for(let j=0,k=0;j<bias.length;j++){
    let v=bias[j];
    for(let i=0;i<x.length;i++)v+=weight[k++]*x[i];
    result[j]=v;
 }
 return result;
}
function contextual(words,n){
 const z=new Float64Array(156);
 let mass=0;
 for(let i=0;i<words.length;i++){
    const item=words[i],x=contextVector(item,i,n),h=new Float32Array(24);
    const geom=[x[184],x[185],x[186],x[187],x[188],x[189],x[182],x[190]];
    let r=w['rank.bias'][0]+x[183],s=0;
    for(let j=0,k=0,l=0;j<24;j++){
        let t=w['context.bias'][j];
        for(let f=0;f<80;f++)t+=w['context.weight'][k++]*x[f];
        for(let f=144;f<176;f++)t+=w['adapt.weight'][l++]*x[f];
        h[j]=t*sigmoid(t);
        r+=w['rank.weight'][j]*h[j];
        s+=w['pool.weight'][j]*h[j];
    }
    for(let j=0;j<8;j++)r+=w['span.weight'][j]*geom[j];
    if(!x[190])r=Math.log(item.score/(1-item.score));
    const a=sigmoid(r)*Math.exp(clip(s,1.5));
    mass+=a;
    for(let j=0;j<96;j++)z[j]+=a*x[80+j];
    for(let j=0;j<24;j++)z[96+j]+=a*h[j];
    for(let j=0;j<16;j++)z[120+j]+=a*x[64+j];
    for(let j=0;j<6;j++){
        const b=x[176+j]/10;
        z[136+j]+=a*b;z[142+j]+=a*b*b;
    }
    for(let j=0;j<8;j++)z[148+j]+=a*geom[j];
    item.fused=r;
    item.tint=vec(h,w['tint.weight'],w['tint.bias']);
 }
 return Float32Array.from(z,(v,j)=>clip((v/Math.max(1e-6,mass)-w.mu[j])/w.sd[j],6));
}
function compute(text,tokens,useLyrics,shift,aligned){
 const row=encode(text,tokens,undefined,aligned),stats=describe(row),s=row.song;
 let beta=g.bias;
 for(let j=0;j<24;j++)beta+=(stats[j]-g.mu[j])/g.sd[j]*g.w[j];
 beta=sigmoid(beta);
 const words=row.words=refineWords(row.frame);
 const z=contextual(words,row.frame.raw.length);
 const p=new Float32Array(328),t=new Float32Array(764);
 p.set(s.subarray(0,96));t.set(s.subarray(0,544));
 for(let j=0;j<64;j++)p[j+96]=t[j+544]=s[480+j]+beta*(s[544+j]-s[480+j]);
 for(let j=0;j<12;j++)p[160+j]=clip((stats[j+12]-g.mu[j+12])/g.sd[j+12],4);
 p.set(z,172);t.set(z,608);
 const rawP=vec(p,w.wp,w.bp),rawT=vec(t,tw,w.bt);
 const prediction=fitted(row,rawP,cfg),semantic=new Float32Array(88);
 semantic.set(rawT,24);
 const top=[],names=title(keywordEvidence(evidence(text),words,cfg),semantic,{literal:1,semantic:cfg.semantic},top);
 const changes=deltas(row,models);
 const compact=useLyrics?words.map(({score,fused,word,tint,lab},i)=>({
    l:Math.log(score/(1-score)),fused,word,tint,lab:lab.map((v,j)=>v+changes[i][j+1])
 })): [];
 const lyrics=shift===undefined?undefined:retainLyrics(row.frame,shift);
 return {prediction,base:row.colors,names,top,compact,rawP,rawT,z,lyrics};
}
function itemsOf(rows,opts){
 return rows.map(r=>({word:r.word,logit:r.l+opts.rerank*(r.fused-r.l),lab:r.lab.map((v,j)=>v+opts.tone*r.tint[j])}))
    .filter(v=>v.logit>=Math.log(opts.cut/(1-opts.cut))).sort((a,b)=>b.logit-a.logit);
}
export function inspect(text,tokens,useLyrics=true){
 return scoped(()=>compute(text,tokens,useLyrics));
}
export function runModel(text,tokens,useLyrics,shift,aligned){
 const {prediction,base,names,top,compact,lyrics}=scoped(()=>compute(text,tokens,useLyrics,shift,aligned));
 const items=itemsOf(compact,cfg);
 const render=(colors,power,calibrated,variant,chroma=0)=>{
    const selected=variant?sampleName(top,variant):names;
    const source=calibrated?prediction:base;
    const palette=variant?samplePalette(source,items,variant):source;
    const {theme,guide}=guided(palette,items,colors,power,cfg.fg,cfg.w,(p,words)=>decodeTheme(p,words,chroma));
    for(const side of ['light','dark'])Object.assign(theme[side],{
        name:selected[side],fontStyle:'sans',animationIntensity:'normal',provider:'Melanin-Fusion-5',lyricsIcons:[]
    });
    return {theme,guide};
 };
 return {render,lyrics};
}
export function tuneWord(row,opts){return guided(row.prediction,itemsOf(row.compact,opts),[],0,0,0).theme}
export const defaultPower=cfg.power;
export const {generate,prepare,prepareLyrics,segmentWords}=createGenerator({segmentWords:s=>segment(s).map(t=>t.word),strength:defaultPower});
