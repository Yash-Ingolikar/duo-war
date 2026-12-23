// Midnight group: Monk, Ghost, Fighting, Zombie, Music.
import { RAD, INK, G, TEAMS, TAU, E, ROOT, lerp, clamp, dir, frame, curve, curveD, union, poly, cel, line, fill, dot, limbPts, limb, ik, ribbon, fist, palm, eye, solve, rootMap, withRoot, keyed, sn, cs, step, define, CHAR } from './core.js';
import { FX, EV, INKED, add, burst, on, impact, UP, jolt } from './fx.js';
import { ac, env, smp, tone, hiss, thump, sound, SND } from './sound.js';

/* ================= JUHN SENA ================= */
const JUH = {
  hip: 120, neck: [1, -72], sh: [23, -60], ua: 35, fa: 32, hw: 10, th: 58, sn: 54, ank: 10,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(JUH, p), { T, H } = J;
    const skin = '#f0ad7c', sk = '#c06f50', hi = '#ffd3a6', jean = '#7d8bb0', js = '#4d5680', yel = '#ffd23c', yd = '#d98a1e';
    const leg = (l, far) => {
      const b = far ? '#d38f66' : skin, s = far ? '#9e5842' : sk, f = frame(l.a[0], l.a[1], l.r);
      limb(l.h, l.k, l.a, [[0, 17, 17], [1, 10.5, 10], [1.35, 9.5, 14], [2, 6.4, 6.4]], b, s, { off: 4, s0: .7, hi: far ? null : hi, hiOff: 2 });
      cel(poly(f.all([[-8, -14], [8, -14], [8, -3], [-8, -3]])), '#fff', '#b9b3cf', { off: 2.4, lw: 4 });
      cel(curve(f.all([[-10, -9], [6, -10], [13, -3], [24, 0], [29, 6], [28, 9, 1], [-13, 9, 1], [-13, -2]])), far ? '#c2c5d4' : '#fff', far ? '#8a88a3' : '#aeb0cc', { off: 4 });
      cel(poly(f.all([[-14, 6], [29, 6], [29, 11], [-14, 11]])), t.main, t.dark, { off: 1.6, lw: 3.8 });
      line(f.all([[8, -7], [3, -1]]), 2); line(f.all([[13, -4], [8, 2]]), 2);
      const q = limbPts(l.h, l.k, l.a, [[0, 20, 20], [.5, 20, 21], [1.12, 17, 17]], 0, 1.14, 1, 0);
      cel(poly(q), far ? '#64708f' : jean, far ? '#3f4668' : js, { off: 6, hi: far ? null : '#b7c5e4', hiOff: 2.2 });
      const o = []; for (let i = 0; i < 7; i++) { const s = lerp(.2, 1.1, i / 6), a = q.mid(s), e = q.mid(s + .03), L = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; o.push([a[0] + (e[1] - a[1]) / L * 3, a[1] - (e[0] - a[0]) / L * 3]); } line(o, 1.6, js);
      const m = q.mid(1.04), e = q.mid(1.1), L = Math.hypot(e[0] - m[0], e[1] - m[1]) || 1, n = [(e[1] - m[1]) / L, -(e[0] - m[0]) / L]; line([[m[0] + n[0] * 16, m[1] + n[1] * 16], [m[0] - n[0] * 16, m[1] - n[1] * 16]], 1.6, '#d8e2f7');
    };
    const arm = (A, far) => {
      const b = far ? '#d38f66' : skin, s = far ? '#9e5842' : sk;
      limb(A.s, A.e, A.h, [[0, 14, 14], [.5, 15, 13], [.95, 9.5, 9.5], [1.3, 11.5, 11], [2, 7, 7]], b, s, { off: 4.6, cap1: 0, hi: far ? null : hi, hiOff: 2.2 });
      if (!far) { const g = dir(A.a - (p.a2)), n = [g[1], -g[0]]; line([[A.s[0] + g[0] * 20 - n[0] * 2, A.s[1] + g[1] * 20 - n[1] * 2], [A.s[0] + g[0] * 27 - n[0] * 5, A.s[1] + g[1] * 27 - n[1] * 5]], 1.8, '#8f4c3c'); }
      const w = u => [lerp(A.e[0], A.h[0], u), lerp(A.e[1], A.h[1], u)];
      cel(poly(limbPts(w(.6), w(.78), w(.96), [[0, 10, 10], [2, 9, 9]], 0, 2, 0, 0)), yel, yd, { off: 3, lw: 4.2, hi: far ? null : '#fff3a8', hiOff: 1.8 });
      const op = far ? p.fo : p.no; (op ? palm : fist)(A.h, A.a, b, s, { s: 1.12 });
      limb(A.s, A.e, A.h, [[0, 17.5, 17.5], [.55, 17, 16]], far ? t.dark : t.main, far ? '#1c2c66' && t.dark : t.dark, { s1: .5, cap1: 0, off: 5, hi: far ? null : t.light, hiOff: 2.2 });
    };
    withRoot(JUH, p, () => {
      arm(J.F, 1); leg(J.f, 1);
      cel(curve(T.all([[-19, -14], [17, -14], [20, 6], [4, 12], [-20, 8]])), jean, js, { off: 5 });
      leg(J.n);
      line(T.all([[-19, -8], [0, -5], [18, -8]]), 10, INK); line(T.all([[-19, -8], [0, -5], [18, -8]]), 6.4, '#6b3d28');
      cel(curve(T.all([[2, -11], [13, -12], [14, 1], [2, 2]])), yel, yd, { off: 2, lw: 3.6 });
      // chest
      cel(poly(T.all([[-9, -66], [11, -66], [10, -84], [-9, -84]])), sk, '#9e5842', { off: 0, lw: 4 });
      cel(curve(T.all([[-18, -13, 1], [-19, -24], [-29, -46], [-30, -60], [-22, -70], [-10, -77, 1], [1, -70], [12, -77, 1], [24, -69], [30, -58], [30, -44], [21, -28], [18, -13, 1], [0, -10]])), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.6,
        inside() {
          line(T.all([[-24, -40], [-10, -34], [3, -38], [16, -34], [27, -40]]), 2.2, t.dark); line(T.all([[3, -62], [3, -40]]), 1.8, t.dark);
          line(T.all([[-17, -27], [-9, -23]]), 1.8, t.dark); line(T.all([[8, -18], [16, -22]]), 1.8, t.dark);
          const s = [], o = T.sub(5, -47, 0); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5.4 : 12, a = i * 36; s.push(o.p(Math.sin(a * RAD) * r, -Math.cos(a * RAD) * r)); }
          line([...s, s[0]], 4, INK, 1); fill(s, '#fff', 1);
        } });
      line(T.all([[-10, -76], [1, -69.4], [12, -76]]), 2.6, '#fff');
      this.head(H, p, t, { skin, sk, hi });
      arm(J.N);
    });
  },
  head(H, p, t, C) {
    const h = H.sub(3, -20, 0), z = 1.07, q = a => h.all(a.map(v => [v[0] * z, v[1] * z, v[2]])), st = p.eye;
    cel(curve(q([[-13, -4], [-12, -19], [0, -24], [13, -19], [16, -8], [15.4, 0], [17.4, 5], [16.6, 14], [12, 22], [3, 23], [-6, 19], [-11.6, 11]])), C.skin, C.sk, { off: 4.4, hi: C.hi, hiOff: 1.6,
      inside() {
        fill(q([[-16, -20], [20, -20], [18, -6], [6, -4.6], [-4, -3], [-9, 6], [-13, 10]]), C.sk);
        fill(q([[-14, 3], [-8, 4], [-3, 12], [6, 17], [15, 15], [18, 24], [-10, 26]]), '#d58a63');   // stubble
      } });
    // orange sideburn, ear
    cel(curve(q([[-16, -12, 1], [-3, -12, 1], [-3.4, -2], [-5, 8.6, 1], [-7.6, 1], [-9, -3], [-12, -3], [-13, 5, 1]])), '#e8742a', '#a3431b', { off: 2, lw: 3.8 });
    cel(curve(q([[-13.4, -1.6], [-8.6, -2.6], [-7.6, 3.6], [-9.8, 9.4], [-13, 6.8]])), C.skin, C.sk, { off: 1.8, lw: 3.8 });
    eye(h, 3.4, 1.4, 9.4, 7.4, st, ['#46b6e8', '#174f86'], { narrow: st === 'mad' ? .8 : 0, look: .14 }); eye(h, 13, 1.2, 5.4, 7, st, ['#46b6e8', '#174f86'], { far: 1, narrow: st === 'mad' ? .8 : 0 });
    const m = st === 'mad' ? 1.6 : st === 'hurt' || st === 'ko' ? -2 : 0;
    line(q([[-2.4, -4.4 - m], [3, -6 + m * .3], [8.6, -3.6 + m]]), 5, '#b3491a'); line(q([[11, -3.6 + m], [16.4, -5 - m]]), 4, '#b3491a');
    // broad nose with a plaster
    line(q([[9.8, 3], [13.6, 8.4], [11, 10], [8.4, 9]]), 1.9);
    line(q([[6.6, 5.6], [13.4, 4.2]]), 5.4, INK); line(q([[6.8, 5.6], [13.2, 4.2]]), 3.4, '#fff3dc');
    line(q([[8, 21], [8.2, 18.4]]), 1.8);
    const o = p.mo;
    if (o > .3) { const M = curve(q([[2, 13], [8, 13.6], [15, 12.4], [13.4, 13 + 6 * o], [6, 14 + 6 * o]])); G.c.fillStyle = '#7a1e2c'; G.c.fill(M); G.c.save(); G.c.clip(M); line(q([[0, 13.4], [8, 14.4], [16, 13]]), 4.2, '#fff'); G.c.restore(); G.c.strokeStyle = INK; G.c.lineWidth = 2 * G.lw; G.c.stroke(M); }
    else if (st === 'hurt' || st === 'ko') line(q([[3, 15.6], [7, 13.6], [10, 15.6], [14, 13.6]]), 2.1);
    else { line(q([[2.4, 12.6], [8, 15.4], [15, 11.6]]), 2.3); }
    // cap
    const k = a => q(a.map(v => [v[0], v[1] - 3.4, v[2]]));
    cel(curve(k([[-16.4, -7, 1], [-17.4, -16], [-10, -27], [3, -30], [14, -24], [17.6, -10, 1], [2, -6.4]])), t.main, t.dark, { off: 5, hi: t.light, hiOff: 2.4,
      inside() { fill(k([[2, -34], [18, -30], [20, -6], [4, -4], [0, -16]]), '#fff'); fill(k([[1, -8], [20, -11], [20, -4], [2, -4]]), '#c4c3da'); line(k([[-2, -32], [-1, -18], [2, -6]]), 2.2); } });
    line(k([[9, -24], [8, -15]]), 3.4, t.main); line(k([[13.6, -22], [13, -14]]), 3.4, t.main);
    cel(curve(k([[1, -10.5, 1], [15, -13], [30, -9.6], [34, -5], [31, -3.6], [17, -6.6], [2, -4.6, 1]])), t.main, t.dark, { off: 2.6, hi: t.light, hiOff: 1.6 });
  }
};

const jb = { ...ROOT, a1: -8, a2: 62, b1: 22, b2: 74, nx: -20, fx: 20, hy: 5, to: 2, no: 0, fo: 0, wv: 0, eye: 'open' };
define('juhn', { num: 24, type: 'Fighting', group: 'Midnight', cost: 20, box: [-195, -305, 390, 375],  name: 'Juhn Sena', role: 'Cheap melee fighter, body slam', S: JUH, h: 250, stride: 2 * 42 / (.58 * .86), clips: {
    idle: { dur: 3.6, loop: 1, k: 3, pose: (() => { const w = keyed(jb, [[0, {}], [1.5, {}], [1.8, { a1: 62, a2: 92, no: 1, to: -3, tw: 5, eye: 'happy', mo: .5 }, 'back'], [2, { a2: 72, a1: 70 }], [2.2, { a2: 100, a1: 60 }], [2.4, { a2: 72, a1: 70 }], [2.6, { a2: 98, a1: 60 }], [3, { ...jb }], [3.6, {}]]); return t => { const p = w(t), b = sn(t / 1.2); p.hy += b * 1.7; p.a1 += b * 2.4; p.b1 -= b * 2; p.b2 += b * 3; p.hd += sn(t / 3.6) * 2; if (t > .8 && t < .9) p.eye = 'shut'; return p; }; })(), ev: [[1.7, 'wave']] },
    walk: { dur: .86, loop: 1, k: 1, pose(t) { const u = t / .86, n = step(u, 42, 15), f = step(u + .5, 42, 15), s = cs(u); return { ...jb, nx: n[0] - 3, ny: n[1], nr: n[2], fx: f[0] + 3, fy: f[1], fr: f[2], hy: 9 + cs(u * 2 - .06) * 3.6, hx: 2, to: 7 + cs(u * 2) * 1.5, tw: -s * 8, a1: -s * 34 - 4, a2: 52 + s * -14, b1: s * 34 + 6, b2: 58 + s * 14, hd: 2 + sn(u * 2) * 1.6, rr: sn(u) * 1.4, eye: 'mad' }; }, ev: [[.02, 'step2'], [.45, 'step2']] },
    attack: { land: [.82], dur: 1.75, k: 1, pose: keyed(jb, [[0, { eye: 'mad' }], [.22, { hy: 36, to: 30, a1: -62, a2: 30, b1: -40, b2: 30, hd: 8, nx: -22, fx: 22, sy: .95, sx: 1.04 }, 'out'], [.3, { hy: 38 }], [.4, { hy: 0, ry: -34, rx: 14, to: 4, a1: 150, a2: 20, b1: 160, b2: 16, nx: -24, ny: 14, nr: 46, fx: 0, fy: 12, fr: 46, sy: 1.12, sx: .93, mo: 1, no: 1, fo: 1 }, 'out'], [.6, { ry: -92, rx: 46, rr: 34, a1: 168, a2: 8, b1: 176, b2: 6, nx: -34, ny: -26, fx: -16, fy: -6, sy: 1, sx: 1 }, 'out'], [.72, { ry: -78, rx: 74, rr: 78, nx: -26, ny: -14, fx: -10, fy: -2 }], [.82, { ry: 90, rx: 96, rr: 92, a1: 150, a2: 40, b1: 160, b2: 34, nx: -14, ny: 6, fx: -4, fy: 4, eye: 'shut', to: -4, sx: .84, sy: 1.0, hd: -24 }, 'in'], [.9, { ry: 80, rr: 86, hd: -34, ny: -16 }, 'out'], [1.0, { ry: 91, rr: 91, ny: 4, sx: 1, hd: -20 }], [1.14, { a1: 96, a2: 60, b1: 100, b2: 60, eye: 'mad', mo: 0 }], [1.34, { ry: 26, rx: 66, rr: 34, hy: 0, a1: 40, a2: 60, b1: 60, b2: 60, nx: 22, ny: -26, fx: 34, fy: -20, nr: 0, fr: 0, no: 0, fo: 0, hd: 0 }], [1.5, { ry: -14, rx: 26, rr: 0, to: 14, nx: -16, ny: 0, fx: 22, fy: 0, hy: 4 }], [1.62, { ...jb, hy: 16, eye: 'mad', sy: .97 }, 'in'], [1.75, { ...jb }]]), ev: [[.34, 'leap'], [.82, 'slam'], [1.62, 'step2']] },
    hit: { dur: .46, k: .5, pose: keyed(jb, [[0, { fl: 1, eye: 'hurt', to: -20, hd: -26, rx: -10, a1: 40, a2: 40, b1: 70, b2: 50, hy: 8, sx: .93, sy: 1.04, no: 1, fo: 1, mo: .7 }], [.07, { fl: 0, rx: -18, to: -24 }, 'out'], [.24, { to: 12, hd: 10, hy: 14, sx: 1.02, sy: .98, a1: 10, b1: 30 }], [.46, { ...jb }]]), ev: [[0, 'hurtJuhn']] },
    die: { dur: 1.9, k: 2, pose: keyed({ ...jb, eye: 'ko' }, [[0, { fl: 1, to: -22, hd: -24, a1: 50, a2: 30, b1: 80, b2: 30, no: 1, fo: 1, mo: 1, sx: .9, sy: 1.06 }], [.07, { fl: 0 }], [.34, { ry: -74, rx: -50, rr: -50, a1: 120, b1: 140, nx: 16, ny: -30, fx: 34, fy: -44, nr: -20, fr: -20, sx: 1, sy: 1 }, 'out'], [.6, { ry: 100, rx: -104, rr: -90, a1: 165, a2: 12, b1: 150, b2: 14, to: 0, hd: 12, nx: 0, ny: 2, fx: 14, fy: -6 }, 'in'], [.74, { ry: 76, rx: -120, rr: -96, ny: -14, fy: -24 }, 'out'], [.88, { ry: 100, rx: -128, rr: -90, ny: 2, fy: -4, a1: 172, b1: 120, mo: .4 }, 'in'], [1.3, {}], [1.42, { sx: .7, sy: .7, ry: 104, al: 0 }], [1.9, {}]]), ev: [[0, 'hurtJuhn'], [.6, 'thud'], [.88, 'thud2'], [1.32, 'poof']] }
  } });

