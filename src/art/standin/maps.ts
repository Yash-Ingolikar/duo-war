/** Stand-in maps: flat shapes, enough to tell the three apart. */
import type { Ctx, MapId } from '../kit.ts';

const PLAN: Record<MapId, { sky: [string, string]; far: string; near: string; ground: [string, string]; dot: string }> = {
  blossom: { sky: ['#58c4f5', '#c3ecfb'], far: '#7fb2d9', near: '#ff8fb8', ground: ['#8fdc6e', '#7ccf60'], dot: '#ffa6c9' },
  volcano: { sky: ['#3a1420', '#b8402a'], far: '#2b1019', near: '#5a2230', ground: ['#6b4a48', '#5e403f'], dot: '#ff7a1f' },
  rooftop: { sky: ['#140d38', '#5a2a86'], far: '#1f1447', near: '#33206e', ground: ['#55608c', '#4a547e'], dot: '#36d6ff' },
};
const TINT = ['#3b5f8f', '#8a3f9c', '#1a1147'];
const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function drawMap(ctx: Ctx, map: MapId, buff: number, w: number, h: number, horizon: number): void {
  const p = PLAN[map];
  const r = random(77);
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, p.sky[0]); g.addColorStop(1, p.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, horizon + 2);
  ctx.fillStyle = map === 'volcano' ? '#ffb45a' : '#fff6cf';
  ctx.beginPath(); ctx.arc(w * 0.72, horizon * 0.42, horizon * 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = p.far;
  if (map === 'rooftop') for (let i = 0; i < 26; i++) { const bh = horizon * (0.25 + r() * 0.55); ctx.fillRect((i * w) / 25 - 10, horizon - bh, w / 22, bh); } else {
    ctx.beginPath(); ctx.moveTo(w * 0.06, horizon); ctx.lineTo(w * 0.26, horizon * 0.25); ctx.lineTo(w * 0.33, horizon * 0.25); ctx.lineTo(w * 0.56, horizon); ctx.fill();
  }
  ctx.fillStyle = p.near;
  for (let i = 0; i < 22; i++) { const x = (i * w) / 21; const s = horizon * (0.12 + r() * 0.12); ctx.beginPath(); ctx.arc(x, horizon - s * 0.4, s, 0, 7); ctx.fill(); }
  ctx.fillStyle = p.ground[0]; ctx.fillRect(0, horizon, w, h - horizon);
  ctx.fillStyle = p.ground[1];
  for (let i = 1; i < 9; i += 2) { const a = (w / 9) * i; const b = a + w / 9; const m = w / 2; ctx.beginPath(); ctx.moveTo(m + (a - m) * 0.86, horizon); ctx.lineTo(m + (b - m) * 0.86, horizon); ctx.lineTo(m + (b - m) * 1.12, h); ctx.lineTo(m + (a - m) * 1.12, h); ctx.fill(); }
  ctx.fillStyle = p.dot;
  for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.ellipse(r() * w, horizon + r() * (h - horizon), 3, 1.6, 0, 0, 7); ctx.fill(); }
  if (buff >= 0) { ctx.globalAlpha = 0.34; ctx.fillStyle = TINT[buff]; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
}

export function drawMapMotion(ctx: Ctx, map: MapId, buff: number, w: number, h: number, _horizon: number, s: number): void {
  if (buff === 0) {
    ctx.strokeStyle = '#d8ecff'; ctx.lineWidth = 1.3; ctx.beginPath();
    for (let i = 0; i < 60; i++) { const x = (((i * 131.7 - s * 160) % w) + w) % w; const y = (i * 71.3 + s * 820) % h; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16); }
    ctx.stroke();
    return;
  }
  ctx.fillStyle = PLAN[map].dot;
  for (let i = 0; i < 24; i++) {
    const up = map === 'volcano' ? -1 : 1;
    const y = ((((i * 97 + up * s * (14 + (i % 5) * 5)) % h) + h) % h);
    ctx.beginPath(); ctx.ellipse((i * 173 + Math.sin(s + i) * 24 + s * 12) % w, y, 4, 2.2, s + i, 0, 7); ctx.fill();
  }
}

export function drawArena(ctx: Ctx, map: MapId, w: number, h: number, ground: number): void {
  drawMap(ctx, map, -1, w, h, ground - h * 0.06);
  ctx.fillStyle = '#1b1230'; ctx.globalAlpha = 0.25; ctx.fillRect(0, ground - h * 0.06, w, 4); ctx.globalAlpha = 1;
}
export function drawArenaMotion(ctx: Ctx, map: MapId, w: number, h: number, ground: number, s: number): void {
  drawMapMotion(ctx, map, -1, w, h, ground, s);
}
