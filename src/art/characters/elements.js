// Weather group: Water, Fire, Grass, Rock, Electric.
import { RAD, INK, G, TEAMS, TAU, E, ROOT, lerp, clamp, dir, frame, curve, curveD, union, poly, cel, line, fill, dot, limbPts, limb, ik, ribbon, fist, palm, eye, solve, rootMap, withRoot, keyed, sn, cs, step, define, CHAR } from './core.js';

/* ================= DUCK ================= */
const DUK = {
  hip: 44,
  parts(p) {
    const B = frame(p.hx, -44 + p.hy, p.to), nb = B.p(17, -10), d = dir(p.nk), hp = [nb[0] + d[0] * p.nl * .78, nb[1] + d[1] * p.nl * .78];
    return { B, nb, hp, H: frame(hp[0], hp[1], p.hd) };
  },
  draw(p, team, ph) {
    const t = TEAMS[team], { B, nb, hp, H } = this.parts(p), W = '#ffffff', S = '#b4bfe2', O = '#ff9d1f', OD = '#cf5a12';
    const leg = (x, fx, fy, fr, far) => {
      const a = B.p(x, 17), f = frame(fx, fy - 5, fr), k = [(a[0] + fx) / 2 + 3, (a[1] + fy - 5) / 2];
      line([a, k, [fx, fy - 5]], 9.5, INK); line([a, k, [fx, fy - 5]], 5, far ? OD : O);
      cel(curve(f.all([[-6, -2], [2, -4], [10, 0], [21, 2, 1], [17, 4.4], [18, 6, 1], [8, 5.4], [-3, 6, 1], [-7, 3]])), far ? '#e07d18' : O, OD, { off: 2, lw: 4 });
    };
    withRoot(DUK, p, () => {
      leg(8, p.fx, p.fy, p.fr, 1);
      const b = 1 + p.bl * .12;
      const body = curveD(B.all([[-47, -17, 1], [-36, -13], [-26, -14], [-8, -18 * b], [12, -19 * b], [27, -12], [32 * b, 3], [22, 19 * b], [2, 24 * b], [-18, 18], [-32, 6], [-40, 0], [-46, -3, 1], [-41, -8], [-49, -10, 1], [-42, -14]]));
      ribbon(H.p(-13, -9), 34, 7, 10, .3 + p.wv * .7, ph, t.main, t.dark, { amp: 22, hang: -30, back: -96, notch: 1 });
      ribbon(H.p(-13, -8), 26, 6, 9, .15 + p.wv * .7, ph + 1.4, t.main, t.dark, { amp: 24, hang: -20, back: -84, notch: 1 });
      // neck and head as one shape
      const k = 1 + p.pf * .24, hx = H.all([[-15, 4], [-16, -8], [-8, -18], [4, -19], [14, -11], [16, 0], [13 * k, 9 * k], [4, 14 * k], [-7, 12]]);
      const nk = limbPts(nb, [(nb[0] + hp[0]) / 2 + p.hd * .04, (nb[1] + hp[1]) / 2], hp, [[0, 16, 18], [.9, 11, 11.5], [2, 11, 12]]);
      cel(union(body, nk, curveD(hx)), W, S, { off: 6.5, inside() { // team vest
        const v = B.all([[-19, -30, 1], [-15, -12], [-17, 8], [-12, 34, 1], [44, 34, 1], [44, -8, 1], [24, -13], [4, -21]]), P = curve(v); G.c.save(); G.c.translate(-G.lx * .8, -G.ly * .8); G.c.lineWidth = 9 * G.lw; G.c.strokeStyle = INK; G.c.stroke(P); G.c.restore();
        G.c.fillStyle = t.dark; G.c.fill(P); G.c.save(); G.c.clip(P); G.c.translate(3, -7 * b); G.c.fillStyle = t.main; G.c.fill(union(body)); G.c.restore();
        line(B.all([[-16, -12], [2, -12], [24, -4], [40, 0]]), 3.4, t.light);
      } });
      leg(-3, p.nx, p.ny, p.nr);
      if (p.pf > .1) line(H.all([[4, 3], [9, 6.5 * k], [5, 11 * k]]), 2, '#8b97c2');
      // beak
      const op = p.bk * 26, lo = H.sub(11, 3, op), up = H.sub(11, 1, -op * .55);
      if (op > 3) fill([...H.all([[10, -2], [10, 6]]), lo.p(17, 3), up.p(19, 2)], '#8a1f33', 1);
      cel(curve(lo.all([[-2, -1], [10, 0], [20, 2], [18, 5.4], [6, 6], [-2, 4]])), '#f07f18', OD, { off: 1.6, lw: 4 });
      cel(curve(up.all([[-3, -6], [6, -5.4], [15, -3], [25, 0], [26.6, 3.4], [16, 4], [4, 4.4], [-3, 3]])), O, OD, { off: 2.6, lw: 4.2, hi: '#ffd37a', hiOff: 1.6 });
      dot(up.p(8, -2), 1.5, .9, 12, '#8a3a08');
      // eye and angry brow
      const st = p.eye, q = a => H.all(a);
      eye(H, 2.6, -2.6, 9.6, 10.6, st, ['#3fa5e6', '#123b66'], { narrow: st === 'mad' ? .6 : 0, look: .16 });
      if (st === 'open' || st === 'mad') line(q([[-4.4, -9.6], [2, -8.8], [9, -5]]), 3.8);
      dot(H.p(-5.4, 5.4), 3.6, 2, 0, 'rgba(255,120,130,.55)');
      // headband
      cel(curve(q([[-15.6, -13, 1], [-5, -14.4], [10, -15.6, 1], [13, -11.6, 1], [-3, -9.6], [-16.4, -7.4, 1]])), t.main, t.dark, { off: 2, lw: 4, hi: t.light, hiOff: 1.4 });
      cel(curve(q([[-1, -15], [7, -15.8], [8.6, -11.6], [.4, -10]])), '#eef3fb', '#97a4c4', { off: 1.6, lw: 3.2 });
      // wing
      const wf = B.sub(5, -6, p.wg), wp = wf.all([[4, -6], [8, 3], [0, 12], [-14, 14], [-25, 12, 1], [-22, 8], [-34, 7, 1], [-28, 2], [-38, -1, 1], [-24, -6], [-8, -9]]);
      cel(curve(wp), W, S, { off: 6 });
      line(wf.all([[-6, 6], [-14, 6.6], [-20, 5]]), 1.7, '#8b97c2'); line(wf.all([[-8, 0], [-18, .4], [-24, -1]]), 1.7, '#8b97c2');
    });
  }
};

const db = { ...ROOT, nk: 162, nl: 38, hd: 0, wg: 0, pf: 0, bk: 0, bl: 0, nx: -6, fx: 9, eye: 'open' };
define('duck', { num: 0, shot: 'glob', shotCol: '#4fc3ff', exit: 'fly', type: 'Water', group: 'Weather', cost: 10, lw: .78, box: [-95, -165, 195, 245],  name: 'Duck', role: 'Cheap ranged troop, spits water', S: DUK, h: 112, stride: 2 * 13 / (.58 * .56), clips: {
    idle: { dur: 2.4, loop: 1, k: 2, pose(t) { const u = t / 2.4, b = sn(u * 2); return { ...db, hy: b * 1.2, bl: .3 + b * .35, nk: 162 + sn(u) * 4, nl: 38 + b * 1.4, hd: sn(u + .1) * 5, wg: u > .55 && u < .75 ? Math.abs(sn((u - .55) * 10)) * 26 : 0, bk: u > .55 && u < .75 ? Math.abs(sn((u - .55) * 5)) * .8 : 0, wv: .25, eye: u > .9 && u < .95 ? 'shut' : 'open' }; }, ev: [[1.32, 'quack']] },
    walk: { dur: .56, loop: 1, k: 1, pose(t) { const u = t / .56, n = step(u, 13, 11), f = step(u + .5, 13, 11); return { ...db, nx: n[0] - 2, ny: n[1], nr: n[2], fx: f[0] + 5, fy: f[1], fr: f[2], rr: sn(u + .1) * 6, hy: -Math.abs(sn(u + .1)) * 5 + 3, to: -2 + sn(u * 2) * 2, nk: 154 + sn(u * 2 + .2) * 7, hd: 4 - sn(u + .1) * 5, wg: 8 + sn(u * 2) * 7, wv: .85, eye: 'mad' }; }, ev: [[.02, 'step1'], [.3, 'step1']] },
    attack: { dur: 1.05, k: 1, land: [.47], pose: keyed(db, [[0, { eye: 'mad' }], [.26, { nk: 196, nl: 31, hd: -16, to: -13, pf: 1, bl: 1.6, wg: 34, hy: 5, sx: .95, sy: 1.06, hx: -6 }, 'out'], [.4, { nk: 200, hd: -20, pf: 1.25, bl: 1.9 }, 'lin'], [.47, { nk: 118, nl: 46, hd: 4, to: 13, pf: 0, bl: -.5, bk: 1, wg: 62, hx: 12, hy: 3, sx: 1.1, sy: .93, wv: 1 }, 'snap'], [.62, { nk: 124, nl: 43, hx: 9, bk: .9, wg: 50, sx: 1.02, sy: .99 }], [.84, { nk: 166, nl: 39, hd: 0, to: -2, bk: 0, wg: 6, hx: 0, hy: 0, bl: 0, sx: 1, sy: 1, wv: .2 }], [1.05, { nk: 162, nl: 38, to: 0, wg: 0 }]]), ev: [[.05, 'inhale'], [.45, 'spit']] },
    hit: { dur: .42, k: .5, pose: keyed(db, [[0, { fl: 1, eye: 'hurt', nk: 215, hd: -24, to: -20, rx: -12, bk: .9, wg: 70, sx: .84, sy: 1.14 }], [.07, { fl: 0, rx: -17 }, 'out'], [.2, { nk: 142, hd: 10, to: 6, sx: 1.08, sy: .92, wg: 24 }], [.42, { ...db }]]), ev: [[0, 'hurtDuck']] },
    die: { dur: 1.5, k: 2, pose: keyed({ ...db, eye: 'ko' }, [[0, { fl: 1, to: -20, nk: 212, bk: 1, wg: 70, sx: .8, sy: 1.16 }], [.07, { fl: 0, rx: -8, ry: -6 }], [.95, { rx: -330, ry: -430, rr: -900, sx: .42, sy: .42, wg: 100, nx: -16, fx: -2, ny: 6, fy: 6 }, 'lin'], [1, { al: 0, sx: .1, sy: .1 }], [1.5, {}]]), ev: [[0, 'launch'], [.95, 'twinkle']] }
  } });

