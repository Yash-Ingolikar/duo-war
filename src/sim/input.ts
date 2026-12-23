/**
 * HOW PLAYER CHOICES ENTER THE BATTLE
 *
 * The battle only changes in one place: step(state, [player1, player2]). Those two inputs are all that
 * ever needs to be stored or sent between devices. Same setup + same inputs on the same ticks = same match.
 *
 * - `army` counts only on a launch tick (see isLaunchNext). On any other tick it is ignored, so a hidden
 *   army must stay with its owner, or in the room, until then.
 * - `keys` is the full set of held duel buttons. Leave it out when nothing changed: the last value stays.
 */
import type { Army } from '../rules/index.ts';

export interface PlayerInput {
  army?: Army;
  /** Before round 1 only: once both are ready the first launch comes early. */
  ready?: true;
  /** Use the one-time power, in battle or in the duel. */
  power?: true;
  /** Held duel buttons, a sum of Keys. */
  keys?: number;
  /** This player gives up, or has been away too long. The other player wins. */
  forfeit?: true;
}
export type TickInputs = readonly [PlayerInput, PlayerInput];

export const NO_INPUT: PlayerInput = Object.freeze({});
export const NO_INPUTS: TickInputs = Object.freeze([NO_INPUT, NO_INPUT]) as TickInputs;

export const Keys = { left: 1, right: 2, jump: 4, defend: 8, attack: 16, special: 32 } as const;

export const isEmptyInput = (i: PlayerInput) =>
  i.army === undefined && i.ready === undefined && i.power === undefined && i.keys === undefined && i.forfeit === undefined;
