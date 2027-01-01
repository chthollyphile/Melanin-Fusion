import { fitOklchToSrgb, oklabToOklch } from 'folia/src/utils/oklab';
import { hexToOklch, oklchToHex } from 'folia/src/utils/themeColorMath';
import { legible } from '../../src/palette.mjs';

// Adjust the model's floating-point output once. A zero setting reproduces the unmodified SDK colors.
export const defaultChroma = .5;
export function chromaLevel(value=defaultChroma) {
    if (!Number.isFinite(value) || value<0 || value>1) throw RangeError('chroma must be between 0 and 1');
    return value;
}

// Each pass is monotone on the active interval. A second partial pass gives the top of the slider more range.
function lift(c,strength,upper,amount) {
    const t=(c-.045)/(upper-.045);
    if (t<=0 || t>=1 || !strength) return c;
    const next=c+Math.min(1,2*strength)*amount*4*t*(1-t);
    return strength<=.5 ? next : lift(next,strength-.5,upper,amount);
}

export function wordCandidate(v,j,level,original) {
    const L=v[j]/100, a=v[j+1]/100, b=v[j+2]/100;
    const C=Math.hypot(a,b), target=lift(C,level,.155,.018);
    if(target===C) return original;
    return oklchToHex({L,C:target,h:Math.atan2(b,a)*180/Math.PI}).toLowerCase();
}

function accentCandidate(v,bg,level,original) {
    const q=oklabToOklch({L:v[0]/100,a:v[1]/100,b:v[2]/100});
    const C=lift(q.C,level,.18,.029);
    let desired={...q,C};
    // A small change of lightness can recover chroma lost near the white end of the sRGB gamut.
    if (q.L>=.84 && q.L<=1 && q.C>.045) {
        const start=fitOklchToSrgb(desired);
        let loss=q.C-start.C;
        if (start.C>=.045 && start.C<.18 && loss>=.008) {
            for(let k=1;k<=5;k++) {
                const L=q.L-.004*k*Math.min(1,2*level);
                const p=fitOklchToSrgb({...q,L}), distance=Math.hypot(L-q.L,p.C-q.C);
                if(p.C>start.C+.002 && p.C-start.C<=.040 && distance<loss) {
                    desired=p;
                    loss=distance;
                }
            }
        }
    }
    if(desired.C===q.C && desired.L===q.L)return original;
    return legible(oklchToHex(desired),bg,3);
}

function safe(x,y,accent) {
    return x.C>.04 && x.C<(accent ? .18 : .155) && y.C>=x.C+.001
        && Math.abs((x.h-y.h+540)%360-180)<=1.5
        && Math.abs(y.L-x.L)<=(accent ? .023 : .008);
}

// Check final quantized colors. A stronger word must not fall behind a formerly less vivid neighbor.
function guard(before,after,accent,cache) {
    const decode=hex=>{
        let q=cache.get(hex);
        if(!q) cache.set(hex,q=hexToOklch(hex));
        return q;
    };
    const original=before.map(decode);
    const candidate=original.slice();
    const sorted=original.map(q=>q.C).sort((a,b)=>a-b);
    for(let i=0;i<before.length;i++) {
        if (before[i]===after[i]) continue;
        const x=original[i],y=decode(after[i]);
        let low=0,high=sorted.length;
        while(low<high) {
            const mid=(low+high)>>>1;
            if(sorted[mid]-x.C<=.01)low=mid+1;
            else high=mid;
        }
        if (safe(x,y,accent) && (low===sorted.length || y.C<=sorted[low])) candidate[i]=y;
        else after[i]=before[i];
    }
    return {original,candidate};
}

export function guardedPair(before,proposal,accent=false,cache=new Map()) {
    const light=guard(before.light,proposal.light,accent,cache);
    const dark=guard(before.dark,proposal.dark,accent,cache);
    for (let i=0;i<before.light.length;i++) {
        const a=light.original[i], b=dark.original[i], u=light.candidate[i], v=dark.candidate[i];
        if ((Math.abs(a.L-b.L)>.005 && (a.L-b.L)*(u.L-v.L)<0) ||
            (Math.abs(a.C-b.C)>.005 && (a.C-b.C)*(u.C-v.C)<0)) {
            proposal.light[i]=before.light[i];
            proposal.dark[i]=before.dark[i];
        }
    }
    return proposal;
}

export function calibrateAccent(theme,palette,level) {
    const a=theme.light,b=theme.dark;
    const before={light:[a.accentColor],dark:[b.accentColor]};
    const chosen=guardedPair(before,{
        light:[accentCandidate(palette[3],a.backgroundColor,level,a.accentColor)],
        dark:[accentCandidate(palette[7],b.backgroundColor,level,b.accentColor)],
    },true);
    a.accentColor=chosen.light[0];
    b.accentColor=chosen.dark[0];
}
