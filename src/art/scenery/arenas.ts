/**
 * The hero duel: one place per map, late in the day and much more serious than the battle.
 * The light always stands low in the middle, behind the fighters: it falls on both faces, throws both
 * shadows outwards, and keeps a pale, quiet space behind them so dark and bright outfits both stand out.
 * Units: a hero is 300 tall, y = 0 is the line the heroes stand on.
 */
import type { Ctx, MapId } from '../kit.ts';
import { DAYLIGHT, Painter, alpha, blobs, curve, oval, poly, rect, seeded, type P2 } from './paint.ts';
import { canopy, cloudBank, crag, lightning, pagoda, streak, torii, tower } from './props.ts';
import { moon, sign, volcanoCone } from './maps.ts';

/** Units to pixels. Scenery grows with the height, and always reaches both edges. */
export const arenaScale = (width: number, ground: number) => Math.max(ground / 640, width / 1900);
interface View { hw: number; up: number; down: number }

/** For the heroes: edge light from the middle, and the colour of their long shadow. */
export const ARENA_LIGHT: Record<MapId, { rim: string; shadow: string }> = {
  blossom: { rim: '#ffe9bd', shadow: '#2a1636' },
  volcano: { rim: '#ffd489', shadow: '#1e0d18' },
  rooftop: { rim: '#ffc9f0', shadow: '#0d0a26' },
};

export function drawArena(ctx: Ctx, map: MapId, width: number, height: number, ground: number): void {
  const k = arenaScale(width, ground);
  const v: View = { hw: width / 2 / k + 2, up: ground / k + 2, down: (height - ground) / k + 2 };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.translate(width / 2, ground);
  ctx.scale(k, k);
  ({ blossom: shrine, volcano: caldera, rooftop: helipad })[map](new Painter(ctx, DAYLIGHT), v);
  vignette(ctx, v, ARENA_LIGHT[map].shadow);
  ctx.restore();
}
/** Darker corners pull the eye to the fighters. */
function vignette(c: Ctx, v: View, col: string): void {
  const y = -v.up * 0.42;
  const r = Math.hypot(v.hw, v.up);
  const g = c.createRadialGradient(0, y, r * 0.5, 0, y, r * 1.12);
  g.addColorStop(0, alpha(col, 0));
  g.addColorStop(1, alpha(col, 0.62));
  c.fillStyle = g;
  c.fillRect(-v.hw, -v.up, v.hw * 2, v.up + v.down);
}
const sky = (p: Painter, v: View, stops: readonly (readonly [number, string])[]) => p.sky(-v.hw, -v.up, v.hw * 2, v.up, stops);
const across = (v: View, y: number, h: number) => rect(-v.hw, y, v.hw * 2, h);

/** Paving that runs towards a point behind the middle. */
function paving(p: Painter, v: View, back: number, k: { stone: string; light: string; dark: string; joint: string }, seed: number, cell: number): void {
  p.fill(across(v, back, v.down - back), k.stone);
  const rows = [back];
  for (let h = cell * 0.2; rows[rows.length - 1] < v.down; h *= 1.36) rows.push(rows[rows.length - 1] + h);
  const f = (y: number) => cell * (0.55 + (y - back) / 210);
  const rnd = seeded(seed);
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, b] = [rows[i], rows[i + 1]];
    const shift = i % 2 ? 0.5 : 0;
    const n = Math.ceil(v.hw / f(a)) + 1;
    for (let j = -n; j <= n; j++) {
      const q = [(j + shift) * f(a), (j + 1 + shift) * f(a), (j + 1 + shift) * f(b), (j + shift) * f(b)];
      const r = rnd();
      if (r < 0.5) p.fill(poly([[q[0], a], [q[1], a], [q[2], b], [q[3], b]]), r < 0.25 ? k.light : k.dark, 0.75);
      p.line(poly([[q[0], a], [q[3], b]], true), k.joint, 1.4 + i * 0.35);
    }
    p.line(poly([[-v.hw, a], [v.hw, a]], true), k.joint, 1.2 + i * 0.4);
  }
}

// ---------------------------------------------------------------- the old shrine, last light

