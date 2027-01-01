// Fill a local lyric map for an existing theme. Existing colors never pass through the model or contrast solver.
const color=/^#[0-9a-f]{6}$/i;
const lineBreak=/[\r\n\u2028\u2029]/u;
const normalize=s=>s.normalize('NFC').toLowerCase().replace(/\s+/gu,' ');
// A CJK subphrase can override part of a model word. Latin letters and combining marks stay together.
const atom=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]\p{M}*|(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}])[\p{L}\p{M}\p{N}_])+(?:['’][\p{L}\p{M}\p{N}_]+)*|[^\s]/gu;
function units(text) {
    let last=0;
    return Array.from(text.matchAll(atom),m=>{
        const start=m.index, gap=text.slice(last,start);
        const join=lineBreak.test(gap)?'\n':gap?' ':'';
        last=start+m[0].length;
        return {start,end:last,join,key:normalize(m[0])};
    });
}

function overrides(side,atoms,size) {
    const root=new Map(), candidates=[];
    for(const entry of side.wordColors??[]) {
        if(!entry || typeof entry.word!=='string' || !color.test(entry.color))throw TypeError('Invalid keyword');
        const word=entry.word.trim();
        if(!word || lineBreak.test(word) || !/[\p{L}\p{N}]/u.test(word))continue;
        let node=root;
        for (const a of units(word)) {
            const id=a.join+a.key;
            if(!node.has(id))node.set(id,new Map());
            node=node.get(id);
        }
        const manual=entry.manual===true;
        if(!node.has(null) || (manual && !node.get(null).manual))node.set(null,{manual,color:entry.color});
    }
    const layer=new Array(size);
    if(!root.size)return layer;
    for(let i=0;i<atoms.length;i++) {
        let node=root;
        for(let j=i;j<atoms.length;j++) {
            const a=atoms[j];
            node=node.get((i===j?'':a.join)+a.key);
            if(!node)break;
            const entry=node.get(null);
            if(entry)candidates.push({start:atoms[i].start,end:a.end,entry});
        }
    }
    // Longest phrase wins within each layer. Manual colors then replace just their own offsets.
    candidates.sort((a,b)=>(b.end-b.start)-(a.end-a.start)||a.start-b.start);
    for(const manual of [false,true]) {
        const taken=new Uint8Array(size);
        for(const {start,end,entry} of candidates) {
            if(entry.manual!==manual)continue;
            let k=start;
            while(k<end && !taken[k]) k++;
            if(k!==end)continue;
            taken.fill(1,start,end);
            layer.fill(entry,start,end);
        }
    }
    return layer;
}

function selected(text,spans,light,dark,highlight) {
    const ranks=new Map(), entries=[];
    for (const s of spans) {
        let i=s.start;
        while(i<s.end && light[i] && dark[i])i++;
        if(i===s.end) { entries.push(null);continue; }
        const key=normalize(text.slice(s.start,s.end));
        let item=ranks.get(key);
        if(!item)ranks.set(key,item={score:s.importance,active:false});
        item.score=Math.max(item.score,s.importance);
        entries.push(item);
    }
    const ordered=Array.from(ranks.values()).sort((a,b)=>b.score-a.score);
    for(let i=0;i<Math.ceil(highlight*ordered.length);i++)ordered[i].active=true;
    return entries;
}

const source=(entry,model)=>entry ? (entry.manual?'manual':'theme') : model ? 'melanin':'primary';
// Only word lists affect the expensive matching step. Compare their values so edits to a reused theme are visible.
export function attachFiller(text,reader) {
    let atoms, previous;
    return {...reader,fillLyrics(theme,options={}) {
        const lists=[theme?.light,theme?.dark];
        for (const side of lists) {
            if(!side || !color.test(side.backgroundColor) || !color.test(side.primaryColor)
                || !Array.isArray(side.wordColors??[]))throw TypeError('Invalid theme colors');
        }
        const signature=JSON.stringify(lists.map(s=>(s.wordColors??[]).map(w=>[w?.word,w?.color,w?.manual===true])));
        if(previous?.signature!==signature) {
            atoms??=units(text);
            previous={signature,light:overrides(theme.light,atoms,text.length),dark:overrides(theme.dark,atoms,text.length)};
        }
        return fill(text,theme,options,reader.paintLyrics,previous);
    }};
}

function fill(text,theme,options,paint,{light,dark}) {
    if(!options || typeof options!=='object' || Array.isArray(options))throw TypeError('Invalid fill options');
    const {highlight=1,...rest}=options;
    if (Object.keys(rest).some(k=>!['contextual','minContrast','chroma'].includes(k)))throw TypeError('Invalid fill option');
    if(!Number.isFinite(highlight)||highlight<0||highlight>1)throw RangeError('highlight must be between 0 and 1');
    const input=paint({...rest,threshold:0,limit:0,lightBackground:theme.light.backgroundColor,darkBackground:theme.dark.backgroundColor});
    const enabled=selected(text,input.spans,light,dark,highlight);
    const spans=[],palette={light:[],dark:[]},index=new Map();
    for(const [i,s] of input.spans.entries()) {
        const model=!!enabled[i]?.active;
        for(let start=s.start;start<s.end;) {
            const l=light[start],d=dark[start];
            let end=start+1;
            while(end<s.end && light[end]===l && dark[end]===d)end++;
            if(l||d||model) {
                const a=l?.color??(model?input.palette.light[s.paletteIndex]:theme.light.primaryColor);
                const b=d?.color??(model?input.palette.dark[s.paletteIndex]:theme.dark.primaryColor);
                const key=a+b;
                if(!index.has(key)) {
                    index.set(key,palette.light.length);
                    palette.light.push(a);
                    palette.dark.push(b);
                }
                spans.push({...s,start,end,paletteIndex:index.get(key),lightSource:source(l,model),darkSource:source(d,model)});
            }
            start=end;
        }
    }
    return {schemaVersion:1,spans,palette};
}
