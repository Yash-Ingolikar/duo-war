/**
 * AN ONLINE MATCH ON ONE DEVICE
 *
 * Your own choices happen at once. The other player's arrive a moment later with the tick they were made
 * on: if that tick has already been played here, the match goes back to it and plays forward again.
 * Both devices end up running exactly the same choices, so they show the same match.
 */
import { ROUNDS, type Army } from '../rules/index.ts';
import {
  NO_INPUTS, cloneMatch, createMatch, fingerprint, isEmptyInput, isLaunchNext, step,
  type BattleEvent, type MatchState, type PlayerInput, type Side,
} from '../sim/index.ts';
import type { LocalPlayer } from '../match/local.ts';
import type { Runner } from '../match/source.ts';
import {
  LOCK_TICKS, MAX_LATE_MS, inputsByTick, readyTicks, type ClientMessage, type Entry, type MatchInfo, type Result,
} from './protocol.ts';
import { schedule, type Schedule } from './schedule.ts';

/** Own choices take effect this many ticks later: too short to feel, but it hides most of the network delay. */
const BATTLE_DELAY = 1;
const DUEL_DELAY = 2;
/** Ticks that can be taken back without replaying the whole match. */
const KEEP_BATTLE = 40;
const KEEP_DUEL = 120;
/** This far behind counts as catching up: no effects are shown and buttons wait. */
const BEHIND_TICKS = 40;
/** Longest time one frame may spend catching up. */
const FRAME_BUDGET_MS = 10;
const DRAFT_EVERY_MS = 1_500;

export interface Link {
  /** Room time now, in milliseconds. */
  now(): number;
  /** False while the connection is down. Nothing may be sent then. */
  connected(): boolean;
  send(message: ClientMessage): void;
}
interface Past { tick: number; before: MatchState; events: string[] }

export class OnlineRunner implements Runner {
  state: MatchState;
  alpha = 0;
  waiting = false;
  /** True while replaying the match after joining late or a long pause. */
  catchingUp = false;
  /** How it ended, once the room has said so. */
  result: Result | null = null;
  /** For diagnosis: ticks replayed because a choice arrived late. */
  replayed = 0;

  private confirmed: Entry[] = [];
  private pending: Entry[] = [];
  private inputs = new Map<number, [PlayerInput, PlayerInput]>();
  private plan: Schedule;
  private released = 0;
  private past: Past[] = [];
  /** The earliest tick whose choices changed since it was played. */
  private changedFrom = Infinity;
  private lastRead = 0;
  private seq = 0;
  private keys = 0;
  private keysToSend = false;
  private lockedRound = 0;
  private sentDraft = '';
  private sentDraftAt = -Infinity;
  private mark = '';
  private claimed = '';
  private resultAt = 0;

  constructor(private match: MatchInfo, readonly side: Side, private readonly player: LocalPlayer, private readonly link: Link) {
    this.state = createMatch(match.setup);
    this.plan = schedule([-1, -1], match.setup.duelOnly);
    this.adopt(match);
  }
  get matchId(): number { return this.match.id; }

  // ---- from the room ----

  /** Takes the room's record of the match as the truth, after joining, reconnecting or a disagreement. */
  adopt(match: MatchInfo, fromStart = false): void {
    const before = this.confirmed;
    this.match = match;
    this.confirmed = match.entries.slice();
    // Anything unsent or unanswered is dropped. The player can press again.
    for (const p of this.pending) this.touch(p.tick);
    this.pending = [];
    let same = 0;
    while (same < before.length && same < this.confirmed.length && before[same].tick === this.confirmed[same].tick
      && JSON.stringify(before[same]) === JSON.stringify(this.confirmed[same])) same++;
    for (const e of [...before.slice(same), ...this.confirmed.slice(same)]) this.touch(e.tick);
    for (const e of this.confirmed) if (e.side === this.side && e.seq) this.seq = Math.max(this.seq, e.seq);
    if (fromStart) this.touch(1);
    if (match.released > this.released) { this.player.clear(); this.released = match.released; }
    if (match.draft && !this.player.army.some((n) => n > 0)) this.player.army = match.draft.slice() as Army;
    this.lockedRound = this.released;
    this.sentDraft = '';
    this.claimed = '';
    this.keysToSend = true;
    this.rebuild();
  }

