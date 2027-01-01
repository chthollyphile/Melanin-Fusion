import assert from 'node:assert/strict';

// Calibration and hybrid coloring are tested against real outputs, independently of model label data.
function existing() {
    const side=(dark,colors)=>({
        provider:'External', name:dark?'Night':'Day',
        backgroundColor:dark?'#15212a':'#fbf7f0',primaryColor:dark?'#e4edf1':'#202830',
        accentColor:dark?'#ddb184':'#724330',
        wordColors:colors.map(([word,color,manual])=>({word,color,manual})),
    });
    return {
        light:side(false,[['take care','#123abc'],['care','#C60000',true],['月亮','#765432'],['海','#123456',true],['café','#335577']]),
        dark:side(true,[['take care','#86ccee'],['care','#ff6655',true],['月亮','#ffD080'],['大海','#eeeedd'],['海','#6699ee',true]]),
    };
}
function at(map,i,s) {
    const span=map.spans.find(t=>t.start<=i&&t.end>i);
    return span && [map.palette[s][span.paletteIndex],span[s+'Source']];
}
export function checkCalibration(sdk,contrast) {
    const lyrics='\ufeff  Take care, caretaker. Cafe\u0301.\r\n月亮与大海，温暖的海与冰冷的海。\nTake\ncare. Moon moon.';
    const theme=existing(),copy=structuredClone(theme),p=sdk.prepareLyrics({lyrics});
    const joint=sdk.prepare({lyrics});
    assert.deepEqual(joint.rank(),p.rank());
    const prefs={lightBackground:theme.light.backgroundColor,darkBackground:theme.dark.backgroundColor};
    const raw=joint({chroma:0}),normal=joint();
    assert.deepEqual(joint({chroma:.5}),normal);
    assert.deepEqual(sdk.generate({lyrics,chroma:.5}),normal);
    assert.deepEqual(p.paintLyrics(prefs),joint.paintLyrics({...prefs,chroma:.5}));
    const themeOnly=p.fillLyrics(theme,{highlight:0});
    assert.deepEqual(at(themeOnly,lyrics.indexOf('Take'),'light'),['#123abc','theme']);
    assert.deepEqual(at(themeOnly,lyrics.indexOf('care'),'light'),['#C60000','manual']);
    assert.equal(at(themeOnly,lyrics.indexOf('caretaker'),'dark'),undefined);
    assert.deepEqual(at(themeOnly,lyrics.indexOf('Cafe'),'light'),['#335577','theme']);
    assert.deepEqual(at(themeOnly,lyrics.indexOf('Cafe'),'dark'),[theme.dark.primaryColor,'primary']);
    assert.equal(at(themeOnly,lyrics.lastIndexOf('Take'),'dark'),undefined);
    assert.deepEqual(at(themeOnly,lyrics.indexOf('大海'),'dark'),['#eeeedd','theme']);
    assert.deepEqual(at(themeOnly,lyrics.indexOf('大海')+1,'dark'),['#6699ee','manual']);
    assert.deepEqual(at(themeOnly,lyrics.indexOf('月亮'),'dark'),['#ffD080','theme']);
    let covered=new Set();
    for (const highlight of [0,.1,.25,.5,1]) {
        const map=p.fillLyrics(theme,{highlight});
        const next=new Set();
        let cursor=0;
        for(const span of map.spans) {
            assert(span.start>=cursor && span.end>span.start);
            assert(!/[\r\n]/.test(lyrics.slice(span.start,span.end)));
            cursor=span.end;
            for(const s of ['light','dark']) if(span[s+'Source']==='melanin') {
                assert(contrast(map.palette[s][span.paletteIndex],theme[s].backgroundColor)>=3.2);
                for(let i=span.start;i<span.end;i++) next.add(s+i);
            }
        }
        for(const value of covered)assert(next.has(value));
        covered=next;
        if(!highlight)assert.equal(next.size,0);
        if(highlight===1) {
            for(const span of p.paintLyrics(prefs).spans)for(let i=span.start;i<span.end;i++)
                assert(at(map,i,'light') && at(map,i,'dark'));
        }
    }
    const full=p.fillLyrics(theme);
    assert.deepEqual(joint.fillLyrics(theme),full);
    assert.equal(at(full,lyrics.indexOf('caretaker'),'light')[1],'melanin');
    for(const chroma of [0,.25,.5,.75,1]) {
        const m=p.fillLyrics(theme,{chroma});
        assert.deepEqual(at(m,lyrics.indexOf('care'),'dark'),['#ff6655','manual']);
        assert.deepEqual(at(m,lyrics.indexOf('月亮'),'light'),['#765432','theme']);
        assert.deepEqual(m.spans.map(v=>[v.start,v.end]),full.spans.map(v=>[v.start,v.end]));
    }
    assert.deepEqual(theme,copy);
    theme.light.wordColors[0].color='#101234';
    assert.deepEqual(at(p.fillLyrics(theme),lyrics.indexOf('Take'),'light'),['#101234','theme']);
    full.palette.light[0]='broken';
    assert.deepEqual(p.fillLyrics(copy),joint.fillLyrics(copy));
    assert.deepEqual(joint({chroma:0}),raw);
    assert.deepEqual(sdk.prepareLyrics({lyrics,instrumental:true}).fillLyrics(theme).spans,[]);
    for(const chroma of [-1,1.1,NaN,Infinity,'0',null]) {
        assert.throws(()=>joint({chroma}));
        assert.throws(()=>p.paintLyrics({chroma}));
        assert.throws(()=>p.fillLyrics(theme,{chroma}));
        assert.throws(()=>p.fillLyrics(theme,{highlight:chroma}));
    }
    const source='乐队刚敲响第一声鼓，台下的人就兴奋地跳起来。欢呼声和掌声从草地一直延伸到路边。';
    const paint=sdk.prepare({lyrics:source});
    const day=paint({chroma:0}).theme, vivid=paint().theme;
    assert.notEqual(day.dark.accentColor,vivid.dark.accentColor);
    for(const s of ['light','dark']){
        for(const k of ['backgroundColor','primaryColor','secondaryColor','name'])assert.equal(day[s][k],vivid[s][k]);
        assert(contrast(vivid[s].accentColor,day[s].backgroundColor)>=3.2);
    }
    assert.notDeepEqual(paint.paintLyrics().palette,paint.paintLyrics({chroma:0}).palette);
}
