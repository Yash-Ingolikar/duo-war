/** What happened during one step, for drawing and sound. Events never feed back into the battle. */
import type { DuelShot, Side } from './state.ts';

export type HitKind = 'normal' | 'strong' | 'weak';

export type BattleEvent =
  | { type: 'launch'; round: number; buff: number }
  | { type: 'attack'; side: Side; troop: number; def: number; x: number; y: number }
  /** A troop was hurt. `by` is the character id of the attacker, or -1 for a hero and -2 for a power. */
  | { type: 'hit'; side: Side; troop: number; x: number; y: number; damage: number; kind: HitKind; by: number }
  | { type: 'fall'; side: Side; troop: number; def: number; x: number; y: number; kind: HitKind; by: number }
  | { type: 'splash'; def: number; x: number; y: number; radius: number }
  | { type: 'jump'; def: number; fromX: number; fromY: number; x: number; y: number }
  | { type: 'effect'; effect: 'stun' | 'slow' | 'weaken' | 'tire' | 'knockback' | 'heal'; side: Side; troop: number; x: number; y: number }
  | { type: 'hero-hit'; side: Side; damage: number }
  | { type: 'hero-attack'; side: Side; x: number; y: number }
  | { type: 'power'; side: Side }
  | { type: 'power-strike'; side: Side }
  | { type: 'duel-start' }
  | { type: 'duel-fight' }
  | { type: 'duel-swing'; side: Side }
  | { type: 'duel-shot'; side: Side; kind: DuelShot['kind'] }
  | { type: 'duel-special'; side: Side }
  | { type: 'duel-teleport'; side: Side; fromX: number }
  | { type: 'duel-jump'; side: Side }
  /** `side` was hit. `shielded` means the short starting shield took all of it. */
  | { type: 'duel-hit'; side: Side; damage: number; heavy: boolean; blocked: boolean; shielded: boolean; x: number; y: number }
  | { type: 'duel-guard-break'; side: Side }
  | { type: 'duel-overtime' }
  | { type: 'duel-drain' }
  | { type: 'over'; winner: 0 | 1 | 2 };
