import { describe, expect, it } from 'vitest';
import { TROOPS, TYPES, armyCost, armySize, beats, buffFor, buffOrder, goldFor, legalArmy, losesTo, multiplier, troopLimitFor, visibleBuffs } from '../src/rules/index.ts';
import { armyOf } from './helpers.ts';

const type = (n: (typeof TYPES)[number]) => TYPES.indexOf(n);

describe('roster', () => {
  it('has a cheap and an expensive character per type, one melee and one ranged', () => {
    expect(TROOPS).toHaveLength(30);
    for (let t = 0; t < 15; t++) {
      const [a, b] = [TROOPS[t * 2], TROOPS[t * 2 + 1]];
      expect(a.cost).toBeLessThan(b.cost);
      expect(a.ranged).not.toBe(b.ranged);
      expect(a.ability.kind).toBe('none');
      expect(b.ability.kind).not.toBe('none');
      expect(b.abilityText).not.toBe('');
    }
  });
  it('uses whole numbers only', () => {
    for (const t of TROOPS) for (const n of [t.hp, t.damage, t.interval, t.range, t.speed, t.cost]) expect(Number.isInteger(n)).toBe(true);
  });
});

describe('counters', () => {
  it('follow the approved loops', () => {
    for (const loop of [['Water', 'Fire', 'Grass', 'Rock', 'Electric'], ['Comedian', 'Politician', 'Police', 'Gangster', 'Queen'], ['Monk', 'Ghost', 'Fighting', 'Zombie', 'Music']] as const) {
      loop.forEach((name, i) => {
        const next = loop[(i + 1) % 5];
        expect(beats(type(name))).toBe(type(next));
        expect(losesTo(type(next))).toBe(type(name));
      });
    }
  });
  it('give 1.5x, 0.75x and 1x, with everything together capped at 1.75x', () => {
    expect(multiplier(type('Water'), type('Fire'), -1)).toBe(1500);
    expect(multiplier(type('Fire'), type('Water'), -1)).toBe(750);
    expect(multiplier(type('Water'), type('Monk'), -1)).toBe(1000);
    expect(multiplier(type('Water'), type('Monk'), 0)).toBe(1250);
    expect(multiplier(type('Water'), type('Monk'), 1)).toBe(1000);
    expect(multiplier(type('Water'), type('Fire'), 0)).toBe(1750);
    expect(multiplier(type('Politician'), type('Police'), 1, 115)).toBe(1750);
    expect(multiplier(type('Water'), -1, 0)).toBe(1250);
  });
});

describe('gold and limits', () => {
  it('match the design', () => {
    expect([1, 2, 18, 19, 20].map(goldFor)).toEqual([100, 150, 950, 2000, 2100]);
    expect([1, 20].map(troopLimitFor)).toEqual([12, 50]);
  });
  it('legalArmy never goes over either, whatever it is given', () => {
    const greedy = new Array(30).fill(9999);
    const a = legalArmy(greedy, 500, 20);
    expect(armyCost(a)).toBeLessThanOrEqual(500);
    expect(armySize(a)).toBeLessThanOrEqual(20);
    expect(armySize(legalArmy([NaN, -5, 1.5, Infinity] as number[], 500, 20))).toBe(0);
    expect(armySize(legalArmy(undefined, 500, 20))).toBe(0);
    expect(legalArmy(armyOf({ Duck: 2, Shark: 1 }), 100, 12)).toEqual(armyOf({ Duck: 2, Shark: 1 }));
  });
});

describe('buff order', () => {
  it('is legal for every seed: each buff in two blocks, never twice running, none in rounds 1 and 2', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 3000; seed++) {
      const o = buffOrder(seed);
      seen.add(o.join(''));
      expect([0, 1, 2].map((b) => o.filter((x) => x === b).length)).toEqual([2, 2, 2]);
      for (let i = 1; i < 6; i++) expect(o[i]).not.toBe(o[i - 1]);
      expect(buffFor(o, 1)).toBe(-1);
      expect(buffFor(o, 2)).toBe(-1);
      expect([3, 4, 5].map((r) => buffFor(o, r))).toEqual([o[0], o[0], o[0]]);
      expect([18, 19, 20].map((r) => buffFor(o, r))).toEqual([o[5], o[5], o[5]]);
    }
    expect(seen.size).toBe(30); // every legal order turns up
  });
  it('is the same for the same seed, and only the current and next buff are shown', () => {
    expect(buffOrder(42)).toEqual(buffOrder(42));
    const o = buffOrder(42);
    expect(visibleBuffs(o, 1)).toEqual({ now: -1, next: o[0], nextFrom: 3 });
    expect(visibleBuffs(o, 4)).toEqual({ now: o[0], next: o[1], nextFrom: 6 });
    expect(visibleBuffs(o, 20)).toEqual({ now: o[5], next: -1, nextFrom: 0 });
  });
});
