/** When each tick happens in real time. The room and both devices use this, so they agree on the clock. */
import { DUEL_TICKS_PER_SECOND, READY_TICKS, ROUNDS, ROUND_TICKS, TICKS_PER_SECOND } from '../rules/index.ts';

const TICK_MS = 1000 / TICKS_PER_SECOND;
const DUEL_TICK_MS = 1000 / DUEL_TICKS_PER_SECOND;

export interface Schedule {
  /** The tick that launches a round (1 to 20). */
  launch(round: number): number;
  /** The first tick of the duel. */
  readonly duel: number;
  /** Milliseconds from the start of the match to a tick. */
  timeOf(tick: number): number;
  /** Which tick is due after so many milliseconds, with the fraction towards the next one. */
  tickAt(ms: number): number;
}

/** `ready` holds the tick on which each player pressed Ready before round 1, or -1. Mirrors `step` in src/sim/match.ts. */
export function schedule(ready: readonly [number, number], duelOnly = false): Schedule {
  const both = ready[0] >= 0 && ready[1] >= 0 ? Math.max(ready[0], ready[1]) + READY_TICKS : ROUND_TICKS;
  const first = Math.min(ROUND_TICKS, both);
  const duel = duelOnly ? 1 : first + ROUNDS * ROUND_TICKS;
  return {
    launch: (round) => (duelOnly ? Infinity : first + (round - 1) * ROUND_TICKS),
    duel,
    timeOf: (tick) => (tick <= duel ? tick * TICK_MS : duel * TICK_MS + (tick - duel) * DUEL_TICK_MS),
    tickAt: (ms) => (ms <= duel * TICK_MS ? Math.max(0, ms / TICK_MS) : duel + (ms - duel * TICK_MS) / DUEL_TICK_MS),
  };
}
