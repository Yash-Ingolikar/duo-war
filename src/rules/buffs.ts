/** The buff order: the only thing in a match that the seed decides. */
import { BUFF_ROUNDS, FIRST_BUFF_ROUND, ROUNDS } from './constants.ts';
import { createRandom } from './random.ts';

export const NO_BUFF = -1;

/** Every order of six blocks with each of the 3 buffs twice and never twice in a row. */
const ORDERS: readonly (readonly number[])[] = (() => {
  const out: number[][] = [];
  const grow = (order: number[]) => {
    if (order.length === 6) return void out.push(order);
    for (const b of [0, 1, 2]) {
      if (order[order.length - 1] !== b && order.filter((x) => x === b).length < 2) grow([...order, b]);
    }
  };
  grow([]);
  return out;
})();

/** The six buffs of this match, in order. Every legal order is equally likely. */
export const buffOrder = (seed: number): readonly number[] => ORDERS[createRandom(seed).int(ORDERS.length)];

/** Buff for a round (1 to 20), or NO_BUFF. */
export function buffFor(order: readonly number[], round: number): number {
  if (round < FIRST_BUFF_ROUND || round > ROUNDS) return NO_BUFF;
  return order[Math.trunc((round - FIRST_BUFF_ROUND) / BUFF_ROUNDS)];
}

/** What a player may see at a round: the current buff and the one after it. Never show more than this. */
export function visibleBuffs(order: readonly number[], round: number): { now: number; next: number; nextFrom: number } {
  const now = buffFor(order, round);
  for (let r = round + 1; r <= ROUNDS; r++) {
    const b = buffFor(order, r);
    if (b !== now) return { now, next: b, nextFrom: r };
  }
  return { now, next: NO_BUFF, nextFrom: 0 };
}
