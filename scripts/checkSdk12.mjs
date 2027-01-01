import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { rebuild } from './rebuild.mjs';
import { checkCalibration } from './checkCalibration.mjs';

// Synthetic, language-mixed benchmark with reproducible UTF-16 length and line boundaries.
const lines = ['春天的海，蓝色的天空和云','远处的河流穿过山谷和小镇','孤独的月亮照着寂静的街道','车站的钟声响起，夜色渐深'];
export const lyrics29 = [
    ...Array.from({length:17},(_,i)=>lines[i%lines.length]),
    'The little river runs across the quiet city','The morning light fell across the empty pier',
    ...Array.from({length:5},()=>['海に静かな雨が降る','Soft rain falls beyond the old bridge.']).flat(),
].join('\n');
export const example='\ufeff  温暖的海 与 冰冷的海\r\n\r\nEven the rain whispers, “Take care.” 🌧️\n海に静かな雨が降る  ';
export const samples=[
    example, lyrics29, 'Even the rain whispers, “Take care.”', '春天的海，蓝色的天空和云。', '风把晚霞送到河岸，灯火映在水里。',
    ' \uFEFFOne 🌅 one\r\nONe and oNe\n\nEspaña cafe\u0301 École Straße ß 🤍\t ',
    'السَّمَاء زرقاء 123، البحرُ هادئ\nשלום עולם 42', '雨が静かに降る。바람이 바다를 지나간다',
    '海 海 海\n海 海 海\n星空和烟花', 'ΟΔΥΣΣΕΎΣ ΣΣ Σοφία ＡＢＣ 11 1️⃣ 🌊',
    'Take\ncare. Take care. Take\r\ncare.','🌧️ 雨、风！\r\n山，海……\n灯'.repeat(100),
    Array.from({length:310},(_,j)=>'sample'+j+' 秋天的晚霞').join('\n'),
];
export const importAt=path=>import(pathToFileURL(resolve(path)));
const variants=[{}, {seed:0}, {seed:42,diversity:.8}, {colors:['#367b93']},
    {seed:4294967295,colors:['#888888','#224bdd'],power:1}, {seed:43,diversity:0,calibrated:false}];
