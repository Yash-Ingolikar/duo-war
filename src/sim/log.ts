/** Recording, replaying and fingerprinting a match. */
import { RULES_VERSION, type Army } from '../rules/index.ts';
import { NO_INPUT, isEmptyInput, type PlayerInput, type TickInputs } from './input.ts';
import { createMatch, step } from './match.ts';
import type { MatchSetup, MatchState, Side } from './state.ts';

/** A whole match in a few kilobytes: the setup, and every tick on which someone chose something. */
export interface MatchLog {
  rules: number;
  setup: MatchSetup;
  entries: { tick: number; side: Side; input: PlayerInput }[];
}

export const createLog = (setup: MatchSetup): MatchLog => ({ rules: RULES_VERSION, setup, entries: [] });

/** Notes what both players did on `tick`. Ticks must arrive in order. */
export function record(log: MatchLog, tick: number, inputs: TickInputs): void {
  for (const side of [0, 1] as const) {
    const input = inputs[side];
    if (isEmptyInput(input)) continue;
    log.entries.push({ tick, side, input: input.army ? { ...input, army: input.army.slice() as Army } : input });
  }
}

/** Rebuilds the match from its choices, up to and including `untilTick`. */
export function replay(log: MatchLog, untilTick = Number.MAX_SAFE_INTEGER): MatchState {
  if (log.rules !== RULES_VERSION) throw new Error(`This match was recorded with rules ${log.rules}; the game now uses ${RULES_VERSION}.`);
  const state = createMatch(log.setup);
  let i = 0;
  const last = log.entries.length ? log.entries[log.entries.length - 1].tick : 0;
  while (state.phase !== 'over' && state.tick < untilTick) {
    const inputs: [PlayerInput, PlayerInput] = [NO_INPUT, NO_INPUT];
    while (i < log.entries.length && log.entries[i].tick === state.tick + 1) inputs[log.entries[i].side] = log.entries[i++].input;
    step(state, inputs);
    if (untilTick === Number.MAX_SAFE_INTEGER && state.tick > last + 100_000) break; // an unfinished log
  }
  return state;
}

/** A short fingerprint of everything that matters. Two devices with the same one are showing the same match. */
export function fingerprint(s: Readonly<MatchState>): string {
  let h = 2166136261;
  const add = (v: number) => {
    // two halves, so large and negative numbers count fully
    h = Math.imul(h ^ (v | 0), 16777619);
    h = Math.imul(h ^ Math.trunc(v / 4294967296), 16777619);
    h ^= h >>> 13;
  };
  const walk = (v: unknown): void => {
    if (typeof v === 'number') add(v);
    else if (typeof v === 'boolean') add(v ? 1 : 0);
    else if (typeof v === 'string') { add(v.length); for (let i = 0; i < v.length; i++) add(v.charCodeAt(i)); }
    else if (Array.isArray(v)) { add(v.length); v.forEach(walk); }
    else if (v && typeof v === 'object') for (const k of Object.keys(v).sort()) walk((v as Record<string, unknown>)[k]);
    else add(-7);
  };
  walk(s);
  return (h >>> 0).toString(16).padStart(8, '0');
}