function shrine(p: Painter, v: View): void {
  sky(p, v, [[0, '#251a47'], [0.34, '#643a78'], [0.62, '#cf7391'], [0.82, '#ffc394'], [1, '#fff0c8']]);
  const sun = [0, -250, 205] as const;
  p.halo(sun[0], sun[1], 760, '#ffdf9f', 0.75);
  for (const [q, a] of [[1.72, 0.13], [1.4, 0.17], [1.17, 0.26]]) p.shine(oval(sun[0], sun[1], sun[2] * q), '#fff3cf', a);
  p.shine(oval(...sun), '#fffae6');
  for (const [x, y, w, h, a, b] of [[-560, -470, 460, 40, '#8d538c', '#5d3a77'], [610, -520, 480, 44, '#84508a', '#573774'], [-160, -404, 330, 20, '#c57a9b', '#985a8d'], [420, -330, 360, 24, '#d98c9c', '#ab678f'], [-700, -300, 320, 22, '#d3869c', '#a4628e']] as const) streak(p, x, y, w, h, a, b);
  p.shine(curve([[-300, -196, 1], [-90, -210], [120, -203], [330, -190, 1], [110, -190], [-120, -188]]), '#f2a89b', 0.85);
  // mountains, one behind the other in the haze
  p.cel(curve([[-1100, 10, 1], [-820, -150], [-640, -238], [-560, -214], [-430, -120], [-250, -78], [0, -46], [250, -84], [450, -140], [590, -216], [700, -190], [880, -120], [1100, 10, 1]]), '#d695a1', '#b67799', { off: 16 });
  p.cel(curve([[-1100, 10, 1], [-900, -112], [-620, -128], [-400, -66], [-160, -40], [200, -44], [460, -76], [700, -136], [940, -96], [1100, 10, 1]]), '#a9688f', '#865083', { off: 12 });
  pagoda(p, -470, -62, 1.12, { wall: '#7a4c7d', wallDark: '#5f3a6e', roof: '#54336a', roofDark: '#3f2658', light: '#ffd98a' });
  p.sky(-v.hw, -150, v.hw * 2, 150, [[0, alpha('#ffe6bf', 0)], [1, alpha('#ffe6bf', 0.72)]]);
  // hedges and small far cherry trees
  const rnd = seeded(12);
  for (let x = -1000; x < 1000; x += 64) canopy(p, [[x, -54 - rnd() * 14 - Math.abs(x) * 0.03, 46, 24]], { leaf: '#c26d96', leafDark: '#94507f', leafLight: '#e59bb0' }, 5 + Math.abs(x));
  torii(p, 0, -34, 500, 430, { post: '#8c2f4c', postDark: '#571c3f', roof: '#3c2450', roofDark: '#28173c', plate: '#e8b04f', hi: '#e77a70' });
  rope(p, 0, -34 - 430 * 0.72 + 46, 238);
  // courtyard
  paving(p, v, -40, { stone: '#8d6f8b', light: '#a5849a', dark: '#7b5f80', joint: '#5c4468' }, 21, 150);
  p.halo(0, -10, 760, '#ffe3b0', 0.85, 0.16);
  p.shine(poly([[-120, -40], [120, -40], [330, v.down], [-330, v.down]]), '#ffe9c4', 0.16);
  fence(p, -1, v);
  fence(p, 1, v);
  for (const s of [-1, 1]) { stoneLantern(p, s * 392, -14, 1.1); oldCherry(p, s * 742, -6, s); }
  petalDrift(p, v);
}
function rope(p: Painter, x: number, y: number, w: number): void {
  const path = curve([[x - w, y - 34], [x - w * 0.5, y + 4], [x, y + 16], [x + w * 0.5, y + 4], [x + w, y - 34]], true);
  p.line(path, '#6d4a52', 17);
  p.line(path, '#e6cf9f', 11);
  for (let i = -9; i <= 9; i++) { const q = i / 9.6; const yy = y + 16 - 50 * q * q; p.line(poly([[x + q * w - 4, yy - 5], [x + q * w + 4, yy + 5]], true), '#a98758', 2.4); }
  for (const q of [-0.66, -0.22, 0.22, 0.66]) {
    const a = x + q * w;
    const b = y + 20 - 50 * q * q;
    p.cel(poly([[a - 3, b], [a + 11, b], [a + 5, b + 17], [a + 17, b + 17], [a + 9, b + 36], [a + 20, b + 36], [a - 1, b + 60], [a + 3, b + 41], [a - 8, b + 41], [a - 1, b + 22], [a - 10, b + 22]]), '#fff7ea', '#d8b7bd', { off: 3 });
  }
}
function fence(p: Painter, s: number, v: View): void {
  for (let i = 0, x = 330; x < v.hw + 40; x += 74, i++) {
    p.cel(rect(s * x - 6, -86, 12, 56), '#7c2f4c', '#4d1d3c', { off: 3 });
    p.cel(oval(s * x, -88, 8, 7), '#e8b04f', '#a96a3c', { off: 3 });
  }
  const a = s > 0 ? 330 : -v.hw - 40;
  for (const y of [-76, -52]) p.cel(rect(a, y, v.hw - 290, 7), '#8c3650', '#571f3e', { off: 2 });
}
function stoneLantern(p: Painter, x: number, y: number, s: number): void {
  const k = ['#9b8099', '#5f4a70'] as const;
  const o = { off: 5 * s, hi: '#e3bba6', hiOff: 2 };
  const q = (pts: readonly P2[]): P2[] => pts.map((a) => [x + a[0] * s, y + a[1] * s, a[2]] as P2);
  p.shine(oval(x, y + 3, 52 * s, 8 * s), '#3a2349', 0.5);
  p.cel(poly(q([[-34, 2], [-28, -14], [28, -14], [34, 2]])), ...k, o);
  p.cel(poly(q([[-12, -12], [-9, -74], [9, -74], [12, -12]])), ...k, o);
  p.cel(poly(q([[-28, -84], [-18, -72], [18, -72], [28, -84]])), ...k, o);
  p.halo(x, y - 104 * s, 130 * s, '#ffcf70', 0.75);
  p.cel(rect(x - 21 * s, y - 124 * s, 42 * s, 40 * s), ...k, o);
  p.shine(rect(x - 12 * s, y - 117 * s, 24 * s, 27 * s), '#ffe59a');
  p.fill(rect(x - 1.5 * s, y - 117 * s, 3 * s, 27 * s), k[1]);
  p.cel(curve(q([[-46, -118, 1], [-30, -128], [-10, -150, 1], [10, -150, 1], [30, -128], [46, -118, 1], [0, -122]])), ...k, o);
  p.cel(curve(q([[-7, -148], [-8, -158], [0, -172, 1], [8, -158], [7, -148]])), ...k, o);
}
/** The two ancient trees that frame the shrine. s = -1 left, 1 right. */
function oldCherry(p: Painter, x: number, y: number, s: number): void {
  const q = (pts: readonly P2[]): P2[] => pts.map((a) => [x + a[0] * s, y + a[1], a[2]] as P2);
  const back = { leaf: '#b8588a', leafDark: '#84406f', leafLight: '#d47d9e' };
  const mid = { leaf: '#e883a6', leafDark: '#b1568a', leafLight: '#ffb9c0' };
  const m = (l: readonly (readonly [number, number, number, number])[]) => l.map(([a, b, c, d]) => [x + a * s, y + b, c, d] as const);
  canopy(p, m([[-250, -452, 130, 56], [-60, -500, 160, 78], [130, -470, 150, 84], [60, -400, 160, 60]]), back, 3);
  p.cel(curve(q([[-74, 12, 1], [-40, -22], [-34, -120], [-62, -210], [-130, -290], [-236, -350, 1], [-226, -362, 1], [-120, -320], [-40, -270], [-26, -330], [-50, -420, 1], [-32, -424, 1], [0, -330], [26, -280], [90, -340], [150, -420, 1], [166, -410, 1], [112, -310], [58, -220], [50, -120], [62, -30], [110, 12, 1]])), '#6a3f59', '#3f2440', {
    off: 12, hi: '#c9808a', hiOff: 3.4,
    inside: () => { for (const l of [[[-14, -20], [-8, -110], [-26, -190]], [[20, -10], [22, -100], [10, -200]], [[-80, -262], [-150, -312]], [[44, -30], [36, -130], [70, -240]]] as P2[][]) p.line(curve(q(l), true), '#3f2440', 5); p.fill(oval(x + 4 * s, y - 150, 9, 15), '#2f1a34'); },
  });
  canopy(p, m([[-290, -390, 96, 42], [150, -372, 128, 62], [-170, -452, 128, 58], [30, -480, 150, 66], [-20, -392, 96, 40]]), mid, 9);
  // hanging sprays
  const rnd = seeded(33);
  for (let i = 0; i < 9; i++) { const a = -350 + i * 44 + rnd() * 20; const b = -352 + Math.abs(i - 3) * -7; const len = 44 + rnd() * 74; for (let j = 0; j < len; j += 11) p.fill(oval(x + (a + Math.sin(j * 0.05) * 4) * s, y + b + j, 7 - (j / len) * 4), j % 22 ? '#ffb9c0' : '#e883a6'); }
}
function petalDrift(p: Painter, v: View): void {
  const rnd = seeded(8);
  for (let i = 0; i < 170; i++) {
    const q = rnd();
    const x = (rnd() * 2 - 1) * v.hw;
    const o = new Path2D();
    o.ellipse(x, -30 + q * (v.down + 26), 3 + q * 5, 1.5 + q * 2, rnd() * 3, 0, 7);
    p.shine(o, ['#ffc4cf', '#f590ae', '#fff0ee'][i % 3], 0.9);
  }
}

