import {coverGuide,coverInput} from '../../src/cover.mjs';
import {hexToOklch} from 'folia/src/utils/themeColorMath';
import {oklchToOklab} from 'folia/src/utils/oklab';
import {themeOf,assign} from './heads.mjs';
// Folia orders up to five clusters. Use the first viable dominant hue as a soft constraint.
const lab=hex=>{
 const {L,a,b}=oklchToOklab(hexToOklch(hex));
 return [100*L,100*a,100*b];
};
function original(palette,items){return assign(themeOf(palette),items)}
export function guided(base,items,colors,power,foreground,word,render=original){
 const guide=coverGuide(coverInput(colors,power),power);
 if(!guide)return {theme:render(base,items),guide:null};
 const hints=[lab(guide.light),lab(guide.dark)];
 const p=guide.power;
 const palette=base.map((v,k)=>{
  const role=k%4,i=k>>2;
  if(role===0)return v.map((z,j)=>z+p*(hints[i][j]-z));
  // Preserve foreground lightness. The accent follows the cover most, body text least.
  const amount=p*foreground*[0,.15,.32,1][role];
  return v.map((z,j)=>j===0?z:z+amount*(hints[i][j]-base[4*i][j]));
 });
 const adjusted=word?items.map(({word:key,lab:v})=>({word:key,lab:v.map((z,j)=>{
  const i=Math.floor(j/3),d=j%3;
  return d?z+word*p*(hints[i][d]-base[4*i][d]):z;
 })})):items;
 return {theme:render(palette,adjusted),guide};
}
