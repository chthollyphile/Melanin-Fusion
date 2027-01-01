import { hexToOklch, oklchToHex, getOklabDistance } from 'folia/src/utils/themeColorMath';

// A background changes only the decisions in Nano's lightness search. Memoize visited probes per song.
const linear = Float64Array.from({length:256}, (_,i) => {
    const x=i/255;
    return x<=.03928 ? x/12.92 : ((x+.055)/1.055)**2.4;
});
function luminance(color) {
    const n=parseInt(color.slice(1),16);
    return .2126*linear[n>>16]+.7152*linear[(n>>8)&255]+.0722*linear[n&255];
}
const ratio=(a,b)=>a>b?(a+.05)/(b+.05):(b+.05)/(a+.05);
export function colorRecord(hex) {
    return {hex,y:luminance(hex),lch:null,black:null,white:null};
}

// Use the exact 11 decisions and tie break of readable() on the raw path, including mid-tone backgrounds.
function solve(record,bg,min,pole,cache) {
    let yes=pole, no=record.lch.L;
    let valid=pole?'#ffffff':'#000000';
    let parent=record, key=pole?'white':'black';
    for(let i=0;i<11;i++) {
        const L=(yes+no)*.5;
        let node=parent[key];
        if(!node) {
            const hex=oklchToHex({L,C:record.lch.C,h:record.lch.h});
            node={hex,y:luminance(hex),ok:null,fail:null};
            if(cache && cache.left>0) {
                cache.left--;
                parent[key]=node;
            }
        }
        if (ratio(node.y,bg)>=min) {
            yes=L;
            valid=node.hex;
            key='ok';
        } else {
            no=L;
            key='fail';
        }
        parent=node;
    }
    return valid.toLowerCase();
}

export function background(hex) {
    return hex===undefined?undefined:luminance(hex);
}

export function readableColor(record,bg,min,cache) {
    if(bg===undefined || ratio(record.y,bg)>=min)return record.hex;
    record.lch ??= hexToOklch(record.hex);
    const black=ratio(0,bg)>=min ? solve(record,bg,min,0,cache) : null;
    if(ratio(1,bg)<min) return black;
    const white=solve(record,bg,min,1,cache);
    return black && getOklabDistance(record.hex,black)<=getOklabDistance(record.hex,white) ? black : white;
}