/* ================= THE OTHER NINE ================= */
const BOX = { baba: [-142, -302, 356, 332], cultboss: [-146, -298, 320, 344], doll: [-106, -162, 248, 184], nun: [-102, -494, 260, 508], rolando: [-150, -286, 288, 328], itemployee: [-134, -318, 320, 344], itmanager: [-158, -262, 308, 320], singer: [-194, -282, 364, 312], tailor: [-154, -274, 292, 300] };          // drawing area each character needs, measured over every clip
/* ---------- local helpers, built only on the shared ones ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
const away = c => mix(c, '#2c1b4a', .24);                       // far-side limbs sit back a little
const gripFrame = (h, sw) => frame(h[0], h[1], 180 - sw);         // held things: -y points along the swing angle
const SKULL = [[-12.4, -4], [-12, -18], [0, -24], [12.4, -19], [15.4, -8], [14.8, 0], [16.4, 5], [15, 13], [9.6, 21.4], [3, 22], [-6, 17.6], [-11.4, 9]];
const SOFT = [[-12, -6], [-10.6, -18], [1, -23.4], [13, -18], [15.4, -7], [14.6, 1], [15.2, 5.4], [12.8, 12.4], [7.8, 19.8], [4, 20], [-4.4, 15], [-10.4, 7]];
// Bend an arm so the hand lands on a point.
const reach = (S, A, to, side = -1) => { const r = ik(A.s, to, S.ua, S.fa, side); A.e = r.k; A.h = r.t; A.a = Math.atan2(A.h[0] - A.e[0], A.h[1] - A.e[1]) / RAD; };

function shoe(l, far, o) {
  const f = frame(l.a[0], l.a[1], l.r), c = far ? away(o.c) : o.c, s = far ? away(o.s) : o.s, z = o.z || 1, q = a => f.all(a.map(v => [v[0] * z, v[1] * z, v[2]]));
  if (o.bare) { cel(curve(q([[-8, -8], [6, -9], [12, -2], [23, 2], [26, 7], [24, 9.4, 1], [-10, 9.4, 1], [-11, 1]])), c, s, { off: 3 }); line(q([[21, 4], [23, 8]]), 1.5); if (o.strap) { line(q([[2, -8], [9, 0], [15, 8]]), 5, INK); line(q([[2, -8], [9, 0], [15, 8]]), 2.6, o.strap); } }
  else {
    if (o.sock) cel(poly(q([[-8, -16], [8, -16], [8, -3], [-8, -3]])), far ? away(o.sock) : o.sock, far ? away(o.sockS) : o.sockS, { off: 2.4, lw: 4 });
    cel(curve(q([[-10, -9], [6, -10], [13, -3], [24, 0], [29, 6], [28, 9, 1], [-13, 9, 1], [-13, -2]])), c, s, { off: 3.6, hi: far ? null : o.hi, hiOff: 1.8 });
  }
  if (o.sole) cel(poly(q([[-14, 6.4], [29, 6.4], [29, 11], [-14, 11]])), far ? away(o.sole) : o.sole, far ? away(o.soleS || o.s) : o.soleS || o.s, { off: 1.4, lw: 3.8 });
  if (o.lace) { line(q([[8, -7], [3, -1]]), 1.8, o.lace); line(q([[13, -4], [8, 2]]), 1.8, o.lace); }
}
// o.w = half widths at hip, knee, hem; o.end = where the cloth stops along the leg (2 = ankle)
function trouser(l, far, o) {
  const [a, b, d] = o.w, end = o.end ?? 1.9, q = limbPts(l.h, l.k, l.a, [[0, a, a], [.95, b, b], [end, d, d * 1.12]], 0, end, 1, 0);
  cel(poly(q), far ? away(o.c) : o.c, far ? away(o.s) : o.s, { off: 5.5, hi: far ? null : o.hi, hiOff: 2.2 });
  if (o.fold) { const e = q.mid(1.05); line([[e[0] - b * .8, e[1] - 3], [e[0] - 1, e[1] + 2]], 1.7, o.s); }
  return q;
}
// Bare or sleeved arm with its hand. o.w = shoulder, elbow, cuff half widths; o.end = sleeve length (0 = none)
function arm(A, far, o) {
  const k = o.k || 1, sk = far ? away(o.skin) : o.skin, ss = far ? away(o.shade) : o.shade;
  limb(A.s, A.e, A.h, [[0, 10 * k, 10 * k], [.5, 9.6 * k, 9 * k], [1, 7.4 * k, 7.4 * k], [1.3, 8.4 * k, 8 * k], [2, 5.6 * k, 5.6 * k]], sk, ss, { off: 3.4, cap1: 0, s0: o.end > 1.5 ? 1 : 0, hi: far ? null : o.skinHi, hiOff: 1.8 });
  if (o.band) { const w = u => [lerp(A.e[0], A.h[0], u), lerp(A.e[1], A.h[1], u)]; cel(poly(limbPts(w(.66), w(.8), w(.96), [[0, 7.6 * k, 7.6 * k], [2, 7.2 * k, 7.2 * k]], 0, 2, 0, 0)), far ? away(o.band[0]) : o.band[0], far ? away(o.band[1]) : o.band[1], { off: 2.4, lw: 4 }); }
  if (o.hand !== 'none') (o.hand === 'palm' ? palm : fist)(A.h, o.deg ?? A.a, sk, ss, { s: o.hs || k });
  if (o.end) {
    const [a, b, d] = o.w, q = limbPts(A.s, A.e, A.h, [[0, a, a], [.95, b, b], [o.end, d, d * (o.drop || 1)]], 0, o.end, 1, 0);
    cel(poly(q), far ? away(o.c) : o.c, far ? away(o.s) : o.s, { off: 4.6, hi: far ? null : o.hi, hiOff: 2.2 });
    if (o.trim) { const m = q.mid(Math.min(2, o.end - .06)), n = q.mid(o.end - .16), L = Math.hypot(m[0] - n[0], m[1] - n[1]) || 1, u = [(m[1] - n[1]) / L, -(m[0] - n[0]) / L], e = d * (o.drop || 1); const P = [[m[0] + u[0] * d * .94, m[1] + u[1] * d * .94], [m[0] - u[0] * e * .94, m[1] - u[1] * e * .94]]; line(P, 3.6, far ? away(o.trim) : o.trim); }
    if (o.fold !== 0 && o.end > 1.1) { const e = q.mid(1); const g = dir(A.a + 90); line([[e[0] - g[0] * b * .9, e[1] - g[1] * b * .9], [e[0], e[1] + 2]], 1.6, o.s); }
  }
}
// Upper body: w waist, c chest, h neck height, b belly
const torsoPts = (T, w, c, h, b = 0) => T.all([[-w, 0, 1], [-w - 1, -h * .3], [-c - 1, -h * .62], [-c, -h * .86], [-9, -h, 1], [9, -h, 1], [c, -h * .86], [c + 1 + b * .4, -h * .6], [w + 1 + b, -h * .26], [w + b * .5, 0, 1]]);
const neck = (T, h, skin, w = 8) => cel(poly(T.all([[-w, -h + 8], [w + 1, -h + 8], [w, -h - 13], [-w, -h - 13]])), skin, skin, { off: 0, lw: 4 });
// Long cloth from the waist to the feet, pushed out by the knees and ankles.
function robePts(T, J, o) {
  const N = J.n, F = J.f, kx = [Math.min(N.k[0], F.k[0]), Math.max(N.k[0], F.k[0])], ax = [Math.min(N.a[0], F.a[0]), Math.max(N.a[0], F.a[0])], ky = (N.k[1] + F.k[1]) / 2, hy = Math.max(N.a[1], F.a[1]) - (o.lift || 0), w = o.w, wv = Math.sin(o.ph || 0) * 3, fl = o.flow || 0;
  return [[...T.p(-w, -8), 1], [...T.p(w + (o.b || 0), -8), 1], T.p(w + 5 + (o.b || 0), 14), [kx[1] + o.r, ky], [ax[1] + o.r * 1.15 + wv, hy, 1], [lerp(ax[1], ax[0], .35), hy + 4 + wv * .5], [lerp(ax[1], ax[0], .72), hy + 1 - wv * .5], [ax[0] - o.r * 1.15 - fl * 14 - wv, hy - fl * 5, 1], [kx[0] - o.r - fl * 6, ky], T.p(-w - 5, 14)];
}
const robeFolds = (P, col, w = 1.8) => { const t = P[2], b = P[4], u = P[9], v = P[7]; for (const k of [.24, .5, .76]) { const a = [lerp(t[0], u[0], k), lerp(t[1], u[1], k) + 8], d = [lerp(b[0], v[0], k), lerp(b[1], v[1], k) - 3], m = [lerp(P[3][0], P[8][0], k), P[3][1]]; line([a, m, d], w, col); } };
// Short flared skirt.
function skirtPts(T, J, o) { const kf = Math.max(J.n.k[0], J.f.k[0]), kb = Math.min(J.n.k[0], J.f.k[0]), a = T.p(o.w + o.fl, o.len), b = T.p(-o.w - o.fl, o.len), s = Math.sin(o.ph || 0) * 2; const x1 = Math.max(a[0], lerp(J.hip[0], kf, .8) + 13), x0 = Math.min(b[0], lerp(J.hip[0], kb, .8) - 13) - (o.flow || 0) * 6; return [[...T.p(-o.w, -8), 1], [...T.p(o.w, -8), 1], [x1, a[1] + s, 1], [lerp(x1, x0, .25), a[1] + 5], [lerp(x1, x0, .5), a[1] + 2 - s], [lerp(x1, x0, .75), b[1] + 5], [x0, b[1] - s, 1]]; }
function face(h, z, p, o) {
  const q = a => h.all(a.map(v => [v[0] * z, v[1] * z, v[2]])), st = p.eye, bad = st === 'hurt' || st === 'ko', e = o.eyes || {}, fs = o.fs ?? -7.4;
  cel(curve(q(o.skull || SKULL)), o.skin, o.shade, { off: 4, hi: o.hi, hiOff: 1.6, inside() { fill(q([[-16, -26], [20, -26], [18, fs], [6, fs + 1.8], [-4, fs + 3.4], [-9, 6], [-13, 10]]), o.shade); if (o.inside) o.inside(q); } });
  if (o.ear !== 0) { const E = o.ear || [[-13, -2], [-8.4, -3], [-7.4, 3], [-9.6, 8.6], [-12.6, 6]]; cel(curve(q(E)), o.skin, o.shade, { off: 1.8, lw: 3.8 }); }
  const sub = { ...h, p: (a, b) => h.p(a * z, b * z), all: a => q(a) };
  if (!o.noeyes) {
    const nar = st === 'mad' ? .85 : e.narrow ?? .1, W = e.w || 9.2, Hh = e.h || 7.6, y = e.y ?? 1.2;
    eye(sub, 3.2, y, W * (o.eq || 1), Hh, st, e.iris, { narrow: nar, look: e.look ?? .14 }); eye(sub, 12.8, y - .2, W * .58, Hh * .95, st, e.iris, { far: 1, narrow: nar });
    if (e.bag) { line(q([[-.6, y + 5.8], [3, y + 7.2], [6.6, y + 6]]), 2, e.bag); line(q([[11, y + 5.8], [14, y + 5.8]]), 1.8, e.bag); }
  }
  const m = st === 'mad' ? 1.8 : bad ? -2 : 0, by = (e.by ?? -5);
  if (o.brow) { line(q([[-2, by + .8 - m], [3, by - 1 + m * .3], [8.4, by + 1 + m]]), o.bw || 3.6, o.brow); line(q([[11, by + 1 + m], [15.8, by - m]]), (o.bw || 3.6) * .8, o.brow); }
  if (o.nose !== 0) line(q(o.nose || [[10.4, 3], [13.2, 8], [10.8, 9.4]]), 1.9);
  if (o.mouth !== 0) {
    const y = o.my ?? 13.4, a = p.mo;
    if (a > .25) { const M = curve(q([[3, y - .6], [8, y], [14.2, y - 1.2], [12.8, y + 6.4 * a], [6.4, y + 7.4 * a]])); G.c.fillStyle = '#7a1e2c'; G.c.fill(M); G.c.save(); G.c.clip(M); line(q([[1, y], [8, y + .8], [16, y - .6]]), 3.4, '#fff'); G.c.restore(); G.c.strokeStyle = INK; G.c.lineWidth = 1.9 * G.lw; G.c.stroke(M); }
    else if (bad) line(q([[3.6, y + 2], [7, y], [10, y + 2], [13, y]]), 2);
    else line(q([[3.4, y], [8, y + (o.smile ?? 1.6)], [13.6, y - .8]]), 2.1, o.lip || INK);
  }
  return q;
}
const hand = p => p.no ? 'palm' : 'fist';
const blinkEye = (t, at, base = 'open') => t > at && t < at + .1 ? 'shut' : base;
// Standard two-legged walk; o tunes each character's gait.
const walkClip = (base, o) => ({ dur: o.dur, loop: 1, k: 1, ev: [[.02, o.step], [o.dur / 2 + .02, o.step]], pose(t) {
  const u = t / o.dur, S = o.S, n = step(u, S, o.lift ?? 13), f = step(u + .5, S, o.lift ?? 13), s = cs(u), A = o.arm ?? 26;
  const p = { ...base, nx: n[0] - 3, ny: n[1], nr: n[2] * (o.roll ?? 1), fx: f[0] + 3, fy: f[1], fr: f[2] * (o.roll ?? 1), hy: (o.hy ?? 8) + cs(u * 2 - .06) * (o.bob ?? 3.4), hx: 2, to: (o.to ?? 6) + cs(u * 2) * 1.4, tw: -s * (o.tw ?? 5), a1: -s * A - 2, a2: 40 - s * 12, b1: s * A + 5, b2: 46 + s * 12, hd: (o.hd ?? 1) + sn(u * 2) * 1.6, rr: sn(u) * (o.sway ?? 1.2), wv: .85, eye: 'mad' };
  return o.mod ? o.mod(p, u, s) : p;
} });
const strideOf = (S, dur) => 2 * S / (.58 * dur);
// Shared outline of the flinch: snap back, sway forward, recover.
const hitClip = (base, a, ev, o = {}) => ({ dur: .44, k: .5, ev: [[0, ev]], pose: keyed(base, [[0, { fl: 1, eye: 'hurt', to: base.to - 18, hd: -20, rx: -9, sx: .93, sy: 1.05, mo: .7, wv: 1, ...a }], [.07, { fl: 0, rx: -16, to: base.to - 21 }, 'out'], [.23, { to: base.to + 9, hd: 8, hy: base.hy + 8, sx: 1.02, sy: .98, ...(o.back || {}) }], [.44, { ...base }]]) });
const POSE = { ...ROOT, a1: 6, a2: 30, b1: 16, b2: 40, nx: -17, fx: 17, hy: 5, to: 2, no: 0, fo: 0, sw: 180, two: 0, pr: 1 };

/* ================= BABA: holy man with a wooden staff ================= */
const BAB = {
  hip: 116, neck: [3, -68], sh: [17, -57], ua: 35, fa: 33, hw: 7, th: 56, sn: 53, ank: 10, sword: 1,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(BAB, p), { T, H } = J, skin = '#b9774f', sk = '#80472f', hi = '#dc9c70', cl = '#ffe2a0', cs2 = '#d29a4a', wh = '#fbf8f2', ws = '#b7b2cd';
    withRoot(BAB, p, () => {
      const A = { skin, shade: sk, skinHi: hi, k: .82, hs: .95 };
      ribbon(T.p(-15, -56), 74, 24, 30, .15 + p.wv * .7, ph, t.main, t.dark, { amp: 12, hang: -10, back: -74, hi: t.light, hiOff: 2 });
      arm(J.F, 1, { ...A, hand: p.two > .5 ? 'fist' : p.fo ? 'palm' : 'fist', band: ['#8a4a2a', '#5d2c1a'], ...(p.two > .5 ? { deg: p.sw - 90 } : {}) });
      for (const [l, far] of [[J.f, 1], [J.n, 0]]) { shoe(l, far, { bare: 1, c: skin, s: sk, strap: '#6d4028' }); trouser(l, far, { c: cl, s: cs2, w: [19, 18, 13], end: 1.74, hi: '#fff3cf' }); }
      // folded cloth in front of the dhoti
      cel(curve(T.all([[-15, -10, 1], [16, -10, 1], [21, 8], [16, 38], [8, 52, 1], [2, 34], [-4, 44, 1], [-17, 14]])), cl, cs2, { off: 5, hi: '#fff3cf', hiOff: 2, inside() { line(T.all([[8, -8], [11, 16], [8, 48]]), 1.8, cs2); line(T.all([[1, -8], [3, 14], [0, 34]]), 1.8, cs2); line(T.all([[-8, -6], [-6, 14], [-6, 30]]), 1.8, cs2); } });
      neck(T, 68, sk, 7);
      cel(curve(torsoPts(T, 14, 19, 68)), skin, sk, { off: 5, hi, hiOff: 2, inside() { for (const y of [-34, -27, -20]) line(T.all([[2, y], [9, y + 2], [15, y - 1]]), 1.7, sk); line(T.all([[4, -50], [14, -46]]), 1.8, sk); } });
      // shawl over the near shoulder, across the chest
      cel(curve(T.all([[-22, -56], [-15, -68], [-4, -70], [8, -52], [19, -30], [20, -8, 1], [-15, -6, 1], [-20, -28]])), t.main, t.dark, { off: 6, hi: t.light, hiOff: 2.4, inside() { line(T.all([[-12, -66], [-2, -42], [12, -14]]), 2, t.dark); line(T.all([[-18, -54], [-10, -32], [0, -10]]), 2, t.dark); line(T.all([[-3, -70], [9, -51], [20, -28]]), 7, '#ffd23c'); } });
      cel(curve(T.all([[-17, -13, 1], [0, -10], [19, -13, 1], [20, -3, 1], [0, 0], [-18, -3, 1]])), '#ffd23c', '#d98a1e', { off: 2.4 });
      // prayer beads
      for (let i = 0; i <= 10; i++) { const k = i / 10, b = T.p(lerp(-9, 13, k), -66 + Math.sin(Math.PI * k) * 30); dot(b, 4.6, 4.6, 0, INK); dot(b, 3.1, 3.1, 0, i === 5 ? '#ffd23c' : '#a5512c'); }
      const h = H.sub(3, -20, 0), hair = '#efeaf6', hs = '#a9a3c4', sway = Math.sin(ph) * 3 - p.wv * 7;
      cel(curve(h.all([[-15, 2], [-19, -10], [-13, -25], [2, -30], [13, -24], [6, -10], [-6, 6], [-12, 24], [-21, 27, 1], [-18, 14]])), hair, hs, { off: 5 });
      cel(curve(h.all([[-10, -28], [-13, -38], [-4, -46], [6, -42], [7, -31], [0, -27]])), hair, hs, { off: 4, lw: 4.2 });
      line(h.all([[-10, -29], [-1, -32], [7, -31]]), 7, INK); line(h.all([[-10, -29], [-1, -32], [7, -31]]), 4, '#b5552e');
      const q = face(h, 1.02, p, { skin, shade: sk, hi, eyes: { iris: ['#8a5a34', '#3e2010'], narrow: .3 }, brow: '#fff', bw: 5, mouth: 0, nose: [[10, 2], [15, 8.6], [10.6, 10.4]] });
      cel(curve(q([[-13, -10, 1], [-14, -20], [-3, -28], [9, -26], [15.4, -16, 1], [6, -19], [-3, -16], [-7, -8], [-9, 2, 1]])), hair, hs, { off: 3, hi: '#fff', hiOff: 1.6 });
      line(q([[7, -16], [14, -16]]), 2.6, '#fff3cf'); line(q([[7, -12.6], [14.4, -12.6]]), 2.6, '#fff3cf'); dot(q([[10.8, -11]])[0], 2.2, 2.8, 0, '#e2452f');
      // long beard and moustache
      cel(curve(q([[-9, 4, 1], [-3, 12], [5, 12.6], [11, 11], [16.4, 9, 1], [18, 20], [15 + sway * .5, 42], [8 + sway, 72, 1], [1 + sway * .6, 48], [-6, 30], [-10, 17]])), wh, ws, { off: 4, hi: '#fff', hiOff: 2, inside() { line(q([[4, 20], [7 + sway * .5, 36], [8 + sway, 60]]), 1.7, ws); line(q([[11, 18], [11 + sway * .4, 34]]), 1.7, ws); } });
      if (p.mo > .25) dot(q([[9.4, 15]])[0], 4.4, 4.6 * p.mo, 0, '#7a1e2c');
      cel(curve(q([[10, 10], [3, 11], [-3, 17, 1], [4, 16.4], [10, 13.4], [16, 15.6], [20, 14, 1], [15.6, 10.4]])), wh, ws, { off: 1.6, lw: 3.4 });
      const s = gripFrame(J.N.h, p.sw);
      if (p.pr > .5) {
        cel(curve(s.all([[-3.4, 116, 1], [3.4, 116, 1], [4.4, 30], [3.4, -40], [5, -84], [-4, -84], [-4.4, -30], [-3.4, 40]])), '#a5673a', '#6a3b22', { off: 2.2, hi: '#d09058', hiOff: 1.4 });
        cel(curve(s.all([[-8, -82], [-10, -94], [0, -103], [10, -95], [8, -82], [0, -79]])), '#a5673a', '#6a3b22', { off: 3, hi: '#d09058', hiOff: 1.6 }); line(s.all([[-4, -90], [1, -95], [5, -90]]), 1.7, '#6a3b22');
        line(s.all([[-5, -74], [5, -74]]), 9, INK, 1); line(s.all([[-5, -74], [5, -74]]), 5.6, t.main, 1); ribbon(s.p(2, -72), 26, 7, 9, .3 + p.wv * .5, ph + 1, t.main, t.dark, { notch: 1, amp: 18 });
      }
      arm(J.N, 0, { ...A, band: ['#8a4a2a', '#5d2c1a'], hand: p.no ? 'palm' : 'fist', ...(p.no ? {} : { deg: p.sw - 90 }) });
    });
  }
};

