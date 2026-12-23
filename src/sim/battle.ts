/**
 * One tick of the troop battle.
 *
 * Fairness rule: both sides decide from the same picture, all damage is collected, and everything is
 * applied together at the end. Neither side ever goes first, so identical armies tie exactly.
 */
import {
  FIELD_HALF_DEPTH, FIELD_HALF_LENGTH, FIELD_LIMIT, HEROES, HERO_BODY, HERO_X, SAFE_AREA, TROOPS, TROOP_COUNT,
  goldFor, legalArmy, multiplier, troopLimitFor, type Army, type TroopDef,
} from '../rules/index.ts';
import type { BattleEvent, HitKind } from './events.ts';
import { clamp, distSq, isqrt, mulDiv, percent } from './math.ts';
import { SIDES, TARGET_HERO, TARGET_NONE, other, type MatchState, type Side, type Troop } from './state.ts';

export const FORMATION = { perColumn: 10, rowGap: 2_200, columnGap: 1_500, frontFromEdge: 14_000 } as const;
const SPACING = 1_100;
const RETARGET_TICKS = 5;
/** How far a shot flies per tick. */
const SHOT_SPEED = 2_200;
const BY_HERO = -1;
const BY_POWER = -2;

/** +1 for the left side, which walks right; -1 for the right side. */
export const forward = (side: Side) => (side === 0 ? 1 : -1);
export const heroX = (side: Side) => -forward(side) * HERO_X;

export const slotsFor = (state: MatchState, side: Side, round: number) =>
  Math.max(0, Math.min(troopLimitFor(round), FIELD_LIMIT - state.troops[side].length));

/** Puts an army on the field: melee in front, ranged behind, characters mixed evenly along the line. */
export function deploy(state: MatchState, side: Side, wanted: Army | undefined, round: number): void {
  const army = legalArmy(wanted, goldFor(round), slotsFor(state, side, round));
  const lines: [number[], number[]] = [[], []];
  const left = army.slice();
  for (let any = true; any; ) {
    any = false;
    for (let id = 0; id < TROOP_COUNT; id++) {
      if (left[id] <= 0) continue;
      left[id]--;
      any = true;
      lines[TROOPS[id].ranged ? 1 : 0].push(id);
    }
  }
  const { perColumn, rowGap, columnGap, frontFromEdge } = FORMATION;
  const meleeColumns = Math.ceil(lines[0].length / perColumn);
  lines.forEach((line, ranged) => {
    line.forEach((def, i) => {
      const column = Math.trunc(i / perColumn) + (ranged ? meleeColumns : 0);
      const inColumn = Math.min(perColumn, line.length - Math.trunc(i / perColumn) * perColumn);
      const fromEdge = frontFromEdge - column * columnGap;
      state.troops[side].push({
        id: state.nextId[side]++, def,
        x: -forward(side) * (FIELD_HALF_LENGTH - fromEdge),
        y: ((2 * (i % perColumn) - (inColumn - 1)) * rowGap) / 2,
        hp: TROOPS[def].hp,
        cooldown: 0, attacks: 0, target: TARGET_NONE, slowUntil: 0, stunUntil: 0, weakUntil: 0, tiredUntil: 0,
      });
    });
  });
  state.lastArmy[side] = army;
}

/** What one troop will suffer at the end of the tick. */
interface Toll { damage: number; heal: number; kind: HitKind; by: number; knock: number; stun: number; slow: number; weak: number; tired: number }

class Tick {
  readonly index: [Map<number, Troop>, Map<number, Troop>] = [new Map(), new Map()];
  readonly tolls: [Map<number, Toll>, Map<number, Toll>] = [new Map(), new Map()];
  readonly heroDamage: [number, number] = [0, 0];
  constructor(readonly state: MatchState, readonly events: BattleEvent[]) {
    for (const s of SIDES) for (const u of state.troops[s]) this.index[s].set(u.id, u);
  }

  toll(side: Side, u: Troop): Toll {
    let t = this.tolls[side].get(u.id);
    if (!t) this.tolls[side].set(u.id, (t = { damage: 0, heal: 0, kind: 'normal', by: BY_HERO, knock: 0, stun: 0, slow: 0, weak: 0, tired: 0 }));
    return t;
  }

