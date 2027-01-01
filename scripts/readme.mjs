import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';

// Render the project artwork and the archived Nano predictions without remote dependencies.
const out = 'assets/readme';
mkdirSync(out, {recursive: true});
const font = 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Arial, sans-serif';
const mono = 'SFMono-Regular, Consolas, Liberation Mono, monospace';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
function svg(file, w, h, title, content) {
    writeFileSync(out + '/' + file + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}" font-family="${font}">
<title>${title}</title>
${content}
</svg>\n`);
}
const spectrum = ['#70f7d1','#48c6ef','#8382fb','#e590e8','#fc836e','#ffd472','#70f7d1'];
function tone(t) {
    const p = ((t % 1 + 1) % 1) * (spectrum.length - 1);
    const i = Math.floor(p), f = p-i;
    const bytes = s => s.slice(1).match(/../g).map(x=>parseInt(x,16));
    const end = bytes(spectrum[i+1]);
    return '#' + bytes(spectrum[i]).map((x,k) => Math.round(x*(1-f)+end[k]*f).toString(16).padStart(2,'0')).join('');
}
const lines = [];
for (let i = 0; i < 192; i++) {
    const t = i/192, u = Math.PI*2*t;
    const r = 137 + 20*Math.sin(3*u+1);
    const w = 105 + 20*Math.sin(2*u);
    const h = 47 + 16*Math.cos(3*u);
    const a = 37 + 24*Math.sin(3*u+0.6);
    lines.push(`<ellipse transform="rotate(${(360*t).toFixed(3)}) translate(${r.toFixed(2)} 0) rotate(${a.toFixed(2)})" rx="${w.toFixed(2)}" ry="${h.toFixed(2)}" stroke="${tone(t+0.66)}"/>`);
}
svg('melanin-fusion',1200,350,'Melanin-Fusion · Coloring Language in Under Four Megabytes',`<defs>
<linearGradient id="ink" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0c272c"/><stop offset=".5" stop-color="#09191e"/><stop offset="1" stop-color="#101327"/></linearGradient>
<radialGradient id="mist"><stop stop-color="#429d96" stop-opacity=".19"/><stop offset="1" stop-color="#419d96" stop-opacity="0"/></radialGradient>
<clipPath id="trim"><rect width="1200" height="350" rx="22"/></clipPath>
</defs>
<g clip-path="url(#trim)">
<rect width="1200" height="350" fill="url(#ink)"/>
<ellipse cx="905" cy="124" rx="485" ry="410" fill="url(#mist)"/>
<g fill="none" stroke-width="1.55" stroke-opacity=".84" transform="translate(934 174) rotate(-22) scale(1.16 .95)">
${lines.join('\n')}
</g>
<g transform="translate(64 58)"><path d="M0 0h29a14.5 14.5 0 0 1-14.5 14.5Z" fill="#8de2c9"/><path d="M0 5v24A12 12 0 0 0 12 17Z" fill="#d5f7ed"/><circle cx="21.5" cy="21.5" r="7" fill="#ff9976"/></g>
<text x="108" y="79" fill="#b5d4cd" font-family="${mono}" font-size="16" letter-spacing="3">FOLIA  /  ON-DEVICE AI</text>
<text x="59" y="185" fill="#f6fcf9" font-size="86" font-weight="700" letter-spacing="-4" textLength="568" lengthAdjust="spacingAndGlyphs">Melanin-Fusion</text>
<text x="64" y="235" font-size="27" letter-spacing=".15" fill="#c5dcd8">Coloring Language in Under Four Megabytes</text>
<g transform="translate(65 282)">${['#6ae7cc','#6eb8ff','#bc9afb','#fa999e','#fbc578'].map((c,i)=>`<rect x="${i*27}" width="23" height="5" rx="2.5" fill="${c}"/>`).join('')}</g>
</g>`);
const example = json('research/results/comparisons/apples.json').cases.find(x=>x.text==='绿色苹果和红色苹果');
for (const zh of [false,true]) {
    const panel = (x, on, y=0) => {
        const [first, second] = example[on?'local':'stable'].map(m=>m.light.toUpperCase());
        const label = zh ? (on?'开启语境着色':'关闭语境着色') : (on?'CONTEXT ON':'CONTEXT OFF');
        const chip = (u,c) => `<g transform="translate(${u} 145)"><rect x="-12" y="-12" width="24" height="24" rx="6" fill="${c}"/><text x="23" y="7" fill="#273a40" font-size="22" font-family="${mono}">${c}</text></g>`;
        return `<g transform="translate(${x} ${y})">
<rect width="590" height="196" rx="18" fill="${on?'#edf6f1':'#f3f5f6'}"/>
<g fill="${on?'#196651':'#586971'}" font-size="18" font-weight="600" letter-spacing="1.6"><text x="36" y="42">${label}</text>
<rect x="507" y="23" rx="12" width="48" height="25" fill="${on?'#1a7964':'#92a2a8'}"/><circle cx="${on?542:520}" cy="35.5" r="9" fill="#fff"/></g>
<text x="295" y="106" text-anchor="middle" font-family="Noto Sans CJK SC, Microsoft YaHei, PingFang SC, sans-serif" font-size="45" font-weight="600" fill="#253a40">绿色<tspan fill="${first}">苹果</tspan>和红色<tspan fill="${second}">苹果</tspan></text>
${chip(138,first)}${chip(346,second)}</g>`;
    };
    svg('context'+(zh?'-zh':''),1200,196,'绿色苹果和红色苹果 · Malvi-Nano-6',panel(0,false)+panel(610,true));
    svg('context'+(zh?'-zh':'')+'-narrow',590,408,'绿色苹果和红色苹果 · Malvi-Nano-6',panel(0,false)+panel(0,true,212));
}