/* ================= CULT BOSS: hypnotist guru in a grand robe ================= */
function spiral(c, r, col, w, a) { c.beginPath(); for (let i = 0; i <= 44; i++) { const k = i / 44, g = k * TAU * 2.3 + a; c.lineTo(Math.cos(g) * r * k, Math.sin(g) * r * k); } c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
const CUL = {
  hip: 132, neck: [2, -76], sh: [22, -63], ua: 38, fa: 35, hw: 9, th: 64, sn: 60, ank: 10,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(CUL, p), { T, H } = J, skin = '#e9b58c', sk = '#b0705a', hi = '#ffd6b0', wh = '#fff8ea', ws = '#c3b2d2', go = '#ffcf3f', gd = '#c07a1c';
    withRoot(CUL, p, () => {
      const h = H.sub(3, -20, 0), A = { skin, shade: sk, skinHi: hi, c: t.main, s: t.dark, hi: t.light, w: [18, 17, 19], drop: 1.7, end: 1.72, trim: go, hs: 1 };
      // sunburst behind the head
      const hb = h.p(-5, -4), R = 38; { const pts = []; for (let i = 0; i < 24; i++) { const a = i * 15 * RAD + ph * .16, r = i % 2 ? R - 7 : R + 9; pts.push([hb[0] + Math.sin(a) * r, hb[1] - Math.cos(a) * r]); } cel(poly(pts), go, gd, { off: 4, hi: '#fff0a0', hiOff: 2 }); dot(hb, R - 13, R - 13, 0, INK); dot(hb, R - 16, R - 16, 0, t.main); }
      // cape
      cel(curve([T.p(-14, -72), T.p(8, -70), [J.hip[0] + 10, -60, 1], [J.hip[0] - 26 - p.wv * 24, -6, 1], [J.hip[0] - 48 - p.wv * 34 + Math.sin(ph) * 4, -12, 1], T.p(-34 - p.wv * 9, -10), T.p(-28, -54)]), t.dark, mix(t.dark, INK, .4), { off: 5 });
      arm(J.F, 1, { ...A, hand: p.fo ? 'palm' : 'fist' });
      for (const [l, far] of [[J.f, 1], [J.n, 0]]) shoe(l, far, { c: '#6b4a8f', s: '#40295f', sole: go, soleS: gd });
      const P = robePts(T, J, { w: 19, r: 17, lift: 2, ph, flow: p.wv * .5, b: 3 });
      cel(curve(P), wh, ws, { off: 8, hi: '#fff', hiOff: 2, inside() { robeFolds(P, ws, 2); line([P[4], P[5], P[6], P[7]].map(a => [a[0], a[1] - 6]), 6, go); } });
      cel(curve(torsoPts(T, 19, 25, 76, 5)), wh, ws, { off: 7, inside() { line(T.all([[8, -66], [12, -36], [12, 0]]), 1.8, ws); } });
      // open over-robe: near panel down the back and a stole down the front
      cel(curve([T.p(-9, -78), T.p(-1, -70), T.p(2, -40), T.p(-1, -8), [lerp(P[8][0], P[3][0], .34), P[3][1]], [lerp(P[7][0], P[4][0], .3), P[7][1] - 3, 1], [P[7][0] - 5, P[7][1] - 5, 1], [P[8][0] - 4, P[8][1]], T.p(-25, 2), T.p(-24, -34), T.p(-27, -60)]), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.6, inside() { line([T.p(-3, -72), T.p(-1, -40), T.p(-4, -8), [lerp(P[8][0], P[3][0], .34) - 4, P[3][1]], [lerp(P[7][0], P[4][0], .3) - 4, P[7][1]]], 6, go); line([T.p(-14, -30), T.p(-16, 0), [P[8][0] + 6, P[8][1]]], 2, t.dark); } });
      cel(curve([T.p(13, -74), T.p(21, -66), T.p(24, -34), T.p(26, 0), [P[3][0] - 2, P[3][1] - 8], [P[3][0] - 12, P[3][1] - 2, 1], T.p(13, 0), T.p(13, -36)]), t.main, t.dark, { off: 4, hi: t.light, hiOff: 2, inside() { line([T.p(14, -72), T.p(15, -36), T.p(15, 0), [P[3][0] - 10, P[3][1]]], 4, go); } });
      line(T.all([[-19, -6], [4, -3], [25, -6]]), 11, INK); line(T.all([[-19, -6], [4, -3], [25, -6]]), 7, go);
      neck(T, 76, sk, 8);
      // tall collar and medallion
      cel(curve(T.all([[-14, -66], [-24, -92, 1], [-8, -84], [2, -72], [14, -86, 1], [18, -68], [6, -58]])), t.main, t.dark, { off: 3, hi: t.light, hiOff: 2 });
      line(T.all([[-8, -66], [6, -44], [16, -66]]), 4.4, INK); line(T.all([[-8, -66], [6, -44], [16, -66]]), 2.4, go);
      const m = T.p(6, -40); dot(m, 11, 11, 0, INK); dot(m, 8.6, 8.6, 0, go); dot(m, 6.4, 4, 0, '#fff'); dot(m, 2.8, 3.4, 0, INK);
      const hair = '#33284f', hs = '#191231', hh = '#7762b0';
      cel(curve(h.all([[-14, 8], [-19, -8], [-14, -24], [0, -30], [12, -25], [12, -12], [-2, -4], [-9, 12], [-17, 30, 1], [-22, 18]])), hair, hs, { off: 5, hi: hh, hiOff: 2 });
      const q = face(h, 1.04, p, { skin, shade: sk, hi, noeyes: 1, fs: -13, brow: hair, bw: 4, eyes: { by: -9 }, nose: [[11, 4], [15.4, 9], [11.4, 10.6]], my: 14, smile: 3 });
      cel(curve(q([[-13, 0, 1], [-15, -16], [-4, -28], [10, -26], [16.4, -17], [15, -11, 1], [10, -18], [0, -17], [-7, -10], [-9, 4, 1]])), hair, hs, { off: 3, hi: hh, hiOff: 2.2 });
      cel(curve(q([[3, 19], [8, 20.4], [13.4, 18], [12, 27], [9.4, 38, 1], [6, 28]])), hair, hs, { off: 2, lw: 3.8 }); line(q([[7, 28.6], [12, 28]]), 3, go);
      // spiral glasses
      const bad = p.eye === 'hurt' || p.eye === 'ko'; for (const [x, r] of [[2.6, 7.4], [13.6, 5.4]]) { const a = q([[x, .4]])[0]; dot(a, r + 2, 7.4 + 2, h.deg, INK); dot(a, r + .4, 7.4 + .4, h.deg, bad ? '#d9d2ee' : '#fff3b0'); const c = G.c; c.save(); c.translate(...a); c.scale(r / 7.4, 1); spiral(c, 7.2, INK, 1.9 * G.lw, ph * (bad ? 3 : 1)); c.restore(); } line(q([[-6, -1], [-12, -2]]), 2.6); line(q([[9, -1], [9.6, -1]]), 2.6);
      dot(q([[8.4, -15]])[0], 2.6, 3.6, 0, t.main);
      if (p.orb > .02) { const o = [(J.N.h[0] + J.F.h[0]) / 2 + 16, (J.N.h[1] + J.F.h[1]) / 2 - 4], c = G.c; c.save(); c.translate(...o); c.scale(p.orb, p.orb); PROJ.hypno(c, ph / 8, SHOT); c.restore(); }
      arm(J.N, 0, { ...A, hand: hand(p) });
    });
  }
};

/* ================= DOLL: porcelain wind-up doll with a sewing needle ================= */
const DOL = {
  hip: 47, neck: [0, -31], sh: [9, -26], ua: 17, fa: 16, hw: 6, th: 22, sn: 20, ank: 7, sword: 1,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(DOL, p), { T, H } = J, skin = '#fff4ee', sk = '#c8b3d6', wh = '#fff', ws = '#bdb4d8';
    withRoot(DOL, p, () => {
      const A = { skin, shade: sk, k: .62, hs: .66, c: t.main, s: t.dark, hi: t.light, w: [10, 8.6, 6], end: .8 };
      // wind-up key
      const k = T.p(-15, -16), kw = Math.cos(ph * (p.key || 1)); line([T.p(-6, -16), k], 6.4, INK); line([T.p(-6, -16), k], 3, '#ffcf3f'); for (const s of [-1, 1]) { const c = [k[0] - 4, k[1] + s * 8 * kw]; dot(c, 7, Math.max(2.8, 8 * Math.abs(kw)), 0, INK); dot(c, 4.6, Math.max(1.2, 5.6 * Math.abs(kw)), 0, '#ffcf3f'); dot(c, 1.8, Math.max(.4, 2.4 * Math.abs(kw)), 0, INK); }
      arm(J.F, 1, { ...A, hand: p.two > .5 ? 'fist' : 'palm' });
      for (const [l, far] of [[J.f, 1], [J.n, 0]]) { limb(l.h, l.k, l.a, [[0, 7, 7], [1, 5.6, 5.6], [2, 5, 5]], far ? away(wh) : wh, far ? away(ws) : ws, { off: 2.4, cap1: 0 }); const m = [lerp(l.k[0], l.a[0], .3), lerp(l.k[1], l.a[1], .3)]; line([[m[0] - 5, m[1]], [m[0] + 5, m[1]]], 3, t.main, 1); shoe(l, far, { c: '#4a2f63', s: '#291740', z: .6, hi: '#8a66b0' }); }
      const U = skirtPts(T, J, { w: 10, fl: 15, len: 21, ph, flow: p.wv }); cel(curve(U.map((a, i) => i > 1 ? [a[0], a[1] + 4, a[2]] : a)), wh, ws, { off: 2 });
      cel(curve(U), t.main, t.dark, { off: 5, hi: t.light, hiOff: 2, inside() { line(U.slice(2).map(a => [a[0], a[1] - 5]), 2.4, '#fff'); line([T.p(-4, -6), T.p(-9, 14)], 1.6, t.dark); line([T.p(4, -6), T.p(9, 14)], 1.6, t.dark); } });
      cel(curve(torsoPts(T, 9.6, 12, 31)), t.main, t.dark, { off: 4, hi: t.light, hiOff: 2 });
      cel(curve(T.all([[-1, -26, 1], [8, -27, 1], [10, -10], [16, 12, 1], [8, 15], [0, 14, 1], [1, -8]])), wh, ws, { off: 2.6, lw: 3.6 }); dot(T.p(5, -17), 1.7, 1.7, 0, t.dark); dot(T.p(6, -10), 1.7, 1.7, 0, t.dark);
      const h = H.sub(1, -19, 0), hair = '#b48ae0', hs = '#6f4aa8', hh = '#e2c6ff';
      for (const [x, y, f] of [[-15, -4, 0], [-10, -2, 1.2]]) ribbon(h.p(x, y), 38, 13, 7, .1 + p.wv * .55, ph + f, hair, hs, { amp: 16, hang: -10, back: -76, hi: hh, hiOff: 1.8 });
      cel(curve(h.all([[-14, 8], [-19, -6], [-15, -22], [-2, -28], [12, -25], [18, -12], [8, -4], [-6, 8]])), hair, hs, { off: 5 });
      const bad = p.eye === 'hurt' || p.eye === 'ko';
      const q = face(h, 1.04, p, { skull: SOFT, skin, shade: sk, noeyes: 1, ear: 0, nose: 0, mouth: 0 });
      dot(q([[-1, 9]])[0], 4, 2.6, 0, 'rgba(255,110,150,.6)'); dot(q([[13.6, 8.6]])[0], 2.4, 2.4, 0, 'rgba(255,110,150,.6)');
      // glass eye on the near side, sewn-on button on the far side
      const sub = { ...h, p: (a, b) => h.p(a * 1.04, b * 1.04), all: q }; eye(sub, 2.6, .6, 11, 12.4, p.eye, [t.light, t.dark], { narrow: p.eye === 'mad' ? .35 : 0, look: .1 });
      if (!bad) { line(q([[-3.4, -3], [-6.4, -5.4]]), 2); line(q([[-1, -5.6], [-3, -8.6]]), 2); }
      const b = q([[12.8, .6]])[0]; dot(b, 5.4, 6.6, 0, INK); dot(b, 3.8, 5, 0, '#ffd23c'); line([[b[0] - 1.6, b[1] - 2], [b[0] + 1.6, b[1] + 2]], 1.5); line([[b[0] + 1.6, b[1] - 2], [b[0] - 1.6, b[1] + 2]], 1.5);
      // crack and stitched smile
      line(q([[7, -13], [4.4, -9.6], [7.6, -7.6], [5.6, -4.8]]), 1.5, '#7a6296', 1); line(q([[-8, 3], [-6, 6.4], [-8.4, 9]]), 1.4, '#7a6296', 1);
      if (p.mo > .25) { const M = curve(q([[2, 11.4, 1], [8, 12.4], [14, 10.6, 1], [12, 12 + 6 * p.mo], [6, 12.6 + 6 * p.mo]])); G.c.fillStyle = '#5c1f4a'; G.c.fill(M); G.c.strokeStyle = INK; G.c.lineWidth = 1.8 * G.lw; G.c.stroke(M); }
      else { line(q([[1, 10.6], [7.4, 13.6], [14, 10]]), 1.9); for (const x of [3.4, 7.4, 11.4]) line(q([[x, 10.6], [x + .3, 15]]), 1.5); }
      cel(curve(q([[-14, 4, 1], [-16, -12], [-7, -25], [6, -26], [15, -19], [16.6, -9, 1], [12, -13], [9, -8.6, 1], [5, -14], [0, -8.4, 1], [-4, -13], [-7, -6], [-9, 6, 1]])), hair, hs, { off: 4, hi: hh, hiOff: 2.2 });
      // bow
      for (const s of [-1, 1]) cel(curve(q([[-5, -25, 1], [-5 + s * 15, -34], [-5 + s * 17, -22], [-5, -22, 1]])), t.main, t.dark, { off: 2.6, hi: t.light, hiOff: 1.6 }); const kb = q([[-5, -24]])[0]; dot(kb, 5.4, 5.4, 0, INK); dot(kb, 3.4, 3.4, 0, t.light);
      // needle as long as the doll
      const s = gripFrame(J.N.h, p.sw); ribbon(s.p(0, 22), 46, 3, 3, .4 + p.wv * .5, ph + 2, t.main, t.dark, { amp: 34, lw: 3.4, off: .8 });
      cel(poly(s.all([[-2.8, 16], [2.8, 16], [2.4, -40], [0, -72], [-2.4, -40]])), '#f4f8ff', '#94a6cb', { off: 1.4, lw: 4.2 }); cel(curve(s.all([[-4.6, 28], [0, 31], [4.6, 28], [4, 14], [-4, 14]])), '#f4f8ff', '#94a6cb', { off: 1.4, lw: 4.2 }); line(s.all([[0, 26], [0, 19]]), 2.6);
      arm(J.N, 0, { ...A, deg: p.sw - 90 });
    });
  }
};

/* ================= NUN: floating ghost with a lantern ================= */
const NUN = {
  hip: 136, neck: [3, -74], sh: [17, -62], ua: 38, fa: 35, hw: 7, th: 60, sn: 58, ank: 10,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(NUN, p), { T, H } = J, skin = '#e4dcff', sk = '#9b8cd0', ha = '#4a3d86', hs = '#271d55', hh = '#8674d0', wh = '#fff', ws = '#b6abdd', glow = '#8ff5e4';
    withRoot(NUN, p, () => {
      const A = { skin, shade: sk, c: ha, s: hs, hi: hh, w: [15, 15, 16], drop: 1.8, end: 1.66, trim: '#fff', k: .8, hs: .95 }, w1 = Math.sin(ph) * 6, w2 = Math.sin(ph + 1.6) * 6, fl = p.wv * 26, hx = J.hip[0], h = H.sub(3, -20, 0);
      arm(J.F, 1, { ...A, hand: p.fo ? 'palm' : 'fist' });
      // veil streaming behind
      cel(curve([h.p(2, -30), h.p(-18, -22), [...T.p(-30 - fl * .5, -46)], [...T.p(-36 - fl * 1.2 + w1, -4), 1], [...T.p(-24 - fl * .7, -14)], [...T.p(-15, 0), 1], T.p(4, -50), h.p(8, 4)]), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.6 });
      // habit dissolving into wisps, no feet
      const y = -16, P = [[...T.p(-15, -10), 1], [...T.p(16, -10), 1], [hx + 24, -92], [hx + 27 - fl * .3, -48], [hx + 34 - fl * .7 + w1, y + 2, 1], [hx + 19 - fl * .7, -34], [hx + 13 - fl + w2, y + 12, 1], [hx - 1 - fl, -32], [hx - 12 - fl * 1.4 + w1, y + 13, 1], [hx - 20 - fl, -36], [hx - 38 - fl * 1.7 + w2, y - 1, 1], [hx - 28 - fl * .6, -60], [hx - 21, -100]];
      cel(curve(P), ha, hs, { off: 8, hi: hh, hiOff: 2.6, inside() { const g = G.c.createLinearGradient(0, -60, 0, -6); g.addColorStop(0, 'rgba(143,245,228,0)'); g.addColorStop(1, 'rgba(143,245,228,.75)'); G.c.fillStyle = g; G.c.fillRect(-300, -60, 600, 80); line([T.p(-6, 0), [hx - 10, -80], [hx - 16 - fl * .8, -44]], 2, hs); line([T.p(9, 0), [hx + 13, -80], [hx + 13 - fl * .4, -46]], 2, hs); } });
      cel(curve(torsoPts(T, 15, 19, 74)), ha, hs, { off: 6, hi: hh, hiOff: 2.4 });
      // front panel in the team colour, rope belt
      cel(curve([T.p(1, -62), T.p(16, -62), T.p(17, -8), [hx + 20, -70], [hx + 18 - fl * .3, -44, 1], [hx + 9 - fl * .3, -50], [hx + 2 - fl * .3, -42, 1], T.p(1, -8)]), t.main, t.dark, { off: 4, hi: t.light, hiOff: 2 });
      line(T.all([[-16, -9], [2, -6], [18, -9]]), 7, INK); line(T.all([[-16, -9], [2, -6], [18, -9]]), 3.6, '#ffe7a3'); line([T.p(12, -7), T.p(14, 16)], 5.6, INK); line([T.p(12, -7), T.p(14, 16)], 2.6, '#ffe7a3');
      cel(curve(T.all([[-15, -62], [-4, -76], [12, -76], [21, -61], [12, -49], [2, -46], [-9, -51]])), wh, ws, { off: 4 });
      const q = face(h, 1.02, p, { skull: SOFT, skin, shade: sk, ear: 0, noeyes: 1, nose: [[11.4, 5], [12.6, 8], [11.2, 8.6]], mouth: 0 });
      // hollow glowing eyes
      const bad = p.eye === 'hurt' || p.eye === 'ko', sub = { ...h, p: (a, b) => h.p(a * 1.02, b * 1.02), all: q };
      for (const [x, r] of [[3, 5.6], [12.8, 3.5]]) { const a = q([[x, .6]])[0]; dot(a, r + 1.6, 7.6, h.deg - 8, '#5a4596'); if (bad || p.eye === 'shut') eye(sub, x, .6, r * 1.7, 9, p.eye, [glow, glow], { far: x > 5 }); else { dot(a, r - .4, 5.4, h.deg, INK); dot(a, r * .62, p.eye === 'mad' ? 3.6 : 2.8, 0, glow); dot([a[0] + .6, a[1] - 1], r * .26, 1.3, 0, '#fff'); } }
      line(q([[-2, -7.6], [3, -9], [8, -6.6]]), 2.2, '#5a4596'); line(q([[11, -6.6], [15.4, -8.4]]), 2, '#5a4596');
      if (p.mo > .25) { const M = curve(q([[4, 11], [8.6, 10], [12.8, 11], [13.4, 12 + 9 * p.mo], [8.6, 14 + 12 * p.mo], [3.6, 12 + 9 * p.mo]])); G.c.fillStyle = '#2a1450'; G.c.fill(M); G.c.strokeStyle = INK; G.c.lineWidth = 2 * G.lw; G.c.stroke(M); dot(q([[8.6, 13 + 8 * p.mo]])[0], 2.8, 3.2 * p.mo, 0, t.light); } else line(q([[5, 13.6], [8.4, 12.8], [12, 13.4]]), 1.9);
      // coif and veil front
      cel(curve(q([[-12, 18], [-15, -4], [-12, -20], [2, -27.6], [15, -22], [18, -9, 1], [13.6, -14], [4, -16.6], [-6, -10], [-7.6, 4], [-2, 17], [6, 23.4 + 6 * p.mo], [0, 27 + 4 * p.mo, 1]])), wh, ws, { off: 3 });
      cel(curve(q([[-14, 14, 1], [-20, -4], [-16, -24], [0, -34], [14, -29], [19, -17, 1], [8, -22], [-4, -17], [-10, -4], [-9, 12, 1]])), t.main, t.dark, { off: 4.6, hi: t.light, hiOff: 2.4 });
      // lantern hangs straight down from the near hand
      const L = J.N.h, sway = Math.sin(ph * 1.3) * 5 + p.lan, f = frame(L[0], L[1] + 4, sway), c = G.c;
      const gw = 15 + p.glw * 5; for (const [r, col] of [[gw + 4, MINT], [gw, '#dcfff8']]) dot(f.p(0, 27), r, r, 0, col);
      line(f.all([[-7, 13], [0, 0], [7, 13]]), 3.2); cel(curve(f.all([[-11, 15, 1], [0, 8], [11, 15, 1]])), '#ffcf3f', '#b9731a', { off: 1.6, lw: 4 }); cel(poly(f.all([[-9, 15], [9, 15], [11, 38], [-11, 38]])), '#d9fff8', glow, { off: 3, lw: 4 }); cel(curve(f.all([[0, 19, 1], [5, 29], [0, 35], [-5, 29]])), '#fff', '#4fd8c4', { off: 1.4, noline: 1 }); line(f.all([[0, 15], [0, 20]]), 2); cel(poly(f.all([[-13, 37], [13, 37], [11, 43], [-11, 43]])), '#ffcf3f', '#b9731a', { off: 1.6, lw: 4 });
      arm(J.N, 0, { ...A, hand: 'fist' });
    });
  }
};

