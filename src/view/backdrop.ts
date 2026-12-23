/** The painted background behind the fighters and the light details in front of them. */
import type { ArtKit, MapId } from '../art/kit.ts';
import { calm, pixelRatio } from './look.ts';

export interface Scene { kind: 'battle' | 'duel'; buff: number; horizon: number }

export class Backdrop {
  private still: [HTMLCanvasElement, HTMLCanvasElement];
  private front = 0;
  private motion: HTMLCanvasElement;
  private scene: Scene | null = null;
  private size = { w: 0, h: 0 };

  constructor(private readonly kit: ArtKit, private readonly map: MapId, behind: HTMLElement, before: HTMLElement) {
    const make = (cls: string) => Object.assign(document.createElement('canvas'), { className: cls });
    this.still = [make('still'), make('still')];
    this.motion = make('motion');
    behind.append(...this.still);
    before.append(this.motion);
  }

  resize(w: number, h: number): void { this.size = { w, h }; const s = this.scene; this.scene = null; if (s) this.show(s, true); }

  show(scene: Scene, atOnce = false): void {
    const old = this.scene;
    if (old && old.kind === scene.kind && old.buff === scene.buff && old.horizon === scene.horizon) return;
    this.scene = scene;
    const { w, h } = this.size;
    const back = 1 - this.front;
    const c = this.still[back];
    const r = pixelRatio();
    c.width = w * r; c.height = h * r;
    const ctx = c.getContext('2d')!;
    ctx.scale(r, r);
    if (scene.kind === 'battle') this.kit.drawMap(ctx, this.map, scene.buff, w, h, scene.horizon);
    else this.kit.drawArena(ctx, this.map, w, h, scene.horizon);
    const quick = atOnce || !old || old.kind !== scene.kind;
    for (const s of this.still) s.style.transition = quick ? 'none' : '';
    c.style.opacity = '1';
    this.still[this.front].style.opacity = '0';
    this.front = back;
    this.motion.width = w; this.motion.height = h;
  }

  /** Shifts and zooms the painting, for the duel camera. */
  camera(x: number, y: number, zoom: number): void {
    const t = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${zoom.toFixed(4)})`;
    for (const c of [...this.still, this.motion]) c.style.transform = t;
  }

  frame(seconds: number): void {
    const s = this.scene;
    const { w, h } = this.size;
    if (!s || calm) return;
    const draw = s.kind === 'battle' ? this.kit.drawMapMotion : this.kit.drawArenaMotion;
    if (!draw) return;
    const ctx = this.motion.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (s.kind === 'battle') this.kit.drawMapMotion!(ctx, this.map, s.buff, w, h, s.horizon, seconds);
    else this.kit.drawArenaMotion!(ctx, this.map, w, h, s.horizon, seconds);
    ctx.restore();
  }
}
