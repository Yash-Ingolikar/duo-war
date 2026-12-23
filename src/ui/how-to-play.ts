import { h } from './dom.ts';

const LINES = [
  '<b>Tap characters</b> to build your next army. Hold to add many, swipe down or right-click to take one back. The enemy can\'t see it.',
  'Every 30 seconds <b>both armies launch together</b> and fight on their own. Whoever is left stays on the field.',
  '<b>Small characters cost 1 coin, big ones cost 4.</b> Spend them all: coins don\'t carry over.',
  '<b>Green tick</b> means good against the enemy on the field now. <b>Red cross</b> means bad. Or just tap <b>Fill for me</b>.',
  'A <b>boost</b> (Weather, City or Midnight) makes that whole group hit harder.',
  'Your hero\'s <b>power</b> works once. Save it and you can use it in the duel.',
  'If both heroes still stand after round 20, you fight the <b>hero duel</b> yourself. Whoever has less health hits harder.',
];
const DUEL = [
  '<b>Phone:</b> arrows on the left to move, buttons on the right to fight.',
  '<b>PC:</b> A and D move, W jumps, S defends, J attacks, K is your special, L is your power. The mouse works too: left click attacks, right click uses the special.',
  '<b>Defend</b> stops most damage until your guard breaks. <b>Jumping</b> dodges low hits and shots.',
  'After 90 seconds every hit does double damage.',
];
export const howToPlay = (duel = false) => h('ul', {}, ...(duel ? DUEL : LINES).map((html) => h('li', { html })));
