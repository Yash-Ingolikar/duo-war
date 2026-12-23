/** Draws the troop battle. It reads the match and never changes it, so it may use time and chance freely. */
import 'pixi.js/unsafe-eval'; // despite the name: lets PixiJS run on pages that forbid building code from text
import { Application, Container, Sprite, Texture } from 'pixi.js';
import type { ArtKit, HeroClip } from '../art/kit.ts';
import { FIELD_HALF_DEPTH, FIELD_HALF_LENGTH, HERO_X, SAFE_AREA, TICKS_PER_SECOND, TROOPS, segmentOf } from '../rules/index.ts';
import { SIDES, other, type BattleEvent, type MatchState, type Side, type Troop } from '../sim/index.ts';
import { Baker, type Strip } from './baker.ts';
import { Effects } from './effects.ts';
import { INK, TEAM, calm, canvas, pixelRatio } from './look.ts';

interface Actor {
  side: Side; def: number;
  body: Sprite; disc: Sprite; bar: Sprite | null; fill: Sprite | null; star: Sprite | null;
  x: number; y: number; oldX: number; oldY: number; moving: boolean;
  hp: number; cooldown: number; interval: number; attacks: number;
  attackAge: number; hurtAge: number; phase: number; stun: boolean; slow: boolean; seen: number;
  /** A small personal offset, so troops on the same spot don't hide each other. */
  shiftX: number; shiftY: number;
}
interface Leaver { body: Sprite; strip: Strip; age: number; life: number; exit: string; side: Side; vx: number; vy: number; size: number; def: number; puffed: boolean }
interface HeroActor { body: Sprite; clip: HeroClip; age: number; aim: number }

const CHEST = 0.45; // where blows land, as a share of a person's height

export class BattleView {
  readonly app = new Application();
  readonly baker: Baker;
  readonly fx = new Effects();
  /** Top of the ground, in CSS pixels. */
  horizon = 0;
  private world = new Container();
  private marks = new Container();
  private discs = new Container();
  private bodies = new Container();
  private bars = new Container();
  private air = new Container();
  private actors: [Map<number, Actor>, Map<number, Actor>] = [new Map(), new Map()];
  private heroes: HeroActor[] = [];
  private leavers: Leaver[] = [];
  private shots: Sprite[] = [];
  private shotFrames = new Map<number, Texture[]>();
  private w = 0; private h = 0;
  private stepX = 8; private stepY = 5; private midY = 200;
  /** Height of a grown person in CSS pixels. */
  person = 50;
  private time = 0; private shake = 0; private stamp = 0; private numberAt = 0;
  private ready = false;

  constructor(private readonly kit: ArtKit) { this.baker = new Baker(kit); }

  async start(host: HTMLElement): Promise<void> {
    await this.app.init({ backgroundAlpha: 0, antialias: false, autoStart: false, sharedTicker: false, resolution: pixelRatio(), autoDensity: true, preference: 'webgl', powerPreference: 'high-performance', width: 100, height: 100 });
    this.app.ticker.stop();
    this.app.canvas.className = 'battle';
    host.append(this.app.canvas);
    this.world.addChild(this.marks, this.discs, this.bodies, this.air, this.fx.layer, this.bars);
    this.app.stage.addChild(this.world);
    for (const s of SIDES) {
      const body = new Sprite(); this.bodies.addChild(body);
      this.heroes.push({ body, clip: 'idle', age: 0, aim: 0 });
      void s;
    }
    this.ready = true;
    if (this.w) this.resize(this.w, this.h, this.head, this.dock);
  }

