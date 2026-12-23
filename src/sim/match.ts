/** The match from first pick to final blow. `step` is the only function that changes a state. */
import {
  DUEL_TICKS_PER_SECOND, HERO_HP, ROUNDS, ROUND_TICKS, READY_TICKS, TICKS_PER_SECOND,
  NO_BUFF, buffFor, buffOrder, emptyArmy,
} from '../rules/index.ts';
import { deploy, stepBattle } from './battle.ts';
import { createDuel, duelPower, stepDuel } from './duel.ts';
import type { BattleEvent } from './events.ts';
import type { TickInputs } from './input.ts';
import { SIDES, type HeroState, type MatchSetup, type MatchState } from './state.ts';

export function createMatch(setup: MatchSetup): MatchState {
  const hero = (i: 0 | 1): HeroState => ({ hero: setup.heroes[i], hp: HERO_HP, powerUsed: false, guardCooldown: 0 });
  return {
    setup: { ...setup, heroes: [...setup.heroes] },
    buffs: buffOrder(setup.seed),
    tick: 0,
    phase: 'prepare',
    round: 0,
    buff: NO_BUFF,
    nextLaunch: setup.duelOnly ? 1 : ROUND_TICKS,
    ready: [false, false],
    heroes: [hero(0), hero(1)],
    troops: [[], []],
    nextId: [1, 1],
    shots: [],
    powers: [],
    lastArmy: [emptyArmy(), emptyArmy()],
    knockouts: [0, 0],
    duel: null,
    winner: -1,
  };
}

/** True when the next step launches armies, so it needs both players' `army`. */
export const isLaunchNext = (s: Readonly<MatchState>) =>
  !s.setup.duelOnly && (s.phase === 'prepare' || s.phase === 'battle') && s.round < ROUNDS && s.tick + 1 === s.nextLaunch;

/** How fast to run steps right now: 20 a second in battle, 60 in the duel. */
export const ticksPerSecond = (s: Readonly<MatchState>) => (s.phase === 'duel' ? DUEL_TICKS_PER_SECOND : TICKS_PER_SECOND);

/** Runs one tick. Changes `state` in place and adds what happened to `events`. */
export function step(state: MatchState, inputs: TickInputs, events: BattleEvent[] = []): void {
  if (state.phase === 'over') return;
  state.tick++;

  const quit = SIDES.map((s) => inputs[s].forfeit === true);
  if (quit[0] || quit[1]) return finish(state, quit[0] && quit[1] ? 2 : quit[0] ? 1 : 0, events);

  if (state.phase === 'prepare') {
    for (const s of SIDES) if (inputs[s].ready) state.ready[s] = true;
    if (state.ready[0] && state.ready[1]) state.nextLaunch = Math.min(state.nextLaunch, state.tick + READY_TICKS);
  }
  if ((state.phase === 'prepare' || state.phase === 'battle') && state.tick === state.nextLaunch) {
    if (state.round >= ROUNDS || state.setup.duelOnly) startDuel(state, events);
    else launch(state, inputs, events);
  }

  if (state.phase === 'battle') {
    for (const s of SIDES) {
      if (inputs[s].power && !state.heroes[s].powerUsed) {
        state.heroes[s].powerUsed = true;
        state.powers.push({ side: s, hero: state.heroes[s].hero, startedAt: state.tick });
        events.push({ type: 'power', side: s });
      }
    }
    stepBattle(state, events);
  } else if (state.phase === 'duel') {
    for (const s of SIDES) {
      const keys = inputs[s].keys;
      if (keys !== undefined) state.duel!.fighters[s].keys = keys & 63;
      if (inputs[s].power) duelPower(state, s, events);
    }
    stepDuel(state, events);
  }

  const down = SIDES.map((s) => state.heroes[s].hp <= 0);
  if (down[0] || down[1]) finish(state, down[0] && down[1] ? 2 : down[0] ? 1 : 0, events);
}

function launch(state: MatchState, inputs: TickInputs, events: BattleEvent[]): void {
  state.round++;
  state.phase = 'battle';
  state.nextLaunch = state.tick + ROUND_TICKS;
  state.buff = buffFor(state.buffs, state.round);
  for (const s of SIDES) deploy(state, s, inputs[s].army, state.round);
  events.push({ type: 'launch', round: state.round, buff: state.buff });
}

function startDuel(state: MatchState, events: BattleEvent[]): void {
  state.phase = 'duel';
  state.buff = NO_BUFF;
  state.troops = [[], []];
  state.shots = [];
  state.powers = [];
  state.duel = createDuel(state.heroes);
  events.push({ type: 'duel-start' });
}

function finish(state: MatchState, winner: 0 | 1 | 2, events: BattleEvent[]): void {
  state.phase = 'over';
  state.winner = winner;
  events.push({ type: 'over', winner });
}

/** An independent copy, for previews and for rewinding. */
export function cloneMatch(s: Readonly<MatchState>): MatchState {
  return {
    ...s,
    ready: [...s.ready],
    heroes: [{ ...s.heroes[0] }, { ...s.heroes[1] }],
    troops: [s.troops[0].map((u) => ({ ...u })), s.troops[1].map((u) => ({ ...u }))],
    nextId: [...s.nextId],
    shots: s.shots.map((p) => ({ ...p })),
    powers: s.powers.map((p) => ({ ...p })),
    lastArmy: [s.lastArmy[0].slice(), s.lastArmy[1].slice()],
    knockouts: [...s.knockouts],
    duel: s.duel && {
      tick: s.duel.tick,
      fighters: [{ ...s.duel.fighters[0] }, { ...s.duel.fighters[1] }],
      shots: s.duel.shots.map((p) => ({ ...p })),
    },
  };
}
