/** Runs a match in real time: asks both sources for choices, steps the battle, records everything. */
import {
  NO_INPUT, createLog, createMatch, isLaunchNext, record, replay, step, ticksPerSecond,
  type BattleEvent, type MatchLog, type MatchSetup, type MatchState, type PlayerInput,
} from '../sim/index.ts';
import type { InputSource, Runner } from './source.ts';

export class MatchRunner implements Runner {
  state: MatchState;
  log: MatchLog;
  /** 0 to 1: how far real time is between the last tick and the next, for smooth drawing. */
  alpha = 0;
  /** True while a source has not answered yet. */
  waiting = false;
  private owed = 0;
  private answers: [PlayerInput | null, PlayerInput | null] = [null, null];

  constructor(readonly setup: MatchSetup, readonly sources: readonly [InputSource, InputSource]) {
    this.state = createMatch(setup);
    this.log = createLog(setup);
  }

  /** Moves the match on by `seconds`. Calls `onTick` after every tick with what happened in it. */
  advance(seconds: number, onTick: (events: BattleEvent[]) => void): void {
    this.owed += seconds;
    // After a long pause it catches up a second at a time rather than freezing the page.
    for (let budget = 60; budget > 0 && this.state.phase !== 'over'; budget--) {
      const length = 1 / ticksPerSecond(this.state);
      if (this.owed < length) break;
      const events = this.tick();
      if (!events) { this.owed = length; break; }
      this.owed -= length;
      onTick(events);
    }
    this.alpha = Math.min(1, this.owed * ticksPerSecond(this.state));
  }

  /** Runs one tick now, or returns null if a source isn't ready. */
  tick(): BattleEvent[] | null {
    // An answer is kept until the tick runs, so nothing is lost while the other side is still on its way.
    this.answers[0] ??= this.sources[0].read(this.state);
    this.answers[1] ??= this.sources[1].read(this.state);
    const [a, b] = this.answers;
    this.waiting = a === null || b === null;
    if (a === null || b === null) return null;
    this.answers = [null, null];
    const launching = isLaunchNext(this.state);
    // Armies are only looked at on a launch, so they are only recorded then.
    const clean = (i: PlayerInput): PlayerInput => {
      if (launching || i.army === undefined) return i;
      const { army: _, ...rest } = i;
      return Object.keys(rest).length ? rest : NO_INPUT;
    };
    const inputs = [clean(a), clean(b)] as const;
    const events: BattleEvent[] = [];
    record(this.log, this.state.tick + 1, inputs);
    step(this.state, inputs, events);
    return events;
  }

  /** Throws away the current state and rebuilds it from a log, for rejoining or correcting a match. */
  load(log: MatchLog, tick: number): void {
    this.log = { ...log, entries: log.entries.filter((e) => e.tick <= tick) };
    this.state = replay(this.log, tick);
    this.owed = 0;
    this.answers = [null, null];
  }

  dispose(): void {
    for (const s of this.sources) s.dispose?.();
  }
}