  private head = 0; private dock = 0;
  /** `head` and `dock` are the heights covered by the bars at the top and bottom. */
  resize(w: number, h: number, head: number, dock: number): void {
    Object.assign(this, { w, h, head, dock });
    const room = h - head - dock;
    this.stepX = (w * 0.985) / ((2 * FIELD_HALF_LENGTH) / 1000);
    this.person = Math.min(this.stepX * 6.4, room * 0.3);
    const deep = Math.min(room - this.person * 1.05, this.stepX * 24 * 0.8);
    this.stepY = deep / ((2 * FIELD_HALF_DEPTH) / 1000 + 1.5);
    this.midY = h - dock - 8 - (this.stepY * FIELD_HALF_DEPTH) / 1000;
    this.horizon = Math.round(this.midY - (this.stepY * FIELD_HALF_DEPTH) / 1000 - this.person * 0.12);
    if (!this.ready) return;
    this.app.renderer.resize(w, h - (dock > 60 ? dock - 4 : 0)); // nothing is drawn behind the tray
    this.baker.setScale((this.person / this.kit.personHeight) * pixelRatio() * 1.08);
    this.shotFrames.clear();
    this.drawMarks();
  }

  private drawMarks(): void {
    this.marks.removeChildren().forEach((c) => c.destroy());
    const r = pixelRatio();
    for (const s of SIDES) {
      const rx = (SAFE_AREA / 1000) * this.stepX; const ry = (SAFE_AREA / 1000) * this.stepY * 0.86;
      const [c, x] = canvas((rx * 2 + 8) * r, (ry * 2 + 8) * r);
      x.scale(r, r); x.translate(rx + 4, ry + 4);
      x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fillStyle = TEAM[s]; x.globalAlpha = 0.16; x.fill();
      x.globalAlpha = 0.8; x.strokeStyle = TEAM[s]; x.lineWidth = 2.5; x.setLineDash([10, 8]); x.stroke();
      const spot = new Sprite(Texture.from(c)); spot.scale.set(1 / r); spot.anchor.set(0.5);
      spot.position.set(this.px(s ? HERO_X : -HERO_X, 0), this.midY);
      const [p, y] = canvas(this.person * 1.7 * r, this.person * 0.9 * r);
      const u = this.person; y.scale(r, r); y.translate(u * 0.85, u * 0.4);
      for (const [q, col, down] of [[0.76, INK, 0.12], [0.73, '#fff4dc', 0.07], [0.73, TEAM[s], 0], [0.56, '#ffb400', 0]] as const) { y.beginPath(); y.ellipse(0, down * u, q * u, q * u * 0.42, 0, 0, 7); y.fillStyle = col; y.fill(); }
      const stand = new Sprite(Texture.from(p)); stand.scale.set(1 / r); stand.anchor.set(0.5, 0.444); stand.position.copyFrom(spot.position);
      this.marks.addChild(spot, stand);
    }
  }

  private deep = (y: number) => 1 + (y / FIELD_HALF_DEPTH) * 0.07;
  /**
   * Fights happen near the middle row, so rows are drawn further apart there. Only the picture is stretched:
   * the battle itself is untouched.
   */
  private spread = (y: number) => { const k = Math.min(1, Math.abs(y) / FIELD_HALF_DEPTH); return Math.sign(y) * FIELD_HALF_DEPTH * (1 - Math.pow(1 - k, 1.75)); };
  px = (x: number, y: number) => this.w / 2 + (x / 1000) * this.stepX * (1 + (y / FIELD_HALF_DEPTH) * 0.02);
  py = (y: number) => this.midY + (this.spread(y) / 1000) * this.stepY;

  /** Takes in one tick: new places, then what happened. */
  afterTick(state: MatchState, events: BattleEvent[]): void {
    if (!this.ready) return;
    for (const e of events) this.happen(state, e);
    this.stamp++;
    for (const side of SIDES) {
      const cast = this.actors[side];
      for (const u of state.troops[side]) {
        const a = cast.get(u.id) ?? this.enter(side, u);
        a.oldX = a.x; a.oldY = a.y; a.x = u.x; a.y = u.y;
        a.moving = Math.abs(u.x - a.oldX) + Math.abs(u.y - a.oldY) > 90;
        a.hp = u.hp; a.cooldown = u.cooldown; a.attacks = u.attacks; a.seen = this.stamp;
        a.stun = u.stunUntil > state.tick; a.slow = u.slowUntil > state.tick;
      }
      for (const [id, a] of cast) if (a.seen !== this.stamp) { this.drop(a); cast.delete(id); }
    }
  }

