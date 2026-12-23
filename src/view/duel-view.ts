/** Draws the hero duel on a plain canvas: only two fighters, so every frame is drawn fresh and stays sharp when the camera is close. */
import type { ArtKit, Ctx, HeroClip, MapId } from '../art/kit.ts';
import { ARENA_LIGHT, arenaScale } from '../art/scenery/index.ts';
import { DUEL, HEROES } from '../rules/index.ts';
import { SIDES, isRolling, other, type BattleEvent, type MatchState, type Side } from '../sim/index.ts';
import type { Backdrop } from './backdrop.ts';
import { INK, TEAM, calm, pixelRatio } from './look.ts';

interface Look { x: number; y: number; oldX: number; oldY: number; attack: number; attacks: number; hurt: number; walk: number; ghosts: { x: number; y: number; age: number; clip: HeroClip; t: number; face: number }[]; clip: HeroClip; t: number }
interface Bit { kind: 'star' | 'ring' | 'arc' | 'dust' | 'chip' | 'word' | 'pillar' | 'line'; x: number; y: number; age: number; life: number; size: number; color: string; vx: number; vy: number; g: number; turn: number; face: number; text: string }

const HERO_UNITS = 300;
/** Drawn heights are stretched so a jump clears what it should clear in the picture too. */
const LIFT = 1.25;
/** Heroes are drawn at least this many milli-steps apart, so two fighters up close don't cover each other. */
const ELBOW = 3_300;
const SPECIAL_COLOR = ['#ff5a4a', '#b98bff', '#ffd23c', '#8fe9ff'];

export class DuelView {
  readonly canvas = document.createElement('canvas');
  private w = 0; private h = 0; private ground = 0; private step = 20; private hero = 0.45;
  private looks: [Look, Look] = [this.fresh(), this.fresh()];
  private bits: Bit[] = [];
  private time = 0; private shake = 0; private flash = 0; private flashColor = '#fff'; private hold = 0;
  private zoom = 1; private lookAt = 0;

  constructor(private readonly kit: ArtKit, private readonly map: MapId, private readonly backdrop: Backdrop, host: HTMLElement) {
    this.canvas.className = 'duel';
    host.append(this.canvas);
  }
  private fresh(): Look { return { x: 0, y: 0, oldX: 0, oldY: 0, attack: 99, attacks: 0, hurt: 9, walk: 0, ghosts: [], clip: 'idle', t: 0 }; }

  resize(w: number, h: number): void {
    this.w = w; this.h = h;
    const r = pixelRatio();
    this.canvas.width = w * r; this.canvas.height = h * r;
    this.ground = this.floor(h);
    this.step = (w * 0.96) / 40;
    this.hero = arenaScale(w, this.ground);
  }
  floor = (h: number) => Math.round(h * 0.745);

  begin(state: MatchState): void {
    this.looks = [this.fresh(), this.fresh()];
    this.bits = []; this.zoom = 1; this.lookAt = 0; this.shake = this.flash = this.hold = 0;
    state.duel!.fighters.forEach((f, i) => { const l = this.looks[i]; l.x = l.oldX = f.x; l.y = l.oldY = f.y; l.attacks = f.attacks; });
  }

  private add(kind: Bit['kind'], x: number, y: number, o: Partial<Bit> = {}): void {
    if (this.bits.length < 120) this.bits.push({ kind, x, y, age: 0, life: 0.35, size: 1, color: '#fff', vx: 0, vy: 0, g: 0, turn: Math.random() * 6, face: 1, text: '', ...o });
  }
  private dust(x: number, n: number, spread: number): void { for (let i = 0; i < (calm ? 1 : n); i++) this.add('dust', x, 0, { vx: (Math.random() - 0.5) * spread, vy: -Math.random() * 60, life: 0.45, size: 0.6 + Math.random() * 0.7 }); }

