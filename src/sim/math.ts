/** Whole-number helpers. Every value stays far below 2^53, so results are exact on every device. */

/** Largest whole number whose square is not above n. The correction makes it exact whatever Math.sqrt rounds to. */
export function isqrt(n: number): number {
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}
/** a * b / c, cut towards zero, so left and right mirror each other exactly. */
export const mulDiv = (a: number, b: number, c: number) => Math.trunc((a * b) / c) + 0;
export const percent = (n: number, p: number) => mulDiv(n, p, 100);
export const clamp = (n: number, lo: number, hi: number) => (n < lo ? lo : n > hi ? hi : n);
export const distSq = (ax: number, ay: number, bx: number, by: number) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
