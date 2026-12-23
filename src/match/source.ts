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

/** A running match, as the match screen sees it. Always read `state` fresh: online play may replace it. */
export interface Runner {
  readonly state: MatchState;
  /** 0 to 1: how far real time is between the last tick and the next, for smooth drawing. */
  readonly alpha: number;
  readonly waiting: boolean;
  advance(seconds: number, onTick: (events: BattleEvent[]) => void): void;
  dispose(): void;
}