  private enter(side: Side, u: Troop): Actor {
    const body = new Sprite();
    const disc = new Sprite(this.fx.tex.disc);
    disc.anchor.set(0.5); disc.tint = TEAM[side];
    this.bodies.addChild(body); this.discs.addChild(disc);
    const a: Actor = { side, def: u.def, body, disc, bar: null, fill: null, star: null, x: u.x, y: u.y, oldX: u.x, oldY: u.y, moving: true, hp: u.hp, cooldown: 0, interval: TROOPS[u.def].interval, attacks: 0, attackAge: 9, hurtAge: 9, phase: (u.id * 0.37) % 1, stun: false, slow: false, seen: 0, shiftX: ((u.id * 0.618) % 1 - 0.5) * 0.3, shiftY: ((u.id * 0.382) % 1 - 0.5) * 0.34 };
    this.actors[side].set(u.id, a);
    this.baker.want('troop', u.def, side, ['walk', 'attack', 'fall', 'idle'], true);
    return a;
  }
  private drop(a: Actor): void { a.body.destroy(); a.disc.destroy(); a.bar?.destroy(); a.fill?.destroy(); a.star?.destroy(); }

  /** Clears the field, for a new match or when it jumps to another moment. */
  reset(): void {
    for (const cast of this.actors) { for (const a of cast.values()) this.drop(a); cast.clear(); }
    for (const l of this.leavers) l.body.destroy();
    this.leavers = [];
    this.fx.clear();
    this.shake = 0;
    for (const s of this.shots) s.visible = false;
  }

