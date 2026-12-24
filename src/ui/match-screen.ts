/**
 * THE MATCH SCREEN
 *
 * Plays any Runner, so a bot match and an online match look the same to it. It draws, plays sound and passes
 * the buttons on to `player`. What happens after the match is up to whoever opened it (`onOver`).
 */
import type { MapId } from '../art/kit.ts';
import { matchSounds, pauseSound, play, setMood, stopSounds, toggleSound, soundOn, unlock } from '../audio/index.ts';
import type { LocalPlayer } from '../match/local.ts';
import type { Runner } from '../match/source.ts';
import { DUEL, HEROES, HERO_HP, NO_BUFF, ROUNDS, SEGMENTS, TICKS_PER_SECOND } from '../rules/index.ts';
import { SIDES, other, type BattleEvent, type MatchState } from '../sim/index.ts';
import type { Theatre } from '../view/theatre.ts';
import { h, setText } from './dom.ts';
import { DuelPad } from './duel-pad.ts';
import { howToPlay } from './how-to-play.ts';
import { Picker } from './picker.ts';
import { heroPicture } from './portrait.ts';
import { stage } from './stage.ts';

export interface MatchScreenOptions {
  runner: Runner;
  /** The person on this device. May be on either side. */
  player: LocalPlayer;
  map: MapId;
  /** Names of the left and right player. */
  names: readonly [string, string];
  /** The person chose to leave before the end. */
  onExit: () => void;
  /** The match has ended and the last moment has been shown. Return a panel to show it over the battlefield. */
  onOver: (winner: 0 | 1 | 2, state: MatchState) => HTMLElement | void;
  /** Against a bot the match can stand still. Friends can't pause each other. */
  canPause?: boolean;
  /** Shows how to play before the first pick. */
  teach?: boolean;
}
export interface MatchScreen {
  /** A line over the match, such as "Your friend lost connection", or null to take it away. */
  notice(text: string | null): void;
  dispose(): void;
}

let theatre: Theatre;
export function useTheatre(t: Theatre): void { theatre = t; }
const HEAD = 56;
const OVER_SECONDS = 2.8;

