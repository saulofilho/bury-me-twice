// The television the game is on, and the corner of the room it stands in.
import { Pix, ASH, BLOOD, DUSK, STONE, BONE, GOLD, tone, bayer, hash, noise, clamp, mix } from './pix.js';
import { skull } from './paint.js';
import { flame } from './things.js';
const INK = [5, 3, 6], paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function layout(w, h) { // where the glass goes; a small window gets a thin case
  const slim = w < 580 || h < 410, s = slim ? 10 : 27, t = slim ? 11 : 20, b = slim ? 29 : 50, ih = h - t - b, iw = Math.min(w - 2 * s, w < h ? w : Math.max(516, Math.round(ih * 1.36)));
  return { slim, s, t, b, w: iw, h: ih, x: Math.floor((w - iw) / 2), y: t };
}
export function makeCrt(W, H, L) {
  const p = new Pix(W, H), x0 = L.x - L.s, x1 = L.x + L.w + L.s, y0 = L.slim ? 0 : 3, y1 = H - (L.slim ? 0 : 12), foot = H - 20, cx = L.x + L.w / 2, cy = L.y + L.h / 2, side = x0;
  // how deep a point is inside the glass; the sides bulge and the corners are round
  const deep = (x, y) => { const nx = (x + .5 - cx) / (L.w / 2), ny = (y + .5 - cy) / (L.h / 2), a = L.w / 2 - 4 * ny * ny - Math.abs(x + .5 - cx), b = L.h / 2 - 4 * nx * nx - Math.abs(y + .5 - cy), r = 15; return a < r && b < r ? r - Math.hypot(r - a, r - b) : Math.min(a, b); };
  // the room: striped paper, a shelf, and what light the picture gives
  p.each(0, 0, W, H, (x, y) => { const d = Math.max(0, x0 - x, x - x1), l = clamp(1 - d / 170) * .13; if (y >= foot) { const v = y - foot; return v < 1 ? DUSK[3] : v < 3 ? DUSK[2] : tone(DUSK, .06 + l + Math.abs(noise(x * .05, y * .7, 4) - .5) * .16, x, y); } const u = x % 24, damp = (noise(x * .03, y * .02, 6) - .5) * .1; if (u < 1) return DUSK[0]; const m = (Math.abs(u - 12) + Math.abs(y % 36 - 18)) / 6; return tone(BLOOD, .055 + l + damp + (m < 1 ? .1 : 0) + (u < 9 && u > 3 ? 0 : .02), x, y, .7); });
  const flames = [];
  if (side >= 58) {
    let y = foot; for (let i = 0; i < 6; i++) { const w = 50, x = Math.round(side / 2 - 25 + (hash(i, 2) - .5) * 9), c = [BLOOD, ASH, DUSK, STONE][i & 3]; y -= 9; p.each(x, y, x + w, y + 9, (u, v) => v === y ? c[4] : v === y + 8 ? INK : u - x > 9 && u - x < 38 && v > y + 1 && v < y + 7 ? (v === y + 4 && hash(u >> 1, i) > .35 ? BONE[1] : BONE[4]) : tone(c, .24, u, v)); }
    skull(p, Math.round(side / 2), y - 15, 12, BONE, null, .12);
    const o = W - side / 2; for (const [dx, h, w] of [[-15, 38, 11], [1, 66, 12], [17, 24, 12]]) { const x = Math.round(o + dx); p.each(x - w / 2, foot - h, x + w / 2, foot, (u, v) => tone(BONE, .82 - (u - x + w / 2) / w * .42 - (v - foot + h) * .004, u, v, .5)); for (let i = 0; i < 6; i++) { const u = x - w / 2 + hash(i, h) * w, l = 6 + hash(i, h, 3) * h * .6; p.line(u, foot - h, u, foot - h + l, BONE[i & 1 ? 5 : 4], 2); } p.line(x - w / 2 - 3, foot - 1, x + w / 2 + 3, foot - 1, BONE[3], 2); p.line(x, foot - h - 3, x, foot - h, INK); flames.push([x, foot - h - 3]); }
    for (const [x, y] of flames) p.each(x - 46, y - 46, x + 46, y + 46, (u, v) => { const k = 1 - Math.hypot(u - x, v - y + 6) / 46, i = (v * W + u) * 4; if (k > 0 && bayer(u, v) < k * .9 && p.d[i] + p.d[i + 1] < 120) return [p.d[i] * 1.35 + 16, p.d[i + 1] * 1.25 + 8, p.d[i + 2] + 2]; return null; });
  }
  // the case: old plastic, darker than the picture
  const R = L.slim ? 7 : 13, edge = (x, y) => { const a = Math.min(x - x0, x1 - 1 - x) + .5, b = Math.min(y - y0, y1 - 1 - y) + .5; return a < R && b < R ? R - Math.hypot(R - a, R - b) : Math.min(a, b); };
  if (!L.slim) for (const s of [-1, 1]) p.each(cx + s * L.w * .34 - 22, y1 - 3, cx + s * L.w * .34 + 22, foot + 10, (x, y) => tone(ASH, .22 - (y - y1) * .008, x, y));
  p.each(x0, y0, x1, y1, (x, y) => {
    const e = edge(x, y); if (e < 0) return null; if (e < 1) return INK; const d = deep(x, y); if (d > 0) return null; const up = y < cy ? 1 : -1, across = Math.abs(x - cx) / L.w > Math.abs(y - cy) / L.h, light = across ? (x < cx ? .05 : -.08) : up * .1;
    if (d > -2) return INK; const lip = L.slim ? 5 : 11; if (d > -lip) return tone(ASH, clamp(.17 - light * .7 + (d < -lip + 1.4 ? .16 : 0) - (hash(x, y) > .93 ? .05 : 0)), x, y, .6); if (d > -lip - 1) return INK;
    if (e < 2.2) return tone(STONE, .5 + (y < y0 + 4 || x < x0 + 3 ? .16 : -.2), x, y, .4); const grime = (noise(x * .06, y * .09, 8) - .5) * .13 + (hash(x, y, 9) > .95 ? -.07 : 0) - clamp((y - y1 + 16) / 16) * .08; return tone(STONE, clamp(.37 + grime + light * .3, .12, .6), x, y, .5);
  });
  p.each(L.x, L.y, L.x + L.w, L.y + L.h, (x, y) => { if (deep(x, y) > 0) p.set(x, y, INK, 0); return null; });
  // the chin: speaker, maker's plate, two knobs and a lamp
  const chin = y1 - (L.slim ? 11 : 18), len = L.slim ? 54 : 104, sx = L.x + (L.slim ? 14 : 20);
  for (let i = 0; i < len; i += 4) p.line(sx + i, chin - (L.slim ? 3 : 7), sx + i, chin + (L.slim ? 3 : 7), INK, 2).line(sx + i + 1, chin - (L.slim ? 3 : 7), sx + i + 1, chin + (L.slim ? 3 : 7), STONE[5]);
  const knob = (x, a, r) => { p.each(x - r - 2, chin - r - 2, x + r + 3, chin + r + 3, (u, v) => { const d = Math.hypot(u - x, v - chin); return d > r + 1.6 ? null : d > r ? INK : tone(ASH, .5 - (u - x + (v - chin) * 1.4) / r * .13 + (Math.sin(Math.atan2(v - chin, u - x) * 12) > 0 && d > r - 2 ? .1 : 0), u, v, .4); }); p.line(x, chin, x + Math.cos(a) * (r - 1), chin + Math.sin(a) * (r - 1), BONE[5], r > 5 ? 2 : 1); }, kr = L.slim ? 4 : 8, kx = L.x + L.w - (L.slim ? 14 : 28); knob(kx, -2.1, kr); knob(kx - kr * 3, -.7, kr);
  const lamp = [Math.round(kx - kr * 5.4), Math.round(chin)]; p.each(cx - 41, chin - (L.slim ? 6 : 9), cx + 41, chin + (L.slim ? 7 : 10), (x, y) => { const v = y - Math.ceil(chin - (L.slim ? 6 : 9)); return v < 1 || x < cx - 40 ? GOLD[4] : v > (L.slim ? 11 : 17) || x > cx + 39 ? GOLD[1] : ASH[1]; });
  if (!L.slim) for (const [x, y] of [[x0 + 9, y0 + 9], [x1 - 10, y0 + 9], [x0 + 9, y1 - 10], [x1 - 10, y1 - 10]]) { p.line(x, y, x, y, INK, 6).line(x, y, x, y, STONE[5], 4).line(x - 1, y + 1, x + 1, y - 1, INK); }
  // glass: every other line a little darker, dark towards the rim, and the window of the room in one corner
  const film = new Pix(L.w, L.h); for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const d = deep(x + L.x, y + L.y); if (d <= 0) continue; const u = x / L.w, v = y / L.h, q = u * 1.2 + v * .55, shine = q > .16 && q < .24 || q > .27 && q < .29, rim = clamp(1 - d / 20); if (shine && v < .36 && y % 2 === 0) film.set(x, y, [226, 232, 220], 11); else film.set(x, y, [3, 2, 5], clamp((y & 1 ? 44 : 0) + rim * rim * 135, 0, 255)); }
  // the picture shines on the rim, in the colour of its floor
  const tint = [DUSK[6], BLOOD[6], ASH[7]].map(c => { const o = new Pix(W, H), lip = L.slim ? 5 : 11; o.each(L.x - 14, L.y - 14, L.x + L.w + 14, L.y + L.h + 14, (x, y) => { const d = -deep(x, y); return d > 1.5 && d < lip - 1 && bayer(x, y) < .62 - d / lip * .6 ? c.map(k => k * .5) : null; }); return o.canvas(); });
  const shell = p.canvas(), veil = film.canvas(), fire = [0, 1, 2, 3].map(f => { const o = new Pix(20, 24); flame(o, 9, 20, f, 1.8); return o.canvas(); });
  return { lamp, flames, plate: [cx, chin], draw(g, screen, t, floor, power, label) {
    g.imageSmoothingEnabled = false; g.fillStyle = '#050306'; g.fillRect(L.x, L.y, L.w, L.h);
    if (power >= 1) g.drawImage(screen, L.x, L.y); else { const w = Math.round(L.w * clamp(power * 3)), h = Math.max(2, Math.round(L.h * clamp((power - .35) / .65) ** 2)); g.drawImage(screen, 0, 0, L.w, L.h, L.x + (L.w - w >> 1), L.y + (L.h - h >> 1), w, h); g.globalAlpha = 1 - power; g.fillStyle = '#fff8cf'; g.fillRect(L.x + (L.w - w >> 1), L.y + (L.h - h >> 1), w, h); g.globalAlpha = 1; }
    g.drawImage(veil, L.x, L.y); g.drawImage(shell, 0, 0); if (power > .5) g.drawImage(tint[floor], 0, 0); label?.(g);
    flames.forEach(([x, y], i) => g.drawImage(fire[Math.floor(t * 8 + i * 1.7) & 3], x - 9, y - 19)); const r = L.slim ? 1 : 2; g.fillStyle = '#050306'; g.fillRect(lamp[0] - r - 1, lamp[1] - r - 1, r * 2 + 3, r * 2 + 3); g.fillStyle = `rgb(${BLOOD[7]})`; g.fillRect(lamp[0] - r, lamp[1] - r, r * 2 + 1, r * 2 + 1); g.fillStyle = `rgb(${GOLD[5]})`; g.fillRect(lamp[0] - r, lamp[1] - r, r, r);
  } };
}