// ---------------------------------------------------------------- the caldera

function caldera(p: Painter, v: View): void {
  sky(p, v, [[0, '#1b1020'], [0.3, '#4d1f38'], [0.56, '#a83f3c'], [0.8, '#f3a055'], [1, '#ffe7a6']]);
  cloudBank(p, -v.hw, v.hw, -v.up * 0.74, 92, '#4a2639', '#2b1628', 14, -v.up - 10);
  for (const [x, y, s] of [[-250, -v.up * 0.78, 6], [330, -v.up * 0.8, 17]]) { p.halo(x, y + 40, 210, '#ffd0a0', 0.5); p.neon(lightning(x, y, 190, s), '#ffe8c8', 4.2); }
  // eruption: a column of ash with fire in its heart
  const puff = (l: readonly (readonly [number, number, number])[], a: string, b: string, o = 24) => p.cel(blobs(l), a, b, { off: o });
  puff([[-150, -560, 92], [-20, -596, 116], [128, -570, 100], [236, -606, 88], [-262, -604, 84], [40, -520, 78]], '#5c3142', '#37202f');
  puff([[-62, -474, 64], [30, -500, 74], [96, -470, 56], [-14, -536, 70], [-104, -520, 50]], '#874550', '#54303f');
  p.halo(4, -392, 330, '#ffb648', 0.95);
  volcanoCone(p, 0, -40, 1.5, { base: '#8a4a4c', dark: '#5a2f42', light: '#c97659', lava: '#ff5e22', hot: '#ffdc66' });
  // fountain of lava
  for (const [a, b, h] of [[-120, -430, 9], [-62, -500, 12], [-10, -540, 15], [48, -510, 12], [112, -440, 9]]) p.shine(curve([[-h * 0.6, -384, 1], [a * 0.45, b * 0.96], [a, b, 1], [a * 0.55 + h, b * 0.95], [h, -384, 1]]), a % 4 ? '#ffb13d' : '#ffe27a');
  const rnd = seeded(4);
  for (let i = 0; i < 34; i++) p.shine(oval((rnd() * 2 - 1) * 230, -380 - rnd() * 220, 2 + rnd() * 5), rnd() < 0.5 ? '#ffd35c' : '#ff8a35');
  p.sky(-v.hw, -330, v.hw * 2, 300, [[0, alpha('#ffdf9a', 0)], [0.6, alpha('#ffdf9a', 0.5)], [1, alpha('#ffe6ac', 0.88)]]);
  // walls of the crater, with lava falls
  const far = { base: '#8c4a4a', dark: '#6b3745', light: '#c57853' };
  const near = { base: '#4d2a38', dark: '#2c1826', light: '#9a5545' };
  for (const [x, w, h, s] of [[-560, 270, 260, 2], [-420, 190, 160, 11], [430, 200, 176, 7], [580, 280, 290, 5]]) crag(p, x, -36, w, h, far, s, x > 0 ? -0.12 : 0.12);
  for (const s of [-1, 1]) lavaFall(p, s * 520, -212, 30, 176);
  p.shine(across(v, -62, 60), '#ff7424');
  p.shine(across(v, -54, 9), '#ffb53d');
  for (let i = 0; i < 26; i++) p.shine(oval((rnd() * 2 - 1) * v.hw, -56 + rnd() * 26, 30 + rnd() * 70, 2 + rnd() * 3), rnd() < 0.6 ? '#ffcf55' : '#fff0a6', 0.9);
  for (const [x, w, h, s] of [[-900, 330, 520, 3], [-720, 210, 330, 8], [900, 330, 550, 12], [735, 210, 310, 6]]) crag(p, x, -20, w, h, near, s, x > 0 ? -0.16 : 0.16);
  basaltStage(p, v);
  for (const s of [-1, 1]) chain(p, s);
}
function lavaFall(p: Painter, x: number, y: number, w: number, h: number): void {
  p.halo(x, y + h * 0.6, 130, '#ffa23c', 0.6);
  p.shine(curve([[x - w * 0.4, y], [x + w * 0.4, y], [x + w * 0.5, y + h * 0.5], [x + w * 0.8, y + h, 1], [x - w * 0.8, y + h, 1], [x - w * 0.5, y + h * 0.5]]), '#ff6a24');
  p.shine(curve([[x - w * 0.12, y + 6], [x + w * 0.2, y + 6], [x + w * 0.16, y + h * 0.5], [x + w * 0.4, y + h, 1], [x - w * 0.3, y + h, 1], [x - w * 0.16, y + h * 0.5]]), '#ffcf55');
}
/** A shelf of six-sided basalt columns over the lava. */
function basaltStage(p: Painter, v: View): void {
  const front = Math.min(74, v.down * 0.62);
  p.shine(across(v, front, v.down - front + 2), '#ff8a2e');
  p.halo(0, v.down, v.hw, '#ffd45e', 0.8, 0.2);
  const rnd = seeded(27);
  for (let x = -v.hw - 20; x < v.hw + 20; ) {
    const w = 44 + rnd() * 26;
    const drop = 34 + rnd() * 90 + Math.abs(x) * 0.03;
    p.fill(poly([[x, front - 12], [x + w, front - 12], [x + w, front + drop], [x + w * 0.7, front + drop + 9], [x + w * 0.3, front + drop + 9], [x, front + drop]]), '#38212f');
    p.fill(poly([[x + w * 0.3, front - 12], [x + w * 0.7, front - 12], [x + w * 0.7, front + drop + 9], [x + w * 0.3, front + drop + 9]]), '#553242');
    p.shine(poly([[x, front + drop - 5], [x + w * 0.3, front + drop + 4], [x + w * 0.7, front + drop + 4], [x + w, front + drop - 5], [x + w, front + drop], [x + w * 0.7, front + drop + 9], [x + w * 0.3, front + drop + 9], [x, front + drop]]), '#ff9a3c', 0.9);
    x += w;
  }
  p.fill(across(v, -30, front + 30), '#8b6467');
  // tops of the columns
  let row = 0;
  for (let y = -30, h = 13; y < front; y += h * 0.98, h *= 1.3, row++) {
    const w = h * 5.6;
    for (let x = -Math.ceil(v.hw / w) * w + (row % 2 ? w / 2 : 0) - w; x < v.hw + w; x += w) {
      const r = rnd();
      const e = w * 0.025;
      const q = (d: number): P2[] => [[x - w / 2 + d + e, y + h * 0.5], [x - w * 0.3 + d * 0.5, y + d * 0.3], [x + w * 0.3 - d * 0.5, y + d * 0.3], [x + w / 2 - d - e, y + h * 0.5], [x + w * 0.3 - d * 0.5, Math.min(front, y + h) - d * 0.3], [x - w * 0.3 + d * 0.5, Math.min(front, y + h) - d * 0.3]];
      p.fill(poly(q(0)), '#5d3f4d');
      p.fill(poly(q(3)), r < 0.3 ? '#a37a73' : r < 0.6 ? '#7f5b62' : '#926b6b');
      if (r > 0.9) p.line(poly([q(3)[0], q(3)[5]], true), '#ff9a3c', 3);
    }
  }
  p.halo(0, -14, 720, '#ffd58a', 0.7, 0.13);
  p.line(poly([[-v.hw, front], [v.hw, front]], true), '#c08a75', 4);
}
function chain(p: Painter, s: number): void {
  for (const [x0, y0, x1, y1, z] of [[640, -330, 1000, -470, 1.2], [560, -640, 800, -420, 1]]) {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (20 * z));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = s * (x0 + (x1 - x0) * q);
      const y = y0 + (y1 - y0) * q + Math.sin(q * Math.PI) * 60;
      p.line(i % 2 ? oval(x, y, 11 * z, 6 * z) : oval(x, y, 9 * z, 3 * z), '#1d1019', 5.5 * z);
      p.line(i % 2 ? oval(x, y - 1, 11 * z, 6 * z) : oval(x, y - 1, 9 * z, 3 * z), '#8a5550', 1.8 * z);
    }
  }
}