  private happen(state: MatchState, e: BattleEvent): void {
    const u = this.person;
    if (e.type === 'attack') { const a = this.actors[e.side].get(e.troop); if (a) a.attackAge = 0; } else if (e.type === 'hit') {
      const a = this.actors[e.side].get(e.troop); if (a) a.hurtAge = 0;
      const x = this.px(e.x, e.y) + (Math.random() - 0.5) * u * 0.3; const y = this.py(e.y) - u * CHEST;
      if (e.kind === 'strong') {
        this.fx.add('burst', { x, y, size: u * 0.0125, tint: 0xff9a2e, life: 0.26, turn: Math.random() * 6, grow: 1.4 });
        if (this.time - this.numberAt > 0.12) { this.numberAt = this.time; this.fx.number(String(e.damage), x, y - u * 0.35, Math.max(15, u * 0.42), 0xffd23c); }
      } else this.fx.add('spark', { x, y, size: u * (e.kind === 'weak' ? 0.008 : 0.013), tint: e.kind === 'weak' ? 0xb9b6c9 : 0xffffff, life: 0.16, turn: Math.random() * 6, grow: 1.4 });
    } else if (e.type === 'fall') this.leave(e);
    else if (e.type === 'splash') {
      const size = ((e.radius / 1000) * this.stepX) / 56;
      this.fx.add('ring', { x: this.px(e.x, e.y), y: this.py(e.y), size: size * 0.6, grow: 2, tint: this.kit.shotColor(e.def), life: 0.34 });
      this.fx.add('burst', { x: this.px(e.x, e.y), y: this.py(e.y) - u * 0.25, size: u * 0.0125, grow: 1.5, tint: this.kit.shotColor(e.def), life: 0.22, turn: 1 });
    } else if (e.type === 'jump') {
      const [x0, y0, x1, y1] = [this.px(e.fromX, e.fromY), this.py(e.fromY) - u * CHEST, this.px(e.x, e.y), this.py(e.y) - u * CHEST];
      this.fx.add('streak', { x: (x0 + x1) / 2, y: (y0 + y1) / 2, turn: Math.atan2(y1 - y0, x1 - x0), size: u * 0.014, wide: Math.hypot(x1 - x0, y1 - y0) / 64 / (u * 0.014), tint: this.kit.shotColor(e.def), life: 0.2 });
    } else if (e.type === 'effect' && e.effect === 'heal') this.fx.add('plus', { x: this.px(e.x, e.y), y: this.py(e.y) - u, vy: -u * 0.7, life: 0.6, size: u * 0.014 });
    else if (e.type === 'effect' && e.effect === 'knockback') this.fx.spray('puff', 4, { x: this.px(e.x, e.y), y: this.py(e.y), speed: u * 2, up: true, size: u * 0.008, life: 0.35 });
    else if (e.type === 'hero-hit') {
      this.pose(e.side, 'hit');
      const s = e.side ? 1 : -1;
      this.fx.add('burst', { x: this.px(s * HERO_X, 0) - s * u * 0.2, y: this.midY - u * (0.4 + Math.random() * 0.5), size: u * 0.011, tint: 0xff7a5a, life: 0.2, turn: Math.random() * 6 });
      this.jolt(2.2);
    } else if (e.type === 'hero-attack') {
      const melee = [0, 1].includes(state.heroes[e.side].hero);
      this.pose(e.side, 'attack', e.x);
      const x = this.px(e.x, e.y); const y = this.py(e.y) - u * CHEST;
      const x0 = this.px(e.side ? HERO_X : -HERO_X, 0); const y0 = this.midY - u * 0.62;
      if (melee) this.fx.add('slash', { x, y, size: u * 0.017, tint: state.heroes[e.side].hero ? 0xd2a8ff : 0xffffff, life: 0.2, turn: Math.random() * 3 });
      else {
        const size = u * 0.012;
        this.fx.add('streak', { x: (x + x0) / 2, y: (y + y0) / 2, turn: Math.atan2(y - y0, x - x0), size, wide: Math.hypot(x - x0, y - y0) / 64 / size, tint: state.heroes[e.side].hero === 2 ? 0xffe14d : 0x7fe3ff, life: 0.09 });
        if (state.heroes[e.side].hero === 3) this.fx.add('burst', { x, y, size: u * 0.02, grow: 1.5, tint: this.time % 2 < 1 ? 0xff8a3c : 0x9fe8ff, life: 0.3 });
      }
    } else if (e.type === 'power') this.pose(e.side, 'power');
    else if (e.type === 'power-strike') this.strike(state, e.side);
    else if (e.type === 'launch') { this.fx.spray('puff', 10, { x: this.px(-FIELD_HALF_LENGTH + 8_000, 0), y: this.midY, speed: u * 3, up: true, size: u * 0.014, life: 0.5 }); this.fx.spray('puff', 10, { x: this.px(FIELD_HALF_LENGTH - 8_000, 0), y: this.midY, speed: u * 3, up: true, size: u * 0.014, life: 0.5 }); }
  }

  private strike(state: MatchState, side: Side): void {
    const u = this.person; const hero = state.heroes[side].hero; const dir = side ? -1 : 1;
    if (hero === 0) {
      const v = this.w * 2.4;
      for (const [d, tint] of [[0, 0xff3049], [0.08, 0xffb400], [0.14, 0xffffff]] as const) this.fx.add('dash', { x: this.px(-dir * HERO_X, 0) - dir * d * this.w, y: this.midY - u * 0.3, vx: dir * v, life: 0.5, size: (this.stepY * 30) / 250, wide: dir * 1.4, tint, fade: false });
    }
    if (hero === 3 && state.troops[other(side)].some((t) => t.stunUntil > state.tick + 1)) for (const t of state.troops[other(side)]) this.fx.spray('shard', 2, { x: this.px(t.x, t.y), y: this.py(t.y) - u * 0.4, speed: u * 3, g: u * 9, size: u * 0.014, life: 0.5 });
    for (const t of state.troops[other(side)]) {
      const x = this.px(t.x, t.y); const y = this.py(t.y) - u * CHEST;
      if (hero === 1) this.fx.add('slash', { x, y, size: u * 0.022, tint: 0xc79bff, life: 0.28, turn: -0.8 + Math.random() * 0.5 });
      if (hero === 2 && Math.random() < 0.3) { const x0 = this.px(-dir * HERO_X, 0); const y0 = this.midY - u * 0.6; this.fx.add('streak', { x: (x + x0) / 2, y: (y + y0) / 2, turn: Math.atan2(y - y0, x - x0), size: u * 0.012, wide: Math.hypot(x - x0, y - y0) / 64 / (u * 0.012), tint: 0xffe14d, life: 0.08 }); }
    }
    this.jolt(hero === 2 ? 3 : 11);
  }
  jolt(n: number): void { if (!calm) this.shake = Math.max(this.shake, n * Math.min(1, this.person / 60)); }