/* ================= shared by the Weather troops ================= */
import { on, impact, FX, INKED, add, burst, UP, jolt, EV } from './fx.js';
import { sound, smp, tone, hiss, thump, SND } from './sound.js';
const rnd = (a, b) => a + Math.random() * (b - a);
export const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// Arms and legs made of one soft tube, plus simple footwear.
export const tube = (a, b, d, w0, w1, col, sh, o = {}) => limb(a, b, d, [[0, w0, w0], [1, (w0 + w1) / 2, (w0 + w1) / 2], [2, w1, w1]], col, sh, { off: 3.4, ...o });
function shoe(l, col, sh, sole, s = 1) {
  const f = frame(l.a[0], l.a[1], l.r), q = p => f.all(p.map(v => [v[0] * s, v[1] * s, v[2]]));
  cel(curve(q([[-10, -12], [7, -12], [13, -4], [23, -1], [28, 6], [27, 9, 1], [-13, 9, 1], [-13, -2]])), col, sh, { off: 3.4 });
  cel(poly(q([[-14, 6], [28, 6], [28, 11], [-14, 11]])), sole, INK, { off: 1.4, lw: 3.8 });
}
function glove(h, deg, col, sh, hi, s = 1) {
  const f = frame(h[0], h[1], -deg), q = p => f.all(p.map(v => [v[0] * s, v[1] * s, v[2]]));
  cel(curve(q([[-12, -2], [-16, 10], [-10, 24], [4, 27], [16, 19], [17, 5], [10, -3]])), col, sh, { off: 5, hi, hiOff: 2.4 });
  cel(curve(q([[6, 0], [18, -1], [20, 9], [12, 13], [6, 9]])), col, sh, { off: 3 });
  cel(poly(q([[-12, -8], [11, -8], [12, 1], [-13, 1]])), '#fff', '#c3bfd6', { off: 2, lw: 4 });
}
// Big cartoon face in three-quarter view, for round bodies.
function face(f, o) {
  const { x = 0, y = 0, w = 15, h = 17, gap = 21, st, iris = ['#ffb02e', '#8a3d12'], mo = 0, brow = 5, my = 20, mw = 18, col = INK } = o, q = p => f.all(p);
  eye(f, x, y, w, h, st, iris, { narrow: st === 'mad' ? .45 : 0, look: .14 }); eye(f, x + gap, y, w * .74, h * .96, st, iris, { far: 1, narrow: st === 'mad' ? .45 : 0 });
  const m = st === 'hurt' || st === 'ko' ? -5 : 2.5, by = y - h * .66;
  line(q([[x - w * .75, by - m], [x, by - 1.5], [x + w * .62, by + m]]), brow, col); line(q([[x + gap - w * .4, by + m], [x + gap + w * .5, by - m]]), brow * .85, col);
  const cx = x + gap * .58, cy = y + my;
  if (mo > .25) { const M = curve(q([[cx - mw * .55, cy - 3], [cx, cy - 1], [cx + mw * .5, cy - 4], [cx + mw * .36, cy + 11 * mo], [cx - mw * .3, cy + 12 * mo]])); G.c.fillStyle = '#7a1e2c'; G.c.fill(M); G.c.save(); G.c.clip(M); line(q([[cx - mw, cy - 1], [cx, cy + 1.4], [cx + mw, cy - 2]]), 5.5, '#fff'); G.c.restore(); G.c.strokeStyle = INK; G.c.lineWidth = 2.4 * G.lw; G.c.stroke(M); }
  else if (st === 'hurt' || st === 'ko') line(q([[cx - mw * .5, cy + 3], [cx - mw * .15, cy - 2], [cx + mw * .15, cy + 3], [cx + mw * .45, cy - 2]]), 2.8);
  else line(q([[cx - mw * .45, cy + 3], [cx, cy - 1.5], [cx + mw * .45, cy + 2]]), 3);
}
/* Standard clips built from a base pose; each character writes its own attack. */
export const base = o => ({ ...ROOT, a1: 6, a2: 50, b1: 30, b2: 60, nx: -14, fx: 16, bk: 0, gl: 0, pr: 0, wg: 0, ball: 0, ...o });
export const idle = (b, dur, amp, more) => ({ dur, loop: 1, k: 2, ev: [], pose(t) { const u = t / dur, s = sn(u * 2), p = { ...b, hy: b.hy + s * amp, a1: b.a1 + s * 4, b1: b.b1 - s * 4, a2: b.a2 + sn(u * 2 - .1) * 4, sx: 1 - s * .012, sy: 1 + s * .016, eye: u > .9 && u < .94 ? 'shut' : b.eye }; if (more) more(p, u); return p; } });
export const walk = (b, dur, S, o = {}) => ({ dur, loop: 1, k: 1, ev: [[.02, o.ev || 'step1'], [dur * .52, o.ev || 'step1']], pose(t) { const u = t / dur, n = step(u, S, o.lift ?? 12), f = step(u + .5, S, o.lift ?? 12), s = cs(u), A = o.arm ?? 32; const p = { ...b, nx: n[0] - 3 + (o.cx || 0), ny: n[1], nr: n[2], fx: f[0] + 3 + (o.cx || 0), fy: f[1], fr: f[2], hy: b.hy + 2 + cs(u * 2 - .06) * (o.bob ?? 3.4), to: b.to + (o.lean ?? 7) + cs(u * 2) * 1.4, tw: -s * (o.tw ?? 5), a1: b.a1 - s * A, b1: b.b1 + s * A, rr: sn(u) * (o.roll ?? 2), wv: .8, eye: 'mad' }; if (o.more) o.more(p, u); return p; } });
export const stride = (dur, S) => 2 * S / (.58 * dur);
export const hit = (b, o = {}) => ({ dur: .44, k: .5, ev: [[0, o.ev || 'hurt']], pose: keyed(b, [[0, { fl: 1, eye: 'hurt', to: b.to - 18, hd: -16, rx: -10, a1: 50, b1: 80, mo: .7, sx: .92, sy: 1.06, wv: 1 }], [.07, { fl: 0, rx: -18 }, 'out'], [.22, { to: b.to + 9, hd: 6, sx: 1.04, sy: .96, hy: b.hy + 7, a1: 0 }], [.44, { ...b }]]) });
export const fall = (b, S, thick, o = {}) => ({ dur: o.dur || 1.8, k: 2, ev: [[0, 'hurt'], [.52, 'thud'], [.76, 'thud2'], [1.2, o.end || 'poof']], pose: keyed({ ...b, eye: 'ko' }, [[0, { fl: 1, to: -16, a1: 60, b1: 90, mo: 1 }], [.07, { fl: 0 }], [.3, { ry: -58, rx: -46, rr: -50, a1: 120, b1: 140, nx: 14, ny: -22, fx: 30, fy: -34 }, 'out'], [.52, { ry: S.hip - thick, rx: -100, rr: -90, a1: 150, b1: 130, to: 0, nx: 0, ny: 2, fx: 14, fy: -5 }, 'in'], [.64, { ry: S.hip - thick - 20, rx: -112, rr: -95 }, 'out'], [.76, { ry: S.hip - thick, rx: -120, rr: -90, mo: .3 }, 'in'], [1.18, {}], [1.3, { sx: .7, sy: .7, al: 0 }], [o.dur || 1.8, {}]]) });

FX.flame = (c, k, f) => { const s = (1 - k) ** .7; c.rotate(f.r * .15); c.scale(s, s); for (const [m, col] of [[1, '#ff7a1a'], [.62, '#ffd23c'], [.3, '#fff']]) { c.beginPath(); c.moveTo(0, -30 * m); c.bezierCurveTo(20 * m, -8 * m, 18 * m, 14 * m, 0, 15 * m); c.bezierCurveTo(-18 * m, 14 * m, -20 * m, -6 * m, 0, -30 * m); if (m === 1) INKED(c, col, 5); else { c.fillStyle = col; c.fill(); } } };
FX.spark = (c, k, f) => { c.rotate(Math.atan2(f.vy, f.vx)); c.beginPath(); const l = 16 * (1 - k); c.moveTo(-l, 0); c.lineTo(-3, -4); c.lineTo(l, 0); c.lineTo(3, 4); c.closePath(); INKED(c, f.col || '#ffe95c', 3.4); };
FX.leaf = (c, k, f) => { c.rotate(f.r); c.globalAlpha = Math.min(1, (1 - k) * 3); c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, -11, 15, 0); c.quadraticCurveTo(0, 9, -14, 0); INKED(c, f.col || '#58c04c', 3.6); };
FX.rock = (c, k, f) => { c.rotate(f.r); const s = 1 - Math.max(0, k - .7) / .3; c.scale(s, s); c.beginPath(); for (const [x, y] of [[-14, 2], [-9, -11], [4, -13], [14, -4], [11, 9], [-5, 13]]) c.lineTo(x, y); c.closePath(); INKED(c, f.col || '#a9a3b5', 4.6); c.beginPath(); c.moveTo(-9, -11); c.lineTo(4, -13); c.lineTo(1, -3); c.closePath(); c.fillStyle = '#d6d1df'; c.fill(); };

/* ================= SHARK ================= */
const SHK = { hip: 116, neck: [4, -76], sh: [25, -60], ua: 38, fa: 34, hw: 11, th: 54, sn: 54, ank: 10,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(SHK, p), { T, H } = J, C = '#7f97a8', D = '#53687d', FC = '#677f92', FD = '#445769', W = '#f4f7f5', WS = '#b9c3cf';
    const leg = (l, far) => { const b = far ? FC : C, s = far ? FD : D, f = frame(l.a[0], l.a[1], l.r);
      limb(l.h, l.k, l.a, [[0, 18, 18], [1, 11, 11], [1.4, 10, 13], [2, 7, 7]], b, s, { off: 4 });
      cel(curve(f.all([[-10, -8], [6, -10], [16, 0], [31, 6], [28, 10, 1], [-13, 10, 1]])), b, s, { off: 3 });
      const q = limbPts(l.h, l.k, l.a, [[0, 21, 21], [1, 19, 19]], 0, .86, 1, 0); cel(poly(q), far ? t.dark : t.main, far ? t.dark : t.dark, { off: 6, hi: far ? null : t.light, hiOff: 2.2 }); };
    const arm = (A, far) => { const b = far ? FC : C, s = far ? FD : D;
      const e = mix(A.e, A.h, .15), d = dir(A.a), n = [d[1], -d[0]]; cel(curve([[e[0] - n[0] * 7, e[1] - n[1] * 7], [e[0] - n[0] * 30 - d[0] * 12, e[1] - n[1] * 30 - d[1] * 12, 1], [e[0] - n[0] * 7 + d[0] * 22, e[1] - n[1] * 7 + d[1] * 22]]), b, s, { off: 3 });
      limb(A.s, A.e, A.h, [[0, 15, 15], [.5, 16, 14], [1, 10, 10], [1.35, 12, 12], [2, 8, 8]], b, s, { off: 4.6, hi: far ? null : '#b9cbd6', hiOff: 2 }); fist(A.h, A.a, b, s, { s: 1.2 }); };
    withRoot(SHK, p, () => {
      const tb = T.p(-14, 0), sw = Math.sin(ph) * 8, lie = p.rr < -60, te = lie ? T.p(-4, 84) : [tb[0] - 62, tb[1] + 22 + sw], tm = lie ? T.p(-14, 40) : [tb[0] - 34, tb[1] + 24];
      cel(curve([[te[0] + 6, te[1] - 6], [te[0] - 20, te[1] - 44, 1], [te[0] - 12, te[1] - 4], [te[0] - 26, te[1] + 28, 1], [te[0] + 6, te[1] + 8]]), C, D, { off: 5 });
      limb(tb, tm, te, [[0, 18, 18], [2, 6, 6]], C, D, { off: 5 });
      arm(J.F, 1); leg(J.f, 1);
      cel(curve(T.all([[-22, -30], [-60, -62, 1], [-26, -66]])), C, D, { off: 5, hi: '#b9cbd6' });
      cel(curve(T.all([[-20, -14], [18, -14], [22, 6], [4, 13], [-22, 8]])), t.main, t.dark, { off: 5 }); leg(J.n);
      cel(curve(T.all([[-20, -8, 1], [-22, -26], [-31, -50], [-28, -70], [-10, -84], [16, -84], [29, -68], [32, -46], [24, -24], [20, -8, 1], [0, -4]])), W, WS, { off: 6, inside() {
        for (const y of [-22, -34, -46]) line(T.all([[0, y], [13, y + 3], [28, y - 2]]), 2, WS);
        fill(T.all([[-40, -96, 1], [6, -90, 1], [2, -60], [-8, -30], [-2, 4, 1], [-40, 4, 1]]), t.dark); fill(T.all([[-22, -96, 1], [4, -90, 1], [0, -60], [-10, -30], [-6, -2, 1], [-16, -8]]), t.main); line(T.all([[6, -90], [2, -60], [-8, -30], [-2, 4]]), 4.4); line(T.all([[-14, -66], [-16, -40]]), 3, t.light);
      } });
      line(T.all([[-20, -8], [0, -3], [20, -8]]), 7.5); line(T.all([[-20, -8], [0, -3], [20, -8]]), 4, '#ffd23c');
      // head
      const op = p.bk * 34, h = H.sub(-2, -14, p.bk * -10), lo = h.sub(-2, 6, op);
      const teeth = (f, L, dy) => { for (let i = 0; i < L.length - 1; i++) fill([f.p(...L[i]), f.p((L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2 + dy), f.p(...L[i + 1])], '#fff', 1); };
      if (p.bk > .1) fill([h.p(4, 0), h.p(48, -2), lo.p(40, 2), lo.p(2, 8)], '#8a1f3a', 1);
      cel(curve(lo.all([[-16, -6], [6, -1], [26, 0], [42, -3], [40, 5], [22, 13], [-4, 14], [-20, 6]])), W, WS, { off: 3 }); teeth(lo, [[8, 0], [16, 0], [24, 0], [32, -1], [40, -2]], -8 * Math.min(1, .3 + p.bk));
      cel(curve(h.all([[-24, 14], [-28, -8], [-18, -28], [6, -35], [32, -28], [54, -12], [60, -3], [50, 3], [24, 5], [2, 8], [-8, 16]])), C, D, { off: 6, hi: '#b9cbd6', hiOff: 2.6, inside() { fill(h.all([[-30, 22], [-4, 4], [22, -1], [50, -3], [66, 2], [40, 20]]), W); } });
      teeth(h, [[10, 6], [18, 5.4], [26, 5], [34, 4.4], [42, 4], [50, 3]], 8.5); line(h.all([[4, 8], [24, 5], [50, 3]]), 2.6);
      for (const x of [-17, -11, -5]) line(h.all([[x, -4], [x - 2, 3], [x, 9]]), 2.2, D);
      eye(h, 14, -14, 12, 11, p.eye, ['#ffd23c', '#9a5a10'], { narrow: p.eye === 'mad' ? .7 : .3, look: .18 }); eye(h, 34, -15, 7, 9, p.eye, ['#ffd23c', '#9a5a10'], { far: 1, narrow: .5 });
      if (p.eye === 'mad' || p.eye === 'open') { line(h.all([[3, -23], [14, -21], [23, -15]]), 5); line(h.all([[30, -18], [39, -23]]), 4); } dot(h.p(49, -8), 2, 1.3, 20, D);
      line(h.all([[-8, -20], [0, -12]]), 2.2, '#dfe9ee');
      arm(J.N);
    });
  } };
