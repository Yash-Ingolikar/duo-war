/** Plain hints for picking an army. Uses only what the player can already see: the enemies on the field and the next boost. */
import { COST_BIG, COST_SMALL, NO_BUFF, TROOPS, TYPES, beats, buffFor, coinsFor, losesTo, segmentOf, type Army } from '../rules/index.ts';
import { other, type MatchState, type Side } from '../sim/index.ts';

export interface Advice {
  /** The one or two types that make up most of the enemy on the field. */
  main: number[];
  /** Types that beat those, and types that lose to them. */
  good: number[];
  bad: number[];
}

export function advise(state: Readonly<MatchState>, me: Side): Advice {
  const value = new Array<number>(TYPES.length).fill(0);
  for (const u of state.troops[other(me)]) value[TROOPS[u.def].type] += TROOPS[u.def].cost;
  const total = value.reduce((a, b) => a + b, 0);
  const main = value.map((_, t) => t).filter((t) => value[t] > 0 && value[t] * 5 >= total)
    .sort((a, b) => value[b] - value[a] || a - b).slice(0, 2);
  const good = main.map(losesTo);
  return { main, good, bad: main.map(beats).filter((t) => !good.includes(t)) };
}

/** Characters that spend the coins left sensibly: good types first, then the boosted group, about half big and half small. */
export function fillArmy(state: Readonly<MatchState>, me: Side, army: Readonly<Army>, slots: number): number[] {
  const round = state.round + 1;
  const { good, bad } = advise(state, me);
  const buff = buffFor(state.buffs, round);
  const group = buff === NO_BUFF ? round % 3 : buff;
  const boosted = [0, 1, 2, 3, 4].map((i) => group * 5 + ((i * 2 + round) % 5)).filter((t) => !good.includes(t) && !bad.includes(t));
  const types = [...good, ...boosted].slice(0, Math.max(3, good.length + 1));
  let coins = coinsFor(round) - army.reduce((sum, n, id) => sum + n * TROOPS[id].cost, 0);
  const picks: number[] = [];
  for (let i = 0; coins > 0 && picks.length < slots; i++) {
    const big = coins >= COST_BIG && (i + Math.floor(i / types.length)) % 2 === 0;
    picks.push(types[i % types.length] * 2 + (big ? 1 : 0));
    coins -= big ? COST_BIG : COST_SMALL;
  }
  return picks;
}

export const typeNames = (types: readonly number[]) => types.map((t) => TYPES[t]).join(' and ');
export const groupOf = (id: number) => segmentOf(TROOPS[id].type);
