/** Nudges health and damage until every character is worth its price, then prints the rows' numbers. Runs on all cores. */
import { availableParallelism } from 'node:os';
import { fork } from 'node:child_process';
import { TROOPS, TROOP_HEALTH_PERCENT, beats } from '../src/rules/index.ts';
import { COINS, arena } from './arena.ts';

type Stats = [hp: number, damage: number][];
const use = (stats: Stats) => stats.forEach(([hp, damage], i) => Object.assign(TROOPS[i], { hp: Math.round((hp * TROOP_HEALTH_PERCENT) / 100), damage }));
const pairs = TROOPS.flatMap((a) => TROOPS.filter((b) => a.id < b.id && beats(a.type) !== b.type && beats(b.type) !== a.type).flatMap((b) => COINS.map((c) => [a.id, b.id, c])));

if (process.send) {
  process.on('message', ({ stats, part, of }: { stats: Stats; part: number; of: number }) => {
    use(stats);
    process.send!(pairs.map(([a, b, c], i) => (i % of === part ? [i, arena(TROOPS[a], TROOPS[b], c, c)] : null)).filter(Boolean));
  });
} else {
  const cores = availableParallelism();
  const team = Array.from({ length: cores }, () => fork(import.meta.filename));
  const measure = async (stats: Stats) => {
    const parts = await Promise.all(team.map((p, part) => new Promise<[number, number][]>((ok) => { p.once('message', (m) => ok(m as [number, number][])); p.send({ stats, part, of: cores }); })));
    const sum = TROOPS.map(() => 0); const n = TROOPS.map(() => 0);
    for (const [i, r] of parts.flat()) { const [a, b] = pairs[i]; sum[a] += r; sum[b] -= r; n[a]++; n[b]++; }
    return sum.map((s, i) => s / n[i]);
  };
  const raw = TROOPS.map((t) => [(t.hp * 100) / TROOP_HEALTH_PERCENT, t.damage] as [number, number]);
  const round = (): Stats => raw.map(([hp, d], i) => [Math.round(hp / (TROOPS[i].big ? 10 : 5)) * (TROOPS[i].big ? 10 : 5), Math.max(1, Math.round(d))]);
  let best = round(); let worst = 9; let scores: number[] = [];
  for (let it = 0; it < Number(process.argv[2] ?? 10); it++) {
    const stats = round();
    const s = await measure(stats);
    const w = Math.max(...s.map(Math.abs));
    if (w < worst) { worst = w; best = stats; scores = s; }
    const k = it < 4 ? 0.3 : 0.15;
    raw.forEach((r, i) => { r[0] *= Math.exp(-k * s[i]); r[1] *= Math.exp(-k * 0.5 * s[i]); });
  }
  console.log(`worst ${worst.toFixed(2)}`); console.log(JSON.stringify(best));
  console.log(TROOPS.map((t, i) => `${t.name} ${scores[i].toFixed(2)}`).join(', '));
  team.forEach((p) => p.kill());
}
