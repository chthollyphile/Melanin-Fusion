import {build} from 'esbuild';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {generate} from '../../models/Melanin-Fusion-5/foliaTheme.mjs';
// All external song predictors pass through the same gamut conversion and contrast floors.
const folia=resolve('source/folia');
const g=await build({stdin:{contents:"export {project,roles,legible} from './source/system/src/palette.mjs';export {oklabToOklch} from 'folia/src/utils/oklab';export {getContrastRatio,oklchToHex} from 'folia/src/utils/themeColorMath';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser',alias:{folia,'@':folia+'/src'}});
const {project,roles,getContrastRatio,oklchToHex,oklabToOklch,legible}=await import('data:text/javascript;base64,'+Buffer.from(g.outputFiles[0].contents).toString('base64'));
const input=JSON.parse(fs.readFileSync(0,'utf8'));
if(input.word){
    const answer={};
    for(const [k,rows] of Object.entries(input.word)){
        let pass=0,corrected=0;
        const raw=[],safe=[];
        for(const row of rows)for(const [i,[l,a,b]] of row.entries()){
            const hex=oklchToHex(oklabToOklch({L:l/100,a:a/100,b:b/100}));
            const bg=i?'#181b27':'#fcf9f3';
            const color=legible(hex,bg,3);
            pass+=Number(getContrastRatio(hex,bg)>=3.2);
            corrected+=Number(getContrastRatio(color,bg)>=3.2);
            raw.push(hex);safe.push(color);
        }
        answer[k]={pass,corrected,raw,safe};
    }
    process.stdout.write(JSON.stringify(answer));
}else{
    const result={fusion:input.texts.map(lyrics=>generate({lyrics,chroma:0}).theme)};
    for(const [k,v] of Object.entries(input.palettes)){
        result[k]=v.map(row=>{
            const cols=project(row);
            return Object.fromEntries(['light','dark'].map((side,i)=>[side,Object.fromEntries(roles.map((r,j)=>[r,cols[4*i+j]]))]));
        });
    }
    process.stdout.write(JSON.stringify(result));
}
