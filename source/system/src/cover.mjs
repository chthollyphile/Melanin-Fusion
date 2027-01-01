import { clamp01, hexToOklch, oklchToHex } from 'folia/src/utils/themeColorMath';
import { isThemeHexColor, normalizeThemeHexColor } from 'folia/src/services/themeSanitizer';

// The extractor already orders swatches by area, chroma and lightness. Ignore grey JPEG noise.
function validSwatches(colors) {
    if (!Array.isArray(colors)) throw TypeError('Expected an array of cover colors');
    return colors.filter(isThemeHexColor).slice(0, 5).map(color => normalizeThemeHexColor(color, ''));
}

export function coverInput(colors, strength) {
    if (!Number.isFinite(strength) || strength < 0 || strength > 1) throw RangeError('Invalid cover strength');
    const valid = validSwatches(colors);
    return strength ? valid : [];
}

export function coverGuide(swatches, strength) {
    if (!strength) return null;
    const ranked = swatches.map(hexToOklch);
    const index = ranked.findIndex(swatch => swatch.C > 0.025 && swatch.L > 0.12 && swatch.L < 0.96);
    if (index < 0) return null;
    const { C, h } = ranked[index];
    const vivid = clamp01((C - 0.025) / 0.10);
    const power = strength * Math.sqrt(vivid) / (1 + 0.16 * index);
    // Separate grounds rather than locking both polarities to the same cover pixel.
    return {
        light: oklchToHex({ L: 0.958, C: 0.018 + vivid * 0.017, h }),
        dark: oklchToHex({ L: 0.218, C: 0.032 + vivid * 0.035, h }),
        power, kind: 'safe', role: 'background',
    };
}
