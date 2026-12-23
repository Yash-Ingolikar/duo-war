import { describe, expect, it } from 'vitest';
import { FIELD_LIMIT, HERO_HP, TROOPS, createRandom, emptyArmy, type Army, type HeroId } from '../src/rules/index.ts';
import { NO_INPUT, cloneMatch, createMatch, fingerprint, isLaunchNext, createLog, record, replay, step, type BattleEvent, type PlayerInput } from '../src/sim/index.ts';
import { report } from '../tools/arena.ts';
import { armyOf, launched, play, setup } from './helpers.ts';

const wholeNumbers = (v: unknown, path = ''): void => {
  if (typeof v === 'number') { if (!Number.isSafeInteger(v) || Object.is(v, -0)) throw new Error(`${path} is ${v}`); } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) wholeNumbers(x, `${path}.${k}`);
};
/** Random but repeatable players who also press power and mash duel buttons. */
const chaos = (seed: number) => {
  const r = createRandom(seed);
  return (s: Parameters<typeof isLaunchNext>[0]): PlayerInput => {
    if (isLaunchNext(s)) { const army: Army = emptyArmy(); for (let i = 0; i < 40; i++) army[r.int(30)]++; return { army }; }
    if (s.phase === 'duel' && s.tick % 9 === 0) return { keys: r.int(64), ...(r.int(80) === 0 ? { power: true as const } : {}) };
    return s.round > 5 && r.int(2000) === 0 ? { power: true } : NO_INPUT;
  };
};

/** The same choice made from the other side of the field: left and right swap. */
const mirrored = (i: PlayerInput): PlayerInput => (i.keys === undefined ? i : { ...i, keys: (i.keys & ~3) | ((i.keys & 1) << 1) | ((i.keys & 2) >> 1) });

describe('fairness', () => {
  it('identical armies tie exactly, for every character', () => {
    for (const t of TROOPS) {
      const a = emptyArmy();
      a[t.id] = Math.min(12, Math.trunc(100 / t.cost));
      const s = launched(a, a);
      play(s, 580);
      expect(s.heroes[0].hp, t.name).toBe(s.heroes[1].hp);
      expect(s.troops[0].map((u) => [-u.x, u.y, u.hp]), t.name).toEqual(s.troops[1].map((u) => [u.x, u.y, u.hp]));
    }
  });
  it('swapping sides mirrors a whole match', () => {
    const run = (flip: boolean, heroes: [HeroId, HeroId]) => {
      const [a, b] = [chaos(1), chaos(2)];
      const s = createMatch(setup({ heroes: flip ? [heroes[1], heroes[0]] : heroes }));
      while (s.phase !== 'over' && s.tick < 40_000) { const i = [a(s), b(s)]; step(s, flip ? [mirrored(i[1]), mirrored(i[0])] : [i[0], i[1]]); }
      return s;
    };
    for (const heroes of [[0, 1], [2, 3], [1, 2]] as [HeroId, HeroId][]) {
      const s = run(false, heroes);
      const m = run(true, heroes);
      expect(s.phase).toBe('over');
      expect(m.tick).toBe(s.tick);
      expect(m.heroes.map((h) => h.hp).reverse()).toEqual(s.heroes.map((h) => h.hp));
    }
  });
});

describe('determinism', () => {
  it('same seed and choices give the same match, live, copied and replayed', () => {
    for (let seed = 1; seed <= 4; seed++) {
      const [a, b] = [chaos(seed), chaos(seed + 100)];
      const st = setup({ seed, heroes: [(seed % 4) as HeroId, ((seed + 1) % 4) as HeroId] });
      let s = createMatch(st);
      const log = createLog(st);
      const marks: [number, string][] = [];
      while (s.phase !== 'over') {
        const inputs = [a(s), b(s)] as const;
        record(log, s.tick + 1, inputs);
        step(s, inputs);
        if (s.tick % 997 === 0) { marks.push([s.tick, fingerprint(s)]); wholeNumbers(s); s = cloneMatch(s); }
      }
      expect(fingerprint(replay(log))).toBe(fingerprint(s));
      expect(fingerprint(replay(JSON.parse(JSON.stringify(log))))).toBe(fingerprint(s));
      for (const [tick, print] of marks.slice(0, 6)) expect(fingerprint(replay(log, tick))).toBe(print);
    }
  });
  it('the seed changes only the buff order', () => {
    const a = armyOf({ Duck: 4, 'Juhn Sena': 3 });
    const x = launched(a, a, { seed: 1 });
    const y = launched(a, a, { seed: 2 });
    play(x, 500); play(y, 500);
    expect(fingerprint({ ...x, setup: y.setup, buffs: y.buffs })).toBe(fingerprint(y));
  });
});

