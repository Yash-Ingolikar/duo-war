/** How each bot level picks an army. Uses only what a player on that side can see. */
import {
  NO_BUFF, COST_BIG, COST_SMALL, ROUNDS, TROOPS, beats, buffFor, createRandom, emptyArmy, coinsFor, losesTo, segmentOf,
  type Army, type Random,
} from '../rules/index.ts';
import { NO_INPUT, cloneMatch, isLaunchNext, other, slotsFor, step, type MatchState, type PlayerInput, type Side } from '../sim/index.ts';

export type BotLevel = 'easy' | 'medium' | 'hard';
export const BOT_LEVELS: readonly BotLevel[] = ['easy', 'medium', 'hard'];

const small = (type: number) => TROOPS[type * 2];
const big = (type: number) => TROOPS[type * 2 + 1];

/** Spends every coin: part on big troops from `strong`, the rest on small ones from `filler`. */
function fill(random: Random, coins: number, slots: number, filler: number[], strong: number[]): Army {
  const army = emptyArmy();
  let bigs = Math.min(slots, Math.trunc((Math.trunc(coins / COST_BIG) * (35 + random.int(66))) / 100));
  // If the field is nearly full, more big troops make better use of the places left.
  while (bigs < slots && (bigs + 1) * COST_BIG <= coins && coins - bigs * COST_BIG > slots - bigs) bigs++;
  for (let i = 0; i < bigs; i++) army[big(strong[i % strong.length]).id]++;
  const smalls = Math.min(slots - bigs, Math.trunc((coins - bigs * COST_BIG) / COST_SMALL));
  for (let i = 0; i < smalls; i++) army[small(filler[i % filler.length]).id]++;
  return army;
}

/** Types in order of how well they suit the moment: what they beat, what beats them, and the buff. */
function rankTypes(random: Random, state: Readonly<MatchState>, me: Side, round: number): number[] {
  const threat = new Array<number>(15).fill(0);
  const foe = other(me);
  for (const u of state.troops[foe]) threat[TROOPS[u.def].type] += TROOPS[u.def].cost * 15;
  state.lastArmy[foe].forEach((n, id) => { threat[TROOPS[id].type] += n * TROOPS[id].cost * 6; });
  const total = threat.reduce((a, b) => a + b, 1);
  const buff = buffFor(state.buffs, round); // the next round's buff is always on show
  const score = threat.map((_, t) => {
    let s = random.int(500);
    s += Math.trunc((1000 * threat[beats(t)] - 600 * threat[losesTo(t)]) / total);
    if (buff !== NO_BUFF && buff === segmentOf(t)) s += 500;
    return s;
  });
  return score.map((_, t) => t).sort((a, b) => score[b] - score[a] || a - b);
}

function pickEasy(random: Random, coins: number, slots: number): Army {
  const any = () => random.int(15);
  return fill(random, coins, slots, [any(), any()], [any(), any()]);
}

function pickMedium(random: Random, state: Readonly<MatchState>, me: Side, slots: number): Army {
  const round = state.round + 1;
  const [a, b] = rankTypes(random, state, me, round);
  return fill(random, coinsFor(round), slots, [a, b], [a, b]);
}

const worth = (s: MatchState, side: Side) =>
  s.troops[side].reduce((v, u) => v + TROOPS[u.def].cost * 450 + Math.trunc((TROOPS[u.def].cost * 1050 * u.hp) / TROOPS[u.def].hp), 0);

/** Tries several armies against guesses of what the rival will send, and keeps the best. */
function pickHard(random: Random, state: Readonly<MatchState>, me: Side): Army {
  const start = cloneMatch(state);
  if (start.phase === 'prepare') start.tick = start.nextLaunch - 1;
  while (!isLaunchNext(start) && start.phase === 'battle') step(start, [NO_INPUT, NO_INPUT]);
  if (start.phase === 'over' || start.phase === 'duel') return emptyArmy();
  const foe = other(me);
  const guesses = [0, 1].map(() => pickMedium(random, start, foe, slotsFor(start, foe)));
  let best = emptyArmy();
  let bestScore = -Infinity;
  for (let i = 0; i < 6; i++) {
    const army = pickMedium(random, start, me, slotsFor(start, me));
    let score = 0;
    for (const guess of guesses) {
      const s = cloneMatch(start);
      const inputs: [PlayerInput, PlayerInput] = me === 0 ? [{ army }, { army: guess }] : [{ army: guess }, { army }];
      step(s, inputs);
      for (let t = 0; t < 560 && s.phase === 'battle'; t++) step(s, [NO_INPUT, NO_INPUT]);
      score += worth(s, me) - worth(s, foe) + 15 * (s.heroes[me].hp - s.heroes[foe].hp);
      if (s.winner === me) score += 1e7;
      if (s.winner === foe) score -= 1e7;
    }
    if (score > bestScore) { bestScore = score; best = army; }
  }
  return best;
}

/** The army this bot would send next. `seed` makes the choice repeatable. */
export function pickArmy(level: BotLevel, state: Readonly<MatchState>, me: Side, seed: number): Army {
  const round = state.round + 1;
  if (round > ROUNDS) return emptyArmy();
  const random = createRandom((seed ^ Math.imul(round, 0x9e3779b1) ^ (me * 0x5bd1e995)) >>> 0);
  const slots = slotsFor(state, me);
  if (level === 'easy') return pickEasy(random, coinsFor(round), slots);
  if (level === 'medium') return pickMedium(random, state, me, slots);
  return pickHard(random, state, me);
}
