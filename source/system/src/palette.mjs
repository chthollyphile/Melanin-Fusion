import { oklabToOklch } from 'folia/src/utils/oklab';
import {
    getContrastRatio, hexToOklch, oklchToHex, adjustLightnessForContrast,
    adjustOklchLightnessForContrast,
} from 'folia/src/utils/themeColorMath';
import {
    PRIMARY_MIN_CONTRAST, SECONDARY_MIN_CONTRAST, ACCENT_MIN_CONTRAST,
} from 'folia/src/utils/builtinTheme/themeColorRanges';

// The final 8-bit color, not the floating point model prediction, has to clear each floor.
export const sides = ['light', 'dark'];
export const roles = ['backgroundColor', 'primaryColor', 'secondaryColor', 'accentColor'];
export const floors = [0, PRIMARY_MIN_CONTRAST, SECONDARY_MIN_CONTRAST, ACCENT_MIN_CONTRAST];

export function legible(hex, bg, role) {
    if (getContrastRatio(hex, bg) >= floors[role]) return hex;
    return role === 3
        ? adjustOklchLightnessForContrast(hexToOklch(hex), bg, floors[role])
        : adjustLightnessForContrast(hex, bg, floors[role]);
}

export function project(labs) {
    const hex = labs.map(([l, a, b], index) => {
        const L = index === 0 ? Math.max(92, l) : index === 4 ? Math.min(26, l) : l;
        return oklchToHex(oklabToOklch({ L: L / 100, a: a / 100, b: b / 100 }));
    });
    return hex.map((color, i) => i % 4 ? legible(color, hex[i - i % 4], i % 4) : color);
}
