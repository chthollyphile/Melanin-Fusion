import fs from 'node:fs';
import {build} from 'esbuild';
// Offline companion to the raw-input reversal test. No inference request leaves the document.
const read=f=>fs.readFileSync(f,'utf8');
const js=await build({entryPoints:['demo/context.mjs'],bundle:true,write:false,platform:'browser',format:'iife',target:'es2022',charset:'utf8',minify:true});
const code=js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
fs.writeFileSync('demo/context.html',read('demo/context.template.html')
    .replace('<!--MIT-->',()=>'<!-- Code only, embedded model materials CC BY-NC-ND 4.0.\n'+read('licenses/MIT.txt')+'-->')
    .replace('/*JS*/',()=>code));
