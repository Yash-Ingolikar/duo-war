/**
 * The three battle maps and the three buffs.
 * Scenery is painted in its own units: x = 0 is the middle, y = 0 the horizon, 340 units of sky at least.
 * A map keeps its shape under every buff. A buff brings its own sky, its own light and its own weather.
 */
import type { Ctx, MapId } from '../kit.ts';
import { DAYLIGHT, Painter, TAU, alpha, blobs, curve, mix, oval, poly, rect, seeded, type Grade, type P2 } from './paint.ts';
import { PINK, PINK_FAR, cherryTree, cloud, cloudBank, crag, lightning, pagoda, streak, torii, tower } from './props.ts';

export const BUFF_LIGHT: Record<string, Grade> = {
  '-1': DAYLIGHT,
  0: { mul: [0.66, 0.82, 0.88], fog: '#4f8f9a', mix: 0.14 },
  1: { mul: [0.86, 0.66, 0.74], fog: '#b0508c', mix: 0.16 },
  2: { mul: [0.52, 0.5, 0.86], fog: '#5a3fb0', mix: 0.18 },
};
/** The field takes much less of the buff's colour, so both teams stay as clear as in daylight. */
const FIELD_LIGHT: Record<string, Grade> = {
  '-1': DAYLIGHT,
  0: { mul: [0.86, 0.95, 0.95], fog: '#8fc4bf', mix: 0.14 },
  1: { mul: [0.98, 0.92, 0.84], fog: '#f0cc92', mix: 0.24 },
  2: { mul: [0.88, 0.8, 0.94], fog: '#c2aede', mix: 0.24 },
};
/** Volcano and rooftop start darker than the blossom field, so they need less dimming. */
const lift = (g: Grade, k: number): Grade => ({ ...g, mul: [g.mul[0] + (1 - g.mul[0]) * k, g.mul[1] + (1 - g.mul[1]) * k, g.mul[2] + (1 - g.mul[2]) * k] });

export const mapScale = (width: number, horizon: number) => Math.max(horizon / 340, width / 2600);
/** Half the visible width and the visible sky height, in scenery units. */
interface View { hw: number; up: number; down: number }

export function drawMap(ctx: Ctx, map: MapId, buff: number, width: number, height: number, horizon: number): void {
  const k = mapScale(width, horizon);
  const v: View = { hw: width / 2 / k, up: horizon / k, down: (height - horizon) / k };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.translate(width / 2, horizon);
  ctx.scale(k, k);
  const light = map === 'blossom' ? BUFF_LIGHT[buff] : lift(BUFF_LIGHT[buff], 0.35);
  const p = new Painter(ctx, light);
  const field = new Painter(ctx, FIELD_LIGHT[buff]);
  drawSky(p, map, buff, v);
  ({ blossom, volcano, rooftop })[map](p, v, buff);
  haze(p, buff, v);
  ({ blossom: blossomField, volcano: ashField, rooftop: roofField })[map](field, v);
  fieldLight(field, buff, v);
  ctx.restore();
}

// ---------------------------------------------------------------- skies

function drawSky(p: Painter, map: MapId, buff: number, v: View): void {
  const x = -v.hw - 5;
  const w = v.hw * 2 + 10;
  const sky = (stops: readonly (readonly [number, string])[]) => p.sky(x, -v.up - 5, w, v.up + 60, stops);
  if (buff === 0) return stormSky(p, v, sky);
  if (buff === 1) return citySky(p, v, sky);
  if (buff === 2) return moonSky(p, v, sky);
  if (map === 'blossom') {
    sky([[0, '#4db4f0'], [0.62, '#a9e2f7'], [1, '#ffeef0']]);
    for (const [a, b, s] of [[-760, -250, 0.95], [-300, -300, 0.7], [370, -262, 1], [880, -232, 0.75], [1180, -300, 0.9], [-1160, -210, 0.7]]) cloud(p, a, b, s, '#ffffff', '#cfe6f8');
  } else if (map === 'volcano') {
    sky([[0, '#5a3b63'], [0.42, '#a7576b'], [0.76, '#f0996c'], [1, '#ffdf9e']]);
    for (const [a, b, q, h] of [[-820, -196, 330, 30], [760, -236, 380, 34], [-260, -120, 240, 18], [1120, -140, 260, 20], [420, -96, 210, 14]]) streak(p, a, b, q, h, '#d98275', '#a85b6e');
  } else {
    sky([[0, '#2c2a72'], [0.4, '#6b4bb0'], [0.75, '#e58ac0'], [1, '#ffd2b4']]);
    const rnd = seeded(5);
    for (let i = 0; i < 40; i++) p.shine(oval((rnd() * 2 - 1) * v.hw, -v.up * (0.55 + rnd() * 0.45), 1.6 + rnd() * 1.4), '#ffffff', 0.35 + rnd() * 0.5);
    for (const [a, b, q, h] of [[-760, -210, 340, 26], [640, -256, 380, 30], [120, -160, 260, 16], [1130, -170, 240, 18]]) streak(p, a, b, q, h, '#b77fd0', '#8660be');
  }
}
type Sky = (stops: readonly (readonly [number, string])[]) => void;

