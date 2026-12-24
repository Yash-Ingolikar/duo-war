// The four heroes.
import { RAD, INK, G, TEAMS, TAU, E, ROOT, lerp, clamp, dir, frame, curve, curveD, union, poly, cel, line, fill, dot, limbPts, limb, ik, ribbon, fist, palm, eye, solve, rootMap, withRoot, keyed, sn, cs, step, define, CHAR } from './core.js';
import { hit, fall, mix } from './elements.js';
import { FX, INKED, on, impact, add, burst, UP, jolt, EV } from './fx.js';
import { sound, smp, tone, hiss, thump } from './sound.js';

/* ---------- moves every hero shares ---------- */
const jumpClip = (b, o = {}) => ({ dur: .8, k: 1, ev: [[.08, 'leap']], pose: keyed(b, [[0, { hy: b.hy + 34, to: b.to + 12, eye: 'mad' }], [.1, { hy: b.hy - 6, ry: -20, to: b.to + 4, nr: 40, fr: 34, wv: .1 }, 'out'], [.36, { ry: -150, nx: -26, ny: -46, nr: 46, fx: 30, fy: -58, fr: 12, wv: .9, ...o }, 'out'], [.68, { ry: 0, nx: b.nx, fx: b.fx, ny: 0, fy: 0, nr: 0, fr: 0, wv: 1.2 }, 'in'], [.72, { hy: b.hy + 30, to: b.to + 10 }], [.8, { ...b }]]) });
const guard = (b, o) => ({ dur: 1.2, loop: 1, k: 1, ev: [], pose(t) { const s = sn(t / 1.2); return { ...b, eye: 'mad', wv: .3, ...o, hy: (o.hy ?? b.hy) + s * 1.6 }; } });
const breathe = (b, dur, more) => ({ dur, loop: 1, k: 2, ev: [], pose(t) { const u = t / dur, s = sn(u), q = sn(u - .08), p = { ...b, hy: b.hy + s * 2.4, to: b.to + s * .8, a1: b.a1 + q * 2.4, b1: b.b1 - q * 2, hd: b.hd - s, wv: .4 + s * .1, eye: u > .8 && u < .835 ? 'shut' : b.eye }; if (more) more(p, u); return p; } });
const stroll = (b, dur, S, o = {}) => ({ dur, loop: 1, k: 1, ev: [[.02, 'step3'], [dur / 2 + .02, 'step3']], pose(t) { const u = t / dur, n = step(u, S, o.lift ?? 13), f = step(u + .5, S, o.lift ?? 13), s = cs(u), A = o.arm ?? 24, p = { ...b, nx: n[0] - 3, ny: n[1], nr: n[2] * .8, fx: f[0] + 3, fy: f[1], fr: f[2] * .8, hy: b.hy - 2 + cs(u * 2 - .06) * 3.4, hx: 3, to: b.to + (o.lean ?? 4) + cs(u * 2) * 1.2, tw: -s * 5, a1: b.a1 - s * A, b1: b.b1 + s * A, wv: .95, eye: 'mad' }; if (o.more) o.more(p, u, s); return p; } });
const kneel = (b, end, o = {}) => ({ dur: 2.6, k: 3, ev: [[0, 'hurtSam'], [.78, 'plant'], [1.7, end]], pose: keyed({ ...b, eye: 'hurt' }, [[0, { fl: 1, to: -14, hd: -16, hx: -14, rx: -8, a1: 60, wv: .8, mo: .8 }], [.07, { fl: 0 }], [.4, { to: 6, hx: 2, hd: 8, a1: 20, a2: 40, b1: -10, b2: 40, wv: .3, mo: 0 }], [.8, { hy: 74, hx: -4, to: 19, a1: 40, a2: 10, b1: 14, b2: 30, nx: -68, nr: 62, fx: 26, hd: 18, wv: .1, ...o }, 'in'], [.92, { hy: 77 }], [1.6, { hd: 32, to: 25, eye: 'shut' }], [1.8, {}], [2.3, { al: 0 }, 'lin'], [2.6, {}]]) });
const HUM = { hip: 150, neck: [2, -84], sh: [17, -72], ua: 42, fa: 38, hw: 8, th: 72, sn: 68, ank: 9 };
// Serious three-quarter face: narrow eyes, hard brow, straight mouth. Hair and headgear go on top.
function visage(h, p, C, o = {}) {
  const q = a => h.all(a), st = p.eye, m = st === 'hurt' || st === 'ko' ? -2 : 0, n = st === 'mad' ? 1 : o.narrow ?? .6;
  cel(poly(q([[-9, 8], [6, 14], [6, 26], [-10, 26]])), C.sk, C.nk || '#a96a5b', { off: 0, lw: 4 });
  if (o.back) o.back(q);
  cel(curve(q([[-12, -8], [-9, -18], [2, -22], [13, -17], [15.4, -7], [14.8, 0], [16, 5], [13.6, 12], [7.4, 21], [3, 21.4], [-5, 15], [-10, 8]])), C.skin, C.sk, { off: 3.6, inside() { fill(q([[-14, -22], [18, -22], [16.5, -7], [8, -3.4], [2, -5], [-6, -1], [-12, 4]]), C.sk); if (o.inside) o.inside(q); } });
  if (o.ear !== 0) cel(curve(q([[-10, -3], [-5.5, -4], [-5, 2], [-7, 7.5], [-10, 5]])), C.skin, C.sk, { off: 1.6, lw: 3.6 });
  eye(h, 3.4, 1, 9.4, o.eh || 6.8, st, o.iris, { narrow: n, look: .16 }); eye(h, 12.6, .8, 5.2, (o.eh || 6.8) - .4, st, o.iris, { far: 1, narrow: n, look: .1 });
  const bw = o.brow || 3.4, bc = o.browCol || INK; line(q([[-2.4, -5.6 - m], [3, -5.6], [8.4, -2.6 + m]]), bw, bc); line(q([[11, -2.6 + m], [15.6, -5.6 - m]]), bw * .8, bc);
  line(q([[11, 4], [12.7, 8.4], [10.8, 9.2]]), 1.7); if (!o.soft) line(q([[2, 5.2], [5.4, 9.4]]), 1.3, C.sk);
  if (o.mask) return;
  if (p.mo > .3) { const M = curve(q([[4.6, 12.6], [11.4, 12], [11, 12.6 + 5 * p.mo], [6.6, 13 + 5 * p.mo]])); G.c.fillStyle = '#6b1a2b'; G.c.fill(M); line(q([[4.6, 12.6], [11.4, 12]]), 2.2, '#fff'); G.c.strokeStyle = INK; G.c.lineWidth = 1.7 * G.lw; G.c.stroke(M); }
  else line(q([[5, 14.4], [8, 13.9], [11.6, 14.2]]), o.lip ? 2.6 : 1.9, o.lip || INK);
}
const boot = (l, c, d, o = {}) => {
  const f = frame(l.a[0], l.a[1], l.r), at = v => mix(l.k, l.a, v), shaft = (a, b, w) => poly(limbPts(at(a), at((a + b) / 2), at(b), [[0, w, w], [2, w - 1.5, w - 1.5]], 0, 2, 0, 1));
  cel(union(curveD(f.all([[-10, -10], [0, -14], [9, -9], [20, 0], [27, 6], [25, 9, 1], [-12, 9, 1], [-12, 0]])), limbPts(at(.5), at(.75), at(1), [[0, 12.5, 12.5], [2, 10, 10]], 0, 2, 0, 1)), c, d, { off: 4, hi: o.hi, hiOff: 2 });
  cel(poly(f.all([[-13, 7], [27, 7], [27, 12], [-13, 12]])), o.sole || '#2a2433', '#17131f', { off: 1, lw: 3.4 }); cel(shaft(.46, .58, 14.5), o.cuff || c, o.cuffd || d, { off: 2, lw: 4 }); if (o.more) o.more(f);
};
const hold = (a, k) => frame(a.h[0], a.h[1], 180 - a.a - k); // something held: its length runs to -y