const kb = base({ a1: 4, a2: 58, b1: 24, b2: 70, nx: -22, fx: 22, hy: 8, to: 6 });
define('shark', { num: 1, name: 'Shark', type: 'Water', group: 'Weather', cost: 50, role: 'Melee, bites harder when the enemy is weak', S: SHK, h: 250, wide: 68, box: [-200, -330, 400, 400], stride: stride(.82, 44), clips: {
  idle: idle(kb, 2.8, 2, (p, u) => { p.bk = u > .5 && u < .7 ? Math.abs(sn((u - .5) * 7.5)) * .5 : 0; }), walk: walk(kb, .82, 44, { ev: 'step2', lift: 15, tw: 7 }),
  attack: { dur: 1.15, k: 1, land: [.4], ev: [[.05, 'sharkIn'], [.4, 'sharkBite']], pose: keyed(kb, [[0, { eye: 'mad' }], [.26, { to: -16, hx: -16, hy: 16, hd: -18, bk: 1, a1: -50, a2: 40, b1: -30, b2: 40, sx: .96, sy: 1.03 }, 'out'], [.32, { bk: 1.1 }], [.4, { to: 34, hx: 34, hy: 22, hd: 12, bk: 0, rx: 34, fx: 62, nx: -26, nr: 26, ny: -8, a1: -70, b1: -55, sx: 1.08, sy: .96 }, 'in'], [.5, { hd: -6 }], [.58, { hd: 16 }], [.66, { hd: 2, sx: 1, sy: 1 }], [.9, { rx: 8, hx: 6, to: 8, fx: 28, nx: -20, nr: 0, ny: 0, a1: 0, b1: 24 }], [1.15, { ...kb }]]) },
  hit: hit(kb), die: fall(kb, SHK, 24, { end: 'sharkGone' }) } });
on('sharkBite', a => { a.hit(166, -130, '#e8f6ff', 1.1); burst('drop', ...a.P(150, -120), a.s, a.n(9), 330, { ...UP, life: .5 }); jolt(9, .09); });
on('sharkGone', a => burst('drop', ...a.P(-160, -20), a.s * 1.5, a.n(18), 420, { ...UP, life: .7 }));
sound('sharkIn', v => hiss(300, 900, 1.5, .28, v * .3, 0, .2)); sound('sharkBite', v => { smp('hit3', v); smp('slam2', v * .5, 1.5); tone('square', 190, 70, .1, v * .2); smp('splash1', v * .4); }); sound('sharkGone', v => { smp('splash2', v * .9, .8); });

/* ================= ANGRY CHILLI ================= */
const CHI = { hip: 46, neck: [0, -50], sh: [21, -40], ua: 22, fa: 20, hw: 8, th: 20, sn: 20, ank: 9, 
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(CHI, p), { T } = J, O = '#ff8a1c', OS = '#cf4f12', GR = '#4fae3c', GS = '#2c7440';
    withRoot(CHI, p, () => {
      const top = T.p(-3, -118), fl = p.wv, n = 1 + p.gl * .5;
      for (const [dx, l, w, a] of [[-6, 40, 20, -160], [4, 50, 22, 176], [12, 36, 18, 160]]) { const q = T.p(-4 + dx, -112); ribbon(q, l * n, w, 2, 0, ph * 2 + dx, '#ffb52b', '#ff6a1a', { hang: a + p.to * -.5 + fl * 50, amp: 14, leaf: 1, lw: 4 }); }
      tube(J.F.s, J.F.e, J.F.h, 6, 5.5, OS, '#9e3a10'); glove(J.F.h, J.F.a, '#fff', '#c3bfd6', null, .62);
      for (const l of [J.f, J.n]) { tube(l.h, l.k, l.a, 7, 6, l === J.f ? OS : O, OS); shoe(l, '#fff', '#b9b3cf', t.main, .82); }
      // the curl of the tip is the tail
      cel(curve(T.all([[-34, -92], [-20, -116], [6, -120], [30, -106], [36, -76], [30, -38], [14, -8], [-10, 8], [-36, 14], [-54, 6, 1], [-34, -2], [-26, -24], [-33, -58]])), O, OS, { off: 9, hi: '#ffd08a', hiOff: 3.4, inside() {
        fill(T.all([[-70, -40, 1], [-26, -38], [10, -32], [44, -44, 1], [44, 30, 1], [-70, 30, 1]]), t.dark); fill(T.all([[-20, -40, 1], [10, -35], [44, -47, 1], [38, -14], [14, -6], [-14, 0]]), t.main); line(T.all([[-40, -40], [-26, -38], [10, -32], [44, -44]]), 4.6); line(T.all([[-24, -30], [8, -24], [34, -32]]), 3, t.light);
        line(T.all([[-22, -96], [-26, -78]]), 6, '#ffd9a0'); } });
      cel(curve(T.all([[-26, -104], [-14, -120], [8, -124], [28, -112], [31, -100], [20, -106], [12, -96], [2, -106], [-8, -96], [-16, -106], [-28, -94]])), GR, GS, { off: 4, hi: '#9be07c', hiOff: 2 });
      ribbon(T.p(0, -118), 26, 9, 7, 0, 0, GR, GS, { hang: 200, amp: 0, curl: 40, lw: 4.2 });
      face(T, { x: 0, y: -76, w: 16, h: 18, gap: 20, st: p.eye, mo: p.mo, my: 22, mw: 20, brow: 5.5, iris: ['#ffcf3a', '#a8440f'] });
      tube(J.N.s, J.N.e, J.N.h, 6.5, 6, O, OS); glove(J.N.h, J.N.a, '#fff', '#c3bfd6', null, .68);
    });
  } };
const cb = base({ a1: 10, a2: 80, b1: 40, b2: 80, nx: -11, fx: 13, hy: 3, eye: 'mad', to: 3 });
define('chilli', { num: 2, shotCol: '#ff7a1a', exit: 'vanish', name: 'Angry Chilli', type: 'Fire', group: 'Weather', cost: 10, role: 'Cheap melee, very fast flaming headbutt', S: CHI, h: 165, wide: 44, lw: .92, box: [-190, -330, 380, 480], stride: stride(.42, 25), clips: {
  idle: idle(cb, 1.6, 2.4, (p, u) => { p.to += sn(u * 4) * 1.5; p.gl = .2 + sn(u * 3) * .2; }), walk: walk(cb, .42, 25, { lift: 12, arm: 50, lean: 14, bob: 3 }),
  attack: { dur: .92, k: 2, land: [.36], ev: [[.24, 'chilliDash'], [.36, 'chilliHit']], pose: keyed(cb, [[0, {}], [.2, { hy: 14, to: -20, hx: -12, a1: -60, b1: -40, sx: 1.08, sy: .88, gl: .6 }, 'out'], [.26, { hy: 15 }], [.36, { rx: 92, ry: -30, rr: 52, hy: 0, to: 14, a1: -80, a2: 10, b1: -80, b2: 10, nx: -22, ny: -4, fx: -10, fy: -2, nr: 40, fr: 40, gl: 1, mo: 1, wv: 1, sx: .92, sy: 1.14 }, 'in'], [.44, { rx: 80, ry: -36, rr: 20, sx: 1.12, sy: .9 }, 'out'], [.66, { rx: 26, ry: -26, rr: -12, nx: -8, ny: 0, fx: 12, fy: 0, nr: 0, fr: 0, sx: 1, sy: 1, mo: 0, a1: 60, b1: 80 }], [.76, { rx: 6, ry: 0, rr: 0, hy: 12, sy: .92, sx: 1.05 }, 'in'], [.92, { ...cb }]]) },
  hit: hit(cb), die: { dur: 1.5, k: 5, ev: [[0, 'hurt'], [.12, 'chilliFizz'], [.95, 'chilliPop']], pose: keyed({ ...cb, eye: 'ko', mo: 1 }, [[0, { fl: 1, to: -16 }], [.08, { fl: 0 }], [.3, { hy: 16, sy: .86, sx: 1.1, gl: 1.6, to: 0, a1: 80, b1: 100 }], [.42, { hy: 0, sy: 1.16, sx: .9 }], [.95, { ry: -300, rr: 740, rx: -40, gl: 2.4, nx: -4, fx: 6, ny: 8, fy: 8, a1: 150, b1: 150 }, 'in'], [.98, { al: 0 }], [1.5, {}]]) } } });
on('chilliDash', a => { burst('flame', ...a.P(-10, -40), a.s * .7, a.n(6), 160, { a0: a.d > 0 ? 2.6 : -.5, a1: a.d > 0 ? 3.7 : .5, g: -200, life: .4 }); });
on('chilliHit', a => { a.hit(150, -90, '#ff9a2e', .95); burst('flame', ...a.P(140, -80), a.s * .8, a.n(9), 260, { g: -260, life: .45 }); jolt(6, .06); });
on('chilliFizz', a => burst('flame', ...a.P(0, -10), a.s * .7, a.n(5), 140, { ...UP, g: -100, life: .5 }));
on('chilliPop', a => { add('star', ...a.P(-40, -360), a.s * 1.5, .3, { col: '#ff9a2e' }); burst('flame', ...a.P(-40, -360), a.s * .9, a.n(14), 340, { g: 200, life: .7 }); burst('spark', ...a.P(-40, -360), a.s, a.n(12), 480, { g: 300, life: .7 }); jolt(6, 0); });
sound('chilliDash', v => { hiss(700, 2400, 1, .22, v * .5); }); sound('chilliHit', v => { smp('hit2', v * .8, 1.15); hiss(1800, 300, .8, .3, v * .5); }); sound('chilliFizz', v => { tone('sine', 400, 2200, .8, v * .14, .12, .1); hiss(2500, 4000, 2, .8, v * .14); }); sound('chilliPop', v => { smp('boom', v * .7, 1.3); [0, .06, .11, .17].forEach(w => hiss(3000, 5000, 3, .05, v * .3, w + .08)); });

