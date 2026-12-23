/** How each bot level fights the hero duel. Levels differ in reaction time and how often they answer well. */
import { DUEL, HEROES, type Random } from '../rules/index.ts';
import { Keys, other, type MatchState, type PlayerInput, type Side } from '../sim/index.ts';
import type { BotLevel } from './army.ts';

export const SKILL = {
  /** `react`: ticks between decisions. The rest are chances out of 100. `kite`: a ranged hero backs away from one who gets close. */
  easy: { react: 26, kite: 22, block: 8, dodge: 15, attack: 55, special: 25, power: 12 },
  medium: { react: 14, kite: 74, block: 32, dodge: 45, attack: 78, special: 60, power: 25 },
  hard: { react: 8, kite: 95, block: 55, dodge: 80, attack: 94, special: 90, power: 40 },
} as const;

export class DuelBrain {
  private keys = 0;
  private wait = 0;
  private hazardSeen = false;
  private dodging = false;

  constructor(private readonly side: Side, private readonly level: BotLevel, private readonly random: Random) {}

  decide(state: Readonly<MatchState>): PlayerInput {
    const d = state.duel!;
    if (d.tick < DUEL.introTicks) return {};
    const chance = (percent: number) => this.random.int(100) < percent;
    const skill = SKILL[this.level];
    const me = d.fighters[this.side];
    const foe = d.fighters[other(this.side)];
    const my = state.heroes[this.side];
    const spec = HEROES[my.hero].duel;
    const gap = Math.abs(foe.x - me.x);
    const towards = foe.x > me.x ? Keys.right : Keys.left;
    const away = towards === Keys.right ? Keys.left : Keys.right;
    const previous = this.keys;
    const out: PlayerInput = {};

    // The rival's power rolling in: jump it, block it, or get caught.
    const wave = d.shots.find((p) => p.from !== this.side && p.kind === 'power' && Math.sign(me.x - p.x) === Math.sign(p.vx));
    if (!wave) this.hazardSeen = false;
    else if (!this.hazardSeen) { this.hazardSeen = true; this.dodging = chance(skill.dodge); }
    if (wave && this.dodging) {
      const close = Math.abs(wave.x - me.x) < Math.abs(wave.vx) * 13;
      this.keys = close ? (me.y === 0 && !(previous & Keys.jump) ? Keys.jump : previous) : 0;
    } else if (--this.wait <= 0) {
      this.wait = skill.react + this.random.int(4);
      const cornered = Math.abs(me.x) > DUEL.arenaHalf - 2_500 && Math.sign(me.x) !== Math.sign(foe.x - me.x);
      const threatened = (foe.action === 'attack' || foe.action === 'special') && gap <= HEROES[state.heroes[other(this.side)].hero].duel.reach + 1_000;
      const incoming = d.shots.some((p) => p.from !== this.side && Math.abs(p.x - me.x) < 5_000);
      const specialRange = [9_000, 16_000, 12_000, 5_600][my.hero];
      if ((threatened || incoming) && me.guard > 300 && !me.guardBroken && chance(skill.block)) this.keys = Keys.defend;
      else if ((threatened || incoming) && chance(skill.block / 3)) this.keys = Keys.jump | towards;
      else if (me.specialCooldown === 0 && gap < specialRange && !(me.keys & Keys.special) && chance(skill.special)) this.keys = Keys.special;
      else {
        let k = 0;
        if (spec.reach > 5_000) {
          if (gap < spec.reach * 0.6) k = !chance(skill.kite) ? 0 : cornered ? Keys.jump | towards : away;
          else if (gap > spec.reach * 0.92) k = towards;
        } else if (gap > spec.reach * 0.75) k = towards | (chance(7) ? Keys.jump : 0);
        if (gap <= spec.reach && chance(skill.attack)) k |= Keys.attack;
        this.keys = k;
      }
      const opening = !foe.blocking && foe.action !== 'none' && gap < 9_000 && me.action === 'none' && me.stun === 0;
      const calm = d.tick > DUEL.introTicks + DUEL.shieldTicks; // no point spending it on the starting shield
      if (!my.powerUsed && calm && (opening || foe.y > 0) && chance(skill.power)) out.power = true;
    }
    if (this.keys !== previous) out.keys = this.keys;
    return out;
  }
}