  /** New choices, already on their final ticks. */
  receive(entries: readonly Entry[], released: number): void {
    for (const e of entries) {
      this.confirmed.push(e);
      if (e.side === this.side && e.seq !== undefined) {
        const i = this.pending.findIndex((p) => p.seq === e.seq);
        if (i >= 0) {
          const [mine] = this.pending.splice(i, 1);
          if (mine.tick === e.tick) continue; // exactly as predicted
          this.touch(mine.tick);
        }
      }
      this.touch(e.tick);
    }
    if (released > this.released) {
      this.released = released;
      this.player.clear(); // it has marched out; the next pick starts empty
    }
    this.rebuild();
  }

  finish(result: Result): void {
    if (result.match !== this.match.id || this.result) return;
    this.result = result;
    this.resultAt = this.link.now();
  }

  // ---- every frame ----

  /** Plays up to the present. The clock is the room's, so `seconds` isn't needed. */
  advance(_seconds: number, onTick: (events: BattleEvent[]) => void): void {
    if (this.state.phase === 'over') return;
    if (this.changedFrom <= this.state.tick) this.rewind(onTick);
    const until = performance.now() + FRAME_BUDGET_MS;
    const now = this.link.now() - this.match.startsAt;
    const position = this.plan.tickAt(now);
    this.waiting = false;
    while (this.state.tick + 1 <= position) {
      const behind = position - this.state.tick > BEHIND_TICKS;
      if (behind !== this.catchingUp) this.catchingUp = behind;
      if (!behind) this.readPlayer();
      const events = this.play();
      if (!events) { this.waiting = true; break; }
      onTick(behind ? [] : events);
      if (this.isOver()) break;
      if (performance.now() > until) break;
    }
    this.alpha = Math.max(0, Math.min(1, position - this.state.tick));
    this.sendArmy();
    // The room says it's over but this device never got the last choices, so take the room's word.
    if (this.result && !this.isOver() && !this.catchingUp && this.link.now() > this.resultAt + 1_500) {
      this.state = { ...this.state, phase: 'over', winner: this.result.winner };
      onTick([{ type: 'over', winner: this.result.winner }]);
    }
  }

  private isOver(): boolean { return this.state.phase === 'over'; }

  dispose(): void {}

  // ---- inside ----

  private touch(tick: number): void {
    if (tick <= this.state.tick) this.changedFrom = Math.min(this.changedFrom, tick);
  }

  private rebuild(): void {
    const all = this.pending.length ? [...this.confirmed, ...this.pending] : this.confirmed;
    this.inputs = inputsByTick(all);
    this.plan = schedule(readyTicks(all), this.match.setup.duelOnly);
  }

  /** Asks the player's buttons once for each new tick, and never again when that tick is replayed. */
  private readPlayer(): void {
    const next = this.state.tick + 1;
    if (next <= this.lastRead || !this.link.connected()) return;
    this.lastRead = next;
    const { army: _, forfeit: __, ...input } = this.player.read(this.state) as PlayerInput;
    if (input.keys !== undefined) this.keys = input.keys;
    if (this.keysToSend && this.state.phase === 'duel') {
      // The room let go of the buttons while this player was away. Hold them again if they still are.
      if (this.state.duel!.fighters[this.side].keys !== this.keys) input.keys = this.keys;
      this.keysToSend = false;
    }
    if (isEmptyInput(input)) return;
    const tick = next + (this.state.phase === 'duel' ? DUEL_DELAY : BATTLE_DELAY);
    const entry: Entry = { tick, side: this.side, input, seq: ++this.seq };
    this.pending.push(entry);
    this.rebuild();
    this.link.send({ t: 'act', seq: entry.seq!, tick, input });
  }

