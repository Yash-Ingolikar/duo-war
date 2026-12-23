/**
 * The one list of names, costs and stats. Change a number here and the battle, bot and cards all follow.
 * Units: seconds and steps (the field is 100 steps long). They are converted to whole-number ticks and
 * milli-steps once, below, so the battle never touches a decimal.
 */
import { TICKS_PER_SECOND } from './constants.ts';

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
  readonly expensive: boolean;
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

type Row = [name: string, cost: number, hp: number, damage: number, every: number, range: number, speed: number, ability?: Ability, text?: string];

// Two rows per type, in the order of TYPES: the cheap character, then the expensive one.
const ROWS: Row[] = [
  // Weather
  ['Duck', 10, 70, 11, 1.0, 9, 5.5],
  ['Shark', 50, 400, 37, 1.0, MELEE, 6.0, { kind: 'finisher', percent: 150 }, 'Feeding frenzy: 1.5x damage to enemies below half health'],
  ['Angry Chilli', 10, 90, 11, 0.9, MELEE, 7.0],
  ['Dragon', 60, 330, 36, 1.5, 9, 4.5, { kind: 'splash', radius: steps(2.5), percent: 50 }, 'Fire breath: half damage to everyone near the target'],
  ['Cactus', 15, 175, 13, 1.0, MELEE, 4.5],
  ['Coconut', 40, 220, 35, 1.3, 11, 4.5, { kind: 'jump', radius: steps(4), percents: [60] }, 'Bounces to a second enemy for 60% damage'],
  ['Pebble', 10, 70, 13, 1.1, 8, 5.0],
  ['Boulder', 55, 540, 30, 1.4, MELEE, 4.0, { kind: 'splash', radius: steps(2), percent: 50 }, 'Rolls over groups: half damage around the target'],
  ['Angry Bulb', 10, 85, 12, 0.9, MELEE, 6.5],
  ['Thunder Cloud', 50, 290, 37, 1.4, 10, 5.0, { kind: 'jump', radius: steps(4), percents: [60, 40] }, 'Lightning jumps to 2 more enemies for 60%, then 40%'],
  // City
  ['Tonmoy Bot', 15, 150, 15, 1.0, MELEE, 5.5],
  ['Samay Rihana', 50, 300, 44, 1.1, 10, 5.0, { kind: 'weaken', percent: 75, ticks: sec(3) }, 'Roast: the target deals 25% less damage for 3 seconds'],
  ['Tromp', 20, 245, 17, 1.1, MELEE, 4.5],
  ['GobiJi', 50, 350, 43, 1.2, 9, 4.5, { kind: 'aura', radius: steps(8), percent: 115 }, 'Speech: nearby allies deal 15% more damage'],
  ['Army', 20, 110, 20, 0.9, 12, 5.0],
  ['Singhom', 55, 540, 48, 1.2, MELEE, 5.5, { kind: 'knockback', every: 3, distance: steps(4) }, 'Every 3rd slap knocks the target back 4 steps'],
  ['Dhurondar', 20, 135, 20, 1.0, 10, 6.0],
  ['Selmon Boi', 55, 490, 38, 1.1, MELEE, 5.0, { kind: 'enrage', percent: 70 }, 'Attacks about 40% faster below half health'],
  ['Gossip Girl', 15, 100, 16, 1.0, 10, 5.5],
  ['Baddie', 45, 380, 36, 1.0, MELEE, 6.0, { kind: 'stun', every: 3, ticks: sec(1) }, 'Every 3rd handbag hit stuns for 1 second'],
  // Midnight
  ['Baba', 15, 160, 14, 1.0, MELEE, 5.0],
  ['Cult Boss', 55, 340, 43, 1.2, 10, 4.5, { kind: 'heal', radius: steps(8), amount: 12, every: sec(4) }, 'Heals nearby allies by 12 every 4 seconds'],
  ['Doll', 10, 75, 12, 0.8, MELEE, 7.0],
  ['Nun', 50, 380, 49, 1.3, 9, 5.0, { kind: 'slow', percent: 60, ticks: sec(2) }, 'Scream: the target walks 40% slower for 2 seconds'],
  ['Juhn Sena', 20, 220, 18, 1.1, MELEE, 5.5],
  ['Rolando SUIII', 50, 290, 38, 1.1, 12, 6.0, { kind: 'power-shot', every: 3, percent: 200 }, 'Every 3rd shot does double damage'],
  ['IT Employee', 10, 115, 10, 1.0, MELEE, 4.0],
  ['IT Manager', 45, 310, 43, 1.3, 10, 4.0, { kind: 'tire', percent: 130, ticks: sec(3) }, 'Meeting invite: the target attacks 30% slower for 3 seconds'],
  ['Bathroom Singer', 10, 95, 11, 0.9, MELEE, 5.5],
  ['Tailor Drift', 50, 330, 35, 1.4, 10, 5.5, { kind: 'splash', radius: steps(2), percent: 50 }, 'Sound wave: half damage to everyone near the target'],
];

export const TROOPS: readonly TroopDef[] = ROWS.map(([name, cost, hp, damage, every, range, speed, ability, text], id) => ({
  id, name, cost, hp, damage,
  type: id >> 1,
  expensive: id % 2 === 1,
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
