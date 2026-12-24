// The table, in pixels: 288 wide, 1040 deep, three floors. y goes down.
// Walls are closed shapes. The ball bounces off their edges and the painter fills them in.
export const W = 288, H = 1040, R = 6;
const curve = (cx, cy, rx, ry, a, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
const flip = (list, axis) => list.map(([x, y]) => [axis * 2 - x, y]);

const left = [[-20, -20], [144, -20], ...curve(144, 120, 132, 108, 270, 180, 28), [12, 266], [80, 297], [80, 316],
  ...curve(80, 420, 68, 104, 270, 180), [12, 590], [112, 641], [112, 660], ...curve(112, 760, 100, 100, 270, 180), [12, 1060], [-20, 1060]];
const right = [[308, -20], [144, -20], ...curve(144, 120, 132, 108, 270, 360, 28), [276, 250], [176, 297], [176, 316],
  ...curve(176, 420, 100, 104, 270, 360), [276, 606], [208, 641], [208, 660], ...curve(208, 760, 68, 100, 270, 360), [276, 1060], [308, 1060]];
const guide = [[28, 894], [29.5, 892], [31, 894], [31, 934], [80, 961], [78, 975], [28, 948]];
const sling = [[48, 884], [48, 924], [76, 940]];

export const walls = [
  { id: 'left', p: left }, { id: 'right', p: right },
  { id: 'guide', p: guide }, { id: 'guide', p: flip(guide, 131) },
  { id: 'lane', p: [[250, 774], [253, 770], [256, 774], [256, 1060], [250, 1060]] }, { id: 'floor', p: [[256, 1000], [276, 1000], [276, 1060], [256, 1060]] },
  { id: 'cabin', p: [[12, 442], [70, 472], [70, 478], [58, 480], [58, 490], [46, 490], [46, 522], [58, 522], [58, 527], [12, 546]] },
];
export const slings = [sling, flip(sling, 131)].map((p, i) => ({ p, face: [p[0], p[2]], out: i ? [-.894, -.447] : [.894, -.447] }));
export const gate = { a: [253, 771], b: [276, 751], n: [-.656, -.755] };
export const door = { a: [58, 490], b: [58, 522] };

// angles: rest and up, measured from straight out towards the middle, down is positive
const pair = (y, a, b, len, open) => [{ x: a, y, s: 1, len, open }, { x: b, y, s: -1, len, open }];
export const flippers = [...pair(304, 84, 172, 33, true), ...pair(648, 116, 204, 33, true), ...pair(968, 84, 178, 37, false)];
export const REST = .5, UP = -.5;

export const bumpers = [
  { k: 'saint', x: 58, y: 168, r: 13 }, { k: 'saint', x: 226, y: 160, r: 13 },
  { k: 'eye', x: 212, y: 424, r: 14 }, { k: 'eye', x: 242, y: 466, r: 14 }, { k: 'eye', x: 194, y: 474, r: 14 },
  { k: 'skull', x: 196, y: 778, r: 11 }, { k: 'skull', x: 223, y: 818, r: 11 },
];
export const heart = { x: 144, y: 92, r: 23 };
// five stones on a slope, so nothing can go to sleep on top of them
export const tombs = [0, 1, 2, 3, 4].map(i => { const x = 34 + 17 * i, y = 786 + 6 * i, t = 6 / 17; return { x, y, p: [[x - 7, y - 5 - 7 * t], [x + 7, y - 5 + 7 * t], [x + 7, y + 5 + 7 * t], [x - 7, y + 5 - 7 * t]] }; });
const plate = (x, y, s) => ({ x, y, s, p: [[x, y - 7], [x + 4 * s, y - 6], [x + 4 * s, y + 6], [x, y + 7]] });
export const candles = [plate(12, 210, 1), plate(12, 234, 1), plate(276, 194, -1), plate(276, 218, -1)];
export const sigils = [plate(276, 520, -1), plate(276, 542, -1), plate(276, 564, -1)];
export const grave = { x: 44, y: 746, r: 8 };
export const cellar = { x: 51, y: 506 };
export const spinner = { x: 104, y: 372, w: 15 };
export const start = { x: 266, y: 994 };

export const edges = p => p.map((a, i) => [a, p[(i + 1) % p.length]]).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > .01);
export const segments = walls.flatMap(w => edges(w.p).filter(([a, b]) => { const out = v => v[0] <= -20 || v[0] >= 308 || v[1] <= -20 || v[1] >= 1060; return !(out(a) || out(b)) || (a[0] === b[0] && a[0] > 0 && a[0] < 288); }).map(([a, b]) => ({ a, b, id: w.id })));
export const floorOf = y => y < 306 ? 0 : y < 650 ? 1 : 2;