  /** Damage to one troop from a hero or power: no counters, no buffs. */
  strike(side: Side, u: Troop, damage: number, by: number): Toll {
    const t = this.toll(side, u);
    if (t.damage === 0) t.by = by;
    t.damage += damage;
    return t;
  }

  /** Damage to one troop from an enemy troop. */
  wound(side: Side, u: Troop, by: TroopDef, base: number, aura: number, share = 100): void {
    const m = multiplier(by.type, TROOPS[u.def].type, this.state.buff, aura);
    let damage = percent(mulDiv(base, m, 1000), share);
    if (by.ability.kind === 'finisher' && u.hp * 2 < TROOPS[u.def].hp) damage = percent(damage, by.ability.percent);
    const t = this.strike(side, u, damage, by.id);
    const plain = multiplier(by.type, TROOPS[u.def].type, -1);
    if (plain > 1000) { t.kind = 'strong'; t.by = by.id; } else if (plain < 1000 && t.kind === 'normal') t.kind = 'weak';
  }

  /** An attack arrives: main target, then whatever the special adds. `side` is the side being hit. */
  land(side: Side, target: Troop, by: TroopDef, base: number, aura: number, attacks: number): void {
    const a = by.ability;
    const now = this.state.tick;
    this.wound(side, target, by, base, aura);
    if (a.kind === 'splash') this.splash(side, target.x, target.y, target.id, by, base, aura);
    else if (a.kind === 'jump') {
      const struck = [target.id];
      let from = target;
      for (const share of a.percents) {
        let next: Troop | null = null;
        let best = a.radius * a.radius + 1;
        for (const v of this.state.troops[side]) {
          const d = distSq(v.x, v.y, from.x, from.y);
          if (d < best && !struck.includes(v.id)) { best = d; next = v; }
        }
        if (!next) break;
        this.events.push({ type: 'jump', def: by.id, fromX: from.x, fromY: from.y, x: next.x, y: next.y });
        this.wound(side, next, by, base, aura, share);
        struck.push(next.id);
        from = next;
      }
    } else if (a.kind === 'weaken' || a.kind === 'slow' || a.kind === 'tire') {
      const t = this.toll(side, target);
      if (a.kind === 'weaken') t.weak = now + a.ticks; else if (a.kind === 'slow') t.slow = now + a.ticks; else t.tired = now + a.ticks;
      this.effect(a.kind, side, target);
    } else if (a.kind === 'stun' && attacks % a.every === 0) {
      this.toll(side, target).stun = now + a.ticks;
      this.effect('stun', side, target);
    } else if (a.kind === 'knockback' && attacks % a.every === 0) {
      this.toll(side, target).knock = a.distance;
      this.effect('knockback', side, target);
    }
  }

  splash(side: Side, x: number, y: number, except: number, by: TroopDef, base: number, aura: number): void {
    const a = by.ability;
    if (a.kind !== 'splash') return;
    this.events.push({ type: 'splash', def: by.id, x, y, radius: a.radius });
    for (const v of this.state.troops[side]) {
      if (v.id !== except && distSq(v.x, v.y, x, y) <= a.radius * a.radius) this.wound(side, v, by, base, aura, a.percent);
    }
  }

  effect(effect: Extract<BattleEvent, { type: 'effect' }>['effect'], side: Side, u: Troop): void {
    this.events.push({ type: 'effect', effect, side, troop: u.id, x: u.x, y: u.y });
  }
}

export function stepBattle(state: MatchState, events: BattleEvent[]): void {
  const tick = new Tick(state, events);
  const moves: [number[], number[]] = [[], []]; // x, y pairs, one per troop
  for (const side of SIDES) actTroops(tick, side, moves[side]);
  flyShots(tick);
  for (const side of SIDES) guard(tick, side);
  runPowers(tick);
  for (const side of SIDES) spread(side, state.troops[side], moves[side]);
  for (const side of SIDES) settle(tick, side);
}