/* ================= SAMURAI ================= */
const SAM = {
  hip: 150, neck: [2, -84], sh: [17, -72], ua: 42, fa: 38, hw: 8, th: 72, sn: 68, ank: 9, sword: 1,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(SAM, p), { T, H } = J;
    const skin = '#f5cba8', sk = '#c98a72', navy = '#39406e', nv = '#232748', cloth = '#f3efe6', cs = '#b3aac4', iron = '#4b4a63', is = '#2a2840', gold = '#f2b93b', gd = '#b0701f', hair = '#2b2740', hs = '#15121f';
    const sock = l => {
      const f = frame(l.a[0], l.a[1], l.r);
      cel(curve(f.all([[-9, -14], [8, -14], [9, -3], [20, 2], [25, 6], [24, 9, 1], [-11, 9, 1], [-11, 0]])), '#fff', '#b9b3cf', { off: 3 });
      cel(poly(f.all([[-12, 8], [26, 8], [26, 12], [-12, 12]])), '#b98a52', '#7c5430', { off: 1.5, lw: 3.6 });
      line(f.all([[7, -5], [14, 2], [12, 8]]), 2.4, t.dark);
    };
    const leg = (l, far) => {
      sock(l);
      const b = far ? '#2c3158' : navy, s = far ? '#1c1f3b' : nv;
      const q = limbPts(l.h, l.k, l.a, [[0, 21, 20], [.6, 23, 21], [1.2, 22, 25], [1.86, 24, 34]], 0, 1.86, 1, 0);
      cel(poly(q), b, s, { off: 7, hi: far ? null : '#5a64a0', hiOff: 2.5 });
      for (const k of [-.45, .1, .55]) { const o = []; for (let i = 0; i <= 8; i++) { const s = lerp(.35, 1.84, i / 8), a = q.mid(s), e = q.mid(Math.min(2, s + .03)), L = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, r = k * (k > 0 ? q.rad(s, 1) : q.rad(s, 2)); o.push([a[0] + (e[1] - a[1]) / L * r, a[1] - (e[0] - a[0]) / L * r]); } line(o, 1.8, far ? '#14162c' : '#191c36'); }
    };
    const arm = (A, far) => {
      const b = far ? '#cfc8d8' : cloth, s = far ? '#91879f' : cs;
      limb(A.s, A.e, A.h, [[0, 10, 10], [1, 8, 9], [1.4, 8, 9], [2, 6.5, 6.5]], far ? '#3b3a52' : iron, is, { s0: .8, s1: 1.95, off: 3, cap1: 0, hi: far ? null : '#7a7a99', hiOff: 2 });
      const q = d => { const m = [lerp(A.e[0], A.h[0], d), lerp(A.e[1], A.h[1], d)]; return m; };
      for (const d of [.42, .82]) { const m = q(d), n = dir(A.a + 90); line([[m[0] - n[0] * 7.4, m[1] - n[1] * 7.4], [m[0] + n[0] * 7.4, m[1] + n[1] * 7.4]], 3.4, INK); line([[m[0] - n[0] * 7, m[1] - n[1] * 7], [m[0] + n[0] * 7, m[1] + n[1] * 7]], 2, gold); }
      limb(A.s, A.e, A.h, [[0, 14, 14], [.6, 14, 16], [1, 13, 20], [1.35, 14, 25]], b, s, { s1: 1.3, cap1: 0, off: 5 });
      const e = q(.26), n = dir(A.a + 90); dot(e, 0, 0, 0, INK);
    };
    withRoot(SAM, p, () => {
      const flow = p.wv;
      // scabbard behind the hip
      const wa = T.p(-6, -8), sc = dir(p.sc ?? -62), sa = [wa[0] + sc[0] * -26, wa[1] + sc[1] * -26], sb = [wa[0] + sc[0] * 84, wa[1] + sc[1] * 84];
      const topk = H.p(-12, -44);
      ribbon(topk, 66, 21, 3, .15 + flow * .75, ph + .5, hair, hs, { amp: 13, hang: -24, back: -96, hi: '#5d6fb8', hiOff: 2.4, lw: 4.4, leaf: 1 });
      ribbon(H.p(-15, -24), 74, 9, 13, .25 + flow * .75, ph, t.main, t.dark, { amp: 20, hang: -18, back: -92, notch: 1 });
      ribbon(H.p(-15, -22), 56, 8, 12, .1 + flow * .75, ph + 1.3, t.main, t.dark, { amp: 22, hang: -10, back: -84, notch: 1 });
      arm(J.F, 1);
      leg(J.f, 1);
      cel(poly(limbPts(sa, wa, sb, [[0, 5, 5], [2, 4, 4]])), '#8e2740', '#561429', { off: 2, hi: '#e0708a', hiOff: 1.6 });
      leg(J.n);
      // torso
      cel(curve(T.all([[-18, -6, 1], [-20, -22], [-27, -52], [-25, -72], [-10, -83], [10, -84], [23, -72], [24, -50], [18, -22], [18, -6, 1]])), cloth, cs, { off: 7,
        inside() {
          fill(T.all([[-7, -90], [13, -90], [15, -80], [8, -58], [0, -74]]), skin); fill(T.all([[-7, -88], [2, -86], [9, -58], [1, -70]]), sk);
          line(T.all([[-14, -84], [-2, -66], [10, -46], [18, -30]]), 9.5, t.dark, 1); line(T.all([[-14, -84], [-2, -66], [10, -46], [18, -30]]), 6, t.main, 1);
          line(T.all([[17, -84], [14, -68], [8, -50]]), 9.5, t.dark, 1); line(T.all([[17, -84], [14, -68], [8, -50]]), 6, t.main, 1);
          line(T.all([[-14, -46], [-8, -30], [-10, -14]]), 1.8, '#8d84a3'); line(T.all([[4, -36], [2, -22]]), 1.6, '#8d84a3'); line(T.all([[-20, -56], [-12, -50]]), 1.6, '#8d84a3');
        } });
      // sash and hip plates
      cel(curve(T.all([[-20, -18, 1], [0, -14], [19, -18, 1], [21, 3, 1], [0, 8], [-22, 3, 1]])), t.main, t.dark, { off: 4, hi: t.light, hiOff: 2 });
      line(T.all([[-19, -9], [0, -5], [19, -9]]), 1.8, t.dark);
      ribbon(T.p(10, -4), 40, 9, 12, flow * .6, ph + 2, t.main, t.dark, { amp: 9, hang: 4, back: -60, notch: 1 });
      cel(curve(T.all([[4, -13], [15, -14], [16, -2], [5, -1]])), t.light, t.main, { off: 2, lw: 3.8 });
      this.head(H, p, t, { skin, sk, hair, hs });
      // sword, then both hands
      this.sword(J.N.h, p.sw, p);
      if (p.two > .5) fist(J.F.h, p.sw - 90, skin, sk, { s: .92 }); else fist(J.F.h, J.F.a, skin, sk, { s: .92 });
      arm(J.N);
      fist(J.N.h, p.sw - 90, skin, sk);
      // shoulder armour, follows the upper arm
      const aa = clamp(p.a1, -40, 105), P = frame(J.N.s[0], J.N.s[1], p.to * .4 - aa * .55);
      for (let i = 2; i >= 0; i--) {
        const y = -13 + i * 12, w = 19 + i * 1.8;
        cel(curve(P.all([[-w, y + 2], [-w * .6, y - 3], [w * .6, y - 3], [w, y + 2], [w + 1, y + 15, 1], [0, y + 18], [-w - 1, y + 15, 1]])), iron, is, { off: 4, hi: '#8b8bb0', hiOff: 2 });
        line(P.all([[-w, y + 12], [0, y + 15], [w, y + 12]]), 2.6, gold);
        for (const k of [-.6, -.2, .2, .6]) line(P.all([[w * k, y + 1], [w * k, y + 9]]), 3, t.main);
      }
    });
  },
  sword(h, a, p) {
    const f = frame(h[0], h[1], 180 - a); // blade points to -y
    if (p.nosword) return;
    cel(poly(f.all([[-3.4, -8], [3.4, -8], [3.8, 27], [-3.8, 27]])), '#7b2239', '#481223', { off: 1.6, lw: 4.2 });
    for (let y = -4; y < 24; y += 7) line(f.all([[-3, y], [3, y + 5]]), 1.7, '#f4e6c8');
    const bl = [[-3.4, -12, 1], [3.6, -12, 1], [2.6, -50], [-2.6, -92], [-6.5, -112], [-15.5, -126, 1], [-9.6, -94], [-4.6, -52]];
    cel(curve(f.all(bl)), '#f7fbff', '#9fb2cf', { off: 2.2, lw: 4.4 });
    line(f.all([[-.8, -16], [-2, -50], [-6.6, -92]]), 1.4, '#7d90b5');
    cel(curve(f.all([[-9, -13], [0, -14.5], [9, -13], [9, -8.5], [0, -7], [-9, -8.5]])), '#f2b93b', '#b0701f', { off: 1.6, lw: 4 });
  },
  head(H, p, t, C) {
    const h = H.sub(2, -21, 0), q = a => h.all(a);
    cel(poly(q([[-9, 8], [6, 14], [6, 26], [-10, 26]])), C.sk, '#a96a5b', { off: 0, noline: 0, lw: 4 });
    // hair mass behind
    cel(curve(q([[-17, 6], [-21, -8], [-16, -22], [-2, -28], [12, -24], [16, -12], [4, -4], [-8, 8], [-13, 12]])), C.hair, C.hs, { off: 5 });
    cel(curve(q([[-13, -32], [-19, -29], [-17, -20], [-7, -22], [-6, -28]])), C.hair, C.hs, { off: 3, hi: '#5d6fb8', hiOff: 2 });
    line(q([[-19, -26], [-8, -21]]), 5.4, INK); line(q([[-19, -26], [-8, -21]]), 3.2, t.main);
    cel(curve(q([[-12, -8], [-9, -18], [2, -22], [13, -17], [15.4, -7], [14.8, 0], [16, 5], [13.6, 12], [7.4, 21], [3, 21.4], [-5, 15], [-10, 8]])), C.skin, C.sk, { off: 3.6,
      inside() { fill(q([[-14, -20], [18, -20], [16.5, -7], [8, -3.4], [2, -5], [-6, -1], [-12, 4]]), C.sk); } });
    cel(curve(q([[-10, -3], [-5.5, -4], [-5, 2], [-7, 7.5], [-10, 5]])), C.skin, C.sk, { off: 1.6, lw: 3.6 });
    const st = p.eye;
    eye(h, 3.4, 1, 9, 6.6, st, ['#d99a3c', '#6d3b1d'], { narrow: st === 'mad' ? 1 : .55, look: .16 }); eye(h, 12.6, .8, 5, 6.2, st, ['#d99a3c', '#6d3b1d'], { far: 1, narrow: st === 'mad' ? 1 : .55, look: .1 });
    const m = st === 'hurt' || st === 'ko' ? -2 : 0;
    line(q([[-2, -5.6 - m], [3, -5.4], [8.4, -2.4 + m]]), 3.2); line(q([[11, -2.4 + m], [15.4, -5.4 - m]]), 2.6);
    line(q([[11, 4], [12.7, 8.4], [10.8, 9.2]]), 1.7); line(q([[2, 4.8], [5.4, 9]]), 1.3, '#b5604f');
    if (p.mo > .3) { const M = curve(q([[4.6, 12.6], [11.4, 12], [11, 12.6 + 5 * p.mo], [6.6, 13 + 5 * p.mo]])); G.c.fillStyle = '#6b1a2b'; G.c.fill(M); line(q([[4.6, 12.6], [11.4, 12]]), 2.2, '#fff'); G.c.strokeStyle = INK; G.c.lineWidth = 1.7 * G.lw; G.c.stroke(M); }
    else line(q([[5, 14.2], [8, 13.9], [11.6, 14.4]]), 1.9);
    // headband and fringe
    cel(curve(q([[-16, -12, 1], [0, -10.5], [15.4, -13, 1], [16, -7.4, 1], [1, -4.6], [-15, -5, 1]])), t.main, t.dark, { off: 2, lw: 3.8 });
    cel(curve(q([[5, -11], [13, -12.4], [13.6, -8], [6, -6.2]])), '#e9eef8', '#97a4c4', { off: 1.6, lw: 3.2 });
    cel(curve(q([[-17, -4], [-18, -16], [-8, -27], [6, -28], [15, -21], [19, -11, 1], [14, -16], [11.4, -8, 1], [8.4, -17.4], [3, -7.4, 1], [1, -17], [-4.6, -11], [-7.6, 9, 1], [-11, -2], [-13.6, 6, 1]])), C.hair, C.hs, { off: 4, hi: '#5d6fb8', hiOff: 2.6 });
    line(q([[-9, -17], [-1, -21.4], [6, -20]]), 2.4, '#7e90d6');
  }
};

