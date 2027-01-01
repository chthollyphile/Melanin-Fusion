import { isPureMusicLyricText } from 'folia/src/utils/lyrics/pureMusic';
import { generateBuiltinDualTheme } from 'folia/src/utils/builtinTheme/generateBuiltinDualTheme';
import { BUILTIN_NAME_SUFFIX } from 'folia/src/utils/builtinTheme/themeNameTable';
import { sanitizeDualTheme } from 'folia/src/services/themeSanitizer';
import { getContrastRatio } from 'folia/src/utils/themeColorMath';
import { coverGuide, coverInput } from './cover.mjs';
import { variation, songKey } from '../experiments/Melanin-Fusion-5/variants.mjs';
import { attachFiller } from '../experiments/Melanin-Fusion-5/themeLyrics.mjs';
import { chromaLevel } from '../experiments/Melanin-Fusion-5/chroma.mjs';
import { alignedTokens, emptyLyrics, analyzeLyrics } from '../experiments/Melanin-Fusion-5/lyrics.mjs';
import {runModel} from '../experiments/Melanin-Fusion-5/sdk.mjs';
import { floors, roles, sides } from './palette.mjs';

// Inference is local and synchronous inside the worker. Only the current song needs a composer.
// Fractions, superscripts and circled digits have numeric values but do not form ICU words.
const hasText = text => /[\p{L}\p{Nd}\p{Nl}]/u.test(text);

export function readable(theme) {
    return sides.every(side => {
        const row = theme[side];
        return roles.slice(1).every((role, i) => getContrastRatio(row[role], row.backgroundColor) >= floors[i + 1])
            && row.wordColors.every(item => getContrastRatio(item.color, row.backgroundColor) >= floors[3]);
    });
}

function builtin(colors, variant) {
    const random = variant ? () => 0.5 + (variant.random() - 0.5) * variant.diversity : () => 0.5;
    return generateBuiltinDualTheme({ coverColors: colors, random });
}

function verifyWords(text, words, segmentWords) {
    if (!Array.isArray(words)) throw TypeError('Expected source words');
    let cursor = 0, skipped = false;
    for (const word of words) {
        if (typeof word !== 'string' || !word || word.trim() !== word) throw TypeError('Invalid word');
        const start = text.indexOf(word, cursor);
        if (start === -1) throw Error('Mismatched source words');
        skipped ||= hasText(text.slice(cursor, start));
        cursor = start + word.length;
    }
    if (skipped || hasText(text.slice(cursor))) {
        // ICU can classify a whole cluster containing letters as punctuation. Accept its exact round trip.
        const local = segmentWords(text);
        if (local.length !== words.length || local.some((w, i) => w !== words[i])) throw Error('Incomplete source words');
    }
}

export function createGenerator({ segmentWords: tokenize, composeTokens, inspectTitle, head, strength }) {
    function segmentWords(input) {
        if (typeof input !== 'string') throw TypeError('Expected source text');
        const text = input.trim();
        if (!hasText(text)) return [];
        const words = tokenize(text);
        // Joined text files can leave an invisible byte-order mark on an ICU word boundary.
        return text.includes('\uFEFF') ? words.map(w => w.trim()).filter(Boolean) : words;
    }
    function setup({ lyrics = '', title = '', instrumental = false, words, tokens: positions } = {}, retain = true, lyricsOnly = false) {
        if (typeof lyrics !== 'string' || typeof title !== 'string' || typeof instrumental !== 'boolean')
            throw TypeError('Invalid song input');
        let useLyrics = !instrumental && hasText(lyrics) && !isPureMusicLyricText(lyrics);
        let text = (useLyrics ? lyrics : title).trim();
        const offset = useLyrics ? lyrics.length - lyrics.trimStart().length : 0;
        let aligned;
        if (positions !== undefined) {
            if (words !== undefined) throw TypeError('Supply words or tokens, not both');
            if (!Array.isArray(positions)) throw TypeError('Expected token spans');
            if (useLyrics) {
                aligned = alignedTokens(lyrics, positions, offset);
                words = aligned.map(t=>t.word);
            }
        } else if (words !== undefined) verifyWords(text, words, segmentWords);
        let tokens = words ?? segmentWords(text);
        if (!tokens.length && useLyrics) {
            text = title.trim();
            tokens = segmentWords(text);
            useLyrics = false;
        }
        const attach=reader=>attachFiller(useLyrics?lyrics:'',reader);
        if (lyricsOnly) return attach(useLyrics && tokens.length ? analyzeLyrics(text,tokens,offset,aligned) : emptyLyrics);
        if (!tokens.length || !hasText(text)) return Object.assign(({ colors = [], power = strength, seed, diversity, chroma } = {}) => {
            chromaLevel(chroma);
            return {theme: builtin(coverInput(colors, power), variation(seed, diversity)), source: 'builtin', guide: null, named: false, evidence: 'none'};
        }, attach(emptyLyrics));
        const source = useLyrics ? 'lyrics' : 'title';
        const shift = retain && useLyrics ? offset : undefined;
        const {render, lyrics: map}=runModel(text,tokens,useLyrics,shift,useLyrics ? aligned : undefined), key=songKey(text);
        const paint = ({colors=[],power=strength,calibrated=true,seed,diversity,chroma}={})=>{
            let {theme,guide}=render(colors,power,calibrated,variation(seed,diversity,key),chromaLevel(chroma));
            if(!readable(theme))({theme,guide}=render([],0,false));
            if(!readable(theme))throw Error('Unsafe palette');
            return {theme:sanitizeDualTheme(theme),source,guide,named:true,evidence:tokens.length<4?'weak':'ok'};
        };
        return retain ? Object.assign(paint,attach(map ?? emptyLyrics)) : paint;
    }
    function prepare(input) {
        return setup(input);
    }
    function generate({ lyrics, title, instrumental, words, tokens, ...options } = {}) {
        return setup({ lyrics, title, instrumental, words, tokens },false)(options);
    }
    function prepareLyrics(input) {
        return setup(input,true,true);
    }
    return { generate, prepare, prepareLyrics, segmentWords };
}
