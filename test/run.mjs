// Rules first, then whole games shared between the cores. node test/run.mjs [games] [skill]
import { spawn } from 'node:child_process'; import os from 'node:os'; import path from 'node:path';
const here = f => path.join(import.meta.dirname, f), N = +process.argv[2] || 48, skill = process.argv[3] || .55, P = Math.max(1, Math.min(N, os.availableParallelism() >> 1));
const run = (...a) => new Promise(ok => { const c = spawn(process.execPath, a); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => ok({ code, o })); });
const [rules, ...parts] = await Promise.all([run(here('rules.mjs')), ...Array.from({ length: P }, (_, i) => run(here('games.mjs'), 1 + Math.floor(N * i / P), 1 + Math.floor(N * (i + 1) / P), skill))]);
let bad = rules.code; process.stdout.write(rules.o); const ok = (name, v, note) => { if (!v) bad = 1; console.log(`${v ? 'ok  ' : 'FAIL'} ${name}  ${note}`); };
for (const p of parts) if (p.code) { console.log(p.o); process.exit(1); }
const all = parts.flatMap(p => JSON.parse(p.o)), sum = f => all.reduce((a, g) => a + f(g), 0), mid = f => { const l = all.map(f).sort((a, b) => a - b); return [l[0], l[l.length >> 1], l.at(-1)]; };
const zone = [0, 1, 2].map(i => sum(g => g.zone[i])), z = zone.reduce((a, b) => a + b), tot = {}; for (const g of all) for (const k in g.tot) tot[k] = (tot[k] || 0) + g.tot[k];
ok(`${N} games end, or are still scoring after 8 minutes`, all.every(g => g.dull < 45), `${all.filter(g => g.over).length} ended, longest silence ${Math.max(...all.map(g => g.dull)) | 0} s`); ok('every ball is on the table', !sum(g => g.lost), sum(g => g.lost)); ok('balls rarely fall asleep', sum(g => g.freed) / sum(g => g.min) < .4, `${sum(g => g.freed)} in ${sum(g => g.min) | 0} min`); ok('all three floors get played', zone.every(v => v / z > .1), zone.map(v => `${v / z * 100 | 0}%`).join(' '));
console.log('minutes', mid(g => g.min).map(v => v.toFixed(1)).join(' / '), '  score', mid(g => g.score).join(' / ')); console.log(Object.entries(tot).map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join('  ')); process.exit(bad);
