import { TROOPS, emptyArmy, type Army } from '../src/rules/index.ts';
import { NO_INPUT, createMatch, isLaunchNext, step, type BattleEvent, type MatchSetup, type MatchState, type PlayerInput } from '../src/sim/index.ts';

export const armyOf = (picks: Record<string, number>): Army => {
  const a = emptyArmy();
  for (const [name, n] of Object.entries(picks)) {
    const t = TROOPS.find((x) => x.name === name);
    if (!t) throw new Error(`No character called ${name}`);
    a[t.id] = n;
  }
  return a;
};
export const setup = (over: Partial<MatchSetup> = {}): MatchSetup => ({ seed: 7, heroes: [0, 0], ...over });

/** Plays on with a function that decides inputs each tick. */
export function play(state: MatchState, ticks: number, choose: (s: MatchState, side: 0 | 1) => PlayerInput = () => NO_INPUT): BattleEvent[] {
  const events: BattleEvent[] = [];
  for (let i = 0; i < ticks && state.phase !== 'over'; i++) step(state, [choose(state, 0), choose(state, 1)], events);
  return events;
}
/** A match that has just launched these two armies in round 1. */
export function launched(a: Army, b: Army, over: Partial<MatchSetup> = {}): MatchState {
  const s = createMatch(setup(over));
  while (s.phase === 'prepare') step(s, isLaunchNext(s) ? [{ army: a }, { army: b }] : [{ ready: true }, { ready: true }]);
  return s;
}