export function startMatchScreen(o: MatchScreenOptions): MatchScreen {
  const { runner, player, names } = o;
  const me = player.side; const foe = other(me);
  const state = () => runner.state;
  let paused = false; let speed = 1; let over = 0; let gone = false; let armed = 0; let lastBeep = '';

  // ---- pieces ----
  const sides = SIDES.map((s) => {
    const lag = h('i', { class: 'lag' }); const fill = h('i', {}); const number = h('span', {});
    const face = h('div', { class: 'face' }, heroPicture(state().heroes[s].hero, 46, 46, s, 'face'));
    const name = h('b', {}, h('span', {}, names[s]), s === me && names[s] !== 'You' ? h('em', {}, 'You') : null);
    const el = h('div', { class: `side t${s}` }, face, h('div', { class: 'health' }, name, h('div', { class: 'bar' }, lag, fill, number)));
    return { el, lag, fill, number };
  });
  const clock = h('b', { class: 'clock' }); const roundText = h('span', {}); const buffText = h('span', { class: 'now' });
  const speedButton = h('button', { 'aria-label': 'Game speed', onclick: () => { speed = speed === 1 ? 2 : 1; setText(speedButton, `${speed}x`); } }, '1x');
  const menuButton = h('button', { 'aria-label': o.canPause ? 'Pause' : 'Menu', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>', onclick: () => openMenu() });
  const head = h('div', { class: 'head' }, sides[0].el, h('div', { class: 'middle' }, clock, h('div', {}, roundText, buffText)), sides[1].el,
    h('div', { class: 'system' }, o.canPause ? speedButton : null, menuButton));
  const banner = h('div', { class: 'banner', 'aria-live': 'polite' });
  const notice = h('div', { class: 'notice', hidden: true });
  const hero = HEROES[state().heroes[me].hero];
  const powerName = h('b', {}, 'Power'); const powerText = h('span', {}, hero.power.name);
  const power = h('button', { class: 'power', title: hero.power.text, onclick: () => usePower() }, powerName, powerText);
  const picker = new Picker(state, player, (id) => theatre.prepare(id, me), power);
  const pad = new DuelPad(player, hero.id, stage.field);
  const panel = h('div', { class: 'sheet', hidden: true });
  stage.play.replaceChildren(head, banner, picker.el, pad.el, notice, panel);
  stage.el.classList.add('in-match');

  function say(title: string, small = ''): void {
    banner.replaceChildren(title, h('small', {}, small));
    banner.classList.remove('on'); void banner.offsetWidth; banner.classList.add('on');
  }
  function usePower(): void {
    const s = state();
    if (s.phase !== 'battle' || s.heroes[me].powerUsed) return;
    if (performance.now() - armed < 2_500) { player.power(); armed = 0; } else { armed = performance.now(); say('', `${hero.power.name}: ${hero.power.text}. Tap again to use it, once per match.`); play('tap'); }
    refresh(true);
  }

  // ---- pause and help ----
  function openMenu(first = false): void {
    if (over) return;
    if (o.canPause) { paused = true; pad.release(); }
    const sound = h('button', { onclick: () => { toggleSound(); label(); } });
    const label = () => setText(sound, soundOn() ? 'Sound on' : 'Sound off');
    label();
    const close = h('button', { class: 'main', onclick: () => { panel.hidden = true; paused = false; play('tap'); } }, first ? 'Pick my first army' : 'Continue');
    const leave = h('button', { onclick: () => { if (leave.dataset.sure) { o.onExit(); return; } leave.dataset.sure = '1'; setText(leave, 'Leave? You lose the match'); } }, 'Leave match');
    panel.replaceChildren(h('div', { class: 'panel' }, h('h2', {}, first ? 'How to play' : o.canPause ? 'Paused' : 'Match menu'), howToPlay(state().duel !== null), h('div', { class: 'row' }, close, sound, first ? null : leave)));
    panel.hidden = false;
    close.focus({ preventScroll: true });
  }

  function showEnd(): void {
    const s = state();
    const end = o.onOver(s.winner as 0 | 1 | 2, s);
    if (!end || gone) return;
    panel.replaceChildren(h('div', { class: 'panel small' }, end));
    panel.hidden = false;
  }

  // ---- layout ----
  function layout(): void {
    const dock = stage.large ? 276 : 140;
    stage.el.style.setProperty('--dock', `${dock}px`);
    theatre.resize(stage.width, stage.height, HEAD, dock);
  }

  // ---- numbers on screen ----
  let shownAt = 0;
  let mode = '';
  function refresh(force = false): void {
    const t = performance.now();
    if (!force && t - shownAt < 80) return;
    shownAt = t;
    const s = state(); const d = s.duel;
    const now = d ? 'duel' : 'battle';
    if (mode !== now) { mode = now; stage.el.classList.toggle('duelling', !!d); pad.active = !!d; pad.release(); setMood(now as 'duel'); }
    for (const i of SIDES) {
      const k = `scaleX(${Math.max(0, s.heroes[i].hp) / HERO_HP})`;
      sides[i].fill.style.transform = sides[i].lag.style.transform = k;
      setText(sides[i].number, String(Math.max(0, Math.ceil(s.heroes[i].hp))));
    }
    if (d) {
      const fighting = Math.max(0, d.tick - DUEL.introTicks) / 60;
      const left = Math.ceil(DUEL.overtimeTicks / 60 - fighting);
      setText(clock, left > 0 ? String(left) : 'x2');
      clock.classList.toggle('hot', left <= 5);
      setText(roundText, 'Hero duel');
      setText(buffText, left > 0 ? 'then double damage' : 'Double damage');
      pad.refresh(s);
    } else {
      const left = Math.max(0, Math.ceil((s.nextLaunch - s.tick) / TICKS_PER_SECOND));
      setText(clock, String(left));
      clock.classList.toggle('hot', left <= 5);
      if (left <= 5 && left > 0 && lastBeep !== `${s.round}/${left}` && s.phase !== 'over') { lastBeep = `${s.round}/${left}`; play('tick'); }
      setText(roundText, s.round ? `Round ${s.round} of ${ROUNDS}` : 'Get ready');
      setText(buffText, s.buff === NO_BUFF ? 'No boost' : `${SEGMENTS[s.buff]} boost`);
      const used = s.heroes[me].powerUsed; const ready = performance.now() - armed < 2_500 && !used;
      power.disabled = used || s.phase !== 'battle';
      power.classList.toggle('armed', ready && !power.disabled);
      setText(powerName, used ? 'Used' : ready ? 'Tap again' : 'Power');
      picker.refresh();
    }
  }

  // ---- what happened ----
  function tell(e: BattleEvent, s: MatchState): void {
    if (e.type === 'launch') say(`Round ${e.round}`, e.buff === NO_BUFF ? '' : `${SEGMENTS[e.buff]} boost: that group hits harder`);
    if (e.type === 'duel-start') {
      const [a, b] = [s.duel!.fighters[me].comeback, s.duel!.fighters[foe].comeback].map((n) => Math.round(n / 10));
      say('Hero duel', a ? `You have less health, so you hit ${a}% harder` : b ? `${names[foe]} has less health, so they hit ${b}% harder` : 'The field is cleared. Finish it yourself!');
    }
    if (e.type === 'duel-fight') say('Fight!');
    if (e.type === 'duel-drain') say('', 'Both heroes are losing health. Finish it!');
    if (e.type === 'over') say(e.winner === 2 ? 'Tie!' : e.winner === me ? 'Victory!' : 'Defeat');
  }

  // ---- the loop ----
  let last = performance.now(); let waitedFor = 0; let handle = 0;
  const tick = (events: BattleEvent[]) => {
    const s = state();
    theatre.afterTick(s, events);
    matchSounds(s, events, me);
    for (const e of events) tell(e, s);
  };
  function frame(t: number): void {
    if (gone) return;
    handle = requestAnimationFrame(frame);
    const seconds = Math.max(0, (t - last) / 1000); last = t;
    const dt = Math.min(0.1, seconds);
    if (!paused) runner.advance(o.canPause ? dt * speed : seconds, tick);
    theatre.frame(state(), runner.alpha, paused ? 0 : dt * speed);
    waitedFor = runner.waiting && !paused ? waitedFor + dt : 0;
    if (!noticed) { const slow = waitedFor > 1.2; notice.hidden = !slow; if (slow) setText(notice, 'Waiting for the other player…'); }
    refresh();
    if (state().phase === 'over') {
      if (!over) refresh(true);
      over += dt;
      if (over - dt < OVER_SECONDS && over >= OVER_SECONDS) { pad.active = false; showEnd(); }
    }
  }
  let noticed = false;
  const hidden = () => { if (document.hidden) { pad.release(); if (o.canPause && !over && panel.hidden) openMenu(); pauseSound(true); } else { last = performance.now(); pauseSound(false); } };
  document.addEventListener('visibilitychange', hidden);
  const keys = (e: KeyboardEvent) => { if (e.code === 'Escape' && !e.repeat) { if (panel.hidden) openMenu(); else (panel.querySelector('.main') as HTMLElement | null)?.click(); } };
  addEventListener('keydown', keys);
  const tapped = () => unlock();
  stage.el.addEventListener('pointerdown', tapped, true);

  layout();
  theatre.open(o.map, state());
  theatre.prepareRival(foe);
  const offResize = stage.onResize(layout);
  refresh(true);
  if (state().phase === 'prepare') say('Pick your army', 'The enemy can\'t see it until launch');
  if (o.teach) openMenu(true);
  handle = requestAnimationFrame((t) => { last = t; frame(t); });

  return {
    notice(text) { noticed = text !== null; notice.hidden = text === null; if (text !== null) setText(notice, text); },
    dispose() {
      if (gone) return;
      gone = true;
      cancelAnimationFrame(handle);
      document.removeEventListener('visibilitychange', hidden);
      removeEventListener('keydown', keys);
      stage.el.removeEventListener('pointerdown', tapped, true);
      offResize(); stopSounds();
      picker.dispose(); pad.dispose();
      stage.play.replaceChildren();
      stage.el.classList.remove('in-match', 'duelling');
    },
  };
}
