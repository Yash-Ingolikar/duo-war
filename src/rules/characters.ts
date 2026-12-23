/**
 * The one list of names, costs and stats. Change a number here and the battle, bot and cards all follow.
 * Units: seconds and steps (the field is 100 steps long). They are converted to whole-number ticks and
 * milli-steps once, below, so the battle never touches a decimal.
 */
import { COST_BIG, COST_SMALL, TICKS_PER_SECOND, TROOP_HEALTH_PERCENT } from './constants.ts';

export const SEGMENTS = ['Weather', 'City', 'Midnight'] as const;
/** Inside each group of five, a type beats the next one, and the fifth beats the first. */
export const TYPES = [
  'Water', 'Fire', 'Grass', 'Rock', 'Electric',
  'Comedian', 'Politician', 'Police', 'Gangster', 'Queen',
  'Monk', 'Ghost', 'Fighting', 'Zombie', 'Music',
] as const;

export type Ability =
  | { kind: 'none' }
  | { kind: 'finisher'; percent: number }
  | { kind: 'splash'; radius: number; percent: number }
  | { kind: 'jump'; radius: number; percents: readonly number[] }
  | { kind: 'weaken'; percent: number; ticks: number }
  | { kind: 'aura'; radius: number; percent: number }
  | { kind: 'knockback'; every: number; distance: number }
  | { kind: 'enrage'; percent: number }
  | { kind: 'stun'; every: number; ticks: number }
  | { kind: 'heal'; radius: number; amount: number; every: number }
  | { kind: 'slow'; percent: number; ticks: number }
  | { kind: 'power-shot'; every: number; percent: number }
  | { kind: 'tire'; percent: number; ticks: number };

export interface TroopDef {
  readonly id: number;
  readonly name: string;
  readonly type: number;
  readonly cost: number;
  readonly ranged: boolean;
  readonly big: boolean;
  readonly hp: number;
  readonly damage: number;
  /** Ticks between attacks. */
  readonly interval: number;
  /** Milli-steps. */
  readonly range: number;
  /** Milli-steps per tick. */
  readonly speed: number;
  readonly ability: Ability;
  readonly abilityText: string;
}

const MELEE = 1.5; // steps
const sec = (s: number) => Math.round(s * TICKS_PER_SECOND);
const steps = (s: number) => Math.round(s * 1000);

type Row = [name: string, hp: number, damage: number, every: number, range: number, speed: number, ability?: Ability, text?: string];

