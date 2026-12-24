import { describe, expect, it } from 'vitest';
import { ROUNDS, armySize, emptyArmy } from '../src/rules/index.ts';
import { createMatch, fingerprint, step, NO_INPUTS, type MatchSetup } from '../src/sim/index.ts';
import { AWAY_LIMIT_MS, LOCK_TICKS, inputsByTick, readyTicks, type Entry } from '../src/net/protocol.ts';
import { schedule } from '../src/net/schedule.ts';
import { masher, startedMatch, type Device } from './net-helpers.ts';

/** Plays the room's own record through, the way nobody could argue with. */
function truth(setup: MatchSetup, entries: Entry[], until: number) {
  const s = createMatch(setup);
  const inputs = inputsByTick(entries);
  while (s.phase !== 'over' && s.tick < until) step(s, inputs.get(s.tick + 1) ?? NO_INPUTS);
  return s;
}
/** Everything a device was told about armies, with when it was told. */
const armiesHeard = (d: Device) => d.heard.flatMap((m) => (m.t === 'log' ? m.entries.filter((e) => e.input.army) : []));

describe('the shared clock', () => {
  it.each([[[-1, -1]], [[40, 90]], [[595, 10]]] as [number, number][][])('launches when the battle does, ready at %j', (ready) => {
    const plan = schedule(ready);
    const s = createMatch({ seed: 1, heroes: [0, 0] });
    const launches: number[] = [];
    let duel = 0;
    while (s.phase !== 'over' && !duel) {
      step(s, [{ ready: s.tick + 1 === ready[0] || undefined }, { ready: s.tick + 1 === ready[1] || undefined }]);
      if (s.round > launches.length) launches.push(s.tick);
      if (s.phase === 'duel') duel = s.tick;
    }
    expect(launches).toEqual(Array.from({ length: ROUNDS }, (_, i) => plan.launch(i + 1)));
    expect(duel).toBe(plan.duel);
    for (const t of [0, 1, 599, duel, duel + 1, duel + 777]) expect(plan.tickAt(plan.timeOf(t))).toBeCloseTo(t, 6);
  });
});

describe('a whole online match', () => {
  it.each([
    ['good connections', [30, 45], 0], ['uneven phones', [35, 180], 60], ['bad connections', [220, 260], 200],
  ] as [string, [number, number], number][])('is the same match on both devices: %s', (_, delays, jitter) => {
    const { net, a, b } = startedMatch({ delays, jitter });
    const both = [masher(a, 1), masher(b, 2)];
    const match = net.room.data.match!;
    a.skew = 15; b.skew = -20;
    net.run(20 * 60_000, () => both.forEach((f) => f()), () => a.runner!.state.phase === 'over' && b.runner!.state.phase === 'over');
    expect(a.runner!.state.phase).toBe('over');
    expect(fingerprint(a.runner!.state)).toBe(fingerprint(b.runner!.state));
    const real = truth(match.setup, match.entries, 1e9);
    expect(fingerprint(a.runner!.state)).toBe(fingerprint(real));
    expect(a.result).toMatchObject({ winner: real.winner, reason: 'played' });
    expect(a.heard.some((m) => m.t === 'resync')).toBe(false);
    expect(armySize(real.lastArmy[0])).toBeGreaterThan(0);
  });

  it('plays the duel with little to take back', () => {
    const { net, a, b } = startedMatch({ duelOnly: true, delays: [30, 45] });
    const both = [masher(a, 3), masher(b, 4)];
    const match = net.room.data.match!;
    net.run(5 * 60_000, () => both.forEach((f) => f()), () => a.runner!.state.phase === 'over' && b.runner!.state.phase === 'over');
    const real = truth(match.setup, match.entries, 1e9);
    expect(fingerprint(a.runner!.state)).toBe(fingerprint(real));
    expect(fingerprint(b.runner!.state)).toBe(fingerprint(real));
    // Effects are shown once even when ticks are replayed: about as many swings as really happened.
    const kinds = (d: Device) => d.events.filter((e) => e.type === 'over' || e.type === 'duel-fight').length;
    expect(kinds(a)).toBe(2);
    expect(kinds(b)).toBe(2);
  });
});

describe('secret armies', () => {
  it('never reach the other device before both are final', () => {
    const { net, a, b } = startedMatch();
    const start = net.room.data.match!.startsAt;
    net.run(15_000);
    for (let i = 0; i < 5; i++) a.player!.add(a.runner!.state, 0);
    net.run(start + 29_400 - net.now);
    expect(net.room.data.match!.drafts[0]!.army[0]).toBe(5); // the room has it
    expect(JSON.stringify(b.heard)).not.toContain('army');
    expect(b.heard.every((m) => !('match' in m) || !m.match || m.match.draft === null)).toBe(true);
    net.run(3_000);
    expect(armiesHeard(b)).toHaveLength(2);
    expect(b.runner!.state.lastArmy[0][0]).toBe(5);
    expect(a.runner!.state.round).toBe(1);
  });

  it('close half a second before launch and march on time', () => {
    const { net, a, b } = startedMatch();
    let late = 0;
    let lastPick = 0;
    net.run(40_000, () => {
      const s = a.runner!.state;
      if (s.phase === 'prepare' && a.player!.canPick(s)) { a.player!.army[0] = Math.min(9, a.player!.army[0] + 1); lastPick = s.tick; }
      if (a.runner!.waiting || b.runner!.waiting) late++;
    });
    expect(lastPick).toBe(600 - LOCK_TICKS - 1);
    expect(b.runner!.state.lastArmy[0][0]).toBe(9);
    expect(late).toBe(0);
  });

  it('are not told to someone who rejoins', () => {
    const { net, a, b } = startedMatch();
    net.run(10_000);
    a.player!.add(a.runner!.state, 3);
    b.player!.add(b.runner!.state, 4);
    net.run(3_000);
    b.cut();
    net.run(1_000);
    b.heard = [];
    net.join(b);
    net.run(500);
    const welcome = b.heard.find((m) => m.t === 'welcome');
    expect(welcome).toMatchObject({ match: { draft: expect.arrayContaining([1]) } });
    expect((welcome as { match: { draft: number[] } }).match.draft[3]).toBe(0);
    expect(JSON.stringify(welcome)).not.toContain('token');
  });
});

