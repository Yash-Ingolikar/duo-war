/**
 * ONE ROOM
 *
 * Holds the lobby, gives each choice its final tick, keeps armies secret until launch, and decides what
 * happens when someone drops out. It knows nothing about Cloudflare: time comes in as `now` and messages
 * go out through `send`, so tests can run a whole match in a moment.
 */
import { ROUNDS, type Army, type HeroId } from '../src/rules/index.ts';
import { createMatch, step, NO_INPUTS, other, SIDES, type Side } from '../src/sim/index.ts';
import {
  AWAY_LIMIT_MS, LOCK_GRACE_MS, LOCK_TICKS, MAX_LATE_MS, NET_VERSION, inputsByTick, readyTicks,
  type ClientMessage, type Entry, type Lobby, type MatchInfo, type Result, type RoomError, type RoomMessage,
} from '../src/net/protocol.ts';
import { schedule } from '../src/net/schedule.ts';

/** Time between both pressing Ready and tick 0, so the first messages have arrived. */
const START_DELAY_MS = 1_000;
/** One player says the match is over: how long to wait for the other to say so too. */
const CLAIM_WAIT_MS = 3_000;
/** How often to look for dead connections during the duel, when there are no launches to do it at. */
const DUEL_CHECK_MS = 10_000;
/** An empty room is deleted after this long. */
export const EMPTY_ROOM_MS = 10 * 60_000;
/** Far more than a real match needs. Stops a broken client from filling the storage. */
const MAX_ENTRIES = 20_000;

interface Seat { token: string; hero: HeroId; ready: boolean; connected: boolean; hidden: boolean; awaySince: number; awayUsed: number }
interface Draft { round: number; army: Army; locked: boolean }
interface Claim { tick: number; winner: 0 | 1 | 2 }
interface Match {
  id: number;
  setup: MatchInfo['setup'];
  map: number;
  startsAt: number;
  entries: Entry[];
  released: number;
  lastTick: [number, number];
  drafts: [Draft | null, Draft | null];
  hashes: [string, string];
  claims: [Claim | null, Claim | null];
  claimedAt: number;
}
/** Everything a room remembers: plain JSON, so it survives the room being put to sleep. */
export interface RoomData {
  code: string;
  duelOnly: boolean;
  owner: Side;
  map: number;
  seats: [Seat | null, Seat | null];
  match: Match | null;
  matches: number;
  last: Result | null;
  emptySince: number;
}

export const newRoom = (code: string, now: number, duelOnly = false): RoomData => ({
  code, duelOnly, owner: 0, map: 0, seats: [null, null], match: null, matches: 0, last: null, emptySince: now,
});

export class Room {
  /** Set when `data` has changed since it was last saved. The host clears it. */
  dirty = false;
  /** Set when the change must not be lost, so it should be saved at once rather than in a batch. */
  urgent = false;

  constructor(
    readonly data: RoomData,
    private readonly send: (side: Side, message: RoomMessage) => void,
    private readonly randomSeed: () => number,
  ) {}

  /** Someone opened a connection. Returns their side, or why they can't come in. */
  hello(now: number, m: Extract<ClientMessage, { t: 'hello' }>): Side | RoomError {
    if (m.v !== NET_VERSION) return 'version';
    const { seats, match } = this.data;
    const holding = (token: string | undefined, onlyIfAway: boolean) =>
      SIDES.find((s) => token !== undefined && seats[s]?.token === token && !(onlyIfAway && seats[s]!.connected));
    // `spare` is remembered by the browser rather than the tab. It only claims a seat nobody is using,
    // so two tabs on one computer can still play each other.
    let side = holding(m.token, false) ?? holding(m.spare, true);
    if (side === undefined && !match) side = SIDES.find((s) => !seats[s]) ?? SIDES.find((s) => !seats[s]!.connected);
    if (side === undefined) return 'full';

    const old = seats[side];
    const same = old !== null && (old.token === m.token || old.token === m.spare);
    seats[side] = {
      token: m.token, hero: same ? old.hero : 0, ready: false, connected: true, hidden: false, awaySince: 0,
      awayUsed: same ? old.awayUsed + (match && !old.connected ? now - old.awaySince : 0) : 0,
    };
    if (!seats[other(side)]) this.data.owner = side;
    this.data.emptySince = 0;
    this.changed(true);
    this.send(side, { t: 'welcome', side, now, lobby: this.lobby(), match: match && this.info(side) });
    this.tellLobby(other(side));
    return side;
  }

