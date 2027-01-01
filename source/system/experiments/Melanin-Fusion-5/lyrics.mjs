import { checked, wordsOf, firstPass, jointFrame, enrichFrame, pick, weights, paint, tint, localPaint, isLocalCue, scoped } from './runs/nano.mjs';
import { chromaLevel } from './chroma.mjs';
import { wordPalette } from './wordPalette.mjs';

// Keep the complete occurrence path separate from the bounded theme shortlist.
const keys = ['threshold','limit','contextual','lightBackground','darkBackground','minContrast','chroma'];
const lineBreak = /[\r\n\u2028\u2029]/u;
const splitSurrogate = (s,i) => i > 0 && i < s.length && /[\ud800-\udbff]/.test(s[i-1]) && /[\udc00-\udfff]/.test(s[i]);

// A skipped keycap can contain exactly the same digit as the following valid token.
export function alignedTokens(source, tokens, shift) {
    return wordsOf(source,tokens).map(({word,start,end}) => {
        if (lineBreak.test(word) || !/[\p{L}\p{N}]/u.test(word) || splitSurrogate(source,start) || splitSurrogate(source,end))
            throw RangeError('Invalid token boundary');
        return {word,start:start-shift,end:end-shift};
    }).map((token,i,all)=>{
        const prev = i ? all[i-1].end : 0;
        const gap = token.start===prev ? '+' : token.start===prev+1 && source[shift+prev]===' ' ? ' ' : '|';
        return {...token,gap};
    });
}

function options(input) {
    const o = checked(input, keys);
    return {
        ...o, chroma:chromaLevel(input.chroma), threshold: input.threshold ?? 0, limit: input.limit ?? 0,
        contextual: input.contextual ?? true, minContrast: input.minContrast ?? 3.2,
    };
}
export const emptyLyrics = {
    rank: () => [],
    paintLyrics(input={}) {
        options(input);
        return {schemaVersion:1, spans:[], palette:{light:[],dark:[]}};
    },
};

// Arena storage is scrubbed on return from Fusion. Retain each lexical vector once, never its arena.
function snapshot(frame) {
    const slab = new Float64Array(frame.rows.length * 64);
    const vectors = new Map();
    const rows = frame.rows.map(({word,key,places,score,x},i) => {
        const copy = slab.subarray(i*64,i*64+64);
        copy.set(x);
        vectors.set(x,copy);
        return {word,key,places,score,x:copy};
    });
    return {
        rows, tokens:frame.tokens, sum:frame.sum.slice(),
        raw:frame.raw.map(x=>vectors.get(x)), keys:frame.tokens.map(t=>t.word.toLowerCase()),
    };
}

// The cue head sees the center and four original neighbors per side. Repeated choruses
// with exactly the same window share one prediction, while different modifiers still get their own.
function contextualColors(frame,requests) {
    const dictionary=new Map(), batch=[], seen=new Map();
    const ids=frame.keys.map(key=>{
        let id=dictionary.get(key);
        if(id===undefined) {
            id=(dictionary.size+1)*(isLocalCue(key)?1:-1);
            dictionary.set(key,id);
        }
        return id;
    });
    for (const r of requests) {
        let cue=false;
        for(let d=1;d<=4;d++) {
            if(ids[r.start-d]>0 || ids[r.end+d]>0) {cue=true;break;}
        }
        if(!cue)continue;
        if(r.repeated) {
            let key=String(r.k);
            for(let d=1;d<=4;d++)key+=','+(ids[r.start-d]??0)+','+(ids[r.end+d]??0);
            const prior=seen.get(key);
            if(prior!==undefined) {r.local=prior;continue;}
            seen.set(key,batch.length);
        }
        r.local=batch.length;
        batch.push(r);
    }
    return batch.length ? localPaint(frame.raw,batch,weights(),frame.keys) : [];
}

// Every token has its own first-pass candidate. pick resolves overlaps, then localPaint sees
// the original neighbors, even when a threshold admits only a few distant occurrences.
function analyze(frame,shift,o) {
    const chosen = pick(frame,o), w = weights();
    const colors = tint(paint(chosen.map(c=>c.row.x),frame.sum,frame.raw.length,true,w),
        chosen.map(c=>c.row.key),w);
    const requests = [];
    for (const [k,{row,spans}] of chosen.entries()) {
        for (const [start,end] of spans)
            requests.push({start,end,key:row.key,x:row.x,score:row.score,prior:colors[k],k,repeated:spans.length>1,local:-1});
    }
    requests.sort((a,b)=>a.start-b.start);
    const local = o.contextual ? contextualColors(frame,requests) : [];
    const table=wordPalette(), known=new Map();
    const spans = requests.map(({start:a,end:b,prior,score,local:i})=>{
        const value = i<0 ? prior : local[i];
        let index=known.get(value);
        if(index===undefined)known.set(value,index=table.add(value));
        return {start:frame.tokens[a].start+shift,end:frame.tokens[b].end+shift,paletteIndex:index,
            importance:score,kind:a===b?'word':'phrase'};
    });
    return {table,spans};
}

// Existing themes only need the embedded Nano pass, without the song encoder, title bank or theme heads.
export function analyzeLyrics(text,words,shift,aligned) {
    return scoped(()=>{
        const frame=aligned ? firstPass(aligned,true) : jointFrame(text,words);
        return retainLyrics(enrichFrame(frame),shift);
    });
}

export function retainLyrics(source,shift) {
    const frame = snapshot(source);
    const multiline = frame.tokens.some(t=>lineBreak.test(t.word));
    let memo;
    return {
        rank: () => frame.rows.map(({word,score})=>({word,score})),
        paintLyrics(input={}) {
            if (multiline) throw RangeError('Split multiline words before requesting lyric spans');
            const o = options(input);
            const key = [o.threshold,o.limit,o.contextual].join('/');
            if (memo?.key!==key) {
                const next = scoped(()=>analyze(frame,shift,o));
                memo = {key,...next};
            }
            const colors=memo.table.render(o.lightBackground,o.darkBackground,o.minContrast,o.chroma);
            return {
                schemaVersion:1, spans:memo.spans.map(s=>({...s})),
                palette:{light:colors.light.slice(),dark:colors.dark.slice()},
            };
        },
    };
}
