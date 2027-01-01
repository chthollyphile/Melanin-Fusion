import { rgb } from './runs/nano.mjs';
import { wordCandidate, guardedPair } from './chroma.mjs';
import { background, colorRecord, readableColor } from './contrast.mjs';

// Full-song occurrences use stable indices based on the uncalibrated pair, independent of background and strength.
export function wordPalette(retain=true) {
    const colors=new Map(), pairs=new Map(), values=[];
    const cache=retain ? {left:16384} : null;
    const record=hex=>{
        let r=colors.get(hex);
        if(!r) colors.set(hex,r=colorRecord(hex));
        return r;
    };
    function add(v) {
        const l=rgb(v,0), d=rgb(v,3), key=l+d;
        if(retain && pairs.has(key))return pairs.get(key);
        const index=values.length;
        if(retain)pairs.set(key,index);
        // The scratch arrays used by the neural layers are zeroed as soon as the caller leaves scoped().
        values.push({lab:retain ? v.slice() : v, original:[record(l),record(d)]});
        return index;
    }

    let previous, strength, proposed;
    function render(light,dark,minimum,level) {
        if(previous && previous.minimum===minimum && previous.light===light && previous.dark===dark && strength===level)
            return previous.result;
        if(strength!==level) {
            // Bound memory across slider movements. Original colors keep their search trees.
            strength=level;
            const extra=new Map();
            const candidate=(v,j,src)=>{
                const hex=wordCandidate(v,j,level,src.hex);
                if(hex===src.hex)return src;
                let entry=colors.get(hex) ?? extra.get(hex);
                if(!entry)extra.set(hex,entry=colorRecord(hex));
                return entry;
            };
            proposed=level ? values.map(({lab,original})=>[
                candidate(lab,0,original[0]),candidate(lab,3,original[1]),
            ]) : null;
            previous=undefined;
        }

        const side=(bg,k,prior)=>{
            if(prior && prior.bg===bg && prior.minimum===minimum)return prior;
            const y=background(bg), base=[], next=[];
            for(let i=0;i<values.length;i++) {
                const raw=values[i].original[k];
                const normal=readableColor(raw,y,minimum,cache);
                base.push(normal);
                if(proposed) {
                    const target=proposed[i][k];
                    next.push(target===raw ? normal : readableColor(target,y,minimum,cache));
                }
            }
            return {base,next,bg,minimum};
        };
        const a=side(light,0,previous?.a), b=side(dark,1,previous?.b);
        const original={light:a.base,dark:b.base};
        const result=proposed ? guardedPair(original,{light:a.next.slice(),dark:b.next.slice()}) : original;
        previous={light,dark,minimum,a,b,result};
        return result;
    }
    return {add,render};
}
