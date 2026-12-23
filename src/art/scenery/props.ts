/** Things that stand in more than one place: trees, clouds, rocks, towers. */
import { blobs, curve, lerp, oval, poly, rect, seeded, type P2, type Painter } from './paint.ts';

const at = (x: number, y: number, s: number, pts: readonly P2[], flip = 1): P2[] => pts.map((p) => [x + p[0] * s * flip, y + p[1] * s, p[2]] as P2);

const CLOUD = [[-90, 0, 34], [-45, -22, 48], [10, -38, 62], [66, -16, 46], [108, 2, 30], [0, 6, 46], [-20, 10, 40], [60, 12, 36]] as const;
export function cloud(p: Painter, x: number, y: number, s: number, base: string, shade: string, flat = 1): void {
  p.cel(blobs(CLOUD.map(([a, b, r]) => [x + a * s, y + b * s * flat, r * s])), base, shade, { off: 16 * s });
}
/** A solid ceiling of cloud from the top of the picture down to about `y`. */
export function cloudBank(p: Painter, x0: number, x1: number, y: number, r: number, base: string, shade: string, seed: number, top: number): void {
  const rnd = seeded(seed);
  const list: [number, number, number][] = [];
  for (let x = x0; x < x1; x += r * 0.62) list.push([x, y - r * (0.7 + rnd() * 0.9), r * (0.75 + rnd() * 0.6)]);
  const path = blobs(list);
  path.addPath(rect(x0 - r, top, x1 - x0 + r * 2, y - r * 0.8 - top));
  // Lit from the front edge, so the belly of the bank carries the light tone.
  p.fill(path, shade);
  p.c.save();
  p.c.clip(path);
  p.c.translate(r * 0.16, r * -0.34);
  p.fill(path, base);
  p.c.restore();
}
/** Long flat evening clouds. */
export function streak(p: Painter, x: number, y: number, w: number, h: number, base: string, shade: string): void {
  p.cel(curve([[x - w, y, 1], [x - w * 0.55, y - h * 0.35], [x - w * 0.2, y - h * 0.9], [x + w * 0.2, y - h * 0.7], [x + w * 0.6, y - h * 0.25], [x + w, y, 1], [x + w * 0.4, y + h * 0.22], [x - w * 0.4, y + h * 0.16]]), base, shade, { off: h * 0.3 });
}

export const PINK = { trunk: '#7b4a5e', trunkDark: '#55304a', leaf: '#ff9fc2', leafDark: '#e56a9f', leafLight: '#ffd0e0' };
export const PINK_FAR = { trunk: '#a5748f', trunkDark: '#8a5c80', leaf: '#ffc4d8', leafDark: '#ee9fc4', leafLight: '#ffe0ea' };
export type TreeColors = typeof PINK;
const CROWN = [[-62, -128, 40], [-24, -160, 50], [26, -168, 52], [66, -134, 42], [4, -122, 44], [-40, -104, 30], [44, -108, 32]] as const;
/** The cherry tree of the approved motion test. About 215 units tall at size 1. */
export function cherryTree(p: Painter, x: number, y: number, s: number, k: TreeColors = PINK): void {
  p.cel(curve(at(x, y, s, [[-16, 4, 1], [-9, -50], [-30, -120], [-20, -126], [-2, -84], [16, -140], [27, -134], [12, -60], [20, 4, 1]])), k.trunk, k.trunkDark, { off: 5 * s });
  const list = CROWN.map(([a, b, r]) => [x + a * s, y + b * s, r * s] as const);
  const path = blobs(list);
  p.cel(path, k.leaf, k.leafDark, {
    off: 20 * s,
    inside: () => { for (const [a, b, r] of list.slice(0, 5)) { const o = new Path2D(); o.ellipse(a + r * 0.2, b - r * 0.5, r * 0.55, r * 0.26, 0.2, 0, 7); p.fill(o, k.leafLight); } },
  });
}