/* ================= ROLANDO SUIII: star striker ================= */
const ROL = {
  hip: 128, neck: [1, -72], sh: [21, -60], ua: 35, fa: 33, hw: 9, th: 62, sn: 58, ank: 10,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(ROL, p), { T, H } = J, skin = '#d99a68', sk = '#9c5a40', hi = '#ffc794', wh = '#fff', ws = '#b7b6d2', go = '#ffd23c';
    withRoot(ROL, p, () => {
      const A = { skin, shade: sk, skinHi: hi, k: 1.02, c: t.main, s: t.dark, hi: t.light, w: [15.5, 14.5, 13], end: .74, fold: 0, trim: '#fff', hs: 1.02 };
      arm(J.F, 1, { ...A, hand: p.fo ? 'palm' : 'fist', band: [go, '#c78018'] });
      for (const [l, far] of [[J.f, 1], [J.n, 0]]) {
        const b = far ? away(skin) : skin, s = far ? away(sk) : sk;
        limb(l.h, l.k, l.a, [[0, 18, 18], [.6, 15, 15], [1, 10.5, 10], [1.3, 9.6, 13.4], [2, 6.6, 6.6]], b, s, { off: 4, s0: .5, hi: far ? null : hi, hiOff: 2 });
        const so = limbPts(l.h, l.k, l.a, [[1, 11, 11], [1.35, 10.6, 14.4], [2, 7.6, 7.6]], 1.14, 2, 0, 1); cel(poly(so), far ? away(t.main) : t.main, far ? away(t.dark) : t.dark, { off: 4, hi: far ? null : t.light, hiOff: 2 }); const m = so.mid(1.2), n = so.mid(1.24), d = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, u = [(n[1] - m[1]) / d, -(n[0] - m[0]) / d]; line([[m[0] + u[0] * 9, m[1] + u[1] * 9], [m[0] - u[0] * 11, m[1] - u[1] * 11]], 3.6, '#fff');
        shoe(l, far, { c: go, s: '#d07e18', hi: '#fff3a8', sole: '#fff', soleS: ws, lace: INK });
        const q = trouser(l, far, { c: wh, s: ws, w: [20, 19, 18.5], end: .78 }); const o = []; for (let i = 0; i < 5; i++) { const v = lerp(.2, .76, i / 4), a = q.mid(v), e = q.mid(v + .03), L = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; o.push([a[0] - (e[1] - a[1]) / L * 3, a[1] + (e[0] - a[0]) / L * 3]); } line(o, 4, far ? t.dark : t.main);
      }
      cel(curve(T.all([[-19, -10], [18, -10], [20, 6], [4, 12], [-20, 8]])), wh, ws, { off: 5 });
      neck(T, 72, sk, 9);
      cel(curve(T.all([[-19, -4, 1], [-19, -22], [-27, -44], [-27, -60], [-19, -68], [-9, -74, 1], [2, -66], [11, -74, 1], [21, -68], [28, -58], [28, -43], [20, -22], [19, -4, 1], [0, -1]])), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.6, inside() {
        line(T.all([[-20, -70], [-22, -40], [-17, 0]]), 5, '#fff'); line(T.all([[-20, -40], [-8, -35], [4, -38], [16, -35], [26, -40]]), 2, t.dark); line(T.all([[8, -10], [17, -15]]), 1.8, t.dark);
        const s = T.all([[-3, -52], [14, -52], [13, -45], [6, -22], [-2, -22], [5, -44], [-3, -44]]); line([...s, s[0]], 4.4, INK, 1); fill(s, '#fff', 1); } });
      line(T.all([[-9, -74], [2, -66], [11, -74]]), 6, INK); line(T.all([[-9, -74], [2, -66], [11, -74]]), 3.4, '#fff');
      const h = H.sub(3, -20, 0), hair = '#4a2c22', hs = '#241210', hh = '#c98a4a';
      cel(curve(h.all([[-14, 2], [-17, -12], [-8, -26], [8, -26], [12, -14], [-4, -6], [-9, 6]])), mix(hair, skin, .25), hs, { off: 4 });
      const q = face(h, 1.05, p, { skin, shade: sk, hi, eyes: { iris: ['#7fb44a', '#3a5a1e'], narrow: .3, by: -5.4 }, fs: -11, brow: hs, bw: 4.4, smile: 4, nose: [[10.6, 2], [14.4, 8.4], [11, 9.8]] });
      if (p.mo < .25 && p.eye !== 'hurt' && p.eye !== 'ko') { const M = curve(q([[3.4, 12.4, 1], [9, 13.6], [15, 11.4, 1], [12, 17], [7, 17.6]])); G.c.fillStyle = '#fff'; G.c.fill(M); G.c.strokeStyle = INK; G.c.lineWidth = 1.8 * G.lw; G.c.stroke(M); }
      cel(curve(q([[-13, -5, 1], [-14, -17], [-9, -27], [0, -34], [13, -36], [22, -31, 1], [18, -26], [19, -20, 1], [13, -17], [4, -15], [-5, -16], [-7, -8], [-9.4, -3, 1]])), hair, hs, { off: 4, hi: hh, hiOff: 2.4, inside() { line(q([[-6, -20], [4, -28], [17, -31]]), 2.2, hh); line(q([[-2, -18], [7, -23], [16, -25]]), 2, hh); } });
      const e = q([[-10.4, 8.6]])[0]; dot(e, 3, 3, 0, INK); dot(e, 1.8, 1.8, 0, '#d8fbff');
      arm(J.N, 0, { ...A, hand: hand(p), band: [go, '#c78018'] });
    });
    if (p.ba > .5) { const c = G.c; c.save(); c.translate(p.bx, p.by - 15); c.rotate(p.br * RAD); PROJ.ball(c, 0, SHOT); c.restore(); }
  }
};

/* ================= IT EMPLOYEE: overworked zombie with a keyboard ================= */
function badge(T, x, y, t, sw) { const f = T.sub(x, y, sw); cel(poly(f.all([[-6, 0], [6, 0], [6, 16], [-6, 16]])), '#fff', '#b9b5d2', { off: 1.6, lw: 3.6 }); dot(f.p(0, 5.4), 2.8, 3, 0, '#8bbf6a'); line(f.all([[-3, 11], [3, 11]]), 1.6, '#6b6390'); line(f.all([[-3, 13.6], [2, 13.6]]), 1.2, '#6b6390'); }
const EMP = {
  hip: 122, neck: [4, -70], sh: [18, -58], ua: 35, fa: 33, hw: 8, th: 59, sn: 55, ank: 10, sword: 1,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(EMP, p), { T, H } = J, skin = '#b4d488', sk = '#6f9a5c', hi = '#e0f3b4', je = '#5c668f', js = '#363d63';
    withRoot(EMP, p, () => {
      const A = { skin, shade: sk, skinHi: hi, k: .86, hs: 1, c: t.main, s: t.dark, hi: t.light, w: [14.5, 13.5, 11], end: 1.55 };
      // laptop bag on the back
      cel(curve(T.all([[-14, -66], [-36, -66], [-47, -42], [-44, -12], [-14, -8]])), '#544a78', '#322a52', { off: 5, hi: '#8579b8', hiOff: 2 }); line(T.all([[-44, -36], [-18, -36]]), 2.2, '#322a52');
      arm(J.F, 1, { ...A, hand: p.two > .5 ? 'fist' : p.fo ? 'palm' : 'fist', ...(p.two > .5 ? { deg: p.sw - 90 } : {}) });
      for (const [l, far] of [[J.f, 1], [J.n, 0]]) { shoe(l, far, { c: '#f1eefb', s: '#a9a3c8', sole: t.main, soleS: t.dark, lace: INK }); trouser(l, far, { c: je, s: js, w: [17, 13.5, 13], end: 1.86, hi: '#8f9ac6', fold: 1 }); }
      neck(T, 70, sk, 7);
      // hood behind the neck, hoodie, one shirt tail hanging out
      cel(curve(T.all([[-14, -4, 1], [4, -4, 1], [2, 14], [-6, 17], [-14, 10]])), '#fff', '#b9b5d2', { off: 3 });
      cel(curve(torsoPts(T, 17, 21, 70, 1)), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.6, inside() { line(T.all([[4, -64], [6, -30], [5, 0]]), 2, t.dark); cel(curve(T.all([[-9, -25, 1], [15, -25, 1], [19, -7, 1], [-13, -7, 1]])), t.main, t.dark, { off: 2, lw: 2.4, ink: t.dark }); } });
      line(T.all([[-17, -3], [2, 0], [18, -3]]), 8, INK); line(T.all([[-17, -3], [2, 0], [18, -3]]), 4.6, t.dark);
      line(T.all([[-14, -66], [-17, -40], [-12, -10]]), 8.4, INK); line(T.all([[-14, -66], [-17, -40], [-12, -10]]), 5, '#544a78');
      cel(curve(T.all([[-19, -60], [-20, -74], [-8, -78], [0, -66], [12, -73], [17, -62], [6, -52], [-8, -52]])), t.main, t.dark, { off: 3, hi: t.light, hiOff: 2 });
      line(T.all([[-4, -64], [7, -42]]), 2.6, '#ffe27a'); line(T.all([[13, -64], [7, -42]]), 2.6, '#ffe27a'); badge(T, 7, -42, t, Math.sin(ph) * 5 - p.to * .8);
      const h = H.sub(3, -20, 0), hair = '#3d3357', hs = '#1d1633', hh = '#7c6da8';
      cel(curve(h.all([[-14, 6], [-19, -4, 1], [-16, -10], [-21, -19, 1], [-12, -24], [4, -28], [12, -18], [-2, -6], [-9, 8]])), hair, hs, { off: 4 });
      const q = face(h, 1.03, p, { skin, shade: sk, hi, fs: -9, eyes: { iris: ['#ffe27a', '#d98a1e'], narrow: .55, bag: '#7a5a8c', h: 7.2, look: .02 }, brow: hs, bw: 3, nose: [[10.6, 3], [13.6, 8], [10.8, 9.4]], smile: -2.4, my: 14.4, inside: q => { fill(q([[-9, 6], [-3, 9], [0, 16], [-8, 18]]), sk); } });
      line(q([[-6, 10], [-1, 14]]), 1.6, '#4d7040'); line(q([[-5.4, 13], [-2.6, 10.4]]), 1.6, '#4d7040');
      if (p.mo > .25) { fill(q([[6, 13.8], [8.4, 14], [8, 17.4]]), '#fff', 1); }
      // crooked glasses
      const c = G.c; for (const [x, y, r] of [[3.2, 1.6, 7.4], [13.4, 2.8, 5]]) { const a = q([[x, y]])[0]; c.beginPath(); c.ellipse(a[0], a[1], r, 6.8, h.deg * RAD + .1, 0, 7); c.fillStyle = 'rgba(210,240,255,.22)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6 * G.lw; c.stroke(); } line(q([[-4, .6], [-11, -2]]), 2.4);
      cel(curve(q([[-13.6, -2, 1], [-17, -13], [-14, -19], [-19, -28, 1], [-9, -26], [-6, -34, 1], [1, -28], [9, -33, 1], [11, -26], [19, -24, 1], [15.6, -18], [16, -10, 1], [11, -15], [8, -9, 1], [3, -15], [-2, -9, 1], [-6, -13], [-8.6, 2, 1]])), hair, hs, { off: 4, hi: hh, hiOff: 2.2 });
      // headset round the neck stays on the ears when working
      const s = gripFrame(J.N.h, p.sw);
      if (p.pr > .5) {
        ribbon(s.p(0, 14), 44, 3, 3, .4 + p.wv * .5, ph, '#544a78', '#322a52', { amp: 34, lw: 3.2, off: .8 });
        cel(poly(s.all([[-13, 12], [13, 12], [13, -76], [-13, -76]])), '#f3f1fb', '#a49dc6', { off: 3.4, hi: '#fff', hiOff: 2 });
        for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const x = -9.4 + j * 7, y = -72 + i * 8.6; fill(s.all([[x, y], [x + 5.4, y], [x + 5.4, y + 6], [x, y + 6]]), (i * 3 + j) % 11 === 4 ? t.main : (i + j) % 5 === 0 ? '#8f86b8' : '#655b90', 1); }
      }
      arm(J.N, 0, { ...A, hand: p.pr > .5 ? 'fist' : hand(p), ...(p.pr > .5 ? { deg: p.sw - 90 } : {}) });
    });
  }
};

/* ================= IT MANAGER: big zombie boss who throws meetings ================= */
const MAN = {
  hip: 104, neck: [5, -84], sh: [29, -69], ua: 38, fa: 35, hw: 13, th: 49, sn: 47, ank: 10,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(MAN, p), { T, H } = J, skin = '#9cc49a', sk = '#5b8570', hi = '#d2ecc4', tr = '#4c4470', ts = '#2b2549', wh = '#fff', ws = '#b9b5d2', jig = Math.sin(ph) * 1;
    withRoot(MAN, p, () => {
      const A = { skin, shade: sk, skinHi: hi, k: 1.12, hs: 1.16, c: t.main, s: t.dark, hi: t.light, w: [21, 18.5, 15], end: 1.74 };
      arm(J.F, 1, { ...A, hand: 'fist', trim: '#fff' });
      if (p.mug > .5) { const m = J.F.h, f = frame(m[0] + 9, m[1] + 2, p.mt || 0); line(f.all([[-5, -8], [-12, -3], [-5, 5]]), 6.4, INK); line(f.all([[-5, -8], [-12, -3], [-5, 5]]), 3, '#fff'); cel(poly(f.all([[-6, -13], [13, -13], [12, 9], [-5, 9]])), wh, ws, { off: 3 }); line(f.all([[-5, -2], [12, -2]]), 5, t.main, 1); fill(f.all([[-4, -12.6], [11, -12.6], [10, -9.6], [-3, -9.6]]), '#7a4526', 1); }
      for (const [l, far] of [[J.f, 1], [J.n, 0]]) { shoe(l, far, { c: '#6a4030', s: '#3c2122', sole: '#2a1a2c', hi: '#b57a58' }); trouser(l, far, { c: tr, s: ts, w: [27, 20, 16.5], end: 1.88, hi: '#7d73ad', fold: 1 }); }
      neck(T, 84, sk, 13);
      // shirt over the belly, belt, tie, then the open blazer
      cel(curve(torsoPts(T, 28, 32, 84, 27 + jig)), wh, ws, { off: 7, inside() { line(T.all([[15, -40], [18, -20], [16, -2]]), 1.8, ws); for (const y of [-28, -16]) dot(T.p(27, y), 1.7, 1.7, 0, INK); line(T.all([[38, -26], [48, -21]]), 1.8, ws); } });
      line(T.all([[-28, -3], [8, 6], [42, -3]]), 11, INK); line(T.all([[-28, -3], [8, 6], [42, -3]]), 7, '#6a4030'); cel(poly(T.all([[20, -2], [31, -4], [32, 7], [21, 9]])), '#ffcf3f', '#b9731a', { off: 1.6, lw: 3.6 });
      cel(curve(T.all([[11, -78], [20, -78], [20, -69], [35, -38 + jig], [36, -19, 1], [23, -29, 1], [13, -69]])), '#ffd23c', '#d98a1e', { off: 2.6 }); line(T.all([[16, -58], [24, -62]]), 3, '#d98a1e'); line(T.all([[20, -45], [30, -50]]), 3, '#d98a1e');
      cel(curve(T.all([[-10, -87, 1], [3, -82], [10, -60, 1], [6, -34], [12, -8], [7, 16, 1], [-18, 19], [-36, 12, 1], [-33, -22], [-37, -56], [-29, -77]])), t.main, t.dark, { off: 8, hi: t.light, hiOff: 2.8, inside() { line(T.all([[-14, -20], [-2, -17]]), 3, t.dark); line(T.all([[-4, -80], [-8, -56], [6, -52]]), 2.2, t.dark); } });
      cel(curve(T.all([[20, -84, 1], [30, -76], [38, -58], [44, -36], [37, -48], [27, -66]])), t.main, t.dark, { off: 3 });
      badge(T, -8, -46, t, 0);
      const h = H.sub(4, -20, 0), hair = '#3d3357', hs = '#1d1633';
      const fat = [[-15, -4], [-14, -18], [-1, -24], [12, -20], [16.4, -8], [15.6, 0], [18, 6], [18.4, 15], [13, 24], [3, 26], [-8, 21], [-14.4, 11]];
      const q = face(h, 1.08, p, { skull: fat, fs: -15, skin, shade: sk, hi, eyes: { iris: ['#ffb06a', '#c0452a'], narrow: .5, bag: '#5d5a86', h: 7 }, brow: hs, bw: 5, nose: [[10, 1], [17, 8], [11, 10]], mouth: 0, inside: q => { fill(q([[-12, 12], [-2, 15], [6, 21], [-4, 27], [-14, 22]]), sk); line(q([[2, 22], [9, 24], [15, 21]]), 1.8, sk); } });
      const o = p.mo; if (o > .25) { const M = curve(q([[3, 15.6], [9, 16], [16, 14.8], [14, 16 + 7 * o], [7, 17 + 7 * o]])); G.c.fillStyle = '#5c1f4a'; G.c.fill(M); G.c.strokeStyle = INK; G.c.lineWidth = 2 * G.lw; G.c.stroke(M); fill(q([[5, 15.8], [8, 16], [7, 19]]), '#fff', 1); fill(q([[12, 15.8], [14.6, 15.4], [13.6, 18.6]]), '#fff', 1); } else line(q([[5, 19], [9, 17.6], [14, 18.6]]), 2);
      cel(curve(q([[1, 14.4, 1], [6, 10.6], [11, 11.6], [15, 10.4], [18.4, 13.4, 1], [14, 15.4], [9, 14.8]])), hair, hs, { off: 1.4, lw: 3.6 });
      // comb-over
      cel(curve(q([[-16, 4, 1], [-18, -8], [-13, -16], [-7, -13], [-9, -2, 1]])), hair, hs, { off: 3 }); for (const k of [0, 1, 2]) line(q([[-12, -16 - k * 2], [-2, -26 - k * .6], [9 + k * 2, -21 + k]]), 2.8, hair);
      cel(curve(q([[-15.6, -6], [-9, -7], [-8, 2], [-10, 6], [-15, 4]])), '#544a78', '#322a52', { off: 2, lw: 3.8, hi: '#8579b8', hiOff: 1.4 }); line(q([[-10, 4], [-2, 14], [3, 15]]), 3.4); dot(q([[3.4, 15]])[0], 2.6, 2.6, 0, t.main);
      if (p.inv > .02) { const c = G.c, a = frame(J.N.h[0], J.N.h[1], -J.N.a), w = a.p(0, 20); c.save(); c.translate(...w); c.rotate((-J.N.a + 90) * RAD); c.scale(p.inv * .9, p.inv * .9); PROJ.invite(c, 0, SHOT); c.restore(); }
      arm(J.N, 0, { ...A, hand: hand(p), trim: '#fff' });
    });
  }
};

