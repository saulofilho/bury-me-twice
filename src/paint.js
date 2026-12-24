// The still picture: three skies, one on top of the other, and the walls between them.
import { W, H, walls, edges, floorOf } from './table.js';
import { Pix, ASH, BLOOD, DUSK, STONE, BONE, GOLD, tone, bayer, hash, noise, fbm, rng, clamp, mix, smooth } from './pix.js';

export function skull(p, cx, cy, r, R = BONE, glow, dark = .0) { // a skull that fits any corner
  const eye = (x, y, s) => ((x - s * .4) / .27) ** 2 + ((y - .12) / .29) ** 2;
  p.each(cx - r - 1, cy - r - 1, cx + r + 2, cy + r * 1.5 + 2, (px, py) => {
    const x = (px - cx) / r, y = (py - cy) / r, top = x * x + (y * 1.08) ** 2, jaw = Math.abs(x) < .6 - Math.max(0, y - 1) * .5 && y > .3 && y < 1.28; if (top > 1 && !jaw) return;
    if (eye(x, y, 1) < 1 || eye(x, y, -1) < 1) return glow ? tone(glow, .95 - Math.min(eye(x, y, 1), eye(x, y, -1)) * .5, px, py) : R[0];
    if (y > .38 && y < .68 && Math.abs(x) < (y - .34) * .5) return R[0]; if (y > .86 && y < 1.16 && (px - Math.round(cx)) % 2 && r > 5) return R[1]; if (Math.abs(y - 1.01) < .5 / r) return R[0];
    const l = top <= 1 ? -.45 * x - .62 * y + .62 * Math.sqrt(1 - Math.min(1, top)) : .1 - x * .5 - (y - .7) * .5; return tone(R, clamp(.5 + l * .55 - dark, .16, 1), px, py, .6);
  });
}
const arch = (p, x, y, w, h, c, rim) => { for (let v = 0; v < h; v++) { const s = v < w ? Math.sqrt(1 - (1 - v / w) ** 2) * w / 2 : w / 2; for (let u = -Math.floor(s); u <= Math.floor(s); u++) p.set(x + u, y + v, typeof c === 'function' ? c(u, v) : c); if (rim) { p.set(x - Math.floor(s) - 1, y + v, rim); p.set(x + Math.floor(s) + 1, y + v, rim); } } if (rim) p.set(x, y - 1, rim); };

// ---- first floor: a burning evening, and a cathedral under the heart
function dusk(p) {
  const r = rng(12), layers = [0, 1, 2, 3, 4].map(k => ({ base: 40 + k * 58, puffs: Array.from({ length: 20 }, () => { const x = r() * 330 - 20; return { x, y: 46 + k * 56 + (x - 144) * (k % 2 ? -.22 : .26) + r() * 26, r: 14 + r() * 26 }; }) }));
  p.each(0, 0, W, 336, (x, y) => {
    let t = .1 + .62 * smooth(20, 330, y + (fbm(x * .02, y * .05, 3) - .5) * 60), R = y < 90 + (fbm(x * .03, y * .06, 9) - .5) * 90 ? STONE : DUSK; if (R === STONE) t *= .8;
    for (const [k, l] of layers.entries()) { let best = 0, nx = 0, ny = 0; for (const c of l.puffs) { const dx = x - c.x, dy = (y - c.y) * 1.35, v = c.r - Math.hypot(dx, dy) + (noise(x * .16, y * .2, k) - .5) * 7; if (v > best) { best = v; nx = dx / c.r; ny = dy / c.r; } } if (best > 0) { t = .1 + k * .085 + clamp(.24 - best * .02, 0, .24) + clamp(ny * .26 + nx * .14 + .06, -.07, .3); R = k < 1 ? STONE : DUSK; } }
    return tone(R, clamp(t * .74, 0, .74), x, y, .9);
  });
  const C = (t, x, y) => tone(STONE, t, x, y, .5);
  const tower = (x, base, w, top, k) => { // body, two rows of windows, cornices, a spire with a cross
    p.each(x - w / 2, top, x + w / 2, base, (px, py) => { const u = (px - x) / w; if ((py - top) % 26 < 2) return C(k + .16, px, py); if ((py - top) % 26 === 2) return C(k - .13, px, py); return C(k - u * .2 - (hash(px >> 2, py >> 2, 5) > .8 ? .07 : 0), px, py); });
    for (let y = top + 7; y < base - 12; y += 26) for (const o of w > 26 ? [-w / 4, w / 4] : [0]) arch(p, Math.round(x + o), y, 5, 15, (u, v) => hash(x, y, o) > .45 ? tone(DUSK, .9 - v * .03, u + x, v) : STONE[0], C(k + .2, x, y));
    const h = w * 1.9; for (let v = 0; v < h; v++) { const s = w / 2 * v / h; for (let u = -s; u <= s; u++) p.set(x + u, top - h + v, C(k + (u < -s * .2 ? .13 : u > s * .5 ? -.13 : 0) - (v % 6 === 0 ? .1 : 0), x + u, v)); if (v % 7 === 3) { p.set(x - s - 1, top - h + v, C(k + .1, 0, 0)); p.set(x + s + 1, top - h + v, C(k - .1, 0, 0)); } }
    p.line(x, top - h - 8, x, top - h, STONE[1]).line(x - 2, top - h - 5, x + 2, top - h - 5, STONE[1]); for (const s of [-1, 1]) for (let v = 0; v < 10; v++) for (let u = 0; u <= v / 4; u++) p.set(x + s * w / 2 + u * -s, top - 9 + v, C(k, u, v));
  };
  tower(20, 330, 22, 252, .2); tower(258, 330, 26, 236, .2); tower(82, 330, 24, 232, .25); tower(182, 330, 26, 224, .25); tower(110, 330, 20, 206, .32); tower(154, 330, 20, 206, .32); tower(132, 330, 30, 218, .37);
  p.each(100, 264, 166, 330, (x, y) => { const d = Math.hypot(x - 132, y - 282); return d < 13 ? (d > 11 ? C(.6, x, y) : (Math.abs(Math.sin(Math.atan2(y - 282, x - 132) * 4)) < .24 || Math.abs(d - 6) < .7) ? STONE[1] : tone(d < 6 ? GOLD : DUSK, .72 - d * .02, x, y)) : null; });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI / 2; p.set(132 + s * (17 + i * 3 + Math.sin(t) * 24), 330 - Math.cos(t) * (52 - i * 10), C(.45 - i * .08, a, i)); }
}