function actTroops(tick: Tick, side: Side, moves: number[]): void {
  const { state, events } = tick;
  const now = state.tick;
  const foeSide = other(side);
  const mine = state.troops[side];
  const foes = state.troops[foeSide];
  const castleX = heroX(foeSide);
  const speakers = mine.filter((u) => TROOPS[u.def].ability.kind === 'aura');

  for (const u of mine) {
    const def = TROOPS[u.def];
    const a = def.ability;
    let { x, y } = u;
    if (a.kind === 'heal' && now % a.every === 0) {
      for (const v of mine) {
        if (v.id !== u.id && v.hp < TROOPS[v.def].hp && distSq(v.x, v.y, x, y) < a.radius * a.radius) {
          tick.toll(side, v).heal += a.amount;
          tick.effect('heal', side, v);
        }
      }
    }
    if (u.cooldown > 0) u.cooldown--;
    if (u.stunUntil <= now) {
      let foe = u.target > 0 ? tick.index[foeSide].get(u.target) : undefined;
      if ((!foe && u.target !== TARGET_HERO) || now % RETARGET_TICKS === 0) {
        foe = undefined;
        let best = distSq(castleX, 0, x, y); // a troop at the same distance as the hero loses to the hero
        for (const v of foes) {
          const d = distSq(v.x, v.y, x, y);
          if (d < best) { best = d; foe = v; }
        }
        u.target = foe ? foe.id : TARGET_HERO;
      }
      const dx = (foe ? foe.x : castleX) - x;
      const dy = (foe ? foe.y : 0) - y;
      const dist = isqrt(dx * dx + dy * dy);
      if (dist <= def.range + (foe ? 0 : HERO_BODY)) {
        if (u.cooldown === 0) {
          u.cooldown = u.tiredUntil > now ? percent(def.interval, 130) : def.interval;
          if (a.kind === 'enrage' && u.hp * 2 < def.hp) u.cooldown = percent(u.cooldown, a.percent);
          u.attacks++;
          let base = def.damage;
          if (u.weakUntil > now) base = percent(base, 75);
          if (a.kind === 'power-shot' && u.attacks % a.every === 0) base = percent(base, a.percent);
          let aura = 100;
          for (const v of speakers) {
            const s = TROOPS[v.def].ability;
            if (s.kind === 'aura' && v.id !== u.id && distSq(v.x, v.y, x, y) < s.radius * s.radius) { aura = s.percent; break; }
          }
          events.push({ type: 'attack', side, troop: u.id, def: u.def, x, y });
          if (def.ranged) {
            state.shots.push({
              from: side, def: u.def, target: u.target, startX: x, startY: y, x: x + dx, y: y + dy,
              firedAt: now, landsAt: now + 1 + Math.trunc(dist / SHOT_SPEED), damage: base, auraPercent: aura,
            });
          } else if (foe) tick.land(foeSide, foe, def, base, aura, u.attacks);
          else tick.heroDamage[foeSide] += mulDiv(base, multiplier(def.type, -1, state.buff, aura), 1000);
        }
      } else if (dist > 0) {
        const speed = u.slowUntil > now ? percent(def.speed, 60) : def.speed;
        x += mulDiv(dx, speed, dist);
        y += mulDiv(dy, speed, dist);
      }
    }
    moves.push(x, y);
  }
}

function flyShots(tick: Tick): void {
  const { state } = tick;
  state.shots = state.shots.filter((shot) => {
    const side = other(shot.from);
    const target = shot.target > 0 ? tick.index[side].get(shot.target) : undefined;
    if (target) { shot.x = target.x; shot.y = target.y; }
    if (state.tick < shot.landsAt) return true;
    const def = TROOPS[shot.def];
    if (shot.target === TARGET_HERO) {
      tick.heroDamage[side] += mulDiv(shot.damage, multiplier(def.type, -1, state.buff, shot.auraPercent), 1000);
    } else if (target) tick.land(side, target, def, shot.damage, shot.auraPercent, 0);
    else tick.splash(side, shot.x, shot.y, TARGET_NONE, def, shot.damage, shot.auraPercent);
    return false;
  });
}