  /** A connection ended. `since` is when it was last known to be alive. */
  drop(now: number, side: Side, since = now): void {
    const seat = this.data.seats[side];
    if (!seat?.connected) return;
    seat.connected = false;
    seat.ready = false;
    seat.awaySince = since;
    if (!this.data.seats[other(side)]?.connected) this.data.emptySince = now;
    this.changed(true);
    this.releaseKeys(now, side);
    this.tellLobby(other(side));
    this.tick(now);
  }

  message(now: number, side: Side, m: ClientMessage): void {
    const { data } = this;
    const seat = data.seats[side];
    if (!seat) return;
    switch (m.t) {
      case 'sync': return this.send(side, { t: 'sync', c: m.c, now });
      case 'hero':
        if (data.match) return;
        seat.hero = m.hero;
        seat.ready = false;
        return this.lobbyChanged();
      case 'map':
        if (data.match || side !== data.owner) return;
        data.map = m.map;
        return this.lobbyChanged();
      case 'ready':
        if (data.match) return;
        seat.ready = m.on;
        if (SIDES.every((s) => data.seats[s]?.ready && data.seats[s]!.connected)) this.start(now);
        return this.lobbyChanged();
      case 'leave': return this.leave(now, side);
      case 'hidden':
        seat.hidden = m.on;
        this.changed();
        if (m.on) this.releaseKeys(now, side);
        return this.tick(now);
      case 'pick': return this.pick(now, side, m);
      case 'act': return this.act(now, side, m);
      case 'over': return this.claim(now, side, m);
    }
  }

  /** Does whatever is due. Call it at `nextDue`, and any time in between. */
  tick(now: number): void {
    const match = this.data.match;
    if (!match) return;
    this.releaseArmies(now);
    for (const side of SIDES) {
      const seat = this.data.seats[side]!;
      if (this.data.match && !seat.connected && now >= this.losesAt(seat)) this.forfeit(now, side, 'away');
    }
    if (this.data.match) this.settle(now);
  }

  /** When `tick` next has something to do. */
  nextDue(now: number): number {
    const { match, seats, emptySince } = this.data;
    if (!match) return (emptySince || now) + EMPTY_ROOM_MS;
    const plan = this.plan(match);
    const due = match.released < ROUNDS && !match.setup.duelOnly
      ? [match.startsAt + plan.timeOf(plan.launch(match.released + 1)) + LOCK_GRACE_MS]
      : [now + DUEL_CHECK_MS];
    for (const s of SIDES) if (!seats[s]!.connected) due.push(this.losesAt(seats[s]!));
    if (match.claimedAt) due.push(match.claimedAt + CLAIM_WAIT_MS);
    return Math.max(now + 1, Math.min(...due));
  }

  isExpired = (now: number) => this.data.emptySince > 0 && !this.data.match && now >= this.data.emptySince + EMPTY_ROOM_MS;

  // ---- lobby ----

  private lobby(): Lobby {
    const { code, owner, map, seats, match, last } = this.data;
    const view = (s: Side) => seats[s] && {
      hero: seats[s].hero, ready: seats[s].ready, connected: seats[s].connected,
      losesAt: match && !seats[s].connected ? this.losesAt(seats[s]) : null,
    };
    return { code, owner, map, seats: [view(0), view(1)], playing: match !== null, last };
  }
  private tellLobby(side: Side): void {
    if (this.data.seats[side]?.connected) this.send(side, { t: 'lobby', lobby: this.lobby() });
  }
  private lobbyChanged(): void {
    this.changed(true);
    for (const s of SIDES) this.tellLobby(s);
  }
  private changed(urgent = false): void {
    this.dirty = true;
    this.urgent ||= urgent;
  }
  private losesAt = (seat: Seat) => seat.awaySince + AWAY_LIMIT_MS - seat.awayUsed;

