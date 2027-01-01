import { themeOf } from '../Melanin-Fusion-3/heads.mjs';
import { calibrateAccent } from './chroma.mjs';
import { wordPalette } from './wordPalette.mjs';

// Theme guidance and palette sampling have already finished. Never feed a calibrated swatch back into either.
export function decodeTheme(palette,items,level) {
    const theme=themeOf(palette);
    if(level)calibrateAccent(theme,palette,level);
    const table=wordPalette(false);
    for(const item of items)table.add(item.lab);
    const colors=table.render(theme.light.backgroundColor,theme.dark.backgroundColor,3.2,level);
    for(const side of ['light','dark'])theme[side].wordColors=items.map(({word},i)=>({word,color:colors[side][i]}));
    return theme;
}
