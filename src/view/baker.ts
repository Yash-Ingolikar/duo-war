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

const STAND_INS: readonly HeroClip[] = ['idle', 'walk', 'attack'];
const LATER = Symbol('later');

export class Baker {
  /** Texture pixels per drawing unit. */
  scale = 0;
  private strips = new Map<string, Strip>();
  private bounds = new Map<string, Box[]>();
  private jobs = new Map<string, Generator<void, Strip>>();
  private urgent = new Set<string>();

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
    this.jobs.clear();
    this.urgent.clear();
  }
  dispose(): void { this.clear(); }

  has = (kind: Kind, id: number, clip: HeroClip, side: Side) => this.strips.has(`${kind}${id}${clip}${side}`);

  /**
   * The strip if it is ready. If not, it is made next, and until then the character keeps a pose it already has.
   * Only a character with nothing at all is drawn on the spot.
   */
  strip(kind: Kind, id: number, clip: HeroClip, side: Side): Strip {
    const key = `${kind}${id}${clip}${side}`;
    const ready = this.strips.get(key);
    if (ready) return ready;
    for (const other of STAND_INS) {
      const s = this.strips.get(`${kind}${id}${other}${side}`);
      if (s) { this.ask(key, kind, id, clip, side); this.urgent.add(key); return s; }
    }
    this.ask(key, kind, id, clip, side);
    return this.finish(key);
  }
  private ask(key: string, kind: Kind, id: number, clip: HeroClip, side: Side): void {
    if (!this.jobs.has(key) && !this.strips.has(key)) this.jobs.set(key, this.bake(kind, id, clip, side));
  }
  private finish(key: string, until = Infinity): Strip {
    const job = this.jobs.get(key)!;
    for (;;) {
      const step = job.next();
      if (step.done) { this.jobs.delete(key); this.urgent.delete(key); this.strips.set(key, step.value); return step.value; }
      if (performance.now() > until) throw LATER;
    }
  }

  /** Asks for these to be made soon. */
  want(kind: Kind, id: number, side: Side, clips: readonly HeroClip[] = ['walk', 'attack', 'fall', 'idle'], soon = false): void {
    for (const clip of clips) { const key = `${kind}${id}${clip}${side}`; this.ask(key, kind, id, clip, side); if (soon && this.jobs.has(key)) this.urgent.add(key); }
  }
  /** Spends about `ms` on waiting strips, one drawing at a time. */
  work(ms: number): void {
    const end = performance.now() + ms;
    try {
      while (this.jobs.size && performance.now() < end) {
        const [first] = this.urgent.size ? this.urgent : this.jobs.keys();
        this.finish(first, end);
      }
    } catch (e) { if (e !== LATER) throw e; }
  }
  get busy(): boolean { return this.jobs.size > 0; }

  private draw(ctx: Ctx, kind: Kind, id: number, clip: HeroClip, t: number, side: Side): void {
    if (kind === 'troop') this.kit.drawTroop(ctx, id, clip as TroopClip, t, side);
    else this.kit.drawHero(ctx, id as HeroId, clip, t, side);
  }

  private *measure(kind: Kind, id: number, clip: HeroClip, times: number[]): Generator<void, Box[]> {
    const key = `${kind}${id}${clip}`;
    let list = this.bounds.get(key);
    if (list) return list;
    const box = kind === 'troop' ? this.kit.troopBox : this.kit.heroBox;
    const w = box.left + box.right;
    const h = box.up + box.down;
    const k = 110 / Math.max(w, h);
    const [c, ctx] = canvas(w * k, h * k, true);
    list = [];
    for (const t of times) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.setTransform(k, 0, 0, k, box.left * k, box.up * k);
      ctx.save(); this.draw(ctx, kind, id, clip, t, 0); ctx.restore();
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let [x0, y0, x1, y1] = [c.width, c.height, -1, -1];
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
        if (data[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0) { list.push({ left: 1, right: 1, up: 1, down: 1 }); continue; }
      const pad = 9 + 1 / k; // room for the outline, and for what the small copy missed
      list.push({ left: box.left - x0 / k + pad, right: (x1 + 1) / k - box.left + pad, up: box.up - y0 / k + pad, down: (y1 + 1) / k - box.up + pad });
      yield;
    }
    this.bounds.set(key, list);
    return list;
  }

  private *bake(kind: Kind, id: number, clip: HeroClip, side: Side): Generator<void, Strip> {
    const info = kind === 'troop' ? this.kit.troopClip(id, clip as TroopClip) : this.kit.heroClip(id as HeroId, clip);
    const n = Math.max(1, Math.min(info.frames, MOST[clip]));
    const times = Array.from({ length: n }, (_, i) => (LOOPS.has(clip) ? i / n : n === 1 ? 0.5 : i / (n - 1)));
    const boxes = yield* this.measure(kind, id, clip, times);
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
    for (const [i, t] of times.entries()) {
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
      yield;
    }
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
