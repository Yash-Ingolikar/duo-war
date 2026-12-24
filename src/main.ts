import '@fontsource/baloo-2/600.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import '@fontsource/modak/400.css';
import './ui/style.css';
import { art, MAPS } from './art/index.ts';
import { unlock } from './audio/index.ts';
import { BotPlayer } from './bot/index.ts';
import { createThinker } from './bot/think.ts';
import { LocalPlayer } from './match/local.ts';
import { MatchRunner } from './match/runner.ts';
import type { HeroId } from './rules/index.ts';
import { heroes as heroNames } from './ui/names.ts';
import { startDemo } from './ui/demo.ts';
import { startMatchScreen, useTheatre } from './ui/match-screen.ts';
import { loadChoices, showMenu, showResult, type Choices } from './ui/menu.ts';
import { openRoom } from './ui/room.ts';
import { resultText } from './ui/result.ts';
import { stage } from './ui/stage.ts';
import { Theatre } from './view/theatre.ts';

stage.mount(document.getElementById('app')!);
const theatre = new Theatre(art);
const thinker = createThinker();
/** The link for quick testing (`npm run build:link`) is a plain page with no room server behind it. */
const ONLINE = import.meta.env.MODE !== 'link';
let stopDemo = () => {};

async function start(): Promise<void> {
  // Signs on the maps are lettered in Hindi and English, so both must be here before anything is painted.
  await Promise.all([art.load(), theatre.start(stage.field), ...['400 40px Modak', '700 16px "Baloo 2"', '800 16px "Baloo 2"'].flatMap((f) => [document.fonts.load(f, 'Aa1'), document.fonts.load(f, 'बवाल')])]);
  useTheatre(theatre);
  document.getElementById('loading')?.remove();
  const code = new URLSearchParams(location.search).get('room');
  if (code && ONLINE) friend(code); else menu();
}

function menu(): void {
  stopDemo();
  stopDemo = startDemo(theatre);
  showMenu({ onPlay: playBot, onFriend: ONLINE ? () => friend() : undefined });
}

function friend(code?: string): void {
  stopDemo();
  stopDemo = startDemo(theatre, () => stage.el.classList.contains('in-match'));
  stage.screens.replaceChildren();
  const root = document.createElement('div');
  root.className = 'sheet';
  stage.screens.append(root);
  root.addEventListener('pointerdown', unlock, true);
  openRoom(root, code, menu);
}

function playBot(c: Choices, duelOnly: boolean): void {
  stopDemo(); stopDemo = () => {};
  stage.screens.replaceChildren();
  const seed = Math.floor(Math.random() * 2 ** 31);
  const rival = ((c.hero + 1 + Math.floor(Math.random() * 3)) % 4) as HeroId;
  const map = c.map < 0 ? Math.floor(Math.random() * MAPS.length) : c.map;
  const player = new LocalPlayer(0);
  const runner = new MatchRunner({ seed, heroes: [c.hero, rival], duelOnly }, [player, new BotPlayer(1, c.level, seed, thinker)]);
  let teach = !duelOnly;
  try { teach &&= !localStorage.getItem('bm-taught'); localStorage.setItem('bm-taught', '1'); } catch { /* private window */ }
  const bot = `${heroNames[rival]} (${c.level} bot)`;
  const close = () => { screen.dispose(); runner.dispose(); };
  const screen = startMatchScreen({
    runner, player, map: MAPS[map], names: [heroNames[c.hero], bot], canPause: true, teach,
    onExit: () => { close(); menu(); },
    onOver: (_, s) => showResult({ ...resultText(s, 0, 'The bot'), again: () => { close(); playBot(loadChoices(), duelOnly); }, menu: () => { close(); menu(); } }),
  });
  if (import.meta.env.DEV) Object.assign(window, { game: { runner, player, theatre } });
}

start().catch((e: unknown) => {
  console.error(e);
  const l = document.getElementById('loading');
  if (l) l.textContent = 'The game could not start in this browser. Please try the latest Chrome, Edge or Safari.';
});
