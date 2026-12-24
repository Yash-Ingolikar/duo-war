/** The hero duel: 60 ticks a second, both fighters move first and all blows land together afterwards. */
import {
  DUEL, HEROES, ICE_PERCENT, ICE_SLOW_TICKS, MAGAZINE, RELOAD_TICKS,
} from '../rules/index.ts';
import type { BattleEvent } from './events.ts';
import { Keys } from './input.ts';
import { clamp, mulDiv, percent } from './math.ts';
import { SIDES, other, type DuelShot, type DuelState, type Fighter, type HeroState, type MatchState, type Side } from './state.ts';

/** Height a shot leaves the hand. Jumping over it is a dodge. */
export const SHOT_HEIGHT = 2_000;
const SHOT_SPEED = { bullet: 620, fire: 420, ice: 420, roll: 700, power: 520 } as const;
/** The power wave rolls along the ground: jump over it or block it. */
const POWER_HEIGHT = 1_800;

interface Blow { target: Side; damage: number; heavy: boolean; push: number; lift: number; stun: number; slow: number }

export function createDuel(heroes: readonly [HeroState, HeroState]): DuelState {
  const fighter = (s: Side): Fighter => {
    const mine = heroes[s].hp;
    const theirs = heroes[other(s)].hp;
    const behind = mine < theirs ? 1000 - mulDiv(mine, 1000, theirs) : 0;
    return {
      x: s === 0 ? -DUEL.startX : DUEL.startX, y: 0, vx: 0, vy: 0, facing: s === 0 ? 1 : -1,
      keys: 0, lastKeys: 0, action: 'none', actionTick: 0, actionHit: false,
      attackCooldown: 0, specialCooldown: DUEL.specialFirstTicks, attacks: 0, ammo: MAGAZINE,
      guard: DUEL.guardMax, guardBroken: false, blocking: false, shield: DUEL.shield, stun: 0, slow: 0,
      comeback: Math.min(DUEL.maxComeback, behind),
    };
  };
  return { tick: 0, fighters: [fighter(0), fighter(1)], shots: [] };
}

export const isRolling = (f: Fighter, hero: number) => hero === 2 && f.action === 'special' && f.actionTick <= 22;

/** Starts the one-time power, if the fighter is free to. */
export function duelPower(state: MatchState, side: Side, events: BattleEvent[]): void {
  const d = state.duel!;
  const f = d.fighters[side];
  if (state.heroes[side].powerUsed || d.tick < DUEL.introTicks || f.stun > 0 || f.action === 'special' || f.action === 'power') return;
  state.heroes[side].powerUsed = true;
  f.action = 'power'; f.actionTick = 0; f.actionHit = false; f.blocking = false;
  events.push({ type: 'power', side });
}

export function stepDuel(state: MatchState, events: BattleEvent[]): void {
  const d = state.duel!;
  d.tick++;
  if (d.tick < DUEL.introTicks) return;
  const fightTick = d.tick - DUEL.introTicks;
  if (fightTick === 0) events.push({ type: 'duel-fight' });
  if (fightTick === DUEL.shieldTicks) for (const f of d.fighters) f.shield = 0;
  if (fightTick === DUEL.overtimeTicks) events.push({ type: 'duel-overtime' });
  if (fightTick === DUEL.drainTicks) events.push({ type: 'duel-drain' });
  const overtime = fightTick >= DUEL.overtimeTicks;

  const blows: Blow[] = [];
  const before = d.fighters.map((f) => ({ x: f.x, y: f.y })); // both look at where the rival was, so order never matters
  for (const s of SIDES) stepFighter(state, s, before[other(s)], blows, events, overtime);
  keepApart(d);
  stepShots(state, blows);
  const damage: [number, number] = [0, 0];
  for (const b of blows) land(state, b, damage, events, overtime);
  if (fightTick >= DUEL.drainTicks) for (const s of SIDES) damage[s] += DUEL.drainPerTick;
  for (const s of SIDES) state.heroes[s].hp = Math.max(0, state.heroes[s].hp - damage[s]);
}