/* ================= DRAGON ================= */
const DRA = { hip: 108, neck: [16, -70], sh: [27, -58], ua: 30, fa: 27, hw: 13, th: 50, sn: 48, ank: 11,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(DRA, p), { T, H } = J, C = '#8c63d6', D = '#573a9c', FC = '#7350b8', FD = '#47308a', Y = '#ffe2a0', YS = '#dba566';
    const leg = (l, far) => { const b = far ? FC : C, s = far ? FD : D, f = frame(l.a[0], l.a[1], l.r); limb(l.h, l.k, l.a, [[0, 27, 25], [.7, 19, 20], [1.1, 12, 14], [2, 10, 10]], b, s, { off: 6, hi: far ? null : '#c3a4ff', hiOff: 2.4 });
      cel(curve(f.all([[-14, -8], [8, -10], [24, -2], [34, 5], [30, 11, 1], [-15, 11, 1]])), b, s, { off: 4 }); for (const x of [16, 24, 32]) cel(curve(f.all([[x - 4, 3], [x + 5, 11, 1], [x - 6, 11, 1]])), '#fff', '#c3bfd6', { off: 1.4, lw: 3.4 }); };
    const wing = (o, far) => { const w = T.sub(-12, -62, (p.rr < -60 ? 62 : p.wg * (far ? .8 : 1)) + (far ? 14 : 0)), k = far ? .86 : 1, q = L => w.all(L.map(v => [v[0] * k, v[1] * k, v[2]]));
      cel(curve(q([[4, 4], [-30, -54], [-52, -104, 1], [-92, -90], [-126, -56, 1], [-108, -44], [-104, -20, 1], [-82, -26], [-66, 0, 1], [-48, -10], [-24, 14, 1]])), far ? t.dark : t.main, t.dark, { off: 8, hi: far ? null : t.light, hiOff: 2.6 });
      for (const e of [[-124, -56], [-103, -22], [-66, -1]]) line(q([[-50, -102], [(e[0] - 50) / 2 + 8, (e[1] - 102) / 2], e]), 3.4, far ? '#122c6e' && t.dark : t.dark);
      cel(poly(limbPts(w.p(2, 2), w.p(-26 * k, -56 * k), w.p(-52 * k, -106 * k), [[0, 8, 8], [2, 4, 4]])), far ? FC : C, far ? FD : D, { off: 2.4 }); };
    const arm = (A, far) => { const b = far ? FC : C, s = far ? FD : D; limb(A.s, A.e, A.h, [[0, 12, 12], [1, 9, 9], [2, 7, 7]], b, s, { off: 3.6 }); palm(A.h, A.a, b, s, { s: .95 }); };
    withRoot(DRA, p, () => {
      wing(0, 1);
      const a = T.p(-16, -4), lie = p.rr < -60, b = lie ? T.p(-24, 50) : [a[0] - 46, a[1] + 54], d = lie ? T.p(-22, 118) : [a[0] - 112, a[1] + 58 + Math.sin(ph) * 8]; cel(curve([[d[0] + 6, d[1] - 7], [d[0] - 18, d[1] - 24, 1], [d[0] - 32, d[1] - 2, 1], [d[0] - 14, d[1] + 14, 1], [d[0] + 6, d[1] + 7]]), '#ffb52b', '#c9731c', { off: 4 }); limb(a, b, d, [[0, 24, 26], [1, 14, 15], [2, 5, 5]], C, D, { off: 6 });
      arm(J.F, 1); leg(J.f, 1);
      const nb = T.p(4, -56), hd = H.p(4, -30), nm = [(nb[0] + hd[0]) / 2 - 8, (nb[1] + hd[1]) / 2];
      const body = curveD(T.all([[-30, 6], [-38, -22], [-34, -54], [-14, -76], [14, -76], [32, -54], [38, -24], [30, 4], [2, 14]])), nk = limbPts(nb, nm, hd, [[0, 28, 26], [1, 17, 17], [2, 15, 15]]);
      cel(union(body, nk), C, D, { off: 8, hi: '#c3a4ff', hiOff: 2.8, inside() { fill(T.all([[8, -90], [2, -50], [0, -20], [6, 20], [50, 20], [50, -90]]), Y); fill(T.all([[8, -90], [2, -50], [0, -20], [6, 20], [16, 20], [10, -20], [12, -50], [18, -90]]), YS); for (const y of [-62, -46, -30, -14, 2]) line(T.all([[2, y], [18, y + 4], [44, y - 2]]), 2.2, '#b9824c'); } });
      for (const [u, z] of [[.4, 9], [1, 10], [1.55, 10]]) { const m = nk.mid(u), r = nk.rad(u, 2); fill([[m[0] - r - 1, m[1] - 8], [m[0] - r - z - 4, m[1] - 5], [m[0] - r, m[1] + 7]], INK, 1); fill([[m[0] - r, m[1] - 5], [m[0] - r - z, m[1] - 4], [m[0] - r + 1, m[1] + 4]], '#ffb52b', 1); }
      leg(J.n);
      // armoured collar in the team colour
      cel(curve(T.all([[-26, -72, 1], [-4, -64], [18, -66], [30, -74, 1], [36, -56, 1], [16, -46], [-6, -46], [-33, -56, 1]])), t.main, t.dark, { off: 4.6, hi: t.light, hiOff: 2.2 }); cel(curve(T.all([[8, -63], [20, -65], [22, -52], [10, -50]])), '#ffd23c', '#c9731c', { off: 2, lw: 3.8 });
      wing(0, 0);
      // head
      const op = p.bk * 30, h = H.sub(6, -36, p.bk * -8), lo = h.sub(4, 8, op);
      cel(curve(h.all([[-10, -14], [-26, -26], [-46, -28, 1], [-30, -12], [-14, -4]])), '#ffb52b', '#c9731c', { off: 3 });
      if (p.bk > .1) { fill([h.p(8, 6), h.p(46, 4), lo.p(36, 0), lo.p(2, 4)], '#ff7a1a', 1); fill([h.p(12, 8), h.p(36, 6), lo.p(26, -1), lo.p(6, 2)], '#ffe27a', 1); }
      cel(curve(lo.all([[-10, -6], [10, -2], [34, -3], [40, 3], [26, 9], [2, 10], [-12, 4]])), C, D, { off: 3 }); for (const x of [18, 27, 35]) fill(lo.all([[x - 3, -2], [x, -8], [x + 3, -2]]), '#fff', 1);
      cel(curve(h.all([[-22, 8], [-24, -10], [-10, -24], [10, -24], [24, -12], [40, -10], [52, -3], [51, 7], [38, 11], [14, 10], [-4, 16]])), C, D, { off: 5.6, hi: '#c3a4ff', hiOff: 2.4 });
      for (const x of [20, 31, 42]) fill(h.all([[x - 3.5, 9.6], [x, 17], [x + 3.5, 9.6]]), '#fff', 1); line(h.all([[2, 13], [16, 10], [38, 11], [50, 7.6]]), 2.4);
      dot(h.p(45, -3), 2.6, 1.8, 20, INK);
      eye(h, 4, -8, 13, 13, p.eye, ['#b6f04a', '#3f7a1c'], { narrow: p.eye === 'mad' ? .6 : .2, look: .16 }); eye(h, 21, -10, 7, 10, p.eye, ['#b6f04a', '#3f7a1c'], { far: 1, narrow: .4 });
      if (p.eye !== 'ko' && p.eye !== 'hurt') { line(h.all([[-7, -18], [3, -17], [12, -11]]), 4.6); line(h.all([[18, -14], [26, -19]]), 3.6); }
      cel(curve(h.all([[-4, -18], [-14, -38], [-30, -50, 1], [-12, -46], [6, -24]])), '#ffb52b', '#c9731c', { off: 3, hi: '#ffe9a6', hiOff: 1.6 });
      arm(J.N);
    });
  } };
const gb = base({ a1: 34, a2: 66, b1: 48, b2: 60, nx: -26, fx: 26, hy: 8, to: 2, wg: 0 });
define('dragon', { num: 3, shot: 'fireball', shotCol: '#ff7a1a', name: 'Dragon', type: 'Fire', group: 'Weather', cost: 60, role: 'Ranged, fire breath burns a group', S: DRA, h: 270, wide: 82, ranged: 1, splash: 130, box: [-260, -350, 460, 425], stride: stride(1.0, 36), clips: {
  idle: idle(gb, 3, 2.4, (p, u) => { p.wg = 8 + sn(u * 2) * 9; p.hd = sn(u) * 4; }), walk: walk(gb, 1.0, 36, { ev: 'step2', lift: 14, arm: 12, lean: 4, roll: 2.6, more: (p, u) => { p.wg = 14 + sn(u * 2) * 14; } }),
  attack: { dur: 1.5, k: 1, land: [.6], ev: [[.08, 'dragonIn'], [.6, 'dragonFire']], pose: keyed(gb, [[0, { eye: 'mad' }], [.44, { to: -15, hd: -24, hx: -14, hy: 14, wg: 48, a1: 10, b1: 20, bk: .3, sx: .97, sy: 1.04 }, 'out'], [.54, { hd: -28, wg: 54 }], [.62, { to: 20, hd: 12, hx: 20, hy: 14, wg: -22, bk: 1.15, a1: -20, b1: 0, fx: 44, nx: -30, sx: 1.05, sy: .97 }, 'snap'], [.95, { hd: 7, wg: -10, bk: 1, to: 17 }], [1.15, { bk: 0, hd: 0, to: 4, hx: 2, wg: 10, fx: 28, sx: 1, sy: 1 }], [1.5, { ...gb }]]) },
  hit: hit(gb), die: fall(gb, DRA, 34) } });
FX.fireball = (c, k, f) => { c.rotate(Math.atan2(f.vy, f.vx)); const w = Math.sin(f.t * 60) * 3; for (const [m, col] of [[1, '#ff6a1a'], [.68, '#ffc22e'], [.36, '#fff8d8']]) { c.beginPath(); c.moveTo(-64 * m, w); c.bezierCurveTo(-30 * m, -26 * m, 0, -30 * m, 14 * m, -20 * m); c.arc(8 * m, 0, 22 * m, -1.2, 1.2); c.bezierCurveTo(0, 30 * m, -30 * m, 26 * m, -64 * m, w); if (m === 1) INKED(c, col, 7); else { c.fillStyle = col; c.fill(); } } };
on('dragonFire', a => { const d = a.d > 0 ? 0 : Math.PI; burst('flame', ...a.P(96, -178), a.s, a.n(8), 330, { a0: d - .5, a1: d + .5, g: -120, life: .4 }); a.shoot([96, -178], { kind: 'fireball', trail: 'flame', hit: 'dragonBurn', speed: 520, arc: 120, size: 1.05 }); });
impact('dragonBurn', (f, a) => { add('star', f.x, f.y, a.s * 1.1, .26, { col: '#ff9a2e' }); add('ring', f.x, f.y + 60 * a.s, a.s * 1.2, .4, { col: '#ffb52b' }); burst('flame', f.x, f.y + 30 * a.s, a.s * 1.15, a.n(14), 300, { ...UP, g: -160, life: .6 }); jolt(9, .07); });
sound('dragonIn', v => hiss(250, 800, 1.2, .45, v * .35, 0, .35)); sound('dragonFire', v => { hiss(900, 260, .7, .6, v * .9); tone('sawtooth', 130, 60, .4, v * .3); }); sound('dragonBurn', v => { smp('boom', v * .8); hiss(1500, 300, .6, .4, v * .5); });

/* ================= CACTUS ================= */
const CAC = { hip: 58, neck: [0, -90], sh: [30, -62], ua: 27, fa: 25, hw: 13, th: 26, sn: 25, ank: 10,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(CAC, p), { T } = J, C = '#58bf57', D = '#2c7d4b', FC = '#429a4b', FD = '#246641';
    const spines = L => { for (const [x, y] of L) line(T.all([[x - 3.4, y + 3], [x, y - 2], [x + 3.4, y + 3]]), 2, '#e9ffd0'); };
    const arm = (A, far) => { tube(A.s, A.e, A.h, 13, 11, far ? FC : C, far ? FD : D, { off: 4.4, hi: far ? null : '#a6ec8c', hiOff: 2 }); glove(A.h, A.a, far ? t.dark : t.main, t.dark, far ? null : t.light, 1.18); };
    withRoot(CAC, p, () => {
      arm(J.F, 1);
      for (const l of [J.f, J.n]) { tube(l.h, l.k, l.a, 12, 9, l === J.f ? FC : C, l === J.f ? FD : D); shoe(l, '#c98a4b', '#87532b', '#5b3520'); }
      cel(curve(T.all([[-35, 6], [-37, -40], [-36, -92], [-26, -122], [0, -134], [26, -122], [36, -92], [37, -40], [35, 6], [0, 14]])), C, D, { off: 10, hi: '#a6ec8c', hiOff: 3.4, inside() {
        for (const x of [-20, 0, 18]) line(T.all([[x * .7, -132], [x * 1.1, -80], [x * 1.1, 10]]), 2.4, '#3f9c4c');
        // boxing shorts
        fill(T.all([[-50, -22, 1], [0, -15], [50, -22, 1], [50, 30, 1], [-50, 30, 1]]), t.dark); fill(T.all([[-22, -18, 1], [0, -15], [50, -22, 1], [44, 2], [-14, 6]]), t.main); line(T.all([[-40, -23], [0, -16], [40, -23]]), 12); line(T.all([[-40, -23], [0, -16], [40, -23]]), 7.4, '#fff'); } });
      spines([[-24, -50], [-27, -84], [-10, -42], [24, -46], [28, -108], [-22, -112], [-2, -124], [10, -40]]);
      for (let i = 0; i < 5; i++) { const q = T.sub(-8, -134, i * 72 + 8), f = q.all([[-4, -3], [-7, -14], [0, -19], [7, -14], [4, -3]]); cel(curve(f), '#ff8fd0', '#d2559c', { off: 2, lw: 3.6 }); } dot(T.p(-8, -134), 6, 6, 0, INK); dot(T.p(-8, -134), 4, 4, 0, '#ffd23c');
      face(T, { x: 0, y: -84, w: 16, h: 19, gap: 21, st: p.eye, mo: p.mo, my: 23, mw: 20, brow: 6, iris: ['#ffcf3a', '#7a4a12'] });
      arm(J.N);
    });
  } };
