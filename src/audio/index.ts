/** Turns what happened in the match into sound. */
import { art } from '../art/index.ts';
import type { HeroClip } from '../art/kit.ts';
import { HEROES, TICKS_PER_SECOND, TROOPS } from '../rules/index.ts';
import { other, type BattleEvent, type MatchState, type Side } from '../sim/index.ts';
import { hush, play, setSoundOn, soundOn, wake } from './synth.ts';

export { play, setMood, soundOn } from './synth.ts';

/** Call on every tap: browsers keep sound locked until then. */
export function unlock(): void { wake(); if (soundOn()) art.setSound?.(true); }
export function toggleSound(): boolean { const next = !soundOn(); setSoundOn(next); art.setSound?.(next); return next; }
export function pauseSound(paused: boolean): void { hush(paused); if (soundOn()) art.setSound?.(!paused); }

const waiting = new Set<ReturnType<typeof setTimeout>>();
/** Plays a clip's own sounds. `from` skips the ones that belong to an earlier moment. */
function clip(kind: 'troop' | 'hero', id: number, name: HeroClip, volume: number, gap: number, seconds?: number, from = 0): void {
  if (!soundOn() || !art.clipSounds || !art.playSound) return;
  const length = seconds ?? (kind === 'troop' ? art.troopClip(id, name as 'attack') : art.heroClip(id as 0, name)).seconds;
  for (const [t, sound] of art.clipSounds(kind, id, name)) {
    if (t < from) continue;
    const wait = (t - from) * length * 1000;
    if (wait < 16) { art.playSound(sound, volume, gap); continue; }
    const h = setTimeout(() => { waiting.delete(h); art.playSound!(sound, volume, gap); }, wait);
    waiting.add(h);
  }
}
export function stopSounds(): void { for (const h of waiting) clearTimeout(h); waiting.clear(); }

let voices = 0;
let voicesAt = 0;
/** At most a few character voices at once, or a big battle turns to noise. */
function room(): boolean {
  const t = performance.now();
  if (t - voicesAt > 180) { voicesAt = t; voices = 0; }
  return ++voices <= 2;
}

export function matchSounds(state: MatchState, events: BattleEvent[], me: Side): void {
  for (const e of events) {
    if (e.type === 'attack') { if (room()) clip('troop', e.def, 'attack', TROOPS[e.def].big ? 0.42 : 0.26, 160, Math.min(0.8, TROOPS[e.def].interval / TICKS_PER_SECOND), (art.troopClip(e.def, 'attack').impact ?? 0.5) - 0.12); }
    else if (e.type === 'hit') { if (e.by >= 0) play(e.kind === 'strong' ? 'strong' : 'hit'); }
    else if (e.type === 'fall') { if (room()) clip('troop', e.def, 'fall', 0.32, 200); }
    else if (e.type === 'splash') play('boom');
    else if (e.type === 'hero-hit') play('hero');
    else if (e.type === 'hero-attack') { const h = state.heroes[e.side].hero; clip('hero', h, 'attack', 0.22, 200, 0.4, art.heroClip(h, 'attack').impact); }
    else if (e.type === 'launch') play('launch');
    else if (e.type === 'power') { play('power'); clip('hero', state.heroes[e.side].hero, 'power', 0.9, 0); }
    else if (e.type === 'duel-start') play('gong');
    else if (e.type === 'duel-fight') play('fight');
    else if (e.type === 'duel-swing' || (e.type === 'duel-shot' && e.kind !== 'power' && e.kind !== 'roll')) {
      const h = state.heroes[e.side].hero; const c = art.heroClip(h, 'attack');
      clip('hero', h, 'attack', 0.5, 40, 0.3, Math.max(0, (c.impact ?? 0.5) - 0.3));
    } else if (e.type === 'duel-special') { const h = state.heroes[e.side].hero; clip('hero', h, 'special', 0.75, 0, HEROES[h].duel.special.ticks / 60); }
    else if (e.type === 'duel-jump') clip('hero', state.heroes[e.side].hero, 'jump', 0.4, 60, 0.7);
    else if (e.type === 'duel-hit') { if (e.blocked || e.shielded) play('block'); else { play(e.heavy ? 'boom' : 'strong'); if (e.side === me || e.heavy) clip('hero', state.heroes[e.side].hero, 'hit', 0.4, 200); } }
    else if (e.type === 'duel-guard-break') play('crack');
    else if (e.type === 'duel-overtime' || e.type === 'duel-drain') play('gong');
    else if (e.type === 'over') {
      play(e.winner === me ? 'win' : e.winner === 2 ? 'fight' : 'lose');
      if (e.winner !== 2) clip('hero', state.heroes[other(e.winner)].hero, 'fall', 0.7, 0);
    }
  }
}
