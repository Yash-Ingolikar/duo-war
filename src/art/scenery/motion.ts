/**
 * Small moving things on top of the still paintings. Runs every frame, so: few plain shapes, no
 * gradients, no clipping. Everything is a function of the time, so pausing the game pauses it too.
 */
import type { Ctx, MapId } from '../kit.ts';
import { arenaScale } from './arenas.ts';
import { mapScale } from './maps.ts';
import { TAU, alpha, seeded } from './paint.ts';

type Speck = readonly [number, number, number, number]; // x, y, size, phase: all 0 to 1
const made = new Map<string, Speck[]>();
function specks(key: string, n: number): Speck[] {
  const name = `${key} ${n}`; // the same details can come in different numbers
  let l = made.get(name);
  if (!l) {
    const r = seeded(key.length * 977 + key.charCodeAt(0) * 31 + n);
    made.set(name, (l = Array.from({ length: n }, () => [r(), r(), r(), r()] as const)));
  }
  return l;
}
const wrap = (v: number) => v - Math.floor(v);

/** Turning petals, confetti or leaves. `rise` below 0 goes up. */
function flakes(c: Ctx, key: string, n: number, w: number, h: number, t: number, o: { size: number; fall: number; drift: number; colors: readonly string[]; square?: boolean }): void {
  const l = specks(key, n);
  o.colors.forEach((col, ci) => {
    c.fillStyle = col;
    c.beginPath();
    for (let i = ci; i < n; i += o.colors.length) {
      const [a, b, s, q] = l[i];
      const speed = 0.7 + s * 0.6;
      const y = wrap(b + t * o.fall * speed) * (h + 40) - 20;
      const x = wrap(a + t * o.drift * speed + Math.sin(t * 0.9 + q * TAU) * 0.012) * (w + 60) - 30;
      const r = o.size * (0.6 + s * 0.8);
      const turn = t * (0.8 + q) + q * TAU;
      const thin = r * (0.3 + 0.7 * Math.abs(Math.sin(t * (1.6 + q) + q * 9)));
      if (o.square) {
        const cs = Math.cos(turn);
        const sn = Math.sin(turn);
        c.moveTo(x + r * cs - thin * sn, y + r * sn + thin * cs);
        c.lineTo(x - r * cs - thin * sn, y - r * sn + thin * cs);
        c.lineTo(x - r * cs + thin * sn, y - r * sn - thin * cs);
        c.lineTo(x + r * cs + thin * sn, y + r * sn - thin * cs);
        c.closePath();
      } else {
        c.moveTo(x + r * Math.cos(turn), y + r * Math.sin(turn));
        c.ellipse(x, y, r, thin * 0.6, turn, 0, TAU);
      }
    }
    c.fill();
  });
}
/** Glowing dots that climb and fade. */
function sparks(c: Ctx, key: string, n: number, w: number, y0: number, y1: number, t: number, size: number, speed: number, colors: readonly [string, string]): void {
  for (const [i, [a, b, s, q]] of specks(key, n).entries()) {
    const k = wrap(b + t * speed * (0.6 + s * 0.8));
    const x = wrap(a + Math.sin(t * 0.7 + q * TAU) * 0.014 + k * 0.05) * w;
    c.globalAlpha = Math.min(1, k * 8) * (1 - k) * (0.75 + 0.25 * Math.sin(t * 9 + q * 40));
    c.fillStyle = colors[i % 2];
    c.beginPath();
    c.arc(x, y0 + (y1 - y0) * k, size * (0.5 + s) * (1 - k * 0.5), 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
}
function rain(c: Ctx, key: string, n: number, w: number, h: number, t: number, k: number, col: string, a: number): void {
  c.strokeStyle = col;
  c.globalAlpha = a;
  c.lineWidth = 1.7 * k;
  c.beginPath();
  for (const [x0, y0, s] of specks(key, n)) {
    const y = wrap(y0 + t * (1.5 + s * 0.5)) * (h + 80 * k) - 40 * k;
    const x = wrap(x0 - t * 0.12) * (w + 80 * k) - y * 0.16;
    const l = (22 + s * 24) * k;
    c.moveTo(x, y);
    c.lineTo(x - l * 0.16, y + l);
  }
  c.stroke();
  c.globalAlpha = 1;
}
/** Rings where drops land. */
function splashes(c: Ctx, key: string, n: number, w: number, y0: number, y1: number, t: number, k: number, col: string): void {
  c.strokeStyle = col;
  c.lineWidth = 1.5 * k;
  for (const [a, b, s, q] of specks(key, n)) {
    const u = t * (1.2 + s * 0.6) + q;
    const age = wrap(u);
    const hop = Math.floor(u) * 0.381;
    c.globalAlpha = (1 - age) * 0.75;
    const r = (3 + age * 13) * k;
    c.beginPath();
    c.ellipse(wrap(a + hop) * w, y0 + wrap(b + hop * 1.7) * (y1 - y0), r, r * 0.3, 0, 0, TAU);
    c.stroke();
  }
  c.globalAlpha = 1;
}
/** 0 most of the time, then a soft double swell. Slow enough to be easy on the eyes. */
function flash(t: number, every: number, shift: number): number {
  const u = wrap(t / every + shift) * every;
  return u > 1.3 ? 0 : Math.sin((u / 1.3) * Math.PI) * (0.65 + 0.35 * Math.cos((u / 1.3) * TAU * 1.5));
}
function band(c: Ctx, x: number, y: number, rx: number, ry: number, col: string, a: number): void {
  c.globalAlpha = a;
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
  c.globalAlpha = 1;
}

export function drawMapMotion(c: Ctx, map: MapId, buff: number, width: number, height: number, horizon: number, seconds: number): void {
  const t = seconds;
  const s = Math.max(0.75, height / 620);
  const k = mapScale(width, horizon);
  const mid = width / 2;
  c.save();
  if (map === 'blossom') flakes(c, 'petal', buff === 0 ? 44 : 26, width, height, t, { size: 4.6 * s, fall: buff === 0 ? 0.1 : 0.05, drift: buff === 0 ? -0.16 : -0.04, colors: ['#ffb3cd', '#ffd9e4', '#ff9fc2'] });
  if (map === 'volcano') {
    sparks(c, 'ember', 30, width, height, horizon * 0.2, t, 2.4 * s, 0.09, ['#ffb648', '#ff7a35']);
    for (let i = 0; i < 8; i++) { const u = wrap(t * 0.42 + i * 0.137); const d = (((i * 53) % 17) / 8.5 - 1) * 95; c.globalAlpha = 1 - u; c.fillStyle = i % 2 ? '#ffd75a' : '#ff8a35'; c.beginPath(); c.arc(mid + d * u * k, horizon + (-178 - 250 * u + 270 * u * u) * k, 4.6 * k * (1 - u * 0.5), 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  if (map === 'rooftop') { // warning lights on the masts breathe
    for (const [i, x, h] of [[0, -330, 118], [1, 330, 126], [2, -1010, 150], [3, 1040, 140]]) band(c, mid + x * k, horizon - h * k, 9 * k, 9 * k, '#ffc27a', 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
  }
  if (buff === 0) {
    rain(c, 'rain', 90, width, height, t, s, '#e9fffb', 0.42);
    splashes(c, 'drop', 20, width, horizon + 20 * s, height, t, s, '#f4fffd');
    const f = flash(t, 9, 0.35);
    if (f > 0.01) { c.globalAlpha = f * 0.26; c.fillStyle = '#f2fff4'; c.fillRect(0, 0, width, horizon); c.globalAlpha = 1; }
  } else if (buff === 1) {
    flakes(c, 'confetti', 40, width, height, t, { size: 4 * s, fall: 0.07, drift: 0.015, square: true, colors: ['#ffd23c', '#ff7ab8', '#fff6d8', '#5fe0b8'] });
    c.fillStyle = '#fff2b0'; // searchlights sweep
    for (const [x, p] of [[-900, 0], [-430, 2], [430, 4], [900, 1]]) {
      const a = Math.sin(t * 0.35 + p) * 0.42;
      const l = horizon * 1.5;
      c.globalAlpha = 0.13;
      c.beginPath();
      c.moveTo(mid + x * k, horizon);
      c.lineTo(mid + x * k + Math.sin(a - 0.05) * l, horizon - Math.cos(a - 0.05) * l);
      c.lineTo(mid + x * k + Math.sin(a + 0.05) * l, horizon - Math.cos(a + 0.05) * l);
      c.fill();
    }
    c.globalAlpha = 1;
  } else if (buff === 2) {
    for (let i = 0; i < 6; i++) band(c, wrap(i / 6 + t * 0.008 * (1 + (i % 3) * 0.4)) * (width + 500 * s) - 250 * s, horizon + ((i * 0.37) % 1) * (height - horizon) * 0.8, 210 * s, 13 * s, '#dccbff', 0.17);
    for (const [a, b, z, q] of specks('wisp', 14)) {
      const x = wrap(a + Math.sin(t * 0.3 + q * TAU) * 0.03 + t * 0.006) * width;
      const y = horizon * 0.5 + b * (height - horizon * 0.6) + Math.sin(t * 0.8 + q * 12) * 10 * s;
      const g = 0.55 + 0.45 * Math.sin(t * 1.7 + q * 20);
      band(c, x, y, (7 + z * 5) * s, (7 + z * 5) * s, '#c9a6ff', 0.3 * g);
      band(c, x, y, 2.6 * s, 2.6 * s, '#ffffff', g);
    }
  }
  c.restore();
}

export function drawArenaMotion(c: Ctx, map: MapId, width: number, height: number, ground: number, seconds: number): void {
  const t = seconds;
  const k = arenaScale(width, ground);
  const mid = width / 2;
  const s = Math.max(0.75, height / 620);
  c.save();
  if (map === 'blossom') {
    flakes(c, 'gale', 60, width, height, t, { size: 5.6 * s, fall: 0.07, drift: -0.1, colors: ['#ffc0cc', '#ffe6e4', '#f48fae'] });
    flakes(c, 'gale-near', 9, width, height, t, { size: 13 * s, fall: 0.13, drift: -0.24, colors: ['#f7a3b8', '#e97c9f'] });
    for (const x of [-392, 392]) band(c, mid + x * k, ground - 128 * k, 34 * k, 36 * k, '#ffd98a', 0.14 + 0.07 * Math.sin(t * 5 + x) * Math.sin(t * 3.1));
  } else if (map === 'volcano') {
    sparks(c, 'rise', 64, width, height, height * 0.05, t, 3 * s, 0.13, ['#ffbe50', '#ff7f38']);
    sparks(c, 'rise-near', 10, width, height, height * 0.1, t, 7 * s, 0.2, ['#ff9a3c', '#ffd35c']);
    for (let i = 0; i < 16; i++) {
      const u = wrap(t * 0.4 + i * 0.0731);
      const d = (((i * 53) % 17) / 8.5 - 1) * 260;
      c.globalAlpha = 1 - u * u;
      c.fillStyle = i % 2 ? '#ffe27a' : '#ff8a35';
      c.beginPath();
      c.arc(mid + d * u * k, ground + (-385 - 420 * u + 520 * u * u) * k, 7 * k * (1 - u * 0.5), 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
    const f = flash(t, 7, 0.4);
    if (f > 0.01) { c.globalAlpha = f * 0.2; c.fillStyle = '#ffd9b0'; c.fillRect(0, 0, width, ground - 60 * k); c.globalAlpha = 1; }
  } else {
    rain(c, 'storm', 130, width, height, t, s, '#f3e6ff', 0.4);
    rain(c, 'storm-near', 14, width, height, t * 1.4, s * 2.1, '#ffffff', 0.3);
    splashes(c, 'puddle', 30, width, ground - 22 * k, height, t, s, '#ffeefb');
    for (const x of [-452, 452]) band(c, mid + x * k, ground - 438 * k, 16 * k, 16 * k, '#ffc27a', 0.45 + 0.45 * Math.sin(t * 2 + (x > 0 ? 1.6 : 0)));
    // the boards hum, and now and then one dips
    c.lineWidth = 6 * k;
    for (const [x, col, p] of [[-628, '#ff9fd0', 0], [628, '#a8fff0', 0.45]] as const) { c.strokeStyle = alpha(col, 0.35 + 0.25 * Math.sin(t * 3 + p * 9)); c.strokeRect(mid + (x - 104) * k, ground - 506 * k, 208 * k, 136 * k); }
  }
  c.restore();
}
