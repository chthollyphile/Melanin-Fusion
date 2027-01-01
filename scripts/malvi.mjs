import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
// Malvi ships as readable ESM. Check that its bundled color utility matches the supplied TypeScript.
const colors=await build({stdin:{resolveDir:resolve('source/folia'),contents:"export { oklabToOklch } from './src/utils/oklab';\nexport { getContrastRatio, getOklabDistance, hexToOklch, oklchToHex } from './src/utils/themeColorMath';"},bundle:true,format:'iife',globalName:'FoliaColor',write:false,platform:'browser',target:'es2022',minify:true,legalComments:'none'});
const original=readFileSync('models/Malvi-Nano-6/malvi6.mjs','utf8');
assert(original.includes(colors.outputFiles[0].text.trim()));
console.log('Malvi-Nano-6 color utility matches.');
