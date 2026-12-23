/** The first screen: pick a hero, a bot and a map, or play a friend. */
import { play, setMood, soundOn, toggleSound, unlock } from '../audio/index.ts';
import { BOT_LEVELS, type BotLevel } from '../bot/index.ts';
import { HEROES, type HeroId } from '../rules/index.ts';
import { h, setText } from './dom.ts';
import { howToPlay } from './how-to-play.ts';
import { heroPicture } from './portrait.ts';
import { stage } from './stage.ts';

export interface Choices { hero: HeroId; level: BotLevel; /** Position in MAPS, or -1 for a surprise. */ map: number }
export const MAP_NAMES = ['Blossom field', 'Volcano', 'Neon rooftop'] as const;
const KEY = 'bm-choices';

export function loadChoices(): Choices {
  const c: Choices = { hero: 0, level: 'easy', map: -1 };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Choices>;
    if (s.hero !== undefined && HEROES[s.hero]) c.hero = s.hero;
    if (s.level && BOT_LEVELS.includes(s.level)) c.level = s.level;
    if (s.map !== undefined && (s.map === -1 || MAP_NAMES[s.map])) c.map = s.map;
  } catch { /* nothing saved */ }
  return c;
}
const save = (c: Choices) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private window */ } };

/** A row of buttons where one is chosen. */
function choice<T>(label: string, values: readonly (readonly [T, string])[], now: T, onPick: (v: T) => void): HTMLElement {
  const buttons = values.map(([v, text]) => {
    const b = h('button', { 'aria-pressed': String(v === now), onclick: () => { buttons.forEach((q) => q.setAttribute('aria-pressed', String(q === b))); play('tap'); onPick(v); } }, text);
    return b;
  });
  return h('div', { class: 'choice', role: 'group', 'aria-label': label }, h('span', {}, label), ...buttons);
}

/** The four heroes side by side. Also used by the online room. */
export function heroPicker(now: HeroId, onPick: (id: HeroId) => void): HTMLElement {
  const about = h('p', { class: 'about' });
  const tell = (id: HeroId) => { const d = HEROES[id]; about.replaceChildren(h('b', {}, d.name), `, ${d.style.toLowerCase()}. `, h('b', {}, d.power.name), `: ${d.power.text.toLowerCase()}. `, h('b', {}, d.duel.special.name), `: ${d.duel.special.text.toLowerCase()}.`); };
  const buttons = HEROES.map((d) => {
    const b = h('button', { 'aria-pressed': String(d.id === now), onclick: () => { buttons.forEach((q) => q.setAttribute('aria-pressed', String(q === b))); play('tap'); tell(d.id); onPick(d.id); } },
      heroPicture(d.id, 150, 116, 0, 'bust'), h('span', {}, d.name));
    return b;
  });
  tell(now);
  return h('div', { class: 'heroes' }, h('div', { class: 'four' }, ...buttons), about);
}

export function showMenu(o: { onPlay: (c: Choices, duelOnly: boolean) => void; onFriend?: () => void }): void {
  const c = loadChoices();
  setMood('menu');
  const sound = h('button', { onclick: () => { toggleSound(); label(); } });
  const label = () => setText(sound, soundOn() ? 'Sound on' : 'Sound off');
  label();
  const go = (duelOnly: boolean) => { save(c); play('launch'); o.onPlay(c, duelOnly); };
  const main = h('div', { class: 'sheet menu' },
    h('h1', {}, 'Bawaal Morcha'),
    h('div', { class: 'panel' },
      heroPicker(c.hero, (v) => { c.hero = v; save(c); }),
      h('div', { class: 'choices' },
        choice('Bot', BOT_LEVELS.map((l) => [l, l[0].toUpperCase() + l.slice(1)] as const), c.level, (v) => { c.level = v; save(c); }),
        choice('Map', [[-1, 'Any'], [0, 'Blossom'], [1, 'Volcano'], [2, 'Rooftop']] as const, c.map, (v) => { c.map = v; save(c); })),
      h('div', { class: 'row' },
        h('button', { class: 'main', onclick: () => go(false) }, 'Play the bot'),
        o.onFriend ? h('button', { class: 'friend', onclick: () => { save(c); play('tap'); o.onFriend!(); } }, 'Play a friend') : null,
        h('button', { onclick: () => go(true) }, 'Hero duel only'),
        h('button', { onclick: () => help.hidden = false }, 'How to play'), sound)));
  const help = h('div', { class: 'sheet', hidden: true }, h('div', { class: 'panel' }, h('h2', {}, 'How to play'), howToPlay(), howToPlay(true), h('div', { class: 'row' }, h('button', { class: 'main', onclick: () => help.hidden = true }, 'Got it'))));
  main.addEventListener('pointerdown', unlock, true);
  stage.screens.replaceChildren(main, help);
}

export function showResult(o: { title: string; text: string; again: () => void; menu: () => void }): void {
  stage.screens.replaceChildren(h('div', { class: 'sheet' }, h('div', { class: 'panel small' }, h('h2', {}, o.title), h('p', {}, o.text),
    h('div', { class: 'row' }, h('button', { class: 'main', onclick: o.again }, 'Play again'), h('button', { onclick: o.menu }, 'Back to menu')))));
}