  private leave(now: number, side: Side): void {
    if (this.data.match) this.forfeit(now, side, 'left');
    this.data.seats[side] = null;
    const rival = this.data.seats[other(side)];
    if (rival) this.data.owner = other(side);
    if (!rival?.connected) this.data.emptySince = now;
    this.lobbyChanged();
  }

  // ---- match ----

  private start(now: number): void {
    const { data } = this;
    data.last = null;
    data.match = {
      id: ++data.matches,
      setup: {
        seed: this.randomSeed(), heroes: [data.seats[0]!.hero, data.seats[1]!.hero],
        ...(data.duelOnly && { duelOnly: true }),
      },
      map: data.map, startsAt: now + START_DELAY_MS, entries: [], released: 0, lastTick: [0, 0],
      drafts: [null, null], hashes: ['', ''], claims: [null, null], claimedAt: 0,
    };
    for (const s of SIDES) {
      Object.assign(data.seats[s]!, { ready: false, awayUsed: 0 });
      this.send(s, { t: 'start', match: this.info(s) });
    }
  }

  /** What one player may know about the match: never the other player's next army. */
  private info(side: Side): MatchInfo {
    const { id, setup, map, startsAt, entries, released, drafts } = this.data.match!;
    return { id, setup, map, startsAt, entries, released, draft: drafts[side]?.army ?? null };
  }
  private plan = (match: Match) => schedule(readyTicks(match.entries), match.setup.duelOnly);

  private log(entries: Entry[]): void {
    const match = this.data.match!;
    match.entries.push(...entries);
    this.changed();
    for (const s of SIDES) if (this.data.seats[s]?.connected) this.send(s, { t: 'log', entries, released: match.released });
  }

  private act(now: number, side: Side, m: Extract<ClientMessage, { t: 'act' }>): void {
    const match = this.data.match;
    if (!match || match.entries.length >= MAX_ENTRIES) return;
    const plan = this.plan(match);
    const passed = now - match.startsAt;
    const earliest = Math.max(match.lastTick[side] + 1, Math.floor(plan.tickAt(passed - MAX_LATE_MS)) + 1);
    const latest = Math.floor(plan.tickAt(passed + MAX_LATE_MS)) + 1;
    // Too late to count when it was made: it counts from now, and the sender corrects itself.
    const tick = m.tick < earliest ? Math.max(match.lastTick[side] + 1, Math.floor(plan.tickAt(passed)) + 1) : Math.max(earliest, Math.min(m.tick, latest));
    match.lastTick[side] = tick;
    this.log([{ tick, side, input: m.input, seq: m.seq }]);
  }

  /** Someone who is gone isn't holding any buttons. */
  private releaseKeys(now: number, side: Side): void {
    const match = this.data.match;
    if (!match) return;
    const plan = this.plan(match);
    const tick = Math.max(match.lastTick[side] + 1, Math.floor(plan.tickAt(now - match.startsAt)) + 1);
    if (tick < plan.duel) return;
    match.lastTick[side] = tick;
    this.log([{ tick, side, input: { keys: 0 } }]);
  }

  private pick(now: number, side: Side, m: Extract<ClientMessage, { t: 'pick' }>): void {
    const match = this.data.match;
    if (!match || m.round !== match.released + 1 || match.drafts[side]?.locked) return;
    match.drafts[side] = { round: m.round, army: m.army, locked: m.lock === true };
    this.changed();
    if (m.hash !== undefined) {
      match.hashes[side] = `${m.round}:${m.hash}`;
      const [a, b] = match.hashes;
      if (a !== b && a.split(':')[0] === b.split(':')[0]) {
        console.warn(`Room ${this.data.code}: the two devices disagree before round ${m.round}. Rebuilding both.`);
        for (const s of SIDES) if (this.data.seats[s]!.connected) this.send(s, { t: 'resync', match: this.info(s) });
      }
    }
    this.releaseArmies(now);
  }

