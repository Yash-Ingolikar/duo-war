/** npm run try-duel -- '<changes as JSON>' [matches]. Shows every hero pairing with some duel numbers changed, before touching the rules.
 * Example: '{"1":{"speed":150},"3":{"special":600}}' (hero id, then damage, special, recharge, speed, reach, interval, windup). */
import { HEROES, type HeroId } from '../src/rules/index.ts';
import type { BotLevel } from '../src/bot/index.ts';
import { botMatch } from './play.ts';

const [changes = '{}', count = '160', base = '50000'] = process.argv.slice(2);
for (const [id, set] of Object.entries(JSON.parse(changes) as Record<string, Record<string, number>>)) {
  const d = HEROES[+id].duel as unknown as Record<string, number> & { special: { damage: number; recharge: number } };
  for (const [k, v] of Object.entries(set)) if (k === 'special') d.special.damage = v; else if (k === 'recharge') d.special.recharge = v; else d[k] = v;
}
const line = (level: BotLevel) => {
  const out: string[] = [];
  for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] as [HeroId, HeroId][]) {
    let win = 0;
    for (let i = 1; i <= +count; i++) {
      const flip = i % 2 === 0; // each hero plays both sides
      const w = botMatch([level, level], flip ? [b, a] : [a, b], +base + i, true).winner;
      win += w === 2 ? 0.5 : (w === 0) !== flip ? 1 : 0;
    }
    out.push(`${HEROES[a].name.slice(0, 3)}-${HEROES[b].name.slice(0, 3)} ${Math.round((100 * win) / +count)}`);
  }
  return `${level}: ${out.join('  ')}`;
};
console.log(`${changes}\n  ${line('easy')}\n  ${line('medium')}\n  ${line('hard')}`);
