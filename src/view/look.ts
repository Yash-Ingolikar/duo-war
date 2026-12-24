export const TEAM = ['#2f8cff', '#ff4b4b'] as const;
export const TEAM_GLOW = ['#1f7bff', '#ff2a3c'] as const;
export const INK = '#1c1426';
export const TYPE_COLORS = ['#2f9be8', '#ee4b2b', '#3ba84f', '#8b8399', '#d9a400', '#e8842a', '#3c62c9', '#6d7f3a', '#4c4166', '#e0489c', '#e07b1f', '#1aa58c', '#c0312f', '#6f9a4e', '#b13fd6'];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pixelRatio = () => Math.min(2, window.devicePixelRatio || 1);
export function canvas(w: number, h: number, readable = false): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return [c, c.getContext('2d', { willReadFrequently: readable })!];
}
