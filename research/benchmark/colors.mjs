import fs from 'node:fs';
import {colorize} from '../../models/Malvi-Nano-6/malvi6.mjs';
// Supplied list order and neighboring terms are identical for each controlled comparison.
const {lists,contextual}=JSON.parse(fs.readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify(lists.map(ws=>colorize(ws,{contextual}).map(x=>[x.light,x.dark]))));