  private pose(side: Side, clip: HeroClip, aim = 0): void {
    const h = this.heroes[side];
    if (h.clip === 'power' && h.age < 1 && clip !== 'power') return;
    if (clip === 'hit' && h.clip === 'attack' && h.age < 0.5) return;
    if (clip === 'attack' && h.clip === 'attack' && h.age < 0.3) return;
    h.clip = clip; h.age = 0; h.aim = aim;
  }

  private leave(e: Extract<BattleEvent, { type: 'fall' }>): void {
    const a = this.actors[e.side].get(e.troop);
    const u = this.person;
    const blown = e.by === -2;
    const exit = blown && !calm ? 'fly' : this.kit.troopExit(e.def);
    const strip = this.baker.strip('troop', e.def, 'fall', e.side);
    const body = new Sprite();
    this.bodies.addChild(body);
    const back = e.side ? 1 : -1;
    const x = this.px(e.x, e.y) + (a?.shiftX ?? 0) * u; const y = this.py(e.y) + (a?.shiftY ?? 0) * u;
    body.position.set(x, y);
    this.leavers.push({ body, strip, age: 0, life: exit === 'fly' ? 0.9 : Math.min(1.5, strip.seconds), exit, side: e.side, vx: back * u * (3 + Math.random() * 4), vy: -u * (7 + Math.random() * 4), size: this.deep(e.y), def: e.def, puffed: false });
    if (e.kind === 'strong') this.fx.add('burst', { x, y: y - u * CHEST, size: u * 0.0115, grow: 1.5, tint: 0xffd23c, life: 0.22 });
  }