function stepFighter(state: MatchState, side: Side, rival: { x: number; y: number }, blows: Blow[], events: BattleEvent[], overtime: boolean): void {
  const f = state.duel!.fighters[side];
  const hero = state.heroes[side].hero;
  const spec = HEROES[hero].duel;
  const foe = other(side);
  const pressed = f.keys & ~f.lastKeys;
  f.lastKeys = f.keys;
  if (f.attackCooldown > 0 && --f.attackCooldown === 0 && f.ammo === 0) f.ammo = MAGAZINE;
  if (f.specialCooldown > 0) f.specialCooldown--;
  if (f.slow > 0) f.slow--;
  f.blocking = false;

  const near = (reach: number) => Math.abs(rival.x - f.x) <= reach && Math.abs(rival.y - f.y) < DUEL.hitHeight;
  /** Which way the rival is. Standing on the same spot, keep facing the same way. */
  const towards = (): 1 | -1 => (rival.x > f.x ? 1 : rival.x < f.x ? -1 : f.facing);
  const ahead = () => (rival.x - f.x) * f.facing > -DUEL.bodyWidth;
  const blow = (damage: number, over: Partial<Blow> = {}) =>
    blows.push({ target: foe, damage: mulDiv(damage, 1000 + f.comeback, 1000), heavy: false, push: 60, lift: 0, stun: 0, slow: 0, ...over });
  const shoot = (kind: DuelShot['kind'], damage: number) => {
    state.duel!.shots.push({
      from: side, kind, x: f.x + f.facing * 900, y: f.y + (kind === 'power' ? 0 : SHOT_HEIGHT), vx: f.facing * SHOT_SPEED[kind],
      damage: mulDiv(damage, 1000 + f.comeback, 1000),
      ticks: kind === 'power' ? 90 : Math.trunc((kind === 'roll' ? 16_000 : spec.reach) / SHOT_SPEED[kind]),
    });
    events.push({ type: 'duel-shot', side, kind });
  };

  const grounded = f.y === 0;
  const direction = (f.keys & Keys.right ? 1 : 0) - (f.keys & Keys.left ? 1 : 0);
  let walk = 0;

  if (f.stun > 0) {
    f.stun--;
    f.action = 'none';
  } else if (f.action === 'power') {
    f.actionTick++;
    f.vx = 0;
    if (f.actionTick === DUEL.powerWindup) { shoot('power', DUEL.powerDamage); events.push({ type: 'power-strike', side }); }
    if (f.actionTick >= DUEL.powerTicks) f.action = 'none';
  } else if (f.action === 'special') {
    f.actionTick++;
    const t = f.actionTick;
    const heavy = { heavy: true, push: 180, lift: 120, stun: 16 };
    if (hero === 0) { // dash: 10 steps in 12 ticks, stopping at the rival
      f.vx = 0;
      if (t >= 8 && t < 20 && !f.actionHit) {
        if (near(2_200) && ahead()) { f.actionHit = true; blow(spec.special.damage, heavy); } else f.vx = f.facing * 833;
      }
    } else if (hero === 1) { // vanish, appear behind, strike
      f.vx = 0;
      if (t === 9) {
        const fromX = f.x;
        const behind = rival.x + towards() * 1_600;
        f.x = clamp(behind, -DUEL.arenaHalf, DUEL.arenaHalf);
        f.y = 0; f.vy = 0;
        f.facing = towards();
        events.push({ type: 'duel-teleport', side, fromX });
      }
      if (t === 16 && near(spec.reach)) blow(spec.special.damage, heavy);
      if (t === 15) events.push({ type: 'duel-swing', side });
    } else if (hero === 2) { // roll 9 steps, untouchable, then a snap shot
      if (t === 1) { f.vx = (direction || -f.facing) * 410; f.ammo = MAGAZINE; f.attackCooldown = 0; }
      if (t > 22) f.vx = 0;
      if (t === 23) { f.facing = towards(); shoot('roll', spec.special.damage); }
    } else { // ice wall bursts out in front
      f.vx = 0;
      if (t === 14 && near(6_000)) blow(spec.special.damage, { heavy: true, push: 360, lift: 60, stun: 10, slow: 150 });
    }
    if (t >= spec.special.ticks) f.action = 'none';
  } else {
    if (f.action === 'attack') {
      f.actionTick++;
      if (f.actionTick === spec.windup) {
        if (hero === 2) shoot('bullet', spec.damage);
        else if (hero === 3) shoot(f.attacks % 2 === 1 ? 'fire' : 'ice', f.attacks % 2 === 1 ? spec.damage : percent(spec.damage, ICE_PERCENT));
        else { events.push({ type: 'duel-swing', side }); if (near(spec.reach) && ahead()) blow(spec.damage); }
      }
      if (f.actionTick >= spec.windup + 8) f.action = 'none';
    } else f.facing = towards();

    if (f.keys & Keys.defend && grounded && !f.guardBroken && !overtime && f.action === 'none') {
      f.blocking = true;
      f.guard -= DUEL.guardDrain;
      if (f.guard <= 0) { f.guard = 0; f.guardBroken = true; f.blocking = false; events.push({ type: 'duel-guard-break', side }); }
    } else {
      walk = direction * spec.speed;
      if (f.slow > 0) walk = percent(walk, 70);
      if (f.action === 'attack' && f.actionTick < spec.windup) walk = percent(walk, 60);
      if (pressed & Keys.jump && grounded) { f.vy = DUEL.jumpSpeed; events.push({ type: 'duel-jump', side }); }
      if (pressed & Keys.special && f.specialCooldown === 0) {
        f.action = 'special'; f.actionTick = 0; f.actionHit = false; f.specialCooldown = spec.special.recharge;
        events.push({ type: 'duel-special', side });
      } else if (f.keys & Keys.attack && f.attackCooldown === 0) {
        f.action = 'attack'; f.actionTick = 0; f.attacks++; f.attackCooldown = spec.interval;
        if (hero === 2 && --f.ammo === 0) f.attackCooldown = RELOAD_TICKS;
      }
    }
    f.vx = f.vx === 0 || Math.abs(f.vx) < 20 ? 0 : percent(f.vx, 80); // what is left of a push
  }
  if (!f.blocking && f.guard < DUEL.guardMax) {
    f.guard = Math.min(DUEL.guardMax, f.guard + DUEL.guardRecover);
    if (f.guard >= DUEL.guardReturn) f.guardBroken = false;
  }
  if (f.stun > 0) f.vx = percent(f.vx, 92);
  f.x = clamp(f.x + f.vx + walk, -DUEL.arenaHalf, DUEL.arenaHalf);
  if (f.y > 0 || f.vy > 0) {
    f.y = Math.max(0, f.y + f.vy);
    f.vy = f.y === 0 ? 0 : f.vy - DUEL.gravity;
  }
}