  afterTick(state: MatchState, events: BattleEvent[]): void {
    const d = state.duel;
    if (!d) return;
    for (const s of SIDES) {
      const f = d.fighters[s]; const l = this.looks[s];
      l.oldX = l.x; l.oldY = l.y; l.x = f.x; l.y = f.y;
      if (f.attacks !== l.attacks) { l.attacks = f.attacks; l.attack = 0; } else l.attack++;
      if (Math.abs(l.x - l.oldX) > 5_000) l.oldX = l.x; // a teleport is not a slide
      const speed = Math.abs(l.x - l.oldX);
      if (speed > 350 && d.tick % 3 === 0) l.ghosts.push({ x: l.oldX, y: l.oldY, age: 0, clip: l.clip, t: l.t, face: f.facing });
    }
    for (const e of events) {
      if (!('side' in e)) { if (e.type === 'duel-overtime') this.word('Double damage!', 0, 2.2); continue; }
      const me = d.fighters[e.side]; const foe = d.fighters[other(e.side)]; const hero = state.heroes[e.side].hero;
      const X = me.x; const Y = me.y;
      if (e.type === 'duel-hit') {
        const at = Y + 2_600;
        const away = foe.x < X ? 1 : -1;
        if (e.blocked || e.shielded) {
          this.add('ring', X - away * 900, at, { color: e.shielded ? '#8fe9ff' : '#fff', size: 0.9, life: 0.25 });
          for (let i = 0; i < 5; i++) this.add('chip', X - away * 900, at, { vx: -away * Math.random() * 300, vy: -Math.random() * 260, g: 900, color: '#fff6c9', life: 0.3 });
        } else {
          this.looks[e.side].hurt = 0;
          this.add('star', X, at, { size: e.heavy ? 2.3 : 1.15, color: e.heavy ? '#ffb02e' : '#fff', life: e.heavy ? 0.34 : 0.22 });
          for (let i = 0; i < (e.heavy ? 12 : 5); i++) this.add('chip', X, at, { vx: away * (80 + Math.random() * 420), vy: -Math.random() * 420 + 80, g: 900, color: i % 2 ? '#ffb02e' : '#fff', life: 0.45 });
          if (e.heavy) { this.jolt(12); this.hold = calm ? 0 : 0.08; this.dust(X, 6, 260); } else this.jolt(3.5);
        }
        if (e.damage > 0) this.add('word', X, at + 1_500, { text: String(e.damage), size: e.heavy ? 1.6 : 1, color: e.heavy ? '#ffd23c' : '#fff', vy: -90, life: 0.7, turn: 0 });
      } else if (e.type === 'duel-swing') this.add('arc', X + me.facing * 1_500, Y + 2_500, { face: me.facing, color: hero === 1 ? '#d8baff' : '#fff', size: hero === 1 ? 0.85 : 1.1, life: 0.16, turn: (Math.random() - 0.5) * 0.7 });
      else if (e.type === 'duel-special') { this.add('ring', X, Y + 2_400, { color: SPECIAL_COLOR[hero], size: 1.5, life: 0.35 }); this.dust(X, 4, 160); } else if (e.type === 'duel-teleport') { for (const x of [e.fromX, X]) for (let i = 0; i < 7; i++) this.add('dust', x, 1_500 + Math.random() * 2_500, { color: '#7b5fc0', vx: (Math.random() - 0.5) * 160, vy: -40, size: 1.2, life: 0.5 }); } else if (e.type === 'duel-jump') this.dust(X, 4, 180);
      else if (e.type === 'duel-shot' && e.kind !== 'power') this.add('star', X + me.facing * 1_300, Y + 2_300, { size: 0.7, color: SPECIAL_COLOR[hero], life: 0.12 });
      else if (e.type === 'duel-guard-break') this.word('Guard broken', X, 0.8);
      else if (e.type === 'power-strike') { this.flash = 0.9; this.flashColor = SPECIAL_COLOR[hero]; this.jolt(16); this.dust(X, 10, 420); }
    }
    for (const s of SIDES) { const f = d.fighters[s]; if (state.heroes[s].hero === 3 && f.action === 'special' && f.actionTick === 14) { for (let i = 0; i < 6; i++) this.add('pillar', f.x + f.facing * (1_300 + i * 850), 0, { size: 1.25 - i * 0.12, color: '#bff3ff', life: 0.5, face: f.facing }); this.jolt(8); } }
  }
  private word(text: string, x: number, life: number): void { this.add('word', x, 6_400, { text, size: 1.3, life, vy: -12, color: '#ffe14d', turn: 0 }); }
  private jolt(n: number): void { if (!calm) this.shake = Math.max(this.shake, n); }

