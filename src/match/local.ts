/** The person playing on this device: the army being picked, and the buttons being held. */
import {
  ROUNDS, TROOPS, armyCost, armySize, emptyArmy, goldFor, type Army,
} from '../rules/index.ts';
import { NO_INPUT, isLaunchNext, slotsFor, type MatchState, type PlayerInput, type Side } from '../sim/index.ts';
import type { InputSource } from './source.ts';

export type PickResult = 'ok' | 'no-gold' | 'full' | 'closed';

export class LocalPlayer implements InputSource {
  /** The next army. Nobody else can see it until launch. */
  army: Army = emptyArmy();
  private held = 0;
  private sentKeys = 0;
  private wantPower = false;
  private wantReady = false;
  private wantForfeit = false;

  /** `lockTicks`: picking closes this long before launch. Online play needs it. */
  constructor(readonly side: Side, private readonly lockTicks = 0) {}

  canPick(state: Readonly<MatchState>): boolean {
    return !state.setup.duelOnly && (state.phase === 'prepare' || state.phase === 'battle') && state.round < ROUNDS
      && (this.lockTicks === 0 || state.nextLaunch - state.tick > this.lockTicks);
  }
  goldLeft = (state: Readonly<MatchState>) => goldFor(state.round + 1) - armyCost(this.army);
  slotsLeft = (state: Readonly<MatchState>) => slotsFor(state as MatchState, this.side, state.round + 1) - armySize(this.army);

  add(state: Readonly<MatchState>, id: number): PickResult {
    if (!this.canPick(state)) return 'closed';
    if (this.slotsLeft(state) <= 0) return 'full';
    if (this.goldLeft(state) < TROOPS[id].cost) return 'no-gold';
    this.army[id]++;
    return 'ok';
  }
  remove(id: number): boolean {
    if (this.army[id] <= 0) return false;
    this.army[id]--;
    return true;
  }
  clear(): void {
    this.army = emptyArmy();
  }
  /** Last round's army again, as much of it as fits. */
  repeat(state: Readonly<MatchState>): void {
    this.clear();
    const want = state.lastArmy[this.side].slice();
    for (let any = true; any; ) {
      any = false;
      for (let id = 0; id < want.length; id++) {
        if (want[id] > 0 && this.add(state, id) === 'ok') { want[id]--; any = true; }
      }
    }
  }
  ready(): void { this.wantReady = true; }
  power(): void { this.wantPower = true; }
  forfeit(): void { this.wantForfeit = true; }
  setKeys(keys: number): void { this.held = keys; }

  read(state: Readonly<MatchState>): PlayerInput {
    const out: PlayerInput = {};
    if (isLaunchNext(state)) {
      out.army = this.army;
      this.clear();
    }
    if (state.phase !== 'duel') this.sentKeys = 0;
    else if (this.held !== this.sentKeys) out.keys = this.sentKeys = this.held;
    if (this.wantReady) out.ready = true;
    if (this.wantPower) out.power = true;
    if (this.wantForfeit) out.forfeit = true;
    this.wantReady = this.wantPower = this.wantForfeit = false;
    return Object.keys(out).length ? out : NO_INPUT;
  }
}