  /** Draws the moment `alpha` of the way from the last tick to the next. */
  frame(state: MatchState, alpha: number, dt: number): void {
    if (!this.ready) return;
    const began = performance.now();
    this.time += dt;
    const k = 1 / this.baker.scale;
    const size = (this.person / this.kit.personHeight) * k; // texture pixels to CSS pixels
    const u = this.person;
    const boost = state.buff;
    for (const side of SIDES) {
      const flip = side ? -1 : 1;
      for (const a of this.actors[side].values()) {
        const def = TROOPS[a.def];
        a.attackAge += dt; a.hurtAge += dt;
        const x = a.oldX + (a.x - a.oldX) * alpha; const y = a.oldY + (a.y - a.oldY) * alpha;
        const sx = this.px(x, y) + a.shiftX * u; const sy = this.py(y) + a.shiftY * u; const z = this.deep(y);
        // The blow is timed so it lands exactly when the damage does: wind up before, follow through after.
        const attack = this.baker.strip('troop', a.def, 'attack', side);
        const swing = Math.min(attack.seconds, (a.interval / TICKS_PER_SECOND) * 0.96);
        const soon = (a.cooldown - alpha) / TICKS_PER_SECOND;
        let strip = attack; let t: number;
        if (a.stun) { strip = this.baker.strip('troop', a.def, 'idle', side); t = 0; }
        else if (a.attackAge < swing * (1 - attack.impact)) t = attack.impact + a.attackAge / swing;
        else if (!a.moving && a.attacks > 0 && soon < swing * attack.impact) t = attack.impact - Math.max(0, soon) / swing;
        else if (a.moving) { strip = this.baker.strip('troop', a.def, 'walk', side); a.phase += (dt * def.speed) / 275 / strip.seconds * (a.slow ? 0.6 : 1); t = a.phase % 1; }
        else { strip = this.baker.strip('troop', a.def, 'idle', side); a.phase += dt / strip.seconds; t = a.phase % 1; }
        this.show(a.body, strip, t);
        const squash = a.hurtAge < 0.12 ? 0.9 : 1;
        a.body.scale.set(flip * size * z * (2 - squash), size * z * squash);
        a.body.position.set(sx, sy); a.body.zIndex = sy;
        a.body.tint = a.stun ? 0x9fdcff : a.slow ? 0xc9e6ff : 0xffffff;
        a.disc.position.set(sx, sy); a.disc.scale.set((u * z * (def.big ? 0.95 : 0.7)) / 68);
        a.disc.tint = boost >= 0 && boost === segmentOf(def.type) ? 0xffe14d : TEAM[side];
        this.bar(a, def.hp, sx, sy - (this.kit.troopHeight(a.def) / this.kit.personHeight) * u * z - 7, u * (def.big ? 0.62 : 0.42));
        if (a.stun && !a.star) { a.star = new Sprite(this.fx.tex.spark); a.star.anchor.set(0.5); a.star.tint = 0xffe14d; this.bars.addChild(a.star); }
        if (a.star) { a.star.visible = a.stun; a.star.scale.set(u * 0.009); a.star.position.set(sx + Math.cos(this.time * 7) * u * 0.2, sy - (this.kit.troopHeight(a.def) / this.kit.personHeight) * u * z - 2 + Math.sin(this.time * 7) * 3); }
      }
      this.drawHero(state, side, dt, size * 1.05);
    }
    this.flyShots(state, alpha);
    this.leavers = this.leavers.filter((l) => this.fade(l, dt, size));
    this.bodies.children.sort((a, b) => a.zIndex - b.zIndex);
    this.fx.frame(dt);
    this.shake *= Math.pow(0.0015, dt);
    this.world.position.set(this.shake > 0.3 ? Math.sin(this.time * 71) * this.shake : 0, this.shake > 0.3 ? Math.cos(this.time * 57) * this.shake * 0.6 : 0);
    this.app.renderer.render(this.app.stage);
    this.baker.work(Math.max(2, Math.min(7, 14 - (performance.now() - began))));
  }

  private show(s: Sprite, strip: Strip, t: number): void {
    const n = strip.frames.length;
    const f = strip.frames[Math.max(0, Math.min(n - 1, Math.floor(t * n)))];
    if (s.texture !== f.texture) { s.texture = f.texture; s.anchor.set(f.anchorX, f.anchorY); }
  }

  private bar(a: Actor, full: number, x: number, y: number, width: number): void {
    // Only the freshly hurt show a bar. Bars on everyone would bury the characters.
    const show = a.hp < full && a.hurtAge < 1.1;
    if (a.bar) a.bar.visible = a.fill!.visible = show;
    if (!show) return;
    if (!a.bar) {
      a.bar = new Sprite(Texture.WHITE); a.bar.tint = INK; a.fill = new Sprite(Texture.WHITE); a.fill.tint = TEAM[a.side];
      this.bars.addChild(a.bar, a.fill);
    }
    a.bar.position.set(x - width / 2 - 1, y - 1); a.bar.setSize(width + 2, 5);
    a.fill!.position.set(x - width / 2, y); a.fill!.setSize(Math.max(0.5, (width * Math.max(0, a.hp)) / full), 3);
  }

