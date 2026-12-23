/** Everything about the match that is not a character. Distances are milli-steps: 1000 = one step. */
export const RULES_VERSION = 1;

export const TICKS_PER_SECOND = 20;
export const DUEL_TICKS_PER_SECOND = 60;

export const ROUNDS = 20;
export const ROUND_TICKS = 30 * TICKS_PER_SECOND;
/** Both players pressing Ready before round 1 launches this soon. */
export const READY_TICKS = TICKS_PER_SECOND;
export const FIELD_LIMIT = 100;
export const DOUBLE_GOLD_FROM_ROUND = 19;

export const goldFor = (round: number) => (100 + 50 * (round - 1)) * (round >= DOUBLE_GOLD_FROM_ROUND ? 2 : 1);
export const troopLimitFor = (round: number) => 12 + 2 * (round - 1);

// The field is centred on (0, 0). Player 1 stands on the left (-x), player 2 on the right (+x).
export const FIELD_HALF_LENGTH = 50_000;
export const FIELD_HALF_DEPTH = 12_000;
export const HERO_X = 46_000;
export const SAFE_AREA = 14_000;
export const HERO_BODY = 1_500;
export const HERO_HP = 12_000;

export const BUFF_ROUNDS = 3;
export const FIRST_BUFF_ROUND = 3;

export const DUEL = {
  introTicks: 3 * DUEL_TICKS_PER_SECOND,
  arenaHalf: 19_000,
  startX: 12_000,
  shield: 1_500,
  shieldTicks: 10 * DUEL_TICKS_PER_SECOND,
  /** Most extra damage, in thousandths, for the hero who starts behind. */
  maxComeback: 500,
  blockedPercent: 30,
  guardMax: 1_200,
  guardDrain: 10,
  guardRecover: 4,
  /** A broken guard has to recover to this before it can be raised again. */
  guardReturn: 480,
  jumpSpeed: 320,
  gravity: 15,
  /** An attack misses when the rival is this much higher or lower. */
  hitHeight: 2_000,
  bodyWidth: 1_500,
  bodyHeight: 4_200,
  specialFirstTicks: 5 * DUEL_TICKS_PER_SECOND,
  powerDamage: 2_500,
  powerWindup: 40,
  powerTicks: 70,
  /** Blocking stops and damage doubles. */
  overtimeTicks: 90 * DUEL_TICKS_PER_SECOND,
  /** Both heroes start losing health, so even two idle players finish. */
  drainTicks: 120 * DUEL_TICKS_PER_SECOND,
  drainPerTick: 10,
} as const;
