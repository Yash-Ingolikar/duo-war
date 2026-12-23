import type { Character, Pose, Team } from './kit.d.ts';
export const CHAR: Record<string, Character>;
/** Blue is side 0 and red is side 1. Use these for anything else that belongs to a team. */
export const TEAMS: Record<Team, { main: string; dark: string; light: string; glow: string }>;
export function drawChar(ctx: CanvasRenderingContext2D, id: string, clip: string, t: number, team: Team, lineWidth?: number, still?: boolean, noTrail?: boolean): Pose;
