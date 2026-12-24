/** Everything drawn behind the buttons: background, battle and duel. There is one, and every match reuses its drawings. */
import type { ArtKit, MapId } from '../art/kit.ts';
import { TROOPS } from '../rules/index.ts';
import { SIDES, type BattleEvent, type MatchState } from '../sim/index.ts';
import { Backdrop } from './backdrop.ts';
import { BattleView } from './battle-view.ts';
import { DuelView } from './duel-view.ts';

export class Theatre {
  readonly battle: BattleView;
  private backdrop: Backdrop | null = null;
  private duel: DuelView | null = null;
  private duelling = false;
  private size = { w: 0, h: 0, head: 0, dock: 0 };
  private seconds = 0;
  private readonly behind = document.createElement('div');
  private readonly middle = document.createElement('div');
  private readonly before = document.createElement('div');

  constructor(private readonly kit: ArtKit) { this.battle = new BattleView(kit); }

  async start(host: HTMLElement): Promise<void> {
    host.append(this.behind, this.middle, this.before);
    await this.battle.start(this.middle);
  }

  /** Sets the stage for a match, or for the one playing behind the menu. */
  open(map: MapId, state: MatchState): void {
    this.behind.replaceChildren(); this.before.replaceChildren();
    this.duel?.canvas.remove();
    this.backdrop = new Backdrop(this.kit, map, this.behind, this.before);
    this.duel = new DuelView(this.kit, map, this.backdrop, this.middle);
    this.duelling = false;
    this.battle.reset();
    this.battle.app.canvas.hidden = false; this.duel.canvas.hidden = true;
    const { w, h, head, dock } = this.size;
    if (w) this.resize(w, h, head, dock);
    for (const s of SIDES) this.battle.baker.want('hero', state.heroes[s].hero, s, ['attack', 'hit', 'power']);
    this.sync(state);
    this.battle.afterTick(state, []);
  }

  resize(w: number, h: number, head: number, dock: number): void {
    this.size = { w, h, head, dock };
    this.battle.resize(w, h, head, dock);
    this.backdrop?.resize(w, h);
    this.duel?.resize(w, h);
    this.scene();
  }
  private buff = -1;
  private scene(): void {
    if (this.duelling) this.backdrop?.show({ kind: 'duel', buff: -1, horizon: this.duel!.floor(this.size.h) });
    else this.backdrop?.show({ kind: 'battle', buff: this.buff, horizon: this.battle.horizon });
  }

  private sync(state: MatchState): void {
    const duelling = state.duel !== null;
    if (duelling === this.duelling && state.buff === this.buff) return;
    if (duelling && !this.duelling) { this.duel!.begin(state); this.battle.reset(); }
    if (!duelling && this.duelling) this.duel!.clear();
    this.duelling = duelling; this.buff = state.buff;
    this.battle.app.canvas.hidden = duelling; this.duel!.canvas.hidden = !duelling;
    this.scene();
  }

  afterTick(state: MatchState, events: BattleEvent[]): void {
    this.sync(state);
    if (this.duelling) this.duel!.afterTick(state, events);
    else this.battle.afterTick(state, events);
  }

  frame(state: MatchState, alpha: number, dt: number): void {
    this.seconds += dt;
    this.sync(state);
    if (this.duelling) this.duel!.frame(state, alpha, dt);
    else this.battle.frame(state, alpha, dt);
    this.backdrop?.frame(this.seconds);
  }

  /** Draws a character's moves ahead of time, so the launch doesn't stutter. */
  prepare(id: number, side: 0 | 1): void { this.battle.baker.want('troop', id, side); }
  /** The rival's army is hidden, so only the walk of everyone who might come is made ready. */
  prepareRival(side: 0 | 1): void { for (const t of TROOPS) this.battle.baker.want('troop', t.id, side, ['walk']); }
}