const ub = base({ a1: 14, a2: 70, b1: 44, b2: 66, nx: -20, fx: 20, hy: 4, to: 2 });
define('cactus', { num: 4, name: 'Cactus', type: 'Grass', group: 'Weather', cost: 15, role: 'Cheap melee, tough boxer', S: CAC, h: 200, wide: 56, box: [-155, -260, 330, 325], stride: stride(.72, 25), clips: {
  idle: idle(ub, 1.8, 3, (p, u) => { p.a2 += sn(u * 4) * 5; p.rx = sn(u) * 2; }), walk: walk(ub, .72, 25, { lift: 9, arm: 14, roll: 3.4, lean: 5 }),
  attack: { dur: 1.08, k: 1, land: [.26, .52], ev: [[.2, 'cactusSwing'], [.26, 'cactusJab'], [.46, 'cactusSwing'], [.52, 'cactusHook']], pose: keyed(ub, [[0, { eye: 'mad' }], [.17, { b1: 10, b2: 120, to: -8, hx: -8, tw: -7 }, 'out'], [.26, { b1: 88, b2: 4, to: 14, hx: 22, tw: -12, fx: 44, mo: .7, sx: 1.04 }, 'snap'], [.4, { b1: 50, b2: 90, a1: -46, a2: 70, to: -4, tw: 6, hx: 14 }], [.52, { a1: 98, a2: 6, to: 24, hx: 38, hy: 10, tw: 18, nx: -26, nr: 26, ny: -7, mo: 1, sx: 1.07, sy: .97 }, 'snap'], [.68, { a1: 94, hx: 36 }], [1.08, { ...ub }]]) },
  hit: hit(ub), die: { dur: 1.7, k: 2, ev: [[0, 'hurt'], [.5, 'cactusWilt'], [1.2, 'cactusBloom']], pose: keyed({ ...ub, eye: 'ko' }, [[0, { fl: 1, to: -16, mo: 1, a1: 60, b1: 90 }], [.07, { fl: 0 }], [.5, { to: 14, hy: 14, a1: 8, a2: 10, b1: 14, b2: 10, mo: 0, sx: 1.08, sy: .9 }], [1.15, { to: 26, hy: 26, sx: 1.22, sy: .46 }], [1.28, { sx: .4, sy: .1, al: 0 }], [1.7, {}]]) } } });
on('cactusJab', a => { a.hit(146, -128, '#d8ff8a', .75); jolt(4, .05); }); on('cactusHook', a => { a.hit(160, -122, '#fff', 1.05); burst('leaf', ...a.P(150, -120), a.s, a.n(6), 330, { life: .6, g: 500 }); jolt(8, .08); });
on('cactusBloom', a => { burst('petal', ...a.P(0, -40), a.s * 1.3, a.n(16), 260, { ...UP, g: 260, life: 1, col: '#ff8fd0' }); burst('leaf', ...a.P(0, -40), a.s, a.n(6), 240, { ...UP, g: 300, life: .9 }); });
sound('cactusSwing', v => smp('swish2', v * .4, .9)); sound('cactusJab', v => smp('hit1', v * .9, 1.05)); sound('cactusHook', v => { smp('hit3', v); thump(v * .5); }); sound('cactusWilt', v => tone('triangle', 420, 110, .6, v * .2)); sound('cactusBloom', v => [784, 988, 1319].forEach((f, i) => tone('sine', f, f, .3, v * .14, i * .07)));

/* ================= COCONUT ================= */
const COC = { hip: 50, neck: [0, -80], sh: [38, -44], ua: 27, fa: 25, hw: 13, th: 22, sn: 22, ank: 10,
  nut(c0, r, a) { const f = frame(c0[0], c0[1], a), c = curve(f.all([[-r, 0], [-r * .72, -r * .74], [0, -r * 1.04], [r * .74, -r * .72], [r, 0], [r * .72, r * .72], [0, r], [-r * .72, r * .72]])); cel(c, '#a5673a', '#683d26', { off: r * .22, hi: '#d8a06a', hiOff: r * .08 }); return f; },
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(COC, p), { T } = J, C = '#a5673a', D = '#683d26';
    const arm = (A, far) => { tube(A.s, A.e, A.h, 8, 7, far ? '#8a5430' : C, D); const w = mix(A.e, A.h, .72), v = mix(A.e, A.h, .95); cel(poly(limbPts(w, mix(w, v, .5), v, [[0, 9.5, 9.5], [2, 9.5, 9.5]], 0, 2, 0, 0)), '#fff', '#c3bfd6', { off: 2, lw: 4 }); if (!far && p.pr > .5) { const d = dir(A.a); COC.nut([A.h[0] + d[0] * 20, A.h[1] + d[1] * 20], 17, 0); } fist(A.h, A.a, far ? '#8a5430' : C, D, { s: 1.1 }); };
    withRoot(COC, p, () => {
      const leaf = (a, l, far) => ribbon(T.p(0, -108), l, 30, 4, p.wv * .16, ph + a, far ? '#3a9450' : '#5cc552', '#2b7a45', { hang: a, back: a > 180 ? 262 : a - 30, amp: 5, curl: a > 180 ? 74 : -74, leaf: 1, hi: far ? null : '#b2f08c', hiOff: 2.4 });
      leaf(214, 74, 1); leaf(146, 74, 1); arm(J.F, 1);
      for (const l of [J.f, J.n]) { tube(l.h, l.k, l.a, 9, 7.5, l === J.f ? '#8a5430' : C, D); shoe(l, '#ffe27a', '#c9973a', '#fff'); }
      cel(curve(T.all([[-52, -42], [-46, -78], [-24, -104], [4, -110], [32, -100], [50, -72], [53, -38], [42, -4], [16, 14], [-18, 14], [-42, -4]])), C, D, { off: 12, hi: '#d8a06a', hiOff: 3.6, inside() {
        for (const [x, y, l] of [[-34, -78, 14], [-24, -92, 12], [-38, -56, 12], [30, -90, 12], [4, -98, 14], [-14, -80, 10]]) line(T.all([[x, y], [x + l * .4, y + 3], [x + l, y + 1]]), 2.2, '#7d4a2c');
        // swim shorts with flowers
        fill(T.all([[-70, -28, 1], [0, -18], [70, -30, 1], [70, 40, 1], [-70, 40, 1]]), t.dark); fill(T.all([[-34, -23, 1], [0, -18], [70, -30, 1], [56, -4], [16, 6], [-20, 4]]), t.main); line(T.all([[-60, -29], [0, -18], [60, -30]]), 8); line(T.all([[-60, -29], [0, -18], [60, -30]]), 4, '#fff');
        for (const [x, y] of [[-26, -8], [4, -4], [32, -12]]) { for (let i = 0; i < 5; i++) dot(T.sub(x, y, i * 72).p(0, -4.6), 3.2, 3.2, 0, '#fff'); dot(T.p(x, y), 2.4, 2.4, 0, '#ffd23c'); } } });
      leaf(258, 84); leaf(236, 78); leaf(112, 84); leaf(128, 74); leaf(182, 50); dot(T.p(0, -108), 7, 5, 0, INK); dot(T.p(0, -108), 4.6, 3, 0, '#2b7a45');
      face(T, { x: 2, y: -62, w: 17, h: 19, gap: 24, st: p.eye, mo: p.mo, my: 22, mw: 22, brow: 6, iris: ['#7ee06a', '#23703a'] });
      arm(J.N);
    });
  } };
const nb_ = base({ a1: -6, a2: 60, b1: 40, b2: 60, nx: -17, fx: 18, hy: 3, to: 0 });
define('coconut', { num: 5, shot: 'coconut', shotCol: '#a5673a', name: 'Coconut', type: 'Grass', group: 'Weather', cost: 40, role: 'Ranged, coconuts bounce to a second enemy', S: COC, h: 175, wide: 60, ranged: 1, box: [-180, -260, 360, 400], stride: stride(.6, 23), clips: {
  idle: idle(nb_, 2.2, 3), walk: walk(nb_, .6, 23, { lift: 9, roll: 5, lean: 4, arm: 34 }),
  attack: { dur: 1.3, k: 1, land: [.5], ev: [[.14, 'coconutPick'], [.46, 'coconutThrow']], pose: keyed(nb_, [[0, { eye: 'mad' }], [.15, { a1: 158, a2: 30, to: -3 }, 'out'], [.17, { pr: 1 }], [.36, { a1: 206, a2: 62, to: -20, hx: -14, tw: -8, b1: 86, b2: 10, fx: 30, fy: -14, fr: -16 }, 'out'], [.42, { a1: 210 }], [.49, { a1: 118, a2: 4, to: 18, hx: 20, tw: 12, b1: 0, b2: 40, fx: 38, fy: 0, fr: 0, nx: -22, nr: 26, ny: -6, mo: 1, sx: 1.05, sy: .97 }, 'snap'], [.5, { pr: 0 }], [.62, { a1: 48, a2: 10, to: 22, hx: 24 }], [1.0, { a1: 4, to: 2, hx: 0, nx: -17, nr: 0, ny: 0, fx: 18, mo: 0 }], [1.3, { ...nb_ }]]) },
  hit: hit(nb_), die: { dur: 1.7, k: 2, ev: [[0, 'hurt'], [.5, 'coconutBonk'], [1.05, 'coconutCrack']], pose: keyed({ ...nb_, eye: 'ko' }, [[0, { fl: 1, to: -14, mo: 1 }], [.07, { fl: 0 }], [.28, { ry: -60, rx: -44, rr: -120, a1: 130, b1: 130, nx: -6, fx: 6, ny: -14, fy: -14 }, 'out'], [.5, { ry: 6, rx: -90, rr: -260 }, 'in'], [.72, { ry: -26, rx: -130, rr: -380 }, 'out'], [.9, { ry: 8, rx: -165, rr: -500 }, 'in'], [1.05, { rx: -188, rr: -560 }, 'out'], [1.1, { al: 0, sx: 1.2, sy: 1.2 }], [1.7, {}]]) } } });
