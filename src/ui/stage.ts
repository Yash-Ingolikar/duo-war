/**
 * The one box everything is drawn in. It is always wider than tall: a phone held upright gets the whole
 * stage turned sideways, and a tall window gets it centred.
 * Classes on it: `large` (PC, tablet), `low` (phone height), `narrow` (small phone).
 */
import { h } from './dom.ts';

class Stage {
  readonly el = h('div', { id: 'stage' });
  /** The battlefield canvases. */
  readonly field = h('div', { class: 'layer field' });
  /** Bars, cards and buttons of a match. */
  readonly play = h('div', { class: 'layer play' });
  /** Menus and panels. */
  readonly screens = h('div', { class: 'layer screens' });
  width = 0;
  height = 0;
  large = false;
  private turned = false;
  private listeners = new Set<() => void>();

  mount(host: HTMLElement): void {
    this.el.append(this.field, this.play, this.screens);
    host.append(this.el);
    this.layout();
    addEventListener('resize', () => this.layout());
    screen.orientation?.addEventListener?.('change', () => setTimeout(() => this.layout(), 60));
    this.el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  onResize(fn: () => void): () => void { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  private layout(): void {
    let [w, tall] = [innerWidth, innerHeight];
    this.turned = tall > w && matchMedia('(pointer: coarse)').matches;
    if (this.turned) [w, tall] = [tall, w];
    let top = 0;
    if (!this.turned && tall > w / 1.45) { const fit = Math.max(320, Math.round(w / 1.45)); if (fit < tall) { top = Math.round((tall - fit) / 2); tall = fit; } }
    this.width = w; this.height = tall;
    this.large = w >= 1080 && tall >= 600;
    Object.assign(this.el.style, { width: `${w}px`, height: `${tall}px`, transform: this.turned ? `translateX(${innerWidth}px) rotate(90deg)` : `translateY(${top}px)` });
    this.el.classList.toggle('large', this.large);
    this.el.classList.toggle('low', tall < 520);
    this.el.classList.toggle('narrow', w < 800);
    for (const fn of this.listeners) fn();
  }
  /** A finger's movement in the stage's own directions. */
  moved(dx: number, dy: number): { x: number; y: number } { return this.turned ? { x: dy, y: -dx } : { x: dx, y: dy }; }
}
export const stage = new Stage();