/** Leaves as heaps of round clusters. rows: centre x, y, half width, half height. */
export function canopy(p: Painter, clusters: readonly (readonly [number, number, number, number])[], k: { leaf: string; leafDark: string; leafLight: string }, seed: number): void {
  const rnd = seeded(seed);
  for (const [x, y, w, h] of clusters) {
    const list: [number, number, number][] = [[x, y, Math.min(w, h) * 0.86]];
    const n = Math.max(7, Math.round(w / h * 6));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      list.push([x + Math.cos(a) * w * 0.68, y + Math.sin(a) * h * 0.55, h * (0.42 + rnd() * 0.22)]);
    }
    for (let q = -0.5; q <= 0.5; q += 0.25) list.push([x + q * w, y, h * 0.7]);
    p.cel(blobs(list), k.leaf, k.leafDark, {
      off: h * 0.42,
      inside: () => {
        for (let i = 0; i < n + 2; i++) {
          const o = new Path2D();
          const a = -0.25 - (i / (n + 1)) * 2.5;
          o.ellipse(x + Math.cos(a) * w * (0.35 + rnd() * 0.35) + w * 0.06, y + Math.sin(a) * h * (0.35 + rnd() * 0.42), h * (0.14 + rnd() * 0.14), h * (0.07 + rnd() * 0.06), 0.15, 0, 7);
          p.fill(o, k.leafLight);
        }
      },
    });
  }
}

export interface RockColors { base: string; dark: string; light: string }
/** A jagged peak or spire standing on y, with a lit right face and cracks. */
export function crag(p: Painter, x: number, y: number, w: number, h: number, k: RockColors, seed: number, lean = 0): void {
  const rnd = seeded(seed);
  const left: P2[] = [];
  const right: P2[] = [];
  const spine: P2[] = [];
  const n = 5;
  for (let i = 0; i <= n; i++) {
    const q = i / n;
    const half = (w / 2) * (1 - q) ** 0.8 + (i === n ? 0 : w * 0.04);
    const cx = x + lean * h * q * q;
    const yy = y - h * q;
    const j = i === 0 || i === n ? 0 : 1;
    left.push([cx - half * (1 + j * (rnd() - 0.5) * 0.35), yy + j * (rnd() - 0.5) * h * 0.08]);
    right.push([cx + half * (1 + j * (rnd() - 0.5) * 0.35), yy + j * (rnd() - 0.5) * h * 0.08]);
    spine.push([cx + half * (j ? (rnd() - 0.65) * 0.7 : -0.1), yy]);
  }
  p.fill(poly([...left, ...[...right].reverse()]), k.dark);
  p.fill(poly([...spine, ...[...right].reverse()]), k.base);
  for (let i = 1; i < n; i++) {
    const a = spine[i];
    const b = right[i];
    p.fill(poly([[lerp(a[0], b[0], 0.35), lerp(a[1], b[1], 0.35)], b, [lerp(right[i - 1][0], b[0], 0.45), lerp(right[i - 1][1], b[1], 0.45)]]), k.light);
    p.line(poly([[left[i][0] * 0.6 + a[0] * 0.4, left[i][1]], [a[0] - w * 0.03, a[1] + h * 0.07]], true), k.base, Math.max(1.2, w * 0.012), 0.7);
  }
}

export interface TowerOptions {
  base: string; side: string; windows: readonly string[]; lit: number; seed: number;
  cell?: number; roof?: 'flat' | 'spire' | 'step' | 'dome'; dark?: string;
}
/** A city tower standing on y. Windows shine, walls take the light of the scene. */
export function tower(p: Painter, x: number, y: number, w: number, h: number, o: TowerOptions): void {
  const rnd = seeded(o.seed);
  const top = y - h;
  if (o.roof === 'spire') { p.fill(poly([[x - w * 0.18, top], [x + w * 0.18, top], [x + w * 0.05, top - h * 0.12], [x + 1, top - h * 0.3], [x - 1, top - h * 0.3], [x - w * 0.05, top - h * 0.12]]), o.side); }
  if (o.roof === 'step') { p.fill(rect(x - w * 0.32, top - h * 0.07, w * 0.64, h * 0.08), o.base); p.fill(rect(x - w * 0.14, top - h * 0.13, w * 0.28, h * 0.08), o.side); }
  if (o.roof === 'dome') p.fill(oval(x, top, w * 0.4, w * 0.32), o.side);
  p.fill(rect(x - w / 2, top, w, h), o.base);
  p.fill(rect(x - w / 2, top, w * 0.24, h), o.side);
  const cell = o.cell ?? 13;
  const cols = Math.max(2, Math.floor((w * 0.94) / cell));
  const gap = (w * 0.94) / cols;
  for (let r = 0; r * cell * 1.25 < h - cell * 1.6; r++) {
    const row = rnd() < 0.16; // whole floors go dark now and then
    for (let i = 0; i < cols; i++) {
      const on = !row && rnd() < o.lit;
      const wx = x - w * 0.47 + i * gap + gap * 0.2;
      const wy = top + cell * 0.8 + r * cell * 1.25;
      if (on) p.shine(rect(wx, wy, gap * 0.6, cell * 0.62), o.windows[Math.floor(rnd() * o.windows.length)], i * gap < w * 0.22 ? 0.6 : 0.95);
      else if (o.dark) p.fill(rect(wx, wy, gap * 0.6, cell * 0.62), o.dark);
    }
  }
}

