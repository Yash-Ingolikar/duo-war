/**
 * WHERE EACH PLAYER'S CHOICES COME FROM
 *
 * A match has two sources, one per side. The match doesn't care whether a person, a bot or another
 * device is behind one. Online play adds its own sources here and touches nothing in the battle.
 */
import type { BattleEvent, MatchState, PlayerInput } from '../sim/index.ts';

export interface InputSource {
  /**
   * Asked once for every tick, just before it runs. The tick about to run is state.tick + 1.
   * Return NO_INPUT when the player did nothing.
   * Return null when that isn't known yet (still on its way over the network): the match waits and asks again.
   * Must not change the state.
   */
  read(state: Readonly<MatchState>): PlayerInput | null;
  dispose?(): void;
}

/**
 * A match being played in real time. The match screen knows only this much, so a bot match and an online
 * match look the same to it.
 */
export interface Runner {
  /** Read it fresh every time: an online match may replace the whole object when it corrects itself. */
  readonly state: MatchState;
  /** 0 to 1: how far real time is between the last tick and the next, for smooth drawing. */
  readonly alpha: number;
  /** True while a choice is still on its way and the match is standing still. */
  readonly waiting: boolean;
  /** Moves on by real time. Events are for effects only: take health, phase and winner from `state`. */
  advance(seconds: number, onTick: (events: BattleEvent[]) => void): void;
  dispose(): void;
}
