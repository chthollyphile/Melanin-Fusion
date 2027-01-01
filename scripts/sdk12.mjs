import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import payloads from '../models/Melanin-Fusion-5/weights.mjs';

// Build the new entry from readable source, retaining the exact 1.1 payload ordering and bytes.
export const name='Melanin-Fusion-5', version='1.2.0-rc.3';
export const base='source/system/experiments/'+name;
export const original='models/'+name;
export const out='tmp/folia-sdk12-candidate';
export const read=p=>readFileSync(p,'utf8');
export const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');

export async function bundle(root) {
    assert(!existsSync(root+'/READY.json'));
    const dir=root+'/'+name, folia=resolve('source/folia');
    const spec=JSON.parse(read('research/artifacts.json'))[name];
    assert.equal(spec.runtimeVersion,'1.1.0');
    for(const [file,item] of Object.entries(spec.files)) assert.equal(hash(original+'/'+file),item.sha256);
    const nano=read(base+'/runs/nano.mjs').replace('__MALVI_PAYLOAD__',payloads[0]);
    const result=await build({
        stdin:{resolveDir:resolve(base),contents:"export {generate, prepare, prepareLyrics, segmentWords, extractThemeColorsFromPixels, defaultPower} from './sdk.mjs';"},
        bundle:true, platform:'browser', target:'es2022', format:'esm', write:false, charset:'utf8', minify:true,
        alias:{folia,'@':folia+'/src'},legalComments:'inline',
        define:{'import.meta.env':'{"DEV":false,"PROD":true}',PAIR_DOT:JSON.stringify(readFileSync('source/kernels/pairs.wasm').toString('base64'))},
        plugins:[{name:'weights',setup(b){b.onLoad({filter:/nano[.]mjs$/},()=>({contents:nano}));}}],
    });
    const used=new Set();
    const code=result.outputFiles[0].text.replace(/"[A-Za-z0-9+/=]{1024,}"/g,s=>{
        const i=payloads.indexOf(JSON.parse(s));
        assert(i>=0,'Unknown parameter block');
        used.add(i);
        return 'payloads['+i+']';
    });
    assert.equal(used.size,payloads.length);
    mkdirSync(dir,{recursive:true});
    writeFileSync(dir+'/foliaTheme.mjs',"import payloads from './weights.mjs';\n"+code);
    for(const file of ['weights.mjs','weights.bin','cli.mjs']) copyFileSync(original+'/'+file,dir+'/'+file);
    const types=read(original+'/foliaTheme.d.mts')
        .replace('export interface Options {','export interface Options extends ColorOptions {')
        .replace('export interface Song {','export interface SongFields {')
        .replace(/    \/\*\* Optional trusted segmentation[^]+?^}/m,
            "}\nexport type Song = SongFields & (\n    | { words?: readonly string[]; tokens?: never }\n    | { tokens: readonly SourceToken[]; words?: never }\n);")
        .replace(/^export declare function prepare.*$/m,'');
    assert(types.includes('type Song ='));
    writeFileSync(dir+'/foliaTheme.d.mts',types.trimEnd()+'\n\n'+read(base+'/lyrics.d.mts'));
    for(const file of ['NOTICE.md','LICENSE.md','OFFICIAL-GRANT.md']) copyFileSync(file,root+'/'+file);
    mkdirSync(root+'/licenses',{recursive:true});
    for(const file of ['MIT.txt','CC-BY-NC-ND-4.0.txt','FOLIA-COMPONENTS.md','AGPL-3.0.txt','CC-BY-NC-SA-4.0.txt'])
        copyFileSync('licenses/'+file,root+'/licenses/'+file);
    return dir;
}