const sb = { ...ROOT, a1: 38, a2: 48, b1: 30, b2: 60, sw: 122, two: 1, nx: -30, fx: 32, fr: 0, nr: 0, hy: 12, to: 5, hd: 0, hx: -2, eye: 'open', tw: 2, sc: -62 };
const samTip = (clip, t) => { const p = CHAR.samurai.clips[clip].pose(t), J = solve(SAM, p), m = rootMap(SAM, p), d = dir(p.sw + 6); return [m([J.N.h[0] + d[0] * 124, J.N.h[1] + d[1] * 124]), m([J.N.h[0] + d[0] * 48, J.N.h[1] + d[1] * 48])]; };
define('samurai', { num: 0, group: 'Heroes', box: [-173, -435, 451, 483], tip: samTip,  name: 'Samurai', role: 'Hero, melee', S: SAM, h: 305, stride: 2 * 46 / (.58 * 1.04), clips: {
    idle: { dur: 3.2, loop: 1, k: 2, pose(t) { const b = sn(t / 3.2), b2 = sn(t / 3.2 - .08); return { ...sb, hy: 12 + b * 2.2, to: 5 + b * .8, a1: 38 + b2 * 2, a2: 48 - b2 * 1.5, sw: 122 + sn(t / 3.2 - .14) * 2.4, hd: -b * .8, wv: .42 + sn(t / 3.2) * .1, eye: t > 2.5 && t < 2.6 ? 'shut' : 'open' }; }, ev: [] },
    walk: { dur: 1.04, loop: 1, k: 1, pose(t) { const u = t / 1.04, n = step(u, 46, 13), f = step(u + .5, 46, 13), s = cs(u); return { ...sb, two: 0, nx: n[0] - 3, ny: n[1], nr: n[2] * .8, fx: f[0] + 3, fy: f[1], fr: f[2] * .8, hy: 10 + cs(u * 2 - .06) * 3.4, hx: 3, to: 8 + cs(u * 2) * 1.2, tw: -s * 5, a1: -26 - s * 9, a2: 22 - s * 4, sw: -64 - s * 5, b1: s * 26 + 4, b2: 34 + s * 12, hd: 1, wv: .95, eye: 'mad' }; }, ev: [[.02, 'step3'], [.54, 'step3']] },
    attack: { dur: 1.35, k: 1, land: [.41, .76], pose: keyed(sb, [[0, { eye: 'mad' }], [.24, { a1: 128, a2: 58, sw: 232, to: -9, hx: -14, hy: 14, tw: -6, nx: -34, fx: 24, wv: .2 }, 'out'], [.32, { a1: 132, sw: 238, to: -11 }], [.42, { a1: 48, a2: 12, sw: 52, to: 24, hx: 30, hy: 30, tw: 9, fx: 76, nx: -36, nr: 24, ny: -8, wv: 1, mo: 1, hd: 6 }, 'snap'], [.6, { sw: 42, a1: 44, to: 26, hx: 33 }], [.68, { sw: 24, a1: 28, a2: 14, tw: 11, mo: 0, wv: .7 }], [.78, { a1: 134, a2: 22, sw: 206, to: -2, hx: 40, hy: 12, tw: -2, mo: 1, wv: .9, hd: -4 }, 'snap'], [.98, { a1: 138, sw: 214, mo: .4 }], [1.35, { ...sb }]]), ev: [[.05, 'draw'], [.33, 'slash1'], [.41, 'cut1'], [.69, 'slash2'], [.76, 'cut2']], trail: [[.33, .5], [.69, .86]] },
    hit: { dur: .46, k: .5, pose: keyed(sb, [[0, { fl: 1, eye: 'hurt', to: -12, hd: -14, rx: -8, hx: -12, a1: 60, a2: 50, sw: 160, hy: 14, wv: 1, mo: .6 }], [.07, { fl: 0, rx: -13, to: -15 }, 'out'], [.24, { to: 12, hd: 6, hy: 22, a1: 40, sw: 128, eye: 'mad', mo: 0 }], [.46, { ...sb }]]), ev: [[0, 'hurtSam']] },
    strike: { dur: .62, k: .5, land: [.3], ev: [[.16, 'slash1'], [.3, 'cut1']], trail: [[.19, .46]], pose: keyed(sb, [[0, { eye: 'mad' }], [.14, { a1: 130, a2: 56, sw: 234, to: -9, hx: -10, hy: 14, tw: -6, wv: .2 }, 'out'], [.19, { sw: 238 }], [.3, { a1: 48, a2: 12, sw: 52, to: 24, hx: 26, hy: 30, tw: 9, fx: 70, nx: -36, nr: 24, ny: -8, wv: 1, mo: 1, hd: 6 }, 'snap'], [.42, { sw: 40, a1: 44 }], [.62, { ...sb }]]) },
    jump: jumpClip(sb, { sw: 150, a1: 60 }),
    defend: guard(sb, { a1: 84, a2: 52, sw: 196, to: -4, hy: 26, nx: -44, fx: 40 }),
    special: { dur: .8, k: .5, land: [.46], ev: [[.04, 'draw'], [.24, 'samDash'], [.42, 'slash2'], [.46, 'cut2']], trail: [[.4, .62]], pose: keyed(sb, [[0, { eye: 'mad' }], [.2, { two: 0, a1: -34, a2: 20, sw: -74, b1: 60, b2: 60, to: 34, hy: 52, hx: -10, nx: -64, nr: 34, ny: -4, fx: 44, wv: .1, hd: 4 }, 'out'], [.26, { to: 46, hx: 26, fx: 78, nx: -92, nr: 52, ny: -14, wv: 1.1 }, 'snap'], [.4, { sw: -66 }], [.48, { a1: 116, a2: 8, sw: 132, b1: -40, b2: 20, to: 26, hx: 34, mo: 1, tw: 10 }, 'snap'], [.6, { sw: 146, a1: 124 }], [.8, { ...sb }]]) },
    ultimate: { dur: 1.75, k: 2, land: [1], ev: [[.05, 'draw'], [.3, 'samCharge'], [.92, 'slash1'], [1, 'samMoon']], trail: [[.92, 1.3]], pose: keyed(sb, [[0, { eye: 'shut' }], [.35, { a1: 168, a2: 24, sw: 196, to: -6, hy: 8, hx: -8, wv: .9, hd: -4 }, 'out'], [.7, { sw: 206, a1: 174, wv: 1.2, eye: 'mad' }], [.9, { sw: 226, to: -14, hx: -16, hy: 16 }], [1, { a1: 40, a2: 6, sw: 38, to: 34, hx: 40, hy: 44, fx: 92, nx: -52, nr: 40, ny: -10, mo: 1.2, tw: 11, hd: 2 }, 'snap'], [1.35, { sw: 34 }], [1.75, { ...sb }]]) },
    victory: { dur: 2.4, k: 3, ev: [[.5, 'slash2'], [1.25, 'draw']], pose: keyed(sb, [[0, {}], [.4, { hy: 2, to: -2, nx: -16, fx: 20, a1: 150, a2: 10, sw: 176, two: 0, b1: 8, b2: 20 }, 'out'], [.6, { a1: 70, a2: 8, sw: 66, wv: .9 }, 'snap'], [.9, {}], [1.3, { a1: 34, a2: 84, sw: 206, b1: -14, b2: 34, to: -4, hd: -5, eye: 'shut', wv: .7 }], [1.6, { eye: 'open' }], [2.4, { wv: .9 }]]) },
    die: { dur: 3, k: 4, pose: keyed({ ...sb, eye: 'hurt' }, [[0, { fl: 1, to: -14, hd: -16, hx: -14, rx: -8, a1: 60, sw: 160, wv: .8, mo: .8 }], [.07, { fl: 0 }], [.4, { to: 6, hx: 2, hd: 8, a1: 40, a2: 50, sw: 150, two: 0, b1: -10, b2: 40, wv: .3, mo: 0 }], [.8, { hy: 74, hx: -4, to: 17, a1: 66, a2: 24, sw: 4, b1: 10, b2: 30, nx: -68, ny: 0, nr: 62, fx: 26, hd: 18, wv: .1, eye: 'mad' }, 'in'], [.9, { hy: 78, sy: .98 }], [1.35, { sy: 1, to: 19, hd: 14 }], [1.7, { hd: 32, to: 25, eye: 'shut' }], [2.05, {}], [2.6, { al: 0 }, 'lin'], [3, {}]]), ev: [[0, 'hurtSam'], [.78, 'plant'], [1.95, 'petals']] }
  } });

