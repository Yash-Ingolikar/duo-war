/**
 * Turns the art kit's drawings into sprite strips. One strip per character, clip and team, trimmed to what is
 * really drawn. Strips are made ahead in idle moments; one that is needed early is made on the spot.
 */
import { CanvasSource, Rectangle, Texture } from 'pixi.js';
import type { ArtKit, Box, Ctx, HeroClip, TroopClip } from '../art/kit.ts';
import type { HeroId } from '../rules/index.ts';
import type { Side } from '../sim/index.ts';
import { TEAM_GLOW, canvas } from './look.ts';

export type Kind = 'troop' | 'hero';
export interface Strip {
  frames: { texture: Texture; anchorX: number; anchorY: number }[];
  seconds: number;
  impact: number;
}
/** Enough frames to look smooth at battle size. */
const MOST: Record<HeroClip, number> = { idle: 6, walk: 10, attack: 12, hit: 2, fall: 9, jump: 4, defend: 2, special: 8, power: 12, victory: 8 };
const LOOPS = new Set<HeroClip>(['idle', 'walk']);

export class Baker {
  /** Texture pixels per drawing unit. */
  scale = 0;
  private strips = new Map<string, Strip>();
  private bounds = new Map<string, Box[]>();
  private queue: (() => void)[] = [];

  constructor(private readonly kit: ArtKit) {}

  /** Sets the size characters appear at. Small changes keep the strips already made. */
  setScale(scale: number): void {
    if (this.scale && Math.abs(scale / this.scale - 1) < 0.12) return;
    this.scale = scale;
    this.clear();
  }

  private clear(): void {
    for (const s of this.strips.values()) s.frames[0]?.texture.source.destroy();
    this.strips.clear();
    this.queue = [];
  }
  dispose(): void { this.clear(); }

  has = (kind: Kind, id: number, clip: HeroClip, side: Side) => this.strips.has(`${kind}${id}${clip}${side}`);

  strip(kind: Kind, id: number, clip: HeroClip, side: Side): Strip {
    const key = `${kind}${id}${clip}${side}`;
    let s = this.strips.get(key);
    if (!s) this.strips.set(key, (s = this.bake(kind, id, clip, side)));
    return s;
  }

  /** Asks for these to be made soon. */
  want(kind: Kind, id: number, side: Side, clips: readonly HeroClip[] = ['walk', 'attack', 'fall', 'idle']): void {
    for (const clip of clips) if (!this.has(kind, id, clip, side)) this.queue.push(() => { this.strip(kind, id, clip, side); });
  }
  /** Spends up to `ms` on waiting strips. */
  work(ms: number): void {
    const end = performance.now() + ms;
    while (this.queue.length && performance.now() < end) this.queue.shift()!();
  }

  private draw(ctx: Ctx, kind: Kind, id: number, clip: HeroClip, t: number, side: Side): void {
    if (kind === 'troop') this.kit.drawTroop(ctx, id, clip as TroopClip, t, side);
    else this.kit.drawHero(ctx, id as HeroId, clip, t, side);
  }

  private measure(kind: Kind, id: number, clip: HeroClip, times: number[]): Box[] {
    const key = `${kind}${id}${clip}`;
    let list = this.bounds.get(key);
    if (list) return list;
    const box = kind === 'troop' ? this.kit.troopBox : this.kit.heroBox;
    const w = box.left + box.right;
    const h = box.up + box.down;
    const k = 110 / Math.max(w, h);
    const [c, ctx] = canvas(w * k, h * k, true);
    list = times.map((t) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.setTransform(k, 0, 0, k, box.left * k, box.up * k);
      ctx.save(); this.draw(ctx, kind, id, clip, t, 0); ctx.restore();
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let [x0, y0, x1, y1] = [c.width, c.height, -1, -1];
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
        if (data[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0) return { left: 1, right: 1, up: 1, down: 1 };
      const pad = 9 + 1 / k; // room for the outline, and for what the small copy missed
      return { left: box.left - x0 / k + pad, right: (x1 + 1) / k - box.left + pad, up: box.up - y0 / k + pad, down: (y1 + 1) / k - box.up + pad };
    });
    this.bounds.set(key, list);
    return list;
  }

  private bake(kind: Kind, id: number, clip: HeroClip, side: Side): Strip {
    const info = kind === 'troop' ? this.kit.troopClip(id, clip as TroopClip) : this.kit.heroClip(id as HeroId, clip);
    const n = Math.max(1, Math.min(info.frames, MOST[clip]));
    const times = Array.from({ length: n }, (_, i) => (LOOPS.has(clip) ? i / n : n === 1 ? 0.5 : i / (n - 1)));
    const boxes = this.measure(kind, id, clip, times);
    const s = this.scale;
    const cell = (b: Box) => [Math.ceil((b.left + b.right) * s), Math.ceil((b.up + b.down) * s)] as const;
    // rows no wider than 2000 pixels, which every phone can hold
    const spots: { x: number; y: number; w: number; h: number }[] = [];
    let [x, y, row, width] = [0, 0, 0, 0];
    for (const b of boxes) {
      const [w, h] = cell(b);
      if (x + w > 2000 && x > 0) { x = 0; y += row + 2; row = 0; }
      spots.push({ x, y, w, h });
      x += w + 2; row = Math.max(row, h); width = Math.max(width, x);
    }
    const [sheet, out] = canvas(width, y + row);
    const [body, b] = canvas(Math.max(...spots.map((q) => q.w)), Math.max(...spots.map((q) => q.h)));
    const [shape, f] = canvas(body.width, body.height);
    const rim = Math.max(1, (this.kit.personHeight / 250) * 5 * s);
    times.forEach((t, i) => {
      const { left, up } = boxes[i];
      const q = spots[i];
      b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, body.width, body.height);
      b.setTransform(s, 0, 0, s, left * s, up * s);
      b.save(); this.draw(b, kind, id, clip, t, side); b.restore();
      f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, shape.width, shape.height);
      f.drawImage(body, 0, 0);
      f.globalCompositeOperation = 'source-in'; f.fillStyle = TEAM_GLOW[side]; f.fillRect(0, 0, shape.width, shape.height);
      for (let a = 0; a < 8; a++) out.drawImage(shape, 0, 0, q.w, q.h, q.x + Math.cos((a * Math.PI) / 4) * rim, q.y + Math.sin((a * Math.PI) / 4) * rim, q.w, q.h);
      out.drawImage(body, 0, 0, q.w, q.h, q.x, q.y, q.w, q.h);
    });
    const source = new CanvasSource({ resource: sheet, scaleMode: 'linear' });
    return {
      seconds: info.seconds,
      impact: info.impact ?? 0.5,
      frames: spots.map((q, i) => ({
        texture: new Texture({ source, frame: new Rectangle(q.x, q.y, q.w, q.h) }),
        anchorX: (boxes[i].left * s) / q.w,
        anchorY: (boxes[i].up * s) / q.h,
      })),
    };
  }
}
