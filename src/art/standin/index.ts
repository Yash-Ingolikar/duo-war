/** Stand-in art: the playable concept's drawings, behind the art boundary. */
import { TROOPS } from '../../rules/index.ts';
import type { ArtKit, ClipInfo, Exit, HeroClip, TroopClip } from '../kit.ts';
import { Art as RawArt } from './draw.js';
import { drawArena, drawArenaMotion, drawMap, drawMapMotion } from './maps.ts';

interface Raw {
  troop(ctx: CanvasRenderingContext2D, id: number, anim: string, f: number, ranged: boolean): void;
  hero(ctx: CanvasRenderingContext2D, id: number, anim: string, f: number): void;
  shot(ctx: CanvasRenderingContext2D, id: number, t: number): void;
}
const Art = RawArt as unknown as Raw;

const CLIPS: Record<HeroClip, ClipInfo & { as: string }> = {
  idle: { frames: 4, seconds: 1.4, as: 'idle' },
  walk: { frames: 8, seconds: 0.6, as: 'walk' },
  attack: { frames: 8, seconds: 0.5, impact: 0.5, as: 'atk' },
  hit: { frames: 1, seconds: 0.2, as: 'hurt' },
  fall: { frames: 1, seconds: 0.6, as: 'hurt' },
  jump: { frames: 1, seconds: 0.7, as: 'jump' },
  defend: { frames: 1, seconds: 1, as: 'block' },
  special: { frames: 8, seconds: 0.45, impact: 0.5, as: 'atk' },
  power: { frames: 6, seconds: 1, as: 'cast' },
  victory: { frames: 6, seconds: 1, as: 'cast' },
};
const EXITS: Exit[] = TROOPS.map((t) => (['Ghost', 'Rock'].includes(['Water', 'Fire', 'Grass', 'Rock', 'Electric', 'c', 'p', 'l', 'g', 'q', 'm', 'Ghost'][t.type]) ? (t.type === 3 ? 'crumble' : 'vanish') : t.id % 3 === 0 ? 'fly' : 'drop'));
const COLORS: Record<number, string> = { 0: '#4fc3ff', 3: '#ff7a1f', 5: '#c98a55', 6: '#a4adc2', 7: '#c9b8a6', 9: '#ffe14d', 11: '#ffb400', 13: '#fff7e0', 21: '#b4ff3b', 23: '#19e0a6', 25: '#ffffff', 27: '#dfe6ff', 29: '#ff4fb0' };

const heroAs = (id: number, clip: HeroClip) => (clip === 'special' ? ['dash', 'atk', 'dash', 'cast'][id] : CLIPS[clip].as);

export const standIn: ArtKit = {
  async load() { await document.fonts.ready; },
  outlined: false,
  personHeight: 104,
  troopBox: { left: 75, right: 95, up: 138, down: 12 },
  heroBox: { left: 85, right: 110, up: 150, down: 14 },
  troopClip: (_, clip: TroopClip) => CLIPS[clip],
  drawTroop: (ctx, id, clip, t) => Art.troop(ctx, id, CLIPS[clip].as, t, TROOPS[id].ranged),
  troopExit: (id) => EXITS[id],
  troopHeight: (id) => (TROOPS[id].big ? 112 : 100),
  heroClip: (_, clip) => CLIPS[clip],
  drawHero: (ctx, id, clip, t) => Art.hero(ctx, id, heroAs(id, clip), t),
  drawShot: (ctx, troop, t) => Art.shot(ctx, troop, t * 20),
  drawDuelShot(ctx, kind, _hero, t) {
    if (kind === 'bullet' || kind === 'roll') { ctx.scale(kind === 'roll' ? 1.7 : 1.2, kind === 'roll' ? 1.7 : 1.2); Art.shot(ctx, 14, t * 20); }
    else if (kind === 'fire') { ctx.scale(1.6, 1.6); Art.shot(ctx, 3, t * 20); }
    else { ctx.scale(1.4, 1.4); Art.shot(ctx, 0, t * 20); }
  },
  shotColor: (troop) => COLORS[troop] ?? '#ffffff',
  drawMap, drawMapMotion, drawArena, drawArenaMotion,
};
