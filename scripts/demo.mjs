import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
// Inline both exact release artifacts. The resulting file can run without a server or network.
const dir='models/Melanin-Fusion-5/';
const read=p=>fs.readFileSync(p,'utf8');
const sizes=JSON.parse(read(dir+'weights.mjs').match(/const lengths = (.*);/)[1]);
const bytes=gunzipSync(fs.readFileSync(dir+'weights.bin'));
let offset=0;
const packed=sizes.map(n=>{const start=offset;offset+=n;return bytes.subarray(start,offset).toString('base64')});
assert.equal(bytes.length,offset);
const b=await build({entryPoints:['demo/lab.mjs'],platform:'browser',target:'es2022',write:false,format:'iife',charset:'utf8',minify:true,bundle:true,plugins:[{name:'offline',setup(b){
 b.onLoad({filter:/weights[.]mjs$/},()=>({contents:'export default '+JSON.stringify(packed)}));
}}]});
const code=b.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
fs.writeFileSync('demo/index.html',read('demo/shell.html').replace('</head>',()=>'<!-- Program code only. Embedded model data: CC BY-NC-ND 4.0.\n'+read('licenses/MIT.txt')+'-->\n</head>').replace('/*CSS*/',()=>read('demo/style.css')).replace('/*JS*/',()=>code));