describe('ready early', () => {
  it('launches round 1 early on both devices', () => {
    const { net, a, b } = startedMatch({ delays: [30, 200] });
    net.run(5_000);
    a.player!.add(a.runner!.state, 0);
    a.player!.ready();
    net.run(2_000);
    b.player!.ready();
    net.run(4_000);
    expect(readyTicks(net.room.data.match!.entries).every((t) => t > 0)).toBe(true);
    expect(a.runner!.state.round).toBe(1);
    expect(b.runner!.state.round).toBe(1);
    expect(b.runner!.state.lastArmy[0][0]).toBe(1);
  });
});

describe('a dropped connection', () => {
  it('uses the picks the room last heard, then lets the player back in where the match is now', () => {
    const { net, a, b } = startedMatch();
    net.run(20_000);
    b.player!.add(b.runner!.state, 0);
    net.run(3_000);
    b.cut();
    net.run(20_000);
    expect(a.runner!.state.round).toBe(1);
    expect(a.runner!.state.lastArmy[1][0]).toBe(1);
    expect(a.lobby!.seats[1]).toMatchObject({ connected: false, losesAt: expect.any(Number) });
    // The page was closed, so this is a new device object with the same token.
    const again = net.device('b', 60);
    net.join(again);
    net.run(3_000);
    expect(again.runner!.state.tick).toBeGreaterThan(a.runner!.state.tick - 3);
    expect(again.runner!.state.round).toBe(1);
    again.player!.add(again.runner!.state, 1);
    net.run(30_000);
    expect(a.runner!.state.lastArmy[1][1]).toBe(1);
    const tick = Math.min(a.runner!.state.tick, again.runner!.state.tick);
    expect(tick).toBeGreaterThan(1200);
  });

  it('keeps the same match going through a short blip in the duel', () => {
    const { net, a, b } = startedMatch({ duelOnly: true });
    const both = [masher(a, 5), masher(b, 6)];
    const match = net.room.data.match!;
    net.run(8_000, () => both.forEach((f) => f()));
    b.cut();
    net.run(1_500, () => both.forEach((f) => f()));
    net.join(b);
    net.run(5 * 60_000, () => both.forEach((f) => f()), () => a.runner!.state.phase === 'over' && b.runner!.state.phase === 'over');
    const real = truth(match.setup, match.entries, 1e9);
    expect(fingerprint(a.runner!.state)).toBe(fingerprint(real));
    expect(fingerprint(b.runner!.state)).toBe(fingerprint(real));
  });

  it('gives the win to the other player after 60 seconds away in total', () => {
    const { net, a, b } = startedMatch();
    net.run(5_000);
    b.cut();
    net.run(40_000);
    expect(net.room.data.match).not.toBeNull();
    net.join(b);
    net.run(5_000);
    b.cut();
    const gone = net.now;
    net.run(60_000, undefined, () => a.result !== null);
    expect(a.result).toMatchObject({ winner: 0, reason: 'away' });
    expect(net.now - gone).toBeGreaterThan(AWAY_LIMIT_MS - 41_000);
    expect(net.now - gone).toBeLessThan(AWAY_LIMIT_MS - 39_000);
    net.run(3_000);
    expect(a.runner!.state).toMatchObject({ phase: 'over', winner: 0 });
  });

  it('starts with nothing picked when the round after comes', () => {
    const { net, a, b } = startedMatch();
    net.run(10_000);
    b.player!.add(b.runner!.state, 0);
    net.run(3_000);
    b.cut();
    net.run(50_000);
    expect(a.runner!.state.round).toBe(2);
    expect(a.runner!.state.lastArmy[1]).toEqual(emptyArmy());
  });
});

describe('two devices that disagree', () => {
  it('both rebuild the match from its choices', () => {
    const { net, a, b } = startedMatch();
    const both = [masher(a, 7), masher(b, 8)];
    net.run(35_000, () => both.forEach((f) => f()));
    a.runner!.state.heroes[1].hp -= 500; // as a bug would
    net.run(65_000, () => both.forEach((f) => f()));
    expect(a.heard.filter((m) => m.t === 'resync')).toHaveLength(1);
    expect(b.heard.filter((m) => m.t === 'resync')).toHaveLength(1);
    const { setup, entries } = net.room.data.match!;
    for (const d of [a, b]) {
      expect(d.runner!.state.round).toBe(3);
      expect(fingerprint(truth(setup, entries, d.runner!.state.tick))).toBe(fingerprint(d.runner!.state));
    }
  });
});

describe('leaving', () => {
  it('gives the other player the win at once', () => {
    const { net, a, b } = startedMatch();
    net.run(5_000);
    b.send({ t: 'leave' });
    net.run(1_000);
    expect(a.result).toMatchObject({ winner: 0, reason: 'left' });
    expect(a.runner!.state).toMatchObject({ phase: 'over', winner: 0 });
    expect(a.lobby!.seats[1]).toBeNull();
  });
});