/* ================= ASSASSIN ================= */
const NIN = { ...HUM, sh: [18, -72],
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(NIN, p), { T, H } = J, b = '#463f58', d = '#28233a', hi = '#8d83ab', st = '#c8cedd', sd = '#7a829c', skin = '#e8b795', sk = '#a9705f';
    const knife = (A, k) => { const f = hold(A, k); cel(poly(f.all([[-3, -7], [3, -7], [3.4, 13], [-3.4, 13]])), '#5b2b45', '#381a2e', { off: 1.4, lw: 4 }); dot(f.p(0, 17), 5.4, 5.4, 0, INK); dot(f.p(0, 17), 2.6, 2.6, 0, '#f2b93b'); cel(curve(f.all([[-4.6, -10, 1], [5, -10, 1], [7, -34], [2, -56], [-9, -74, 1], [-6, -50], [-5, -30]])), '#f7fbff', '#93a5c6', { off: 2.6, lw: 4.4 }); line(f.all([[1, -15], [1.6, -36], [-4, -60]]), 1.5, '#7d90b5'); cel(poly(f.all([[-10, -12], [10, -12], [8, -7], [-8, -7]])), '#f2b93b', '#b0701f', { off: 1.4, lw: 3.8 }); };
    const arm = (A, far) => { limb(A.s, A.e, A.h, [[0, 13, 13], [.6, 11, 11], [1, 8.6, 9.6], [2, 6.6, 6.6]], far ? '#393349' : b, d, { off: 4, hi: far ? null : hi, hiOff: 2 }); const q = limbPts(mix(A.e, A.h, .16), mix(A.e, A.h, .5), mix(A.e, A.h, .86), [[0, 10, 11], [2, 8, 8]], 0, 2, 0, 0); cel(poly(q), far ? sd : st, far ? '#565d78' : sd, { off: 3, hi: far ? null : '#fff', hiOff: 1.6 }); for (const k of [.36, .62]) { const m = mix(A.e, A.h, k), n = dir(A.a + 90); line([[m[0] - n[0] * 7, m[1] - n[1] * 7], [m[0] + n[0] * 7, m[1] + n[1] * 7]], 2.4, t.main); } };
    const leg = (l, far) => { limb(l.h, l.k, l.a, [[0, 17, 18], [.5, 16, 16], [1, 10.5, 11.5], [1.4, 11, 11], [2, 7.5, 7.5]], far ? '#393349' : b, d, { off: 5, hi: far ? null : hi, hiOff: 2 }); boot(l, far ? '#302a40' : '#3a3349', '#1f1a2b', { cuff: far ? sd : st, cuffd: sd, hi: far ? null : '#6d6488' }); const k = frame(l.k[0], l.k[1], 0); cel(curve(k.all([[-2, -11], [10, -8], [12, 4], [4, 12], [-4, 6]])), far ? sd : st, sd, { off: 2, lw: 4 }); };
    withRoot(NIN, p, () => {
      const kn = T.p(-14, -76), F = p.wv; ribbon(kn, 150, 15, 24, .3 + F * .66, ph, t.main, t.dark, { amp: 17, hang: -20, back: -92, notch: 1, hi: t.light, hiOff: 2 }); ribbon(kn, 116, 14, 20, .14 + F * .66, ph + 1.4, t.dark, '#0008', { amp: 19, hang: -12, back: -80, notch: 1 });
      if (p.kf > -900) knife(J.F, p.kf); arm(J.F, 1); fist(J.F.h, J.F.a, '#393349', d); leg(J.f, 1);
      // split tails of the tunic
      ribbon(T.p(-12, -6), 58, 22, 16, .06 + F * .5, ph + .6, b, d, { amp: 8, hang: -8, back: -60 }); leg(J.n);
      cel(curve(T.all([[-17, -4, 1], [-19, -24], [-28, -54], [-25, -74], [-10, -84], [10, -84], [23, -73], [25, -52], [18, -24], [17, -4, 1]])), b, d, { off: 7, hi, hiOff: 2.4, inside() {
        cel(curve(T.all([[-22, -70], [0, -62], [24, -72], [22, -46], [2, -36], [-22, -46]])), '#5d5575', '#373049', { off: 4, lw: 4, hi, hiOff: 2 }); line(T.all([[2, -62], [2, -37]]), 2.6); line(T.all([[-20, -32], [18, -34]]), 2, d); } });
      line(T.all([[-22, -74], [-2, -46], [17, -18]]), 9, INK, 1); line(T.all([[-22, -74], [-2, -46], [17, -18]]), 5.4, '#8a5a3c', 1); for (const k of [.3, .5, .7]) { const m = mix(T.p(-22, -74), T.p(17, -18), k); line([[m[0] - 3, m[1] - 7], [m[0] + 5, m[1] + 6]], 3.4, st); }
      ribbon(T.p(6, -4), 54, 20, 14, F * .45, ph + 1.8, t.main, t.dark, { amp: 7, hang: 3, back: -52, notch: 1 });
      cel(curve(T.all([[-19, -17, 1], [0, -13], [18, -17, 1], [20, 1, 1], [0, 6], [-21, 1, 1]])), t.main, t.dark, { off: 3.4, hi: t.light, hiOff: 2 }); cel(poly(T.all([[2, -14], [15, -15], [16, 0], [3, 2]])), st, sd, { off: 2, lw: 4 });
      this.head(H, p, t, { b, d, hi, skin, sk });
      cel(curve(T.all([[-20, -80], [-6, -92], [12, -92], [25, -80], [22, -68], [4, -60], [-18, -66]])), t.main, t.dark, { off: 5, hi: t.light, hiOff: 2.4, inside() { line(T.all([[-16, -76], [4, -70], [22, -78]]), 2.4, t.dark); } });
      if (p.kn > -900) knife(J.N, p.kn); arm(J.N); fist(J.N.h, J.N.a, b, d); const P = frame(J.N.s[0], J.N.s[1], -clamp(p.a1, -40, 100) * .5);
      cel(curve(P.all([[-17, -2], [-12, -14], [4, -17], [17, -8], [18, 6, 1], [2, 12], [-17, 8, 1]])), st, sd, { off: 4, hi: '#fff', hiOff: 2 }); line(P.all([[-13, 3], [2, 6], [15, 1]]), 2.6, t.main);
    });
  },
  head(H, p, t, C) {
    const h = H.sub(2, -21, 0), q = a => h.all(a), st = p.eye;
    cel(curve(q([[-16, 26], [-23, 8], [-28, -10], [-34, -26, 1], [-18, -33], [2, -37], [16, -28], [21, -12, 1], [17, 6], [12, 25], [0, 30]])), C.b, C.d, { off: 7, hi: C.hi, hiOff: 3 });
    const O = curve(q([[2, -24], [14, -20], [19, -9], [17, 8], [9, 23], [-3, 18], [-9, 4], [-7, -14]]));
    cel(O, C.skin, C.sk, { off: 2, lw: 4.2, inside() { fill(q([[-14, -30], [24, -30], [22, -4], [8, -4.6], [-12, -1]]), '#241d33', 1); fill(q([[-14, 5.4, 1], [4, 4.4], [13, 2, 1], [22, 6, 1], [16, 30, 1], [-14, 30, 1]]), t.dark); fill(q([[2, 6], [13, 3.4, 1], [22, 6, 1], [16, 30, 1], [6, 30, 1]]), t.main); line(q([[-14, 5.4], [4, 4.6], [13, 2.2], [22, 6]]), 2.6); line(q([[2, 11], [14, 10]]), 1.8, t.dark); line(q([[3, 16], [12, 15]]), 1.8, t.dark); } });
    if (st === 'mad' || st === 'open') { for (const e of [[[-3, -4.4, 1], [4, -2.6], [8.6, -.2, 1], [6, 3], [0, 2.6]], [[11, -.4, 1], [16.4, -3.6, 1], [16.6, 1], [13, 2.6]]]) { fill(q(e), INK); const m = e.reduce((a, b) => [a[0] + b[0] / e.length, a[1] + b[1] / e.length], [0, 0]); fill(q(e.map(v => [m[0] + (v[0] - m[0]) * .74, m[1] + .2 + (v[1] - m[1]) * .66, v[2]])), '#fff3b0'); dot(h.p(m[0] + .8, m[1]), 1.1, 1.7, 0, INK); } }
    else { eye(h, 3, 0, 9, 6, st, ['#fff', '#fff']); eye(h, 13, 0, 5, 5.6, st, ['#fff', '#fff'], { far: 1 }); }
    line(q([[-6, -18], [4, -24], [15, -20], [19.4, -10]]), 2.4, C.hi);
    cel(curve(q([[-2, -22], [9, -26], [17, -19], [15, -13], [6, -17], [-3, -14]])), '#c8cedd', '#7a829c', { off: 2, lw: 4 }); dot(h.p(8, -19.6), 2.4, 2.4, 0, t.main);
  }
};
const nb = { ...ROOT, a1: 6, a2: 84, b1: 52, b2: 62, kn: -86, kf: 84, nx: -40, fx: 36, hy: 30, to: 16, hd: -8, hx: -2, eye: 'open', wv: .4 };
const ninTip = (clip, t) => { const p = CHAR.assassin.clips[clip].pose(t), J = solve(NIN, p), m = rootMap(NIN, p), A = p.kn > 0 ? J.N : p.b1 > p.a1 ? J.F : J.N, d = dir(A.a + (A === J.N ? p.kn : p.kf)); return [m([A.h[0] + d[0] * 74, A.h[1] + d[1] * 74]), m([A.h[0] + d[0] * 14, A.h[1] + d[1] * 14])]; };
define('assassin', { num: 1, group: 'Heroes', name: 'Assassin', role: 'Hero, melee, fastest', S: NIN, h: 290, box: [-210, -333, 481, 369], tip: ninTip, stride: 2 * 58 / (.58 * .72), clips: {
  idle: breathe(nb, 2.8, (p, u) => { p.kn += sn(u) * 4; }),
  walk: stroll(nb, .72, 58, { lift: 20, lean: 14, more(p, u, s) { p.a1 = -44 - s * 8; p.a2 = 20; p.b1 = -30 + s * 8; p.b2 = 26; p.kn = -10; p.kf = -8; p.hy += 4; } }),
  attack: { dur: .95, k: .5, land: [.22, .42], ev: [[.14, 'ninSwing'], [.22, 'ninCut'], [.34, 'ninSwing'], [.42, 'ninCut2']], trail: [[.15, .32], [.34, .54]], pose: keyed(nb, [[0, { eye: 'mad' }], [.12, { b1: 20, b2: 110, to: 2, hx: -10, a1: -30 }, 'out'], [.22, { b1: 96, b2: 4, kf: 60, to: 28, hx: 30, fx: 72, nr: 26, ny: -6, wv: 1 }, 'snap'], [.33, { b1: 40, b2: 40, a1: -50, a2: 40, kn: 60 }], [.42, { a1: 92, a2: 6, kn: 40, b1: -30, b2: 30, to: 34, hx: 38, tw: 12 }, 'snap'], [.58, { a1: 104 }], [.59, { kn: 40 }], [.95, { ...nb }]]) },
  strike: { dur: .36, k: .5, land: [.14], ev: [[.06, 'ninSwing'], [.14, 'ninCut']], pose: keyed(nb, [[0, { eye: 'mad', a1: -40, a2: 60, kn: 60 }], [.05, { to: 4 }], [.14, { a1: 92, a2: 4, kn: 30, b1: -30, b2: 40, to: 32, hx: 34, fx: 74, nr: 26, ny: -6, tw: 12, wv: 1 }, 'snap'], [.22, { a1: 102 }], [.36, { ...nb }]]) },
  hit: hit(nb, { ev: 'hurtSam' }), jump: jumpClip(nb, { a1: -60, a2: 20, b1: -40, b2: 20, to: 30 }), defend: guard(nb, { a1: 66, a2: 72, b1: 82, b2: 60, kn: 40, kf: -50, to: 0, hy: 36 }),
  special: { dur: .9, k: .5, land: [.55], ev: [[.02, 'ninSmoke'], [.32, 'ninSmoke'], [.48, 'ninSwing'], [.55, 'ninCut2']], pose: keyed(nb, [[0, { eye: 'mad' }], [.14, { hy: 66, to: 40, a1: 60, b1: 70, b2: 80 }, 'out'], [.2, { al: 0, sx: .6, sy: 1.2 }], [.31, { a1: 150, a2: 40, kn: 60, b1: 140, b2: 50, kf: 60, hy: 6, to: -14, ry: -40, sx: 1, sy: 1, nx: -30, ny: -10, nr: 40 }], [.36, { al: 1 }], [.46, {}], [.55, { ry: 0, a1: 50, a2: 6, kn: 20, b1: 70, b2: 4, kf: 20, hy: 50, to: 42, hx: 30, fx: 76, wv: 1.2, nr: 34 }, 'snap'], [.7, {}], [.9, { ...nb }]]) },
  ultimate: { dur: 1.75, k: 2, land: [1], ev: [[.1, 'ninSmoke'], [.5, 'ninCharge'], [.94, 'ninSwing'], [1, 'ninHunt']], pose: keyed(nb, [[0, {}], [.3, { a1: 70, a2: 86, kn: 0, b1: 78, b2: 80, kf: 0, hy: 14, to: 2, hd: 10, eye: 'shut', nx: -22, fx: 24 }, 'out'], [.75, { wv: 1.2 }], [.88, { eye: 'mad', hy: 60, to: 30, hd: -8, a1: -50, a2: 20, kn: 40, b1: -40, b2: 20, kf: 40, nx: -60, nr: 40 }], [1, { a1: 104, a2: 4, b1: 84, b2: 4, kn: 20, kf: 0, to: 40, hx: 42, fx: 94, hy: 48, wv: 1.4 }, 'snap'], [1.4, {}], [1.75, { ...nb }]]) },
  victory: { dur: 2.4, k: 3, ev: [[.3, 'ninSwing'], [.8, 'draw']], pose: keyed(nb, [[0, {}], [.35, { a1: 60, a2: 60, kn: 300, b1: 30, hy: 10 }], [.75, { hy: 2, to: -2, hd: -4, nx: -14, fx: 16, a1: 30, a2: 100, kn: -90, b1: 24, b2: 108, kf: 90, wv: .7 }, 'out'], [1.6, { hd: 6, eye: 'shut' }], [2.4, { eye: 'open', hd: -4, wv: .95 }]]) },
  die: kneel(nb, 'ninFade', { a1: 50, a2: 0, kn: 0 }) } });
