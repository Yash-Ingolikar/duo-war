/**
 * THE ART BOUNDARY
 *
 * Everything drawn for a character, shot or map comes from one ArtKit. The game picks it in
 * src/art/index.ts. Final art replaces the stand-in there, and nothing else has to change.
 *
 * Drawing space: feet at (0, 0), up is negative, facing right. Units are the kit's own:
 * `personHeight` says how tall a grown person is in them.
 * The game mirrors, scales and caches the drawings, so a draw call may be slow but must depend only
 * on its arguments. The team outline is added by the game; `team` is there for clothes and headbands.
 */
import type { HeroId } from '../rules/index.ts';
import type { DuelShot, Side } from '../sim/index.ts';

export type Ctx = CanvasRenderingContext2D;

export const TROOP_CLIPS = ['idle', 'walk', 'attack', 'hit', 'fall'] as const;
export type TroopClip = (typeof TROOP_CLIPS)[number];
export const HERO_CLIPS = [...TROOP_CLIPS, 'jump', 'defend', 'special', 'power', 'victory'] as const;
export type HeroClip = (typeof HERO_CLIPS)[number];

export interface ClipInfo {
  /** Frames cached for this clip. */
  frames: number;
  /** Length of one play-through at normal speed. */
  seconds: number;
  /** Attack-like clips only: the moment, 0 to 1, when the blow lands or the shot leaves. */
  impact?: number;
}

/** How a fallen troop leaves the field. The game moves it; the `fall` clip is the body language. */
export type Exit = 'drop' | 'fly' | 'vanish' | 'crumble';

export const MAPS = ['blossom', 'volcano', 'rooftop'] as const;
export type MapId = (typeof MAPS)[number];

export interface ArtKit {
  /** Fonts, images, sounds. Resolves when drawing can start. */
  load(): Promise<void>;

  /** Height of an ordinary grown person in drawing units. Everything is scaled from this. */
  readonly personHeight: number;
  /** Space around the feet each frame may use, in drawing units. */
  readonly troopBox: Box;
  readonly heroBox: Box;

  troopClip(id: number, clip: TroopClip): ClipInfo;
  /** `t` runs 0 to 1 through the clip. */
  drawTroop(ctx: Ctx, id: number, clip: TroopClip, t: number, team: Side): void;
  troopExit(id: number): Exit;
  /** Height of the drawing, for the health bar. */
  troopHeight(id: number): number;

  heroClip(id: HeroId, clip: HeroClip): ClipInfo;
  drawHero(ctx: Ctx, id: HeroId, clip: HeroClip, t: number, team: Side): void;

  /** A ranged attack in flight: centred on (0, 0), moving right, about 20 units wide. */
  drawShot(ctx: Ctx, troop: number, t: number): void;
  drawDuelShot(ctx: Ctx, kind: DuelShot['kind'], hero: HeroId, t: number): void;
  /** Flat colour for this character's bursts and trails. */
  shotColor(troop: number): string;

  /**
   * The still battlefield. The ground starts at `horizon` and fills to the bottom.
   * `buff` is -1, or 0 Weather, 1 City, 2 Midnight: it changes sky and light, never the map itself.
   */
  drawMap(ctx: Ctx, map: MapId, buff: number, width: number, height: number, horizon: number): void;
  /** Small moving details over the battlefield, such as petals and rain. Runs every frame, so keep it cheap. */
  drawMapMotion?(ctx: Ctx, map: MapId, buff: number, width: number, height: number, horizon: number, seconds: number): void;
  /** The duel's own background. Fighters stand on `ground`. */
  drawArena(ctx: Ctx, map: MapId, width: number, height: number, ground: number): void;
  drawArenaMotion?(ctx: Ctx, map: MapId, width: number, height: number, ground: number, seconds: number): void;

  /** Optional character sounds. `clipSounds` lists [moment 0 to 1, sound name]. */
  clipSounds?(kind: 'troop' | 'hero', id: number, clip: HeroClip): [number, string][];
  /** `gapMs`: ignore repeats closer together than this. */
  playSound?(name: string, volume: number, gapMs: number): void;
  /** Called on the first tap, as browsers need, and whenever sound is switched on or off. */
  setSound?(on: boolean): void;
}
export interface Box { left: number; right: number; up: number; down: number }
