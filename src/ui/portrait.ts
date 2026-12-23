/** Still pictures of characters for cards, menus and health bars. */
import { art } from '../art/index.ts';
import { TROOPS, type HeroId } from '../rules/index.ts';
import type { Side } from '../sim/index.ts';
import { pixelRatio } from '../view/look.ts';

/** The whole character, as large as the box allows. */
export function troopPicture(id: number, w: number, h: number, side: Side): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const r = pixelRatio() * 1.25;
  c.width = Math.round(w * r); c.height = Math.round(h * r);
  c.style.width = `${w}px`; c.style.height = `${h}px`;
  // Drawn large once and measured, because hats, tails and props stick out in every direction.
  const big = document.createElement('canvas'); const box = art.troopBox;
  const k = 300 / Math.max(box.left + box.right, box.up + box.down);
  big.width = Math.ceil((box.left + box.right) * k); big.height = Math.ceil((box.up + box.down) * k);
  const x = big.getContext('2d', { willReadFrequently: true })!;
  x.setTransform(k, 0, 0, k, box.left * k, box.up * k);
  art.drawTroop(x, id, 'idle', 0, side);
  const d = x.getImageData(0, 0, big.width, big.height).data;
  let [x0, y0, x1, y1] = [big.width, big.height, 0, 0];
  for (let j = 0; j < big.height; j++) for (let i = 0; i < big.width; i++) if (d[(j * big.width + i) * 4 + 3] > 20) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const wide = (x1 - x0 + 1) / k; const tall = (y1 - y0 + 1) / k;
  const s = Math.min((c.width * 0.96) / wide, (c.height * 0.96) / tall, (c.height * (TROOPS[id].big ? 1.3 : 1)) / art.personHeight * 1.15);
  const g = c.getContext('2d')!;
  g.setTransform(s, 0, 0, s, c.width / 2 - ((x0 + x1) / 2 / k - box.left) * s, c.height * 0.98 - ((y1 + 1) / k - box.up) * s);
  art.drawTroop(g, id, 'idle', 0, side);
  return c;
}

/** A hero from the chest up, or the whole figure. */
export function heroPicture(id: HeroId, w: number, h: number, side: Side, view: 'face' | 'bust' | 'full', clip: 'idle' | 'defend' | 'victory' = 'idle', t = 0): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const r = pixelRatio() * 1.25;
  c.width = Math.round(w * r); c.height = Math.round(h * r);
  c.style.width = `${w}px`; c.style.height = `${h}px`;
  const g = c.getContext('2d')!;
  const tall = 300;
  const s = view === 'full' ? (c.height * 0.94) / (tall * 1.08) : view === 'bust' ? c.height / (tall * 0.56) : c.height / (tall * 0.33);
  const feet = view === 'full' ? c.height * 0.97 : view === 'bust' ? c.height + tall * 0.36 * s : c.height * 0.5 + tall * 0.79 * s;
  g.setTransform(side && view === 'face' ? -s : s, 0, 0, s, c.width / 2, feet);
  art.drawHero(g, id, clip, t, side);
  return c;
}