FX.coconut = (c, k, f) => { c.rotate(f.r); c.beginPath(); c.arc(0, 0, 19, 0, 7); INKED(c, '#a5673a', 6); c.beginPath(); c.arc(4, -5, 11, 0, 7); c.fillStyle = '#c78c56'; c.fill(); for (const [x, y] of [[-6, 4], [2, 8], [-3, 11]]) { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fillStyle = '#3a2016'; c.fill(); } };
FX.shell = (c, k, f) => { c.rotate(f.r); c.globalAlpha = Math.min(1, (1 - k) * 3); c.beginPath(); c.arc(0, 0, 26, 0, Math.PI); c.closePath(); INKED(c, '#a5673a', 6); c.beginPath(); c.ellipse(0, 0, 21, 7, 0, 0, 7); INKED(c, '#fff', 3); };
on('coconutThrow', a => a.shoot([84, -150], { kind: 'coconut', hit: 'coconutHit', speed: 620, arc: 620, size: .95, spin: 14 }));
impact('coconutHit', (f, a) => { add('star', f.x, f.y, a.s, .22, { col: '#ffe27a' }); add('coconut', f.x, f.y, a.s * .9, .6, { vx: 190 * a.s * a.d, vy: -420 * a.s, g: 1300 * a.s, w: 16 }); jolt(6, .06); });
on('coconutBonk', a => burst('puff', ...a.P(-90, -4), a.s, a.n(5), 180, { ...UP, g: 0 })); on('coconutCrack', a => { const q = a.P(-188, -56); for (const d of [-1, 1]) add('shell', ...q, a.s * 1.5, .7, { vx: 130 * d * a.s, vy: -240 * a.s, g: 900 * a.s, w: 7 * d }); burst('drop', ...q, a.s, a.n(9), 320, { ...UP, life: .5 }); });
sound('coconutPick', v => smp('swish3', v * .25, .7)); sound('coconutThrow', v => smp('swish2', v * .7, .7)); sound('coconutHit', v => { tone('triangle', 520, 240, .09, v * .8); smp('hit1', v * .7, .8); }); sound('coconutBonk', v => { tone('triangle', 380, 170, .1, v * .7); tone('triangle', 330, 150, .1, v * .5, .4); }); sound('coconutCrack', v => { smp('hit2', v * .9, 1.4); smp('splash1', v * .5); });

/* ================= PEBBLE and BOULDER ================= */
const GREY = { c: '#aaa4b8', d: '#6c6682', hi: '#dcd8e6', fc: '#8d87a0', fd: '#565069' };
const SAND = { c: '#e9b872', d: '#b07a45', hi: '#fff0c8', fc: '#cf9a5c', fd: '#8f5f38' };
const rock = (f, L, far, o = {}, C = GREY) => cel(poly(f.all(L)), far ? C.fc : C.c, far ? C.fd : C.d, { off: 6, hi: far ? null : C.hi, hiOff: 3, ...o });
const PEB = { hip: 34, neck: [0, -50], sh: [30, -26], ua: 18, fa: 17, hw: 9, th: 14, sn: 14, ank: 8,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(PEB, p), { T } = J;
    const arm = (A, far) => { tube(A.s, A.e, A.h, 6.5, 6, far ? SAND.fc : SAND.c, far ? SAND.fd : SAND.d); const d = dir(A.a); if (!far && p.pr > .5) rock(frame(A.h[0] + d[0] * 13, A.h[1] + d[1] * 13, 20), [[-11, 2], [-7, -9], [4, -10], [11, -2], [8, 8], [-4, 10]], 0, { off: 3, hiOff: 2 }, SAND); fist(A.h, A.a, far ? SAND.fc : SAND.c, SAND.d, { s: .9 }); };
    withRoot(PEB, p, () => {
      const kn = T.p(-34, -58); ribbon(kn, 40, 8, 12, .25 + p.wv * .7, ph, t.main, t.dark, { amp: 20, hang: -20, back: -92, notch: 1 }); ribbon(kn, 30, 7, 10, .1 + p.wv * .7, ph + 1.3, t.main, t.dark, { amp: 22, hang: -10, back: -84, notch: 1 });
      arm(J.F, 1); for (const l of [J.f, J.n]) { tube(l.h, l.k, l.a, 7, 6.5, l === J.f ? SAND.fc : SAND.c, SAND.d); shoe(l, '#6b4a35', '#432c22', '#fff', .78); }
      cel(poly(T.all([[-40, -14], [-43, -46], [-28, -74], [2, -84], [30, -74], [43, -44], [40, -12], [22, 8], [-20, 10]])), SAND.c, SAND.d, { off: 9, hi: SAND.hi, hiOff: 3.2, inside() {
        fill(T.all([[-28, -74], [2, -84], [-6, -66]]), SAND.hi, 1); fill(T.all([[2, -84], [30, -74], [14, -66], [-6, -66]]), '#f6d79c', 1);
        fill(T.all([[-60, -20, 1], [0, -10, 1], [60, -22, 1], [60, 30, 1], [-60, 30, 1]]), t.dark); fill(T.all([[-28, -15, 1], [0, -10, 1], [60, -22, 1], [30, 0, 1], [-18, 2, 1]]), t.main); line(T.all([[-60, -20], [0, -10], [60, -22]]), 4.6, INK, 1);
        fill(T.all([[-60, -56, 1], [0, -60, 1], [60, -60, 1], [60, -72, 1], [0, -74, 1], [-60, -68, 1]]), t.main); line(T.all([[-60, -56], [0, -60], [60, -60]]), 4, INK, 1); line(T.all([[-60, -68], [0, -74], [60, -72]]), 4, INK, 1); line(T.all([[-30, -24], [-24, -32], [-28, -38]]), 2.2, SAND.d, 1); } });
      face(T, { x: 2, y: -40, w: 15, h: 16, gap: 20, st: p.eye, mo: p.mo, my: 17, mw: 17, brow: 5.4, iris: ['#8a5a2a', '#3d2412'] });
      arm(J.N);
    });
  } };
const pb = base({ a1: 0, a2: 60, b1: 40, b2: 60, nx: -12, fx: 14, hy: 2, to: 0, eye: 'mad' });
define('pebble', { num: 6, shot: 'stone', shotCol: '#e9b872', exit: 'crumble', name: 'Pebble', type: 'Rock', group: 'Weather', cost: 10, role: 'Cheap ranged, throws stones', S: PEB, h: 120, wide: 44, lw: .84, ranged: 1, box: [-130, -190, 260, 300], stride: stride(.46, 18), clips: {
  idle: idle(pb, 2, 2), walk: walk(pb, .46, 18, { lift: 9, roll: 6, lean: 5 }),
  attack: { dur: 1.1, k: 1, land: [.42], ev: [[.38, 'pebbleThrow']], pose: keyed(pb, [[0, { pr: 1 }], [.3, { a1: 200, a2: 50, to: -22, hx: -10, b1: 86, b2: 6, fx: 24, fy: -12, fr: -16, sx: .96, sy: 1.05 }, 'out'], [.4, { a1: 110, a2: 4, to: 20, hx: 16, fx: 30, fy: 0, fr: 0, nx: -16, nr: 24, ny: -5, b1: 0, mo: 1, sx: 1.06, sy: .96 }, 'snap'], [.41, { pr: 0 }], [.54, { a1: 40, to: 22 }], [.86, { a1: 6, to: 0, hx: 0, nx: -12, nr: 0, ny: 0, fx: 14, mo: 0, sx: 1, sy: 1 }], [1.1, { ...pb }]]) },
  hit: hit(pb), die: { dur: 1.3, k: 2, ev: [[0, 'hurt'], [.5, 'rockSmall']], pose: keyed({ ...pb, eye: 'ko' }, [[0, { fl: 1, to: -14, mo: 1 }], [.08, { fl: 0 }], [.26, { ry: -46, rx: -30, rr: -40, a1: 130, b1: 130 }, 'out'], [.5, { ry: 4, rx: -52, rr: -92 }, 'in'], [.52, { al: 0 }], [1.3, {}]]) } } });
FX.stone = (c, k, f) => FX.rock(c, 0, { ...f, col: '#e9b872' });
on('pebbleThrow', a => a.shoot([54, -84], { kind: 'stone', hit: 'pebbleHit', speed: 640, arc: 460, size: .9, spin: 12 })); impact('pebbleHit', (f, a) => { add('star', f.x, f.y, a.s * .7, .2, { col: '#fff' }); burst('rock', f.x, f.y, a.s * .45, a.n(5), 420, { col: '#e9b872', ...UP, life: .5 }); jolt(3, .04); });
on('rockSmall', a => { burst('rock', ...a.P(-52, -26), a.s * .8, a.n(11), 380, { col: '#e9b872', ...UP, life: .8 }); burst('puff', ...a.P(-52, -14), a.s * 1.1, a.n(6), 170, { ...UP, g: 0 }); });
sound('pebbleThrow', v => smp('swish1', v * .5, 1.1)); sound('pebbleHit', v => { smp('hit1', v * .8, 1.3); tone('triangle', 800, 420, .05, v * .3); }); sound('rockSmall', v => { smp('slam2', v * .6, 1.5); [.05, .1, .16].forEach(w => tone('triangle', 500 - w * 900, 250, .05, v * .3, w)); });

const BOU = { hip: 74, neck: [14, -112], sh: [56, -92], ua: 46, fa: 44, hw: 22, th: 32, sn: 32, ank: 12,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(BOU, p), { T } = J, moss = '#69b957', md = '#3d8048';
    const seg = (a, b, w0, w1, far) => { const d = Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD, L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = frame(a[0], a[1], -d); rock(f, [[-w0, -6], [-w0 * .5, -w0 * .7], [w0 * .6, -w0 * .6], [w0, 2], [w1 * 1.05, L * .7], [w1 * .6, L + 6], [-w1 * .6, L + 6], [-w1 * 1.1, L * .66]], far); };
    const arm = (A, far) => { seg(A.s, A.e, 22, 15, far); seg(A.e, A.h, 17, 22, far); const f = frame(A.h[0], A.h[1], -A.a); rock(f, [[-24, -4], [-28, 16], [-18, 34], [8, 38], [26, 26], [28, 4], [16, -10]], far); line(f.all([[26, 10], [6, 12]]), 3, GREY.d, 1); line(f.all([[24, 20], [6, 22]]), 3, GREY.d, 1);
      const w = mix(A.e, A.h, .45), v = mix(A.e, A.h, .72); cel(poly(limbPts(w, mix(w, v, .5), v, [[0, 24, 24], [2, 25, 25]], 0, 2, 0, 0)), far ? t.dark : t.main, t.dark, { off: 5, hi: far ? null : t.light, hiOff: 2.4 }); };
    const leg = (l, far) => { seg(l.h, l.k, 24, 20, far); rock(frame(l.a[0], l.a[1], l.r), [[-22, -30], [18, -30], [26, -8], [38, 2], [36, 12], [-26, 12], [-26, -8]], far); };
    withRoot(BOU, p, () => {
      if (p.ball > .5) { const f = frame(p.hx, -BOU.hip + p.hy, 0), L = []; for (let i = 0; i < 11; i++) { const g = i * TAU / 11, r = 70 + (i % 3) * 5; L.push([Math.cos(g) * r, Math.sin(g) * r]); }
        rock(f, L, 0, { off: 15, hiOff: 4, inside() { fill(f.all([[-90, -20], [90, -20], [90, 20], [-90, 20]]), t.dark, 1); fill(f.all([[-60, -20], [90, -20], [90, 8], [-60, 8]]), t.main, 1); line(f.all([[-90, -21], [90, -21]]), 5, INK, 1); line(f.all([[-90, 21], [90, 21]]), 5, INK, 1); line(f.all([[-30, -60], [-10, -44], [-20, -28]]), 3, GREY.d, 1); line(f.all([[20, 58], [34, 40]]), 3, GREY.d, 1); fill(f.all([[-70, 40], [-20, 34], [-10, 80], [-60, 80]]), moss); } }); return; }
      arm(J.F, 1); leg(J.f, 1); leg(J.n);
      rock(T, [[-52, -4], [-72, -52], [-68, -100], [-38, -136], [10, -146], [52, -130], [74, -92], [70, -44], [48, -2], [18, 14], [-26, 14]], 0, { off: 15, hiOff: 4, lw: 5.4, inside() {
        fill(T.all([[-38, -136], [10, -146], [-4, -116], [-44, -106]]), '#c9c4d6', 1); fill(T.all([[10, -146], [52, -130], [40, -112], [-4, -116]]), '#bab4c9', 1);
        fill(T.all([[-90, -48, 1], [-20, -34, 1], [90, -50, 1], [90, 30, 1], [-90, 30, 1]]), t.dark); fill(T.all([[-46, -40, 1], [-20, -34, 1], [90, -50, 1], [66, -14, 1], [-10, 0, 1], [-34, -6, 1]]), t.main); line(T.all([[-90, -48], [-20, -34], [90, -50]]), 5.4, INK, 1); line(T.all([[-44, -30], [-19, -24], [80, -40]]), 3.4, t.light, 1);
        fill(T.all([[-80, -84], [-58, -92], [-52, -116], [-34, -122], [-26, -142], [-80, -160]]), md); fill(T.all([[-76, -92], [-60, -98], [-56, -120], [-38, -128], [-32, -150], [-80, -160]]), moss); line(T.all([[54, -122], [44, -100], [52, -90]]), 3, GREY.d, 1); } });
      cel(curve(T.all([[6, -40], [28, -43], [32, -20], [10, -17]])), '#ffd23c', '#c98a24', { off: 3 });
      // glowing eyes under a stone brow
      const st = p.eye, on_ = st === 'mad' || st === 'open' || st === 'shut';
      fill(T.all([[-14, -96], [60, -100], [56, -72], [-8, -68]]), '#4b4560', 1); if (st === 'shut') { line(T.all([[-2, -84], [16, -84]]), 4, '#ffd23c'); line(T.all([[32, -86], [46, -87]]), 4, '#ffd23c'); } else if (on_) { fill(T.all([[-4, -90, 1], [18, -84, 1], [14, -76], [0, -76]]), '#ffe95c'); fill(T.all([[32, -85, 1], [50, -92, 1], [48, -78], [34, -77]]), '#ffe95c'); } else for (const x of [7, 41]) { line(T.all([[x - 7, -90], [x + 7, -78]]), 4, '#ffe95c', 1); line(T.all([[x + 7, -90], [x - 7, -78]]), 4, '#ffe95c', 1); }
      rock(T, [[-22, -108], [16, -104], [26, -94], [36, -104], [66, -112], [64, -96], [34, -90], [22, -84], [-18, -94]], 0, { off: 4, hiOff: 2 });
      const m = p.mo; cel(poly(T.all([[2, -64], [46, -66], [44, -58 + m * 8], [4, -56 + m * 8]])), '#3a3350', '#2a2440', { off: 1, lw: 4 }); for (const x of [10, 22, 34]) fill(T.all([[x, -64], [x + 8, -64.4], [x + 7, -58], [x + 1, -58]]), '#e6e2ee', 1);
      arm(J.N);
    });
  } };
