/** Two bots fighting behind the menu. `busy`: a real match is using the stage. */
import { MAPS } from '../art/kit.ts';
import { BotPlayer } from '../bot/index.ts';
import { MatchRunner } from '../match/runner.ts';
import type { HeroId } from '../rules/index.ts';
import type { Theatre } from '../view/theatre.ts';
import { calm } from '../view/look.ts';
import { stage } from './stage.ts';

export function startDemo(theatre: Theatre, busy = () => false): () => void {
  let runner: MatchRunner; let handle = 0; let last = 0; let stopped = false; let away = false;
  const begin = () => {
    const seed = Math.floor(Math.random() * 1e6);
    const heroes = [seed % 4, (seed + 1 + (seed % 3)) % 4] as [HeroId, HeroId];
    runner = new MatchRunner({ seed, heroes }, [new BotPlayer(0, 'medium', seed), new BotPlayer(1, 'medium', seed + 1)]);
    // Start in the middle of the action.
    while (runner.state.round < 4 || runner.state.nextLaunch - runner.state.tick > 440) if (!runner.tick() || runner.state.phase === 'over') break;
    theatre.resize(stage.width, stage.height, 20, 24);
    theatre.open(MAPS[seed % MAPS.length], runner.state);
  };
  const frame = (t: number) => {
    if (stopped) return;
    handle = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t;
    if (busy()) { away = true; return; } // an online match has the stage
    if (away) { away = false; begin(); }
    if (!calm) runner.advance(dt, (events) => theatre.afterTick(runner.state, events));
    theatre.frame(runner.state, runner.alpha, dt);
    if (runner.state.phase === 'over' || runner.state.duel) begin();
  };
  begin();
  handle = requestAnimationFrame((t) => { last = t; frame(t); });
  const off = stage.onResize(() => { if (!busy()) theatre.resize(stage.width, stage.height, 20, 24); });
  return () => { stopped = true; cancelAnimationFrame(handle); off(); };
}