/** Two heroes on the ground can't stand inside each other. */
function keepApart(d: DuelState): void {
  const [a, b] = d.fighters;
  const gap = b.x - a.x;
  if (Math.abs(gap) >= DUEL.bodyWidth || Math.abs(a.y - b.y) >= 2_500) return;
  const push = Math.min(80, Math.ceil((DUEL.bodyWidth - Math.abs(gap)) / 2)) * (gap >= 0 ? 1 : -1);
  a.x = clamp(a.x - push, -DUEL.arenaHalf, DUEL.arenaHalf);
  b.x = clamp(b.x + push, -DUEL.arenaHalf, DUEL.arenaHalf);
}

function stepShots(state: MatchState, blows: Blow[]): void {
  const d = state.duel!;
  d.shots = d.shots.filter((p) => {
    p.x += p.vx;
    p.ticks--;
    const target = other(p.from);
    const o = d.fighters[target];
    const reach = p.kind === 'power' ? 1_400 : 900;
    const high = p.kind === 'power' ? o.y < POWER_HEIGHT : p.y > o.y - 200 && p.y < o.y + DUEL.bodyHeight;
    if (high && Math.abs(p.x - o.x) <= Math.max(reach, Math.trunc(Math.abs(p.vx) / 2) + 1) && !isRolling(o, state.heroes[target].hero)) {
      const heavy = p.kind === 'power';
      blows.push({
        target, damage: p.damage, heavy, push: heavy ? 260 : p.kind === 'roll' ? 140 : 40, lift: heavy ? 170 : 0,
        stun: heavy ? 26 : 0, slow: p.kind === 'ice' ? ICE_SLOW_TICKS : 0,
      });
      return false;
    }
    return p.ticks > 0 && Math.abs(p.x) < DUEL.arenaHalf + 3_000;
  });
}

function land(state: MatchState, b: Blow, total: [number, number], events: BattleEvent[], overtime: boolean): void {
  const f = state.duel!.fighters[b.target];
  if (isRolling(f, state.heroes[b.target].hero)) return;
  const from = state.duel!.fighters[other(b.target)];
  const dir = f.x > from.x ? 1 : f.x < from.x ? -1 : from.facing;
  const blocked = f.blocking;
  let damage = overtime ? b.damage * 2 : b.damage;
  if (blocked) damage = percent(damage, DUEL.blockedPercent);
  const soaked = Math.min(f.shield, damage);
  f.shield -= soaked;
  total[b.target] += damage - soaked;
  f.vx = dir * (blocked ? percent(b.push, 60) : b.push);
  if (!blocked) {
    if (b.slow) f.slow = Math.max(f.slow, b.slow);
    if (b.stun && f.action !== 'power') { f.stun = Math.max(f.stun, b.stun); f.action = 'none'; if (b.lift) f.vy = b.lift; }
  }
  events.push({ type: 'duel-hit', side: b.target, damage: damage - soaked, heavy: b.heavy, blocked, shielded: soaked === damage, x: f.x, y: f.y });
}