/* ================= BATHROOM SINGER: bathrobe, shower cap, brush for a mic ================= */
const SIN = {
  hip: 99, neck: [3, -72], sh: [22, -59], ua: 33, fa: 31, hw: 10, th: 47, sn: 45, ank: 9, sword: 1,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(SIN, p), { T, H } = J, skin = '#f3bd92', sk = '#c07a60', hi = '#ffe0c0', wh = '#fff', ws = '#b7bfe4';
    withRoot(SIN, p, () => {
      const A = { skin, shade: sk, skinHi: hi, k: .92, hs: 1, c: t.main, s: t.dark, hi: t.light, w: [16, 15.5, 15], end: 1.4, drop: 1.25, trim: '#fff' };
      arm(J.F, 1, { ...A, hand: p.two > .5 ? 'fist' : p.fo ? 'palm' : 'fist' });
      for (const [l, far] of [[J.f, 1], [J.n, 0]]) {
        limb(l.h, l.k, l.a, [[0, 14, 14], [1, 9.6, 9], [1.35, 8.6, 12.4], [2, 6, 6]], far ? away(skin) : skin, far ? away(sk) : sk, { off: 3.4, hi: far ? null : hi, hiOff: 1.8 }); for (const v of [1.4, 1.55]) { const m = [lerp(l.k[0], l.a[0], v - 1), lerp(l.k[1], l.a[1], v - 1)]; line([m, [m[0] + 3, m[1] + 4]], 1.4, sk); }
        shoe(l, far, { bare: 1, c: skin, s: sk }); const f = frame(l.a[0], l.a[1], l.r); cel(poly(f.all([[-13, 8], [28, 8], [28, 13], [-13, 13]])), far ? away('#ffd23c') : '#ffd23c', '#d98a1e', { off: 1.4, lw: 3.8 }); line(f.all([[7, 8], [12, -3], [20, 0], [22, 8]]), 7.6, INK); line(f.all([[7, 8], [12, -3], [20, 0], [22, 8]]), 4.4, '#ffd23c');
      }
      const P = skirtPts(T, J, { w: 27, fl: 7, len: 42, ph, flow: p.wv });
      cel(curve(P), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.6, inside() { line(P.slice(2).map(a => [a[0], a[1] - 4]), 8, '#fff'); line([T.p(16, -8), T.p(19, 20), T.p(18, 42)], 7, '#fff'); line([T.p(-9, 0), T.p(-12, 36)], 2, t.dark); } });
      neck(T, 72, sk, 9);
      cel(curve(torsoPts(T, 25, 27, 72, 15)), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.6, inside() { fill(T.all([[-3, -76], [14, -76], [18, -60], [12, -34, 1], [2, -56]]), skin); fill(T.all([[-3, -76], [6, -74], [8, -52], [2, -56]]), sk); for (const x of [8, 12]) line(T.all([[x, -58], [x + 2, -54]]), 1.3, '#7a4636'); } });
      line(T.all([[-9, -74], [0, -58], [18, -32], [23, -12]]), 13, INK); line(T.all([[-9, -74], [0, -58], [18, -32], [23, -12]]), 9, wh); line(T.all([[12, -75], [18, -60], [14, -38]]), 10, INK); line(T.all([[12, -75], [18, -60], [14, -38]]), 6.4, wh);
      line(T.all([[-25, -11], [6, -6], [35, -12]]), 11.4, INK); line(T.all([[-25, -11], [6, -6], [35, -12]]), 7.6, t.light); ribbon(T.p(13, -8), 34, 8, 9, p.wv * .5, ph, t.light, t.main, { hang: 6, amp: 9 }); ribbon(T.p(9, -8), 28, 8, 9, p.wv * .5, ph + 1, t.light, t.main, { hang: -10, amp: 9 });
      const h = H.sub(3, -20, 0);
      const q = face(h, 1.06, p, { skin, shade: sk, hi, eyes: { iris: ['#8a5a34', '#3e2010'], by: -5 }, brow: '#4a2c22', bw: 4.4, nose: [[10, 3], [15.6, 8], [10.6, 10]], my: 14.6, smile: 2.4 });
      dot(q([[-2.6, 9.4]])[0], 4.6, 3, 0, 'rgba(255,100,110,.5)');
      cel(curve(q([[3, 12.6, 1], [7, 10], [11, 11], [14, 9.8], [17, 12, 1], [12, 13.2], [8, 13]])), '#4a2c22', '#241210', { off: 1, lw: 3.2 });
      // shower cap with ducks' yellow spots, frilled edge
      cel(curve(q([[-17, -4], [-30, -16], [-30, -36], [-14, -51], [6, -52], [24, -42], [29, -24], [18, -9], [0, -9]])), '#fdfdff', ws, { off: 6, hi: '#fff', hiOff: 2.4, inside() { for (const [x, y, r] of [[-20, -22, 5], [-8, -34, 5.6], [8, -24, 5], [20, -33, 4.4], [-22, -40, 4], [-5, -17, 3.6], [6, -44, 4.6]]) dot(q([[x, y]])[0], r, r, 0, t.main); } });
      { const F = []; for (let i = 0; i <= 8; i++) { const k = i / 8; F.push([lerp(-18, 19, k), -7 - Math.sin(Math.PI * k) * 3.4 + (i % 2 ? 2.6 : -1.4)]); } line(q(F), 9.4, INK); line(q(F), 5.8, t.light); }
      const s = gripFrame(J.N.h, p.sw);
      if (p.pr > .5) {
        cel(curve(s.all([[-3.4, 20], [0, 23], [3.4, 20], [3.6, -34, 1], [-3.6, -34, 1]])), '#d99a5c', '#96602f', { off: 1.8, hi: '#ffd09a', hiOff: 1.4 });
        for (let i = 0; i < 6; i++) line(s.all([[6, -38 - i * 5], [17, -38 - i * 5]]), 4.4, INK, 1); for (let i = 0; i < 6; i++) line(s.all([[6, -38 - i * 5], [16, -38 - i * 5]]), 2.4, '#fff', 1);
        cel(curve(s.all([[-7, -34], [-9, -50], [-6, -68], [1, -71], [7, -66], [8, -50], [7, -34]])), '#d99a5c', '#96602f', { off: 2.6, hi: '#ffd09a', hiOff: 1.6 });
      }
      arm(J.N, 0, { ...A, hand: p.pr > .5 ? 'fist' : hand(p), ...(p.pr > .5 ? { deg: p.sw - 90 } : {}) });
    });
  }
};

/* ================= TAILOR DRIFT: pop star with a guitar and a measuring tape ================= */
const TAI = {
  hip: 132, neck: [1, -66], sh: [15, -55], ua: 33, fa: 31, hw: 7, th: 64, sn: 60, ank: 10,
  draw(p, team, ph) {
    const t = TEAMS[team], J = solve(TAI, p), { T, H } = J, skin = '#ffdcc2', sk = '#d4968c', hi = '#fff0e0', si = '#eef0ff', ss = '#9ea4d6', hair = '#ffb86b', hs = '#c96a3c', hh = '#ffe6a8';
    const gf = T.sub(4 + p.gx, -14 + p.gy, -24 + p.gr);           // guitar: +x runs up the neck
    reach(TAI, J.F, gf.p(62 + p.fr2, -3), -1); if (p.str > .5) reach(TAI, J.N, gf.p(4, -6 + p.sm), -1);
    withRoot(TAI, p, () => {
      const A = { skin, shade: sk, skinHi: hi, k: .74, hs: .84, c: t.main, s: t.dark, hi: t.light, w: [11.5, 10, 9], end: 1.5, trim: si };
      const h = H.sub(2, -20, 0), fl = .12 + p.wv * .7;
      for (const [x, y, l, w, f] of [[-13, -10, 96, 34, 0], [-9, -2, 84, 28, 1.2], [-15, -18, 74, 26, 2.2]]) ribbon(h.p(x, y), l, w, 6, fl, ph + f, hair, hs, { amp: 15, hang: -8, back: -82, hi: hh, hiOff: 2.2, leaf: 0 });
      arm(J.F, 1, { ...A, hand: 'fist' });
      for (const [l, far] of [[J.f, 1], [J.n, 0]]) {
        limb(l.h, l.k, l.a, [[0, 13, 13], [.6, 11, 11], [1, 7.8, 7.8], [2, 6, 6]], far ? away('#4a3a6e') : '#5a4886', far ? away('#2f2350') : '#2f2350', { off: 3.4 });
        shoe(l, far, { c: si, s: ss, sole: t.main, soleS: t.dark, hi: '#fff', z: .92 }); const b = limbPts(l.h, l.k, l.a, [[1, 9.6, 9.6], [1.4, 9, 11.6], [2, 7.6, 7.6]], 1.06, 2, 0, 1); cel(poly(b), far ? away(si) : si, far ? away(ss) : ss, { off: 3.6, hi: far ? null : '#fff', hiOff: 2 }); for (const v of [1.3, 1.55, 1.8]) { const m = b.mid(v); dot([m[0] + 1.6, m[1]], 1.8, 1.8, 0, far ? t.dark : t.main); }
      }
      const P = skirtPts(T, J, { w: 13, fl: 15, len: 32, ph, flow: p.wv });
      cel(curve(P), t.main, t.dark, { off: 6, hi: t.light, hiOff: 2.4, inside() { line(P.slice(2).map(a => [a[0], a[1] - 3]), 5, si); for (let i = 0; i < 16; i++) { const x = -20 + (i * 37 % 41), y = -4 + (i * 23 % 31); dot(T.p(x, y), 1.6, 1.6, 0, i % 3 ? t.light : '#fff'); } } });
      neck(T, 66, sk, 6);
      cel(curve(torsoPts(T, 13, 17, 66)), t.main, t.dark, { off: 6, hi: t.light, hiOff: 2.4, inside() { fill(T.all([[-4, -70], [10, -70], [13, -58], [6, -54], [-2, -58]]), skin); for (let i = 0; i < 14; i++) dot(T.p(-15 + (i * 29 % 31), -50 + (i * 17 % 44)), 1.6, 1.6, 0, i % 3 ? t.light : '#fff'); } });
      line(T.all([[-13, -9], [1, -6], [14, -9]]), 8, INK); line(T.all([[-13, -9], [1, -6], [14, -9]]), 4.8, si);
      // measuring tape scarf
      line(T.all([[-9, -64], [2, -57], [12, -64]]), 11, INK); line(T.all([[-9, -64], [2, -57], [12, -64]]), 7.4, '#ffe14d'); ribbon(T.p(-9, -62), 56, 9, 9, .1 + p.wv * .75, ph + .6, '#ffe14d', '#d79a1c', { amp: 18, hang: -14, back: -88 }); for (let i = 0; i < 6; i++) { const k = i / 5, a = T.p(lerp(-8, 11, k), -63 + Math.sin(Math.PI * k) * 6); line([[a[0], a[1] - 2], [a[0], a[1] + 1.4]], 1.4, INK, 1); }
      // head
      cel(curve(h.all([[-13, 10], [-18, -6], [-14, -23], [0, -29], [13, -25], [17, -12], [6, -4], [-6, 10]])), hair, hs, { off: 5 });
      const q = face(h, 1.0, p, { skull: SOFT, skin, shade: sk, hi, fs: -10, eyes: { iris: ['#8fd46a', '#2f7a4a'], w: 9.8, h: 9, by: -6.4 }, brow: '#b0603a', bw: 2.6, nose: [[11.6, 5], [13, 8], [11.4, 8.8]], my: 12.8, smile: 2.6, lip: '#c22c4e' });
      if (p.eye === 'open' || p.eye === 'mad') { line(q([[-2, -1.4], [-5, -3.4]]), 2.2); line(q([[15.4, -1.4], [17.4, -3]]), 1.8); } dot(q([[-2.4, 8]])[0], 3.6, 2.2, 0, 'rgba(255,120,130,.45)');
      cel(curve(q([[-13, 16, 1], [-18, 0], [-17, -16], [-7, -27], [6, -28], [15, -21], [17.4, -8, 1], [13, -14], [6, -16], [-1, -13], [-5, -7], [-7, 0], [-7.4, 10]])), hair, hs, { off: 4.4, hi: hh, hiOff: 2.6 }); line(q([[-10, -17], [-1, -22.6], [8, -21]]), 2.4, hh);
      // tilted hat like a giant button
      { const b = h.sub(-6, -25, -16); cel(curve(b.all([[-16, 1], [-14, -7], [0, -11], [14, -7], [16, 1], [0, 5]])), t.main, t.dark, { off: 3, hi: t.light, hiOff: 1.8 }); for (const [x, y] of [[-4, -5], [4, -5], [-4, -1], [4, -1]]) dot(b.p(x, y), 1.7, 1.3, 0, INK); }
      // guitar
      line([T.p(-13, -52), gf.p(-22, -4)], 6, INK, 1); line([T.p(-13, -52), gf.p(-22, -4)], 3, '#5a4886', 1);
      cel(poly(gf.all([[14, -3.6], [84, -3], [84, 3], [14, 3.6]])), '#7a4a34', '#4a2822', { off: 1.6 }); for (let i = 0; i < 6; i++) line(gf.all([[34 + i * 8, -3], [34 + i * 8, 3]]), 1.3, '#ffe7a3');
      cel(poly(gf.all([[82, -5], [100, -7], [102, 4], [82, 5]])), t.main, t.dark, { off: 2, lw: 4.2 }); for (const x of [87, 93, 98]) { dot(gf.p(x, -8), 2.4, 2.4, 0, INK); dot(gf.p(x, 7), 2.4, 2.4, 0, INK); }
      cel(curve(gf.all([[-29, -14], [-14, -20], [-2, -14], [9, -16], [21, -11], [23, 0], [21, 12], [9, 17], [-2, 15], [-14, 22], [-29, 16], [-35, 1]])), '#fff4dc', '#d6ab8a', { off: 5, hi: '#fff', hiOff: 2.2, inside() { line(gf.all([[-30, 17], [-14, 20], [-2, 13], [10, 15], [22, 8]]), 5, t.main); } });
      dot(gf.p(4, 0), 8, 8, 0, INK); dot(gf.p(4, 0), 6, 6, 0, '#6b3a34'); cel(poly(gf.all([[-22, -8], [-16, -8], [-16, 8], [-22, 8]])), '#7a4a34', '#4a2822', { off: 1.2, lw: 3 }); for (const y of [-2, 0, 2]) line(gf.all([[-18, y * 1.4], [84, y]]), 1, '#fff', 1);
      arm(J.N, 0, { ...A, hand: hand(p) });
    });
  }
};

/* ---------- things that fly. drawn at 0,0 travelling right, k = 0..1 or seconds, t = team colours ---------- */
const ink = (c, w) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); };
const PUR = '#d9b8ff', MINT = '#8ff5e4', GOLD = '#ffd23c';
const SHOT = { main: '#9b4fd8', dark: '#5f2a96', light: '#e2c6ff' };
const PROJ = {
  hypno(c, k, t) { c.beginPath(); c.arc(0, 0, 27, 0, 7); ink(c, 6); c.fillStyle = '#fff3b0'; c.fill(); c.save(); c.rotate(k * TAU * 2); spiral(c, 25, t.main, 7, 0); spiral(c, 25, '#7b3fb8', 3, 1.4); c.restore(); c.beginPath(); c.arc(-8, -11, 5, 0, 7); c.fillStyle = '#fff'; c.fill(); },
  scream(c, k, t) { c.lineCap = 'round'; for (const [i, r] of [[0, 18], [1, 32], [2, 46]]) { c.globalAlpha = 1 - i * .22; c.beginPath(); c.ellipse(-46 + r, 0, r * .42, r * 1.05 * (1 + Math.sin(k * 40 + i * 2) * .07), 0, -1.35, 1.35); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = i % 2 ? '#8ff5e4' : t.light; c.lineWidth = 6; c.stroke(); } c.globalAlpha = 1; },
  ball(c, k, t) { c.rotate(k * 14); c.beginPath(); c.arc(0, 0, 15, 0, 7); ink(c, 5); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = '#c9c8e2'; c.beginPath(); c.arc(3, 5, 16, 0, 7); c.arc(-3, -4, 15, 0, 7, true); c.fill(); c.fillStyle = INK; const pen = (x, y, r, a) => { c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(x + Math.cos(a + i * TAU / 5) * r, y + Math.sin(a + i * TAU / 5) * r); c.closePath(); c.fill(); }; pen(0, 0, 5.6, -1.57); for (let i = 0; i < 5; i++) { const a = -1.57 + i * TAU / 5; pen(Math.cos(a) * 14, Math.sin(a) * 14, 5, a + 3.14); c.beginPath(); c.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); c.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); } c.restore(); },
  invite(c, k, t) { c.rotate(k * 11); const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); }; c.beginPath(); c.rect(-19, -20, 38, 40); ink(c, 6); R(-19, -20, 38, 40, '#fff'); R(-19, -20, 38, 12, t.main); R(-19, -8, 38, 3, t.dark); for (let i = 0; i < 9; i++) R(-14 + (i % 3) * 10.4, -1 + Math.floor(i / 3) * 7, 7, 4.6, i === 4 ? '#ff3b57' : '#b6b2d4'); for (const x of [-10, 10]) { c.beginPath(); c.moveTo(x, -25); c.lineTo(x, -15); c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); } },
  wave(c, k, t) { c.lineCap = 'round'; for (const [i, r] of [[0, 20], [1, 34], [2, 48]]) { c.beginPath(); for (let j = -8; j <= 8; j++) { const a = j / 8 * 1.05, q = r + Math.sin(j * 1.6 + k * 50) * 3; c.lineTo(-44 + Math.cos(a) * q, Math.sin(a) * q * 1.2); } c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = i % 2 ? '#fff' : t.main; c.lineWidth = 6; c.stroke(); } c.save(); c.translate(12, -4 + Math.sin(k * 30) * 6); PROJ.note(c, k, SHOT); c.restore(); },
  note(c, k, t) { c.beginPath(); c.moveTo(6, 10); c.lineTo(6, -16); c.lineTo(17, -10); c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.ellipse(0, 11, 9, 7, -.3, 0, 7); ink(c, 5); c.fillStyle = '#ffe14d'; c.fill(); c.beginPath(); c.moveTo(6, 10); c.lineTo(6, -16); c.lineTo(17, -10); c.strokeStyle = '#ffe14d'; c.lineWidth = 4; c.stroke(); }
};