  private drawHero(state: MatchState, side: Side, dt: number, size: number): void {
    const h = this.heroes[side]; const id = state.heroes[side].hero;
    h.age += dt;
    let strip = this.baker.strip('hero', id, h.clip, side);
    const pace = h.clip === 'attack' ? Math.min(strip.seconds, 0.6) : h.clip === 'hit' ? 0.25 : strip.seconds;
    if (h.clip !== 'idle' && h.age >= pace) { h.clip = state.winner === side ? 'victory' : 'idle'; h.age = 0; strip = this.baker.strip('hero', id, h.clip, side); }
    this.show(h.body, strip, h.clip === 'idle' ? (this.time / strip.seconds) % 1 : h.age / pace);
    const melee = id < 2;
    let x = this.px(side ? HERO_X : -HERO_X, 0);
    if (melee && h.clip === 'attack' && h.aim) { const reach = Math.sin(Math.min(1, h.age / pace) * Math.PI); x += (this.px(h.aim, 0) - x) * reach * 0.75; }
    h.body.position.set(x, this.midY + 1); h.body.zIndex = this.midY + 1;
    h.body.scale.set((side ? -1 : 1) * size, size);
  }

  private flyShots(state: MatchState, alpha: number): void {
    let n = 0;
    for (const p of state.shots) {
      const s = this.shots[n] ?? (this.shots[n] = this.air.addChild(new Sprite()));
      n++;
      const frames = this.shotTextures(p.def);
      s.visible = true; s.texture = frames[Math.floor(this.time * 16) % frames.length]; s.anchor.set(0.5);
      const k = Math.min(1, Math.max(0, (state.tick + alpha - p.firedAt) / (p.landsAt - p.firedAt)));
      const arc = (TROOPS[p.def].ability.kind === 'splash' || TROOPS[p.def].ability.kind === 'jump' ? 0.75 : 0.22) * this.person;
      const [x0, y0, x1, y1] = [this.px(p.startX, p.startY), this.py(p.startY), this.px(p.x, p.y), this.py(p.y)];
      s.position.set(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - this.person * 0.5 - Math.sin(k * Math.PI) * arc);
      s.rotation = Math.atan2(y1 - y0 - Math.cos(k * Math.PI) * arc * 3, x1 - x0);
      s.scale.set((this.person / this.kit.personHeight / this.shotScale) * (TROOPS[p.def].big ? 1 : 0.85));
    }
    for (; n < this.shots.length; n++) this.shots[n].visible = false;
  }
  private get shotScale(): number { return (this.person / this.kit.personHeight) * pixelRatio(); }
  private shotTextures(def: number): Texture[] {
    let list = this.shotFrames.get(def);
    if (!list) {
      const k = this.shotScale; const box = this.kit.personHeight * 0.7;
      list = Array.from({ length: 4 }, (_, i) => {
        const [c, x] = canvas(box * k, box * k);
        x.setTransform(k, 0, 0, k, (box * k) / 2, (box * k) / 2);
        this.kit.drawShot(x, def, i / 4);
        return Texture.from(c);
      });
      this.shotFrames.set(def, list);
    }
    return list;
  }

  private fade(l: Leaver, dt: number, size: number): boolean {
    l.age += dt;
    const k = l.age / l.life; const u = this.person; const flip = l.side ? -1 : 1;
    if (k >= 1) { l.body.destroy(); return false; }
    this.show(l.body, l.strip, l.exit === 'fly' ? Math.min(0.3, k) : k);
    let z = size * l.size;
    if (l.exit === 'fly') {
      l.vy += u * 14 * dt; l.body.x += l.vx * dt; l.body.y += l.vy * dt; l.body.rotation += flip * -9 * dt; z *= 1 - k * 0.35; l.body.zIndex = 9999;
      l.body.alpha = Math.min(1, (1 - k) * 4);
    } else {
      l.body.zIndex = l.body.y - 2;
      l.body.alpha = k > 0.75 ? (1 - k) * 4 : 1;
      if (!l.puffed && k > (l.exit === 'drop' ? 0.78 : 0.45)) {
        l.puffed = true;
        this.fx.spray('puff', l.exit === 'drop' ? 3 : 6, { x: l.body.x, y: l.body.y - u * 0.15, speed: u * 1.6, up: true, size: u * 0.01, life: 0.45, tint: l.exit === 'crumble' ? 0xc9b8a6 : 0xffffff });
      }
    }
    l.body.scale.set(flip * z, z);
    return true;
  }

  dispose(): void { this.baker.dispose(); this.app.destroy(true, { children: true }); }
}
