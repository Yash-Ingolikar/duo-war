import { describe, expect, it } from 'vitest';
import { DUEL, HEROES, HERO_HP, type HeroId } from '../src/rules/index.ts';
import { Keys, NO_INPUT, createMatch, step, type MatchState, type PlayerInput } from '../src/sim/index.ts';
import { play, setup } from './helpers.ts';

const keys = (k: number): PlayerInput => ({ keys: k });
/** A duel just past its intro, with the shield gone unless asked for. */
function duel(heroes: [HeroId, HeroId], { shield = false, gap = 0 } = {}): MatchState {
  const s = createMatch(setup({ heroes, duelOnly: true }));
  play(s, DUEL.introTicks);
  if (!shield) for (const f of s.duel!.fighters) f.shield = 0;
  if (gap) { s.duel!.fighters[0].x = -gap / 2; s.duel!.fighters[1].x = gap / 2; }
  return s;
}
const lost = (s: MatchState, side: 0 | 1) => HERO_HP - s.heroes[side].hp;

describe('duel', () => {
  it('every hero can hurt the rival with attack and with special', () => {
    for (const hero of [0, 1, 2, 3] as HeroId[]) {
      const s = duel([hero, 0], { gap: 2_600 });
      play(s, 40, (_, side) => (side === 0 ? keys(Keys.attack) : NO_INPUT));
      expect(lost(s, 1), `attack ${hero}`).toBeGreaterThan(0);
      const t = duel([hero, 0], { gap: 4_000 });
      t.duel!.fighters[0].specialCooldown = 0;
      play(t, 60, (_, side) => (side === 0 ? keys(Keys.special) : NO_INPUT));
      expect(lost(t, 1), `special ${hero}`).toBe(HEROES[hero].duel.special.damage);
    }
  });
  it('blocking stops 70% and runs out after 2 seconds', () => {
    const s = duel([0, 0], { gap: 2_600 });
    play(s, 12, (_, side) => keys(side === 0 ? Keys.attack : Keys.defend));
    expect(lost(s, 1)).toBe(Math.trunc(HEROES[0].duel.damage * 0.3));
    play(s, 100, (_, side) => keys(side === 0 ? 0 : Keys.defend));
    expect(s.duel!.fighters[1].blocking).toBe(true);
    play(s, 10, (_, side) => keys(side === 0 ? 0 : Keys.defend));
    expect(s.duel!.fighters[1].blocking).toBe(false);
  });
  it('the shield soaks the first 1,500 and is gone after 10 seconds', () => {
    const s = duel([0, 0], { shield: true, gap: 2_600 });
    play(s, 12, (_, side) => keys(side === 0 ? Keys.attack : 0));
    expect(lost(s, 1)).toBe(0);
    expect(s.duel!.fighters[1].shield).toBe(1_500 - HEROES[0].duel.damage);
    play(s, DUEL.shieldTicks);
    expect(s.duel!.fighters[1].shield).toBe(0);
  });
  it('the saved power does 2,500, can be jumped or blocked, and is gone if already used', () => {
    const fire = (reply: (t: number) => number, used = false) => {
      const s = duel([0, 1]);
      s.heroes[0].powerUsed = used;
      for (let t = 0; t < 140; t++) step(s, [t === 0 ? { power: true } : NO_INPUT, keys(reply(t))]);
      return lost(s, 1);
    };
    expect(fire(() => 0)).toBe(2_500);
    expect(fire(() => 0, true)).toBe(0);
    expect(fire((t) => (t > 40 ? Keys.defend : 0))).toBe(750);
    expect(Math.min(...Array.from({ length: 60 }, (_, d) => fire((t) => (t === 40 + d ? Keys.jump : 0))))).toBe(0);
  });
  it('jumping dodges a bullet', () => {
    const still = duel([2, 0], { gap: 6_500 });
    play(still, 26, (state, side) => (side === 0 && state.duel!.fighters[0].keys === 0 ? keys(Keys.attack) : NO_INPUT));
    expect(lost(still, 1)).toBeGreaterThan(0);
    const s = duel([2, 0], { gap: 6_500 });
    play(s, 12, (_, side) => (side === 1 ? keys(Keys.jump) : NO_INPUT));
    play(s, 1, (_, side) => (side === 0 ? keys(Keys.attack) : NO_INPUT));
    play(s, 1, (_, side) => (side === 0 ? keys(0) : NO_INPUT));
    play(s, 16);
    expect(lost(s, 1)).toBe(0);
  });
  it('the hero who starts behind hits harder, up to 50%', () => {
    const boost = (hp: number) => {
      const s = createMatch(setup({ duelOnly: true }));
      s.heroes[0].hp = hp;
      step(s, [NO_INPUT, NO_INPUT]);
      return s.duel!.fighters.map((f) => f.comeback);
    };
    expect(boost(HERO_HP)).toEqual([0, 0]);
    expect(boost(HERO_HP * 0.8)).toEqual([200, 0]);
    expect(boost(HERO_HP * 0.1)).toEqual([500, 0]);
  });
});
