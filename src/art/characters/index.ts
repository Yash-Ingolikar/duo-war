/**
 * The final characters, plugged into the art boundary.
 *
 * characterKit(fallback) draws every character that is finished and asks `fallback` for the rest, so new
 * characters appear by adding their file to the imports below. Maps always come from `fallback`.
 */
import type { ArtKit, Box, Ctx, HeroClip, TroopClip } from '../kit.ts';
import { CHAR, drawChar } from './core.js';
import { FX } from './fx.js';
import type { Character, Clip } from './kit.d.ts';
import './elements.js';
import './city.js';
import './midnight.js';
import './heroes.js';

export { TEAMS } from './core.js';
export { AUDIO, audioOn, play as playSound } from './sound.js';

const all = Object.entries(CHAR).map(([key, c]) => ({ key, c }));
type Entry = (typeof all)[number];
const byNumber = (list: Entry[]) => new Map(list.map((e) => [e.c.num, e]));
const troops = byNumber(all.filter((e) => e.c.group !== 'Heroes'));
const heroes = byNumber(all.filter((e) => e.c.group === 'Heroes'));

/** The game's clip names, and what the drawings call them. `strike` is a hero's single blow. */
const NAMES: Partial<Record<HeroClip, string[]>> = { fall: ['die'], power: ['ultimate'], attack: ['strike', 'attack'] };
const nameOf = (c: Character, clip: HeroClip) => [...(NAMES[clip] ?? []), clip].find((n) => n in c.clips) ?? 'idle';
const FRAMES: Record<HeroClip, number> = { idle: 10, walk: 14, attack: 18, hit: 6, fall: 16, jump: 10, defend: 6, special: 18, power: 24, victory: 20 };

const info = (c: Character, clip: HeroClip) => {
  const k: Clip = c.clips[nameOf(c, clip)]!;
  return { frames: FRAMES[clip], seconds: k.dur, ...(k.land?.[0] !== undefined ? { impact: k.land[0] / k.dur } : {}) };
};

const LINE = 1.15; // a little heavier than in close-ups, so faces survive at battle size

function draw(ctx: Ctx, { key, c }: Entry, clip: HeroClip, t: number, team: number): void {
  const name = nameOf(c, clip);
  const k = c.clips[name]!;
  const time = Math.min(t, 0.9999) * k.dur;
  // The game carries jumping heroes and troops that are knocked into the sky. Everything else moves inside its own frame.
  const carried = clip === 'jump' || (clip === 'fall' && c.exit === 'fly');
  const p = k.pose(time);
  ctx.save();
  ctx.globalAlpha *= p.al;
  if (!carried) ctx.translate(p.rx, p.ry);
  drawChar(ctx, key, name, time, team === 0 ? 'blue' : 'red', LINE, true, true);
  ctx.restore();
}

const box = (list: Iterable<Entry>): Box => {
  const b = { left: 0, right: 0, up: 0, down: 0 };
  for (const { c } of list) {
    const [x, y, w, h] = c.box;
    b.left = Math.max(b.left, -x); b.right = Math.max(b.right, x + w); b.up = Math.max(b.up, -y); b.down = Math.max(b.down, y + h);
  }
  return b;
};

/** Sounds of a clip as [moment 0 to 1, sound name]. Play them with playSound. */
export function clipSounds(kind: 'troop' | 'hero', id: number, clip: HeroClip): [number, string][] {
  const e = (kind === 'troop' ? troops : heroes).get(id);
  if (!e) return [];
  const k = e.c.clips[nameOf(e.c, clip)]!;
  return k.ev.map(([t, name]) => [t / k.dur, name]);
}

/** Draws a flying shot in its own colours, moving right. */
function shot(ctx: Ctx, kind: string, t: number): void {
  ctx.save();
  FX[kind]!(ctx, 0.3, { t, x: 0, y: 0, vx: 1, vy: 0, r: t * 12, s: 1 });
  ctx.restore();
}

export function characterKit(fallback: ArtKit): ArtKit {
  const PERSON = 250;
  /** The stand-in may use other units, so its drawings are resized to match. */
  const k = PERSON / fallback.personHeight;
  const resized = (ctx: Ctx, fn: () => void) => { ctx.save(); ctx.scale(k, k); fn(); ctx.restore(); };
  const merge = (a: Box, b: Box): Box => ({ left: Math.max(a.left, b.left * k), right: Math.max(a.right, b.right * k), up: Math.max(a.up, b.up * k), down: Math.max(a.down, b.down * k) });
  const troopsMissing = troops.size < 30;
  const heroesMissing = heroes.size < 4;
  return {
    load: () => fallback.load(),
    personHeight: PERSON,
    troopBox: troopsMissing ? merge(box(troops.values()), fallback.troopBox) : box(troops.values()),
    heroBox: heroesMissing ? merge(box(heroes.values()), fallback.heroBox) : box(heroes.values()),
    troopClip: (id, clip) => { const e = troops.get(id); return e ? info(e.c, clip) : fallback.troopClip(id, clip); },
    drawTroop: (ctx, id, clip: TroopClip, t, team) => {
      const e = troops.get(id);
      if (e) draw(ctx, e, clip, t, team); else resized(ctx, () => fallback.drawTroop(ctx, id, clip, t, team));
    },
    troopExit: (id) => { const e = troops.get(id); return e ? e.c.exit ?? 'drop' : fallback.troopExit(id); },
    troopHeight: (id) => troops.get(id)?.c.h ?? fallback.troopHeight(id) * k,
    heroClip: (id, clip) => { const e = heroes.get(id); return e ? info(e.c, clip) : fallback.heroClip(id, clip); },
    drawHero: (ctx, id, clip, t, team) => {
      const e = heroes.get(id);
      if (e) draw(ctx, e, clip, t, team); else resized(ctx, () => fallback.drawHero(ctx, id, clip, t, team));
    },
    drawShot: (ctx, id, t) => {
      const kind = troops.get(id)?.c.shot;
      if (kind && FX[kind]) shot(ctx, kind, t); else resized(ctx, () => fallback.drawShot(ctx, id, t));
    },
    drawDuelShot: (ctx, kind, hero, t) => {
      const name = kind === 'power' ? `power${hero}` : kind;
      if (FX[name]) shot(ctx, name, t); else resized(ctx, () => fallback.drawDuelShot(ctx, kind, hero, t));
    },
    shotColor: (id) => troops.get(id)?.c.shotCol ?? fallback.shotColor(id),
    drawMap: (...args) => fallback.drawMap(...args),
    drawArena: (...args) => fallback.drawArena(...args),
  };
}