// Two rows per type, in the order of TYPES: the small character, then the big one.
// Health here is before TROOP_HEALTH_PERCENT.
const ROWS: Row[] = [
  // Weather
  ['Duck', 110, 17, 1.0, 9, 5.5],
  ['Shark', 460, 44, 1.0, MELEE, 6.0, { kind: 'finisher', percent: 150 }, 'Feeding frenzy: 1.5x damage to enemies below half health'],
  ['Angry Chilli', 120, 15, 0.9, MELEE, 7.0],
  ['Dragon', 380, 38, 1.5, 9, 4.5, { kind: 'splash', radius: steps(2.5), percent: 50 }, 'Fire breath: half damage to everyone near the target'],
  ['Cactus', 155, 13, 1.0, MELEE, 4.5],
  ['Coconut', 360, 53, 1.3, 11, 4.5, { kind: 'jump', radius: steps(4), percents: [60] }, 'Bounces to a second enemy for 60% damage'],
  ['Pebble', 100, 20, 1.1, 8, 5.0],
  ['Boulder', 610, 34, 1.4, MELEE, 4.0, { kind: 'splash', radius: steps(2), percent: 50 }, 'Rolls over groups: half damage around the target'],
  ['Angry Bulb', 105, 17, 0.9, MELEE, 6.5],
  ['Thunder Cloud', 380, 46, 1.4, 10, 5.0, { kind: 'jump', radius: steps(4), percents: [60, 40] }, 'Lightning jumps to 2 more enemies for 60%, then 40%'],
  // City
  ['Tonmoy Bot', 135, 15, 1.0, MELEE, 5.5],
  ['Samay Rihana', 370, 54, 1.1, 10, 5.0, { kind: 'weaken', percent: 75, ticks: sec(3) }, 'Roast: the target deals 25% less damage for 3 seconds'],
  ['Tromp', 170, 13, 1.1, MELEE, 4.5],
  ['GobiJi', 450, 54, 1.2, 9, 4.5, { kind: 'aura', radius: steps(8), percent: 115 }, 'Speech: nearby allies deal 15% more damage'],
  ['Army', 100, 16, 0.9, 12, 5.0],
  ['Singhom', 610, 52, 1.2, MELEE, 5.5, { kind: 'knockback', every: 3, distance: steps(4) }, 'Every 3rd slap knocks the target back 4 steps'],
  ['Dhurondar', 120, 16, 1.0, 10, 6.0],
  ['Selmon Boi', 540, 41, 1.1, MELEE, 5.0, { kind: 'enrage', percent: 70 }, 'Attacks about 40% faster below half health'],
  ['Gossip Girl', 110, 17, 1.0, 10, 5.5],
  ['Baddie', 480, 47, 1.0, MELEE, 6.0, { kind: 'stun', every: 3, ticks: sec(1) }, 'Every 3rd handbag hit stuns for 1 second'],
  // Midnight
  ['Baba', 145, 14, 1.0, MELEE, 5.0],
  ['Cult Boss', 350, 45, 1.2, 10, 4.5, { kind: 'heal', radius: steps(8), amount: 24, every: sec(4) }, 'Heals nearby allies every 4 seconds'],
  ['Doll', 95, 17, 0.8, MELEE, 7.0],
  ['Nun', 490, 61, 1.3, 9, 5.0, { kind: 'slow', percent: 60, ticks: sec(2) }, 'Scream: the target walks 40% slower for 2 seconds'],
  ['Juhn Sena', 160, 14, 1.1, MELEE, 5.5],
  ['Rolando SUIII', 400, 48, 1.1, 12, 6.0, { kind: 'power-shot', every: 3, percent: 200 }, 'Every 3rd shot does double damage'],
  ['IT Employee', 145, 14, 1.0, MELEE, 4.0],
  ['IT Manager', 440, 59, 1.3, 10, 4.0, { kind: 'tire', percent: 130, ticks: sec(3) }, 'Meeting invite: the target attacks 30% slower for 3 seconds'],
  ['Bathroom Singer', 125, 15, 0.9, MELEE, 5.5],
  ['Tailor Drift', 430, 44, 1.4, 10, 5.5, { kind: 'splash', radius: steps(2), percent: 50 }, 'Sound wave: half damage to everyone near the target'],
];

export const TROOPS: readonly TroopDef[] = ROWS.map(([name, hp, damage, every, range, speed, ability, text], id) => ({
  id, name, damage,
  hp: Math.round((hp * TROOP_HEALTH_PERCENT) / 100),
  cost: id % 2 === 1 ? COST_BIG : COST_SMALL,
  type: id >> 1,
  big: id % 2 === 1,
  ranged: range > MELEE,
  interval: sec(every),
  range: steps(range),
  speed: Math.round((speed * 1000) / TICKS_PER_SECOND),
  ability: ability ?? { kind: 'none' },
  abilityText: text ?? '',
}));
export const TROOP_COUNT = TROOPS.length;

export const segmentOf = (type: number) => Math.trunc(type / 5);
/** The type this one beats. */
export const beats = (type: number) => segmentOf(type) * 5 + ((type % 5) + 1) % 5;
/** The type this one loses to. */
export const losesTo = (type: number) => segmentOf(type) * 5 + ((type % 5) + 4) % 5;

/** Damage in thousandths: counter, then buff, then ally aura, capped at 1.75x. Pass -1 when the target is a hero. */
export function multiplier(attackerType: number, targetType: number, buff: number, auraPercent = 100): number {
  let m = 1000;
  if (targetType >= 0) {
    if (beats(attackerType) === targetType) m = 1500;
    else if (losesTo(attackerType) === targetType) m = 750;
  }
  if (buff === segmentOf(attackerType)) m = Math.trunc((m * 125) / 100);
  if (auraPercent !== 100) m = Math.trunc((m * auraPercent) / 100);
  return Math.min(m, 1750);
}
