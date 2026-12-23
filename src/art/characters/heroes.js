// The four heroes.
import { RAD, INK, G, TEAMS, TAU, E, ROOT, lerp, clamp, dir, frame, curve, curveD, union, poly, cel, line, fill, dot, limbPts, limb, ik, ribbon, fist, palm, eye, solve, rootMap, withRoot, keyed, sn, cs, step, define, CHAR } from './core.js';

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
define('samurai', { num: 0, group: 'Heroes', box: [-205, -415, 460, 490], tip: samTip,  name: 'Samurai', role: 'Hero, melee', S: SAM, h: 305, stride: 2 * 46 / (.58 * 1.04), clips: {
    idle: { dur: 3.2, loop: 1, k: 2, pose(t) { const b = sn(t / 3.2), b2 = sn(t / 3.2 - .08); return { ...sb, hy: 12 + b * 2.2, to: 5 + b * .8, a1: 38 + b2 * 2, a2: 48 - b2 * 1.5, sw: 122 + sn(t / 3.2 - .14) * 2.4, hd: -b * .8, wv: .42 + sn(t / 3.2) * .1, eye: t > 2.5 && t < 2.6 ? 'shut' : 'open' }; }, ev: [] },
    walk: { dur: 1.04, loop: 1, k: 1, pose(t) { const u = t / 1.04, n = step(u, 46, 13), f = step(u + .5, 46, 13), s = cs(u); return { ...sb, two: 0, nx: n[0] - 3, ny: n[1], nr: n[2] * .8, fx: f[0] + 3, fy: f[1], fr: f[2] * .8, hy: 10 + cs(u * 2 - .06) * 3.4, hx: 3, to: 8 + cs(u * 2) * 1.2, tw: -s * 5, a1: -26 - s * 9, a2: 22 - s * 4, sw: -64 - s * 5, b1: s * 26 + 4, b2: 34 + s * 12, hd: 1, wv: .95, eye: 'mad' }; }, ev: [[.02, 'step3'], [.54, 'step3']] },
    attack: { dur: 1.35, k: 1, land: [.41, .76], pose: keyed(sb, [[0, { eye: 'mad' }], [.24, { a1: 128, a2: 58, sw: 232, to: -9, hx: -14, hy: 14, tw: -6, nx: -34, fx: 24, wv: .2 }, 'out'], [.32, { a1: 132, sw: 238, to: -11 }], [.42, { a1: 48, a2: 12, sw: 52, to: 24, hx: 30, hy: 30, tw: 9, fx: 76, nx: -36, nr: 24, ny: -8, wv: 1, mo: 1, hd: 6 }, 'snap'], [.6, { sw: 42, a1: 44, to: 26, hx: 33 }], [.68, { sw: 24, a1: 28, a2: 14, tw: 11, mo: 0, wv: .7 }], [.78, { a1: 134, a2: 22, sw: 206, to: -2, hx: 40, hy: 12, tw: -2, mo: 1, wv: .9, hd: -4 }, 'snap'], [.98, { a1: 138, sw: 214, mo: .4 }], [1.35, { ...sb }]]), ev: [[.05, 'draw'], [.33, 'slash1'], [.41, 'cut1'], [.69, 'slash2'], [.76, 'cut2']], trail: [[.33, .5], [.69, .86]] },
    hit: { dur: .46, k: .5, pose: keyed(sb, [[0, { fl: 1, eye: 'hurt', to: -12, hd: -14, rx: -8, hx: -12, a1: 60, a2: 50, sw: 160, hy: 14, wv: 1, mo: .6 }], [.07, { fl: 0, rx: -13, to: -15 }, 'out'], [.24, { to: 12, hd: 6, hy: 22, a1: 40, sw: 128, eye: 'mad', mo: 0 }], [.46, { ...sb }]]), ev: [[0, 'hurtSam']] },
    die: { dur: 3, k: 4, pose: keyed({ ...sb, eye: 'hurt' }, [[0, { fl: 1, to: -14, hd: -16, hx: -14, rx: -8, a1: 60, sw: 160, wv: .8, mo: .8 }], [.07, { fl: 0 }], [.4, { to: 6, hx: 2, hd: 8, a1: 40, a2: 50, sw: 150, two: 0, b1: -10, b2: 40, wv: .3, mo: 0 }], [.8, { hy: 74, hx: -4, to: 17, a1: 66, a2: 24, sw: 4, b1: 10, b2: 30, nx: -68, ny: 0, nr: 62, fx: 26, hd: 18, wv: .1, eye: 'mad' }, 'in'], [.9, { hy: 78, sy: .98 }], [1.35, { sy: 1, to: 19, hd: 14 }], [1.7, { hd: 32, to: 25, eye: 'shut' }], [2.05, {}], [2.6, { al: 0 }, 'lin'], [3, {}]]), ev: [[0, 'hurtSam'], [.78, 'plant'], [1.95, 'petals']] }
  } });
