/** Equal-gold fights between single characters, with no heroes: the check behind the approved stats. */
import { FIELD_LIMIT, TROOPS, beats, emptyArmy, segmentOf, type TroopDef } from '../src/rules/index.ts';
import { deploy, stepBattle } from '../src/sim/battle.ts';
import { createMatch, type MatchState } from '../src/sim/index.ts';

export const worth = (s: MatchState, side: 0 | 1) => s.troops[side].reduce((v, u) => v + TROOPS[u.def].cost * (0.3 + (0.7 * u.hp) / TROOPS[u.def].hp), 0);

/** -1 to 1: above 0 means a's army is ahead at the end. */
export function arena(a: TroopDef, b: TroopDef, goldA: number, goldB: number, buff = -1): number {
  const s = createMatch({ seed: 1, heroes: [0, 0] });
  s.phase = 'battle';
  s.buff = buff;
  const army = (t: TroopDef, gold: number) => { const x = emptyArmy(); x[t.id] = Math.min(FIELD_LIMIT, Math.max(1, Math.trunc((gold + t.cost / 2) / t.cost))); return x; };
  // deploy in rounds of 50, the most one launch allows
  for (const [side, t, g] of [[0, a, goldA], [1, b, goldB]] as const) {
    const want = army(t, g);
    s.round = 20;
    if (want[t.id] > 50) { const half = emptyArmy(); half[t.id] = 50; deploy(s, side, half, 20); want[t.id] -= 50; for (const u of s.troops[side]) u.x += side ? -7_500 : 7_500; /* the first fifty stand in front of the rest */ }
    deploy(s, side, want, 20);
  }
  const [va, vb] = [worth(s, 0), worth(s, 1)];
  for (let i = 0; i < 1200 && s.troops[0].length && s.troops[1].length; i++) {
    s.tick++;
    s.heroes[0].guardCooldown = s.heroes[1].guardCooldown = 99;
    stepBattle(s, []);
  }
  return worth(s, 0) / va - worth(s, 1) / vb;
}

const GOLD = [200, 500, 1000];

export function report() {
  const score = TROOPS.map(() => 0);
  const count = TROOPS.map(() => 0);
  const lost: string[] = [];
  let poorWins = 0, fights = 0, margin = 0;
  for (const a of TROOPS) for (const b of TROOPS) for (const g of GOLD) {
    if (beats(a.type) === b.type) {
      const r = arena(a, b, g, g);
      fights++; margin += r;
      if (r <= 0) lost.push(`${a.name} v ${b.name} @${g} ${r.toFixed(2)}`);
      if (arena(a, b, g * 0.7, g) > 0) poorWins++;
    } else if (a.id < b.id && beats(b.type) !== a.type) {
      const r = arena(a, b, g, g);
      const edge = a.expensive === b.expensive ? 0 : a.expensive ? -0.15 : 0.15; // cheap troops use up more places in the army, so they should win a little at equal gold
      score[a.id] += r - edge; score[b.id] -= r - edge; count[a.id]++; count[b.id]++;
    }
  }
  const avg = score.map((s, i) => s / count[i]);
  return { fights, lost, margin: margin / fights, poorWins, avg, segments: [0, 1, 2].map((s) => avg.filter((_, i) => segmentOf(TROOPS[i].type) === s).reduce((x, y) => x + y, 0) / 10) };
}