FX.smoke = (c, k, f) => { const r = 20 * (k < .2 ? .5 + k * 2.5 : 1) * (1 - Math.max(0, k - .4) / .6); c.beginPath(); c.arc(0, 0, Math.max(.1, r), 0, 7); INKED(c, f.col || '#5d5575', 5); c.beginPath(); c.arc(r * .2, -r * .25, r * .55, 0, 7); c.fillStyle = '#8d83ab'; c.fill(); };
FX.gash = (c, k, f) => { c.rotate(f.r); c.globalAlpha = k > .5 ? (1 - k) * 2 : 1; const l = 40 + 110 * Math.min(1, k * 4), w = 13 * (1 - k); for (const [m, col] of [[1.7, f.col || INK], [1, '#fff']]) { c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -w * m, l, 0); c.quadraticCurveTo(0, w * m, -l, 0); c.fillStyle = col; c.fill(); } };
const smokeAt = (a, y, n) => burst('smoke', ...a.P(0, y), a.s * 1.6, a.n(n), 210, { g: -60, life: .55 });
on('ninSmoke', a => { smokeAt(a, -110, 12); }); on('ninFade', a => { smokeAt(a, -60, 14); burst('leaf', ...a.P(0, -80), a.s, a.n(8), 180, { g: 60, life: 1.1, col: '#5d5575' }); });
on('ninCut', a => { a.hit(168, -128, '#fff'); add('gash', ...a.P(168, -128), a.s * .7, .22, { r: .7 * a.d }); jolt(4, .04); }); on('ninCut2', a => { a.hit(168, -118, '#ffe95c'); add('gash', ...a.P(168, -118), a.s, .26, { r: -.7 * a.d }); jolt(8, .08); });
on('ninCharge', a => add('twinkle', ...a.P(20, -190), a.s, .4)); on('ninHunt', a => { for (let i = 0; i < 9; i++) add('gash', ...a.P(150 + (i % 3) * 50 - 40, -70 - i * 17), a.s * 1.1, .3 + i * .03, { r: (i % 2 ? .6 : -.5) + i * .1 }); jolt(14, .12); a.land(); });
sound('ninSwing', v => smp('swish3', v * .6, 1.35)); sound('ninCut', v => { smp('blade1', v * .5, 1.5); smp('hit1', v * .7, 1.2); }); sound('ninCut2', v => { smp('blade2', v * .6, 1.3); smp('hit3', v * .9, 1.15); }); sound('ninSmoke', v => { hiss(1400, 200, .7, .4, v * .6); tone('sine', 220, 70, .2, v * .4); }); sound('ninFade', v => { hiss(900, 200, .7, .6, v * .5); }); sound('ninCharge', v => tone('sine', 700, 2100, .4, v * .14, 0, .1)); sound('ninHunt', v => { for (let i = 0; i < 6; i++) smp('blade1', v * .4, 1.2 + i * .08, i * .045); smp('boom', v * .5, 1.1); });

/* ================= GUNSLINGER ================= */
const GUN = { ...HUM, sh: [19, -72],
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(GUN, p), { T, H } = J, b = '#9a6840', d = '#5f3b2b', hi = '#d9a873', skin = '#d9a077', sk = '#9c5f48', F = p.wv, lea = '#4a3330', ld = '#2c1d20';
    const gun = (A, k) => { const f = hold(A, k); cel(curve(f.all([[-1, 2], [9, 0], [22, 12], [20, 20], [11, 18], [1, 12]])), '#8a4a2c', '#5a2c1e', { off: 2, lw: 4 }); cel(poly(f.all([[-5, 6], [6, 6], [6, -16], [5, -62], [-4, -62], [-6, -16]])), '#c3cad8', '#6f7890', { off: 2.6, lw: 4.4, hi: '#fff', hiOff: 1.6 }); cel(curve(f.all([[-8, -2], [8, -2], [9, -18], [-8, -18]])), '#e2b04a', '#a06a22', { off: 2.4, lw: 4 }); line(f.all([[-3, -4], [-3, -16]]), 1.8, '#7c4f18'); line(f.all([[3, -4], [3, -16]]), 1.8, '#7c4f18'); line(f.all([[-5, 7], [-11, 11]]), 4.6); line(f.all([[-4, -60], [-8, -61]]), 4); };
    const arm = (A, far) => { limb(A.s, A.e, A.h, [[0, 15, 15], [.8, 12, 13], [1.2, 11, 12], [2, 12, 13]], far ? '#7c5234' : b, d, { s1: 1.74, cap1: 0, off: 5, hi: far ? null : hi, hiOff: 2.2 }); const m = mix(A.e, A.h, .56), n = mix(A.e, A.h, .82); cel(poly(limbPts(m, mix(m, n, .5), n, [[0, 14, 15], [2, 14, 15]], 0, 2, 0, 0)), t.main, t.dark, { off: 4, lw: 4 }); };
    const leg = (l, far) => { limb(l.h, l.k, l.a, [[0, 18, 18], [.6, 16, 16], [1, 12, 13], [2, 10, 10]], far ? '#4a4357' : '#5e566d', '#322c40', { off: 5, hi: far ? null : '#8f86a3', hiOff: 2 }); boot(l, far ? '#5a3b30' : '#74493a', '#3a241f', { cuff: far ? '#6b4637' : '#8f5b44', cuffd: '#4c2e26', hi: far ? null : '#b98062', more(f) { line(f.all([[-14, 2], [-21, 1]]), 5); dot(f.p(-23, 1), 6, 6, 0, INK); dot(f.p(-23, 1), 3.4, 3.4, 0, '#e2b04a'); } }); };
    withRoot(GUN, p, () => {
      // back of the long coat, lining in the team colour
      const lag = F * 46, w = Math.sin(ph) * 7; cel(curve(T.all([[-20, -40, 1], [22, -40, 1], [28, 10], [30 - lag * .3, 84 + w * .4, 1], [4 - lag * .7, 78 - w], [-22 - lag, 92 + w - lag * .4, 1], [-34 - lag * .7, 40], [-26, -6]])), t.dark, '#0006', { off: 0 });
      if (p.g2 > .5) gun(J.F, 0); arm(J.F, 1); fist(J.F.h, J.F.a, lea, ld); leg(J.f, 1); leg(J.n);
      cel(curve(T.all([[-17, 2, 1], [-18, -22], [-26, -52], [-24, -73], [-10, -84], [10, -84], [23, -72], [25, -50], [19, -22], [18, 2, 1]])), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.4, inside() { fill(T.all([[0, -90], [16, -90], [14, -60], [8, -52], [2, -62]]), '#fff6e4', 1); line(T.all([[8, -54], [7, 4]]), 2.6); for (const y of [-42, -30, -18]) dot(T.p(12, y), 2.5, 2.5, 0, '#ffd98a'); } });
      // gun belt
      cel(poly(T.all([[-20, -10], [20, -14], [21, -3], [-20, 1]])), lea, ld, { off: 2, lw: 4.4 }); for (let i = 0; i < 6; i++) { const q = T.p(-16 + i * 5, -9 - i * .5); line([q, [q[0], q[1] + 7]], 2.6, '#e2b04a'); } cel(poly(T.all([[8, -15], [20, -16], [20, -1], [9, 0]])), '#ffd98a', '#b0701f', { off: 2, lw: 4 });
      cel(curve(T.all([[-14, -2], [-2, -3], [-1, 26], [-6, 34], [-14, 28]])), lea, ld, { off: 3, lw: 4 });
      // near coat panel
      cel(curve(T.all([[-13, -86, 1], [-3, -84, 1], [-4, -50], [-8, -8], [-8 - lag * .3, 40], [-14 - lag * .6, 86 + w * .6, 1], [-40 - lag, 78 + w - lag * .4, 1], [-36 - lag * .5, 34], [-25, -10], [-30, -54], [-27, -76]])), b, d, { off: 7, hi, hiOff: 2.6, inside() { line(T.all([[-20, -30], [-22, 10], [-26 - lag * .5, 60]]), 2.4, d); } });
      cel(curve(T.all([[12, -86, 1], [22, -80], [28, -52], [22, -12], [24 - lag * .1, 36, 1], [17, 30, 1], [16, -20], [19, -54]])), b, d, { off: 3, lw: 4.2 });
      this.head(H, p, t, { skin, sk, b, d, hi, ph });
      ribbon(T.p(-14, -78), 52, 12, 16, .25 + F * .7, ph + .4, t.main, t.dark, { amp: 16, hang: -16, back: -90, notch: 1 }); cel(curve(T.all([[-17, -84], [0, -90], [20, -84], [18, -72], [8, -58, 1], [-4, -68], [-17, -74]])), t.main, t.dark, { off: 4, hi: t.light, hiOff: 2, inside() { for (const [x, y] of [[-6, -78], [6, -80], [6, -70], [14, -76]]) dot(T.p(x, y), 1.8, 1.8, 0, '#fff'); } });
      gun(J.N, p.gk); arm(J.N); fist(J.N.h, J.N.a, lea, ld);
    });
  },
  head(H, p, t, C) {
    const h = H.sub(2, -21, 0), hr = '#4a2c26', hd = '#2a1718';
    visage(h, p, C, { iris: ['#c9a35a', '#5c3a1c'], brow: 4, narrow: .9, back(q) { cel(curve(q([[-16, -10], [-20, 2], [-20, 18], [-13, 24, 1], [-11, 14], [-6, 18, 1], [-4, -2], [6, -18]])), hr, hd, { off: 4 }); }, inside(q) { fill(q([[-12, 6], [-3, 9], [4, 11.4], [14, 10], [18, 14], [10, 28], [-6, 24]]), '#7a4a3c'); fill(q([[5, 12.6], [11, 12], [12, 16], [6, 16.6]]), C.skin); } });
    const q = a => h.all(a); line(q([[7.6, -1], [9, 5], [8, 9]]), 2, '#f6cda8'); line(q([[-8, -6], [-7, 4], [-9, 10]]), 5.4, hr);
    const u = h.sub(0, -14, p.hat || 0), r = a => u.all(a);
    cel(curve(r([[-15, -2], [-16, -20], [-9, -33], [1, -29], [10, -34], [17, -20], [17, -2]])), C.b, C.d, { off: 6, hi: C.hi, hiOff: 2.6, inside() { line(r([[1, -29], [2, -20]]), 2.6, C.d); fill(r([[-22, -13, 1], [0, -9], [22, -14, 1], [22, 2, 1], [-22, 2, 1]]), t.main); line(r([[-22, -13], [0, -9], [22, -14]]), 4); } });
    cel(curve(r([[-41, -7], [-30, -3], [-14, -4], [4, -1], [20, -4], [35, -7], [41, -4], [30, 5], [8, 9], [-16, 7], [-34, 2]])), C.b, C.d, { off: 3.4, hi: C.hi, hiOff: 2.2 });
  }
};
const gb = { ...ROOT, a1: 6, a2: 46, gk: 0, g2: 0, hat: 0, b1: -8, b2: 40, nx: -26, fx: 28, hy: 7, to: -2, hd: 4, eye: 'open', wv: .4 };
const shotKeys = (o, n, t0, gap) => { const K = []; for (let i = 0; i < n; i++) { const t = t0 + i * gap; K.push([t, { ...o }], [t + .03, { a1: o.a1 + 16, a2: o.a2 - 2, gk: 20, to: o.to - 4, hx: o.hx - 6, wv: .9 }, 'out']); } return K; };
const aimed = { a1: 84, a2: 4, gk: 0, to: 3, hx: 6, nx: -38, fx: 36, hy: 14, b1: -30, b2: 60, hd: 0, eye: 'mad' };
define('gunslinger', { num: 2, group: 'Heroes', name: 'Gunslinger', role: 'Hero, ranged, six shots then a reload', ranged: 1, S: GUN, h: 315, box: [-225, -328, 426, 451], stride: 2 * 44 / (.58 * 1.06), clips: {
  idle: breathe(gb, 3.2, (p, u) => { if (u > .4 && u < .6) p.gk = E.io((u - .4) / .2) * 360; }), walk: stroll(gb, 1.06, 44, { more(p, u, s) { p.a1 = 4 - s * 12; } }),
  attack: { dur: 2.3, k: 2, land: [.2, .38, .56, .74, .92, 1.1], ev: [...[0, 1, 2, 3, 4, 5].map(i => [.2 + i * .18, 'gunShot']), [1.4, 'gunReload']], pose: keyed(gb, [[0, {}], [.14, aimed, 'snap'], ...shotKeys(aimed, 6, .2, .18), [1.25, { ...aimed }], [1.45, { a1: 30, a2: 88, gk: 60, b1: 40, b2: 74, to: 6, hd: 14 }], [1.75, { b1: 46, b2: 60 }], [1.9, { gk: 420, b1: -8, b2: 40 }], [2.3, { ...gb, gk: 360 }]]) },
  strike: { dur: .32, k: .5, land: [.09], ev: [[.09, 'gunShot']], pose: keyed(gb, [[0, { ...aimed, a1: 74 }], [.09, aimed, 'snap'], [.12, { a1: 102, gk: 22, to: -4, hx: -2, wv: 1 }, 'out'], [.32, { ...aimed }]]) },
  hit: hit(gb, { ev: 'hurtSam' }), jump: jumpClip(gb, { a1: 80, a2: 10, b1: 120, b2: 20, hat: -12 }), defend: guard(gb, { a1: 76, a2: 78, gk: -10, b1: 80, b2: 80, to: -6, hd: 14, hy: 22, nx: -40, fx: 34, hat: 6 }),
  special: { dur: .95, k: .5, land: [.78], ev: [[.04, 'leap'], [.5, 'gunReload'], [.78, 'gunShot2']], pose: keyed(gb, [[0, { eye: 'mad', hy: 40, to: 40, wv: 0 }], [.12, { hy: 74, to: 70, a1: 80, a2: 90, b1: 90, b2: 70, nx: -10, ny: -20, nr: 50, fx: 20, fy: -30, fr: 40, ry: 20, rr: 40, hd: 40 }], [.6, { rr: 360 }, 'lin'], [.601, { rr: 0, ry: 0 }], [.7, { hy: 70, nx: -66, ny: 0, nr: 60, fx: 30, fy: 0, fr: 0, to: 4, hd: 0, a1: 84, a2: 4, b1: 70, b2: 24, wv: .8 }, 'out'], [.78, {}], [.81, { a1: 106, gk: 22, to: -8 }, 'out'], [.95, { ...gb }]]) },
  ultimate: { dur: 2.1, k: 3, land: [1.1], ev: [[.2, 'gunReload'], [.6, 'gunCock'], ...Array.from({ length: 9 }, (_, i) => [1 + i * .1, i === 1 ? 'gunStorm' : 'gunShot'])], pose: (() => { const w = keyed(gb, [[0, {}], [.3, { g2: 1, a1: 30, a2: 110, gk: 0, b1: 40, b2: 104, to: -2, hd: 14, eye: 'shut', hat: 5 }, 'out'], [.7, { wv: .9 }], [.92, { eye: 'mad', hd: -2, hat: 0, a1: 86, a2: 4, b1: 82, b2: 4, to: 6, hx: 8, nx: -52, fx: 52, hy: 30 }, 'snap'], [1.85, {}], [2.1, { ...gb }]]); return t => { const p = w(t); if (t > .98 && t < 1.85) { const k = Math.floor((t - .98) / .05) % 2; p[k ? 'a1' : 'b1'] += 13; p.hx -= k * 3; p.wv = 1.1; } return p; }; })() },
  victory: { dur: 2.4, k: 3, ev: [[.2, 'gunSpin'], [1.2, 'gunCock']], pose: keyed(gb, [[0, {}], [.2, { a1: 60, a2: 60 }], [1, { gk: 720 }, 'lin'], [1.2, { a1: 30, a2: 126, gk: 700, to: -5, hd: -4 }], [1.6, { b1: 110, b2: 92, hd: 14, hat: 8, eye: 'shut' }, 'out'], [2.4, { wv: .8 }]]) },
  die: fall(gb, GUN, 26, { dur: 2, end: 'poof' }) } });
