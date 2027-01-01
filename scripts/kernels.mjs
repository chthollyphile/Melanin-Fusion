import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
// Optional native-source check, using Zig 0.14.1 with project-local caches.
const temp=resolve('tmp/wasm'),base='source/kernels/';
fs.mkdirSync(temp,{recursive:true});
const read=p=>fs.readFileSync(p,'utf8');
const song='source/system/experiments/Melanin-Fusion-4/runs/song.mjs';
const source=fs.existsSync('models/Malvi-Nano-6/malvi6.mjs')?'models/Malvi-Nano-6/malvi6.mjs':'source/system/experiments/Melanin-Fusion-5/runs/nano.mjs';
const tasks=[['simd',1,[],Buffer.from(read(source).match(/const kernel='(.*?)';/)[1],'base64')]];
if(fs.existsSync(song)){
 tasks.push(['attention',2,['-DROWS=2','-DUNROLLING=1','-DLANES=8'],Buffer.from(read(song).match(/atob\('([A-Za-z0-9+\/=]{1000,})'/)[1],'base64')]);
 tasks.push(['pairs',1,[],fs.readFileSync(base+'pairs.wasm')]);
}
for(const [key,mb,opt,ref] of tasks){
 const out=temp+'/'+key+'.wasm';
 execFileSync(process.env.ZIG||'zig',['cc','-O3','-ffp-contract=off','-fno-fast-math','-target','wasm32-freestanding','-msimd128','-nostdlib','-Wl,--no-entry','-Wl,--export-memory','-Wl,--initial-memory='+mb*1048576,'-Wl,--strip-all',...opt,'-o',out,base+key+'.c'],{env:{...process.env,ZIG_LOCAL_CACHE_DIR:temp+'/cache',ZIG_GLOBAL_CACHE_DIR:temp+'/global'}});
 const got=fs.readFileSync(out);
 console.log(key,got.length,ref.length,got.equals(ref));
 assert(got.equals(ref));
}