  /** Sends both armies out once neither player can change theirs any more. */
  private releaseArmies(now: number): void {
    const match = this.data.match!;
    if (match.setup.duelOnly) return;
    const plan = this.plan(match);
    while (match.released < ROUNDS) {
      const tick = plan.launch(match.released + 1);
      const passed = now - match.startsAt;
      if (passed < plan.timeOf(tick) + LOCK_GRACE_MS) {
        const closed = passed >= plan.timeOf(tick - LOCK_TICKS);
        const final = (s: Side) => match.drafts[s]?.locked || (closed && (!this.data.seats[s]!.connected || this.data.seats[s]!.hidden));
        if (!final(0) || !final(1)) return;
      }
      match.released++;
      const drafts = match.drafts;
      match.drafts = [null, null];
      this.urgent = true;
      this.log(SIDES.filter((s) => drafts[s]).map((side) => ({ tick, side, input: { army: drafts[side]!.army } })));
    }
  }

  // ---- the end ----

  private claim(now: number, side: Side, m: Extract<ClientMessage, { t: 'over' }>): void {
    const match = this.data.match;
    if (!match) return;
    // Only counts once nothing can still arrive for that tick, and from a device that has seen every choice up to it.
    const plan = this.plan(match);
    if (m.tick > plan.tickAt(now - match.startsAt - MAX_LATE_MS)) return;
    if (m.seen !== match.entries.filter((e) => e.tick <= m.tick).length) return;
    match.claims[side] = { tick: m.tick, winner: m.winner };
    match.claimedAt ||= now;
    this.changed();
    this.settle(now);
  }

  private settle(now: number): void {
    const match = this.data.match!;
    if (!match.claimedAt) return;
    const [a, b] = match.claims;
    if (a && b && a.tick === b.tick && a.winner === b.winner) return this.finish(a.winner, 'played');
    const waiting = SIDES.some((s) => !match.claims[s] && this.data.seats[s]!.connected);
    if (waiting && now < match.claimedAt + CLAIM_WAIT_MS) return;
    // Only one device spoke, or they disagree: the room plays the match through itself. Well under a second of work.
    const winner = this.referee(match, Math.floor(this.plan(match).tickAt(now - match.startsAt)));
    if (winner >= 0) return this.finish(winner as 0 | 1 | 2, 'played');
    match.claims = [null, null];
    match.claimedAt = 0;
    this.changed();
  }

  private referee(match: Match, untilTick: number): -1 | 0 | 1 | 2 {
    const inputs = inputsByTick(match.entries);
    const state = createMatch(match.setup);
    while (state.phase !== 'over' && state.tick < untilTick) step(state, inputs.get(state.tick + 1) ?? NO_INPUTS);
    return state.winner;
  }

  private forfeit(now: number, side: Side, reason: 'left' | 'away'): void {
    const match = this.data.match!;
    const tick = Math.max(...match.lastTick, Math.floor(this.plan(match).tickAt(now - match.startsAt))) + 1;
    this.log([{ tick, side, input: { forfeit: true } }]);
    this.finish(other(side), reason);
  }

  private finish(winner: 0 | 1 | 2, reason: Result['reason']): void {
    const { data } = this;
    const result: Result = { match: data.match!.id, winner, reason };
    data.match = null;
    data.last = result;
    for (const s of SIDES) if (data.seats[s]) { data.seats[s]!.ready = false; data.seats[s]!.awayUsed = 0; }
    for (const s of SIDES) if (data.seats[s]?.connected) this.send(s, { t: 'result', result });
    this.lobbyChanged();
  }
}
