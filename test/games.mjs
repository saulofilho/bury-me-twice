// Whole games, played by the hands from sim.js. One process plays a share of the seeds.
import { create, step, hands } from '../src/sim.js';
const [from, to, skill = .55] = process.argv.slice(2).map(Number), out = [];
for (let s = from; s < to; s++) {
  const g = create(s * 7919), tot = {}, zone = [0, 0, 0]; let lost = 0, dull = 0, since = 0, had = 0;
  for (let i = 0; i < 60 * 60 * 8 && !g.over; i++) { hands(g, skill); if (g.score !== had) { had = g.score; since = i; } dull = Math.max(dull, (i - since) / 60); for (const e of step(g).splice(0)) tot[e.k] = (tot[e.k] || 0) + 1; for (const b of g.balls) { if (!(b.x > 0 && b.x < 288)) lost++; else zone[b.y < 306 ? 0 : b.y < 650 ? 1 : 2]++; } }
  out.push({ over: g.over, min: g.t / 60, score: g.score, freed: g.freed || 0, lost, dull, zone, tot });
}
console.log(JSON.stringify(out));
