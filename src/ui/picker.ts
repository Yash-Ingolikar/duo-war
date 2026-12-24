/** The tray at the bottom of a match: pick the next army. Prices are 1 or 4, so there is nothing to work out. */
import type { LocalPlayer } from '../match/local.ts';
import { NO_BUFF, ROUNDS, SEGMENTS, TROOPS, TYPES, armySize, beats, coinsFor, visibleBuffs, buffFor } from '../rules/index.ts';
import { other, type MatchState } from '../sim/index.ts';
import { play } from '../audio/index.ts';
import { TYPE_COLORS } from '../view/look.ts';
import { advise, fillArmy, groupOf, typeNames } from './advice.ts';
import { h, setText } from './dom.ts';
import { troopPicture } from './portrait.ts';
import { stage } from './stage.ts';

const HOLD_MS = 330;
const REPEAT_MS = 85;
const SWIPE = 22;

export class Picker {
  readonly el: HTMLElement;
  private readonly cards: { el: HTMLElement; count: HTMLElement; live: HTMLElement }[] = [];
  private readonly types: HTMLElement[] = [];
  private readonly groups: HTMLElement[] = [];
  private readonly tabs: HTMLElement[] = [];
  private readonly forRound = h('b', { class: 'for' });
  private readonly boost = h('span', { class: 'boost' });
  private readonly coins = h('span', { class: 'coins' });
  private readonly hint = h('div', { class: 'hint', 'aria-live': 'polite' });
  private readonly fill = h('button', { class: 'fill', onclick: () => this.fillUp() }, 'Fill for me');
  private readonly again = h('button', { onclick: () => this.repeat() }, 'Same again');
  private readonly undo = h('button', { onclick: () => this.takeBack() }, 'Undo');
  private readonly clear = h('button', { onclick: () => this.empty() }, 'Clear');
  private readonly ready = h('button', { class: 'ready', onclick: () => { this.player.ready(); this.saidReady = true; play('tap'); this.refresh(); } }, 'Launch now');
  private tab = 0;
  private round = -1;
  private history: number[] = [];
  private tipUntil = 0;
  private saidReady = false;
  private stopHold: (() => void) | null = null;

  /** `state` is a function because an online match may swap the whole object. */
  constructor(private readonly state: () => MatchState, private readonly player: LocalPlayer, private readonly onPick: (id: number) => void, power: HTMLElement) {
    const group = h('div', { class: 'groups' });
    SEGMENTS.forEach((name, s) => {
      const types = [0, 1, 2, 3, 4].map((i) => this.typeBox(s * 5 + i));
      const el = h('div', { class: 'group', 'data-name': name }, ...types);
      this.groups.push(el); group.append(el);
      const tab = h('button', { onclick: () => { this.tab = s; this.showTab(); play('tap'); } }, h('span', {}, name), h('i', {}));
      this.tabs.push(tab);
    });
    this.el = h('div', { class: 'dock' },
      this.hint,
      h('div', { class: 'tray' }, this.forRound, this.boost, h('span', { class: 'grow' }), this.coins, this.fill, this.again, this.undo, this.clear, this.ready),
      h('div', { class: 'shelf' }, h('div', { class: 'tabs' }, ...this.tabs), group, power));
    this.showTab();
  }

  private typeBox(type: number): HTMLElement {
    const el = h('div', { class: 'type', style: `--c:${TYPE_COLORS[type]}` },
      h('b', {}, TYPES[type]), h('small', {}, `beats ${TYPES[beats(type)]}`),
      h('div', { class: 'pair' }, this.card(type * 2), this.card(type * 2 + 1)));
    this.types[type] = el;
    return el;
  }