  /** Runs the next tick, or returns null if it can't be known yet. */
  private play(): BattleEvent[] | null {
    const s = this.state;
    const tick = s.tick + 1;
    const launching = isLaunchNext(s);
    if (launching && this.released <= s.round) return null;
    const before = cloneMatch(s);
    const events: BattleEvent[] = [];
    step(s, this.inputs.get(tick) ?? NO_INPUTS, events);
    if (s.phase === 'over' && !this.result) {
      // A late block could still change this, so the last blow waits for the room's word.
      this.state = before;
      this.claim(tick, s.winner as 0 | 1 | 2);
      return null;
    }
    this.past.push({ tick, before, events: events.map(eventName) });
    const keep = s.phase === 'duel' ? KEEP_DUEL : KEEP_BATTLE;
    if (this.past.length > keep * 2) this.past.splice(0, this.past.length - keep);
    if (launching) this.mark = fingerprint(s);
    return events;
  }

  private rewind(onTick: (events: BattleEvent[]) => void): void {
    const to = this.state.tick;
    const from = this.changedFrom;
    this.changedFrom = Infinity;
    const i = this.past.findIndex((p) => p.tick === from);
    let shown: string[] = [];
    if (i >= 0) {
      this.state = this.past[i].before;
      shown = this.past.splice(i).flatMap((p) => p.events);
    } else {
      // Too long ago to take back: start over. advance() shows it as catching up.
      this.state = createMatch(this.match.setup);
      this.past = [];
      return;
    }
    const fresh: BattleEvent[] = [];
    while (this.state.tick < to) {
      const events = this.play();
      if (!events) break;
      this.replayed++;
      // Show only what wasn't shown the first time, even if it now happens a tick earlier or later.
      for (const e of events) {
        const seen = shown.indexOf(eventName(e));
        if (seen >= 0) shown.splice(seen, 1); else fresh.push(e);
      }
    }
    if (fresh.length) onTick(fresh);
  }

  private claim(tick: number, winner: 0 | 1 | 2): void {
    const decidedAt = this.match.startsAt + this.plan.timeOf(tick) + MAX_LATE_MS + 60;
    if (!this.link.connected() || this.link.now() < decidedAt || this.pending.some((p) => p.tick <= tick)) return;
    const seen = this.confirmed.reduce((n, e) => n + (e.tick <= tick ? 1 : 0), 0);
    // Said again each second, in case the room's clock wasn't there yet.
    const claim = `${tick} ${winner} ${seen} ${Math.floor(this.link.now() / 1000)}`;
    if (claim === this.claimed) return;
    this.claimed = claim;
    this.link.send({ t: 'over', tick, winner, seen });
  }

  /** Tells the room, and only the room, what is picked: now and then while picking, and for good at the lock. */
  private sendArmy(): void {
    const s = this.state;
    if (!this.link.connected() || this.catchingUp || s.setup.duelOnly || s.round >= ROUNDS) return;
    if (s.phase !== 'prepare' && s.phase !== 'battle') return;
    const round = s.round + 1;
    if (this.released >= round || this.lockedRound >= round) return;
    const army = this.player.army.slice() as Army;
    if (s.nextLaunch - s.tick <= LOCK_TICKS) {
      this.lockedRound = round;
      this.link.send({ t: 'pick', round, army, lock: true, ...(this.mark && { hash: this.mark }) });
      return;
    }
    const draft = `${round}:${army}`;
    const now = this.link.now();
    if (draft === this.sentDraft || now < this.sentDraftAt + DRAFT_EVERY_MS) return;
    if (!this.sentDraft && !army.some((n) => n > 0)) return;
    this.sentDraft = draft;
    this.sentDraftAt = now;
    this.link.send({ t: 'pick', round, army });
  }
}

/** Names an event well enough to know it again, leaving out numbers a rewind may shift slightly. */
const eventName = (e: BattleEvent): string => `${e.type}:${'side' in e ? e.side : ''}:${'kind' in e ? e.kind : ''}:${'troop' in e ? e.troop : ''}`;
