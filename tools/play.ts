import { BotPlayer, type BotLevel } from '../src/bot/index.ts';
import type { HeroId } from '../src/rules/index.ts';
import { createMatch, step, type BattleEvent, type MatchState } from '../src/sim/index.ts';

/** Bot against bot, as fast as the machine allows. */
export function botMatch(levels: readonly [BotLevel, BotLevel], heroes: readonly [HeroId, HeroId], seed: number, duelOnly = false, tweak?: (s: MatchState) => void): MatchState & { peak: number; fights: number[] } {
  const bots = [new BotPlayer(0, levels[0], seed * 7919), new BotPlayer(1, levels[1], seed * 104729 + 1)] as const;
  const s = createMatch({ seed, heroes, duelOnly });
  tweak?.(s);
  let peak = 0;
  /** For each round: seconds from its first blow until one side is cleared, or until the next launch. */
  const fights: number[] = [];
  let first = 0;
  while (s.phase !== 'over') {
    const events: BattleEvent[] = [];
    step(s, [bots[0].read(s), bots[1].read(s)], events);
    if (s.phase === 'battle') {
      if (s.tick % 600 === 0) first = 0;
      if (!first && events.some((e) => e.type === 'hit')) first = s.tick;
      if (first > 0 && (!s.troops[0].length || !s.troops[1].length || s.tick % 600 === 599)) { fights.push((s.tick - first) / 20); first = -1; }
    }
    peak = Math.max(peak, s.troops[0].length, s.troops[1].length);
  }
  return { ...s, peak, fights };
}
