import { TROOPS, TROOP_COUNT } from './characters.ts';

/** How many of each character, indexed by character id. Always 30 long. */
export type Army = number[];

export const emptyArmy = (): Army => new Array<number>(TROOP_COUNT).fill(0);
export const armyCost = (a: Army) => a.reduce((sum, n, id) => sum + n * TROOPS[id].cost, 0);
export const armySize = (a: Army) => a.reduce((sum, n) => sum + n, 0);

/**
 * Makes any input a legal army. The battle always runs this, so a broken or cheating client can't
 * send more than the round allows. When it must cut, it keeps lower ids first: the same on every device.
 */
export function legalArmy(wanted: Army | undefined, coins: number, slots: number): Army {
  const out = emptyArmy();
  if (!Array.isArray(wanted)) return out;
  for (let id = 0; id < TROOP_COUNT; id++) {
    const n = wanted[id];
    if (!Number.isSafeInteger(n) || n <= 0) continue;
    const take = Math.min(n, slots, Math.trunc(coins / TROOPS[id].cost));
    out[id] = take;
    slots -= take;
    coins -= take * TROOPS[id].cost;
  }
  return out;
}