  private pose(state: MatchState, s: Side, dt: number, seconds: number): void {
    const f = state.duel!.fighters[s]; const l = this.looks[s]; const id = state.heroes[s].hero; const spec = HEROES[id].duel;
    const clipOf = (c: HeroClip) => this.kit.heroClip(id, c);
    const speed = l.x - l.oldX;
    l.hurt += dt;
    const set = (clip: HeroClip, t: number) => { l.clip = clip; l.t = Math.max(0, Math.min(0.999, t)); };
    if (state.phase === 'over') { const won = state.winner === s; const c = clipOf(won ? 'victory' : 'fall'); this.over += dt / 2; return set(state.winner === 2 || !won ? 'fall' : 'victory', state.winner === 2 || !won ? Math.min(0.62, this.over / c.seconds) : (this.over / c.seconds) % 1); }
    if (state.duel!.tick < DUEL.introTicks) return set('idle', (seconds / clipOf('idle').seconds) % 1);
    if (f.stun > 0 || (l.hurt < 0.22 && f.action === 'none' && l.attack > spec.windup)) return set('hit', f.stun > 0 ? Math.max(0.15, 1 - f.stun / 26) : l.hurt / 0.22);
    if (f.action === 'power') { const c = clipOf('power'); const hit = c.impact ?? 0.5; return set('power', f.actionTick < DUEL.powerWindup ? (f.actionTick / DUEL.powerWindup) * hit : hit + ((f.actionTick - DUEL.powerWindup) / (DUEL.powerTicks - DUEL.powerWindup)) * (1 - hit)); }
    if (f.action === 'special') return set('special', f.actionTick / spec.special.ticks);
    const attack = clipOf('attack'); const hit = attack.impact ?? 0.5; const rest = Math.max(spec.windup + 6, spec.interval);
    if (l.attack < rest && (f.action === 'attack' || Math.abs(speed) < 40 || l.attack < spec.windup + 9)) return set('attack', l.attack < spec.windup ? hit * (0.35 + (0.65 * l.attack) / spec.windup) : hit + ((l.attack - spec.windup) / (rest - spec.windup)) * (1 - hit));
    if (f.blocking) return set('defend', 0.6);
    if (f.y > 0) return set('jump', 0.5 - f.vy / (2 * DUEL.jumpSpeed));
    if (Math.abs(speed) > 25) { const c = clipOf('walk'); l.walk += (dt / c.seconds) * Math.max(0.8, spec.speed / 95) * (Math.sign(speed) === f.facing ? 1 : -1); return set('walk', ((l.walk % 1) + 1) % 1); }
    set('idle', (seconds / clipOf('idle').seconds) % 1);
  }
  private over = 0;

