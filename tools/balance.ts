/** npm run balance -- <what> <matches>. What: levels, heroes, duels, comeback, arena. Splits across processor cores. */
import { availableParallelism } from 'node:os';
import { fork } from 'node:child_process';
import { HEROES, HERO_HP, TROOPS, type HeroId } from '../src/rules/index.ts';
import type { BotLevel } from '../src/bot/index.ts';
import { report } from './arena.ts';
import { botMatch } from './play.ts';

interface Job { key: string; levels: [BotLevel, BotLevel]; heroes: [HeroId, HeroId]; seed: number; duelOnly?: boolean; hp?: number }
interface Result { key: string; winner: number; duel: boolean; ticks: number; rounds: number; peak: number; fights: number[] }

const run = (j: Job): Result => {
  const s = botMatch(j.levels, j.heroes, j.seed, j.duelOnly, j.hp ? (m) => { m.heroes[0].hp = Math.trunc((HERO_HP * j.hp!) / 100); } : undefined);
  return { key: j.key, winner: s.winner, duel: s.duel !== null, ticks: s.duel ? s.duel.tick : s.tick, rounds: s.round, peak: s.peak, fights: s.fights };
};

function jobs(what: string, n: number): Job[] {
  const out: Job[] = [];
  const ids: HeroId[] = [0, 1, 2, 3];
  const each = (f: (i: number) => void) => { for (let i = 1; i <= n; i++) f(i); };
  if (what === 'levels') for (const [a, b] of [['medium', 'easy'], ['hard', 'medium'], ['medium', 'medium']] as [BotLevel, BotLevel][]) {
    each((i) => out.push({ key: `${a} v ${b}`, levels: [a, b], heroes: [(i % 4) as HeroId, ((i >> 2) % 4) as HeroId], seed: i }));
  }
  const duels = what === 'duels';
  if (duels || what === 'heroes') for (const a of ids) for (const b of ids) if (a < b) each((i) => out.push({ key: `${HEROES[a].name} v ${HEROES[b].name}`, levels: ['medium', 'medium'], heroes: [a, b], seed: i, duelOnly: duels }));
  if (what === 'duel-levels') for (const [a, b] of [['medium', 'easy'], ['hard', 'medium']] as [BotLevel, BotLevel][]) each((i) => out.push({ key: `duel ${a} v ${b}`, levels: [a, b], heroes: [(i % 4) as HeroId, ((i >> 2) % 4) as HeroId], seed: i, duelOnly: true }));
  if (what === 'comeback') for (const hp of [100, 80, 60, 40]) each((i) => out.push({ key: `left starts at ${hp}% health`, levels: ['medium', 'medium'], heroes: [(i % 4) as HeroId, (i % 4) as HeroId], seed: i, duelOnly: true, hp }));
  return out;
}

const [what = 'levels', count = '40', part] = process.argv.slice(2);
if (what === 'arena') {
  const r = report();
  console.log(`Counter won ${r.fights - r.lost.length} of ${r.fights} at equal coins, ${r.poorWins} with 30% fewer coins.`, r.lost.join('; '));
  console.log(TROOPS.map((t, i) => `${t.name} ${r.avg[i].toFixed(2)}`).join(', '), '| groups', r.segments.map((x) => x.toFixed(2)).join(' '));
} else if (part !== undefined) {
  const [i, of] = part.split('/').map(Number);
  process.send!(jobs(what, +count).filter((_, k) => k % of === i).map(run), () => process.exit(0));
} else {
  const cores = availableParallelism();
  const parts = await Promise.all(Array.from({ length: cores }, (_, i) => new Promise<Result[]>((ok, no) => {
    const p = fork('tools/balance.ts', [what, count, `${i}/${cores}`]);
    let got: Result[] | null = null;
    p.on('message', (m) => { got = m as Result[]; });
    p.on('exit', (code) => (got ? ok(got) : no(new Error(`worker stopped with ${code}`))));
  })));
  const all = parts.flat();
  for (const key of new Set(jobs(what, +count).map((j) => j.key))) {
    const g = all.filter((r) => r.key === key);
    const avg = (l: number[]) => (l.length ? (l.reduce((x, y) => x + y) / l.length).toFixed(1) : '-');
    const pc = (n: number) => `${Math.round((100 * n) / g.length)}%`;
    const wins = (w: number) => g.filter((r) => r.winner === w).length;
    const duelTimes = g.filter((r) => r.duel).map((r) => (r.ticks - 180) / 60).sort((a, b) => a - b);
    const mid = (q: number) => (duelTimes.length ? duelTimes[Math.trunc((duelTimes.length - 1) * q)].toFixed(0) : '-');
    console.log(`${key}: left ${pc(wins(0))}, right ${pc(wins(1))}, tie ${pc(wins(2))} | reached duel ${pc(duelTimes.length)}, duel seconds ${mid(0.1)}/${mid(0.5)}/${mid(0.9)} | fight seconds ${avg(g.flatMap((r) => r.fights))} | most troops ${Math.max(...g.map((r) => r.peak))}`);
  }
}