// ---- second floor: red fog between black trees
export function tree(p, x, base, h, w, col, lit, r, side = 1) {
  const limb = (x, y, a, l, w, d) => { let px = x, py = y; const n = Math.max(3, l / 5); for (let i = 0; i < n; i++) { a += (r() - .5) * .34 - (d ? Math.cos(a) * .06 : 0); const nx = px + Math.cos(a) * l / n, ny = py + Math.sin(a) * l / n, u = mix(w, w * .55, i / n); p.line(px, py, nx, ny, col, u, u * .95); if (u > 3 && lit) p.line(px + side * u * .4, py, nx + side * u * .4, ny, lit, 1); px = nx; py = ny; if (d < 3 && i > (d ? 1 : n * .38) && r() < [7, 3.4, 2][d] / n) limb(px, py, a + (r() < .5 ? -1 : 1) * (.5 + r() * .6), l * [.36, .5, .5][d] * (.7 + r() * .5), u * .6, d + 1); } };
  limb(x, base, -Math.PI / 2, h, w, 0); for (const s of [-1, 1]) p.line(x, base - w, x + s * w * 1.3, base + 2, col, w * .7, 1);
}
function woods(p) {
  p.each(0, 306, W, 690, (x, y) => { const d = Math.hypot((x - 150) / 150, (y - 500) / 170), f = fbm(x * .013 + 4, y * .045, 21), t = .6 - d * .42 + (f - .5) * .55; if (y < 336 && bayer(x, y) > (y - 306) / 30) return null; return tone(BLOOD, clamp(t, .1, .66), x, y, .9); });
  const r = rng(41); for (let i = 0; i < 13; i++) tree(p, 8 + i * 23 + r() * 10, 600 + r() * 10, 150 + r() * 70, 4 + r() * 2, BLOOD[4], null, r);
  p.each(0, 500, W, 690, (x, y) => { const f = fbm(x * .02, y * .08, 33), a = smooth(500, 600, y) * f * 1.3; return bayer(x, y) < a - .25 ? BLOOD[y > 600 ? 3 : 4] : null; });
  for (let i = 0; i < 7; i++) tree(p, 26 + i * 40 + r() * 14, 616 + r() * 8, 190 + r() * 50, 8 + r() * 3, BLOOD[2], BLOOD[3], r, i < 3 ? 1 : -1);
  for (const [x, w, s] of [[92, 15, 1], [262, 17, -1]]) tree(p, x, 634, 250, w, BLOOD[1], BLOOD[3], r, s);
  p.each(0, 590, W, 690, (x, y) => { const g = 606 + (noise(x * .05, 2) - .5) * 16; if (y < g) return null; const t = .22 - (y - g) * .004 + (hash(x, y, 3) > .93 ? .1 : 0) + (y < g + 2 ? .12 : 0); return tone(BLOOD, clamp(t, .04, 1), x, y); });
  for (let i = 0; i < 90; i++) { const x = r() * W, y = 606 + (noise(x * .05, 2) - .5) * 16; p.line(x, y + 1, x + (r() - .5) * 5, y - 2 - r() * 5, BLOOD[r() < .3 ? 3 : 1]); }
}