/** Weather: a storm front with the sun breaking through it. */
function stormSky(p: Painter, v: View, sky: Sky): void {
  sky([[0, '#27506b'], [0.5, '#5b9aa6'], [0.85, '#c9ead2'], [1, '#f3f7d0']]);
  for (const [a, s, l] of [[-0.62, 0.13, 0.5], [-0.3, 0.09, 0.42], [0, 0.15, 0.6], [0.32, 0.1, 0.42], [0.62, 0.14, 0.5]]) p.beam(120, -v.up * 0.92, Math.PI + a, s, v.up * 1.5, '#fdf9c6', l);
  const calm = new Painter(p.c, DAYLIGHT);
  cloudBank(calm, -v.hw, v.hw, -v.up * 0.5, 74, '#6d93a4', '#47697f', 31, -v.up - 20);
  cloudBank(calm, -v.hw, v.hw, -v.up * 0.68, 86, '#4c7186', '#2f4d66', 12, -v.up - 20);
  for (const [x, s] of [[-640, 3], [560, 9]]) { p.neon(lightning(x, -v.up * 0.6, v.up * 0.5, s), '#d8fff0', 3.4); p.halo(x, -v.up * 0.56, 150, '#e6fff4', 0.55, 0.6); }
}
/** City: a warm night with towers, searchlights and lit windows on the skyline. */
function citySky(p: Painter, v: View, sky: Sky): void {
  sky([[0, '#33195e'], [0.45, '#8c2f86'], [0.8, '#ff7d5a'], [1, '#ffd36b']]);
  p.halo(0, 0, 900, '#ffcf5c', 0.65, 0.34);
  for (const [x, a] of [[-900, 0.36], [-430, -0.2], [430, 0.22], [900, -0.36]]) p.beam(x, 20, a, 0.13, v.up * 2.1 + 120, '#fff2b0', 0.6);
  skyline(new Painter(p.c, DAYLIGHT), v, 71, '#5b2a7c', '#47206a', 0.42, 150, 1);
  skyline(new Painter(p.c, DAYLIGHT), v, 29, '#3b1a5e', '#2b124b', 0.5, 108, 1.25);
}
/** Midnight: a giant moon, stars and violet mist. */
function moonSky(p: Painter, v: View, sky: Sky): void {
  sky([[0, '#0f0c36'], [0.5, '#2b1b74'], [0.85, '#7043c4'], [1, '#c08bea']]);
  const rnd = seeded(17);
  for (let i = 0; i < 110; i++) {
    const x = (rnd() * 2 - 1) * v.hw;
    const y = -v.up * (0.25 + rnd() * 0.75);
    const r = 0.9 + rnd() ** 3 * 2.6;
    p.shine(r > 2.4 ? curve([[x, y - r * 3, 1], [x + r * 0.5, y - r * 0.5], [x + r * 3, y, 1], [x + r * 0.5, y + r * 0.5], [x, y + r * 3, 1], [x - r * 0.5, y + r * 0.5], [x - r * 3, y, 1], [x - r * 0.5, y - r * 0.5]]) : oval(x, y, r), '#f3ecff', 0.4 + rnd() * 0.6);
  }
  moon(p, -330, -v.up * 0.52, Math.min(118, v.up * 0.36));
  const calm = new Painter(p.c, DAYLIGHT);
  for (const [a, b, q, h] of [[-560, -108, 330, 22], [300, -150, 400, 24], [900, -200, 320, 22], [-1050, -190, 260, 20]]) streak(calm, a, b, q, h, '#6a48bd', '#48309a');
}
export function moon(p: Painter, x: number, y: number, r: number, col = '#fff6d2', dark = '#ead9a4'): void {
  p.halo(x, y, r * 3.4, '#cdb4ff', 0.55);
  p.shine(oval(x, y, r * 1.22), col, 0.16);
  p.shine(oval(x, y, r), col);
  p.c.save();
  p.c.clip(oval(x, y, r));
  for (const [a, b, q] of [[-0.42, -0.3, 0.24], [0.3, 0.12, 0.3], [-0.16, 0.5, 0.17], [0.34, -0.55, 0.14], [-0.66, 0.28, 0.12], [0.02, -0.08, 0.1]]) p.shine(oval(x + a * r, y + b * r, q * r, q * r * 0.92), dark, 0.85);
  const o = rect(x - r * 2, y - r * 2, r * 4, r * 4);
  o.addPath(oval(x + r * 0.12, y - r * 0.12, r));
  p.c.fillStyle = alpha(dark, 0.7);
  p.c.fill(o, 'evenodd');
  p.c.restore();
}
function skyline(p: Painter, v: View, seed: number, base: string, side: string, lit: number, h: number, s: number): void {
  const rnd = seeded(seed);
  const roofs = ['flat', 'step', 'spire', 'flat', 'dome'] as const;
  for (let x = -v.hw - 40, i = 0; x < v.hw + 60; i++) {
    const w = (44 + rnd() * 40) * s;
    // Taller towards the sides, so the middle stays open for the map's own landmark.
    const tall = h * (0.5 + rnd() * 0.55 + Math.min(0.5, Math.abs(x) / 2200));
    tower(p, x + w / 2, 8, w, tall, { base, side, windows: ['#ffe27a', '#ffb35c', '#ff8fb8', '#fff3c4'], lit, seed: seed + i * 7, cell: 11 * s, roof: roofs[Math.floor(rnd() * 5)] });
    x += w * (0.86 + rnd() * 0.3);
  }
}

