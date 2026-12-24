// Import in the page: stands the table still in a given moment, for looking at it.
import { step, hands } from '../src/sim.js';
export function run(s, bot = true) { bk.still = true; for (let i = 0; i < s * 60; i++) { if (bot) hands(bk.g, .75); for (const e of step(bk.g).splice(0)) bk.hear(e); if (i % 2 === 0) bk.view.draw(bk.g, 1 / 30, { on: bk.mode !== 'title', best: 0 }); } }
export function at(x, y, vx = 0, vy = 0) { Object.assign(bk.g.balls[0], { x, y, vx, vy, lane: false, held: 0, from: null }); bk.g.launched = true; bk.g.save = 9; }