FX.bullet = (c, k, f) => { c.rotate(Math.atan2(f.vy, f.vx)); c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(-10, -9, 4, -8); c.quadraticCurveTo(20, -7, 24, 0); c.quadraticCurveTo(20, 7, 4, 8); c.quadraticCurveTo(-10, 9, -60, 0); INKED(c, '#ffb52b', 5); c.beginPath(); c.moveTo(-26, 0); c.lineTo(6, -5); c.lineTo(20, 0); c.lineTo(6, 5); c.closePath(); c.fillStyle = '#fff6c8'; c.fill(); };
FX.roll = (c, k, f) => { c.save(); c.scale(1.5, 1.7); FX.bullet(c, k, f); c.restore(); };
FX.muzzle = (c, k, f) => { c.rotate(f.r); const s = 1 - k * .7; c.scale(s, s); for (const [m, col] of [[1, '#ff9a2e'], [.62, '#ffe95c'], [.3, '#fff']]) { c.beginPath(); for (const [x, y] of [[0, -8], [18, -26], [24, -9], [62, 0], [24, 9], [18, 26], [0, 8]]) c.lineTo(x * m, y * m); c.closePath(); if (m === 1) INKED(c, col, 5); else { c.fillStyle = col; c.fill(); } } };
FX.casing = (c, k, f) => { c.rotate(f.r); c.fillStyle = INK; c.fillRect(-7, -4, 14, 8); c.fillStyle = '#ffd23c'; c.fillRect(-5, -2, 10, 4); };
const bang = (a, big, y = -228) => { const q = a.P(166, y); add('muzzle', q[0], q[1], a.s * (big ? 1.4 : .9), .1, { r: a.d > 0 ? 0 : Math.PI }); add('casing', ...a.P(90, y), a.s, .5, { vx: -120 * a.s * a.d, vy: -330 * a.s, g: 1300 * a.s, w: 14 }); a.shoot([170, y], { kind: big ? 'roll' : 'bullet', hit: big ? 'gunHit2' : 'gunHit', speed: 1700, arc: 0, size: .7 }); };
on('gunShot', a => { bang(a); jolt(3, 0); }); on('gunShot2', a => { bang(a, 1, -170); jolt(8, .05); }); on('gunStorm', a => { bang(a); for (let i = 0; i < 8; i++) bang(a, i % 3 === 0, -190 - i * 8); jolt(12, 0); });
impact('gunHit', (f, a) => { add('star', f.x, f.y, a.s * .7, .16, { col: '#ffb52b' }); }); impact('gunHit2', (f, a) => { add('star', f.x, f.y, a.s * 1.3, .22, { col: '#ffb52b' }); jolt(7, .06); });
on('gunReload', a => { for (let i = 0; i < a.n(6); i++) add('casing', ...a.P(50, -190), a.s, .7, { vx: (-60 + i * 26) * a.s, vy: -200 * a.s, g: 1300 * a.s, w: 9 + i }); });
const shotS = (v, r) => { hiss(3200 * r, 240, .5, .16, v * 1.1, 0, .002); smp('boom', v * .4, 1.9 * r); tone('square', 210 * r, 50, .09, v * .4); };
sound('gunShot', v => shotS(v * .8, 1)); sound('gunShot2', v => shotS(v * 1.1, .75)); sound('gunStorm', v => { for (let i = 0; i < 5; i++) shotS(v * .5, .85 + i * .06); }); sound('gunHit', v => smp('hit1', v * .6, 1.4)); sound('gunHit2', v => smp('hit3', v)); sound('gunCock', v => { tone('square', 1400, 900, .03, v * .2); tone('square', 900, 1500, .03, v * .2, .09); }); sound('gunReload', v => { for (let i = 0; i < 5; i++) tone('triangle', 1900 - i * 90, 1200, .04, v * .2, i * .06); smp('metal', v * .3, 1.9, .3); }); sound('gunSpin', v => { for (let i = 0; i < 6; i++) smp('swish3', v * .2, 1.6, i * .12); });

