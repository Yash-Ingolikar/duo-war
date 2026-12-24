/** A room and two devices on a pretend network and a pretend clock, so a ten-minute match takes a moment. */
import { LocalPlayer } from '../src/match/local.ts';
import { TROOP_COUNT, createRandom } from '../src/rules/index.ts';
import { type BattleEvent, type Side } from '../src/sim/index.ts';
import { LOCK_TICKS, NET_VERSION, parseClientMessage, type ClientMessage, type Lobby, type Result, type RoomError, type RoomMessage } from '../src/net/protocol.ts';
import { OnlineRunner } from '../src/net/runner.ts';
import { Room, newRoom } from '../server/room.ts';

export class Device {
  side: Side = 0;
  lobby: Lobby | null = null;
  runner: OnlineRunner | null = null;
  player: LocalPlayer | null = null;
  result: Result | null = null;
  error: RoomError | null = null;
  up = false;
  heard: RoomMessage[] = [];
  events: BattleEvent[] = [];
  /** When the last message each way arrives: a connection never swaps the order. */
  lastUp = 0;
  lastDown = 0;
  /** How wrong this device's idea of the room's clock is. */
  skew = 0;
  constructor(readonly net: Net, readonly token: string, public delay: number, public jitter = 0) {}

  send(m: ClientMessage): void { if (this.up) this.net.toRoom(this, m); }
  join(spare?: string): Side | RoomError {
    const answer = this.net.room.hello(this.net.now, { t: 'hello', v: NET_VERSION, token: this.token, spare }) ;
    if (typeof answer === 'number') { this.side = answer; } else this.error = answer;
    return answer;
  }
  cut(): void {
    this.up = false;
    this.net.bySide[this.side] = null;
    this.net.queue = this.net.queue.filter((q) => q.device !== this);
    this.net.room.drop(this.net.now, this.side);
  }
  receive(m: RoomMessage): void {
    this.heard.push(m);
    if (m.t === 'welcome') {
      this.lobby = m.lobby;
      if (m.match) { if (this.runner?.matchId === m.match.id) this.runner.adopt(m.match); else this.begin(m.match); }
      else if (m.lobby.last) this.runner?.finish(m.lobby.last);
    }
    if (m.t === 'lobby') this.lobby = m.lobby;
    if (m.t === 'start') this.begin(m.match);
    if (m.t === 'log') this.runner?.receive(m.entries, m.released);
    if (m.t === 'resync') this.runner?.adopt(m.match, true);
    if (m.t === 'result') { this.result = m.result; this.runner?.finish(m.result); }
  }
  begin(match: Extract<RoomMessage, { t: 'start' }>['match']): void {
    this.result = null;
    this.player = new LocalPlayer(this.side, LOCK_TICKS);
    this.runner = new OnlineRunner(match, this.side, this.player, {
      now: () => this.net.now + this.skew, connected: () => this.up, send: (m) => this.send(m),
    });
  }
}

export class Net {
  now = 1_000_000;
  room: Room;
  bySide: [Device | null, Device | null] = [null, null];
  queue: { at: number; device: Device; run: () => void }[] = [];
  /** Every message that reached a device, for checking what it was told and when. */
  random = createRandom(5);
  joining: Device | null = null;

  constructor(readonly seed = 9, duelOnly = false) {
    this.room = new Room(newRoom('ABCDE', this.now, duelOnly), (side, m) => {
      const device: Device | null = m.t === 'welcome' ? this.joining : this.bySide[side];
      if (m.t === 'welcome') { this.bySide[side] = device; device!.up = true; }
      if (!device) return;
      const copy = JSON.parse(JSON.stringify(m)) as RoomMessage;
      device.lastDown = Math.max(device.lastDown, this.now + this.trip(device));
      this.queue.push({ at: device.lastDown, device, run: () => device.receive(copy) });
    }, () => seed);
  }
  trip = (d: Device) => d.delay + (d.jitter ? this.random.int(d.jitter) : 0);
  device(token: string, delay = 40, jitter = 0): Device { return new Device(this, token.padEnd(20, '-'), delay, jitter); }
  join(d: Device, spare?: string): Side | RoomError {
    this.joining = d;
    return d.join(spare);
  }
  toRoom(device: Device, m: ClientMessage): void {
    const clean = parseClientMessage(JSON.stringify(m));
    if (!clean) throw new Error(`The room would refuse ${JSON.stringify(m)}`);
    device.lastUp = Math.max(device.lastUp, this.now + this.trip(device));
    this.queue.push({ at: device.lastUp, device, run: () => this.room.message(this.now, device.side, clean) });
  }
  /** Runs for a while, one 60th of a second at a time. */
  run(ms: number, each?: () => void, stop?: () => boolean): void {
    const end = this.now + ms;
    while (this.now < end && !stop?.()) {
      this.now += 1000 / 60;
      for (;;) {
        const due = this.queue.filter((q) => q.at <= this.now);
        if (!due.length) break;
        this.queue = this.queue.filter((q) => q.at > this.now);
        for (const q of due) q.run();
      }
      if (this.now >= this.room.nextDue(this.now - 1000 / 60)) this.room.tick(this.now);
      each?.();
      for (const d of this.bySide) d?.runner?.advance(1 / 60, (e) => d.events.push(...e));
    }
  }
}

/** Presses buttons at random: picks troops in the battle, mashes keys in the duel, uses the power once. */
export function masher(d: Device, seed: number, picksPerSecond = 6): () => void {
  const r = createRandom(seed);
  return () => {
    const { runner, player } = d;
    if (!runner || !player || runner.state.phase === 'over') return;
    if (runner.state.phase === 'duel') { if (r.int(8) === 0) player.setKeys(r.int(64)); }
    else if (r.int(60) < picksPerSecond) player.add(runner.state, r.int(TROOP_COUNT));
    if (r.int(9000) === 0) player.power();
  };
}

/** Two devices in a match that is about to start. */
export function startedMatch(options: { delays?: [number, number]; jitter?: number; duelOnly?: boolean; seed?: number } = {}): { net: Net; a: Device; b: Device } {
  const net = new Net(options.seed, options.duelOnly);
  const [da, db] = options.delays ?? [40, 60];
  const a = net.device('a', da, options.jitter);
  const b = net.device('b', db, options.jitter);
  net.join(a); net.join(b);
  net.run(500);
  a.send({ t: 'hero', hero: 1 }); b.send({ t: 'hero', hero: 2 });
  a.send({ t: 'ready', on: true }); b.send({ t: 'ready', on: true });
  net.run(3_000, undefined, () => !!a.runner && !!b.runner);
  return { net, a, b };
}