  frame(state: MatchState, alpha: number, dt: number): void {
    const d = state.duel; if (!d) return;
    if (state.phase !== 'over') this.over = 0;
    this.time += dt;
    if (this.hold > 0) { this.hold -= dt; return; } // a split-second freeze on the heaviest hits
    const ctx = this.canvas.getContext('2d')!;
    const r = pixelRatio(); const { w, h, ground } = this;
    const at = SIDES.map((s) => { const l = this.looks[s]; const k = Math.min(1, alpha); return { x: l.oldX + (l.x - l.oldX) * k, y: l.oldY + (l.y - l.oldY) * k }; });
    const near = at[1].x - at[0].x;
    if (Math.abs(near) < ELBOW) {
      const level = Math.max(0, 1 - Math.abs(at[0].y - at[1].y) / 2_500);
      const push = ((ELBOW - Math.abs(near)) / 2) * level * (near === 0 ? d.fighters[0].facing : Math.sign(near));
      at[0].x -= push; at[1].x += push;
    }
    // Camera: close when the heroes are close.
    const gap = Math.abs(at[0].x - at[1].x) / 1000;
    const top = Math.max(at[0].y, at[1].y);
    const room = (ground - 58) / (this.hero * 285 + (top / 1000) * this.step * LIFT); // keeps a jumping hero's head on screen
    const want = Math.max(1, Math.min(1.38, 40 / (gap + 19), room));
    const ease = 1 - Math.pow(0.04, dt);
    this.zoom += (want - this.zoom) * (want < this.zoom ? 1 - Math.pow(0.0004, dt) : ease);
    const slack = (w / 2) * (1 - 1 / this.zoom);
    const mid = Math.max(-slack, Math.min(slack, ((at[0].x + at[1].x) / 2000) * this.step));
    this.lookAt += (mid - this.lookAt) * ease;
    this.lookAt = Math.max(-slack, Math.min(slack, this.lookAt)); // never past the edge of the painting
    this.shake *= Math.pow(0.002, dt);
    const jx = this.shake > 0.3 ? Math.sin(this.time * 77) * this.shake : 0; const jy = this.shake > 0.3 ? Math.cos(this.time * 61) * this.shake * 0.5 : 0;
    const z = this.zoom;
    const ox = w / 2 - (w / 2 + this.lookAt) * z + jx; const oy = ground - ground * z + jy;
    this.backdrop.camera(ox, oy, z);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(r * z, 0, 0, r * z, r * ox, r * oy);
    const X = (x: number) => w / 2 + (x / 1000) * this.step; const Y = (y: number) => ground - (y / 1000) * this.step * LIFT;

    for (const s of SIDES) this.pose(state, s, dt, this.time);
    for (const s of SIDES) { // shadow and team ring
      const u = this.hero * HERO_UNITS; const k = 1 / (1 + at[s].y / 4_000);
      ctx.beginPath(); ctx.ellipse(X(at[s].x), ground + 3, u * 0.26 * k, u * 0.045 * k, 0, 0, 7); ctx.fillStyle = ARENA_LIGHT[this.map].shadow; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.ellipse(X(at[s].x), ground + 3, u * 0.3, u * 0.055, 0, 0, 7); ctx.lineWidth = 2.5; ctx.strokeStyle = TEAM[s]; ctx.stroke();
    }
    const order = SIDES.slice().sort((a, b) => Number(d.fighters[a].action !== 'none') - Number(d.fighters[b].action !== 'none'));
    for (const s of order) {
      const f = d.fighters[s]; const l = this.looks[s]; const id = state.heroes[s].hero;
      l.ghosts = l.ghosts.filter((g) => (g.age += dt) < 0.22);
      for (const g of l.ghosts) { ctx.globalAlpha = 0.35 * (1 - g.age / 0.22); this.figure(ctx, s, id, g.clip, g.t, X(g.x), Y(g.y), g.face); }
      ctx.globalAlpha = 1;
      const roll = isRolling(f, id);
      if (roll) ctx.globalAlpha = 0.75;
      if (!(id === 1 && f.action === 'special' && f.actionTick >= 5 && f.actionTick < 9)) this.figure(ctx, s, id, l.clip, l.t, X(at[s].x), Y(at[s].y), f.facing);
      ctx.globalAlpha = 1;
      if (f.blocking) { ctx.beginPath(); ctx.arc(X(at[s].x) + f.facing * this.hero * 40, Y(at[s].y) - this.hero * 140, this.hero * 120, f.facing > 0 ? -1.2 : Math.PI - 1.2, f.facing > 0 ? 1.2 : Math.PI + 1.2); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffffcc'; ctx.stroke(); }
      if (f.shield > 0 && d.tick >= DUEL.introTicks - 60 && state.phase === 'duel') {
        const left = DUEL.introTicks + DUEL.shieldTicks - d.tick; const x = X(at[s].x); const y = Y(at[s].y) - this.hero * 145;
        ctx.globalAlpha = left < 120 && d.tick % 16 < 8 ? 0.25 : 0.3 + (0.5 * f.shield) / DUEL.shield;
        ctx.beginPath(); ctx.ellipse(x, y, this.hero * 112, this.hero * 165, 0, 0, 7); ctx.fillStyle = '#7fe3ff1f'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#d6f6ff'; ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (f.guard < DUEL.guardMax && state.phase === 'duel') { const bw = this.hero * 150; const x = X(at[s].x) - bw / 2; ctx.fillStyle = INK; ctx.fillRect(x - 1, ground + 12, bw + 2, 7); ctx.fillStyle = f.guardBroken ? '#ff6a5a' : '#fff'; ctx.fillRect(x, ground + 13, (bw * f.guard) / DUEL.guardMax, 5); }
    }
    for (const p of d.shots) {
      ctx.save();
      const wave = p.kind === 'power';
      ctx.translate(X(p.x + p.vx * alpha), wave ? ground : Y(p.y) - this.hero * 30);
      const k = this.hero * (wave ? 1.1 : p.kind === 'bullet' ? 1 : 1.35);
      ctx.scale(Math.sign(p.vx) * k, k);
      this.kit.drawDuelShot(ctx, p.kind, state.heroes[p.from].hero, (this.time * 3) % 1);
      ctx.restore();
    }
    this.bits = this.bits.filter((b) => this.bit(ctx, b, dt, X, Y));
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 2.4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = this.flash * 0.75; ctx.fillStyle = this.flashColor; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); ctx.globalAlpha = 1; }
    void h;
  }

