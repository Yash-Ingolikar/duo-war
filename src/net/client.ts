/**
 * THIS DEVICE'S SIDE OF A ROOM: the connection, the room's clock, the lobby, and starting matches.
 * It reconnects by itself until told to stop. The screens read its fields and listen with `onChange`.
 */
import { LocalPlayer } from '../match/local.ts';
import type { HeroId } from '../rules/index.ts';
import { other, type Side } from '../sim/index.ts';
import {
  LOCK_TICKS, NET_VERSION, PING, PING_EVERY_MS, PONG, SILENT_MS,
  type ClientMessage, type Lobby, type MatchInfo, type Result, type RoomError, type RoomMessage, type SeatView,
} from './protocol.ts';
import { OnlineRunner, type Link } from './runner.ts';

export interface OnlineMatch { runner: OnlineRunner; player: LocalPlayer; map: number; side: Side }

export interface RoomClientOptions {
  code: string;
  /** Where the rooms live, such as `https://example.com`. */
  origin: string;
  token: string;
  spare?: string;
  onChange?: () => void;
  onMatch?: (match: OnlineMatch) => void;
  onResult?: (result: Result) => void;
}

/** `ended` won't come back by itself: see `error`. */
export type Status = 'connecting' | 'online' | 'reconnecting' | 'ended';

const RETRY_MS = [300, 1_000, 2_000, 4_000];
const CLOCK_FIRST = 5;
const CLOCK_EVERY_MS = 20_000;

/** Asks for a new room. Returns its code. */
export async function createRoom(origin: string, duelOnly = false): Promise<string> {
  const answer = await fetch(`${origin}/api/rooms${duelOnly ? '?duel' : ''}`, { method: 'POST' });
  if (!answer.ok) throw new Error(`The room server answered ${answer.status}`);
  return ((await answer.json()) as { code: string }).code;
}

export class RoomClient implements Link {
  status: Status = 'connecting';
  error: RoomError | null = null;
  side: Side = 0;
  lobby: Lobby | null = null;
  match: OnlineMatch | null = null;

  private ws: WebSocket | null = null;
  private welcomed = false;
  private tries = 0;
  private heardAt = 0;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private retry: ReturnType<typeof setTimeout> | undefined;
  private offset = 0;
  /** Recent clock readings: how long the answer took, and the difference it showed. */
  private readings: { trip: number; offset: number }[] = [];

  constructor(private readonly options: RoomClientOptions) {
    this.connect();
  }

  get me(): SeatView | null { return this.lobby?.seats[this.side] ?? null; }
  get friend(): SeatView | null { return this.lobby?.seats[other(this.side)] ?? null; }
  get isOwner(): boolean { return this.lobby?.owner === this.side; }
  /** At least one try to connect has failed since the last time it worked. */
  get struggling(): boolean { return this.tries > 0; }
  /** Quickest recent round trip in milliseconds, or null before the first. */
  get trip(): number | null { return this.readings.length ? Math.min(...this.readings.map((r) => r.trip)) : null; }

  setHero(hero: HeroId): void { this.send({ t: 'hero', hero }); }
  setMap(map: number): void { this.send({ t: 'map', map }); }
  setReady(on: boolean): void { this.send({ t: 'ready', on }); }
  /** The page went to the background or came back. */
  setHidden(on: boolean): void {
    if (!on) this.wake();
    this.send({ t: 'hidden', on });
  }
  /** Tries again now instead of at the next retry, for when the phone says it's back online. */
  wake(): void {
    if (this.status !== 'ended' && !this.ws) this.connect();
  }
  /** Leaves for good. During a match this gives the win to the other player. */
  leave(): void {
    this.send({ t: 'leave' });
    this.end(null);
  }

  // ---- Link, for the runner ----

  now(): number { return performance.now() + this.offset; }
  connected(): boolean { return this.welcomed; }
  send(message: ClientMessage): void {
    if (this.welcomed && this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(message));
  }

  // ---- connection ----