const ob = base({ a1: -4, a2: 34, b1: 26, b2: 36, nx: -32, fx: 32, hy: 6, to: 3 });
define('boulder', { num: 7, shotCol: '#a9a3b5', exit: 'crumble', name: 'Boulder', type: 'Rock', group: 'Weather', cost: 55, role: 'Melee, rolls over groups', S: BOU, h: 225, wide: 90, splash: 150, box: [-205, -290, 410, 395], stride: stride(1.05, 32), clips: {
  idle: idle(ob, 3, 2.6), walk: walk(ob, 1.05, 32, { ev: 'boulderStep', lift: 12, roll: 4, arm: 22, lean: 4, bob: 4 }),
  attack: { dur: 1.7, k: 1, land: [.74], ev: [[.3, 'boulderRoll'], [.74, 'boulderSmash'], [1.5, 'boulderStep']], pose: keyed(ob, [[0, { eye: 'mad' }], [.24, { hy: 26, to: 16, a1: 40, a2: 90, b1: 50, b2: 90, hx: -20, sy: .94, sx: 1.03 }, 'out'], [.27, { ball: 1, hx: 0, hy: 0, to: 0, sx: 1.08, sy: .92, rr: 0 }, 'lin'], [.34, { rx: -34, rr: -60, sx: 1, sy: 1 }, 'out'], [.74, { rx: 96, rr: 400, ry: 0 }, 'in'], [.8, { sx: .86, sy: 1.12, rx: 100 }, 'out'], [1.08, { rx: 46, ry: -34, rr: 378, sx: 1, sy: 1 }, 'out'], [1.26, { rx: 14, ry: 0, rr: 360 }, 'in'], [1.261, { rr: 0 }], [1.3, { ball: 0, rr: 0, hy: 30, to: 14, a1: 40, a2: 80, b1: 50, b2: 80, rx: 12 }, 'lin'], [1.7, { ...ob }, 'back']]) },
  hit: hit(ob), die: { dur: 1.9, k: 2, ev: [[0, 'hurt'], [.75, 'rockBig']], pose: (() => { const w = keyed({ ...ob, eye: 'ko' }, [[0, { fl: 1, to: -10, mo: 1 }], [.08, { fl: 0 }], [.3, { to: 5, a1: 30, b1: 50 }], [.74, { hy: 30, to: 14, a1: 4, a2: 8, b1: 8, b2: 8, sy: .94 }], [.77, { al: 0 }], [1.9, {}]]); return t => { const p = w(t); if (t > .2 && t < .76) p.rx += Math.sin(t * 90) * 4; return p; }; })() } } });
on('boulderStep', a => burst('puff', ...a.P(10, -4), a.s * .8, a.n(3), 120, { ...UP, g: 0, life: .35 })); on('boulderRoll', a => burst('puff', ...a.P(-40, -6), a.s, a.n(6), 200, { ...UP, g: 0, life: .5 }));
on('boulderSmash', a => { const q = a.P(170, -10), s = a.s; add('ring', q[0], q[1], s * 1.7, .4); add('star', ...a.P(172, -84), s * 1.4, .26); burst('rock', q[0], q[1], s, a.n(9), 520, { ...UP, life: .7 }); burst('puff', q[0], q[1], s * 1.3, a.n(9), 300, { ...UP, g: 0, life: .55 }); jolt(15, .1); a.land(); });
on('rockBig', a => { burst('rock', ...a.P(0, -80), a.s * 1.5, a.n(18), 430, { ...UP, life: 1.05, g: 1100 }); burst('puff', ...a.P(0, -30), a.s * 1.9, a.n(12), 260, { ...UP, g: 0, life: .7 }); jolt(9, 0); });
sound('boulderStep', v => { tone('sine', 90, 40, .14, v * .7); smp('slam2', v * .2, .8); }); sound('boulderRoll', v => { hiss(140, 320, 1.2, .5, v * .9, 0, .15); tone('sawtooth', 46, 80, .45, v * .25, 0, .1); }); sound('boulderSmash', v => { smp('slam1', v, .8); smp('boom', v * .8, .7); thump(v, 100); }); sound('rockBig', v => { smp('slam1', v * .9, .7); [.08, .17, .24, .36].forEach(w => smp('slam2', v * .4, 1.2 + w, w)); });

/* ================= ANGRY BULB ================= */
const BUL = { hip: 58, neck: [2, -44], sh: [16, -36], ua: 22, fa: 20, hw: 8, th: 26, sn: 25, ank: 9,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(BUL, p), { T, H } = J, c = G.c, g = p.gl;
    const zig = (o, a, l) => { const d = dir(a), n = [d[1], -d[0]], P = [0, .35, .5, 1].map((k, i) => [o[0] + d[0] * l * k + n[0] * [0, 7, -7, 0][i], o[1] + d[1] * l * k + n[1] * [0, 7, -7, 0][i]]); line(P, 9, INK, 1); line(P, 4.6, '#ffe95c', 1); };
    const arm = (A, far) => { tube(A.s, A.e, A.h, 5.5, 5, '#55506b', '#35304a'); glove(A.h, A.a, '#fff', '#c3bfd6', null, .66); };
    withRoot(BUL, p, () => {
      arm(J.F, 1); for (const l of [J.f, J.n]) { limb(l.h, l.k, l.a, [[0, 11, 11], [2, 9.5, 9.5]], l === J.f ? t.dark : t.main, t.dark, { off: 4, s1: 1.8, cap1: 0 }); shoe(l, '#ffd23c', '#c98a24', '#fff', .84); }
      // jumpsuit
      cel(curve(T.all([[-20, 6], [-23, -20], [-19, -44], [0, -50], [20, -44], [24, -20], [20, 6], [0, 11]])), t.main, t.dark, { off: 6, hi: t.light, hiOff: 2.4, inside() { line(T.all([[3, -52], [4, 12]]), 2.4, t.dark); line(T.all([[-24, -8], [0, -4], [26, -8]]), 5, '#ffd23c'); } });
      const b = T.p(10, -28), z = T.sub(10, -28, 0); fill(z.all([[2, -10], [-7, 2], [-1, 2], [-3, 11], [7, -2], [1, -2]]), INK, 1); fill(z.all([[1, -7], [-4, 1], [1, 1], [0, 6], [5, -1], [0, -1]]), '#ffe95c', 1);
      const h = H.sub(0, 0, 0);
      // screw cap, then the glass
      for (let i = 0; i < 3; i++) cel(curve(h.all([[-17 - i, -4 - i * 8], [0, -1 - i * 8], [17 + i, -4 - i * 8], [18 + i, -11 - i * 8], [0, -8 - i * 8], [-18 - i, -11 - i * 8]])), '#c9ced9', '#7f869c', { off: 2.4, lw: 4, hi: '#fff', hiOff: 1.4 });
      if (g > .15) { for (let i = 0; i < 8; i++) { const a = i * 45 + 20, d = dir(a), o = h.p(2, -74); line([[o[0] + d[0] * (58 + g * 4), o[1] + d[1] * (58 + g * 4)], [o[0] + d[0] * (62 + g * 16), o[1] + d[1] * (62 + g * 16)]], 9, INK); line([[o[0] + d[0] * (58 + g * 4), o[1] + d[1] * (58 + g * 4)], [o[0] + d[0] * (62 + g * 16), o[1] + d[1] * (62 + g * 16)]], 4.8, '#ffe95c'); } }
      const off = p.eye === 'ko';
      cel(curve(h.all([[-20, -24], [-28, -40], [-44, -58], [-47, -84], [-30, -112], [2, -122], [34, -112], [50, -84], [47, -58], [31, -40], [23, -24], [0, -20]])), off ? '#c9c6d6' : g > .5 ? '#fffbd0' : '#ffe76a', off ? '#8d889f' : g > .5 ? '#ffe04a' : '#f5a92e', { off: 11, hi: '#fff', hiOff: 3.6, inside() {
        fill(h.all([[-36, -78], [-32, -98], [-18, -110], [-24, -94], [-28, -78]]), 'rgba(255,255,255,.85)'); if (off) { line(h.all([[30, -112], [22, -96], [34, -88], [26, -76]]), 2.6, INK, 1); } } });
      line(h.all([[-8, -24], [-9, -36], [-3, -42], [3, -36], [9, -42], [13, -36], [12, -24]]), 2.6, off ? '#6d6880' : '#d0621b');
      face(h, { x: 0, y: -78, w: 17, h: 19, gap: 23, st: p.eye, mo: p.mo, my: 21, mw: 20, brow: 6, iris: ['#ff9a2e', '#7a2f12'] });
      if (g > .7) { zig(J.N.h, J.N.a - 30, 30); zig(J.F.h, J.F.a + 40, 28); }
      arm(J.N);
    });
  } };
const bb = base({ a1: 14, a2: 66, b1: 40, b2: 66, nx: -13, fx: 15, hy: 4, to: 3, eye: 'mad' });
define('bulb', { num: 8, shotCol: '#ffe95c', exit: 'vanish', name: 'Angry Bulb', type: 'Electric', group: 'Weather', cost: 10, role: 'Cheap melee, shocking headbutt', S: BUL, h: 215, wide: 44, lw: .95, box: [-215, -290, 430, 450], stride: stride(.5, 28), clips: {
  idle: idle(bb, 1.7, 2.2, (p, u) => { p.gl = (u > .3 && u < .36) || (u > .4 && u < .44) ? .6 : 0; p.hd = sn(u * 2) * 3; }), walk: walk(bb, .5, 28, { lift: 13, arm: 44, lean: 11, more: (p, u) => { p.hd = sn(u * 2) * 5; } }),
  attack: { dur: .95, k: 2, land: [.38], ev: [[.06, 'bulbCharge'], [.38, 'bulbZap']], pose: keyed(bb, [[0, {}], [.24, { gl: 1, to: -20, hd: -22, hx: -12, hy: 12, a1: -40, b1: -20, sx: 1.03, sy: .96 }, 'out'], [.3, { gl: 1.2, hd: -26 }], [.38, { to: 36, hd: 60, hx: 34, hy: 10, rx: 28, gl: 1.6, fx: 46, nx: -28, nr: 30, ny: -10, a1: -70, b1: -60, mo: 1, sx: 1.04 }, 'snap'], [.52, { gl: 1, hd: 48 }], [.72, { gl: 0, to: 4, hd: 6, hx: 4, rx: 6, fx: 18, nx: -13, nr: 0, ny: 0, mo: 0 }], [.95, { ...bb }]]) },
  hit: hit(bb), die: { dur: 1.6, k: 2, ev: [[0, 'hurt'], [.12, 'bulbFlick'], [.9, 'bulbPop']], pose: (() => { const w = keyed({ ...bb, eye: 'hurt' }, [[0, { fl: 1, to: -14, mo: 1 }], [.08, { fl: 0 }], [.5, { to: 10, hd: 16, a1: 0, a2: 10, b1: 6, b2: 10 }], [.52, { eye: 'ko', mo: 0 }], [.86, { to: 22, hd: 34, hy: 26 }], [.9, { al: 0, sx: 1.2, sy: 1.2 }], [1.6, {}]]); return t => { const p = w(t); p.gl = t < .5 && Math.sin(t * 70) > 0 ? .9 : 0; return p; }; })() } } });
