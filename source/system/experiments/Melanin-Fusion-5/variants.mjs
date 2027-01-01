// Mix in the selected source once so the same seed across songs does not impose a single style.
export function songKey(text) {
    let key = 2166136261;
    for (let i = 0; i < text.length; i++) key = Math.imul(key ^ text.charCodeAt(i), 16777619);
    return key;
}

// All draws are local to one render. A prepared song never accumulates sampling state.
export function variation(seed = 0, diversity = 0.6, song = 0) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
        throw new RangeError('seed must be an unsigned 32-bit integer');
    if (!Number.isFinite(diversity) || diversity < 0 || diversity > 1)
        throw new RangeError('diversity must be between 0 and 1');
    if (!seed || !diversity) return null;
    let state = (seed ^ song) >>> 0;
    function random() {
        let x = state = (state + 0x6d2b79f5) | 0;
        x = Math.imul(x ^ (x >>> 15), x | 1);
        x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    }
    return { random, diversity };
}

// The bank ranks whole pairs. Keep both halves together and fade in alternatives gradually.
export function sampleName(top, { random, diversity }) {
    const scale = Math.max(0.01, top[0].score - top.at(-1).score);
    const weights = top.map(({score}, i) => Math.exp((score - top[0].score) / (scale * diversity))
        * (i ? Math.min(1, 3 * diversity) : 1));
    let ticket = random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < top.length; i++) {
        ticket -= weights[i];
        if (ticket <= 0) return top[i].names;
    }
    return top[0].names;
}

function anchor(base, items, random) {
    const pool = [];
    let total = 0;
    for (const {lab, logit} of items) {
        const a = lab[1] + lab[4], b = lab[2] + lab[5];
        const weight = Math.min(1, Math.hypot(a, b) / 12) / (1 + Math.exp(-logit));
        total += weight;
        pool.push({ a, b, total });
    }
    const ticket = random() * total;
    const word = pool.find(x => ticket < x.total);
    return word ? Math.atan2(word.b, word.a) : Math.atan2(base[3][2], base[3][1]);
}

// Score eight small rotations against the keyword and the seeded direction. Apply
// one rotation to both accents, with smaller displacements for the other roles.
// OKLab here uses a 0–100 lightness scale. Preserve the song's own chroma profile.
export function samplePalette(base, items, { random, diversity }) {
    const target = anchor(base, items, random);
    const aim = (random() * 2 - 1) * 1.2;
    let best = -Infinity, direction = 0;
    for (let i = 0; i < 8; i++) {
        const angle = (i - 4 + random()) * 0.32;
        let score = -Math.abs(angle - aim) + 0.28 * Math.min(1, Math.abs(angle) / 0.5);
        for (const k of [3, 7]) {
            const [, x, y] = base[k];
            score += 0.22 * Math.cos(Math.atan2(y, x) + angle * 0.6 - target);
        }
        if (score > best) {
            best = score;
            direction = angle;
        }
    }
    const vivid = 0.48 * random() - 0.2, tone = 2 * random() - 1;
    const accent = Math.atan2(base[3][2], base[3][1]);
    return base.map(([l, a, b], i) => {
        const role = i % 4;
        const angle = diversity * (0.4 + 0.6 * diversity) * direction * [0.9, 0.56, 0.8, 1][role];
        const chroma = Math.hypot(a, b);
        const hue = chroma ? Math.atan2(b, a) : accent;
        const floor = [2.6, 3, 5, 9][role];
        const c = chroma + diversity * (chroma * vivid + Math.max(0, floor - chroma));
        const delta = (i < 4 ? 1 : -1) * tone * [2.5, 2.5, 3.5, 4.5][role] * diversity;
        return [l + delta, c * Math.cos(hue + angle), c * Math.sin(hue + angle)];
    });
}
