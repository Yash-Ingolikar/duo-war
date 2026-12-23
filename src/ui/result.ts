import { ROUNDS } from '../rules/index.ts';
import { other, type MatchState, type Side } from '../sim/index.ts';

/** The words for the end of a match, seen from one side. */
export function resultText(s: MatchState, me: Side, rival: string): { title: string; text: string } {
  const title = s.winner === 2 ? 'It\'s a tie!' : s.winner === me ? 'You won!' : `${rival} won`;
  const how = s.winner === 2 ? 'Both heroes fell together' : s.setup.duelOnly ? 'Decided in the hero duel' : s.duel ? `Decided in the hero duel after ${ROUNDS} rounds` : `Decided in round ${s.round}`;
  const health = s.winner === 2 ? '' : ` ${s.winner === me ? 'Your' : 'The winning'} hero had ${Math.max(0, Math.ceil(s.heroes[s.winner as Side].hp)).toLocaleString('en')} health left.`;
  const troops = s.setup.duelOnly ? '' : ` You knocked out ${s.knockouts[me]} troops and lost ${s.knockouts[other(me)]}.`;
  return { title, text: `${how}.${health}${troops}` };
}
