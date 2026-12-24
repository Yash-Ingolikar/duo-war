/**
 * Flat cel painting for scenery. Same light as the characters (upper right), but no ink lines:
 * only fighters are outlined, so they always stand in front of the place they fight in.
 */
import type { Ctx } from '../kit.ts';

export type P2 = readonly [number, number, (0 | 1)?];
/** Colour of the light: each colour is multiplied by `mul`, then pulled towards `fog` by `mix`. */
export interface Grade { mul: readonly [number, number, number]; fog: string; mix: number }
export const DAYLIGHT: Grade = { mul: [1, 1, 1], fog: '#ffffff', mix: 0 };

const LX = 0.5;
const LY = -0.86;
export const TAU = Math.PI * 2;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function seeded(s: number): () => number {
  let v = s;
  return () => (v = (v * 16807) % 2147483647) / 2147483647;
}

export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
const toHex = (v: readonly number[]) => '#' + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, k: number) => {
  const x = rgb(a);
  const y = rgb(b);
  return toHex(x.map((v, i) => lerp(v, y[i], k)));
};
export const alpha = (hex: string, a: number) => `rgba(${rgb(hex).join(',')},${a})`;

/** Smooth outline through points. A third value of 1 makes a sharp corner. */
export function curve(pts: readonly P2[], open = false): Path2D {
  const path = new Path2D();
  const n = pts.length;
  path.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const z = open && i === 0 ? a : pts[(i - 1 + n) % n];
    const d = open && i === n - 2 ? b : pts[(i + 2) % n];
    const o = a[2] ? [(b[0] - a[0]) / 3, (b[1] - a[1]) / 3] : [(b[0] - z[0]) / 6, (b[1] - z[1]) / 6];
    const e = b[2] ? [(b[0] - a[0]) / 3, (b[1] - a[1]) / 3] : [(d[0] - a[0]) / 6, (d[1] - a[1]) / 6];
    path.bezierCurveTo(a[0] + o[0], a[1] + o[1], b[0] - e[0], b[1] - e[1], b[0], b[1]);
  }
  if (!open) path.closePath();
  return path;
}
export function poly(pts: readonly P2[], open = false): Path2D {
  const path = new Path2D();
  pts.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
  if (!open) path.closePath();
  return path;
}
export function rect(x: number, y: number, w: number, h: number): Path2D {
  const path = new Path2D();
  path.rect(x, y, w, h);
  return path;
}
export function oval(x: number, y: number, rx: number, ry = rx): Path2D {
  const path = new Path2D();
  path.ellipse(x, y, rx, ry, 0, 0, TAU);
  return path;
}
export function blobs(list: readonly (readonly [number, number, number])[]): Path2D {
  const path = new Path2D();
  for (const [x, y, r] of list) { path.moveTo(x + r, y); path.arc(x, y, r, 0, TAU); }
  return path;
}

export interface CelOptions { off?: number; hi?: string; hiOff?: number; inside?: () => void }

export class Painter {
  private seen = new Map<string, string>();
  constructor(readonly c: Ctx, readonly grade: Grade = DAYLIGHT) {}

  /** The colour as it looks in this light. Use for everything that does not shine by itself. */
  lit(hex: string): string {
    let v = this.seen.get(hex);
    if (!v) {
      const { mul, fog, mix: m } = this.grade;
      const f = rgb(fog);
      v = toHex(rgb(hex).map((x, i) => lerp(x * mul[i], f[i], m)));
      this.seen.set(hex, v);
    }
    return v;
  }

  /** One solid shape: shade tone, with the base tone pushed towards the light. */
  cel(path: Path2D, base: string, shade: string, o: CelOptions = {}): void {
    const { c } = this;
    const off = o.off ?? 6;
    c.fillStyle = this.lit(shade);
    c.fill(path);
    c.save();
    c.clip(path);
    c.translate(LX * off, LY * off);
    c.fillStyle = this.lit(base);
    c.fill(path);
    c.translate(-LX * off, -LY * off);
    if (o.hi) {
      const h = o.hiOff ?? 3;
      const edge = rect(-6000, -6000, 12000, 12000);
      edge.addPath(path, new DOMMatrix([1, 0, 0, 1, -LX * h, -LY * h]));
      c.fillStyle = this.lit(o.hi);
      c.fill(edge, 'evenodd');
    }
    o.inside?.();
    c.restore();
  }

  fill(path: Path2D, color: string, a = 1): void {
    const { c } = this;
    c.globalAlpha = a;
    c.fillStyle = this.lit(color);
    c.fill(path);
    c.globalAlpha = 1;
  }
  line(path: Path2D, color: string, width: number, a = 1): void {
    const { c } = this;
    c.globalAlpha = a;
    c.strokeStyle = this.lit(color);
    c.lineWidth = width;
    c.lineCap = c.lineJoin = 'round';
    c.stroke(path);
    c.globalAlpha = 1;
  }

  // ---- things that shine: never graded ----
  shine(path: Path2D, color: string, a = 1): void {
    const { c } = this;
    c.globalAlpha = a;
    c.fillStyle = color;
    c.fill(path);
    c.globalAlpha = 1;
  }
  halo(x: number, y: number, r: number, color: string, a = 0.6, squash = 1): void {
    const { c } = this;
    c.save();
    c.translate(x, y);
    c.scale(1, squash);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, alpha(color, a));
    g.addColorStop(0.4, alpha(color, a * 0.42));
    g.addColorStop(1, alpha(color, 0));
    c.fillStyle = g;
    c.fillRect(-r, -r, r * 2, r * 2);
    c.restore();
  }
  neon(path: Path2D, color: string, width: number): void {
    const { c } = this;
    c.save();
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = color;
    for (const [w, a] of [[5, 0.1], [3, 0.16], [1.9, 0.3]]) { c.globalAlpha = a; c.lineWidth = width * w; c.stroke(path); }
    c.globalAlpha = 1;
    c.lineWidth = width;
    c.stroke(path);
    c.strokeStyle = mix(color, '#ffffff', 0.75);
    c.lineWidth = width * 0.4;
    c.stroke(path);
    c.restore();
  }
  sky(x: number, y: number, w: number, h: number, stops: readonly (readonly [number, string])[]): void {
    const { c } = this;
    const g = c.createLinearGradient(0, y, 0, y + h);
    for (const [k, col] of stops) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
  }
  /** Straight beams from a point: sun rays, searchlights. */
  beam(x: number, y: number, angle: number, spread: number, length: number, color: string, a: number): void {
    const { c } = this;
    const g = c.createRadialGradient(x, y, 0, x, y, length);
    g.addColorStop(0, alpha(color, a));
    g.addColorStop(1, alpha(color, 0));
    c.fillStyle = g;
    const at = (d: number): P2 => [x + Math.sin(d) * length, y - Math.cos(d) * length];
    c.fill(poly([[x, y], at(angle - spread / 2), at(angle + spread / 2)]));
  }
}
