/** The four heroes: how they guard the safe area, their one-time power, and how they duel. */
import { DUEL_TICKS_PER_SECOND, TICKS_PER_SECOND } from './constants.ts';

export type HeroId = 0 | 1 | 2 | 3;

export interface HeroDef {
  readonly id: HeroId;
  readonly name: string;
  readonly ranged: boolean;
  readonly style: string;
  /** Guarding the safe area. Ticks are battle ticks, distances are milli-steps. */
  readonly guard: { damage: number; interval: number; splash: number };
  readonly power: { name: string; text: string };
  /** Duel numbers. Ticks are duel ticks, distances are milli-steps. */
  readonly duel: {
    damage: number;
    /** Ticks from pressing attack to the hit, and from one attack to the next. */
    windup: number;
    interval: number;
    reach: number;
    speed: number;
    special: { name: string; text: string; damage: number; recharge: number; ticks: number };
  };
}

const battle = (s: number) => Math.round(s * TICKS_PER_SECOND);
const duel = (s: number) => Math.round(s * DUEL_TICKS_PER_SECOND);
const speed = (stepsPerSecond: number) => Math.round((stepsPerSecond * 1000) / DUEL_TICKS_PER_SECOND);

export const HEROES: readonly HeroDef[] = [
  {
    id: 0, name: 'Samurai', ranged: false, style: 'Melee, combos and counters',
    guard: { damage: 45, interval: battle(0.5), splash: 1800 },
    power: { name: 'Moon Cleave', text: 'One slash across the whole map: 250 damage to every enemy troop' },
    duel: {
      damage: 175, windup: 10, interval: duel(0.65), reach: 3200, speed: speed(7.4),
      special: { name: 'Dash slash', text: 'Closes 10 steps and cuts for 460', damage: 460, recharge: duel(7), ticks: 26 },
    },
  },
  {
    id: 1, name: 'Assassin', ranged: false, style: 'Melee, fastest of all',
    guard: { damage: 52, interval: battle(0.3), splash: 0 },
    power: { name: 'Shadow Hunt', text: 'Strikes every enemy troop once: 350 damage and a 1.5 second stun' },
    duel: {
      damage: 125, windup: 5, interval: duel(0.35), reach: 3000, speed: speed(8.6),
      special: { name: 'Shadow step', text: 'Teleports behind the rival and strikes for 400', damage: 400, recharge: duel(8), ticks: 26 },
    },
  },
  {
    id: 2, name: 'Gunslinger', ranged: true, style: 'Ranged, six shots then a reload',
    guard: { damage: 31, interval: battle(0.2), splash: 0 },
    power: { name: 'Bullet Storm', text: '320 damage to every enemy troop over 4 seconds' },
    duel: {
      damage: 120, windup: 4, interval: duel(0.32), reach: 7000, speed: speed(4.8),
      special: { name: 'Dodge roll', text: 'Rolls clear, reloads and fires back for 250', damage: 250, recharge: duel(8), ticks: 28 },
    },
  },
  {
    id: 3, name: 'Elementalist', ranged: true, style: 'Ranged, alternates fire and ice',
    guard: { damage: 55, interval: battle(1), splash: 2600 },
    power: { name: 'Absolute Zero', text: 'Freezes every enemy troop for 4 seconds, then shatters them for 250' },
    duel: {
      damage: 240, windup: 12, interval: duel(0.85), reach: 9200, speed: speed(5.2),
      special: { name: 'Ice wall', text: 'Pushes the rival back and hits for 550', damage: 550, recharge: duel(9), ticks: 30 },
    },
  },
];

/** Gunslinger: shots before a reload, and how long it takes. */
export const MAGAZINE = 6;
export const RELOAD_TICKS = duel(1.5);
/** Elementalist: every second shot is ice, for half damage and a slow. */
export const ICE_PERCENT = 50;
export const ICE_SLOW_TICKS = duel(1.2);