/** Air between the scenery and the field. */
function haze(p: Painter, buff: number, v: View): void {
  if (buff === 0) { p.sky(-v.hw, -120, v.hw * 2, 124, [[0, alpha('#cfeee2', 0)], [1, alpha('#cfeee2', 0.42)]]); }
  if (buff === 1) { p.sky(-v.hw, -90, v.hw * 2, 94, [[0, alpha('#ffb454', 0)], [1, alpha('#ffb454', 0.38)]]); }
  if (buff === 2) {
    p.sky(-v.hw, -110, v.hw * 2, 114, [[0, alpha('#b48cf2', 0)], [1, alpha('#b48cf2', 0.55)]]);
    const rnd = seeded(41);
    for (let x = -v.hw; x < v.hw + 100; x += 150) p.shine(oval(x, -8 - rnd() * 34, 130 + rnd() * 80, 13 + rnd() * 9), '#d9c2ff', 0.24);
  }
}

// ---------------------------------------------------------------- cherry blossom field

function blossom(p: Painter, v: View): void {
  const m: P2[] = [[-700, 6, 1], [-330, -118], [-120, -226], [-62, -246, 1], [30, -242, 1], [92, -224], [300, -112], [720, 6, 1]];
  p.cel(curve(m), '#8fb5e6', '#7497d4', { off: 34, inside: () => p.fill(poly([[-210, -178], [-150, -152], [-112, -186], [-66, -140], [-24, -184], [22, -134], [64, -178], [112, -150], [170, -190], [80, -300], [-100, -300]]), '#ffffff') });
  p.cel(curve([[-1500, 30], [-1180, -62], [-840, -38], [-520, -72], [-190, -26], [200, -34], [560, -70], [900, -36], [1240, -74], [1500, 30]]), '#a5dba6', '#7fc49a', { off: 22 });
  pagoda(p, 610, -36, 0.92, { wall: '#fff3e4', wallDark: '#d9c2cf', roof: '#5c587f', roofDark: '#403b63' });
  const rnd = seeded(7);
  for (let x = -1330, i = 0; x < 1340; i++) { if (Math.abs(x - 610) > 56) cherryTree(p, x, -14 - (i % 3) * 9, 0.36 + rnd() * 0.13, PINK_FAR); x += 78 + rnd() * 38; }
  p.cel(curve([[-1500, 30, 1], [-1500, -8, 1], [-900, -17], [-300, -9], [300, -16], [900, -8], [1500, -15, 1], [1500, 30, 1]]), '#93d67c', '#6fbf6c', { off: 5 });
  torii(p, 0, 2, 168, 158, { post: '#f4604f', postDark: '#b93a48', roof: '#4b4668', roofDark: '#2d2846', plate: '#ffd23c', hi: '#ff9c86' });
  for (const [x, s] of [[-1230, 0.86], [-985, 1.02], [-560, 0.9], [-318, 0.7], [330, 0.72], [790, 0.96], [1020, 0.8], [1270, 1]]) cherryTree(p, x, 5, s, PINK);
  for (const x of [-196, 196, -720, 560]) lantern(p, x, 6, 0.8);
}
function lantern(p: Painter, x: number, y: number, s: number): void {
  const o = { off: 3 * s };
  p.cel(rect(x - 5 * s, y - 44 * s, 10 * s, 44 * s), '#b9b4c9', '#85809f', o);
  p.cel(rect(x - 13 * s, y - 6 * s, 26 * s, 8 * s), '#b9b4c9', '#85809f', o);
  p.cel(rect(x - 11 * s, y - 62 * s, 22 * s, 20 * s), '#b9b4c9', '#85809f', o);
  p.shine(rect(x - 6 * s, y - 58 * s, 12 * s, 12 * s), '#ffe27a');
  p.cel(curve([[x - 20 * s, y - 60 * s, 1], [x - 8 * s, y - 72 * s], [x, y - 82 * s, 1], [x + 8 * s, y - 72 * s], [x + 20 * s, y - 60 * s, 1]]), '#b9b4c9', '#85809f', o);
}
/** Edge of a field that is not straight, with the ground below it. */
function edge(v: View, y: number, amp: number, step: number, seed: number, bottom: number): Path2D {
  const rnd = seeded(seed);
  const pts: P2[] = [[-v.hw - 40, bottom, 1], [-v.hw - 40, y, 1]];
  for (let x = -v.hw - 40 + step; x < v.hw + 40; x += step) pts.push([x, y + (rnd() - 0.5) * amp * 2]);
  pts.push([v.hw + 40, y, 1], [v.hw + 40, bottom, 1]);
  return curve(pts);
}
/** Scatter over the field, bigger towards the viewer. */
function scatter(v: View, n: number, seed: number, draw: (x: number, y: number, s: number, r: () => number, i: number) => void): void {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) { const q = rnd(); draw((rnd() * 2 - 1) * v.hw, 12 + q * v.down, 0.6 + q * 0.7, rnd, i); }
}
function blossomField(p: Painter, v: View): void {
  p.fill(rect(-v.hw, 0, v.hw * 2, v.down), '#8cd377');
  p.fill(rect(-v.hw, 0, v.hw * 2, 9), '#b0e688');
  p.fill(edge(v, 38, 7, 90, 3, v.down), '#d8b67c');
  p.fill(edge(v, 45, 7, 90, 3, v.down), '#ecd5a2');
  // soft trodden bands
  scatter(v, 26, 19, (x, y, s, r) => p.fill(oval(x, y + 40, (130 + r() * 190) * s, 9 * s), r() < 0.5 ? '#e3c88f' : '#f4e2b8'));
  scatter(v, 46, 23, (x, y, s, r) => { if (y > 60) p.fill(curve([[x - 9 * s, y, 1], [x - 5 * s, y - 6 * s], [x + 3 * s, y - 7 * s], [x + 9 * s, y, 1], [x, y + 3 * s]]), r() < 0.5 ? '#cfb184' : '#d9c096'); });
  scatter(v, 150, 11, (x, y, s, r, i) => { const o = new Path2D(); o.ellipse(x, y, (4 + r() * 3) * s, (2 + r() * 1.4) * s, r() * 3, 0, TAU); p.fill(o, ['#ffb6cf', '#ff9fc2', '#fff4f7'][i % 3]); });
  scatter(v, 60, 29, (x, y, s, r) => { const yy = r() < 0.55 ? 8 + r() * 22 : y; tuft(p, x, yy, s, '#5fb768'); });
}
function tuft(p: Painter, x: number, y: number, s: number, col: string): void {
  p.line(poly([[x - 6 * s, y - 10 * s], [x - 1 * s, y], [x + 5 * s, y - 12 * s]], true), col, 2.8 * s);
}