/* ---------- clips ---------- */
const bb = { ...POSE, a1: 44, a2: 40, b1: 4, b2: 26, sw: 172, to: 13, hd: -9, nx: -18, fx: 18 };
define('baba', { num: 20, group: 'Midnight', cost: 15, box: BOX.baba, name: 'Baba', type: 'Monk', role: 'Cheap melee troop, whacks with a holy staff', S: BAB, h: 236, wide: 46, stride: strideOf(34, .92), clips: {
  idle: { dur: 3.2, loop: 1, k: 2, ev: [], pose(t) { const b = sn(t / 1.6), w = clamp(Math.min(t - 1.5, 2.9 - t) * 4, 0, 1), k = w * w * (3 - 2 * w); return { ...bb, hy: 5 + b * 1.4, hd: -9 + b * 1.2 - k * 3, b1: lerp(4, 58, k), b2: lerp(26, 86, k) + b * 2, fo: k > .4 ? 1 : 0, wv: .15, eye: k > .6 ? 'happy' : blinkEye(t, .7) }; } },
  walk: walkClip(bb, { dur: .92, S: 34, step: 'step1', to: 16, hd: -11, bob: 4, mod: (p, u, s) => { const g = sn(u + .1); p.a1 = 48 + g * 14; p.a2 = 40 - g * 8; p.sw = 170 - g * 10; p.b1 = s * 22; p.b2 = 30; return p; } }),
  attack: { land: [0.42], dur: 1, k: 1, pose: keyed(bb, [[0, { eye: 'mad' }], [.26, { a1: 138, a2: 58, sw: 246, two: 1, to: -10, hx: -10, hd: 2, hy: 9, nx: -26, fx: 14, mo: .4 }, 'out'], [.33, { a1: 142, sw: 252, to: -12 }], [.42, { a1: 66, a2: 8, sw: 70, to: 24, hx: 20, hy: 18, fx: 46, nx: -28, nr: 22, ny: -6, mo: 1, wv: 1, sy: .97, sx: 1.03 }, 'snap'], [.56, { sw: 64, a1: 62, sx: 1, sy: 1 }], [.78, { a1: 40, a2: 50, sw: 150, two: 0, to: 6, hx: 6, mo: 0, fx: 26, nr: 0, ny: 0 }], [1, { ...bb }]]), ev: [[.3, 'md_swing'], [.41, 'md_whack']] },
  hit: hitClip(bb, { a1: 50, a2: 60, b1: 70, b2: 50, fo: 1, sw: 200 }, 'md_hurtOld'),
  // Sits down in the air, cross-legged, and floats off smiling.
  die: { dur: 2.3, k: 3, pose: keyed({ ...bb, eye: 'hurt' }, [[0, { fl: 1, to: -14, hd: -16, rx: -8, mo: .8, sw: 205 }], [.07, { fl: 0 }], [.34, { to: 8, hd: 8, mo: 0 }], [.62, { ry: 6, hy: 62, nx: 26, ny: -20, nr: 70, fx: -14, fy: -16, fr: 100, to: 0, hd: 0, a1: 30, a2: 70, b1: 40, b2: 66, no: 1, fo: 1, pr: 0, eye: 'happy', sy: .96 }, 'in'], [.8, { ry: -8, sy: 1 }, 'out'], [1.7, { ry: -150, wv: .4 }, 'in'], [2.2, { ry: -330, al: 0 }, 'lin'], [2.3, {}]]), ev: [[0, 'md_hurtOld'], [.66, 'md_bell'], [.7, 'md_halo'], [1.6, 'md_halo']] }
} });

const cb = { ...POSE, a1: 14, a2: 62, b1: 34, b2: 62, orb: 0, nx: -12, fx: 14, hy: 5, to: 0, no: 1, fo: 1 };
define('cultboss', { num: 21, shot: 'md_hypno', shotCol: '#9b4fd8', group: 'Midnight', cost: 55, box: BOX.cultboss, name: 'Cult Boss', type: 'Monk', role: 'Expensive ranged troop, throws hypnosis', S: CUL, h: 270, wide: 60, ranged: 1, stride: strideOf(30, 1.05), clips: {
  idle: { dur: 3.4, loop: 1, k: 2, ev: [], pose(t) { const b = sn(t / 3.4), c = sn(t / 1.7); return { ...cb, hy: 5 + c * 1.5, a1: 16 + b * 5, a2: 62 + c * 4, b1: 36 + b * 5, b2: 62 + c * 4, hd: b * 3, wv: .15 + b * .08 }; } },
  walk: walkClip(cb, { dur: 1.05, S: 30, step: 'step3', lift: 8, to: 2, bob: 2.4, arm: 9, hd: -2, mod: (p, u) => { p.a1 += 14; p.b1 += 26; p.a2 = 64; p.b2 = 58; p.wv = .8; p.eye = 'open'; return p; } }),
  attack: { land: [0.53], dur: 1.2, k: 1, pose: keyed(cb, [[0, {}], [.3, { a1: 96, a2: 34, b1: 112, b2: 24, to: -9, hx: -8, hd: -6, orb: .7, wv: .3 }, 'out'], [.44, { orb: 1.05, a1: 90, a2: 40, to: -12, hx: -10 }], [.53, { orb: 0, a1: 78, a2: 8, b1: 88, b2: 4, to: 16, hx: 18, fx: 38, nx: -22, nr: 18, ny: -4, hy: 12, mo: 1, wv: 1 }, 'snap'], [.74, { a1: 74, b1: 84, to: 13 }], [1.2, { ...cb }]]), ev: [[.05, 'md_charge'], [.52, 'md_hypno']] },
  hit: hitClip(cb, { a1: 60, a2: 50, b1: 90, b2: 40 }, 'md_hurtBoss'),
  // Pulled into his own spiral.
  die: { dur: 1.8, k: 3, pose: keyed({ ...cb, eye: 'ko' }, [[0, { fl: 1, to: -18, hd: -20, a1: 90, b1: 120, mo: 1, rx: -8 }], [.07, { fl: 0 }], [.4, { to: 6, hd: 10, a1: 112, a2: 20, b1: 140, b2: 10, sx: 1.05, sy: .96 }], [1.15, { ry: -90, rr: 540, sx: .5, sy: .5, wv: 1 }, 'in'], [1.42, { ry: -120, rr: 960, sx: .04, sy: .04 }, 'lin'], [1.43, { al: 0 }], [1.8, {}]]), ev: [[0, 'md_hurtBoss'], [.36, 'md_vortex'], [1.42, 'md_pop']] }
} });

const dl = { ...POSE, a1: 24, a2: 40, b1: 20, b2: 10, sw: 128, nx: -8, fx: 8, hy: 1, to: 0, key: 1 };
define('doll', { num: 22, group: 'Midnight', cost: 10, box: BOX.doll, name: 'Doll', type: 'Ghost', role: 'Cheap melee troop, stabs with a sewing needle', S: DOL, lw: .8, h: 124, wide: 32, stride: strideOf(15, .44), clips: {
  // Moves in clockwork ticks, with a slow eerie head tilt.
  idle: { dur: 3, loop: 1, k: 2, ev: [[1.6, 'md_creak']], pose(t) { const w = keyed(dl, [[0, {}], [1.55, {}], [1.75, { hd: 24, eye: 'open' }, 'back'], [2.4, {}], [2.55, { hd: -5 }, 'back'], [2.8, { hd: 0 }], [3, {}]])(t), q = Math.round(sn(t / 1.5) * 3) / 3; w.hy += q * .8; w.a1 += q * 5; w.b1 -= q * 6; w.eye = blinkEye(t, .8); w.mo = t > 1.75 && t < 2.4 ? .5 : 0; w.wv = .1; return w; } },
  walk: walkClip(dl, { dur: .44, S: 15, step: 'md_tick', lift: 9, to: 9, hy: 2, bob: 2, sway: 7, hd: -4, roll: .7, mod: (p, u, s) => { p.a1 = 60 - s * 8; p.a2 = 22; p.sw = 100 + s * 5; p.b1 = -26 + s * 20; p.b2 = 10; p.key = 2; return p; } }),
  attack: { land: [0.31], dur: .8, k: 2, pose: keyed(dl, [[0, { eye: 'mad' }], [.2, { a1: -20, a2: 70, sw: 84, to: -14, hx: -8, hy: 6, hd: 6, sx: 1.05, sy: .93, two: 0 }, 'out'], [.3, { a1: 84, a2: 4, sw: 88, to: 22, hx: 14, ry: -22, rx: 16, hy: 0, nx: -26, nr: 50, ny: 6, fx: 20, fy: -6, mo: 1, sx: 1.06, sy: .96, wv: 1 }, 'snap'], [.42, { rx: 20, ry: -14 }], [.54, { ry: 0, rx: 8, nx: -8, ny: 0, nr: 0, fx: 10, fy: 0, hy: 6, to: 6, a1: 50, sw: 104 }, 'in'], [.8, { ...dl }]]), ev: [[.18, 'md_giggle'], [.24, 'md_swish'], [.31, 'md_stab']] },
  hit: hitClip(dl, { a1: 90, a2: 20, b1: 100, sw: 160 }, 'md_hurtDoll'),
  // Runs down like a toy, topples stiff, and pops into purple smoke.
  die: { dur: 1.7, k: 2, pose: keyed({ ...dl, eye: 'ko' }, [[0, { fl: 1, to: -12, hd: -18, a1: 80, b1: 90, mo: 1, rx: -6 }], [.07, { fl: 0 }], [.3, { to: 0, hd: 22, a1: 40, b1: 30, mo: 0 }], [.46, { hd: -16, rr: -8 }], [.6, { hd: 18, rr: 6 }], [.92, { rr: -88, ry: 33, rx: -30, hd: 0, a1: 60, b1: 70, sw: 150 }, 'in'], [1.02, { rr: -78, ry: 24 }, 'out'], [1.12, { rr: -90, ry: 34 }, 'in'], [1.32, {}], [1.42, { sx: .6, sy: .6, al: 0 }], [1.7, {}]]), ev: [[0, 'md_hurtDoll'], [.32, 'md_windDown'], [.92, 'md_clack'], [1.3, 'md_smoke']] }
} });

const nb = { ...POSE, a1: 34, a2: 46, b1: 14, b2: 40, lan: 0, glw: 0, hy: -4, to: 2, nx: -4, fx: 6 };
define('nun', { num: 23, shot: 'md_scream', shotCol: '#8ff5e4', group: 'Midnight', cost: 50, box: BOX.nun, name: 'Nun', type: 'Ghost', role: 'Expensive ranged troop, screams', S: NUN, h: 272, wide: 50, ranged: 1, stride: 120, clips: {
  idle: { dur: 3.6, loop: 1, k: 3, ev: [], pose(t) { const b = sn(t / 3.6), c = sn(t / 1.8); return { ...nb, hy: -4 + c * 5, to: 2 + b * 2, hd: b * 5, a1: 34 + c * 3, b1: 14 + c * 5, wv: .15 + c * .06, lan: b * 5, glw: .1 + c * .1, eye: 'open' }; } },
  walk: { dur: 1.2, loop: 1, k: 1, ev: [[.1, 'md_whoo']], pose(t) { const u = t / 1.2; return { ...nb, hy: -6 + sn(u) * 5, to: 15 + sn(u + .2) * 2, hd: -8, a1: 52 + sn(u) * 4, a2: 34, b1: 30 - sn(u) * 5, b2: 40, wv: .8 + sn(u) * .1, lan: 16 + sn(u) * 8, glw: .2, eye: 'mad' }; } },
  attack: { land: [0.52], dur: 1.3, k: 3, pose: keyed(nb, [[0, { eye: 'mad' }], [.34, { to: -16, hd: -20, hx: -10, hy: 2, a1: 20, a2: 70, b1: 40, b2: 100, fo: 1, sy: .96, glw: .6 }, 'out'], [.44, { to: -18, sy: .95 }], [.52, { to: 18, hd: 4, hx: 14, hy: -10, a1: 46, a2: 14, b1: 88, b2: 26, mo: 1.15, sy: 1.05, wv: .9, glw: 1.4, lan: -30 }, 'snap'], [.6, { mo: 1.3 }], [.86, { mo: 1.1, to: 15 }], [1.04, { mo: 0, glw: .3 }], [1.3, { ...nb }]]), ev: [[.08, 'md_gasp'], [.5, 'md_scream']] },
  hit: hitClip(nb, { a1: 70, a2: 40, b1: 90, b2: 30, fo: 1, lan: 30, mo: 1 }, 'md_hurtGhost'),
  // Thins out upward like mist.
  die: { dur: 1.8, k: 3, pose: keyed({ ...nb, eye: 'ko' }, [[0, { fl: 1, to: -20, hd: -22, a1: 90, b1: 110, fo: 1, mo: 1.2, rx: -8 }], [.07, { fl: 0 }], [.4, { to: 4, hd: -14, a1: 60, b1: 120, ry: -10, mo: 1 }], [1.25, { ry: -90, sx: .62, sy: 1.34, al: .5, glw: 1 }, 'in'], [1.6, { ry: -190, sx: .2, sy: 1.8, al: 0 }, 'lin'], [1.8, {}]]), ev: [[0, 'md_hurtGhost'], [.4, 'md_fadeOut'], [.9, 'md_mist'], [1.3, 'md_mist']] }
} });

const rb = { ...POSE, a1: -10, a2: 34, b1: 14, b2: 44, ba: 1, bx: 44, by: 0, br: 0, nx: -18, fx: 18, hy: 5, to: 2 };
const suiii = keyed(rb, [[0, {}], [1.3, {}], [1.5, { hy: 26, to: 12, a1: -50, a2: 20, b1: -30, b2: 20, eye: 'mad' }, 'out'], [1.72, { hy: 0, ry: -74, to: 0, a1: -70, a2: -20, b1: 140, b2: 10, nx: -12, ny: 8, nr: 40, fx: 12, fy: 4, fr: 30, rr: 0, mo: .6, sx: .97, sy: 1.04 }, 'out'], [1.86, { ry: -84, sx: -.97 }, 'lin'], [2.0, { ry: -60, sx: 1 }, 'lin'], [2.14, { ry: 0, hy: 20, nx: -36, ny: 0, nr: 0, fx: 36, fy: 0, fr: 0, a1: -34, a2: 6, b1: 34, b2: -4, to: -4, hd: -10, mo: 1.2, no: 1, fo: 1, sy: .97 }, 'in'], [2.24, { hy: 12, sy: 1, a1: -40, b1: 40 }, 'out'], [3, { hd: -12 }], [3.4, { ...rb }], [3.8, {}]]);
define('rolando', { num: 25, shot: 'md_ball', shotCol: '#ffffff', group: 'Midnight', cost: 50, box: BOX.rolando, name: 'Rolando SUIII', type: 'Fighting', role: 'Expensive ranged troop, shoots footballs', S: ROL, h: 262, wide: 54, ranged: 1, stride: strideOf(46, .74), clips: {
  idle: { dur: 3.8, loop: 1, k: 3, ev: [[1.56, 'leap'], [2.13, 'md_suiii']], pose(t) { const p = suiii(t), b = sn(t / 1.27); if (t < 1.3 || t > 3.4) { p.hy += b * 1.6; p.a1 += b * 3; p.b1 -= b * 3; p.eye = blinkEye(t, .7); } else p.eye = t > 2.1 ? 'happy' : 'mad'; return p; } },
  // Dribbles the ball as he runs.
  walk: walkClip(rb, { dur: .74, S: 46, step: 'step2', lift: 22, to: 12, hy: 9, bob: 4.4, arm: 38, tw: 7, mod: (p, u, s) => { p.a2 = 62 - s * 12; p.b2 = 66 + s * 12; const k = (u * 2) % 1; p.bx = 60 + Math.sin(Math.PI * k) * 20; p.by = -Math.sin(Math.PI * k) * 7; p.br = u * 720; return p; } }),
  attack: { land: [0.41], dur: 1.05, k: 1, pose: keyed(rb, [[0, { eye: 'mad', bx: 48 }], [.24, { to: -12, hx: -12, hy: 9, nx: -58, ny: -44, nr: 84, fx: 14, a1: 60, a2: 30, b1: -46, b2: 24, tw: -6, no: 1, fo: 1 }, 'out'], [.32, { nx: -62, ny: -50, to: -14 }], [.405, { nx: 40, ny: -14, nr: -8, to: -6, hx: 8, hy: 4, a1: 0, b1: 30 }, 'in'], [.41, { ba: 0 }, 'lin'], [.5, { nx: 78, ny: -84, nr: -52, to: -18, hx: 12, hy: 0, a1: -58, b1: 78, b2: 20, ry: -7, fr: 24, fy: -3, mo: 1, tw: 8 }, 'out'], [.64, { nx: 74, ny: -76 }], [.84, { nx: 0, ny: 0, nr: 0, to: 4, ry: 0, fr: 0, fy: 0, mo: 0, a1: -10, b1: 14, bx: 46, by: -90 }], [.85, { ba: 1 }, 'lin'], [.98, { ...rb, by: 0, bx: 44 }, 'in'], [1.05, { ...rb }]]), ev: [[.28, 'md_swish'], [.41, 'md_kick']] },
  hit: hitClip({ ...rb }, { a1: 60, a2: 40, b1: 90, b2: 30, no: 1, fo: 1 }, 'md_hurtMan'),
  // Falls, rolls about holding his shin, then the whistle goes.
  die: { dur: 2.5, k: 3, pose: keyed({ ...rb, eye: 'hurt', ba: 0 }, [[0, { fl: 1, to: -16, hd: -20, a1: 80, b1: 120, no: 1, fo: 1, mo: 1, rx: -8 }], [.07, { fl: 0 }], [.32, { ry: -58, rx: -30, rr: -40, a1: 140, b1: 150, nx: 20, ny: -30, fx: 34, fy: -44 }, 'out'], [.56, { ry: 106, rx: -70, rr: -88, a1: 60, a2: 40, b1: 70, b2: 40, nx: 34, ny: -52, fx: 10, fy: -20, nr: -30, fr: -10, to: 16, hd: 16 }, 'in'], [.66, { ry: 90 }, 'out'], [.76, { ry: 106 }, 'in'], [1.05, { rr: -112, nx: 40 }], [1.32, { rr: -70 }], [1.58, { rr: -108 }], [1.8, { rr: -88 }], [2.0, {}], [2.1, { sx: .7, sy: .7, al: 0 }], [2.5, {}]]), ev: [[0, 'md_hurtMan'], [.56, 'thud'], [.8, 'md_ow'], [1.25, 'md_ow'], [1.84, 'md_whistle'], [2, 'poof']] }
} });

