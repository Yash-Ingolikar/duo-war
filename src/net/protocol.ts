/**
 * WHAT TRAVELS BETWEEN A DEVICE AND THE ROOM
 *
 * Only choices travel, never troop positions. The room gives every choice its final tick and passes it
 * to both players. Picked armies go to the room alone: it sends both out together once neither can change.
 */
import * as rules from '../rules/index.ts';
import { HEROES, TROOP_COUNT, type Army, type HeroId } from '../rules/index.ts';
import { fingerprint, type MatchSetup, type PlayerInput, type Side } from '../sim/index.ts';

/**
 * Both devices and the room must run the same version, or they would show different matches. Any changed
 * price or stat changes it by itself. Raise the last number when these messages or the battle code change.
 */
export const NET_VERSION = `${fingerprint({ ...rules } as never)}.1`;

/** Picking closes this many battle ticks before launch, so both armies can arrive in time. */
export const LOCK_TICKS = 10;
/** If a connected player's final army hasn't come this long after launch time, their last picks go. */
export const LOCK_GRACE_MS = 700;
/** A choice this late still counts on the tick it was made. A later one counts when it reaches the room. */
export const MAX_LATE_MS = 250;
/** Total time a player may be disconnected in one match. */
export const AWAY_LIMIT_MS = 60_000;

export const CODE_LENGTH = 5;
/** No I, L or O: they are easy to misread. */
export const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
export const MAP_COUNT = 3;

/** Turns what someone typed or pasted into a room code, or null. */
export function cleanCode(text: string): string | null {
  const code = text.trim().toUpperCase();
  return code.length === CODE_LENGTH && [...code].every((c) => CODE_LETTERS.includes(c)) ? code : null;
}

/** A choice with its final tick. `seq` is the sender's own number for it; the room's own entries have none. */
export interface Entry { tick: number; side: Side; input: PlayerInput; seq?: number }

export interface SeatView {
  hero: HeroId;
  ready: boolean;
  connected: boolean;
  /** Room time at which this player loses unless they come back. Only while disconnected in a match. */
  losesAt: number | null;
}
export interface Lobby {
  code: string;
  /** The side that chooses the map. */
  owner: Side;
  map: number;
  seats: [SeatView | null, SeatView | null];
  playing: boolean;
  last: Result | null;
}
export interface Result {
  match: number;
  winner: 0 | 1 | 2;
  /** `left`: the loser quit. `away`: the loser was disconnected too long. */
  reason: 'played' | 'left' | 'away';
}
export interface MatchInfo {
  id: number;
  setup: MatchSetup;
  map: number;
  /** Room time of tick 0. */
  startsAt: number;
  entries: Entry[];
  /** Rounds whose armies are out. */
  released: number;
  /** Your own army for the next round, as the room last heard it. */
  draft: Army | null;
}

export type ClientMessage =
  | { t: 'hello'; v: string; token: string; spare?: string }
  | { t: 'sync'; c: number }
  | { t: 'hero'; hero: HeroId }
  | { t: 'map'; map: number }
  | { t: 'ready'; on: boolean }
  | { t: 'leave' }
  | { t: 'hidden'; on: boolean }
  | { t: 'pick'; round: number; army: Army; lock?: true; hash?: string }
  | { t: 'act'; seq: number; tick: number; input: PlayerInput }
  | { t: 'over'; tick: number; winner: 0 | 1 | 2; seen: number };

export type RoomError = 'no-room' | 'full' | 'version' | 'replaced' | 'bad-message';

export type RoomMessage =
  | { t: 'welcome'; side: Side; now: number; lobby: Lobby; match: MatchInfo | null }
  | { t: 'sync'; c: number; now: number }
  | { t: 'lobby'; lobby: Lobby }
  | { t: 'start'; match: MatchInfo }
  | { t: 'log'; entries: Entry[]; released: number }
  /** The two devices disagreed. Both rebuild the match from its choices. */
  | { t: 'resync'; match: MatchInfo }
  | { t: 'result'; result: Result }
  | { t: 'error'; error: RoomError };

