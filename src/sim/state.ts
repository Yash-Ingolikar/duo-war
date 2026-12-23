/** The whole state of a match: plain whole numbers only, so it can be copied, compared and sent as JSON. */
import type { Army, HeroId } from '../rules/index.ts';

export type Side = 0 | 1;
export const SIDES: readonly Side[] = [0, 1];
export const other = (s: Side): Side => (s === 0 ? 1 : 0);

export interface MatchSetup {
  /** Decides the buff order and nothing else in the battle. Any whole number. */
  seed: number;
  heroes: readonly [HeroId, HeroId];
  /** Skip straight to the duel, for practice. */
  duelOnly?: boolean;
}

export interface Troop {
  /** Unique within its side, rising in launch order. */
  id: number;
  /** Character id. */
  def: number;
  x: number;
  y: number;
  hp: number;
  /** Ticks until it can attack again. */
  cooldown: number;
  attacks: number;
  /** Enemy troop id, TARGET_HERO or TARGET_NONE. */
  target: number;
  // Each effect lasts while its value is above the current tick.
  slowUntil: number;
  stunUntil: number;
  weakUntil: number;
  tiredUntil: number;
}
export const TARGET_NONE = 0;
export const TARGET_HERO = -1;

/** A ranged attack in the air. Its damage was fixed when it was fired. */
export interface Shot {
  from: Side;
  def: number;
  /** Enemy troop id or TARGET_HERO. */
  target: number;
  startX: number;
  startY: number;
  /** Follows the target. If the target falls first, stays where it was. */
  x: number;
  y: number;
  firedAt: number;
  landsAt: number;
  /** Attacker's damage before counters and buffs, and the ally aura it had. */
  damage: number;
  auraPercent: number;
}

export interface HeroState {
  hero: HeroId;
  hp: number;
  powerUsed: boolean;
  guardCooldown: number;
}

/** A power still doing its work on the field. */
export interface ActivePower { side: Side; hero: HeroId; startedAt: number }

export interface Fighter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  keys: number;
  /** Keys held on the previous tick, to tell a press from a hold. */
  lastKeys: number;
  action: 'none' | 'attack' | 'special' | 'power';
  actionTick: number;
  actionHit: boolean;
  attackCooldown: number;
  specialCooldown: number;
  attacks: number;
  ammo: number;
  guard: number;
  guardBroken: boolean;
  blocking: boolean;
  shield: number;
  stun: number;
  slow: number;
  /** Extra damage in thousandths for starting behind. */
  comeback: number;
}

export interface DuelShot { from: Side; kind: 'bullet' | 'fire' | 'ice' | 'roll' | 'power'; x: number; y: number; vx: number; damage: number; ticks: number }

export interface DuelState { tick: number; fighters: [Fighter, Fighter]; shots: DuelShot[] }

export interface MatchState {
  setup: MatchSetup;
  buffs: readonly number[];
  tick: number;
  phase: 'prepare' | 'battle' | 'duel' | 'over';
  /** 0 before the first launch, then 1 to 20. */
  round: number;
  buff: number;
  /** The tick of the next launch, or of the duel after round 20. */
  nextLaunch: number;
  ready: [boolean, boolean];
  heroes: [HeroState, HeroState];
  troops: [Troop[], Troop[]];
  nextId: [number, number];
  shots: Shot[];
  powers: ActivePower[];
  /** The army each side last launched. Public once launched. */
  lastArmy: [Army, Army];
  knockouts: [number, number];
  duel: DuelState | null;
  /** 0 or 1 for a winner, 2 for a tie, -1 while playing. */
  winner: -1 | 0 | 1 | 2;
}