  private card(id: number): HTMLElement {
    const t = TROOPS[id];
    const count = h('s', {}); const live = h('em', {});
    const el = h('button', { class: `card${t.big ? ' big' : ''}`, 'aria-label': `${t.name}, ${t.cost} coin${t.cost > 1 ? 's' : ''}`, title: `${t.name}: ${t.abilityText}` },
      troopPicture(id, 60, 52, this.player.side), h('small', { class: t.name.length > 13 ? 'long' : '' }, t.name), h('u', {}, String(t.cost)), count, live);
    this.cards[id] = { el, count, live };
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); });
    el.addEventListener('pointerdown', (e) => this.press(e, id));
    el.addEventListener('click', (e) => { if (e.detail === 0) this.add(id, false); }); // keyboard
    return el;
  }

  private press(e: PointerEvent, id: number): void {
    e.preventDefault();
    this.stopHold?.();
    if (e.button === 2) { this.remove(id); return; }
    const added = this.add(id, false);
    let timer = setTimeout(function again(this: Picker) {
      if (!this.add(id, true)) return;
      timer = setTimeout(again.bind(this), REPEAT_MS);
    }.bind(this), HOLD_MS);
    const { clientX, clientY, pointerId } = e;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== pointerId) return;
      const d = stage.moved(m.clientX - clientX, m.clientY - clientY);
      if (d.y > SWIPE) { stop(); if (added) this.remove(id, true); this.remove(id); } // swiping down takes one away
      else if (Math.abs(d.x) > SWIPE * 2) stop();
    };
    const up = (m: PointerEvent) => { if (m.pointerId === pointerId) stop(); };
    const stop = this.stopHold = () => { clearTimeout(timer); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); this.stopHold = null; };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  private add(id: number, held: boolean): boolean {
    const r = this.player.add(this.state(), id);
    const t = TROOPS[id];
    if (r === 'ok') {
      this.history.push(id); play('tap'); this.onPick(id);
      if (!held) this.tip(`<b>${t.name}</b> (${TYPES[t.type]}). ${t.abilityText}`);
    } else if (!held) {
      play('no');
      this.tip(r === 'no-coins' ? this.player.coinsLeft(this.state()) ? `${t.name} costs ${t.cost}. Swipe down or right-click a card to take one back.` : 'All coins are spent. Swipe down or right-click a card to take one back.'
        : r === 'full' ? 'The field is full: 100 troops is the most.' : 'Picking is closed for a moment.');
    }
    this.refresh();
    return r === 'ok';
  }
  private remove(id: number, quiet = false): void {
    if (!this.player.remove(id)) return;
    const i = this.history.lastIndexOf(id);
    if (i >= 0) this.history.splice(i, 1);
    if (!quiet) play('undo');
    this.refresh();
  }
  private takeBack(): void { const id = this.history.at(-1); if (id !== undefined) this.remove(id); }
  private empty(): void { this.player.clear(); this.history = []; play('undo'); this.refresh(); }
  private repeat(): void {
    if (!this.player.canPick(this.state())) return;
    this.player.repeat(this.state());
    this.noteAll(); play('tap'); this.refresh();
  }
  private fillUp(): void {
    const s = this.state();
    if (!this.player.canPick(s)) return;
    const picks = fillArmy(s, this.player.side, this.player.army, this.player.slotsLeft(s));
    for (const id of picks) if (this.player.add(s, id) === 'ok') { this.history.push(id); this.onPick(id); }
    if (picks.length) { this.tab = groupOf(picks[0]); this.showTab(); }
    play('tap'); this.refresh();
  }
  private noteAll(): void { this.history = this.player.army.flatMap((n, id) => { if (n) this.onPick(id); return new Array<number>(n).fill(id); }); }

  private tip(html: string): void { this.hint.innerHTML = html; this.hint.dataset.text = ''; this.hint.classList.add('tip'); this.tipUntil = performance.now() + 2200; }
  private showTab(): void {
    this.groups.forEach((g, i) => g.classList.toggle('open', i === this.tab));
    this.tabs.forEach((t, i) => t.classList.toggle('open', i === this.tab));
  }

  refresh(): void {
    const s = this.state(); const me = this.player.side; const p = this.player;
    const can = p.canPick(s); const next = s.round + 1;
    if (s.round !== this.round) {
      this.round = s.round;
      this.noteAll();
      const b = next <= ROUNDS ? buffFor(s.buffs, next) : NO_BUFF;
      if (b !== NO_BUFF) { this.tab = b; this.showTab(); }
    }
    const last = s.round >= ROUNDS;
    const left = last ? 0 : p.coinsLeft(s);
    const chosen = armySize(p.army);
    setText(this.forRound, last ? 'Last round. The hero duel is next.' : `Army for round ${next}`);
    const buff = last ? NO_BUFF : buffFor(s.buffs, next);
    const seen = visibleBuffs(s.buffs, Math.max(1, s.round));
    // Only the buff after the current one is public. It is either the next round's or a later one.
    const after = seen.next !== NO_BUFF && seen.nextFrom > next ? `${SEGMENTS[seen.next]} from round ${seen.nextFrom}` : '';
    setText(this.boost, buff === NO_BUFF ? after && `Boost: ${after}` : `${SEGMENTS[buff]} boost${after && `, then ${after}`}`);
    this.boost.className = `boost${buff === NO_BUFF ? ' none' : ''}`;
    this.coins.hidden = last;
    setText(this.coins, `${left} of ${last ? 0 : coinsFor(next)}`);
    this.fill.disabled = !can || left <= 0;
    this.undo.disabled = this.clear.disabled = !chosen;
    this.again.hidden = !armySize(s.lastArmy[me]);
    this.again.disabled = !can;
    this.ready.hidden = s.phase !== 'prepare';
    this.ready.disabled = s.ready[me] || this.saidReady;
    setText(this.ready, s.ready[me] || this.saidReady ? 'Waiting…' : 'Launch now');

    const live = [new Array<number>(30).fill(0), new Array<number>(30).fill(0)];
    for (const side of [0, 1] as const) for (const u of s.troops[side]) live[side][u.def]++;
    const { main, good, bad } = advise(s, me);
    this.types.forEach((e, i) => { e.classList.toggle('good', can && good.includes(i)); e.classList.toggle('bad', can && bad.includes(i)); });
    this.groups.forEach((g, i) => g.classList.toggle('boosted', i === buff));
    this.tabs.forEach((t, i) => {
      t.classList.toggle('boosted', i === buff);
      t.classList.toggle('good', can && good.some((g) => Math.trunc(g / 5) === i));
      const n = p.army.slice(i * 10, i * 10 + 10).reduce((a, b) => a + b, 0);
      setText(t.lastElementChild!, n ? String(n) : '');
    });
    this.cards.forEach((c, id) => {
      const n = p.army[id];
      c.count.hidden = !n; setText(c.count, String(n));
      const [mine, theirs] = [live[me][id], live[other(me)][id]];
      const text = `${mine}/${theirs}`;
      if (c.live.dataset.n !== text) {
        c.live.dataset.n = text;
        c.live.replaceChildren(...(mine ? [h('b', { class: `t${me}` }, String(mine))] : []), ...(theirs ? [h('b', { class: `t${other(me)}` }, String(theirs))] : []));
      }
      c.el.classList.toggle('dim', !can || (left < TROOPS[id].cost && !n));
    });
    if (performance.now() > this.tipUntil) {
      this.hint.classList.remove('tip');
      const text = last ? '' : !can ? 'Picking is closed. Your army is on its way.' : !left ? 'All coins spent. Your army launches when the timer ends.'
        : main.length ? `Enemy has mostly <b>${typeNames(main)}</b>. Good now: <em>${typeNames(good)}</em>.`
          : s.round ? 'No enemies on the field. Pick anything, or tap Fill for me.' : 'Tap characters to spend your coins, or tap Fill for me.';
      if (this.hint.dataset.text !== text) { this.hint.dataset.text = text; this.hint.innerHTML = text; }
      this.hint.hidden = !text;
    } else this.hint.hidden = false;
  }

  dispose(): void { this.stopHold?.(); this.el.remove(); }
}
