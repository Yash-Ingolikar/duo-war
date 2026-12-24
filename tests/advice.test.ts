import { describe, expect, it } from 'vitest';
import { TROOPS, TYPES, armyCost, coinsFor, emptyArmy, multiplier, NO_BUFF } from '../src/rules/index.ts';
import { NO_INPUTS, createMatch, step } from '../src/sim/index.ts';
import { advise, fillArmy } from '../src/ui/advice.ts';

const matchWith = (enemy: number[]) => {
  const s = createMatch({ seed: 5, heroes: [0, 1] });
  while (s.nextLaunch - s.tick > 1) step(s, NO_INPUTS);
  const army = emptyArmy();
  for (const id of enemy) army[id]++;
  step(s, [{}, { army }]);
  return s;
};

describe('picking hints', () => {
  it('recommends what beats the enemy and warns about what loses', () => {
    const s = matchWith([3, 3, 2]); // two Dragons and an Angry Chilli: all Fire
    const { main, good, bad } = advise(s, 0);
    expect(main.map((t) => TYPES[t])).toEqual(['Fire']);
    expect(good.map((t) => TYPES[t])).toEqual(['Water']);
    expect(bad.map((t) => TYPES[t])).toEqual(['Grass']);
    expect(multiplier(good[0], main[0], NO_BUFF)).toBeGreaterThan(multiplier(bad[0], main[0], NO_BUFF));
  });
  it('says nothing about an empty field', () => {
    expect(advise(matchWith([]), 0)).toEqual({ main: [], good: [], bad: [] });
  });
  it('never looks at the hidden next army, only at the field', () => {
    const s = matchWith([1]);
    const before = JSON.stringify(s);
    advise(s, 0); fillArmy(s, 0, emptyArmy(), 100);
    expect(JSON.stringify(s)).toBe(before);
  });
  it('fills an army that spends every coin and no more', () => {
    for (const enemy of [[], [0], [1, 5, 9], [20, 21, 22]]) {
      const s = matchWith(enemy);
      const army = emptyArmy();
      army[4] = 1;
      for (const id of fillArmy(s, 0, army, 100)) army[id]++;
      expect(armyCost(army)).toBe(coinsFor(s.round + 1));
      expect(army.some((n, id) => n > 0 && TROOPS[id].big)).toBe(true);
    }
  });
});