// ---- third floor: ash, a moon and a hill full of people
export function stone(p, x, y, w, h, k, R = ASH) { p.each(x - w / 2, y - h, x + w / 2, y, (px, py) => { const u = px - x + .5, v = py - (y - h); if (v < w / 2 && Math.hypot(u, w / 2 - v) > w / 2) return; const e = u < -w / 2 + 1.5 || v < 1.5; return tone(R, k + (e ? .2 : 0) - (u > w / 2 - 2 ? .1 : 0) - (hash(px, py, 8) > .86 ? .08 : 0), px, py, .4); }); if (w > 8) { p.line(x, y - h + 4, x, y - 5, R[1]).line(x - 2, y - h + 7, x + 2, y - h + 7, R[1]); } }
const cross = (p, x, y, h, c, w = 1.5) => { const t = (hash(x, y) - .5) * .3; p.line(x, y, x + t * h, y - h, c, w).line(x + t * h * .7 - h * .28, y - h * .68, x + t * h * .7 + h * .28, y - h * .68 + t * 2, c, w); };
const MOON = [[-16, -14, 10], [12, -22, 6], [17, 4, 12], [-22, 14, 7], [-3, 21, 8], [1, 2, 4], [28, -14, 4], [-32, -3, 4]];
function yard(p) {
  p.each(0, 652, W, H, (x, y) => {
    if (y < 684 && bayer(x, y) > (y - 652) / 32) return null; const d = Math.hypot(x - 122, y - 762), c = fbm(x * .011, y * .05, 51);
    if (d < 45) { let s = .72 - (x - 122 + y - 762) * .0026 - smooth(36, 45, d) * .1 + (fbm(x * .11, y * .11, 61) - .5) * .22; for (const [u, v, q] of MOON) { const k = Math.hypot(x - 122 - u, y - 762 - v) / q; if (k < 1) s -= .13 * (k < .8 ? 1 : .2); else if (k < 1.2) s += .06; } const band = smooth(.5, .6, fbm(x * .02 + fbm(x * .05, y * .1, 72), y * .1, 71)); return tone(ASH, clamp(s - band * .2, .3, .84), x, y, .8); }
    return tone(ASH, clamp(.36 - (d - 45) * .0022 + (c - .5) * .34, .1, .46), x, y, 1);
  });
  const r = rng(8), hill = (x, k) => [842, 862, 886][k] + (noise(x * .018 + k * 7, k) - .5) * [44, 30, 18][k] + Math.abs(x - 131) * [.03, .02, 0][k];
  for (const k of [0, 1, 2]) {
    const col = ASH[[3, 2, 1][k]], n = [22, 13, 8][k]; for (let i = 0; i < n; i++) { const x = 16 + r() * 232, y = hill(x, k) + 3, s = [1, 1.6, 2.2][k]; r() < .55 ? cross(p, x | 0, y, (6 + r() * 5) * s, col, s) : stone(p, x | 0, y, Math.round(5 * s), Math.round((6 + r() * 3) * s), [.33, .24, .16][k]); }
    p.each(0, 800, W, H, (x, y) => { const h = hill(x, k); if (y < h) return null; return tone(ASH, clamp([.33, .23, .16][k] + (y < h + 2 ? .12 : 0) - (y - h) * .0016 - (hash(x, y, k) > .94 ? .07 : 0), 0, 1), x, y, .5); });
  }
  tree(p, 226, 872, 96, 7, ASH[1], ASH[4], rng(6), -1); tree(p, 26, 880, 80, 6, ASH[1], ASH[4], rng(17), 1);
  for (let i = 0; i < 160; i++) { const x = 14 + r() * 234, y = 880 + r() * 90; p.line(x, y, x + (r() - .5) * 4, y - 2 - r() * 5, ASH[r() < .25 ? 4 : 2]); }
  p.each(12, 960, 250, H, (x, y) => { const e = 978 + (noise(x * .12, 4) - .5) * 16 + Math.abs(x - 131) * .1; return y > e ? tone(BLOOD, clamp(.3 - (y - e) * .012 + (y < e + 2 ? .25 : 0) + (noise(x * .3, y * .3, 5) - .5) * .2, 0, 1), x, y) : null; });
}