// ---------------------------------------------------------------- volcano

const BASALT = { base: '#7a5a6c', dark: '#54405a', light: '#a07a80' };
const BASALT_NEAR = { base: '#5b4557', dark: '#3a2c42', light: '#8a6468' };

export function volcanoCone(p: Painter, x: number, y: number, s: number, k: { base: string; dark: string; light: string; lava: string; hot: string }): void {
  const q = (pts: readonly P2[]): P2[] => pts.map((a) => [x + a[0] * s, y + a[1] * s, a[2]] as P2);
  p.halo(x, y - 236 * s, 260 * s, '#ffb24a', 0.75);
  p.fill(curve(q([[-560, 6, 1], [-300, -78], [-150, -178], [-74, -232, 1], [-40, -224], [0, -230], [42, -222], [80, -234, 1], [150, -176], [310, -74], [580, 6, 1]])), k.dark);
  p.fill(poly(q([[6, -229], [42, -222], [80, -234], [150, -176], [220, -126], [310, -74], [580, 6], [150, 6], [96, -60], [118, -112], [52, -150]])), k.base);
  p.fill(poly(q([[80, -234], [150, -176], [220, -126], [236, -96], [166, -132], [110, -164]])), k.light);
  p.fill(poly(q([[250, -104], [310, -74], [580, 6], [420, 6], [320, -34]])), k.light);
  for (const [a, b, c, d] of [[-190, -150, -300, -46], [-120, -180, -190, -70], [-330, -62, -430, -8]]) p.line(poly(q([[a, b], [(a + c) / 2 + 12, (b + d) / 2], [c, d]]), true), k.base, 9 * s, 0.8);
  // crater and streams
  p.shine(oval(x + 2 * s, y - 227 * s, 74 * s, 9 * s), k.hot);
  const stream = (pts: readonly P2[], w: number) => { p.c.lineCap = 'round'; const path = curve(q(pts), true); for (const [col, ww] of [[k.lava, 1], [k.hot, 0.45]] as const) { p.c.strokeStyle = col; p.c.lineWidth = w * ww * s; p.c.lineJoin = 'round'; p.c.stroke(path); } };
  stream([[-26, -224], [-44, -176], [-22, -132], [-64, -84], [-52, -38], [-96, 6]], 19);
  stream([[-22, -132], [16, -92], [6, -46], [36, 6]], 13);
  stream([[38, -222], [62, -178], [52, -150]], 14);
}
function volcano(p: Painter, v: View, buff: number): void {
  const plume = new Painter(p.c, buff === 2 ? { mul: [0.5, 0.42, 0.8], fog: '#4a2f96', mix: 0.25 } : p.grade);
  const puff = (l: readonly (readonly [number, number, number])[], a: string, b: string) => plume.cel(blobs(l.map(([x, y, r]) => [x + 40, y, r])), a, b, { off: 17 });
  puff([[60, -292, 50], [120, -306, 58], [196, -304, 50], [268, -286, 38], [320, -276, 24], [16, -296, 46], [-40, -300, 34]], '#93677a', '#6c4963');
  puff([[-34, -206, 26], [-6, -226, 34], [-58, -232, 30], [-26, -254, 38], [22, -254, 32]], '#b0808a', '#82596f');
  for (const [x, w, h, s] of [[-1200, 420, 150, 4], [-860, 330, 118, 8], [840, 360, 132, 15], [1190, 420, 168, 22], [-560, 260, 80, 9], [560, 260, 86, 3]]) crag(p, x, 6, w, h, { base: '#a86f78', dark: '#875a70', light: '#d18f83' }, s, 0.1);
  volcanoCone(p, 0, 6, 0.8, { base: '#7f5266', dark: '#5c3d58', light: '#b0706f', lava: '#ff6a2a', hot: '#ffd75a' });
  // the lava river behind the field
  p.shine(rect(-v.hw, -20, v.hw * 2, 24), '#ff7a2c');
  p.shine(edgeBand(v, -15, 5, 74, 6), '#ffc44a');
  p.halo(0, -10, v.hw, '#ffb14a', 0.45, 0.09);
  for (const [x, w, h, s] of [[-1240, 190, 176, 2], [-1090, 130, 120, 5], [-700, 150, 128, 12], [-590, 90, 74, 14], [610, 100, 84, 21], [730, 160, 140, 6], [1080, 130, 112, 9], [1230, 200, 186, 13]]) crag(p, x, 8, w, h, BASALT_NEAR, s, x > 0 ? -0.12 : 0.12);
  for (const [x, w, h, s] of [[-380, 120, 34, 2], [-250, 80, 22, 4], [300, 110, 30, 5], [420, 70, 20, 7], [-900, 160, 40, 8], [900, 150, 38, 10]]) crag(p, x, 8, w, h, BASALT, s);
  for (const [x, s, f] of [[-470, 0.9, 1], [500, 0.95, -1], [-960, 1.05, -1], [980, 1, 1]]) deadTree(p, x, 8, s, f);
}
function deadTree(p: Painter, x: number, y: number, s: number, f: number): void {
  const q = (pts: readonly P2[]): P2[] => pts.map((a) => [x + a[0] * s * f, y + a[1] * s, a[2]] as P2);
  p.cel(curve(q([[-10, 2, 1], [-6, -40], [-26, -82], [-46, -96, 1], [-24, -92], [-2, -62], [8, -104], [2, -134, 1], [18, -102], [16, -66], [40, -92], [62, -96, 1], [40, -80], [16, -42], [14, 2, 1]])), '#4a3648', '#2f2234', { off: 3 * s });
}
function edgeBand(v: View, y: number, h: number, step: number, seed: number): Path2D {
  const rnd = seeded(seed);
  const top: P2[] = [];
  const low: P2[] = [];
  for (let x = -v.hw - 20; x < v.hw + step; x += step) { top.push([x, y - h * rnd()]); low.unshift([x, y + h * (0.4 + rnd())]); }
  return curve([...top, ...low]);
}
function ashField(p: Painter, v: View): void {
  p.fill(rect(-v.hw, 0, v.hw * 2, v.down), '#8d7680');
  p.fill(rect(-v.hw, 0, v.hw * 2, 8), '#ae8f8c');
  p.fill(edge(v, 30, 8, 70, 8, v.down), '#a98f8d');
  p.fill(edge(v, 38, 8, 70, 8, v.down), '#cbb5a8');
  scatter(v, 24, 37, (x, y, s, r) => p.fill(oval(x, y + 40, (120 + r() * 180) * s, 9 * s), r() < 0.5 ? '#c0a89d' : '#d9c6b8'));
  // dry cracks
  scatter(v, 34, 43, (x, y, s, r) => {
    if (y < 60) return;
    const w = (34 + r() * 40) * s;
    const d = r() < 0.5 ? 1 : -1;
    p.line(poly([[x - w, y - 5 * s * d], [x - w * 0.4, y + 3 * s], [x + w * 0.1, y - 4 * s * d], [x + w * 0.6, y + 4 * s], [x + w, y - 2 * s]], true), '#a48b86', 2.4 * s);
    p.line(poly([[x + w * 0.1, y - 4 * s * d], [x + w * 0.3, y - 14 * s]], true), '#a48b86', 2 * s);
  });
  scatter(v, 54, 53, (x, y, s, r) => {
    const w = (6 + r() * 11) * s;
    p.cel(poly([[x - w, y], [x - w * 0.6, y - w * 0.8], [x + w * 0.3, y - w], [x + w, y - w * 0.2], [x + w * 0.7, y + w * 0.2]]), '#96807f', '#766371', { off: w * 0.4 });
  });
  scatter(v, 40, 61, (x, y, s, r) => p.shine(oval(x, y, (2 + r() * 2) * s, (1.4 + r()) * s), '#ffb04a', 0.85));
}

