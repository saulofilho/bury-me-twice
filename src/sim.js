// The rules and the ball. No picture and no sound: things that happen are left in g.events.
import { R, segments, slings, gate, door, flippers, REST, UP, bumpers, heart, tombs, candles, sigils, grave, cellar, spinner, start, edges, floorOf } from './table.js';
export const G = 300, STEP = 1 / 600, FAST = 900;
const TOMBS = tombs.map(t => edges(t.p)), CANDLES = candles.map(t => edges(t.p)), SIGILS = sigils.map(t => edges(t.p));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function create(seed = Date.now()) {
  const g = {
    seed: seed >>> 0 || 1, t: 0, events: [], score: 0, lives: 3, night: 1, over: false, balls: [], left: false, right: false, pull: 0, pulling: false,
    fl: flippers.map(f => ({ ...f, a: REST, w: 0 })), bump: bumpers.map(() => 0), sling: [0, 0], tombs: tombs.map(() => true), rise: 0,
    candles: candles.map(() => false), sigils: sigils.map(() => false), knocks: 0, need: 3, open: false, spin: 0, spun: 0, turned: 0,
    seals: { bone: false, wood: false, stone: false }, heart: { open: false, hp: 0, max: 0, hurt: 0, dead: 0 }, kick: true, save: 0, souls: 0, mult: 1,
    tilt: 0, tilted: false, foes: [], respawn: [1, 2, 1.5], extra: 300000, wait: 0, twice: false,
  };
  serve(g); return g;
}
export function random(g) { g.seed = Math.imul(g.seed ^ g.seed >>> 15, 0x2c1b3c6d) + 0x9e3779b9 >>> 0; let t = Math.imul(g.seed ^ g.seed >>> 13, 0x297a2d39); return ((t ^ t >>> 16) >>> 0) / 4294967296; }
const say = (g, k, e = {}) => g.events.push({ k, ...e });
const ball = (x, y, vx = 0, vy = 0) => ({ x, y, vx, vy, still: 0, held: 0, from: null, lane: false, over: {} });
function serve(g) { g.balls = [{ ...ball(start.x, start.y), lane: true }]; g.tilt = 0; g.tilted = false; g.pull = 0; g.pulling = false; g.save = 0; g.twice = false; g.launched = false; say(g, 'serve'); }
export function points(g, n, x, y) {
  const v = n * g.night * (g.twice ? 2 : 1); g.score += v; if (x !== undefined && n >= 250) say(g, 'points', { v, x, y });
  if (g.score >= g.extra) { g.extra += 1000000; g.lives++; say(g, 'extra'); }
}
export function nudge(g, dir) {
  if (g.over || g.tilted) return; g.tilt += 1; for (const b of g.balls) if (!b.held && !b.lane) { b.vx += dir * 70; b.vy -= 55; }
  say(g, 'nudge', { dir }); if (g.tilt > 3) { g.tilted = true; say(g, 'tilt'); }
}

