import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
// Restore published model blocks in the readable runtime and regenerate the ESM bundle.
const read=p=>fs.readFileSync(p,'utf8');
const folia=resolve('source/folia'),base='source/system/experiments/Melanin-Fusion-5';
const old='models/Melanin-Fusion-5';
export async function rebuild(out,legacy=false){
    fs.mkdirSync(out,{recursive:true});
    const weights=gunzipSync(fs.readFileSync(old+'/weights.bin'));
    const lengths=JSON.parse(read(old+'/weights.mjs').match(/const lengths = (.*);/)[1]);
    const size=lengths[0];
    const common=weights.subarray(0,size).toString('base64');
    if(fs.existsSync('models/Malvi-Nano-6/malvi6.mjs'))assert(read('models/Malvi-Nano-6/malvi6.mjs').includes(common));
    const colors=await build({metafile:true,stdin:{resolveDir:folia,contents:"export { oklabToOklch } from './src/utils/oklab';\nexport { getContrastRatio, getOklabDistance, hexToOklch, oklchToHex } from './src/utils/themeColorMath';"},bundle:true,format:'iife',globalName:'FoliaColor',write:false,platform:'browser',target:'es2022',minify:true,legalComments:'none'});
    const math=colors.outputFiles[0].text.trim();
    // Even unused functions affect esbuild's symbol frequencies. Restore the frozen cue routine before minification.
    const rawNano=read(base+'/runs/nano.mjs');
    const nano=(legacy?rawNano.replace(/function localPaint\([\s\S]*?\n}\n/,()=>read('source/system/compat11/localPaint.mjs')):rawNano)
        .replace('__MALVI_PAYLOAD__',common);
    assert(nano.includes(math),'Color helper mismatch');
    const b=await build({metafile:true,
        stdin:{resolveDir:resolve(base),contents:"export {generate, prepare, "+(legacy?"":"prepareLyrics, ")+"segmentWords, extractThemeColorsFromPixels, defaultPower} from './sdk.mjs';"},
        bundle:true,platform:'browser',target:'es2022',format:'esm',write:false,charset:'utf8',minify:true,
        alias:{folia,'@':folia+'/src'},legalComments:'inline',
        define:{'import.meta.env':'{"DEV":false,"PROD":true}',PAIR_DOT:JSON.stringify(fs.readFileSync('source/kernels/pairs.wasm').toString('base64'))},
        plugins:[{name:'weights',setup(b){b.onLoad({filter:/nano[.]mjs$/},()=>({contents:nano}));
            // Pin 1.1's entry points without duplicating the shared encoders or weight payloads.
            if(legacy)b.onLoad({filter:/[\\/](sdk|generate|shared|guide)[.]mjs$/},({path})=>({
                contents:read('source/system/compat11/'+path.split(/[\\/]/).at(-1))
            }));}}]
    });
    const parts=build=>Object.keys(Object.values(build.metafile.outputs)[0].inputs).filter(k=>k.startsWith('source/folia/src/')).sort();
    const all=Object.keys(b.metafile.inputs).filter(k=>k.startsWith('source/folia/src/')).sort();
    if(!legacy&&out==='tmp/rebuilt')fs.writeFileSync(out+'/components.json',JSON.stringify({malvi:parts(colors),fusion:parts(b),sources:all},null,2));
    // Module order can change across SDKs. Keep the original on-disk tensor indices.
    let offset=0;
    const blocks=lengths.map(n=>{
        const start=offset;
        offset+=n;
        return weights.subarray(start,offset).toString('base64');
    });
    assert.equal(offset,weights.length);
    const used=new Set();
    const main=b.outputFiles[0].text.replace(/"[A-Za-z0-9+/=]{1024,}"/g,s=>{
        const i=blocks.indexOf(JSON.parse(s));
        assert(i>=0,'Unrecognized parameter block');
        used.add(i);
        return 'payloads['+i+']';
    });
    assert.equal(used.size,blocks.length,'Missing model data');
    fs.writeFileSync(out+'/foliaTheme.mjs',"import payloads from './weights.mjs';\n"+main);
    for(const f of ['weights.mjs','weights.bin',...(legacy?[]:['foliaTheme.d.mts','cli.mjs'])])fs.copyFileSync(old+'/'+f,out+'/'+f);
    const code=fs.readFileSync(out+'/foliaTheme.mjs');
    if(legacy){
        // Pin the actual v1.1 release so compatibility tests cannot compare the new SDK to itself.
        assert.equal(createHash('sha256').update(code).digest('hex'),'9eadd2244bbe81ab6ff28d92dc086b974a9158eed62abd3f26ff4186183196ea');
    } else {
        assert(code.equals(fs.readFileSync(old+'/foliaTheme.mjs')),'Rebuilt JS differs from SDK 1.2');
        assert(read(old+'/foliaTheme.d.mts').endsWith(read(base+'/lyrics.d.mts')));
    }
    return out;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
    await rebuild('tmp/rebuilt');
    console.log('SDK 1.2.0 parameters, Folia math and released JS bytes agree.');
}
