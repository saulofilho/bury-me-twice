// The castle of the first floor, drawn like a print: there is ink or there is none.
// Shadows are made by the ink giving out. The ink is the stone of the walls, lit by the evening.
import { W } from './table.js';
import { Pix, STONE, DUSK, hash, noise, clamp, mix, rng } from './pix.js';
const DARK = STONE[0], INK = [STONE[3], STONE[4], STONE[5], STONE[6], STONE[8]], GRASS = [STONE[2], DUSK[4], DUSK[5], DUSK[6]];
export function castle(sky) {
  const p = new Pix(W, 360); // drawn apart, then lifted so that the hill shows between the walls
  const ink = (x, y) => INK[hash(x, y, 3) > .86 ? 2 : 3], rough = (x, y, s = 1) => noise(x * .42, y * .42, s) * .62 + hash(x, y, s) * .38;
  const box = (x0, y0, x1, y1, f) => p.each(x0, y0, x1, y1, (x, y) => f(x, y) ? ink(x, y) : DARK), fill = (x0, y0, x1, y1, c = DARK) => p.each(x0, y0, x1, y1, () => c);
  // dark: where the shadow ends. Beside it the ink breaks up, then there are a few loose stones, then it is solid.
  const wall = (x0, y0, x1, y1, dark = x0, brick = .3) => box(x0, y0, x1, y1, (x, y) => {
    if (x === x1 - 1) return false; const d = x - dark - (noise(y * .3, x0) - .5) * 7; if (dark > x0 && d < 0) return hash(x, y, 7) > .965; if (dark > x0 && d < 7 && rough(x, y, 5) > .3 + d * .07) return false;
    const row = Math.floor(y / 4), u = x + (row & 1) * 3, k = hash(Math.floor(u / 6), row, 11); if (k < brick && (y % 4 === 0 || u % 6 === 0)) return false; return rough(x, y, 9) < .8;
  });
  const crown = (x0, y, x1, dark = x0) => { // battlements, a band, and little arches under it
    const n = Math.round((x1 - x0) / 6), s = (x1 - x0) / n; fill(x0, y, x1, y + 14); p.each(x0, y, x1, y + 14, (x, y2) => { const v = y2 - y, u = (x - x0) % s, sh = x < dark && rough(x, y2, 2) > (v < 6 ? .36 : .2); if (sh) return null; if (v < 3) return u < s - 2.4 ? ink(x, y2) : null; if (v < 7) return hash(x, y2, 6) > .93 ? null : ink(x, y2); if (v < 11) return Math.abs(u - s / 2) < (v === 7 ? .9 : 1.7) ? null : ink(x, y2); return v % 2 && Math.abs(u - s / 2) > 1.6 && u > .8 ? ink(x, y2) : null; });
  };
  const pole = (x, y0, y1) => { p.line(x, y0, x, y1, INK[3]); p.set(x, y0, INK[4]); p.line(x - 1, y1 - 3, x + 1, y1 - 3, INK[3]); p.line(x - 1, y1, x + 1, y1, INK[3]); };
  const spire = (x, y0, y1, half, lean = 0) => { // rows of slates, dark on the left
    pole(x, y0 - 11, y0); for (let y = y0; y < y1; y++) { const h = half * ((y - y0) / (y1 - y0)) ** 1.12, a = Math.round(x - h), b = Math.round(x + h + lean * ((y - y0) / (y1 - y0)) ** 2); fill(a, y, b + 1, y + 1); const row = Math.floor((y - y0) / 3); for (let u = a; u <= b; u++) { const at = (u - a) / Math.max(1, b - a), sag = (y - y0 + Math.round(Math.sin(at * 3) * 1.4)) % 3; if (u === a && (y & 3)) p.set(u, y, ink(u, y)); else if (sag !== 0 && (u + (row & 1) * 2) % 4 !== 0 && (at > .46 ? hash(u >> 2, row, 4) > .07 : at > .3 && hash(u >> 1, row, 4) > .6)) p.set(u, y, ink(u, y)); } }
  };
  const lancet = (x, y, w, h, sill = true) => { for (let v = 0; v < h; v++) { const s = Math.min(w / 2, .4 + v * .55); for (let u = -s; u <= s; u++) p.set(x + u, y + v, DARK); } if (sill) { p.line(x - w / 2 - 1, y + h, x + w / 2 + 1, y + h, INK[3]); p.line(x - w / 2 - 1, y + h + 1, x + w / 2, y + h + 1, DARK); } };
  const gable = (x, y0, y1, half, foot, body) => { pole(x, y0 - 12, y0); for (let y = y0; y < y1; y++) { const h = half * (y - y0) / (y1 - y0); for (let u = Math.ceil(-h); u <= h; u++) p.set(x + u, y, h - Math.abs(u) < 1.7 ? INK[3] : h - Math.abs(u) < 3.4 ? DARK : rough(x + u, y, 8) < .82 ? ink(x + u, y) : DARK); } wall(x - body, y1 - 4, x + body + 1, foot, x - body, .1); };

  // the back row
  spire(102, 104, 158, 13); spire(182, 104, 158, 13);
  spire(123, 111, 131, 6); crown(116, 130, 131, 119); wall(118, 142, 129, 172, 120, .1); lancet(124, 146, 3, 7, false);
  p.each(113, 160, 134, 208, (x, y) => { const b = 134 - Math.max(0, y - 176) * .55; if (x > b) return null; const r = Math.floor(y / 4); return y % 4 && (x + (r & 1) * 3) % 6 && hash(x / 6 | 0, r, 2) > .1 ? ink(x, y) : DARK; });
  spire(157, 137, 200, 9, 8);
  // the two gables of the wings, the great gable, and the wall with the gate
  gable(77, 172, 190, 8, 206, 6); lancet(77, 184, 4, 14, false); gable(206, 172, 190, 8, 204, 6); lancet(206, 184, 4, 14, false);
  gable(144, 154, 192, 16, 206, 11); lancet(138.5, 181, 6, 22, false); lancet(149.5, 181, 6, 22, false); p.set(144, 169, DARK); p.line(144, 170, 144, 173, DARK, 2);
  wall(117, 206, 170, 276, 117, .72); crown(117, 203, 170);
  // the gate: a pointed arch of stones, two columns, and a portcullis that is up
  const half = y => y > 251 ? 16 : Math.max(0, Math.sqrt(27.5 ** 2 - (251 - y) ** 2) - 11.5); p.each(122, 222, 167, 277, (x, y) => { const u = Math.abs(x - 144), h = half(y); if (y > 226 && u < h) return DARK; let d = 99; for (let v = -5; v <= 5; v++) { const q = half(y + v); if (y + v > 226) d = Math.min(d, Math.hypot(u - q, v)); } if (d > 5) return null; if (y > 252) return u < 20 && u > 16 ? (y === 253 || y === 255 ? DARK : ink(x, y)) : DARK; const a = Math.atan2(251 - y, u); return d < 1 || d > 4 || (a * 9) % 1 < .24 ? DARK : ink(x, y); });
  for (const [y, n] of [[237, 2], [241, 6]]) for (let x = 144 - n - 2; x <= 146 + n; x++) if (Math.abs(x - 144) < half(y) - 2) p.set(x, y, INK[3]); for (const u of [-7, -3, 1, 5]) for (let v = 236 + Math.abs(u + 1); v < 245; v++) if (Math.abs(u) < half(v) - 2) p.set(144 + u, v, INK[3]);
  // the wings, then the two round towers in front of everything
  wall(62, 214, 87, 268, 64, .3); crown(57, 202, 87); lancet(73, 224, 8, 30); wall(195, 212, 220, 250, 195, .3); crown(194, 199, 224); lancet(203, 219, 6, 21, false); lancet(212, 219, 6, 21, false); p.line(199, 241, 217, 241, DARK);
  wall(86, 168, 118, 276, 98, .16); crown(83, 156, 121, 95); crown(88, 168, 118, 98); lancet(107, 186, 5, 15); lancet(108, 224, 5, 15);
  wall(168, 168, 197, 276, 181, .16); crown(166, 156, 199, 177); crown(170, 168, 197, 181); lancet(188, 186, 5, 15); lancet(189, 224, 5, 15);
  hill(p, (x, y) => INK[hash(x, y, 3) > .86 ? 1 : 2]); sky.put(p, 0, -17);
}
function hill(p, ink) {
  const top = x => 262 + (noise(x * .09, 3) - .5) * 8 + (x < 62 ? (62 - x) * .5 : x > 196 ? Math.abs(x - 226) * .5 - 16 : 8), way = y => [mix(144, 134, clamp((y - 274) / 60)) + Math.sin((y - 274) * .09) * 5, mix(15, 24, clamp((y - 274) / 50))];
  p.each(0, 246, W, 360, (x, y) => { const h = top(x), s = x < 144 ? 1 : -1; if (y < h) return null; const n = noise((x + s * y * .62) * .2, y * .07, 21) * .72 + noise((x + s * y * .7) * .5, y * .2, 22) * .28; return n + (y < h + 3 ? .1 : 0) > .585 && hash(x, y, 23) > .08 ? ink(x, y) : DARK; });
  p.each(90, 273, 200, 360, (x, y) => { const [c, w] = way(y), u = x - c; if (Math.abs(u) > w + (hash(y, 5) - .5) * 4) return null; const row = Math.floor((y + Math.sin(x * .2) * 1.2) / 5), q = x + row * 5 + hash(row, 9) * 6; return (y + Math.round(Math.sin(x * .2) * 1.2)) % 5 === 0 || Math.floor(q) % 11 === 0 || hash(x, y, 12) > .95 ? DARK : ink(x, y); });
  const r = rng(14); for (const [cx, cy, a, b] of [[104, 280, 22, 4], [84, 286, 22, 4], [106, 293, 20, 5], [182, 279, 22, 5], [178, 292, 13, 4]]) { p.each(cx - a - 5, cy - b - 5, cx + a + 6, cy + b + 6, (x, y) => ((x - cx) / (a + 3)) ** 2 + ((y - cy) / (b + 3)) ** 2 < 1 ? DARK : null); for (let i = 0; i < a * 9; i++) { const t = r() * 6.28, q = Math.sqrt(r()), x = cx + Math.cos(t) * a * q, y = cy + Math.sin(t) * b * q, l = 2 + r() * 3; p.line(x, y, x + Math.cos(t) * l, y + Math.sin(t) * l * .8 - 1, GRASS[r() < .16 ? 1 : r() < .2 ? 2 : 3]); } for (let i = 0; i < a; i++) p.set(cx + (r() - .5) * a * 1.5, cy + (r() - .5) * b * 1.4, DARK); }
  for (const x of [91, 98]) { p.each(x - 4, 270, x + 4, 281, (u, v) => u === x - 4 || u === x + 3 || v === 280 ? DARK : v === 273 || v === 277 || (u - x) % 3 === 0 ? DARK : ink(u, v)); }
  const posts = [[163, 285], [166, 298], [160, 313], [168, 328], [158, 344]]; posts.forEach(([x, y], i) => { const n = posts[i + 1]; if (n) for (let k = 0; k <= 16; k++) { const t = k / 16, u = mix(x, n[0], t), v = mix(y - 6, n[1] - 6, t) + Math.sin(t * Math.PI) * 4; p.line(u - 1, v, u + 1, v, DARK, 3); p.set(u, v, k & 1 ? INK[4] : DARK); } }); for (const [x, y] of posts) { p.line(x, y - 8, x, y, DARK, 5); p.line(x, y - 7, x, y, INK[3], 2); p.line(x, y - 9, x, y - 9, INK[4], 3); }
}
