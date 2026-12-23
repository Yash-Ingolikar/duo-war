/** Short-lived sparks, puffs, slashes and numbers on the battlefield. */
import { BitmapFont, CanvasSource, BitmapText, Container, Sprite, Texture } from 'pixi.js';
import { INK, calm, canvas } from './look.ts';

export type FxName = 'burst' | 'spark' | 'puff' | 'ring' | 'slash' | 'streak' | 'plus' | 'shard' | 'disc' | 'dash';

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Texture {
  const [c, x] = canvas(w * 2, h * 2);
  x.scale(2, 2); x.translate(w / 2, h / 2); x.lineJoin = 'round';
  draw(x);
  return new Texture({ source: new CanvasSource({ resource: c, resolution: 2, scaleMode: 'linear' }) });
}
const star = (c: CanvasRenderingContext2D, r: number, n: number, inner: number, fill: string, line = 3) => {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI; const q = i % 2 ? r * inner : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  c.closePath(); c.fillStyle = fill; c.fill();
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
};
const textures = (): Record<FxName, Texture> => ({
  burst: paint(72, 72, (c) => { star(c, 32, 9, 0.5, '#fff'); star(c, 16, 7, 0.5, '#ffffffcc', 0); }),
  spark: paint(40, 40, (c) => star(c, 17, 5, 0.4, '#fff', 2)),
  puff: paint(44, 44, (c) => { c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }),
  ring: paint(140, 80, (c) => { for (const [col, w] of [[INK, 8], ['#fff', 4]] as const) { c.beginPath(); c.ellipse(0, 0, 60, 30, 0, 0, 7); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } }),
  slash: paint(120, 40, (c) => { c.beginPath(); c.moveTo(-56, 6); c.quadraticCurveTo(0, -26, 56, 4); c.quadraticCurveTo(0, -8, -56, 6); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }),
  streak: paint(64, 10, (c) => { c.fillStyle = INK; c.fillRect(-32, -4, 64, 8); c.fillStyle = '#fff'; c.fillRect(-31, -2, 62, 4); }),
  plus: paint(24, 24, (c) => { for (const [col, w] of [[INK, 9], ['#7dff8a', 5]] as const) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke(); } }),
  shard: paint(28, 40, (c) => { c.beginPath(); c.moveTo(0, -18); c.lineTo(10, 4); c.lineTo(0, 18); c.lineTo(-10, 2); c.closePath(); c.fillStyle = '#c9f3ff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }),
  disc: paint(68, 36, (c) => { c.beginPath(); c.ellipse(0, 0, 30, 14, 0, 0, 7); c.globalAlpha = 0.5; c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); }),
  dash: paint(90, 260, (c) => { c.beginPath(); c.moveTo(-40, -124); c.quadraticCurveTo(70, 0, -40, 124); c.quadraticCurveTo(14, 0, -40, -124); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); }),
});

interface Bit { s: Container; age: number; life: number; vx: number; vy: number; g: number; spin: number; from: number; to: number; fade: boolean; back?: () => void }
export interface Spray { x: number; y: number; vx?: number; vy?: number; g?: number; life?: number; size?: number; grow?: number; tint?: number | string; spin?: number; turn?: number; fade?: boolean; wide?: number }

const FONT = { fontFamily: 'damage', fontSize: 40 };

export class Effects {
  readonly layer = new Container();
  readonly tex = textures();
  private bits: Bit[] = [];
  private pool: Sprite[] = [];
  private words: BitmapText[] = [];

  add(name: FxName, o: Spray): void {
    if (this.bits.length > 240) return;
    const s = this.pool.pop() ?? new Sprite();
    s.texture = this.tex[name];
    s.anchor.set(0.5); s.alpha = 1; s.tint = o.tint ?? 0xffffff; s.rotation = o.turn ?? 0; s.position.set(o.x, o.y);
    this.push(s, o, () => { this.pool.push(s); });
    if (o.wide) s.scale.x *= o.wide;
  }
  private font = false;
  number(text: string, x: number, y: number, size: number, tint: number): void {
    if (this.words.length > 14) return;
    if (!this.font) {
      this.font = true;
      BitmapFont.install({ name: 'damage', chars: '0123456789', resolution: 2, style: { fontFamily: 'Modak', fontSize: 40, fill: '#ffffff', stroke: { color: INK, width: 9 } } });
    }
    const w = new BitmapText({ text, style: FONT });
    w.anchor.set(0.5); w.tint = tint; w.position.set(x, y);
    this.words.push(w);
    this.push(w, { x, y, vy: -size * 2.2, life: 0.65, size: size / 40, grow: 1.1 }, () => { this.words = this.words.filter((v) => v !== w); w.destroy(); });
  }
  spray(name: FxName, n: number, o: Spray & { speed: number; up?: boolean }): void {
    const count = calm ? Math.min(2, n) : n;
    for (let i = 0; i < count; i++) {
      const a = o.up ? Math.PI * (1.08 + Math.random() * 0.84) : Math.random() * 7;
      const v = o.speed * (0.4 + Math.random() * 0.6);
      this.add(name, { ...o, vx: Math.cos(a) * v, vy: Math.sin(a) * v, turn: Math.random() * 6 });
    }
  }
  private push(s: Container, o: Spray, back: () => void): void {
    const size = o.size ?? 1;
    s.scale.set(size);
    this.layer.addChild(s);
    this.bits.push({ s, age: 0, life: o.life ?? 0.3, vx: o.vx ?? 0, vy: o.vy ?? 0, g: o.g ?? 0, spin: o.spin ?? 0, from: size, to: size * (o.grow ?? 1), fade: o.fade ?? true, back });
  }
  frame(dt: number): void {
    this.bits = this.bits.filter((b) => {
      b.age += dt;
      if (b.age >= b.life) { this.layer.removeChild(b.s); b.back?.(); return false; }
      const k = b.age / b.life;
      b.vy += b.g * dt;
      b.s.x += b.vx * dt; b.s.y += b.vy * dt; b.s.rotation += b.spin * dt;
      const wide = b.s.scale.x / b.s.scale.y;
      const z = b.from + (b.to - b.from) * k;
      b.s.scale.set(z * wide, z);
      if (b.fade) b.s.alpha = k < 0.5 ? 1 : 2 - 2 * k;
      return true;
    });
  }
  clear(): void { for (const b of this.bits) { this.layer.removeChild(b.s); b.back?.(); } this.bits = []; }
}