const eb = { ...POSE, a1: 8, a2: 34, b1: 58, b2: 12, sw: 14, to: 17, hd: 8, nx: -14, fx: 14, hy: 8, fo: 1 };
define('itemployee', { num: 26, group: 'Midnight', cost: 10, box: BOX.itemployee, name: 'IT Employee', type: 'Zombie', role: 'Cheap melee troop, swings a keyboard', S: EMP, h: 236, wide: 46, stride: strideOf(27, 1.2), clips: {
  // Nods off standing up, then jerks awake.
  idle: { dur: 3.6, loop: 1, k: 2, ev: [[1.5, 'md_groan']], pose: keyed(eb, [[0, {}], [.7, { hy: 9.5, hd: 12 }], [1.5, { hd: 30, to: 20, hy: 13, eye: 'shut' }], [2.5, { hd: 36, to: 22, hy: 14 }], [2.62, { hd: -8, to: 6, hy: 4, eye: 'open', a1: 20, b1: 34, mo: .6 }, 'snap'], [3, { hd: 4, mo: 0 }], [3.6, { ...eb }]]) },
  // Drags one foot, arms out.
  walk: walkClip(eb, { dur: 1.2, S: 27, step: 'md_drag', lift: 7, to: 16, hy: 10, bob: 3.6, sway: 4.5, hd: 4, mod: (p, u, s) => { p.a1 = 62 + s * 7; p.a2 = 16; p.sw = 104 + s * 8; p.b1 = 82 - s * 9; p.b2 = 8; p.fo = 1; p.hd = 6 + sn(u) * 8; p.eye = 'open'; p.mo = .4; p.wv = .4; p.fr *= .4; return p; } }),
  attack: { land: [0.46], dur: 1, k: 1, pose: keyed(eb, [[0, { eye: 'mad' }], [.3, { a1: 150, a2: 40, sw: 226, two: 1, to: -12, hd: -8, hx: -10, hy: 6, nx: -24, fx: 14, mo: .8 }, 'out'], [.37, { a1: 154, sw: 232, to: -14 }], [.46, { a1: 58, a2: 6, sw: 62, to: 34, hd: -8, hx: 16, hy: 20, fx: 42, nx: -28, nr: 24, ny: -6, mo: 1, wv: 1 }, 'snap'], [.6, { sw: 56, a1: 54 }], [.8, { a1: 30, a2: 20, sw: 40, two: 0, mo: 0, to: 20, hx: 6 }], [1, { ...eb }]]), ev: [[.12, 'md_groan'], [.33, 'md_swing'], [.45, 'md_clatter']] },
  hit: hitClip(eb, { a1: 50, a2: 40, b1: 80, b2: 20, sw: 60 }, 'md_hurtZom'),
  // Falls flat on his face and sleeps at last.
  die: { dur: 2.4, k: 2, pose: keyed({ ...eb, eye: 'ko' }, [[0, { fl: 1, to: -8, hd: -14, a1: 60, b1: 90, mo: 1, rx: -8 }], [.07, { fl: 0 }], [.36, { to: 6, hd: 20, a1: 10, b1: 20, mo: 0, eye: 'shut', sw: 10 }], [.46, { rr: 4, pr: 0 }], [.8, { rr: 88, ry: 92, rx: 40, to: 0, hd: -4, a1: 150, a2: 10, b1: 160, b2: 14, nx: -6, fx: 8 }, 'in'], [.9, { ry: 85, rr: 84 }, 'out'], [1, { ry: 93, rr: 90 }, 'in'], [1.9, {}], [2.0, { al: 0, sx: .7, sy: .7 }], [2.4, {}]]), ev: [[0, 'md_hurtZom'], [.8, 'md_thudF'], [1.1, 'md_snore'], [1.9, 'md_poofF']] }
} });

const mb = { ...POSE, a1: -4, a2: 36, b1: 26, b2: 78, mug: 1, mt: 0, inv: 0, nx: -18, fx: 18, hy: 5, to: 0, hd: 3 };
define('itmanager', { num: 27, shot: 'md_invite', shotCol: '#ffffff', group: 'Midnight', cost: 45, box: BOX.itmanager, name: 'IT Manager', type: 'Zombie', role: 'Expensive ranged troop, throws meeting invites', S: MAN, h: 258, wide: 60, ranged: 1, stride: strideOf(29, 1.25), clips: {
  // Sips his coffee.
  idle: { dur: 3.6, loop: 1, k: 2, ev: [[1.9, 'md_sip']], pose(t) { const p = keyed(mb, [[0, {}], [1.3, {}], [1.75, { b1: 52, b2: 104, hd: -10, eye: 'shut', mt: 18 }], [2.5, { mt: 26, hd: -13 }], [3, { ...mb }], [3.6, {}]])(t), b = sn(t / 1.8); p.hy += b * 1.6; p.a1 += b * 3; return p; } },
  walk: walkClip(mb, { dur: 1.25, S: 29, step: 'md_step4', lift: 8, to: 5, hy: 8, bob: 4.4, sway: 5.5, hd: 2, arm: 22, mod: (p, u, s) => { p.b1 = 40 + s * 5; p.b2 = 66 - s * 5; p.mt = sn(u) * 8; p.eye = 'open'; p.mo = .4; p.fr *= .6; return p; } }),
  attack: { land: [0.57], dur: 1.2, k: 1, pose: keyed(mb, [[0, { eye: 'mad' }], [.22, { a1: 20, a2: 110, inv: .8, hd: 6, no: 1 }, 'out'], [.42, { a1: -64, a2: 74, inv: 1.1, to: -14, hx: -12, tw: -9, nx: -22, fx: 22, hd: 6, b1: 40 }, 'out'], [.48, { to: -16 }], [.565, { a1: 78, a2: 26, inv: 1.1, to: 6, hx: 6 }, 'in'], [.57, { inv: 0 }, 'lin'], [.64, { a1: 82, a2: 4, to: 17, hx: 18, fx: 40, nx: -22, nr: 24, ny: -6, hy: 13, tw: 9, mo: 1.1, wv: 1 }, 'out'], [.84, { a1: 88 }], [1.2, { ...mb }]]), ev: [[.1, 'md_ping'], [.5, 'md_swish'], [.57, 'md_invite']] },
  hit: hitClip(mb, { a1: 50, a2: 40, b1: 70, b2: 60, mt: -30, no: 1 }, 'md_hurtBig'),
  // Knocked clean off the field, papers everywhere.
  die: { dur: 1.7, k: 2, pose: keyed({ ...mb, eye: 'ko', mug: 0 }, [[0, { fl: 1, to: -20, hd: -22, a1: 70, b1: 110, b2: 30, no: 1, mo: 1.2, sx: .9, sy: 1.07 }], [.08, { fl: 0, rx: -10 }], [.22, { hy: 14, sx: 1.08, sy: .92 }], [1.15, { rx: -360, ry: -440, rr: -640, sx: .4, sy: .4, hy: 0, a1: 120, b1: 150, nx: -30, ny: -10, fx: 30, fy: -10 }, 'lin'], [1.2, { al: 0, sx: .1, sy: .1 }], [1.7, {}]]), ev: [[0, 'md_hurtBig'], [.2, 'md_launchM'], [1.15, 'md_twinkleM']] }
} });

const sg = { ...POSE, a1: 22, a2: 80, b1: 10, b2: 30, sw: 142, nx: -17, fx: 17, hy: 5, to: 2 };
define('singer', { num: 28, group: 'Midnight', cost: 10, box: BOX.singer, name: 'Bathroom Singer', type: 'Music', role: 'Cheap melee troop, hits with a bath brush', S: SIN, h: 244, wide: 48, stride: strideOf(34, .82), clips: {
  // Sings into the brush, off key.
  idle: { dur: 3.2, loop: 1, k: 3, ev: [[.35, 'md_la1'], [.85, 'md_la2'], [1.5, 'md_la3']], pose(t) { const on = t > .3 && t < 2.5, b = sn(t / .8), k = clamp(Math.min(t - .2, 2.7 - t) * 5, 0, 1); return { ...sg, hy: 5 + Math.abs(b) * 2.4, to: 2 - k * 7 * (t > 1.4 ? 1.4 : .6), hd: -k * 12 + b * 4, rr: b * 2, a1: 22 + k * 10, a2: 80 + k * 14, sw: 142 + k * 8, b1: lerp(10, t > 1.4 ? 104 : 60, k) + b * 5, b2: lerp(30, 24, k), fo: k > .5 ? 1 : 0, mo: on ? .65 + Math.abs(sn(t * 2.2)) * .5 : 0, eye: k > .5 ? 'shut' : 'open', wv: .15 }; } },
  walk: walkClip(sg, { dur: .82, S: 34, step: 'md_squeak', lift: 13, to: 6, sway: 4, bob: 4, mod: (p, u, s) => { p.a1 = 30 - s * 12; p.a2 = 66; p.sw = 132 - s * 14; p.b1 = s * 30; p.b2 = 50; p.hd = sn(u * 2) * 5; p.mo = .6 + sn(u * 2) * .3; p.eye = 'open'; return p; } }),
  attack: { land: [0.42], dur: .95, k: 1, pose: keyed(sg, [[0, { eye: 'shut', mo: .9 }], [.16, { hd: -16, to: -8, mo: 1.2, b1: 80, fo: 1 }, 'out'], [.32, { a1: 140, a2: 56, sw: 250, to: -14, hx: -10, eye: 'mad', nx: -24, fx: 14, hd: -4 }, 'out'], [.42, { a1: 68, a2: 6, sw: 74, to: 24, hx: 20, hy: 16, fx: 44, nx: -28, nr: 24, ny: -6, b1: -30, wv: 1, hd: 4 }, 'snap'], [.56, { sw: 66, a1: 64 }], [.72, { mo: 0, a1: 44, a2: 50, sw: 120, to: 8, hx: 8, fo: 0 }], [.95, { ...sg }]]), ev: [[.04, 'md_laHigh'], [.32, 'md_swing'], [.41, 'md_scrub']] },
  hit: hitClip(sg, { a1: 60, a2: 70, b1: 90, b2: 30, fo: 1, sw: 180 }, 'md_hurtSing'),
  // Slips on the soap and slides away.
  die: { dur: 2, k: 3, pose: keyed({ ...sg, eye: 'ko' }, [[0, { fl: 1, to: -14, hd: -16, a1: 80, b1: 110, fo: 1, mo: 1, rx: -6 }], [.07, { fl: 0 }], [.24, { to: 10, nx: 10, fx: 30 }], [.5, { ry: -60, rx: -20, rr: -70, a1: 130, a2: 20, b1: 150, b2: 10, nx: 40, ny: -20, fx: 58, fy: -34, nr: -30, fr: -40, pr: 1, sw: 200 }, 'out'], [.74, { ry: 76, rx: -40, rr: -92, nx: 14, ny: -10, fx: 26, fy: -26, to: 0, hd: 8 }, 'in'], [.82, { ry: 67 }, 'out'], [.9, { ry: 76 }, 'in'], [1.7, { rx: -270, rr: -96 }, 'out'], [1.86, { al: 0, rx: -290 }, 'lin'], [2, {}]]), ev: [[0, 'md_hurtSing'], [.24, 'md_slip'], [.74, 'md_thudS'], [.8, 'md_bubbles'], [1.2, 'md_bubbles'], [1.7, 'md_bubblePop']] }
} });

const tb = { ...POSE, a1: 10, a2: 60, str: 1, sm: 0, gx: 0, gy: 0, gr: 0, fr2: 0, nx: -15, fx: 17, hy: 6, to: 0 };
define('tailor', { num: 29, shot: 'md_wave', shotCol: '#9b4fd8', group: 'Midnight', cost: 50, box: BOX.tailor, name: 'Tailor Drift', type: 'Music', role: 'Expensive ranged troop, sends guitar sound waves', S: TAI, h: 256, wide: 50, ranged: 1, stride: strideOf(40, .84), clips: {
  idle: { dur: 3.2, loop: 1, k: 3, ev: [[.4, 'md_strumS'], [1.2, 'md_strumS2'], [2, 'md_strumS3']], pose(t) { const b = sn(t / .8), s = sn(t / .4); return { ...tb, hy: 7 + b * 2.2, rr: b * 1.6, hd: b * 7, to: b * 2, sm: t < 2.5 ? s * 9 : 0, fr2: Math.round(sn(t / 1.6) * 2) * 5, gr: b * 2, wv: .18, mo: t > .4 && t < 2.2 ? .4 + Math.abs(b) * .3 : 0, eye: t > 1.2 && t < 2.1 ? 'happy' : blinkEye(t, 2.7) }; } },
  walk: walkClip(tb, { dur: .84, S: 40, step: 'md_heel', lift: 14, to: 5, sway: 2.4, tw: 4, mod: (p, u, s) => { p.gr = s * 4; p.gy = cs(u * 2) * 1.5; p.sm = 6; p.eye = 'open'; return p; } }),
  // Windmill strum.
  attack: { land: [0.5], dur: 1.2, k: 1, pose: keyed(tb, [[0, { eye: 'mad' }], [.1, { str: 0, a1: 20, a2: 60 }], [.34, { a1: 172, a2: 14, to: -10, hx: -8, hd: -10, gr: -10, no: 0, nx: -22, fx: 16, mo: .6, hy: 3 }, 'out'], [.42, { a1: 180, to: -12 }], [.5, { a1: 40, a2: 34, to: 14, hx: 12, hy: 18, gr: 6, fx: 42, nx: -26, nr: 26, ny: -7, hd: 12, mo: 1, wv: 1, eye: 'shut' }, 'snap'], [.6, { a1: 6, a2: 20 }], [.84, { a1: -14, mo: .5, hd: -6, to: 6 }], [.96, { a1: 10, a2: 60, mo: 0 }], [1, { str: 1, gr: 0 }, 'lin'], [1.2, { ...tb }]]), ev: [[.36, 'md_swish'], [.49, 'md_powerChord']] },
  hit: hitClip(tb, { gr: -14, gy: -6 }, 'md_hurtGirl'),
  // One last knee slide out of the spotlight, gone in glitter.
  die: { dur: 1.9, k: 3, pose: keyed({ ...tb, eye: 'hurt' }, [[0, { fl: 1, to: -14, hd: -18, gr: -16, mo: .9, rx: -8, wv: 1 }], [.07, { fl: 0 }], [.36, { hy: 60, nx: -62, ny: -17, nr: 74, fx: -44, fy: -17, fr: 74, to: -8, hd: -10, rx: -20, mo: 0, eye: 'shut', gr: -20 }, 'in'], [1.0, { rx: -130, to: -22, hd: -20, gr: -34 }, 'out'], [1.3, { rx: -150 }], [1.6, { al: 0, sx: .8, sy: 1.15 }, 'lin'], [1.9, {}]]), ev: [[0, 'md_hurtGirl'], [.34, 'md_slide'], [.5, 'md_lastChord'], [1.2, 'md_glitter']] }
} });

/* ---------- effects ---------- */
const rnd = (a, b) => a + Math.random() * (b - a);

