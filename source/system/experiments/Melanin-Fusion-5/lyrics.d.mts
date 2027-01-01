// SDK 1.2 extension. Positions are UTF-16 half-open offsets in the caller's untrimmed source.
export interface SourceToken { readonly word:string; readonly start:number; readonly end:number; }
export interface ColorOptions {
    /** Generation chroma in [0,1]. Default 0.5. Zero reproduces the unmodified model. */
    chroma?: number;
}
export interface LyricsOptions extends ColorOptions {
    /** Default 0. The limit counts distinct selected terms. Zero is unlimited. */
    limit?: number;
    /** Inclusive. Default 0. */
    threshold?: number;
    /** Use neighboring words for occurrence colors. Default true. */
    contextual?: boolean;
    lightBackground?: string;
    darkBackground?: string;
    /** Default 3.2, range [1, 4.5]. Omitted backgrounds skip correction on that side. */
    minContrast?: number;
}
export interface LyricSpan {
    start: number;
    end: number;
    paletteIndex: number;
    /** A ranking signal in [0, 1], not a calibrated confidence. */
    importance: number;
    kind: 'word' | 'phrase';
}
export interface LyricColors {
    schemaVersion: 1;
    spans: LyricSpan[];
    palette: { light: string[]; dark: string[] };
}
export interface ExistingThemeSide {
    backgroundColor: string;
    primaryColor: string;
    wordColors?: readonly { word: string; color: string; manual?: boolean }[];
}
export interface FillOptions extends ColorOptions {
    /** Fraction of distinct unprotected units to fill. Defaults to 1. */
    highlight?: number;
    minContrast?: number;
    contextual?: boolean;
}
export type LyricColorSource = 'manual' | 'theme' | 'melanin' | 'primary';
export interface FilledLyricColors extends LyricColors {
    spans: (LyricSpan & { lightSource: LyricColorSource; darkSource: LyricColorSource })[];
}
export interface PreparedLyrics {
    rank(): { word: string; score: number }[];
    paintLyrics(options?: LyricsOptions): LyricColors;
    fillLyrics(theme: { light: ExistingThemeSide; dark: ExistingThemeSide }, options?: FillOptions): FilledLyricColors;
}
export interface Prepared extends PreparedLyrics {
    (options?: Options): Result;
}
export declare function prepare(input?: Song): Prepared;
export declare function prepareLyrics(input?: Song): PreparedLyrics;
