// Pixels, palettes, noise and dither. Everything on screen is painted with these.
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ramp = s => s.split(' ').map(h => rgb('#' + h));
export const ASH = ramp('050407 0b0a10 14121b 201d29 302c3b 474353 696575 98939c cbc4bd f2eadb');
export const BLOOD = ramp('080205 160409 2a070d 470b13 6d1118 981b1d c4301f e6602b f79a45 ffd484');
export const DUSK = ramp('14100e 231a15 38291e 523a27 734e2f 9a6238 c57d41 e59b52 f6bf74 ffe3a6');
export const STONE = ramp('0b0a08 17150f 27241a 3b3728 544e39 716a4e 948b67 b8ae86 d9d0aa f5efd2');
export const BONE = ramp('1a1214 3a2a2a 66504a 9a8170 c9b195 ecdcbb fffbe6');
export const GOLD = ramp('1c0f08 47260e 7c4814 b8781f e6ac3a ffdf7c fff8cf');
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
export const bayer = (x, y) => B4[(y & 3) * 4 + (x & 3)];
export const tone = (r, t, x, y, amount = .8) => r[clamp(Math.floor(t * (r.length - 1) + .5 + (bayer(x, y) - .5) * amount), 0, r.length - 1)];
export const hash = (x, y = 0, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j, s), hash(i + 1, j, s), a), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b); };
export const fbm = (x, y, s = 0, n = 4) => { let v = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { v += noise(x, y, s + i) * a; t += a; a /= 2; x *= 2; y *= 2; } return v / t; };
export const rng = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 255) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  dim(x, y, k) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] *= k; this.d[i + 1] *= k; this.d[i + 2] *= k; }
  each(x0, y0, x1, y1, f) { for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, x1); x++) { const c = f(x, y); if (c) this.set(x, y, c); } return this; }
  line(x0, y0, x1, y1, c, w0 = 1, w1 = w0) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) || 1; for (let i = 0; i <= n; i++) { const t = i / n, x = mix(x0, x1, t), y = mix(y0, y1, t), w = mix(w0, w1, t); if (w <= 1.4) this.set(x, y, c); else for (let v = -w / 2; v <= w / 2; v += .5) for (let u = -w / 2; u <= w / 2; u += .5) if (u * u + v * v <= w * w / 4) this.set(x + u, y + v, c); } return this; }
  outline(c) { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.has(x, y) && (this.has(x - 1, y) || this.has(x + 1, y) || this.has(x, y - 1) || this.has(x, y + 1))) add.push([x, y]); for (const [x, y] of add) this.set(x, y, c); return this; }
  put(o, x, y) { for (let v = 0; v < o.h; v++) for (let u = 0; u < o.w; u++) if (o.has(u, v)) { const i = (v * o.w + u) * 4; this.set(x + u, y + v, [o.d[i], o.d[i + 1], o.d[i + 2]]); } return this; }
  map(f) { const o = new Pix(this.w, this.h); for (let i = 0; i < this.d.length; i += 4) if (this.d[i + 3]) { const c = f([this.d[i], this.d[i + 1], this.d[i + 2]]); o.d.set([c[0], c[1], c[2], this.d[i + 3]], i); } return o; }
  mirror() { const o = new Pix(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = (y * this.w + x) * 4; o.d.set(this.d.subarray(i, i + 4), (y * this.w + this.w - 1 - x) * 4); } return o; }
  clear() { this.d.fill(0); return this; }
  canvas(c = this.c) { if (!c) { c = document.createElement('canvas'); c.width = this.w; c.height = this.h; } this.c = c; (this.g ??= c.getContext('2d')).putImageData(this.i ??= new ImageData(this.d, this.w, this.h), 0, 0); return c; }
}
export const art = (rows, key) => { const l = rows.replace(/^\n|\n$/g, '').split('\n'), p = new Pix(Math.max(...l.map(r => r.length)), l.length); l.forEach((r, y) => [...r].forEach((ch, x) => key[ch] && p.set(x, y, key[ch]))); return p; };
