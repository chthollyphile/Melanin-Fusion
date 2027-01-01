// Structural subset accepted by Folia. No application or Node dependencies at runtime.
export interface Theme {
    name: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    fontStyle: 'sans' | 'serif' | 'mono';
    animationIntensity: 'calm' | 'normal' | 'chaotic';
    provider: string;
    wordColors: { word: string; color: string }[];
    lyricsIcons: string[];
    description?: string;
}
export interface Song {
    lyrics?: string;
    title?: string;
    instrumental?: boolean;
    /** Optional trusted segmentation of the selected source in its original order. */
    words?: readonly string[];
}
export interface Options {
    colors?: readonly string[];
    power?: number;
    calibrated?: boolean;
}
export interface Result {
    theme: { light: Theme; dark: Theme };
    source: 'lyrics' | 'title' | 'builtin';
    named: boolean;
    evidence: 'ok' | 'weak' | 'empty' | 'oov' | 'none';
    guide: null | { light: string; dark: string; power: number; kind: 'safe'; role: 'background' };
}
export declare const defaultPower: number;
export declare function generate(input?: Song & Options): Result;
export declare function prepare(input?: Song): (options?: Options) => Result;
export declare function extractThemeColorsFromPixels(rgba: Uint8ClampedArray, count: number): string[];
export declare function segmentWords(text: string): string[];