const turn = (c, f) => { const a = Math.atan2(f.vy, f.vx); if (f.vx < 0) { c.scale(-1, 1); c.rotate(Math.PI - a); } else c.rotate(a); };
FX.md_hypno = (c, k, f) => PROJ.hypno(c, f.t, SHOT);
FX.md_scream = (c, k, f) => { turn(c, f); c.scale(.7 + k * .5, .7 + k * .5); PROJ.scream(c, f.t, SHOT); };
FX.md_ball = (c, k, f) => { if (f.vx < 0) c.scale(-1, 1); PROJ.ball(c, f.t, SHOT); };
FX.md_invite = (c, k, f) => { if (f.vx < 0) c.scale(-1, 1); PROJ.invite(c, f.t, SHOT); };
FX.md_wave = (c, k, f) => { turn(c, f); c.scale(.75 + k * .45, .75 + k * .45); PROJ.wave(c, f.t, SHOT); };
FX.md_note = (c, k, f) => { c.rotate(Math.sin(f.t * 7 + f.r) * .35); c.globalAlpha = Math.min(1, (1 - k) * 3); PROJ.note(c); };
FX.md_bubble = (c, k, f) => { const r = 13 * Math.min(1, k * 6 + .3); c.globalAlpha = k > .9 ? (1 - k) * 10 : 1; c.beginPath(); c.arc(Math.sin(f.t * 5 + f.r) * 5, 0, r, 0, 7); c.fillStyle = 'rgba(225,248,255,.6)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.beginPath(); c.arc(Math.sin(f.t * 5 + f.r) * 5 - r * .3, -r * .35, r * .26, 0, 7); c.fillStyle = '#fff'; c.fill(); };
FX.md_key = (c, k, f) => { c.rotate(f.r); c.beginPath(); c.rect(-6, -6, 12, 12); INKED(c, f.col || '#f3f1fb', 4); };
FX.md_paper = (c, k, f) => { c.rotate(f.r); c.scale(1, .35 + .65 * Math.abs(Math.sin(f.t * 8 + f.r))); c.globalAlpha = Math.min(1, (1 - k) * 3); c.beginPath(); c.rect(-10, -13, 20, 26); INKED(c, '#fff', 4); c.fillStyle = '#a7a1c6'; for (const y of [-7, -1, 5]) c.fillRect(-6, y, 12, 2.4); };
FX.md_zzz = (c, k, f) => { c.rotate(-.15); c.globalAlpha = Math.min(1, (1 - k) * 3); c.beginPath(); c.moveTo(-9, -10); c.lineTo(9, -10); c.lineTo(-9, 10); c.lineTo(9, 10); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 5.4; c.stroke(); };
FX.md_spark = (c, k, f) => { const s = (1 - k) * 1; c.rotate(f.r); c.beginPath(); for (let i = 0; i < 8; i++) { const r = (i % 2 ? 3.4 : 14) * s; c.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } c.closePath(); INKED(c, f.col || '#fff3a8', 3.4); };
FX.md_halo = (c, k, f) => { const r = lerp(24, 74, 1 - (1 - k) ** 3); c.scale(1, .3); c.globalAlpha = 1 - k; c.beginPath(); c.arc(0, 0, r, 0, 7); c.strokeStyle = f.col || GOLD; c.lineWidth = 16; c.stroke(); };
FX.md_vortex = (c, k, f) => { const s = Math.sin(Math.PI * Math.min(1, k * 1.04)); c.globalAlpha = .8 * s; c.scale(s, s); c.beginPath(); c.arc(0, 0, 105, 0, 7); c.fillStyle = '#fff3b0'; c.fill(); c.globalAlpha = s; spiral(c, 104, '#7b3fb8', 17, f.t * 9); };
FX.md_card = (c, k, f) => { const s = k < .15 ? k / .15 : 1; c.rotate(.15); c.scale(s, s); c.globalAlpha = Math.min(1, (1 - k) * 4); c.beginPath(); c.roundRect(-15, -22, 30, 44, 4); INKED(c, '#ffd23c', 5); };
FX.md_word = (c, k, f) => { const s = k < .12 ? E.back(k / .12) : 1; c.scale(s, s); c.rotate(-.06); c.globalAlpha = Math.min(1, (1 - k) * 4); c.font = '400 46px "Dela Gothic One", Impact, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 13; c.strokeText(f.txt, 0, 0); c.fillStyle = f.col || GOLD; c.fillText(f.txt, 0, 0); };
const at = (a, k, x, y, size, life, o) => add(k, ...a.P(x, y), a.s * size, life, o);
const spray = (a, k, x, y, size, n, sp, o) => burst(k, ...a.P(x, y), a.s * size, a.n(n), sp, o);
const smack = (x, y, col, n, stopT) => a => { a.hit(x, y, col); jolt(n, stopT); };
const rise = { ...UP, g: -160 };
for (const k of ['Old', 'Boss', 'Man', 'Big', 'Sing', 'Girl', 'Zom']) on('md_hurt' + k, a => EV.hurt(a));
on('md_hurtDoll', a => { EV.hurt(a); spray(a, 'md_spark', 0, -70, 1, 4, 240, { col: PUR }); });
on('md_hurtGhost', a => { EV.hurt(a); spray(a, 'puff', 0, -140, 1, 5, 200, { g: 0, col: PUR, life: .4 }); });
// Baba
on('md_whack', a => { a.hit(150, -112, GOLD); spray(a, 'md_spark', 150, -112, 1, 6, 300, { g: 300, life: .45 }); jolt(6, .06); });
on('md_halo', a => { at(a, 'md_halo', 0, -205, 1.1, .7); spray(a, 'md_spark', 0, -110, 1.1, 9, 170, { g: -90, life: .9 }); });
// Cult Boss
on('md_charge', a => { for (let i = 0; i < a.n(8); i++) { const g = rnd(0, TAU), r = rnd(60, 95) * a.s, q = a.P(62, -205), l = .38; add('md_spark', q[0] + Math.cos(g) * r, q[1] + Math.sin(g) * r, a.s, l, { vx: -Math.cos(g) * r / l, vy: -Math.sin(g) * r / l, col: PUR }); } });
on('md_hypno', a => a.shoot([118, -182], { kind: 'md_hypno', hit: 'md_hypnoHit', speed: 430, arc: 90, size: 1 }));
impact('md_hypnoHit', (f, a) => { add('md_vortex', f.x, f.y, a.s * .62, .42); add('star', f.x, f.y, a.s * .8, .22, { col: PUR }); jolt(5, .05); });
on('md_vortex', a => at(a, 'md_vortex', 0, -190, 1.25, 1.15));
on('md_pop', a => { at(a, 'star', 0, -250, .9, .22, { col: GOLD }); spray(a, 'md_spark', 0, -250, 1.1, 10, 280, { g: 200, life: .7, col: PUR }); });
// Doll
on('md_stab', a => { a.hit(128, -62, PUR, .7); jolt(4, .04); });
on('md_clack', a => { spray(a, 'puff', -60, -4, .7, 5, 170, { ...UP, g: 0, life: .35 }); jolt(3, 0); });
on('md_smoke', a => { spray(a, 'puff', -70, -20, 1.5, 11, 170, { g: -160, life: .7, col: PUR }); spray(a, 'md_spark', -70, -20, 1, 5, 220, { g: -60, life: .7, col: MINT }); });
// Nun
on('md_scream', a => { a.shoot([92, -208], { kind: 'md_scream', hit: 'md_screamHit', speed: 560, arc: 0, size: 1 }); jolt(3, .02); });
impact('md_screamHit', (f, a) => { add('star', f.x, f.y, a.s, .24, { col: MINT }); burst('puff', f.x, f.y, a.s * .8, a.n(6), 190, { g: 0, col: PUR, life: .4 }); jolt(6, .06); });
on('md_mist', a => spray(a, 'puff', 0, -130, 1.4, 8, 150, { g: -220, life: .8, col: PUR }));
// Rolando
on('md_kick', a => { at(a, 'star', 72, -22, .7, .2); spray(a, 'puff', 40, -4, .8, 4, 170, { ...UP, g: 0, life: .35 }); a.shoot([78, -26], { kind: 'md_ball', hit: 'md_goal', speed: 900, arc: 300, size: 1 }); });
impact('md_goal', (f, a) => { add('star', f.x, f.y, a.s * 1.05, .24); jolt(8, .08); });
on('md_suiii', a => { spray(a, 'puff', 0, -4, 1, 8, 260, { ...UP, g: 0, life: .45 }); at(a, 'ring', 0, 0, 1, .4); if (!a.crowd) at(a, 'md_word', 6, -312, .9, 1.1, { txt: 'SUIII!' }); jolt(5, .03); });
on('md_ow', a => spray(a, 'md_spark', -20, -70, 1.1, 4, 170, { ...rise, life: .5 }));
on('md_whistle', a => at(a, 'md_card', -90, -130, 1.3, .6, { vy: -30 * a.s }));
// IT Employee
on('md_clatter', a => { a.hit(160, -92); for (let i = 0; i < a.n(9); i++) spray(a, 'md_key', 150, -100, .9, 1, 420, { a0: -2.7, a1: -.4, life: .7, col: i % 4 ? '#f3f1fb' : i % 3 ? '#7a6fa8' : GOLD }); jolt(5, .05); });
on('md_groan', () => {});
on('md_thudF', a => { spray(a, 'puff', 140, -4, 1.1, 8, 250, { ...UP, g: 0 }); at(a, 'ring', 130, 0, 1, .35); jolt(6, 0); });
on('md_snore', a => { for (let i = 0; i < 3; i++) at(a, 'md_zzz', 165 + i * 24, -52 - i * 34, .7 + i * .22, .55 + i * .16, { vy: -40 * a.s, vx: 12 * a.s * a.d }); });
on('md_poofF', a => spray(a, 'puff', 130, -26, 1.8, 12, 200, { g: -120, life: .6, col: '#e6f6d0' }));
// IT Manager
on('md_invite', a => { a.shoot([128, -176], { kind: 'md_invite', hit: 'md_meeting', speed: 600, arc: 420, size: .95 }); });
impact('md_meeting', (f, a) => { add('star', f.x, f.y, a.s * .9, .24, { col: '#ffffff' }); burst('md_paper', f.x, f.y, a.s * .8, a.n(6), 300, { g: 420, life: .7 }); if (!a.crowd) add('md_word', f.x, f.y - 74 * a.s, a.s * .5, .8, { txt: 'MEETING!', col: '#fff', vy: -40 * a.s }); jolt(5, .05); });
on('md_step4', a => { EV.step2(a); jolt(1.5, 0); });
on('md_launchM', a => { at(a, 'star', 10, -110, 1.6, .26); spray(a, 'md_paper', 0, -120, 1.1, 11, 420, { g: 320, life: 1.1 }); spray(a, 'puff', 0, -6, 1.2, 8, 240, { ...UP, g: 0 }); jolt(10, .1); });
on('md_twinkleM', a => at(a, 'twinkle', -360, -520, 1.3, .5));
// Bathroom Singer
for (const [k, y] of [['1', -250], ['2', -262], ['3', -274]]) on('md_la' + k, a => at(a, 'md_note', 62, y, .85, 1, { vx: 50 * a.s * a.d, vy: -46 * a.s, r: rnd(0, 6) }));
on('md_laHigh', a => { for (let i = 0; i < a.n(3); i++) at(a, 'md_note', 60 + i * 22, -240 - i * 12, .8, .6, { vx: (90 + i * 40) * a.s * a.d, vy: -60 * a.s, r: i * 2 }); });
on('md_scrub', a => { a.hit(142, -96, '#c8f3ff'); spray(a, 'md_bubble', 142, -96, .9, 7, 230, { g: -120, life: .8 }); jolt(5, .05); });
on('md_slip', a => spray(a, 'md_bubble', 10, -6, .9, 5, 200, { ...rise, life: .6 }));
on('md_thudS', a => { spray(a, 'puff', -120, -4, 1.1, 7, 250, { ...UP, g: 0 }); at(a, 'ring', -120, 0, 1, .35, { col: '#c8f3ff' }); jolt(6, 0); });
on('md_bubbles', a => spray(a, 'md_bubble', -170, -20, 1, 7, 190, { ...rise, life: 1 }));
on('md_bubblePop', a => { spray(a, 'md_bubble', -340, -30, 1.2, 10, 220, { g: -160, life: .8 }); });
// Tailor Drift
for (const [k, y] of [['S', -190], ['S2', -200], ['S3', -210]]) on('md_strum' + k, a => at(a, 'md_note', 82, y, .7, .9, { vx: 44 * a.s * a.d, vy: -50 * a.s, r: rnd(0, 6) }));
on('md_powerChord', a => { at(a, 'star', 40, -128, .8, .2, { col: '#fff' }); a.shoot([96, -128], { kind: 'md_wave', hit: 'md_waveHit', speed: 520, arc: 0, size: 1.05 }); jolt(4, .03); });
impact('md_waveHit', (f, a) => { add('ring', f.x, f.y + 70 * a.s, a.s * 1.3, .4, { col: PUR }); add('star', f.x, f.y, a.s, .24, { col: PUR }); burst('md_note', f.x, f.y, a.s * .7, a.n(5), 280, { g: 200, life: .6 }); jolt(7, .07); });
on('md_slide', a => { for (let i = 0; i < a.n(6); i++) at(a, 'puff', -20 - i * 20, -4, .7, .3 + i * .07, { vx: 60 * a.s * a.d }); });
on('md_glitter', a => { for (let i = 0; i < a.n(30); i++) at(a, 'md_spark', -150 + rnd(-50, 50), rnd(-210, -10), rnd(.7, 1.4), rnd(.5, 1.1), { vy: rnd(-120, -20) * a.s, vx: rnd(-60, 60) * a.s, r: rnd(0, 3), col: [GOLD, '#fff', PUR][i % 3] }); });

/* ---------- sounds: voices are made in code, hits reuse the shared CC0 recordings ---------- */
const VOW = { a: [800, 1250, 2700], o: [460, 850, 2500], e: [520, 1850, 2600], i: [310, 2250, 3000], u: [330, 800, 2300] };
// A cartoon voice: buzzing note through three mouth-shaped filters. f0 to f1 is the pitch, v2 the vowel it slides to.
function vox(f0, f1, dur, v, vow = 'a', wait = 0, o = {}) {
  const t = ac.currentTime + wait, s = ac.createOscillator(), g = env(v * 1.5, t, o.at || .03, dur); s.type = o.type || 'sawtooth'; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + dur);
  if (o.vib) { const l = ac.createOscillator(), q = ac.createGain(); l.frequency.value = o.rate || 6; q.gain.value = f0 * o.vib; l.connect(q); q.connect(s.frequency); l.start(t); l.stop(t + dur + .02); }
  VOW[vow].forEach((c, i) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.Q.value = 7; b.frequency.setValueAtTime(c, t); if (o.to) b.frequency.linearRampToValueAtTime(VOW[o.to][i], t + dur * .7); k.gain.value = [1.2, .8, .35][i]; s.connect(b); b.connect(k); k.connect(g); });
  s.start(t); s.stop(t + dur + .02);
}
const pluck = (f, v, wait = 0, dur = .7) => { tone('triangle', f, f * .995, dur, v, wait); tone('sawtooth', f, f * .99, dur * .35, v * .22, wait); };
const ring = (f, v, dur = 1.4, wait = 0) => [1, 2.76, 5.4].forEach((m, i) => tone('sine', f * m, f * m, dur / (1 + i * .7), v / (1 + i * 1.4), wait));
const SX = {
  swing: v => smp('swish2', v * .6, .72), swish: v => smp('swish1', v * .5, 1.15),
  hurtOld: v => { smp('hit2', v * .8); vox(230, 150, .2, v * .3, 'o', .02); }, whack: v => { smp('hit1', v, .8); smp('hit3', v * .5, 1.4); tone('triangle', 620, 180, .1, v * .3); }, bell: v => ring(528, v * .22, 2), halo: v => [784, 1175].forEach((f, i) => tone('sine', f, f, .8, v * .07, i * .09, .05)),
  charge: v => { tone('sine', 180, 620, .46, v * .16, 0, .3); tone('sine', 184, 640, .46, v * .12, 0, .3); }, hypno: v => { vox(120, 95, .5, v * .4, 'o', 0, { to: 'u', vib: .05 }); tone('sine', 900, 220, .5, v * .16); }, hypnoHit: v => { smp('hit1', v * .7, .7); [660, 520, 660, 520].forEach((f, i) => tone('sine', f, f * .9, .13, v * .14, i * .07)); },
  hurtBoss: v => { smp('hit2', v * .8, .9); vox(170, 105, .24, v * .35, 'a', .02); }, vortex: v => { tone('sine', 140, 1300, 1.05, v * .15, 0, .5); hiss(300, 2600, 2, 1.05, v * .28, 0, .6); }, pop: v => { tone('sine', 1400, 300, .1, v * .3); ring(880, v * .1, .7, .04); },
  tick: v => tone('square', 1900, 1200, .02, v * .07), creak: v => { for (let i = 0; i < 6; i++) tone('sawtooth', 240 + i * 26, 210 + i * 22, .03, v * .06, i * .045); }, giggle: v => [760, 900, 800, 980].forEach((f, i) => vox(f, f * .9, .07, v * .16, 'i', i * .06, { type: 'triangle' })), stab: v => { smp('blade2', v * .45, 1.7); smp('hit1', v * .45, 1.5); }, hurtDoll: v => { smp('hit1', v * .6, 1.6); ring(1240, v * .12, .3); }, windDown: v => { for (let i = 0; i < 7; i++) tone('triangle', 900 - i * 90, 820 - i * 90, .05, v * .16, i * i * .012); }, clack: v => { smp('hit1', v * .5, 1.9); smp('hit1', v * .3, 2.1, .16); }, smoke: v => { hiss(1200, 260, .9, .4, v * .45); [1320, 1108, 880].forEach((f, i) => tone('sine', f, f, .4, v * .08, i * .1)); },
  whoo: v => vox(300, 390, .7, v * .07, 'u', 0, { type: 'sine', vib: .03, at: .3 }), gasp: v => hiss(700, 2600, 2.4, .36, v * .28, 0, .28), scream: v => { vox(560, 830, .62, v * .4, 'a', 0, { vib: .06, rate: 13, to: 'e' }); vox(842, 1240, .6, v * .22, 'i', .01, { vib: .05, rate: 11 }); hiss(2400, 3600, 1.5, .5, v * .16); }, screamHit: v => { smp('hit2', v * .7, .8); hiss(1800, 400, 1, .3, v * .3); }, hurtGhost: v => { smp('hit1', v * .5, .7); vox(620, 420, .3, v * .22, 'u', 0, { type: 'triangle', vib: .05 }); }, fadeOut: v => vox(520, 210, 1.2, v * .24, 'u', 0, { type: 'triangle', vib: .06, at: .2 }), mist: v => hiss(700, 1700, 1, .5, v * .16, 0, .2),
  kick: v => { smp('hit3', v * .9, .85); thump(v * .7, 170); smp('swish1', v * .4, 1.3, .03); }, goal: v => { smp('hit2', v, .8); thump(v * .6, 150); }, suiii: v => { thump(v * .7, 110); smp('slam2', v * .4); hiss(6200, 5200, 1.2, .14, v * .22, .03); vox(300, 350, .16, v * .4, 'u', .14, { to: 'i' }); vox(350, 205, .75, v * .5, 'i', .29, { vib: .015 }); }, hurtMan: v => { smp('hit2', v * .9); vox(250, 160, .2, v * .32, 'a', .02); }, ow: v => vox(420, 260, .34, v * .26, 'a', 0, { to: 'o' }), whistle: v => { for (const f of [2350, 2420]) tone('square', f, f, .4, v * .06, 0, .02); for (let i = 0; i < 9; i++) hiss(2400, 2500, 8, .035, v * .3, i * .042); },
  drag: v => { hiss(500, 260, .9, .2, v * .16); tone('sine', 110, 60, .08, v * .28); }, groan: v => vox(105, 78, .6, v * .3, 'o', 0, { to: 'a', vib: .04, rate: 9, at: .12 }), clatter: v => { smp('hit2', v * .8, 1.1); for (let i = 0; i < 9; i++) tone('square', rnd(1300, 2600), 700, .02, v * .1, i * .024 + rnd(0, .02)); }, hurtZom: v => { smp('hit1', v * .8, .8); vox(130, 90, .24, v * .34, 'o', .02); }, thudF: v => { smp('slam2', v * .7); thump(v * .5, 100); }, snore: v => { for (const w of [0, .42]) { vox(78, 66, .3, v * .34, 'o', w, { vib: .12, rate: 22, at: .12 }); } }, poofF: v => SND.poof(v),
  sip: v => { hiss(1500, 3200, 5, .34, v * .22, 0, .2); vox(130, 110, .3, v * .14, 'a', .5); }, ping: v => { tone('sine', 988, 988, .16, v * .2); tone('sine', 1319, 1319, .3, v * .2, .1); }, invite: v => { smp('swish3', v * .6, .9); vox(140, 100, .24, v * .3, 'e'); }, meeting: v => { smp('hit2', v * .8, 1); smp('swish3', v * .4, 1.4); [660, 523].forEach((f, i) => tone('square', f, f, .12, v * .06, i * .12)); }, step4: v => { thump(v * .55, 105); hiss(700, 240, 1, .08, v * .18); }, hurtBig: v => { smp('hit3', v * .9, .8); vox(125, 80, .3, v * .4, 'a', .02); }, launchM: v => { smp('slam1', v * .8); vox(170, 420, .8, v * .3, 'a', .08, { vib: .05, rate: 9 }); tone('sine', 380, 1500, .9, v * .1, .08, .1); }, twinkleM: v => SND.twinkle(v),
  squeak: v => tone('triangle', 900, 1350, .07, v * .09), la1: v => vox(262, 258, .4, v * .32, 'a', 0, { vib: .025 }), la2: v => vox(330, 338, .45, v * .32, 'o', 0, { vib: .03 }), la3: v => vox(385, 455, .85, v * .38, 'a', 0, { vib: .05, rate: 7 }), laHigh: v => vox(480, 560, .34, v * .34, 'i', 0, { vib: .05 }), scrub: v => { smp('hit1', v * .9, .95); smp('splash2', v * .4, 1.4); for (let i = 0; i < 3; i++) hiss(2600, 3600, 2, .06, v * .2, i * .07); }, hurtSing: v => { smp('hit2', v * .8, 1.05); vox(390, 250, .22, v * .34, 'a', .02); }, slip: v => { tone('sine', 420, 1700, .26, v * .26); vox(330, 620, .42, v * .3, 'a', .04, { vib: .06 }); }, thudS: v => { smp('slam2', v * .6, 1.1); smp('splash2', v * .5); }, bubbles: v => { for (let i = 0; i < 6; i++) tone('sine', rnd(500, 900), rnd(1100, 1700), .06, v * .1, i * .06); }, bubblePop: v => { for (let i = 0; i < 4; i++) tone('sine', 1500, 500, .05, v * .16, i * .06); },
  heel: v => tone('triangle', 760, 260, .04, v * .2), strumS: v => [196, 247, 294].forEach((f, i) => pluck(f, v * .12, i * .018)), strumS2: v => [262, 330, 392].forEach((f, i) => pluck(f, v * .12, i * .018)), strumS3: v => [220, 262, 330].forEach((f, i) => pluck(f, v * .12, i * .018)), powerChord: v => { [147, 220, 294, 370, 440].forEach((f, i) => pluck(f, v * .2, i * .012, 1)); tone('sawtooth', 147, 146, .55, v * .1); vox(587, 587, .5, v * .24, 'e', .04, { vib: .02 }); }, waveHit: v => { smp('boom', v * .4, 1.5); smp('hit1', v * .6, 1.1); }, hurtGirl: v => { smp('hit1', v * .8, 1.1); [220, 233, 311].forEach(f => pluck(f, v * .1, 0, .25)); vox(620, 480, .18, v * .22, 'a', .02); }, slide: v => hiss(1300, 500, 1.2, .6, v * .3), lastChord: v => [196, 294, 392, 494, 587].forEach((f, i) => pluck(f, v * .15, i * .06, 1.4)), glitter: v => [1319, 1568, 1976, 2637].forEach((f, i) => tone('sine', f, f, .6, v * .09, i * .07, .02))
};
for (const k in SX) sound('md_' + k, SX[k]);