/* ================= ELEMENTALIST ================= */
const ELE = { ...HUM, sh: [15, -71], ua: 40, fa: 38,
  draw(p, team, ph, clip, tt) {
    const t = TEAMS[team], J = solve(ELE, p), { T, H } = J, b = '#2f7d68', d = '#174a45', hi = '#7fd0ae', gold = '#f2c14e', gd = '#a8701f', skin = '#f3cdb2', sk = '#c98f7e', F = p.wv, hr = '#f4f0fb', hs = '#b3a8d0';
    const fire = (q, s) => { if (s < .08) return; const f = frame(q[0], q[1], 0), w = Math.sin(ph * 5) * 3; for (const [m, col] of [[1, '#ff7a1a'], [.66, '#ffd23c'], [.34, '#fff']]) { const L = f.all([[0, -34 * s * m + w, 1], [9 * s * m, -14 * s * m], [15 * s * m, 2 * s * m], [0, 15 * s * m], [-15 * s * m, 2 * s * m], [-11 * s * m, -12 * s * m]]); if (m === 1) { line([...L, L[0]], 5, INK); } fill(L, col); } };
    const ice = (q, s) => { if (s < .08) return; const f = frame(q[0], q[1], ph * 20 % 360); const L = []; for (let i = 0; i < 12; i++) { const g = i * TAU / 12, r = (i % 2 ? 9 : i % 4 ? 17 : 24) * s; L.push([Math.cos(g) * r, Math.sin(g) * r]); } cel(poly(f.all(L)), '#d8fbff', '#79d3e6', { off: 3, lw: 4.4 }); dot(q, 5 * s, 5 * s, 0, '#fff'); };
    const arm = (A, far) => { fist0(A, far); limb(A.s, A.e, A.h, [[0, 13, 13], [.7, 12, 13], [1.1, 13, 18], [1.8, 17, 32]], far ? '#256553' : b, d, { s1: 1.78, cap1: 0, off: 6, hi: far ? null : hi, hiOff: 2.4 }); const m = mix(A.e, A.h, .72), n = mix(A.e, A.h, .82); cel(poly(limbPts(m, mix(m, n, .5), n, [[0, 17, 31], [2, 18, 34]], 0, 2, 0, 0)), gold, gd, { off: 3, lw: 4 }); };
    const fist0 = (A, far) => palm(A.h, A.a, far ? sk : skin, sk, { s: .94 });
    withRoot(ELE, p, () => {
      // floating ring of fire and ice
      const o = T.p(-10, -92), R = 66 * (1 + p.ring * .25); G.c.lineWidth = 11 * G.lw; G.c.strokeStyle = INK; G.c.beginPath(); G.c.arc(o[0], o[1], R, 0, 7); G.c.stroke(); G.c.lineWidth = 5.6 * G.lw; G.c.strokeStyle = gold; G.c.stroke();
      for (let i = 0; i < 6; i++) { const g = i * 60 + ph / TAU * 60 + p.ring * 200, q = [o[0] + Math.sin(g * RAD) * R, o[1] - Math.cos(g * RAD) * R], f = frame(q[0], q[1], g); if (i % 2) cel(poly(f.all([[0, -24], [8, -4], [0, 15], [-8, -4]])), '#d8fbff', '#79d3e6', { off: 3, lw: 4.2 }); else { cel(curve(f.all([[0, -26, 1], [9, -6], [7, 8], [0, 12], [-7, 8], [-9, -6]])), '#ff8a2a', '#d9481c', { off: 3, lw: 4.2 }); fill(f.all([[0, -12, 1], [4, 0], [0, 7], [-4, 0]]), '#ffe27a'); } }
      ribbon(H.p(-10, -26), 150, 34, 8, .1 + F * .55, ph, hr, hs, { amp: 10, hang: -12, back: -84, leaf: 1, lw: 4.6 }); ribbon(H.p(-14, -14), 120, 26, 6, .02 + F * .5, ph + 1, hr, hs, { amp: 12, hang: -4, back: -76, leaf: 1 });
      arm(J.F, 1); ice(J.F.h.map((v, i) => v + dir(J.F.a)[i] * 24), p.ic);
      const sh = l => { const f = frame(l.a[0], l.a[1], l.r); cel(curve(f.all([[-9, -10], [8, -10], [20, 2], [26, 8, 1], [-10, 8, 1]])), gold, gd, { off: 2.6, lw: 4.2 }); }; sh(J.f); sh(J.n);
      // robe: the hem follows both feet and trails behind when moving
      const L = Math.min(J.n.a[0], J.f.a[0]), Rr = Math.max(J.n.a[0], J.f.a[0]), y = Math.max(J.n.a[1], J.f.a[1]) - 2, kn = Math.max(J.n.k[0], J.f.k[0]), w = Math.sin(ph) * 5, A = T.p(-17, -14), B = T.p(17, -14), my = (A[1] + y) / 2;
      const hem = [[Rr + 17, y - 2, 1], [(L + Rr) / 2 + 8, y + 3 + w * .4], [L - 20 - F * 26, y - F * 12 + w, 1]];
      cel(curve([[...A, 1], [...B, 1], [Math.max(B[0] + 5, kn + 12), my], ...hem, [Math.min(A[0] - 9, L - 6 - F * 12), my]]), b, d, { off: 9, hi, hiOff: 3, inside() { line([[A[0] + 8, A[1] + 20], [L + 8, my + 10], [L - 4 - F * 12, y - 6]], 2.6, d); line([[A[0] + 18, A[1] + 34], [L + 24, y - 8]], 2.4, d); line(hem.map(v => [v[0], v[1] - 8]), 12, gd, 1); line(hem.map(v => [v[0], v[1] - 7]), 7, gold, 1);
        const c0 = T.p(3, -10), c1 = T.p(17, -10), e0 = [lerp(L, Rr, .52) + 4, y + 8], e1 = [Rr + 12, y + 8]; fill([c0, c1, [Math.max(B[0] + 2, kn + 8), my], e1, e0, [lerp(c0[0], e0[0], .5), my]], t.main, 1); fill([c0, mix(c0, c1, .3), [lerp(c0[0], e0[0], .5) + 7, my], mix(e0, e1, .3), e0, [lerp(c0[0], e0[0], .5), my]], t.dark, 1); line([c0, [lerp(c0[0], e0[0], .5), my], e0], 5, INK); line([c0, [lerp(c0[0], e0[0], .5), my], e0], 2.6, gold); } });
      cel(curve(T.all([[-16, -8, 1], [-17, -24], [-22, -52], [-20, -72], [-8, -82], [9, -82], [19, -71], [22, -56], [15, -26], [16, -8, 1]])), b, d, { off: 6, hi, hiOff: 2.4, inside() { fill(T.all([[2, -84], [12, -84], [12, -50], [9, -8], [3, -8], [5, -50]]), t.main, 1); line(T.all([[2, -84], [5, -50], [3, -8]]), 2.6, gold, 1); } });
      cel(curve(T.all([[-19, -21, 1], [0, -17], [17, -21, 1], [18, -8, 1], [0, -3], [-19, -8, 1]])), gold, gd, { off: 3, lw: 4.4 }); cel(poly(T.all([[8, -20], [15, -13], [8, -5], [2, -13]])), '#d8fbff', '#79d3e6', { off: 2, lw: 4 });
      // mantle with a high collar
      cel(curve(T.all([[-14, -112, 1], [-9, -92], [6, -84], [16, -94], [22, -108, 1], [21, -84], [31, -70], [29, -58, 1], [8, -52], [-14, -50], [-33, -56, 1], [-32, -72], [-18, -86]])), t.main, t.dark, { off: 6, hi: t.light, hiOff: 2.6, inside() { line(T.all([[-34, -58], [-14, -54], [8, -56], [30, -62]]), 5, gold); } });
      this.head(H, p, t, { skin, sk, hr, hs, gold, gd, nk: sk });
      arm(J.N); fire(J.N.h.map((v, i) => v + dir(J.N.a)[i] * 24), p.fi);
      cel(curve(frame(J.N.s[0], J.N.s[1], 0).all([[-15, 2], [-11, -10], [4, -13], [15, -4], [14, 8, 1], [0, 13], [-15, 10, 1]])), gold, gd, { off: 3, hi: '#fff1b8', hiOff: 2 });
    });
  },
  head(H, p, t, C) {
    const h = H.sub(2, -21, 0), q = a => h.all(a);
    visage(h, p, C, { iris: ['#7fe0b8', '#1f6b57'], eh: 8.4, brow: 2.8, browCol: '#6d5f8f', narrow: .45, soft: 1, lip: '#b8465a', back(q) { cel(curve(q([[-18, 20], [-22, -4], [-17, -22], [-2, -29], [12, -24], [16, -12], [0, -6], [-7, 12], [-10, 24]])), C.hr, C.hs, { off: 5 }); } });
    cel(curve(q([[-18, 10], [-20, -12], [-10, -27], [4, -29], [14, -23], [18, -9], [15, 1, 1], [12, -12], [5, -19], [0, -9], [-6, -2], [-8, 14], [-12, 26, 1]])), C.hr, C.hs, { off: 4, hi: '#fff', hiOff: 2.4 }); line(q([[-10, -18], [-14, -4], [-13, 10]]), 2, C.hs);
    cel(curve(q([[-17, -13, 1], [0, -15], [16, -16, 1], [16, -11.6, 1], [1, -10.4], [-17, -8.4, 1]])), C.gold, C.gd, { off: 1.6, lw: 3.8 }); cel(poly(q([[8, -32], [13, -14], [8, -8], [3, -14]])), t.main, t.dark, { off: 2, lw: 4, hi: t.light, hiOff: 1.6 }); cel(poly(q([[-4, -25], [0, -14], [-5, -13]])), C.gold, C.gd, { off: 1, lw: 3.6 }); cel(poly(q([[18, -26], [17, -14], [14, -14]])), C.gold, C.gd, { off: 1, lw: 3.6 });
  }
};
const eb = { ...ROOT, a1: 34, a2: 62, b1: 54, b2: 50, fi: .8, ic: .8, ring: 0, nx: -14, fx: 16, hy: 2, to: -1, hd: 1, eye: 'open', wv: .3 };
const cast = (o, w) => ({ ...o, ...w });
define('elementalist', { num: 3, group: 'Heroes', name: 'Elementalist', role: 'Hero, ranged, fire then ice', ranged: 1, S: ELE, h: 300, box: [-183, -413, 354, 449], stride: 2 * 32 / (.58 * 1.1), clips: {
  idle: breathe(eb, 3.4, (p, u) => { p.fi += sn(u * 3) * .1; p.ic += cs(u * 3) * .08; }), walk: stroll(eb, 1.1, 32, { arm: 10, lift: 9, lean: 5 }),
  attack: { dur: 2, k: 2, land: [.45, 1.25], ev: [[.1, 'eleFireUp'], [.45, 'eleFire'], [.9, 'eleIceUp'], [1.25, 'eleIce']], pose: keyed(eb, [[0, { eye: 'mad' }], [.32, { a1: -40, a2: 90, fi: 1.7, b1: 80, b2: 20, to: -9, hx: -10, wv: .5 }, 'out'], [.45, { a1: 92, a2: 2, fi: 0, b1: 10, b2: 70, to: 14, hx: 16, fx: 38, nx: -30, wv: 1.1, mo: 1, tw: 8 }, 'snap'], [.7, { mo: 0 }], [1.1, { b1: -20, b2: 100, ic: 1.7, a1: 60, a2: 30, to: -7, hx: -4, fi: .4, tw: 0 }, 'out'], [1.25, { b1: 94, b2: 2, ic: 0, a1: 0, a2: 70, to: 14, hx: 18, wv: 1.1, mo: 1, tw: -8 }, 'snap'], [1.55, { mo: 0 }], [2, { ...eb }]]) },
  strike: { dur: .62, k: .5, land: [.28], ev: [[.28, 'eleFire']], pose: keyed(eb, [[0, { eye: 'mad' }], [.17, { a1: -30, a2: 80, b1: -10, b2: 90, fi: 1.5, ic: 1.5, to: -9, hx: -8 }, 'out'], [.28, { a1: 94, a2: 2, b1: 86, b2: 6, fi: 0, ic: 0, to: 14, hx: 16, fx: 38, nx: -30, wv: 1.1, mo: 1 }, 'snap'], [.4, {}], [.62, { ...eb }]]) },
  hit: hit(eb, { ev: 'hurtSam' }), jump: jumpClip(eb, { a1: 40, b1: 70, a2: 20, b2: 20, ring: .4, ny: -14, fy: -20 }), defend: guard(eb, { a1: 78, a2: 60, b1: 88, b2: 50, ic: 1.5, fi: .3, ring: .5, to: -5, hy: 14, nx: -30, fx: 30 }),
  special: { dur: .95, k: .5, land: [.44], ev: [[.05, 'eleIceUp'], [.44, 'eleWall']], pose: keyed(eb, [[0, { eye: 'mad' }], [.28, { a1: 150, a2: 30, b1: 160, b2: 20, fi: 0, ic: 2, to: -8, hy: -4, ring: .5, wv: .7 }, 'out'], [.44, { a1: 40, a2: 10, b1: 56, b2: 10, ic: 0, to: 26, hx: 14, hy: 44, fx: 40, nx: -34, mo: 1, wv: 1.2, ring: 0 }, 'snap'], [.68, {}], [.95, { ...eb }]]) },
  ultimate: { dur: 2.1, k: 3, land: [1.2], ev: [[.1, 'eleIceUp'], [.4, 'eleGather'], [1.2, 'eleZero']], pose: keyed(eb, [[0, {}], [.4, { a1: 60, a2: 60, b1: 70, b2: 60, eye: 'shut', ry: -10, hy: 0 }, 'out'], [1, { a1: 156, a2: 14, b1: 164, b2: 10, fi: 2.2, ic: 2.4, ring: 1, ry: -46, nr: 34, fr: 34, to: -6, wv: 1.2, hd: -8 }], [1.1, { eye: 'mad' }], [1.2, { a1: 84, a2: 0, b1: 96, b2: 0, fi: 0, ic: 0, ring: .2, ry: 0, nr: 0, fr: 0, to: 18, hx: 16, hy: 30, fx: 44, nx: -36, mo: 1.2, hd: 0 }, 'snap'], [1.7, {}], [2.1, { ...eb }]]) },
  victory: { dur: 2.6, k: 3, ev: [[.4, 'eleGather']], pose: keyed(eb, [[0, {}], [.6, { a1: 100, a2: 70, b1: 104, b2: 60, fi: 1.4, ic: 1.4, ring: .5, to: -5, hd: -4 }, 'out'], [1.4, { a1: 20, a2: 30, b1: 30, b2: 30, fi: .6, ic: .6, hd: 4, eye: 'shut' }], [1.9, { eye: 'open', hd: -3 }], [2.6, { wv: .7 }]]) },
  die: kneel(eb, 'eleFade', { fi: 0, ic: 0, ring: -.4, fx: 20, nx: -40 }) } });