// ---------------------------------------------------------------- neon city rooftop

function rooftop(p: Painter, v: View, buff: number): void {
  const glow = buff === 1 ? 0.62 : buff === 0 ? 0.3 : 0.42;
  const night = p;
  const roofs = ['step', 'flat', 'spire', 'dome'] as const;
  const row = (seed: number, y: number, s: number, h: number, base: string, side: string, lit: number, windows: readonly string[]) => {
    const rnd = seeded(seed);
    for (let x = -1360, i = 0; x < 1360; i++) {
      const w = (52 + rnd() * 46) * s;
      tower(night, x + w / 2, y, w, h * (0.45 + rnd() * 0.62 + Math.min(0.4, Math.abs(x) / 3000)), { base, side, windows, lit, seed: seed * 3 + i, cell: 12 * s, roof: roofs[Math.floor(rnd() * 4)] });
      x += w * (0.95 + rnd() * 0.3);
    }
  };
  row(3, 6, 0.9, 150, '#9a6bc0', '#8259b0', glow * 0.7, ['#ffd9a8', '#ffc0dc']);
  row(8, 6, 1.2, 132, '#5d3f92', '#4a317e', glow, ['#ffe08a', '#ff9ccb', '#a5f0e4']);
  // landmark tower in the middle
  tower(night, 0, 6, 96, 208, { base: '#4a2f82', side: '#39236b', windows: ['#ffe08a', '#fff1c4'], lit: glow + 0.15, seed: 88, cell: 14, roof: 'step' });
  p.neon(poly([[-52, -204], [52, -204]], true), '#ffd23c', 4);
  p.neon(rect(-40, -262, 80, 40), '#ff5fb4', 4);
  sign(p, 'MORCHA', 0, -241, 16, '#ffe9f6');
  // near blocks with signs
  const block = (x: number, w: number, h: number, seed: number) => tower(night, x, 6, w, h, { base: '#3a2768', side: '#2b1b54', windows: ['#ffe08a', '#ffb0d4', '#a5f0e4'], lit: glow, seed, cell: 16, roof: 'flat' });
  block(-690, 150, 176, 5); block(-420, 120, 118, 6); block(430, 128, 128, 9); block(720, 160, 188, 12); block(-1110, 190, 208, 14); block(1130, 190, 214, 15);
  p.neon(rect(-748, -162, 116, 48), '#4ff0c8', 3.6); sign(p, 'बवाल', -690, -137, 34, '#e9fff8');
  p.neon(oval(-420, -146, 30), '#ffb23c', 4); p.neon(poly([[-430, -160], [-404, -146], [-430, -132]]), '#ffb23c', 3.6);
  p.neon(rect(374, -120, 112, 36), '#c58bff', 3.6); sign(p, 'CHAI 24', 430, -101, 24, '#f6ecff');
  p.neon(rect(660, -172, 120, 50), '#ff5fb4', 3.6); sign(p, 'मोर्चा', 720, -146, 34, '#ffe9f6');
  p.neon(curve([[-1180, -150], [-1150, -182], [-1116, -150], [-1082, -182], [-1050, -150]], true), '#4ff0c8', 5);
  p.neon(oval(1130, -146, 40), '#ffd23c', 5); p.neon(oval(1130, -146, 24), '#ff5fb4', 4);
  // parapet of our own roof
  p.fill(rect(-v.hw - 5, -30, v.hw * 2 + 10, 36), '#4d3d78');
  p.fill(rect(-v.hw - 5, -34, v.hw * 2 + 10, 10), '#8a77b4');
  for (let x = -1320; x < 1330; x += 66) p.fill(rect(x, -22, 3, 24), '#3c2e64');
  waterTank(p, -905, 4, 1); waterTank(p, 940, 4, 0.9);
  for (const [x, s] of [[-250, 1], [250, 1], [-560, 0.9], [590, 0.95]]) airUnit(p, x, 6, s);
  for (const [x, h] of [[-330, 118], [330, 126], [-1010, 150], [1040, 140]]) antenna(p, x, 0, h);
}
export function sign(p: Painter, text: string, x: number, y: number, size: number, color: string): void {
  const { c } = p;
  c.save();
  c.translate(x, y);
  c.font = `400 ${size}px Modak, "Baloo 2", "Noto Sans Devanagari", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(text, 0, size * 0.06);
  c.restore();
}
function waterTank(p: Painter, x: number, y: number, s: number): void {
  for (const q of [-32, -11, 11, 32]) p.fill(rect(x + (q - 3) * s, y - 60 * s, 6 * s, 62 * s), '#3b2a52');
  p.line(poly([[x - 32 * s, y - 8 * s], [x + 32 * s, y - 52 * s]], true), '#3b2a52', 4 * s);
  p.cel(rect(x - 44 * s, y - 128 * s, 88 * s, 70 * s), '#a9739a', '#754a7c', { off: 14 * s, inside: () => { for (const q of [-22, 0, 22]) p.fill(rect(x + q * s, y - 128 * s, 2.5 * s, 70 * s), '#754a7c'); } });
  p.cel(poly([[x - 50 * s, y - 126 * s], [x, y - 158 * s], [x + 50 * s, y - 126 * s]]), '#c58bb0', '#8a5a8e', { off: 6 * s });
}
function airUnit(p: Painter, x: number, y: number, s: number): void {
  p.cel(rect(x - 34 * s, y - 50 * s, 68 * s, 50 * s), '#b6abd2', '#81759f', { off: 6 * s });
  p.fill(oval(x, y - 25 * s, 19 * s), '#574a7c');
  for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + 0.4; p.line(poly([[x, y - 25 * s], [x + Math.cos(a) * 16 * s, y - (25 - Math.sin(a) * 16) * s]], true), '#978bb8', 5 * s); }
}
function antenna(p: Painter, x: number, y: number, h: number): void {
  p.line(poly([[x, y], [x, y - h]], true), '#3b2a5e', 4);
  for (const [q, w] of [[0.95, 12], [0.82, 18], [0.7, 24]]) p.line(poly([[x - w, y - h * q], [x + w, y - h * q]], true), '#3b2a5e', 3);
  p.halo(x, y - h, 18, '#ff9a5c', 0.8);
  p.shine(oval(x, y - h, 3.4), '#ffe3b8');
}
function roofField(p: Painter, v: View): void {
  p.fill(rect(-v.hw, 0, v.hw * 2, v.down), '#c6c0cf');
  p.fill(rect(-v.hw, 0, v.hw * 2, 12), '#8f85b0');
  p.fill(rect(-v.hw, 12, v.hw * 2, 5), '#d8d1e8');
  // concrete slabs: rows grow towards the viewer, joints fan out from the middle
  const rows = [17];
  for (let h = 44; rows[rows.length - 1] < v.down; h *= 1.22) rows.push(rows[rows.length - 1] + h);
  rows.forEach((y, i) => {
    if (i + 1 < rows.length) {
      const rnd = seeded(90 + i);
      for (let j = -14; j < 14; j++) {
        if (rnd() > 0.3) continue;
        const f = (yy: number) => 118 * (1 + yy / 900);
        const [a, b] = [f(y), f(rows[i + 1])];
        p.fill(poly([[j * a, y], [(j + 1) * a, y], [(j + 1) * b, rows[i + 1]], [j * b, rows[i + 1]]]), rnd() < 0.5 ? '#bcb5c8' : '#d0cad8');
      }
    }
    p.fill(rect(-v.hw, y, v.hw * 2, 2.6), '#aaa2bb');
  });
  for (let j = -14; j <= 14; j++) p.line(poly([[j * 118, 17], [j * 118 * (1 + v.down / 900), v.down]], true), '#aaa2bb', 2.4);
  // faded landing mark
  const { c } = p;
  c.save();
  c.translate(0, Math.min(210, v.down * 0.42));
  c.scale(1, 0.4);
  p.line(oval(0, 0, 330), '#e6e0ec', 17, 0.9);
  p.line(poly([[-90, -130], [-90, 130]], true), '#e6e0ec', 34, 0.9);
  p.line(poly([[90, -130], [90, 130]], true), '#e6e0ec', 34, 0.9);
  p.line(poly([[-90, 0], [90, 0]], true), '#e6e0ec', 34, 0.9);
  c.restore();
  scatter(v, 26, 77, (x, y, s, r) => { if (y > 40) p.fill(oval(x, y, (18 + r() * 34) * s, (3 + r() * 4) * s), r() < 0.5 ? '#d8d2de' : '#b6aec4'); });
}

// ---------------------------------------------------------------- light on the field

function fieldLight(p: Painter, buff: number, v: View): void {
  const pool = (x: number, y: number, rx: number, ry: number, col: string, a: number) => p.halo(x, y, rx, col, a, ry / rx);
  if (buff === 0) scatter(v, 24, 101, (x, y, s, r) => {
    if (y < 50) return;
    const w = (46 + r() * 70) * s;
    p.shine(oval(x, y, w, w * 0.15), '#a9dcd8', 0.75);
    p.shine(oval(x + w * 0.15, y - w * 0.03, w * 0.6, w * 0.06), '#effffb', 0.8);
  });
  if (buff === 1) for (const [x, y] of [[-900, 90], [-420, 210], [60, 80], [480, 230], [930, 110]]) pool(x, y, 330, 76, '#ffe58a', 0.55);
  if (buff === 2) {
    pool(-330, 90, 620, 120, '#efe6ff', 0.5);
    scatter(v, 16, 131, (x, y, s, r) => p.shine(oval(x, y, (170 + r() * 160) * s, (9 + r() * 8) * s), '#dccbff', 0.2));
  }
}
export const buffTint = (buff: number) => ['#5fd0b4', '#ffb23c', '#a878ff'][buff] ?? mix('#ffffff', '#8fd3f2', 0.5);