export function lightning(x: number, y: number, h: number, seed: number): Path2D {
  const rnd = seeded(seed);
  const path = new Path2D();
  const run = (x0: number, y0: number, len: number, lean: number, steps: number) => {
    let a = x0;
    let b = y0;
    path.moveTo(a, b);
    for (let i = 0; i < steps; i++) {
      a += (rnd() - 0.5 + lean) * len * 0.26;
      b += len / steps;
      path.lineTo(a, b);
      if (len > h * 0.6 && i > 0 && rnd() < 0.42) { run(a, b, len * 0.36, rnd() < 0.5 ? -0.7 : 0.7, 3); path.moveTo(a, b); }
    }
  };
  run(x, y, h, 0.05, 8);
  return path;
}

/** Shrine gate, standing on y. `w` is the distance between the posts. */
export function torii(p: Painter, x: number, y: number, w: number, h: number, k: { post: string; postDark: string; roof: string; roofDark: string; plate: string; hi?: string }): void {
  const t = w * 0.12;
  const o = { off: t * 0.35, hi: k.hi, hiOff: t * 0.14 };
  for (const s of [-1, 1]) {
    p.cel(poly([[x + s * w * 0.5 - t * 0.5 - s * t * 0.3, y - h * 0.92], [x + s * w * 0.5 + t * 0.5 - s * t * 0.3, y - h * 0.92], [x + s * w * 0.54 + t * 0.6, y], [x + s * w * 0.54 - t * 0.6, y]]), k.post, k.postDark, o);
    p.cel(rect(x + s * w * 0.54 - t * 0.85, y - h * 0.09, t * 1.7, h * 0.1), k.roof, k.roofDark, o);
  }
  p.cel(rect(x - w * 0.66, y - h * 0.72, w * 1.32, t * 0.8), k.post, k.postDark, o);
  p.cel(rect(x - t * 0.6, y - h * 0.86, t * 1.2, h * 0.16), k.plate, k.postDark, o);
  p.cel(curve([[x - w * 0.74, y - h * 0.97, 1], [x, y - h * 0.91], [x + w * 0.74, y - h * 0.97, 1], [x + w * 0.72, y - h * 0.86, 1], [x, y - h * 0.83], [x - w * 0.72, y - h * 0.86, 1]]), k.post, k.postDark, o);
  p.cel(curve([[x - w * 0.84, y - h * 1.09, 1], [x, y - h * 0.99], [x + w * 0.84, y - h * 1.09, 1], [x + w * 0.79, y - h * 0.96, 1], [x, y - h * 0.9], [x - w * 0.79, y - h * 0.96, 1]]), k.roof, k.roofDark, o);
}

/** Temple tower with stacked roofs, standing on y. */
export function pagoda(p: Painter, x: number, y: number, s: number, k: { wall: string; wallDark: string; roof: string; roofDark: string; light?: string }, floors = 4): void {
  let yy = y;
  for (let i = 0; i < floors; i++) {
    const w = (92 - i * 13) * s;
    const h = 40 * s;
    p.cel(rect(x - w / 2, yy - h, w, h + 2), k.wall, k.wallDark, { off: 5 * s });
    if (k.light) for (const q of [-0.28, 0, 0.28]) p.shine(rect(x + q * w - 5 * s, yy - h * 0.62, 10 * s, h * 0.4), k.light, 0.95);
    const r = w * 0.86;
    p.cel(curve([[x - r, yy - h + 5 * s, 1], [x - r * 0.62, yy - h - 6 * s], [x - w * 0.4, yy - h - 17 * s, 1], [x + w * 0.4, yy - h - 17 * s, 1], [x + r * 0.62, yy - h - 6 * s], [x + r, yy - h + 5 * s, 1], [x, yy - h + 3 * s]]), k.roof, k.roofDark, { off: 4 * s });
    yy -= h + 15 * s;
  }
  p.fill(rect(x - 2 * s, yy - 42 * s, 4 * s, 44 * s), k.roofDark);
  for (let i = 0; i < 4; i++) p.fill(oval(x, yy - (10 + i * 8) * s, (8 - i * 1.3) * s, 2.4 * s), k.roofDark);
}
