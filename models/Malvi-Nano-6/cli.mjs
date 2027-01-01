import { readFileSync } from 'node:fs';
import { analyze, keywords, colorize } from './malvi6.mjs';

// Analyze UTF-8 text from a file or stdin. The color-only mode accepts one term per line.
const [, , mode, input = '-', opts = '{}', ...extra] = process.argv;
if (!['analyze', 'keywords', 'colorize'].includes(mode) || extra.length) {
  console.error('node cli.mjs analyze|keywords|colorize [file|-] [options-json]');
  process.exitCode = 2;
} else {
  try {
    const text = readFileSync(input === '-' ? 0 : input, 'utf8').replace(/^\uFEFF/, '');
    const options = JSON.parse(opts);
    const answer =
      mode === 'colorize'
        ? colorize(
            text
              .split(/\r?\n/)
              .map((v) => v.trim())
              .filter(Boolean),
            options,
          )
        : mode === 'keywords'
          ? keywords(text, options)
          : analyze(text, options);
    process.stdout.write(JSON.stringify(answer, null, 2) + '\n');
  } catch (e) {
    console.error('[Malvi]', e.code ?? e.message);
    process.exitCode = 1;
  }
}