  private figure(ctx: Ctx, side: Side, id: 0 | 1 | 2 | 3, clip: HeroClip, t: number, x: number, y: number, face: number): void {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * this.hero, this.hero);
    this.kit.drawHero(ctx, id, clip, t, side);
    ctx.restore();
  }

  private bit(ctx: Ctx, b: Bit, dt: number, X: (n: number) => number, Y: (n: number) => number): boolean {
    b.age += dt;
    if (b.age >= b.life) return false;
    const k = b.age / b.life; const u = this.hero * 100 * b.size;
    b.vy += b.g * dt;
    const x = X(b.x) + b.vx * b.age * this.hero * 2; const y = Y(b.y) + (b.vy * b.age) * this.hero * 2;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.fillStyle = b.color;
    if (b.kind === 'star') { ctx.rotate(b.turn); ctx.globalAlpha = k < 0.6 ? 1 : (1 - k) * 2.5; const q = u * (0.7 + k * 0.6); ctx.beginPath(); for (let i = 0; i < 18; i++) { const a = (i * Math.PI) / 9; const m = i % 2 ? q * 0.45 : q; ctx.lineTo(Math.cos(a) * m, Math.sin(a) * m); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }
    if (b.kind === 'ring') { ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(0, 0, u * (0.5 + k * 0.8), 0, 7); ctx.lineWidth = 9; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = b.color; ctx.stroke(); }
    if (b.kind === 'arc') { ctx.scale(b.face, 1); ctx.rotate(b.turn); ctx.globalAlpha = 1 - k * k; ctx.beginPath(); ctx.arc(-u * 0.4, 0, u * 1.5, -1.15, 0.95); ctx.quadraticCurveTo(u * 0.75, 0, -u * 0.4 + Math.cos(-1.15) * u * 1.5, Math.sin(-1.15) * u * 1.5); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); }
    if (b.kind === 'dust') { ctx.globalAlpha = (1 - k) * 0.85; ctx.beginPath(); ctx.arc(0, 0, u * 0.22 * (1 + k), 0, 7); ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke(); }
    if (b.kind === 'chip') { ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(0, 0, u * 0.07, 0, 7); ctx.fill(); }
    if (b.kind === 'pillar') { const q = Math.min(1, k * 7) * (k > 0.7 ? (1 - k) / 0.3 : 1); ctx.beginPath(); ctx.moveTo(-u * 0.3, 0); ctx.lineTo(b.face * u * 0.25 - u * 0.1, -u * 2.1 * q); ctx.lineTo(b.face * u * 0.25 + u * 0.12, -u * 1.7 * q); ctx.lineTo(u * 0.32, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }
    if (b.kind === 'word') { ctx.globalAlpha = k < 0.6 ? 1 : (1 - k) * 2.5; ctx.font = `${Math.max(16, u * 0.42)}px Modak, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = u * 0.1 + 3; ctx.strokeText(b.text, 0, 0); ctx.fillText(b.text, 0, 0); }
    ctx.restore();
    return true;
  }
  clear(): void { this.canvas.getContext('2d')!.clearRect(0, 0, this.canvas.width, this.canvas.height); this.backdrop.camera(0, 0, 1); }
}