describe('match flow', () => {
  it('launches every 30 seconds, 20 times, then starts the duel', () => {
    const s = createMatch(setup());
    const launches: number[] = [];
    let duelAt = 0;
    while (s.phase !== 'over' && !duelAt) {
      const e: BattleEvent[] = [];
      step(s, [NO_INPUT, NO_INPUT], e);
      if (e.some((x) => x.type === 'launch')) launches.push(s.tick);
      if (e.some((x) => x.type === 'duel-start')) duelAt = s.tick;
    }
    expect(launches).toEqual(Array.from({ length: 20 }, (_, i) => 600 * (i + 1)));
    expect(duelAt).toBe(12_600);
    expect(s.heroes.map((h) => h.hp)).toEqual([HERO_HP, HERO_HP]);
    play(s, 60 * 200); // nobody touches a button: it still ends
    expect(s.winner).toBe(2);
  });
  it('starts early only when both are ready', () => {
    const s = createMatch(setup());
    play(s, 50, (_, side) => (side === 0 ? { ready: true } : NO_INPUT));
    expect(s.phase).toBe('prepare');
    play(s, 21, () => ({ ready: true }));
    expect(s.round).toBe(1);
  });
  it('ignores an army sent before launch, and never fields more than 100', () => {
    const s = createMatch(setup());
    play(s, 599, () => ({ army: armyOf({ Duck: 5 }) }));
    expect(s.troops[0]).toHaveLength(0);
    for (let r = 0; r < 20; r++) {
      s.troops[1] = s.troops[1].filter(() => true);
      while (!isLaunchNext(s)) { step(s, [NO_INPUT, NO_INPUT]); s.heroes[0].hp = s.heroes[1].hp = HERO_HP; }
      step(s, [{ army: new Array(30).fill(2) }, { army: new Array(30).fill(2) }]);
      for (const side of [0, 1] as const) expect(s.troops[side].length).toBeLessThanOrEqual(FIELD_LIMIT);
    }
  });
  it('a player who leaves loses', () => {
    const s = createMatch(setup());
    step(s, [NO_INPUT, { forfeit: true }]);
    expect(s.winner).toBe(0);
  });
});

describe('fighting', () => {
  it('the counter wins every fight at equal gold, and no character is far stronger or weaker than its price', () => {
    const r = report();
    expect(r.fights).toBe(180);
    expect(r.lost).toEqual([]);
    TROOPS.forEach((t, i) => expect(Math.abs(r.avg[i]), t.name).toBeLessThan(0.2));
    for (const s of r.segments) expect(Math.abs(s)).toBeLessThan(0.06);
  }, 60_000);
  it('an undefended hero loses health, and guards the safe area', () => {
    const s = launched(armyOf({ 'Juhn Sena': 5 }), emptyArmy());
    const e = play(s, 590);
    expect(s.heroes[1].hp).toBeLessThan(HERO_HP);
    expect(s.heroes[0].hp).toBe(HERO_HP);
    expect(e.some((x) => x.type === 'hero-attack' && x.side === 1)).toBe(true);
  });
  it('each power works once and hurts troops only', () => {
    for (const hero of [0, 1, 2, 3] as HeroId[]) {
      const s = launched(emptyArmy(), armyOf({ Tromp: 5 }), { heroes: [hero, 0] });
      const hp = () => s.troops[1].reduce((n, u) => n + u.hp, 0);
      const full = hp();
      play(s, 95, (_, side) => (side === 0 ? { power: true } : NO_INPUT));
      expect(s.heroes[0].powerUsed).toBe(true);
      expect(full - hp()).toBe(Math.min(full, 5 * [250, 350, 320, 250][hero]));
      expect(s.powers).toHaveLength(0);
      expect(s.heroes[1].hp).toBe(HERO_HP);
    }
  });
});