// One contact. n points from the wall to the ball, sv is how fast the wall itself moves.
function bounce(b, nx, ny, depth, e, sx = 0, sy = 0) {
  b.x += nx * depth; b.y += ny * depth; const vn = (b.vx - sx) * nx + (b.vy - sy) * ny; if (vn >= 0) return 0;
  const k = -vn < 22 ? 1 : 1 + e; b.vx -= k * vn * nx; b.vy -= k * vn * ny; return -vn;
}
function wall(b, p, q, e, n) {
  const dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((b.x - p[0]) * dx + (b.y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1), ox = b.x - p[0] - dx * t, oy = b.y - p[1] - dy * t, d = Math.hypot(ox, oy);
  if (d >= R || d < 1e-6) return 0; if (n) { if (ox * n[0] + oy * n[1] <= 0 || b.vx * n[0] + b.vy * n[1] >= 0) return 0; } return bounce(b, ox / d, oy / d, R - d, e);
}
const box = (b, list, e) => { let v = 0; for (const [p, q] of list) v = Math.max(v, wall(b, p, q, e)); return v; };
function round(b, x, y, r, e) { const ox = b.x - x, oy = b.y - y, d = Math.hypot(ox, oy); if (d >= r + R || d < 1e-6) return null; const v = bounce(b, ox / d, oy / d, r + R - d, e); return { v, nx: ox / d, ny: oy / d }; }
const kick = (b, nx, ny, v) => { const vn = b.vx * nx + b.vy * ny; if (vn < v) { b.vx += (v - vn) * nx; b.vy += (v - vn) * ny; } };

function paddle(g, f, b) {
  if (Math.abs(b.x - f.x) > 50 || Math.abs(b.y - f.y) > 50) return; const dx = Math.cos(f.a) * f.s, dy = Math.sin(f.a), t = clamp((b.x - f.x) * dx + (b.y - f.y) * dy, 0, f.len), px = f.x + dx * t, py = f.y + dy * t, r = 6 - 2.5 * t / f.len;
  const ox = b.x - px, oy = b.y - py, d = Math.hypot(ox, oy); if (d >= r + R || d < 1e-6) return;
  if (f.open && ox * dy * f.s - oy * dx * f.s <= 0) return; // what comes from below goes through
  const sx = -(py - f.y) * f.w * f.s, sy = (px - f.x) * f.w * f.s, v = bounce(b, ox / d, oy / d, r + R - d, f.w ? .28 : .3, sx, sy); if (f.w && v > 120) say(g, 'flick', { v, x: b.x, y: b.y });
}

function seal(g, name) {
  if (g.seals[name]) return; g.seals[name] = true; points(g, 10000); say(g, 'seal', { name });
  if (g.seals.bone && g.seals.wood && g.seals.stone && !g.heart.open) { const n = 5 + g.night * 2; Object.assign(g.heart, { open: true, hp: n, max: n }); say(g, 'open'); }
}
function hold(g, b, from, time) { b.held = time; b.from = from; b.vx = b.vy = 0; b.x = from === 'grave' ? grave.x : cellar.x; b.y = from === 'grave' ? grave.y : cellar.y; }
function dig(g, b) { // what is in the grave
  points(g, 2500, b.x, b.y); const r = random(g), gift = !g.kick ? 'hand' : r < .3 && g.mult < 5 ? 'mult' : r < .6 ? 'save' : 'gold';
  if (gift === 'hand') g.kick = true; if (gift === 'mult') g.mult++; if (gift === 'save') g.save = Math.max(g.save, 15); if (gift === 'gold') points(g, 7500); say(g, 'dig', { gift, x: b.x, y: b.y });
}
function release(g, b) {
  if (b.from === 'grave') { b.vx = 150 + random(g) * 90; b.vy = -40 - random(g) * 60; say(g, 'spit', { x: b.x, y: b.y }); }
  else { b.x = 66; b.vx = 170 + random(g) * 60; b.vy = -60 + random(g) * 60; g.open = false; g.need = Math.min(6, g.need + 1); say(g, 'spit', { x: b.x, y: b.y }); }
  b.held = 0; b.from = null; b.over.grave = b.over.cellar = true;
}

const FOES = [{ k: 'bat', hp: 1, r: 8, max: 2, every: 7 }, { k: 'thing', hp: 3, r: 13, max: 1, every: 12 }, { k: 'bones', hp: 1, r: 9, max: 2, every: 6 }];
function foes(g, dt) {
  FOES.forEach((F, i) => { const n = g.foes.filter(f => f.k === F.k).length; if (n >= F.max) return; g.respawn[i] -= dt; if (g.respawn[i] <= 0) { g.respawn[i] = F.every; const s = random(g) < .5 ? 1 : -1; g.foes.push({ ...F, s, t: random(g) * 6, x: i === 2 ? (s > 0 ? 62 : 200) : 144, y: [180, 556, 860][i], born: .8, hurt: 0 }); } });
  for (const f of g.foes) {
    f.t += dt; f.born = Math.max(0, f.born - dt); f.hurt = Math.max(0, f.hurt - dt);
    if (f.k === 'bones') { if (!f.born) f.x += f.s * 16 * dt; if (f.x > 200) f.s = -1; if (f.x < 62) f.s = 1; }
    if (f.k === 'bat') { f.x = 140 + Math.sin(f.t * .9) * 78; f.y = 196 + Math.sin(f.t * 2.3) * 24; f.s = Math.cos(f.t * .9) > 0 ? 1 : -1; }
    if (f.k === 'thing') { f.x = 152 + Math.sin(f.t * .5) * 66; f.y = 556 + Math.sin(f.t * 1.1) * 14; f.s = Math.cos(f.t * .5) > 0 ? 1 : -1; }
  }
}

function touch(g, b) {
  let v = 0; for (const s of segments) { if ((s.a[1] < b.y - 30 && s.b[1] < b.y - 30) || (s.a[1] > b.y + 30 && s.b[1] > b.y + 30)) continue; v = Math.max(v, wall(b, s.a, s.b, .32)); } if (v > 90) say(g, 'knock', { v, x: b.x, y: b.y });
  wall(b, gate.a, gate.b, .2, gate.n); const zone = floorOf(b.y);
  for (const f of g.fl) paddle(g, f, b);
  bumpers.forEach((o, i) => { const c = round(b, o.x, o.y, o.r, .5); if (c && c.v > 8 && !g.tilted) { kick(b, c.nx, c.ny, 250); g.bump[i] = .22; points(g, 150); say(g, 'bump', { i, x: o.x + c.nx * o.r, y: o.y + c.ny * o.r }); } });
  if (zone === 2) {
    slings.forEach((s, i) => { let hit = wall(b, s.p[0], s.p[1], .3) + wall(b, s.p[1], s.p[2], .3); const f = wall(b, s.face[0], s.face[1], .3); if (f > 40 && !g.tilted) { kick(b, s.out[0], s.out[1], 240); g.sling[i] = .16; points(g, 30); say(g, 'sling', { i, x: b.x, y: b.y }); } });
    TOMBS.forEach((t, i) => { if (!g.tombs[i]) return; if (box(b, t, .4) > 70) { g.tombs[i] = false; points(g, 500, tombs[i].x, tombs[i].y - 10); say(g, 'tomb', { i, x: tombs[i].x, y: tombs[i].y }); if (!g.tombs.some(Boolean)) { g.rise = 4; g.kick = true; points(g, 5000, 68, 780); say(g, 'yard'); seal(g, 'bone'); } } });
    const d = Math.hypot(b.x - grave.x, b.y - grave.y); if (d > 16) b.over.grave = false; else if (d < grave.r && !b.over.grave && Math.hypot(b.vx, b.vy) < 460) { hold(g, b, 'grave', 1.1); dig(g, b); }
    if (b.x < 28 && b.y > 950 && b.vy > 0 && g.kick && !g.tilted) { g.kick = false; b.vx = 0; b.x = 20; b.vy = -640; points(g, 1000, 24, 930); say(g, 'hand', { x: b.x, y: b.y }); }
  }
  if (zone === 1) {
    if (!g.open) { const hit = wall(b, door.a, door.b, .5); if (hit > 45) { g.knocks++; points(g, 750, 74, 500); if (g.knocks >= g.need) { g.open = true; g.knocks = 0; say(g, 'door', { x: 58, y: 506 }); } else say(g, 'rap', { n: g.need - g.knocks, x: 58, y: 506 }); } }
    else if (b.x < 57 && b.y > 488 && b.y < 526 && !b.held) { hold(g, b, 'cellar', 1.6); points(g, 5000, 74, 500); seal(g, 'wood'); if (g.balls.length < 2) { g.twice = true; g.save = Math.max(g.save, 10); const n = ball(grave.x, grave.y); g.balls.push(n); hold(g, n, 'grave', 1.3); say(g, 'twice'); } else say(g, 'cellar'); }
    SIGILS.forEach((t, i) => { if (box(b, t, .4) > 40 && !g.sigils[i]) { g.sigils[i] = true; points(g, 500, 258, sigils[i].y); say(g, 'sigil', { i, x: 270, y: sigils[i].y }); if (g.sigils.every(Boolean)) { g.sigils.fill(false); g.mult = Math.min(5, g.mult + 1); points(g, 3000); say(g, 'mult', { n: g.mult }); } } });
    const s = Math.abs(b.y - spinner.y) < 4 && Math.abs(b.x - spinner.x) < spinner.w; if (s && !b.over.spin) { g.spin = clamp(Math.abs(b.vy) / 12, 4, 40); say(g, 'spin'); } b.over.spin = s;
  }
  if (zone === 0) {
    CANDLES.forEach((t, i) => { if (box(b, t, .4) > 40 && !g.candles[i]) { g.candles[i] = true; points(g, 500, candles[i].x + candles[i].s * 18, candles[i].y); say(g, 'candle', { i, x: candles[i].x + candles[i].s * 5, y: candles[i].y }); if (g.candles.every(Boolean)) { points(g, 5000); say(g, 'mass'); seal(g, 'stone'); g.dark = 3; } } });
    const h = g.heart; if (!h.dead) { const c = round(b, heart.x, heart.y, heart.r, .5); if (c && c.v > 8 && !g.tilted) { kick(b, c.nx, c.ny, h.open ? 290 : 200); const at = { x: heart.x + c.nx * heart.r, y: heart.y + c.ny * heart.r }; h.hurt = .3; if (!h.open) { points(g, 250); say(g, 'cage', at); } else { h.hp--; points(g, 5000, at.x, at.y); say(g, 'stab', at); if (h.hp <= 0) kill(g); } } }
  }
  for (const f of g.foes) { if (f.born || f.hurt || Math.hypot(b.x - f.x, b.y - f.y) > f.r + R) continue; const s = Math.hypot(b.vx, b.vy); if (s < 30) continue; f.hp--; f.hurt = .35; const e = { x: f.x, y: f.y, foe: f.k };
    if (f.hp > 0) { round(b, f.x, f.y, f.r, .8); points(g, 500, f.x, f.y); say(g, 'wound', e); } else { b.vx *= .8; b.vy *= .8; g.souls++; points(g, f.k === 'thing' ? 4000 : 1000, f.x, f.y); say(g, 'slay', e); } }
  if (g.foes.some(f => f.hp <= 0)) g.foes = g.foes.filter(f => f.hp > 0);
}
function kill(g) { points(g, 100000, heart.x, heart.y - 30); say(g, 'kill', { night: g.night }); if (g.night === 1) { g.lives++; say(g, 'extra'); } g.night++; g.heart.open = false; g.heart.dead = 6; g.seals = { bone: false, wood: false, stone: false }; g.save = Math.max(g.save, 12); }

function drain(g, b) {
  g.balls.splice(g.balls.indexOf(b), 1);
  if (g.save > 0 && !g.tilted) { const n = ball(grave.x, grave.y); g.balls.push(n); hold(g, n, 'grave', 1.2); g.save = Math.max(g.save, 3); if (g.balls.length === 1) g.save = 3.5; say(g, 'back', { x: b.x }); g.saved = (g.saved || 0) + 1; return; }
  say(g, 'drain', { x: b.x, last: !g.balls.length }); if (g.balls.length) { if (g.balls.length === 1) g.twice = false; return; }
  const bonus = g.tilted ? 0 : g.souls * 500 * g.mult * g.night; g.score += bonus; say(g, 'bonus', { souls: g.souls, mult: g.mult, v: bonus }); g.souls = 0; g.mult = 1; g.lives--; g.wait = 2.6;
}

export function step(g, dt = 1 / 60) {
  if (g.over) return g.events; g.t += dt;
  if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) { if (g.lives > 0) serve(g); else { g.over = true; say(g, 'over'); return g.events; } } }
  for (const k of ['save', 'rise', 'tilt']) { const was = g[k]; g[k] = Math.max(0, was - dt * (k === 'tilt' ? .45 : 1)); if (k === 'rise' && was && !g[k]) { g.tombs.fill(true); say(g, 'rise'); } }
  if (g.dark) { g.dark = Math.max(0, g.dark - dt); if (!g.dark) g.candles.fill(false); }
  g.bump = g.bump.map(v => Math.max(0, v - dt)); g.sling = g.sling.map(v => Math.max(0, v - dt)); g.heart.hurt = Math.max(0, g.heart.hurt - dt); g.heart.dead = Math.max(0, g.heart.dead - dt);
  if (g.spin > 0) { g.turned += g.spin * dt; g.spin -= dt * 9; if (g.turned - g.spun > Math.PI) { g.spun = g.turned; points(g, 100); say(g, 'turn'); } } foes(g, dt);
  const wait = g.balls.find(b => b.lane && Math.abs(b.vy) < 30 && b.y > 985); if (g.pulling && wait) g.pull = Math.min(1, g.pull + dt * 1.1); else if (g.pull) { if (wait) { wait.vy = -(330 + 530 * g.pull); say(g, 'launch', { v: g.pull }); } g.pull = 0; }
  const n = Math.round(dt / STEP), h = dt / n;
  for (let i = 0; i < n; i++) {
    for (const f of g.fl) { const on = !g.tilted && (f.s > 0 ? g.left : g.right), to = on ? UP : REST, a = f.a; f.a = on ? Math.max(to, a - 19 * h) : Math.min(to, a + 12 * h); f.w = (f.a - a) / h; }
    for (const b of g.balls.slice()) {
      if (b.held) { b.held -= h; if (b.held <= 0) release(g, b); continue; }
      b.vy += G * h; const s = Math.hypot(b.vx, b.vy); if (s > FAST) { b.vx *= FAST / s; b.vy *= FAST / s; } b.x += b.vx * h; b.y += b.vy * h; touch(g, b);
      if (b.lane && b.x < 250) { b.lane = false; if (!g.launched) { g.launched = true; g.save = 12; } }
      if (b.y > 1030 && b.x < 250) drain(g, b);
    }
  }
  if (g.balls.length === 2) { const [a, b] = g.balls, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < R * 2 && d > .01 && !a.held && !b.held) { const nx = dx / d, ny = dy / d, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny, k = (R * 2 - d) / 2; a.x -= nx * k; a.y -= ny * k; b.x += nx * k; b.y += ny * k; if (v < 0) { a.vx += v * nx * .95; a.vy += v * ny * .95; b.vx -= v * nx * .95; b.vy -= v * ny * .95; say(g, 'knock', { v: 100, x: a.x, y: a.y }); } } }
  for (const b of g.balls) { if (b.held || (b.lane && b.y > 980)) { b.still = 0; continue; } const far = Math.hypot(b.x - (b.sx ?? 0), b.y - (b.sy ?? 0)); if (far > 5) { b.sx = b.x; b.sy = b.y; b.still = 0; } else if (!g.left && !g.right) b.still += dt; if (b.still > 2.5) { b.still = 0; b.vx += (random(g) - .5) * 220; b.vy -= 120; g.freed = (g.freed || 0) + 1; say(g, 'nudge', { dir: 0 }); } }
  return g.events;
}
// Somebody to play when nobody is there: the title screen and the tests use it.
export function hands(g, skill = .8) {
  g.pulling = false; const b = g.balls.reduce((a, c) => !a || c.y > a.y ? c : a, null); if (!b) return; if (b.lane && b.y > 985) { g.aim ??= .35 + random(g) * .65; g.pulling = g.pull < g.aim; if (!g.pulling) g.aim = null; }
  let l = false, r = false; for (const c of g.balls) for (const f of g.fl) { if (c.held || c.lane) continue; const along = (c.x - f.x) * f.s, above = f.y + 6 + along * .5 - c.y; if (along > 9 && along < f.len + 6 && above > -8 && above < 22 && c.vy > -80) { const slow = Math.abs(c.vx) < 40 ? 20 : 12 + (f.t ?? 0) * 18; if (along > slow) { f.t = random(g); if (random(g) < skill) f.s > 0 ? l = true : r = true; } } }
  g.press = (g.press || 0); if (l || r) { g.hold = 7; g.hl = l; g.hr = r; } if (g.hold > 0) g.hold--; g.left = g.hold > 0 && g.hl; g.right = g.hold > 0 && g.hr;
}
