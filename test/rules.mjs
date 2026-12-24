import { create, step, hands, nudge } from '../src/sim.js';
import { W, R, heart, door, grave } from '../src/table.js';
let bad = 0; const ok = (name, v, note = '') => { if (!v) bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${name}${note !== '' ? '  ' + note : ''}`); };
const run = (g, s, each) => { const all = []; for (let i = 0; i < s * 60; i++) { each?.(g, i); all.push(...step(g).splice(0)); } return all; };
const put = (g, x, y, vx, vy) => { Object.assign(g.balls[0], { x, y, vx, vy, lane: false }); g.launched = true; g.foes = []; g.respawn = [99, 99, 99]; };

{ // the plunger: soft falls back, firm gets out
  const out = p => { const g = create(5); g.respawn = [99, 99, 99]; run(g, 3.5, h => { h.pulling = !h.launched && h.pull < p && !h.gone; if (h.pull >= p) h.gone = true; }); return g; };
  ok('a full pull leaves the lane', out(.95).launched); ok('a half pull leaves the lane', out(.4).launched); ok('a touch does not', !out(.02).launched);
}
{ // where each flipper can send a ball
  const reach = (y, x, s) => { let top = 9999; for (let d = 0; d < 34; d += 1) { const g = create(3); put(g, x + s * (4 + d), y - 13 + d * .5, 0, 0); let i = 0; run(g, 1.3, h => { h.left = h.right = i++ > 1; h.balls[0] && (top = Math.min(top, h.balls[0].y)); }); } return top; };
  ok('cemetery flippers reach the woods', reach(968, 84, 1) < 620 && reach(968, 178, -1) < 620, `${reach(968, 84, 1) | 0} ${reach(968, 178, -1) | 0}`);
  ok('woods flippers reach the cathedral', reach(648, 116, 1) < 280 && reach(648, 204, -1) < 280, `${reach(648, 116, 1) | 0} ${reach(648, 204, -1) | 0}`);
  ok('cathedral flippers reach the heart', reach(304, 84, 1) < 120 && reach(304, 172, -1) < 120);
}
{ const g = create(9); put(g, 130, 500, -300, 0); g.need = 1; const e = run(g, .6); ok('a knock opens the cabin', e.some(v => v.k === 'door')); put(g, 100, 506, -300, 0); const f = run(g, 5); ok('the cellar gives a second ball', f.some(v => v.k === 'twice') && f.some(v => v.k === 'seal')); }
{ const g = create(4); g.save = 5; put(g, 131, 1000, 0, 100); const e = run(g, 2); ok('the ground gives you back', e.some(v => v.k === 'back') && g.lives === 3); }
{ const g = create(4); g.kick = false; put(g, 20, 960, 0, 100); run(g, 1); ok('the outlane drains', !g.balls.length); const h = create(4); put(h, 20, 940, 0, 100); ok('the hand throws you back', run(h, 1).some(v => v.k === 'hand') && h.balls[0].y < 900); }
{ const g = create(4); put(g, 144, 200, 0, 0); for (let i = 0; i < 4; i++) nudge(g, 1); g.left = true; run(g, .2); ok('four shoves tilt', g.tilted && g.fl[0].a > .49); }
{ const g = create(4); g.seals.bone = g.seals.wood = true; g.candles = [true, true, true, false]; put(g, 250, 214, 200, 0); const e = run(g, .4); ok('three seals open the heart', e.some(v => v.k === 'open') && g.heart.open); g.heart.hp = 1; put(g, heart.x, 160, 0, -400); ok('it dies', run(g, .5).some(v => v.k === 'kill') && g.night === 2); }
{ // nothing gets through a wall, whatever its speed
  let out = 0; const g = create(77); for (let k = 0; k < 900; k++) { const a = k * 2.39996, y = [150, 390, 560, 830][k % 4]; put(g, 150, y, Math.cos(a) * 900, Math.sin(a) * 900); g.balls[0].held = 0; g.lives = 3; g.wait = 0; g.save = 0; for (let i = 0; i < 50; i++) { step(g).length = 0; const b = g.balls[0]; if (!b) break; if (b.x < 11 || b.x > W - 11 || b.y < 11) out++; } if (!g.balls.length) g.balls = [{ x: 0, y: 0, vx: 0, vy: 0, held: 0, still: 0, over: {} }]; } ok('900 hard shots stay on the table', !out, out);
}
process.exit(bad ? 1 : 0);
