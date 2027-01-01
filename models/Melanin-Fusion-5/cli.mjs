import { readFileSync } from 'node:fs';
import { generate } from './foliaTheme.mjs';

// Read UTF-8 source text from a file or stdin. Keep stdout usable as an importable theme.
const [file, ...colors] = process.argv.slice(2);
if (file === '--help') {
    console.log('node cli.mjs [lyrics.txt|-] ["#d66457" "#8cadb9"]');
} else {
    try {
        const lyrics = readFileSync(!file || file === '-' ? 0 : file, 'utf8');
        if (colors.length > 5 || colors.some(hex => !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)))
            throw Error('Please supply up to five HEX swatches');
        const { theme } = generate({ lyrics, colors });
        process.stdout.write(JSON.stringify(theme, null, 2) + '\n');
    } catch (error) {
        console.error('[Folia Theme] Could not generate the theme.', error);
        process.exitCode = 1;
    }
}