/** Answered by Cloudflare itself without waking the room. */
export const PING = 'ping';
export const PONG = 'pong';
export const PING_EVERY_MS = 5_000;
/** Silence this long means the connection is dead, whatever the browser says. */
export const SILENT_MS = 12_000;

const whole = (v: unknown, lo: number, hi: number): v is number => Number.isSafeInteger(v) && (v as number) >= lo && (v as number) <= hi;
const isToken = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{16,64}$/.test(v);

/** Checks everything a device sends. Returns null for anything that isn't exactly right. */
export function parseClientMessage(raw: unknown): ClientMessage | null {
  if (typeof raw !== 'string' || raw.length > 2_000) return null;
  let m: Record<string, unknown>;
  try { m = JSON.parse(raw); } catch { return null; }
  if (!m || typeof m !== 'object') return null;
  switch (m.t) {
    case 'hello':
      if (typeof m.v !== 'string' || !isToken(m.token) || (m.spare !== undefined && !isToken(m.spare))) return null;
      return { t: 'hello', v: m.v, token: m.token, ...(m.spare !== undefined && { spare: m.spare as string }) };
    case 'sync': return typeof m.c === 'number' && Number.isFinite(m.c) ? { t: 'sync', c: m.c } : null;
    case 'hero': return whole(m.hero, 0, HEROES.length - 1) ? { t: 'hero', hero: m.hero as HeroId } : null;
    case 'map': return whole(m.map, 0, MAP_COUNT - 1) ? { t: 'map', map: m.map } : null;
    case 'ready': return typeof m.on === 'boolean' ? { t: 'ready', on: m.on } : null;
    case 'leave': return { t: 'leave' };
    case 'hidden': return typeof m.on === 'boolean' ? { t: 'hidden', on: m.on } : null;
    case 'pick': {
      if (!whole(m.round, 1, 1000) || !Array.isArray(m.army) || m.army.length !== TROOP_COUNT) return null;
      if (!m.army.every((n) => whole(n, 0, 1000))) return null;
      if (m.hash !== undefined && (typeof m.hash !== 'string' || m.hash.length > 16)) return null;
      return {
        t: 'pick', round: m.round, army: m.army as Army,
        ...(m.lock === true && { lock: true as const }), ...(m.hash !== undefined && { hash: m.hash as string }),
      };
    }
    case 'act': {
      const i = m.input as Record<string, unknown> | null;
      if (!whole(m.seq, 1, 1e9) || !whole(m.tick, 1, 1e9) || !i || typeof i !== 'object') return null;
      // Armies and forfeits are the room's to give, so they are never taken from here.
      const input: PlayerInput = {};
      if (i.ready === true) input.ready = true;
      if (i.power === true) input.power = true;
      if (i.keys !== undefined) { if (!whole(i.keys, 0, 63)) return null; input.keys = i.keys; }
      return { t: 'act', seq: m.seq, tick: m.tick, input };
    }
    case 'over':
      return whole(m.tick, 1, 1e9) && whole(m.winner, 0, 2) && whole(m.seen, 0, 1e9)
        ? { t: 'over', tick: m.tick, winner: m.winner as 0 | 1 | 2, seen: m.seen } : null;
    default: return null;
  }
}

/** All choices in tick order, with those made on the same tick joined. This is what the battle runs on. */
export function inputsByTick(entries: readonly Entry[]): Map<number, [PlayerInput, PlayerInput]> {
  const out = new Map<number, [PlayerInput, PlayerInput]>();
  for (const e of entries) {
    let both = out.get(e.tick);
    if (!both) out.set(e.tick, both = [{}, {}]);
    both[e.side] = { ...both[e.side], ...e.input };
  }
  return out;
}

/** The ticks on which each player pressed Ready in time to matter, for `schedule`. */
export function readyTicks(entries: readonly Entry[]): [number, number] {
  const out: [number, number] = [-1, -1];
  for (const e of entries) if (e.input.ready && (out[e.side] < 0 || e.tick < out[e.side])) out[e.side] = e.tick;
  return out;
}
