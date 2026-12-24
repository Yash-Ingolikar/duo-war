/** Searches near the design's duel numbers for a set where every pairing is close, then prints the numbers to copy into rules/heroes.ts. */
import { HEROES, createRandom, type HeroId } from '../src/rules/index.ts';
import { SKILL } from '../src/bot/duel.ts';
import { BOT_LEVELS, type BotLevel } from '../src/bot/index.ts';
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
const [seed = 1, seconds = 240] = process.argv.slice(2).map(Number);
const random = createRandom(seed);
const jitter = () => (random.int(2001) - 1000) / 1000;
/** How often each bot level backs away belongs to the balance too: it decides most melee against ranged duels. */
type Kite = Record<BotLevel, number>;
const kiteRange: Record<BotLevel, [number, number]> = { easy: [15, 60], medium: [55, 90], hard: [80, 98] };
const weight: Record<BotLevel, number> = { easy: 0.6, medium: 1, hard: 1 };
const use = (scale: Scale, kite: Kite) => { apply(scale); for (const l of BOT_LEVELS) (SKILL[l] as { kite: number }).kite = kite[l]; };
const score = (scale: Scale, kite: Kite, n: number, base: number) => {
  use(scale, kite);
  let s = 0;
  const mean = ids.map(() => [0, 0, 0, 0]);
  for (const l of BOT_LEVELS) {
    const m = measure(n, l, base);
    for (const a of ids) for (const b of ids) if (a < b) { s += weight[l] * (m[a][b] - 0.5) ** 2; mean[a][b] += (m[a][b] - 0.5) / 3; }
  }
  for (const r of mean) for (const x of r) s += 2 * x * x;
  return s;
};
let best: Scale = ids.map(() => ({ damage: 1, special: 1, speed: 1, reach: 1 }));
let kite: Kite = { easy: SKILL.easy.kite, medium: SKILL.medium.kite, hard: SKILL.hard.kite };
let bestScore = score(best, kite, 60, 0);
const end = Date.now() + seconds * 1000;
while (Date.now() < end) {
  const next = best.map((s) => ({ ...s }));
  const nextKite = { ...kite };
  for (let k = 0; k < 2; k++) {
    if (random.int(4) === 0) {
      const l = BOT_LEVELS[random.int(3)];
      nextKite[l] = Math.round(Math.min(kiteRange[l][1], Math.max(kiteRange[l][0], nextKite[l] + 12 * jitter())));
      continue;
    }
    const i = random.int(4);
    const knob = knobs[random.int(4)];
    next[i][knob] = Math.min(1 + limit[knob], Math.max(1 - limit[knob], next[i][knob] * Math.exp(limit[knob] * 0.6 * jitter())));
  }
  const s = score(next, nextKite, 60, 0);
  if (s < bestScore) { best = next; kite = nextKite; bestScore = s; }
}
use(best, kite);
const table = (level: BotLevel) => { const m = measure(200, level, 99_000); return [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b]) => Math.round(m[a][b] * 100)).join(' '); };
console.log([`score ${bestScore.toFixed(3)}, backs away ${JSON.stringify(kite)}`, ...HEROES.map((h) => `${h.name}: attack ${h.duel.damage}, special ${h.duel.special.damage}, speed ${((h.duel.speed * 60) / 1000).toFixed(1)}, reach ${h.duel.reach}`), ...BOT_LEVELS.map((l) => `${l} ${table(l)}`)].join('\n'));
