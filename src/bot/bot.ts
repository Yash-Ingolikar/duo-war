/** A bot as an input source. It plays by the same rules and through the same inputs as a person. */
import { HERO_HP, ROUND_TICKS, SAFE_AREA, TROOPS, createRandom, type Army } from '../rules/index.ts';
import { NO_INPUT, heroX, isLaunchNext, other, type MatchState, type PlayerInput, type Side } from '../sim/index.ts';
import type { InputSource } from '../match/source.ts';
import { pickArmy, type BotLevel } from './army.ts';
import { DuelBrain } from './duel.ts';

/** Picks an army away from the main thread. See worker.ts. */
export type Thinker = (level: BotLevel, state: MatchState, side: Side, seed: number) => Promise<Army>;

/** Hard starts thinking this long before a launch, so the answer is ready in time. */
const THINK_AHEAD = 120;

export class BotPlayer implements InputSource {
  private readonly brain: DuelBrain;
  private thinkingFor = 0;
  private plan: { round: number; army: Army } | null = null;

  constructor(readonly side: Side, readonly level: BotLevel, private readonly seed: number, private readonly thinker?: Thinker) {
    this.brain = new DuelBrain(side, level, createRandom((seed ^ 0x2545f491 ^ side) >>> 0));
  }

  read(state: Readonly<MatchState>): PlayerInput {
    if (state.phase === 'duel') return this.brain.decide(state);
    const round = state.round + 1;
    if (this.level === 'hard' && this.thinker && this.thinkingFor !== round && !state.setup.duelOnly
      && (state.phase === 'prepare' || state.nextLaunch - state.tick <= THINK_AHEAD)) {
      this.thinkingFor = round;
      this.thinker(this.level, state as MatchState, this.side, this.seed).then((army) => { this.plan = { round, army }; }, () => { /* the quick pick below covers it */ });
    }
    if (isLaunchNext(state)) {
      if (this.plan?.round === round) return { army: this.plan.army };
      // No helper, or it was too slow on this device: Hard picks the way Medium does this round.
      return { army: pickArmy(this.level === 'hard' && this.thinker ? 'medium' : this.level, state, this.side, this.seed) };
    }
    if (state.phase === 'prepare') return state.ready[this.side] ? NO_INPUT : { ready: true };
    return this.wantsPower(state) ? { power: true } : NO_INPUT;
  }

  private wantsPower(state: Readonly<MatchState>): boolean {
    const me = state.heroes[this.side];
    if (me.powerUsed || state.tick % 10 !== 0) return false;
    let field = 0;
    let atTheGate = 0;
    for (const u of state.troops[other(this.side)]) {
      const cost = TROOPS[u.def].cost;
      field += cost;
      if (Math.abs(u.x - heroX(this.side)) < SAFE_AREA) atTheGate += cost;
    }
    const health = Math.trunc((me.hp * 100) / HERO_HP);
    if (this.level === 'easy') return health < 20 && atTheGate > 0;
    if (this.level === 'medium') return health < 35 && atTheGate > 6;
    // Hard would rather keep it for the duel, and spends it only when the battle is about to be lost.
    const lateGame = state.round >= 18 && state.nextLaunch - state.tick < ROUND_TICKS;
    return atTheGate > 9 && field > 16 && health < (lateGame ? 30 : 25);
  }
}
