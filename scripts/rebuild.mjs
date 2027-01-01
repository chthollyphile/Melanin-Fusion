import fs from 'node:fs';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
// Restore published model blocks in the readable runtime and regenerate the ESM bundle.
const read=p=>fs.readFileSync(p,'utf8');
const folia=resolve('source/folia'),base='source/system/experiments/Melanin-Fusion-5';
const old='models/Melanin-Fusion-5',out='tmp/rebuilt';
fs.mkdirSync(out,{recursive:true});
const weights=gunzipSync(fs.readFileSync(old+'/weights.bin'));
const size=JSON.parse(read(old+'/weights.mjs').match(/const lengths = (.*);/)[1])[0];
const common=weights.subarray(0,size).toString('base64');
if(fs.existsSync('models/Malvi-Nano-6/malvi6.mjs'))assert(read('models/Malvi-Nano-6/malvi6.mjs').includes(common));
const colors=await build({metafile:true,stdin:{resolveDir:folia,contents:"export { oklabToOklch } from './src/utils/oklab';\nexport { getContrastRatio, getOklabDistance, hexToOklch, oklchToHex } from './src/utils/themeColorMath';"},bundle:true,format:'iife',globalName:'FoliaColor',write:false,platform:'browser',target:'es2022',minify:true,legalComments:'none'});
const math=colors.outputFiles[0].text.trim();
// Even unused functions affect esbuild's symbol frequencies. Restore the frozen cue routine before minification.
const nano=read(base+'/runs/nano.mjs')
    .replace(/function localPaint\([\s\S]*?\n}\n/,()=>read('source/system/compat11/localPaint.mjs'))
    .replace('__MALVI_PAYLOAD__',common);
assert(nano.includes(math),'Color helper mismatch');
const b=await build({metafile:true,
    stdin:{resolveDir:resolve(base),contents:"export {generate, prepare, segmentWords, extractThemeColorsFromPixels, defaultPower} from './sdk.mjs';"},
    bundle:true,platform:'browser',target:'es2022',format:'esm',write:false,charset:'utf8',minify:true,
    alias:{folia,'@':folia+'/src'},legalComments:'inline',
    define:{'import.meta.env':'{"DEV":false,"PROD":true}',PAIR_DOT:JSON.stringify(fs.readFileSync('source/kernels/pairs.wasm').toString('base64'))},
    plugins:[{name:'weights',setup(b){b.onLoad({filter:/nano[.]mjs$/},()=>({contents:nano}));
        // Pin 1.1's entry points without duplicating the shared encoders or weight payloads.
        b.onLoad({filter:/[\\/](sdk|generate|shared|guide)[.]mjs$/},({path})=>({
            contents:read('source/system/compat11/'+path.split(/[\\/]/).at(-1))
        }));}}]
});
const parts=build=>Object.keys(Object.values(build.metafile.outputs)[0].inputs).filter(k=>k.startsWith('source/folia/src/')).sort();
const all=Object.keys(b.metafile.inputs).filter(k=>k.startsWith('source/folia/src/')).sort();
fs.writeFileSync(out+'/components.json',JSON.stringify({malvi:parts(colors),fusion:parts(b),sources:all},null,2));
const arr=[];
const main=b.outputFiles[0].text.replace(/"[A-Za-z0-9+/=]{1024,}"/g,s=>{
    let i=arr.indexOf(s);
    if(i<0){i=arr.length;arr.push(s)}
    return 'payloads['+i+']';
});
const raw=Buffer.concat(arr.map(x=>Buffer.from(JSON.parse(x),'base64')));
fs.writeFileSync(out+'/foliaTheme.mjs',"import payloads from './weights.mjs';\n"+main);
fs.writeFileSync(out+'/weights.bin',gzipSync(raw,{level:9}));
for(const f of ['weights.mjs','foliaTheme.d.mts','cli.mjs'])fs.copyFileSync(old+'/'+f,out+'/'+f);
assert(raw.equals(weights),'Rebuilt parameter blocks differ');
assert(read(out+'/foliaTheme.mjs')===read(old+'/foliaTheme.mjs'),'Rebuilt JS differs from the release');
console.log('Parameters, Folia math, and released JS bytes agree.');
