/** Everything about the match that is not a character. Distances are milli-steps: 1000 = one step. */
export const RULES_VERSION = 1;

export const TICKS_PER_SECOND = 20;
export const DUEL_TICKS_PER_SECOND = 60;

export const ROUNDS = 20;
export const ROUND_TICKS = 30 * TICKS_PER_SECOND;
/** Both players pressing Ready before round 1 launches this soon. */
export const READY_TICKS = TICKS_PER_SECOND;
/** Most troops one side can have on the field, so phones stay smooth. The only limit besides coins. */
export const FIELD_LIMIT = 100;

// Prices are the same for everyone, so choosing an army needs no arithmetic.
export const COST_SMALL = 1;
export const COST_BIG = 4;
export const DOUBLE_COINS_FROM_ROUND = 19;
export const coinsFor = (round: number) => (10 + 2 * round) * (round >= DOUBLE_COINS_FROM_ROUND ? 2 : 1);

/** Battle length: more troop health means longer fights. Hero powers scale with it. */
export const TROOP_HEALTH_PERCENT = 260;
/** How hard heroes hit troops that enter the safe area, compared with the first design. */
export const GUARD_DAMAGE_PERCENT = 130;

// The field is centred on (0, 0). Player 1 stands on the left (-x), player 2 on the right (+x).
export const FIELD_HALF_LENGTH = 50_000;
export const FIELD_HALF_DEPTH = 12_000;
export const HERO_X = 46_000;
export const SAFE_AREA = 14_000;
export const HERO_BODY = 1_500;
export const HERO_HP = 10_000;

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