FX.fire = FX.fireball;
FX.ice = (c, k, f) => { c.rotate(Math.atan2(f.vy, f.vx)); for (const [x, y, s] of [[-40, -9, .5], [-30, 10, .6], [0, 0, 1]]) { c.beginPath(); for (const [a, b] of [[34, 0], [6, -15], [-26, -7], [-34, 0], [-24, 8], [4, 15]]) c.lineTo(x + a * s, y + b * s); c.closePath(); INKED(c, '#aeeefa', 5 * s + 1); c.beginPath(); for (const [a, b] of [[30, -1], [5, -12], [-22, -5], [0, -1]]) c.lineTo(x + a * s, y + b * s); c.closePath(); c.fillStyle = '#fff'; c.fill(); } };
FX.shard = (c, k, f) => { c.rotate(f.r); c.globalAlpha = Math.min(1, (1 - k) * 3); c.beginPath(); for (const [a, b] of [[15, 0], [0, -6], [-13, 0], [0, 6]]) c.lineTo(a, b); c.closePath(); INKED(c, '#c9f6ff', 3.6); };
// Ice spikes growing from the ground. f.n = how many, f.w0 = spacing.
FX.spikes = (c, k, f) => { const n = f.n || 5, g = Math.min(1, k * 9), z = k > .75 ? (1 - k) * 4 : 1; c.globalAlpha = z; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 34, h = (120 + (i % 2) * 60 - Math.abs(i - (n - 1) / 2) * 12) * g, l = (i - (n - 1) / 2) * 9; c.beginPath(); c.moveTo(x - 24, 6); c.lineTo(x + l - 5, -h * .8); c.lineTo(x + l + 5, -h); c.lineTo(x + 25, 6); c.closePath(); INKED(c, '#9fe6f5', 6); c.beginPath(); c.moveTo(x + 4, 4); c.lineTo(x + l + 5, -h + 7); c.lineTo(x + 20, 4); c.closePath(); c.fillStyle = '#effdff'; c.fill(); } };
// Duel waves that roll along the ground, one per hero. Origin on the ground, moving right.
const moon = (c, col, edge) => { for (const [m, s] of [[1.12, INK], [1, edge], [.86, col], [.62, '#fff']]) { c.beginPath(); c.moveTo(-60, 6); c.quadraticCurveTo(170 * m, -60, -14, -240 * m); c.quadraticCurveTo(64, -90, -60, 6); c.closePath(); c.fillStyle = s; c.fill(); if (s === INK) { c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } } };
FX.power0 = (c, k, f) => { moon(c, '#ffe9a8', '#ffc23c'); for (let i = 0; i < 4; i++) { c.save(); c.translate(-50 - i * 22, -30 - ((i * 57 + f.t * 90) % 150)); c.rotate(i + f.t * 6); c.beginPath(); c.ellipse(0, 0, 10, 5, 0, 0, 7); INKED(c, '#ff9fc2', 3); c.restore(); } };
FX.power1 = (c, k, f) => { for (let i = 0; i < 5; i++) { c.save(); c.translate(-i * 26 + Math.sin(f.t * 20 + i) * 6, -34 - i * 36); c.rotate((i % 2 ? -.5 : .45)); c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(0, -18, 74, 0); c.quadraticCurveTo(0, 14, -70, 0); INKED(c, i % 2 ? '#fff' : '#a48fe0', 6); c.restore(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-60 - i * 26, -14 - (i % 2) * 12, 22 - i * 3, 0, 7); INKED(c, '#5d5575', 5); } };
FX.power2 = (c, k, f) => { for (let i = 0; i < 9; i++) { c.save(); c.translate(-((i * 53) % 120) + Math.sin(f.t * 30 + i * 2) * 8, -22 - i * 22); FX.bullet(c, 0, { vx: 1, vy: 0 }); c.restore(); } };
FX.power3 = (c, k, f) => { FX.spikes(c, .3, { n: 5 }); for (let i = 0; i < 5; i++) { c.save(); c.translate(-90 + i * 40, -60 - ((i * 41 + f.t * 120) % 130)); FX.shard(c, .2, { r: i + f.t * 5 }); c.restore(); } };
on('eleFire', a => { const d = a.d > 0 ? 0 : Math.PI; burst('flame', ...a.P(120, -220), a.s, a.n(5), 220, { a0: d - .6, a1: d + .6, g: -200, life: .3 }); a.shoot([124, -220], { kind: 'fire', trail: 'flame', hit: 'eleBurn', speed: 760, arc: 120, size: .95 }); jolt(4, 0); });
on('eleIce', a => a.shoot([132, -224], { kind: 'ice', trail: 'shard', hit: 'eleChill', speed: 820, arc: 90, size: .95 }));
impact('eleBurn', (f, a) => { add('star', f.x, f.y, a.s * 1.3, .26, { col: '#ff7a1a' }); burst('flame', f.x, f.y, a.s * 1.2, a.n(9), 330, { ...UP, g: -240, life: .55 }); jolt(8, .06); }); impact('eleChill', (f, a) => { add('star', f.x, f.y, a.s, .24, { col: '#aeeefa' }); burst('shard', f.x, f.y, a.s * 1.2, a.n(12), 400, { ...UP, life: .6 }); jolt(5, .06); });
on('eleWall', a => { const q = a.P(170, 2); add('spikes', q[0], q[1], a.s, .9, { n: 5 }); add('ring', q[0], q[1], a.s * 1.4, .4, { col: '#d8fbff' }); burst('shard', q[0], q[1], a.s * 1.3, a.n(12), 480, { ...UP, life: .7 }); jolt(12, .1); a.land(); });
on('eleZero', a => { for (const [x, n] of [[130, 3], [230, 5], [340, 4]]) add('spikes', ...a.P(x, 2 + x * .01), a.s * (.8 + x * .001), 1, { n }); add('star', ...a.P(200, -110), a.s * 2, .3, { col: '#aeeefa' }); burst('shard', ...a.P(210, -80), a.s * 1.6, a.n(22), 560, { ...UP, life: .9 }); jolt(16, .14); a.land(); });
on('eleGather', a => { burst('shard', ...a.P(10, -260), a.s, a.n(8), 160, { g: -100, life: .8 }); burst('flame', ...a.P(-10, -260), a.s, a.n(8), 160, { g: -200, life: .7 }); });
on('eleFade', a => { burst('shard', ...a.P(0, -90), a.s * 1.2, a.n(16), 200, { g: 40, life: 1.2 }); burst('flame', ...a.P(0, -90), a.s, a.n(12), 180, { g: -160, life: 1 }); });
sound('eleFireUp', v => hiss(300, 900, .8, .35, v * .4, 0, .2)); sound('eleFire', v => { hiss(1600, 260, .7, .4, v * .9); tone('sawtooth', 180, 60, .25, v * .2); }); sound('eleBurn', v => { smp('boom', v * .7, 1.1); hiss(900, 200, .6, .4, v * .6); }); const chime = (v, L) => L.forEach((f, i) => tone('sine', f, f * .99, .4, v * .12, i * .04)); sound('eleIceUp', v => chime(v, [1760, 2217, 2637])); sound('eleIce', v => { hiss(5200, 2400, 2, .3, v * .5); chime(v, [2637, 3136]); }); sound('eleChill', v => { smp('metal', v * .3, 2.4); hiss(6000, 3000, 1.4, .3, v * .5); }); sound('eleWall', v => { smp('slam1', v * .9, 1.1); hiss(5000, 1500, 1, .4, v * .6); chime(v, [1319, 1760, 2637]); }); sound('eleGather', v => tone('sine', 220, 880, .7, v * .2, 0, .3)); sound('eleZero', v => { smp('boom', v, .8); smp('slam1', v * .8, .9); hiss(6000, 1200, .8, .9, v * .7); chime(v * 1.4, [1319, 1760, 2093, 2637, 3520]); }); sound('eleFade', v => chime(v, [2637, 2093, 1760, 1319]));
// Samurai duel moves
on('samDash', a => { burst('puff', ...a.P(-60, -6), a.s * 1.1, a.n(7), 260, { ...UP, g: 0, life: .45 }); add('ring', ...a.P(-50, 0), a.s, .3); }); on('samCharge', a => { add('twinkle', ...a.P(0, -350), a.s * 1.3, .5); for (let i = 0; i < a.n(12); i++) add('petal', ...a.P(-90 + i * 16, -20 - (i * 37) % 60), a.s, .9, { vy: -220 * a.s, vx: 20 * a.s, w: 4, r: i }); });
FX.moon = (c, k, f) => { c.globalAlpha = k > .6 ? (1 - k) / .4 : 1; c.scale(f.d || 1, 1); FX.power0(c, k, f); };
on('samMoon', a => { add('moon', ...a.P(120, 0), a.s * 1.2, .5, { vx: 900 * a.s * a.d, d: a.d }); add('gash', ...a.P(190, -120), a.s * 1.9, .34, { r: -.5 * a.d, col: '#ffc23c' }); jolt(16, .14); a.land(); });
sound('samDash', v => { smp('swish1', v * .8, .7); hiss(700, 2200, 1, .2, v * .4); }); sound('samCharge', v => { tone('sine', 330, 990, .55, v * .2, 0, .2); smp('blade2', v * .3, .7); }); sound('samMoon', v => { smp('hit3', v, .9); smp('boom', v * .9, .8); smp('metal', v * .5, 1.3); hiss(3000, 300, .7, .6, v * .7); });
