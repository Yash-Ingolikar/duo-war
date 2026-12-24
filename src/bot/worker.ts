/** Runs the Hard bot's previews on another thread, so the battle never stutters while it thinks. */
import { pickArmy, type BotLevel } from './army.ts';
import type { MatchState, Side } from '../sim/index.ts';

export interface ThinkRequest { id: number; level: BotLevel; state: MatchState; side: Side; seed: number }

self.onmessage = (e: MessageEvent<ThinkRequest>) => {
  const { id, level, state, side, seed } = e.data;
  self.postMessage({ id, army: pickArmy(level, state, side, seed) });
};