// ---- walls
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [u, v] = p[j]; if (b > y !== v > y && x < (u - a) * (y - b) / (v - b) + a) c = !c; } return c; };
function brick(x, y, w, h) { const row = Math.floor(y / h), u = x + (row & 1) * w / 2, col = Math.floor(u / w), fx = u - col * w, fy = y - row * h; return { gap: fx < 1 || fy < 1, lit: fx < 2 || fy < 2, id: hash(col, row, 91) }; }
function flesh(x, y) { const n = fbm(x * .09, y * .09, 81, 3), v = Math.abs(noise(x * .1 + n * 2, y * .14, 82) - .5); return .34 + n * .34 - (v < .05 ? .2 : 0) + (noise(x * .45, y * .45, 83) > .72 ? .16 : 0); }
export const isFlesh = (x, y) => fbm(x * .03, y * .03, 88, 3) + smooth(560, 640, y) * .3 - smooth(700, 830, y) * .34 - smooth(560, 500, y) * .3 > .56 && y < 820 && y > 540;
export function table() {
  const p = new Pix(W, H); dusk(p); woods(p); yard(p); const solid = new Uint8Array(W * H), all = walls.map(w => ({ ...w, e: edges(w.p), y0: Math.min(...w.p.map(q => q[1])), y1: Math.max(...w.p.map(q => q[1])) }));
  for (const [k, w] of all.entries()) for (let y = Math.max(0, w.y0 | 0); y < Math.min(H, w.y1 + 1); y++) for (let x = 0; x < W; x++) if (inside(w.p, x + .5, y + .5)) solid[y * W + x] = k + 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!solid[y * W + x]) for (const [s, k] of [[2, .55], [5, .72]]) if (y >= s && x >= s && solid[(y - s) * W + x - (s >> 1)]) { p.dim(x, y, k); break; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const w = all[solid[y * W + x] - 1]; if (!w) continue; let d = 99, nx = 0, ny = 0; for (const [a, b] of w.e) { if (Math.min(a[1], b[1]) > y + 30 || Math.max(a[1], b[1]) < y - 30 || (a[0] < 0 && b[0] < 0) || (a[0] > 290 && b[0] > 290) || (Math.abs(a[0] - 144) + Math.abs(b[0] - 144) < .1) || (a[1] < 0 && b[1] < 0) || (a[1] > H && b[1] > H)) continue; const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x + .5 - a[0]) * dx + (y + .5 - a[1]) * dy) / (dx * dx + dy * dy)), ox = a[0] + dx * t - x - .5, oy = a[1] + dy * t - y - .5, q = Math.hypot(ox, oy); if (q < d) { d = q; nx = ox / (q || 1); ny = oy / (q || 1); } }
    if (w.id === 'cabin') { p.set(x, y, cabin(x, y, d)); continue; }
    const l = -nx * .5 - ny * .8, fl = isFlesh(x, y) && w.id !== 'lane' && w.id !== 'guide', edge = y < 322 + noise(x * .2, 1) * 16 ? 0 : y < 676 + noise(x * .2, 2) * 16 ? 1 : 2, R = fl || edge === 1 ? BLOOD : edge ? ASH : STONE; let t;
    if (d < 1.2) t = .5 + l * .34; else if (d < 5) t = .3 + l * .3 * (1 - (d - 1) / 5) + (fl ? flesh(x, y) - .5 : 0) * .5; else if (d < 6.2 && !fl) t = .05;
    else if (fl) t = flesh(x, y) - .14; else if (edge === 0) { const b = brick(x, y, 22, 11); t = b.gap ? .06 : .2 + b.id * .13 + (b.lit ? .08 : 0) - (noise(x * .3, y * .3, 7) > .7 ? .07 : 0); } else if (edge === 1) { const b = Math.abs(noise(x * .22 + noise(x * .05, y * .05, 4) * 3, y * .035, 14) - .5); t = b < .08 ? .03 : .12 + b * .3; } else { const b = brick(x, y, 16, 8); t = b.gap ? .05 : .17 + b.id * .12 + (b.lit ? .07 : 0) - (noise(x * .3, y * .3, 7) > .7 ? .06 : 0); }
    if (edge === 1 && !fl) t = Math.min(t, d < 1.2 ? .56 : .34); p.set(x, y, tone(R, clamp(t), x, y, .55));
  }
  // things carved into the walls, and things that grow on them
  const put = (x, y, r, R, g, k) => solid[(y | 0) * W + x] && skull(p, x, y, r, R, g, k); put(30, 318, 11, STONE, null, .16); put(252, 306, 12, STONE, null, .16); put(53, 312, 7, STONE, null, .2); put(225, 312, 7, STONE, null, .2); put(16, 26, 13, STONE, null, .18); put(271, 26, 13, STONE, null, .18); put(24, 662, 11, BLOOD, GOLD, .2); put(264, 662, 11, BLOOD, GOLD, .2); put(50, 656, 8, BLOOD, null, .24); put(239, 652, 8, BLOOD, null, .24);
  const r = rng(77); for (let i = 0; i < 150; i++) { const x = 8 + r() * 272 | 0, y = [310, 654][i & 1] + r() * 90 | 0; if (solid[y * W + x] && y + 1 < H && !solid[(y + 1) * W + x]) { const n = 5 + r() * 26; let u = x; for (let v = 0; v < n; v++) { u += (r() - .5) * .9; if (solid[(y + v + 1) * W + (u | 0)]) break; p.set(u, y + v, (y < 500 ? STONE : BLOOD)[v > n - 4 ? 4 : 3 - (v & 1)]); if (v < n * .5) p.set(u + 1, y + v, (y < 500 ? STONE : BLOOD)[2]); } } }
  for (const [x, y] of [[36, 640], [262, 700], [30, 700], [8, 560], [66, 668], [281, 590]]) if (solid[y * W + x]) eye(p, x, y, 5);
  return { p, solid };
}
export function eye(p, x, y, r, look = [0, 0], R = GOLD) { p.each(x - r - 1, y - r, x + r + 2, y + r + 1, (px, py) => { const u = (px - x) / r, v = (py - y) / (r * .72); if (Math.abs(v) > 1 - u * u) return Math.abs(v) < 1.35 - u * u ? BLOOD[1] : null; const d = Math.hypot(px - x - look[0], py - y - look[1]) / r; return d < .22 ? BLOOD[0] : d < .55 ? tone(R, .8 - d * .5, px, py) : tone(BONE, .9 - Math.abs(u) * .4, px, py); }); }
function cabin(x, y, d) {
  const slope = 442 + (x - 12) * .517; if (x > 57 && y >= 478) return DUSK[1]; if (y < slope + 13) { const v = y - slope, row = Math.floor(v / 4), u = x + (row & 1) * 3; return v < 1 ? BLOOD[6] : v > 11 ? BLOOD[0] : tone(DUSK, .3 - row * .05 + (v % 4 < 1 ? .1 : 0) - (u % 6 < 1 ? .14 : 0) + hash(u / 6 | 0, row) * .07, x, y); }
  if (x > 19 && x < 37 && y > 486 && y < 506) { if (x < 21 || x > 35 || y < 488 || y > 504 || x === 28 || y === 496) return DUSK[1]; return tone(BLOOD, .92 - Math.hypot(x - 28, y - 498) * .03, x, y); }
  if (d < 1.1) return DUSK[4]; const v = y % 6, k = hash(y / 6 | 0, 4); return tone(DUSK, (v < 1 ? .04 : .2 + k * .1 + (v < 2 ? .08 : 0)) - (hash((x + k * 40) / 17 | 0, y / 6 | 0) > .8 ? .06 : 0) + smooth(26, 8, Math.hypot(x - 28, y - 497)) * .16, x, y, .5);
}
// what is outside the table: more of the same, but further away
export function beyond(w, h) {
  const p = new Pix(w, h), r = rng(5); p.each(0, 0, w, h, (x, y) => tone(y + (bayer(x, y) - .5) * 90 < h * .4 ? DUSK : y < h * .72 ? BLOOD : ASH, clamp(.09 + (fbm(x * .008, y * .03, 7) - .5) * .28, 0, .24), x, y));
  for (let i = 0; i < w / 26; i++) tree(p, i * 26 + r() * 20, h * .72 + r() * 20, 170 + r() * 90, 6 + r() * 7, BLOOD[0], BLOOD[2], r, i & 1 ? 1 : -1);
  p.each(0, h * .7, w, h, (x, y) => { const g = h * .73 + (noise(x * .02, 1) - .5) * 24; return y > g ? tone(ASH, clamp(.13 - (y - g) * .001 + (y < g + 2 ? .1 : 0)), x, y) : null; });
  for (let i = 0; i < w / 14; i++) { const x = r() * w | 0, y = h * (.76 + r() * .2) | 0; r() < .5 ? cross(p, x, y, 12 + r() * 16, ASH[2], 2) : stone(p, x, y, 11 + (r() * 6 | 0), 14 + (r() * 10 | 0), .2); }
  return p;
}
