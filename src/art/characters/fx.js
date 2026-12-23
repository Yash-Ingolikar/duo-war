// Effects. An animation event named 'x' plays the sound 'x' and runs the effect registered with on('x', a => {...}).
import { INK, G, TAU, lerp, clamp, CHAR } from './core.js';
import { play } from './sound.js';
const rnd = (a, b) => a + Math.random() * (b - a);
export let fx = []; export const clearFx = () => { fx = []; }; export const HOOK = { jolt() {} };
export const jolt = (n, s) => HOOK.jolt(n, s);
export const add = (k, x, y, s, life, o = {}) => { if (fx.length < 500) fx.push({ k, x, y, s, life, t: 0, vx: 0, vy: 0, g: 0, r: 0, w: 0, ...o }); };
export const burst = (k, x, y, s, n, sp, o = {}) => { for (let i = 0; i < n; i++) { const a = rnd(o.a0 ?? 0, o.a1 ?? TAU), v = sp * rnd(.45, 1) * s; add(k, x, y, s * rnd(.6, 1.15), (o.life || .5) * rnd(.7, 1.2), { g: (o.g ?? 900) * s, col: o.col, w: rnd(-8, 8), ...o, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } };
export const INKED = (c, fillCol, w) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); c.fillStyle = fillCol; c.fill(); };
export const FX = {
  star(c, k, f) { const q = k < .35 ? k / .35 : 1, a = 30 + 34 * q, b = lerp(16, 30, k) * (1 - k * .4), n = 9; c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; for (const [m, col] of [[1, f.col || '#ffd23c'], [.55, '#fff']]) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = (i % 2 ? b * (1 - k) : a * (i % 4 ? .75 : 1)) * m, g = i * Math.PI / n + f.r; c.lineTo(Math.cos(g) * r, Math.sin(g) * r); } c.closePath(); if (m === 1) INKED(c, col, 7); else { c.fillStyle = col; c.fill(); } } },
  ring(c, k, f) { const r = lerp(20, 120, 1 - (1 - k) ** 3); c.scale(1, .26); c.beginPath(); c.arc(0, 0, r, 0, 7); c.strokeStyle = f.col || '#fff'; c.lineWidth = 26 * (1 - k); c.stroke(); },
  puff(c, k, f) { const r = 15 * (k < .25 ? .5 + k * 2 : 1) * (1 - Math.max(0, k - .4) / .6); c.beginPath(); c.arc(0, 0, Math.max(.1, r), 0, 7); INKED(c, f.col || '#fff6e0', 5); c.beginPath(); c.arc(-r * .15, r * .2, r * .72, .3, 2.6); c.strokeStyle = '#d9c3a4'; c.lineWidth = 3; c.stroke(); },
  drop(c, k, f) { c.rotate(Math.atan2(f.vy, f.vx)); const s = 1 - k * .6; c.scale(s, s); c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(-2, -8, 5, -5); c.arc(3, 0, 6, -1.2, 1.2); c.quadraticCurveTo(-2, 8, -15, 0); INKED(c, '#4fc3ff', 4.4); c.beginPath(); c.arc(3, -2, 2, 0, 7); c.fillStyle = '#fff'; c.fill(); },
  feather(c, k, f) { c.rotate(f.r); c.globalAlpha = Math.min(1, (1 - k) * 3); c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(0, -9, 13, 0); c.quadraticCurveTo(0, 8, -12, 0); INKED(c, '#fff', 4); },
  petal(c, k, f) { c.rotate(f.r); c.globalAlpha = Math.min(1, (1 - k) * 2.4); c.beginPath(); c.ellipse(0, 0, 8, 4.4 * (.4 + .6 * Math.abs(Math.sin(f.r * 1.7))), 0, 0, 7); INKED(c, f.col || '#ff9fc2', 3); },
  twinkle(c, k) { const s = Math.sin(Math.PI * k); c.rotate(k * 1.2); c.beginPath(); for (let i = 0; i < 8; i++) { const r = (i % 2 ? 6 : 34) * s; c.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } c.closePath(); INKED(c, '#fff3a8', 5); },
  glob(c, k, f) { c.rotate(Math.atan2(f.vy, f.vx)); c.beginPath(); c.moveTo(-58, 0); c.bezierCurveTo(-20, -8, -12, -19, 6, -17); c.arc(5, 0, 17, -1.5, 1.5); c.bezierCurveTo(-12, 19, -20, 8, -58, 0); INKED(c, '#2fa9ff', 7); c.beginPath(); c.ellipse(4, -4, 11, 8, 0, 0, 7); c.fillStyle = '#9be2ff'; c.fill(); c.beginPath(); c.ellipse(9, -7, 4, 2.6, .4, 0, 7); c.fillStyle = '#fff'; c.fill(); }
};
export function stepFx(dt) { for (const f of fx) { f.t += dt; f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.w * dt; if (f.floor != null && f.y > f.floor) { f.y = f.floor; f.vy *= -.3; f.vx *= .6; } if (f.trail && f.t < f.life && Math.random() < dt * 40) add(f.trail, f.x, f.y, f.s * .6, .25, { vx: f.vx * .2, vy: 40 * f.s, g: 500 * f.s }); if (f.t >= f.life && f.end) { const e = f.end; f.end = null; e(f); } } fx = fx.filter(f => f.t < f.life); }
export function drawFx(X, D) { for (const f of fx) { X.setTransform(D * f.s, 0, 0, D * f.s, f.x * D, f.y * D); X.globalAlpha = 1; FX[f.k](X, f.t / f.life, f); } X.globalAlpha = 1; }


