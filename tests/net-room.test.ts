import { describe, expect, it } from 'vitest';
import { emptyArmy } from '../src/rules/index.ts';
import { cleanCode, parseClientMessage } from '../src/net/protocol.ts';
import { EMPTY_ROOM_MS } from '../server/room.ts';
import { Net, startedMatch } from './net-helpers.ts';

describe('the lobby', () => {
  it('seats two players and turns away a third', () => {
    const net = new Net();
    expect(net.join(net.device('a'))).toBe(0);
    expect(net.join(net.device('b'))).toBe(1);
    expect(net.join(net.device('c'))).toBe('full');
  });
  it('lets a third in once someone has gone, but never during a match', () => {
    const net = new Net();
    const b = net.device('b');
    net.join(net.device('a')); net.join(b);
    b.cut();
    expect(net.join(net.device('c'))).toBe(1);
    const m = startedMatch();
    m.b.cut();
    expect(m.net.join(m.net.device('c'))).toBe('full');
  });
  it('lets only the owner choose the map, and passes ownership on', () => {
    const net = new Net();
    const a = net.device('a'), b = net.device('b');
    net.join(a); net.join(b);
    b.send({ t: 'map', map: 2 });
    net.run(300);
    expect(a.lobby!.map).toBe(0);
    a.send({ t: 'map', map: 1 });
    net.run(300);
    expect(b.lobby).toMatchObject({ map: 1, owner: 0 });
    a.send({ t: 'leave' });
    net.run(300);
    expect(b.lobby).toMatchObject({ owner: 1, seats: [null, { connected: true }] });
  });
  it('starts only when both are ready, and changing hero takes ready back', () => {
    const net = new Net();
    const a = net.device('a'), b = net.device('b');
    net.join(a); net.join(b);
    a.send({ t: 'ready', on: true });
    a.send({ t: 'hero', hero: 3 });
    b.send({ t: 'ready', on: true });
    net.run(500);
    expect(net.room.data.match).toBeNull();
    a.send({ t: 'ready', on: true });
    net.run(500);
    expect(net.room.data.match!.setup.heroes).toEqual([3, 0]);
  });
  it('two tabs of one browser get two seats, but a reopened tab gets its own back', () => {
    const net = new Net();
    const spare = 'browser'.padEnd(20, '-');
    const a = net.device('browser');
    expect(net.join(a)).toBe(0);
    expect(net.join(net.device('tab2'), spare)).toBe(1);
    a.cut();
    expect(net.join(net.device('tab3'), spare)).toBe(0);
  });
  it('plays again with a new match', () => {
    const { net, a, b } = startedMatch();
    const first = net.room.data.match!.id;
    b.cut();
    net.run(61_000);
    expect(a.lobby).toMatchObject({ playing: false, last: { winner: 0 } });
    net.join(b);
    net.run(300);
    a.send({ t: 'ready', on: true }); b.send({ t: 'ready', on: true });
    net.run(3_000);
    expect(net.room.data.match!.id).toBe(first + 1);
    expect(net.room.data.match!.setup.heroes).toEqual([1, 2]);
    expect(b.runner!.matchId).toBe(first + 1);
    expect(b.runner!.state.tick).toBeGreaterThan(10);
  });
  it('is deleted ten minutes after everyone has gone', () => {
    const net = new Net();
    const a = net.device('a');
    net.join(a);
    expect(net.room.isExpired(net.now + 1e9)).toBe(false);
    a.cut();
    expect(net.room.isExpired(net.now + EMPTY_ROOM_MS - 1)).toBe(false);
    expect(net.room.isExpired(net.now + EMPTY_ROOM_MS)).toBe(true);
  });
});

describe('a cheating or broken device', () => {
  it('cannot forfeit for others, send armies as actions, or send nonsense', () => {
    expect(parseClientMessage('{"t":"act","seq":1,"tick":5,"input":{"army":[1],"forfeit":true,"power":true}}'))
      .toEqual({ t: 'act', seq: 1, tick: 5, input: { power: true } });
    for (const bad of ['', 'null', '7', '{"t":"hero","hero":9}', '{"t":"map","map":0.5}', '{"t":"pick","round":1,"army":[1]}',
      `{"t":"pick","round":1,"army":${JSON.stringify(emptyArmy().map(() => -1))}}`, '{"t":"act","seq":1,"tick":1,"input":{"keys":64}}',
      '{"t":"hello","v":"1","token":"x"}', 'x'.repeat(3000)]) expect(parseClientMessage(bad)).toBeNull();
  });
  it('cannot act in the past', () => {
    const { net, a } = startedMatch({ duelOnly: true });
    net.run(5_000);
    const before = a.runner!.state.tick;
    a.send({ t: 'act', seq: 99, tick: 5, input: { keys: 16 } });
    net.run(200);
    expect(net.room.data.match!.entries.at(-1)!.tick).toBeGreaterThan(before);
  });
  it('cannot change an army after locking it', () => {
    const { net, a } = startedMatch();
    const one = emptyArmy(); one[0] = 1;
    const two = emptyArmy(); two[0] = 2;
    a.send({ t: 'pick', round: 1, army: one, lock: true });
    a.send({ t: 'pick', round: 1, army: two });
    net.run(300);
    expect(net.room.data.match!.drafts[0]!.army[0]).toBe(1);
  });
  it('cannot claim a win the match does not show', () => {
    const { net, a, b } = startedMatch();
    net.run(5_000);
    a.send({ t: 'over', tick: 20, winner: 0, seen: 0 });
    net.run(5_000);
    expect(b.result).toBeNull();
    expect(net.room.data.match).not.toBeNull();
  });
});

describe('room codes', () => {
  it('forgives case and spaces, and nothing else', () => {
    expect(cleanCode(' abcde ')).toBe('ABCDE');
    expect(cleanCode('ABCDO')).toBeNull();
    expect(cleanCode('ABCD')).toBeNull();
  });
});
