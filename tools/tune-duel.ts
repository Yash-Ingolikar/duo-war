/** Searches near the design's duel numbers for a set where every pairing is close, then prints the numbers to copy into rules/heroes.ts. */
import { HEROES, createRandom, type HeroId } from '../src/rules/index.ts';
import type { BotLevel } from '../src/bot/index.ts';
import { botMatch } from './play.ts';

const ids: HeroId[] = [0, 1, 2, 3];
type Knob = 'damage' | 'special' | 'speed' | 'reach';
const knobs: Knob[] = ['damage', 'special', 'speed', 'reach'];
/** How far each number may drift from the design, either way. */
const limit: Record<Knob, number> = { damage: 0.2, special: 0.25, speed: 0.15, reach: 0.12 };
const start = HEROES.map((h) => ({ damage: h.duel.damage, special: h.duel.special.damage, speed: h.duel.speed, reach: h.duel.reach }));
type Scale = Record<Knob, number>[];
const apply = (scale: Scale) => ids.forEach((i) => {
  const d = HEROES[i].duel as Record<'damage' | 'speed' | 'reach', number> & { special: { damage: number } };
  d.damage = Math.round((start[i].damage * scale[i].damage) / 5) * 5;
  d.special.damage = Math.round((start[i].special * scale[i].special) / 10) * 10;
  d.speed = Math.round(start[i].speed * scale[i].speed);
  d.reach = Math.round((start[i].reach * scale[i].reach) / 100) * 100;
});
const measure = (n: number, level: BotLevel, base: number) => {
  const win = ids.map(() => [0, 0, 0, 0]);
  for (const a of ids) for (const b of ids) if (a < b) for (let i = 1; i <= n; i++) {
    const flip = i % 2 === 0;
    const w = botMatch([level, level], flip ? [b, a] : [a, b], base + i, true).winner;
    const share = w === 2 ? 0.5 : (w === 0) !== flip ? 1 : 0;
    win[a][b] += share / n; win[b][a] += (1 - share) / n;
  }
  return win;
};
const [seed = 1, tries = 90] = process.argv.slice(2).map(Number);
const random = createRandom(seed);
const jitter = () => (random.int(2001) - 1000) / 1000;
const score = (scale: Scale, n: number, base: number) => {
  apply(scale);
  const [m, h] = [measure(n, 'medium', base), measure(n, 'hard', base)];
  let s = 0;
  for (const a of ids) for (const b of ids) if (a < b) s += (m[a][b] - 0.5) ** 2 + (h[a][b] - 0.5) ** 2 + 2 * ((m[a][b] + h[a][b]) / 2 - 0.5) ** 2;
  return s;
};
let best: Scale = ids.map(() => ({ damage: 1, special: 1, speed: 1, reach: 1 }));
let bestScore = score(best, 40, 0);
for (let t = 0; t < tries; t++) {
  const next = best.map((s) => ({ ...s }));
  for (let k = 0; k < 2; k++) {
    const i = random.int(4);
    const knob = knobs[random.int(4)];
    next[i][knob] = Math.min(1 + limit[knob], Math.max(1 - limit[knob], next[i][knob] * Math.exp(limit[knob] * 0.6 * jitter())));
  }
  const s = score(next, 40, (t % 5) * 1000);
  if (s < bestScore) { best = next; bestScore = s; }
}
apply(best);
const table = (level: BotLevel) => measure(150, level, 99_000).map((r) => r.map((x) => Math.round(x * 100)).join(' ')).join(' | ');
console.log([`score ${bestScore.toFixed(3)}`, ...HEROES.map((h) => `${h.name}: attack ${h.duel.damage}, special ${h.duel.special.damage}, speed ${((h.duel.speed * 60) / 1000).toFixed(1)}, reach ${h.duel.reach}`), `medium ${table('medium')}`, `hard ${table('hard')}`].join('\n'));