// ---------------------------------------------------------------- the helipad, in the rain

function helipad(p: Painter, v: View): void {
  sky(p, v, [[0, '#0b0d2c'], [0.36, '#2a2069'], [0.64, '#7340a8'], [0.86, '#e58fd0'], [1, '#ffdce6']]);
  moon(p, 0, -372, 168, '#fff0f4', '#e3bfdf');
  cloudBank(p, -v.hw, v.hw, -v.up * 0.86, 78, '#312765', '#1b1743', 22, -v.up - 10);
  for (const [x, y, w, h] of [[-420, -470, 380, 26], [380, -424, 330, 24], [60, -298, 260, 16]]) streak(p, x, y, w, h, '#6a45a6', '#48308a');
  const row = (seed: number, s: number, h: number, base: string, side: string, lit: number, windows: readonly string[], clear: number) => {
    const rnd = seeded(seed);
    const roofs = ['step', 'flat', 'spire', 'flat'] as const;
    for (let x = -1000, i = 0; x < 1000; i++) {
      const w = (60 + rnd() * 44) * s;
      const m = Math.abs(x + w / 2);
      tower(p, x + w / 2, -30, w, h * (0.5 + rnd() * 0.4) * (m < clear ? 0.42 : 0.75 + m / 1300), { base, side, windows, lit, seed: seed * 5 + i, cell: 13 * s, roof: roofs[Math.floor(rnd() * 4)] });
      x += w * (0.96 + rnd() * 0.2);
    }
  };
  row(6, 0.9, 330, '#b277c4', '#9762b6', 0.3, ['#ffe3c4', '#ffd0e6'], 260);
  row(9, 1.25, 330, '#6b429e', '#54338a', 0.42, ['#ffe08a', '#ffa3cf', '#9ff0e0'], 330);
  p.sky(-v.hw, -210, v.hw * 2, 182, [[0, alpha('#ffc9e6', 0)], [1, alpha('#ffc9e6', 0.72)]]);
  // the two towers that frame the duel
  for (const s of [-1, 1]) {
    tower(p, s * 640, -30, 230, 560, { base: '#2b1f58', side: '#1e1545', windows: ['#ffe08a', '#ffa3cf', '#9ff0e0'], lit: 0.36, seed: 60 + s, cell: 20, roof: 'flat' });
    tower(p, s * 900, -30, 240, 460, { base: '#231949', side: '#181038', windows: ['#ffe08a', '#c9a6ff'], lit: 0.4, seed: 70 + s, cell: 20, roof: 'step' });
  }
  board(p, -628, -500, 196, 124, '#ff4fa8', 'बवाल', '#ffe6f4');
  board(p, 628, -500, 196, 124, '#35e6c4', 'मोर्चा', '#e2fff8');
  for (const [x, col] of [[-628, '#ff4fa8'], [628, '#35e6c4']] as const) for (const q of [-1, 1]) p.neon(poly([[x + q * 84, -350], [x + q * 84, -170], [x + q * 60, -146]], true), col, 5);
  p.neon(oval(-890, -300, 62), '#ffc23c', 7); p.neon(oval(-890, -300, 38), '#ff4fa8', 6);
  p.neon(curve([[830, -330], [860, -366], [894, -330], [928, -366], [958, -330]], true), '#ffc23c', 7);
  p.neon(curve([[830, -286], [860, -322], [894, -286], [928, -322], [958, -286]], true), '#c58bff', 7);
  // parapet, masts and cables
  p.cel(across(v, -64, 36), '#4a3a76', '#2f2454', { off: 5 });
  p.fill(across(v, -70, 9), '#9a83c4');
  for (let x = -960; x < 980; x += 80) { p.fill(rect(x - 2, -60, 4, 30), '#2f2454'); }
  for (const s of [-1, 1]) {
    mast(p, s * 452, -34, 400);
    for (const d of [0, 34, 74]) p.line(curve([[s * 452, -414 + d * 0.8], [s * 720, -330 + d], [s * 1000, -470 + d]], true), '#160f33', 3.4);
  }
  // wet concrete
  paving(p, v, -30, { stone: '#6f64a0', light: '#8276b0', dark: '#61568f', joint: '#483d78' }, 51, 190);
  const { c } = p;
  c.save();
  c.scale(1, 0.24);
  p.line(oval(0, 90, 520), '#f4d9f0', 26, 0.55);
  p.line(oval(0, 90, 452), '#ffc23c', 9, 0.6);
  c.restore();
  // reflections: hard-edged streaks of the lights behind
  const rnd = seeded(71);
  for (const [x, w, col, a] of [[0, 210, '#ffeaf6', 0.42], [-628, 100, '#ff4fa8', 0.42], [628, 100, '#35e6c4', 0.4], [-890, 80, '#ffc23c', 0.36], [890, 90, '#ffc23c', 0.34], [-330, 60, '#ffb6dd', 0.22], [330, 60, '#ffb6dd', 0.22]] as const) {
    for (let y = -26, h = 3; y < v.down; y += h * 1.7, h *= 1.16) { const q = w * (0.55 + rnd() * 0.75) * (1 + y / 700); p.shine(oval(x * (1 + y / 1500) + (rnd() - 0.5) * 30, y + h / 2, q / 2, h / 2), col, a); }
  }
  p.halo(0, -16, 700, '#ffdcf0', 0.65, 0.12);
  for (let i = 0; i < 9; i++) { const x = (rnd() * 2 - 1) * v.hw; const y = 20 + rnd() * v.down; p.shine(oval(x, y, 50 + rnd() * 60, 5 + rnd() * 6), '#cdb9f2', 0.4); p.shine(oval(x + 8, y - 1, 34 + rnd() * 30, 2.4), '#fff4ff', 0.6); }
}
function board(p: Painter, x: number, y: number, w: number, h: number, col: string, text: string, ink: string): void {
  p.halo(x, y + h / 2, 300, col, 0.5);
  p.fill(rect(x - w / 2, y, w, h), '#1a1138');
  p.neon(rect(x - w / 2, y, w, h), col, 6);
  p.halo(x, y + h / 2, w * 0.6, col, 0.6, 0.6);
  sign(p, text, x, y + h / 2 + 4, 84, ink);
}
function mast(p: Painter, x: number, y: number, h: number): void {
  for (const s of [-1, 1]) p.line(poly([[x + s * 17, y], [x + s * 4, y - h]], true), '#1f1642', 5);
  for (let i = 0; i < 9; i++) { const a = i / 9; const b = (i + 1) / 9; const w = (q: number) => 17 - 13 * q; p.line(poly([[x - w(a), y - h * a], [x + w(b), y - h * b], [x - w(b), y - h * b]], true), '#1f1642', 3); }
  p.halo(x, y - h - 4, 60, '#ff9a4a', 0.9);
  p.shine(oval(x, y - h - 4, 7), '#ffe6c0');
}