const zap = (a, x, y, n) => burst('spark', ...a.P(x, y), a.s * 1.2, a.n(n), 460, { g: 200, life: .35 });
on('bulbCharge', a => zap(a, 0, -140, 4)); on('bulbZap', a => { a.hit(164, -110, '#fff27a', 1.05); zap(a, 160, -110, 12); jolt(7, .07); }); on('bulbPop', a => { add('star', ...a.P(20, -100), a.s * 1.2, .24, { col: '#fff27a' }); burst('spark', ...a.P(20, -100), a.s * 1.3, a.n(16), 420, { g: 700, life: .7, col: '#eaf6ff' }); });
const buzz = (v, f, d, w = 0) => { tone('sawtooth', f, f * .8, d, v * .22, w); tone('square', f * 2.02, f * 1.5, d, v * .12, w); hiss(4200, 2500, 1, d, v * .35, w); };
sound('bulbCharge', v => tone('sawtooth', 120, 640, .3, v * .12, 0, .1)); sound('bulbZap', v => { buzz(v, 140, .22); smp('hit2', v * .7, 1.2); }); sound('bulbFlick', v => [0, .1, .2, .3].forEach(w => buzz(v * .3, 110, .04, w))); sound('bulbPop', v => { smp('metal', v * .3, 2.2); hiss(5200, 3000, 1, .25, v * .6); tone('sine', 2400, 3200, .12, v * .12); });

/* ================= THUNDER CLOUD ================= */
const CLO = { hip: 92, neck: [0, -40], sh: [58, -14], ua: 28, fa: 26, hw: 8, th: 10, sn: 10, ank: 4,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(CLO, p), { T } = J, C = '#8e8ab4', D = '#55507e', HI = '#cfcbea';
    const arm = (A, far) => { tube(A.s, A.e, A.h, 9, 8, far ? '#706b98' : C, D); const f = frame(A.h[0], A.h[1], 180 - A.a - (far ? -30 : -30)); cel(poly(f.all([[-3.4, 10], [3.4, 10], [4, -34], [-4, -34]])), '#e8c48a', '#a87b45', { off: 1.6, lw: 4 }); dot(f.p(0, -36), 9, 9, 0, INK); dot(f.p(0, -36), 6.6, 6.6, 0, '#fff'); fist(A.h, A.a + 60, far ? '#706b98' : C, D, { s: 1.15 }); };
    withRoot(CLO, p, () => {
      // ring of drums behind, in the team colour
      const o = T.p(-6, -46); for (const a of [-104, -62, -20, 22, 64, 106]) { const q = [o[0] + Math.sin(a * RAD) * 92, o[1] - Math.cos(a * RAD) * 84 + p.dr]; dot(q, 23, 23, 0, INK); dot(q, 20, 20, 0, t.dark); dot([q[0] + 1.4, q[1] - 2], 18, 17.4, 0, t.main); dot(q, 12.5, 12.5, 0, INK); dot(q, 10, 10, 0, '#fff6dc'); fill([[q[0] + 1, q[1] - 7], [q[0] - 5, q[1] + 1], [q[0], q[1] + 1], [q[0] - 1, q[1] + 7], [q[0] + 5, q[1] - 1], [q[0], q[1] - 1]], '#f0a62a', 1); }
      arm(J.F, 1);
      for (const [x, s] of [[-24, 1], [8, 1.2], [36, .9]]) { const w = 1 + Math.sin(ph * 2 + x) * .12 + p.gl * .5; const f = T.sub(x, 30, 0), L = f.all([[-9 * s, -14], [9 * s, -14], [3 * s, 4 * w], [11 * s, 4 * w], [-8 * s, 40 * s * w], [-1 * s, 14 * w], [-10 * s, 14 * w]]); cel(poly(L), '#ffe95c', '#f0a62a', { off: 2, lw: 4.4 }); }
      const pf = 1 + p.bl * .05, B = [[-50, 6, 30], [-22, 20, 30], [16, 22, 32], [48, 8, 28], [-62, -20, 26], [62, -16, 25], [-40, -48, 34], [0, -64, 42], [40, -46, 32], [0, -18, 54]];
      const P = union(...B.map(([x, y, r]) => { const q = T.p(x * pf, y * pf), L = []; for (let i = 0; i < 26; i++) L.push([q[0] + Math.cos(i * TAU / 26) * r * pf, q[1] + Math.sin(i * TAU / 26) * r * pf]); return L; }));
      cel(P, C, D, { off: 15, hi: HI, hiOff: 4, lw: 5.2, inside() { dot(T.p(8, -86), 26, 9, 0, HI); dot(T.p(46, -66), 12, 5, 20, HI); line(T.all([[-66, 2], [-56, 10], [-46, 6]]), 3, D); line(T.all([[-44, -60], [-34, -68], [-24, -64]]), 3, D);
        // happi sash
        fill(T.all([[-100, 8, 1], [0, 18], [100, 6, 1], [100, 30, 1], [0, 44], [-100, 32, 1]]), t.dark); fill(T.all([[-60, 13], [0, 18], [100, 6, 1], [100, 20, 1], [0, 34], [-50, 28]]), t.main); line(T.all([[-100, 8], [0, 18], [100, 6]]), 5); line(T.all([[-100, 32], [0, 44], [100, 30]]), 5); } });
      face(T, { x: 2, y: -34, w: 20, h: 22, gap: 29, st: p.eye, mo: p.mo, my: 26, mw: 27, brow: 7.6, iris: ['#ffe95c', '#b06a12'] });
      ribbon(T.p(-58, 22), 46, 11, 16, .3 + p.wv * .6, ph, t.main, t.dark, { amp: 16, hang: -26, back: -88, notch: 1 });
      arm(J.N);
    });
  } };
const lb = base({ a1: 30, a2: 100, b1: 50, b2: 96, nx: 0, fx: 4, ny: -70, fy: -70, hy: -10, bl: 0, dr: 0, wv: .2 });
const hover = (dur, o) => ({ dur, loop: 1, k: 2, ev: [], pose(t) { const u = t / dur, s = sn(u), p = { ...lb, hy: -10 + s * 7, bl: sn(u * 2) * .5, dr: -s * 2, a1: lb.a1 + sn(u * 2) * 8, b1: lb.b1 - sn(u * 2) * 8, ...o }; if (u > .9 && u < .94 && !o.eye) p.eye = 'shut'; p.to += sn(u + .2) * 2; return p; } });
define('cloud', { num: 9, shot: 'orb', shotCol: '#ffe95c', exit: 'vanish', name: 'Thunder Cloud', type: 'Electric', group: 'Weather', cost: 50, role: 'Ranged, lightning jumps to more enemies', S: CLO, h: 215, wide: 74, ranged: 1, splash: 120, box: [-200, -330, 400, 400], stride: 92, clips: {
  idle: hover(2.4, {}), walk: hover(1.6, { to: 9, eye: 'mad', wv: 1 }),
  attack: { dur: 1.4, k: 2, land: [.54], ev: [[.12, 'cloudDrum'], [.28, 'cloudDrum'], [.54, 'cloudBolt']], pose: keyed(lb, [[0, { eye: 'mad' }], [.08, { a1: 96, a2: 60 }], [.14, { a1: 46, a2: 60 }, 'snap'], [.22, { b1: 110, b2: 50 }], [.29, { b1: 56 }, 'snap'], [.46, { a1: 150, a2: 40, b1: 160, b2: 30, to: -12, hy: -30, bl: 1.6, sy: 1.05, sx: .98 }, 'out'], [.54, { a1: 60, a2: 20, b1: 74, b2: 20, to: 10, hy: 2, hx: 8, gl: 1, mo: 1.1, bl: -.4, sx: 1.07, sy: .94, wv: 1 }, 'snap'], [.8, { gl: .6 }], [1.1, { a1: 34, a2: 90, b1: 52, b2: 90, to: 0, hy: -10, hx: 0, gl: 0, mo: 0, bl: 0, sx: 1, sy: 1 }], [1.4, { ...lb }]]) },
  hit: hit(lb), die: { dur: 1.7, k: 2, ev: [[0, 'hurt'], [.2, 'cloudRain'], [.5, 'cloudRain'], [.8, 'cloudRain'], [1.15, 'cloudGone']], pose: keyed({ ...lb, eye: 'ko' }, [[0, { fl: 1, to: -14, mo: 1 }], [.08, { fl: 0 }], [.3, { a1: 0, a2: 14, b1: 6, b2: 14, to: 6, hy: 4, eye: 'hurt' }], [1.1, { sx: .5, sy: .44, hy: 10 }, 'in'], [1.18, { sx: .1, sy: .1, al: 0 }], [1.7, {}]]) } } });
FX.bolt = (c, k, f) => { // f.to = end point in screen units, drawn from its own origin
  const s = f.s, L = [[0, 0]], n = 7, X = (f.to[0] - f.x) / s, Y = (f.to[1] - f.y) / s, l = Math.hypot(X, Y) || 1; for (let i = 1; i < n; i++) { const o = Math.sin(i * 12.9 + Math.floor(f.t * 24) * 7.7) * 20; L.push([X * i / n - Y / l * o, Y * i / n + X / l * o]); } L.push([X, Y]);
  c.globalAlpha = k > .6 ? (1 - k) / .4 : 1; c.lineJoin = 'miter'; for (const [w, col] of [[22, INK], [15, '#ffb52b'], [9, '#ffe95c'], [4, '#fff']]) { c.beginPath(); L.forEach(q => c.lineTo(q[0], q[1])); c.strokeStyle = col; c.lineWidth = w * (1 - k * .5); c.stroke(); } };
on('cloudBolt', a => { const q = a.P(56, -104), T = a.aim(); add('bolt', q[0], q[1], a.s, .3, { to: T }); add('star', T[0], T[1], a.s * 1.1, .28, { col: '#ffe95c' }); burst('spark', T[0], T[1], a.s * 1.2, a.n(12), 460, { g: 300, life: .45 }); jolt(11, .08); a.land(); });
on('cloudRain', a => burst('drop', ...a.P(0, -70), a.s * .9, a.n(5), 130, { a0: .8, a1: 2.3, life: .5 })); on('cloudGone', a => burst('puff', ...a.P(0, -90), a.s * 1.2, a.n(8), 170, { g: -60, life: .5, col: '#e6e3f4' }));
sound('cloudDrum', v => { tone('sine', 170, 62, .22, v * .9); hiss(700, 200, 1, .05, v * .3); }); sound('cloudBolt', v => { buzz(v * 1.1, 120, .2); smp('boom', v, .75); hiss(400, 90, .6, .7, v * .7, .05); }); sound('cloudRain', v => hiss(3000, 2000, .8, .25, v * .2)); sound('cloudGone', v => tone('sine', 300, 700, .16, v * .2));
FX.orb = (c, k, f) => { for (const [r, col] of [[17, '#ffb52b'], [12, '#ffe95c'], [6, '#fff']]) { c.beginPath(); for (let i = 0; i < 16; i++) { const g = i * TAU / 16 + f.t * 9, q = r * (i % 2 ? .62 : 1.1); c.lineTo(Math.cos(g) * q, Math.sin(g) * q); } c.closePath(); if (r === 17) INKED(c, col, 6); else { c.fillStyle = col; c.fill(); } } };