  private connect(): void {
    clearTimeout(this.retry);
    const ws = new WebSocket(`${this.options.origin.replace(/^http/, 'ws')}/api/rooms/${this.options.code}`);
    this.ws = ws;
    this.heardAt = performance.now();
    ws.onopen = () => {
      const { token, spare } = this.options;
      ws.send(JSON.stringify({ t: 'hello', v: NET_VERSION, token, ...(spare && { spare }) } satisfies ClientMessage));
    };
    ws.onmessage = (e) => {
      if (this.ws !== ws) return;
      this.heardAt = performance.now();
      if (e.data !== PONG) this.receive(JSON.parse(e.data as string) as RoomMessage);
    };
    ws.onclose = () => { if (this.ws === ws) this.lost(); };
    this.every(PING_EVERY_MS, () => {
      if (performance.now() - this.heardAt > SILENT_MS) return this.lost();
      if (ws.readyState === WebSocket.OPEN) ws.send(PING);
    });
  }

  private lost(): void {
    this.drop();
    if (this.status === 'ended') return;
    if (this.status === 'online') this.status = 'reconnecting';
    this.retry = setTimeout(() => this.connect(), RETRY_MS[Math.min(this.tries++, RETRY_MS.length - 1)]);
    this.changed();
  }
  private drop(): void {
    const ws = this.ws;
    this.ws = null;
    this.welcomed = false;
    for (const t of this.timers) clearInterval(t);
    this.timers.clear();
    ws?.close();
  }
  private end(error: RoomError | null): void {
    this.status = 'ended';
    this.error = error;
    clearTimeout(this.retry);
    this.drop();
    this.changed();
  }
  private every(ms: number, run: () => void): void { this.timers.add(setInterval(run, ms)); }
  private changed(): void { this.options.onChange?.(); }

  // ---- messages ----

  private receive(m: RoomMessage): void {
    switch (m.t) {
      case 'welcome':
        this.welcomed = true;
        this.status = 'online';
        this.tries = 0;
        this.side = m.side;
        this.lobby = m.lobby;
        if (!this.readings.length) this.offset = m.now - performance.now();
        this.readings = [];
        this.askClock(CLOCK_FIRST);
        this.every(CLOCK_EVERY_MS, () => this.askClock(1));
        if (m.match) {
          if (this.match?.runner.matchId === m.match.id) this.match.runner.adopt(m.match);
          else this.begin(m.match);
        } else if (m.lobby.last) this.finished(m.lobby.last);
        break;
      case 'start': this.begin(m.match); break;
      case 'log': this.match?.runner.receive(m.entries, m.released); return;
      case 'resync': this.match?.runner.adopt(m.match, true); return;
      case 'result': this.finished(m.result); break;
      case 'lobby': this.lobby = m.lobby; break;
      case 'sync': {
        const trip = performance.now() - m.c;
        this.readings.push({ trip, offset: m.now + trip / 2 - performance.now() });
        if (this.readings.length > 8) this.readings.shift();
        // The quickest answer had the least chance to be delayed one way more than the other.
        this.offset = this.readings.reduce((a, b) => (b.trip < a.trip ? b : a)).offset;
        return;
      }
      case 'error': return this.end(m.error);
    }
    this.changed();
  }

  private askClock(times: number): void {
    this.send({ t: 'sync', c: performance.now() });
    if (times > 1) {
      const t = setTimeout(() => { this.timers.delete(t); this.askClock(times - 1); }, 150);
      this.timers.add(t);
    }
  }
  private begin(info: MatchInfo): void {
    const player = new LocalPlayer(this.side, LOCK_TICKS);
    this.match = { runner: new OnlineRunner(info, this.side, player, this), player, map: info.map, side: this.side };
    this.options.onMatch?.(this.match);
  }
  private finished(result: Result): void {
    if (!this.match || this.match.runner.result || this.match.runner.matchId !== result.match) return;
    this.match.runner.finish(result);
    this.options.onResult?.(result);
  }
}
