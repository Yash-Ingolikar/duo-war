/** Call from a tap or key press: browsers keep sound off until then. */
export function audioOn(): void;
export const AUDIO: { on: boolean };
/** Plays a named sound. `gap` is the shortest time in milliseconds between two plays of the same one. */
export function play(name: string, volume?: number, gap?: number): void;