const nanoOptions=({chroma,...opts})=>opts;
const empty={schemaVersion:1,spans:[],palette:{light:[],dark:[]}};
export function contrast(hex,bg) {
    const Y=v=>v.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
        .reduce((z,c,i)=>z+c*[.2126,.7152,.0722][i],0);
    const a=Y(hex),b=Y(bg);
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
export function verifyMap(text,tokens,out,ref,opts) {
    const {schemaVersion,spans,palette}=out;
    assert.equal(schemaVersion,1);
    assert.equal(spans.length,ref.length);
    assert.equal(palette.light.length,palette.dark.length);
    let end=0,cursor=0;
    const full=!opts.threshold&&!opts.limit;
    for(const [i,s] of spans.entries()) {
        const entry=ref[i];
        assert(s.start>=end && s.end>s.start && s.end<=text.length);
        end=s.end;
        assert.equal(text.slice(s.start,s.end),entry.word);
        assert(!/[\r\n\u2028\u2029]/.test(entry.word));
        assert.equal(s.start,entry.start);
        assert.equal(s.end,entry.end);
        assert.equal(s.importance,entry.score);
        assert(s.importance>=0&&s.importance<=1);
        if (!full) while (cursor<tokens.length && tokens[cursor].end<=s.start) cursor++;
        assert.equal(tokens[cursor].start,s.start);
        const first=cursor;
        while (tokens[cursor]&&tokens[cursor].end<=s.end) cursor++;
        assert.equal(tokens[cursor-1].end,s.end);
        assert.equal(s.kind,cursor-first>1?'phrase':'word');
        for (const side of ['light','dark']) {
            const color=palette[side][s.paletteIndex];
            assert.match(color,/^#[0-9a-f]{6}$/);
            assert.equal(color,entry[side]);
            const bg=opts[side+'Background'];
            if(bg) assert(contrast(color,bg)>=(opts.minContrast??3.2)-1e-10);
        }
    }
    if (full) assert.equal(cursor,tokens.length);
}
export async function check(dir) {
    const m=await importAt(dir+'/foliaTheme.mjs');
    const old=await importAt('tmp/compat11/foliaTheme.mjs');
    const nano=await importAt('models/Malvi-Nano-6/malvi6.mjs');
    const stats={backend:nano.backend(),texts:samples.length,variants:0,tokens:0,spans:0,phrases:0,calibrated:0,supplemented:0};
    assert.equal(lyrics29.length,554);
    for (const lyrics of samples) {
        const a=m.prepare({lyrics}), b=old.prepare({lyrics});
        const tokens=nano.segment(lyrics), ref=nano.prepare(lyrics);
        assert.deepEqual(m.segmentWords(lyrics),old.segmentWords(lyrics));
        assert.deepEqual(a.rank(),ref.rank());
        const theme=a({chroma:0}).theme;
        const prefs={chroma:0,threshold:0,limit:0,contextual:true,minContrast:3.2,
            lightBackground:theme.light.backgroundColor,darkBackground:theme.dark.backgroundColor};
        const first=a.paintLyrics(prefs);
        stats.spans+=first.spans.length;
        stats.phrases+=first.spans.filter(x=>x.kind==='phrase').length;
        stats.tokens+=tokens.length;
        assert.deepEqual(m.prepare({lyrics,tokens}).paintLyrics(prefs),first);
        assert.deepEqual(m.prepare({lyrics,words:tokens.map(t=>t.word)}).paintLyrics(prefs),first);
        assert.deepEqual(m.generate({lyrics,tokens,chroma:0}),b());
        for (const opts of variants) {
            assert.deepEqual(a({...opts,chroma:0}),b(opts));
            assert.deepEqual(m.generate({lyrics,...opts,chroma:0}),b(opts));
            stats.variants++;
        }
        for (const opts of [prefs,{...prefs,threshold:.15,limit:16},{...prefs,limit:4,contextual:false},
            {...prefs,lightBackground:'#777777',darkBackground:'#717379',minContrast:4.5}]) {
            verifyMap(lyrics,tokens,a.paintLyrics(opts),ref(nanoOptions(opts)).occurrences,opts);
        }
        const standalone=m.prepareLyrics({lyrics});
        assert.deepEqual(standalone.rank(),a.rank());
        const external=b().theme;
        const saved=structuredClone(external);
        for(const chroma of [0,.5,1]) {
            const opts={...prefs,chroma};
            const colors=standalone.paintLyrics(opts);
            assert.deepEqual(colors.spans,first.spans);
            assert.deepEqual(colors,a.paintLyrics(opts));
            for (const side of ['light','dark'])for(const color of colors.palette[side])
                assert(contrast(color,prefs[side+'Background'])>=3.2-1e-10);
            const filled=standalone.fillLyrics(external,{chroma});
            assert.deepEqual(filled,a.fillLyrics(external,{chroma}));
            assert.deepEqual(external,saved);
            stats.supplemented++;
            const t=a({chroma,seed:49,colors:['#3752bb']});
            assert.deepEqual(t,m.generate({lyrics,chroma,seed:49,colors:['#3752bb']}));
            for (const side of ['light','dark']) {
                const row=t.theme[side];
                for (const color of [row.accentColor,...row.wordColors.map(w=>w.color)])
                    assert(contrast(color,row.backgroundColor)>=3.2-1e-10);
            }
            stats.calibrated++;
        }
        const own=structuredClone(first);
        const mutable=a.paintLyrics(prefs);
        mutable.spans[0].start=-99;
        mutable.palette.dark[0]='#ff0088';
        a.rank()[0].score=-1;
        for (let j=0;j<3;j++) m.prepare({lyrics:'风吹过水面，海浪拍打着沙滩'+j}).paintLyrics();
        assert.deepEqual(a.paintLyrics(prefs),own);
        assert.deepEqual(a.rank(),ref.rank());
        assert.deepEqual(a({chroma:0}),b());
    }
    for (const input of [{},{lyrics:' \n🌅 '},{title:'星空'},{instrumental:true,title:'清晨',lyrics:example},
        {lyrics:'纯音乐，请欣赏',title:'小路'}]) {
        const a=m.prepare(input);
        assert.deepEqual(a.rank(),[]);
        assert.deepEqual(a.paintLyrics(),empty);
        for (const opts of variants) assert.deepEqual(a({...opts,chroma:0}),old.prepare(input)(opts));
    }
    const lyrics='温暖的海 与 冰冷的海';
    const a=m.prepare({lyrics});
    const sea=contextual=>{
        const {spans,palette}=a.paintLyrics({contextual});
        return spans.filter(x=>lyrics.slice(x.start,x.end)==='海').map(s=>palette.dark[s.paletteIndex]);
    };
    assert.equal(new Set(sea(true)).size,2);
    assert.equal(new Set(sea(false)).size,1);
    assert.throws(()=>m.prepare({lyrics,words:[],tokens:[]}));
    const digit='\uFEFF  1️⃣ 1\r\nTwo  ';
    const custom=[{word:'1',start:7,end:8},{word:'Two',start:10,end:13}];
    const exact=m.prepare({lyrics:digit,tokens:custom});
    const prefs={threshold:0,limit:0,contextual:true,minContrast:3.2};
    verifyMap(digit,custom,exact.paintLyrics({chroma:0}),nano.analyze(digit,{tokens:custom,...prefs}).occurrences,prefs);
    assert.deepEqual(exact.rank(),nano.prepare(digit,{tokens:custom}).rank());
    assert.throws(()=>m.prepare({lyrics:'a\nb',tokens:[{word:'a\nb',start:0,end:3}]}));
    assert.throws(()=>m.prepare({lyrics:'a𐐀',tokens:[{word:'a\ud801',start:0,end:2}]}));
    for(const tokens of [[],[{word:'海',start:0,end:1}],[{word:'海',start:-2,end:-1}]])
        assert.throws(()=>m.prepare({lyrics,tokens}));
    for (const opts of [{minContrast:0},{threshold:-1},{limit:1.1},{lightBackground:'#xyz'},{contextual:0},{unknown:1}])
        assert.throws(()=>a.paintLyrics(opts));
    checkCalibration(m,contrast);
    return stats;
}

// A clean module graph is required because the kernels choose their backend at first import.
export async function bothBackends(dir) {
    await rebuild('tmp/compat11',true);
    const simd=await check(dir);
    const js=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',
        "globalThis.WebAssembly=undefined;const {check}=await import('./scripts/checkSdk12.mjs');console.log(JSON.stringify(await check(process.argv[1])))",dir],
        {encoding:'utf8',windowsHide:true}));
    assert.equal(js.backend,'js');
    assert.deepEqual({...simd,backend:'js'},js);
    return {simd,js};
}