/* ---------- events ----------
   a.P(x, y)   character units -> screen          a.s  scale          a.d  facing (1 or -1)
   a.n(k)      particle count, halved in a crowd   a.target()  screen point being attacked
   a.hit(x, y, colour)  melee impact star, tells the game the hit landed
   a.land(name)         tells the game a hit landed, no star
   a.shoot([x, y], { kind, speed, arc, size, trail, hit })  flies to the target, then runs impact `hit`
   a.sfx(name)          plays a sound */
export const EV = {}, IMPACT = {};
export const on = (name, fn) => { EV[name] = fn; };
export const impact = (name, fn) => { IMPACT[name] = fn; };
export const UP = { a0: Math.PI * 1.05, a1: Math.PI * 1.95 };       // spray upward
export function fire(a, ev, vol = 1, gap = 0) {
  const s = a.s; a.h ||= CHAR[a.id].h; a.P = (x, y) => [a.x + x * s * a.d, a.y + y * s]; a.n = k => Math.ceil(k * (a.crowd ? .5 : 1)); a.sfx = k => play(k, vol, gap);
  const T = a.target; a.aim = () => T ? T() : a.P(200, -95); a.land = k => a.onHit && a.onHit(k || ev);
  a.hit = (x, y, col, size = .95) => { const q = a.P(x, y); add('star', q[0], q[1], s * size, .24, { col, r: rnd(0, 3) }); a.land(ev); };
  a.shoot = (from, o) => { const q = a.P(...from), t1 = a.aim(), g = (o.arc ?? 500) * s, t = Math.max(.12, Math.hypot(t1[0] - q[0], t1[1] - q[1]) / (s * (o.speed || 560)));
    add(o.kind, q[0], q[1], s * (o.size || .8), t, { vx: (t1[0] - q[0]) / t, vy: (t1[1] - q[1]) / t - g * t / 2, g, trail: o.trail, w: o.spin || 0, col: o.col, end: f => { play(o.hit, vol, gap); if (IMPACT[o.hit]) IMPACT[o.hit](f, a); a.land(o.hit); } }); };
  play(ev, vol, gap); if (EV[ev]) EV[ev](a);
}
const bam = (a, h) => add('star', ...a.P(12, -h * .6), a.s * (h < 150 ? .9 : 1.25), .22, { r: rnd(0, 3) });
// shared by everyone
on('hurt', a => { bam(a, a.h); jolt(5, .06); });
on('step1', () => {}); on('step2', a => { if (!a.crowd) add('puff', ...a.P(-26, -3), a.s * .5, .3, { vx: -60 * a.s * a.d }); }); on('step3', a => EV.step2(a));
on('leap', a => burst('puff', ...a.P(0, -4), a.s, a.n(6), 150, { ...UP, g: 0, life: .4 }));
on('thud', a => { burst('puff', ...a.P(-140, -4), a.s * 1.1, a.n(8), 260, { ...UP, g: 0 }); add('ring', ...a.P(-140, 0), a.s, .35); jolt(7, 0); });
on('thud2', a => burst('puff', ...a.P(-150, -4), a.s * .8, a.n(4), 170, { ...UP, g: 0, life: .35 }));
on('poof', a => burst('puff', ...a.P(-160, -26), a.s * 1.9, a.n(13), 210, { g: -120, life: .6, col: '#fff' }));
on('poof0', a => burst('puff', ...a.P(0, -a.h * .3), a.s * 1.7, a.n(12), 210, { g: -120, life: .6, col: '#fff' }));
// Duck
on('spit', a => { const d = a.d > 0 ? 0 : Math.PI; burst('drop', ...a.P(78, -72), a.s, a.n(6), 240, { a0: d - .7, a1: d + .7, life: .3 }); a.shoot([78, -72], { kind: 'glob', trail: 'drop', hit: 'splash' }); });
impact('splash', (f, a) => { burst('drop', f.x, f.y, a.s, a.n(16), 420, { a0: Math.PI * .9, a1: Math.PI * 2.1, life: .5 }); add('star', f.x, f.y, a.s * .8, .22, { col: '#6fd0ff' }); jolt(4, .05); });
on('hurtDuck', a => { bam(a, 112); burst('feather', ...a.P(0, -60), a.s, a.n(4), 220, { life: .7, g: 260 }); jolt(5, .06); });
on('launch', a => { add('star', ...a.P(6, -50), a.s * 1.2, .24); burst('feather', ...a.P(0, -60), a.s, a.n(9), 300, { life: 1, g: 240 }); burst('puff', ...a.P(0, -6), a.s, a.n(6), 190, { ...UP, g: 0 }); jolt(8, .09); });
on('twinkle', a => add('twinkle', ...a.P(-330, -474), a.s * 1.1, .5));
// Juhn Sena
on('slam', a => { const q = a.P(150, 0), s = a.s; add('ring', q[0], q[1], s * 1.6, .4); add('ring', q[0], q[1], s, .5, { col: '#ffd23c' }); for (const e of [0, 1]) burst('puff', q[0] + (e ? 90 : -90) * s, q[1] - 4 * s, s * 1.25, a.n(7), 330, { a0: e ? -.6 : Math.PI, a1: e ? 0 : Math.PI + .6, g: 0, life: .55 }); jolt(13, .09); a.land('slam'); });
on('hurtJuhn', a => EV.hurt(a)); on('hurtSam', a => EV.hurt(a));
// Samurai
on('cut1', a => { a.hit(172, -105); jolt(6, .07); }); on('cut2', a => { a.hit(172, -150, '#ff8f5a'); jolt(9, .1); });
on('plant', a => burst('puff', ...a.P(60, -4), a.s * .7, a.n(4), 130, { ...UP, g: 0, life: .35 }));
on('petals', a => { const s = a.s; for (let i = 0; i < a.n(46); i++) add('petal', ...a.P(rnd(-50, 50), rnd(-215, -8)), s * rnd(.7, 1.3), rnd(.7, 1.5), { vx: rnd(-150, -20) * s, vy: rnd(-150, -20) * s, g: 20 * s, w: rnd(-5, 5), r: rnd(0, 6), col: i % 4 ? '#ff9fc2' : '#ffe0ea' }); });
// Advance an animation and fire whatever happens in between. a = { id, clip, t, x, y, s, d, h }

export function advance(a, dt, vol, gap) { const K = CHAR[a.id].clips[a.clip], t0 = a.t; a.t += dt; const run = (x, y) => { for (const [t, e] of K.ev) if (t >= x && t < y) fire(a, e, vol, gap); }; if (K.loop) { if (a.t >= K.dur) { run(t0, K.dur); a.t %= K.dur; a.loops = (a.loops || 0) + 1; run(0, a.t); } else run(t0, a.t); } else run(t0, a.t); return !K.loop && a.t >= K.dur; }
