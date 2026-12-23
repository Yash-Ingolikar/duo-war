/** Types for core.js, fx.js and sound.js, as far as the game uses them. The method itself is explained in README.md. */
export type Team = 'blue' | 'red';
export interface Pose { rx: number; ry: number; rr: number; al: number; fl: number; [part: string]: number | string }
export interface Clip {
  dur: number; loop?: 1; ev: [time: number, name: string][];
  /** When each blow lands or shot leaves, in seconds. */
  land?: number[];
  pose(t: number): Pose;
}
export interface Character {
  /** Position in TROOPS, or the hero's id. */
  num: number; name: string; group: 'Weather' | 'City' | 'Midnight' | 'Heroes'; h: number;
  /** x, y, width, height that every pose stays inside. */
  box: [number, number, number, number];
  clips: Record<string, Clip>;
  shot?: string; shotCol?: string; exit?: 'drop' | 'fly' | 'vanish' | 'crumble';
}
