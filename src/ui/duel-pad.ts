/** Duel buttons: thumbs on a phone, or keys on a PC. */
import type { LocalPlayer } from '../match/local.ts';
import { HEROES, type HeroId } from '../rules/index.ts';
import { Keys, type MatchState } from '../sim/index.ts';
import { h, setText } from './dom.ts';

const KEYBOARD: Record<string, number> = {
  KeyA: Keys.left, ArrowLeft: Keys.left, KeyD: Keys.right, ArrowRight: Keys.right, KeyW: Keys.jump, ArrowUp: Keys.jump, Space: Keys.jump,
  KeyS: Keys.defend, ArrowDown: Keys.defend, KeyJ: Keys.attack, KeyK: Keys.special,
};
const SVG = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export class DuelPad {
  readonly el: HTMLElement;
  active = false;
  private readonly held = new Map<string, number>();
  private readonly buttons: { el: HTMLButtonElement; key: number }[] = [];
  private readonly special: HTMLButtonElement; private readonly power: HTMLButtonElement;
  private readonly specialText: HTMLElement;
  private readonly off = new AbortController();

  constructor(private readonly player: LocalPlayer, hero: HeroId, field: HTMLElement) {
    const button = (key: number, cls: string, label: string, hint: string, icon = '') => {
      const el = h('button', { class: cls, 'aria-label': label }, icon ? h('span', { html: icon }) : h('span', {}, label), h('small', {}, hint));
      this.buttons.push({ el, key });
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); this.held.set(`p${e.pointerId}`, key); this.send(); });
      return el;
    };
    this.special = button(Keys.special, 'special', 'Special', 'K');
    this.specialText = this.special.firstElementChild as HTMLElement;
    this.special.title = `${HEROES[hero].duel.special.name}: ${HEROES[hero].duel.special.text}`;
    this.power = h('button', { class: 'power', 'aria-label': HEROES[hero].power.name }, h('span', {}, 'Power'), h('small', {}, 'L'));
    this.power.addEventListener('pointerdown', (e) => { e.preventDefault(); this.player.power(); });
    const moves = h('div', { class: 'moves' },
      button(Keys.left, 'left', 'Left', 'A', SVG('M16 4 7 12l9 8z')), button(Keys.right, 'right', 'Right', 'D', SVG('M8 4l9 8-9 8z')));
    this.el = h('div', { class: 'pad' }, moves,
      h('div', { class: 'acts' },
        this.power, this.special, button(Keys.defend, 'defend', 'Defend', 'S'), button(Keys.jump, 'jump', 'Jump', 'W'), button(Keys.attack, 'attack', 'Attack', 'J')));

    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void) => addEventListener(type, fn, { signal: this.off.signal });
    // A thumb can slide from one arrow to the other without lifting.
    on('pointermove', (e) => {
      const id = `p${e.pointerId}`; const key = this.held.get(id);
      if (key !== Keys.left && key !== Keys.right) return;
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('button');
      const b = this.buttons.find((q) => q.el === over);
      if (b && b.key !== key && (b.key === Keys.left || b.key === Keys.right)) { this.held.set(id, b.key); this.send(); }
    });
    for (const type of ['pointerup', 'pointercancel'] as const) on(type, (e) => { const a = this.held.delete(`p${e.pointerId}`); const b = this.held.delete(`m${e.pointerId}${e.button}`); if (a || b) this.send(); });
    on('keydown', (e) => {
      if (!this.active || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyL') { if (!e.repeat) this.player.power(); return; }
      const key = KEYBOARD[e.code];
      if (!key) return;
      e.preventDefault();
      if (!e.repeat) { this.held.set(e.code, key); this.send(); }
    });
    on('keyup', (e) => { if (this.held.delete(e.code)) this.send(); });
    on('blur', () => this.release());
    // Mouse on the arena itself: left attacks, right uses the special.
    field.addEventListener('pointerdown', (e) => {
      if (!this.active || e.pointerType !== 'mouse' || (e.button !== 0 && e.button !== 2)) return;
      e.preventDefault();
      this.held.set(`m${e.pointerId}${e.button}`, e.button ? Keys.special : Keys.attack); this.send();
    }, { signal: this.off.signal });
    on('mouseup', (e) => { let any = false; for (const k of [...this.held.keys()]) if (k.startsWith('m') && k.endsWith(String(e.button))) any = this.held.delete(k) || any; if (any) this.send(); });
  }

  private send(): void {
    let keys = 0;
    for (const k of this.held.values()) keys |= k;
    this.player.setKeys(this.active ? keys : 0);
    for (const b of this.buttons) b.el.classList.toggle('down', (keys & b.key) !== 0);
  }
  release(): void { this.held.clear(); this.send(); }

  refresh(state: MatchState): void {
    const f = state.duel?.fighters[this.player.side];
    if (!f) return;
    this.power.disabled = state.heroes[this.player.side].powerUsed;
    const wait = Math.ceil(f.specialCooldown / 60);
    this.special.classList.toggle('wait', wait > 0);
    setText(this.specialText, wait > 0 ? `${wait}` : 'Special');
  }
  dispose(): void { this.off.abort(); this.held.clear(); this.el.remove(); }
}