/** The hero attacks the nearest enemy troop inside the safe area. */
function guard(tick: Tick, side: Side): void {
  const hero = tick.state.heroes[side];
  if (hero.guardCooldown > 0) hero.guardCooldown--;
  if (hero.guardCooldown > 0) return;
  const foeSide = other(side);
  const foes = tick.state.troops[foeSide];
  let target: Troop | null = null;
  let best = SAFE_AREA * SAFE_AREA + 1;
  for (const v of foes) {
    const d = distSq(v.x, v.y, heroX(side), 0);
    if (d < best) { best = d; target = v; }
  }
  if (!target) return;
  const g = HEROES[hero.hero].guard;
  hero.guardCooldown = g.interval;
  tick.events.push({ type: 'hero-attack', side, x: target.x, y: target.y });
  for (const v of foes) {
    if (v === target || (g.splash > 0 && distSq(v.x, v.y, target.x, target.y) <= g.splash * g.splash)) tick.strike(foeSide, v, g.damage, BY_HERO);
  }
}

/** What each hero's power does on a given tick after it was used. Returns false when it is finished. */
function runPowers(tick: Tick): void {
  const { state, events } = tick;
  state.powers = state.powers.filter(({ side, hero, startedAt }) => {
    const age = state.tick - startedAt;
    const foeSide = other(side);
    const all = (damage: number, stun = 0) => {
      events.push({ type: 'power-strike', side });
      for (const v of state.troops[foeSide]) {
        const t = tick.strike(foeSide, v, damage, BY_POWER);
        if (damage > 0) t.by = BY_POWER;
        if (stun) { t.stun = state.tick + stun; tick.effect('stun', foeSide, v); }
      }
    };
    if (hero === 0) { if (age === 10) all(250); return age < 10; }
    if (hero === 1) { if (age === 10) all(350, 30); return age < 10; }
    if (hero === 2) { if (age >= 5 && age % 5 === 0) all(20); return age < 80; }
    if (age === 5) all(0, 80);
    if (age === 85) all(250);
    return age < 85;
  });
}

/** Moves a side's troops, keeping bodies from standing inside each other. */
function spread(side: Side, troops: Troop[], moves: number[]): void {
  const ahead = forward(side); // when two are level the later one steps forward, which mirrors for the other side
  const n = troops.length;
  const push = new Array<number>(n * 2).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = moves[2 * j] - moves[2 * i];
      if (dx >= SPACING || dx <= -SPACING) continue;
      const dy = moves[2 * j + 1] - moves[2 * i + 1];
      if (dy >= SPACING || dy <= -SPACING) continue;
      const py = dy >= 0 ? 60 : -60;
      const px = (Math.sign(dx) || ahead) * 40;
      push[2 * j] += px; push[2 * j + 1] += py;
      push[2 * i] -= px; push[2 * i + 1] -= py;
    }
  }
  const limX = FIELD_HALF_LENGTH - 1_000;
  troops.forEach((u, i) => {
    u.x = clamp(moves[2 * i] + clamp(push[2 * i], -150, 150), -limX, limX);
    u.y = clamp(moves[2 * i + 1] + clamp(push[2 * i + 1], -150, 150), -FIELD_HALF_DEPTH, FIELD_HALF_DEPTH);
  });
}

function settle(tick: Tick, side: Side): void {
  const { state, events } = tick;
  const limX = FIELD_HALF_LENGTH - 1_000;
  let fallen = false;
  for (const [id, t] of tick.tolls[side]) {
    const u = tick.index[side].get(id)!;
    u.hp = Math.min(u.hp - t.damage + t.heal, TROOPS[u.def].hp);
    u.stunUntil = Math.max(u.stunUntil, t.stun);
    u.slowUntil = Math.max(u.slowUntil, t.slow);
    u.weakUntil = Math.max(u.weakUntil, t.weak);
    u.tiredUntil = Math.max(u.tiredUntil, t.tired);
    if (t.knock) u.x = clamp(u.x - forward(side) * t.knock, -limX, limX);
    if (u.hp <= 0) {
      fallen = true;
      state.knockouts[other(side)]++;
      events.push({ type: 'fall', side, troop: id, def: u.def, x: u.x, y: u.y, kind: t.kind, by: t.by });
    } else if (t.damage > 0) events.push({ type: 'hit', side, troop: id, x: u.x, y: u.y, damage: t.damage, kind: t.kind, by: t.by });
  }
  if (fallen) state.troops[side] = state.troops[side].filter((u) => u.hp > 0);
  if (tick.heroDamage[side] > 0) {
    state.heroes[side].hp = Math.max(0, state.heroes[side].hp - tick.heroDamage[side]);
    events.push({ type: 'hero-hit', side, damage: tick.heroDamage[side] });
  }
}
