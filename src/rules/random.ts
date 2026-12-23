/** Small seeded generator (mulberry32). Whole-number maths only, so it is the same on every device. */
export interface Random {
  /** 0 to n-1. */
  int(n: number): number;
}

export function createRandom(seed: number): Random {
  let a = seed >>> 0;
  return {
    int(n) {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) % n;
    },
  };
}
