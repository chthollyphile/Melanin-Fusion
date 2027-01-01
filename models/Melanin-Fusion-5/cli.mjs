import { readFileSync } from 'node:fs';
import { generate } from './foliaTheme.mjs';

// Read UTF-8 source text from a file or stdin. Keep stdout usable as an importable theme.
const args = process.argv.slice(2);
if (args.includes('--help')) {
    console.log('node cli.mjs [--seed 42] [--diversity 0.6] [lyrics.txt|-] ["#d66457" "#8cadb9"]');
} else {
    try {
        const options = {}, positional = [];
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            if (arg === '--seed' || arg === '--diversity') {
                if (!args[i + 1]?.trim()) throw Error('Missing value for ' + arg);
                options[arg.slice(2)] = Number(args[++i]);
            } else positional.push(arg);
        }
        const [file, ...colors] = positional;
        const lyrics = readFileSync(!file || file === '-' ? 0 : file, 'utf8');
        if (colors.length > 5 || colors.some(hex => !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)))
            throw Error('Please supply up to five HEX swatches');
        const { theme } = generate({ lyrics, colors, ...options });
        process.stdout.write(JSON.stringify(theme, null, 2) + '\n');
    } catch (error) {
        console.error('[Folia Theme] Could not generate the theme.', error);
        process.exitCode = 1;
    }
}
