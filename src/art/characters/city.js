// City group: Comedian, Politician, Police, Gangster, Queen. Original cartoon faces throughout, not likenesses.
import { RAD, INK, G, TEAMS, TAU, E, ROOT, lerp, clamp, dir, frame, curve, curveD, union, poly, cel, line, fill, dot, limbPts, limb, ik, ribbon, fist, palm, eye, solve, rootMap, withRoot, keyed, sn, cs, step, define, CHAR } from './core.js';
import { on, impact, FX, INKED, add, burst, UP, jolt, EV } from './fx.js';
import { sound, smp, tone, hiss, thump, env, ac } from './sound.js';

const hex6 = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;
const mix = (a, b, k) => (a = hex6(a), b = hex6(b), '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join(''));
const dim = (c, ...a) => a.length && !a[0] ? c : mix(c, '#2b2150', a[1] ?? .24);   // second value false = leave as it is
const grow = (pts, k, x = 0, y = -12) => pts.map(p => [x + (p[0] - x) * k, y + (p[1] - y) * k, p[2]]);
const HUM = { hip: 120, neck: [1, -72], sh: [19, -61], ua: 35, fa: 32, hw: 9, th: 58, sn: 54, ank: 10 };
const mid2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

/* ---------- parts shared by the City people ---------- */
function shoe(l, kind, c, cs, sole, ss, far) {
  const f = frame(l.a[0], l.a[1], l.r), q = a => f.all(a), hi = far ? null : mix(c, '#ffffff', .45);
  c = dim(c, far); cs = dim(cs, far); sole = dim(sole, far);
  if (kind === 'boot') {
    cel(curve(q([[-11, -28, 1], [10, -28, 1], [9.5, -12], [15, -4], [25, 0], [28, 7, 1], [-12, 8, 1], [-13, -4]])), c, cs, { off: 4, hi, hiOff: 1.8 });
    line(q([[9, -12], [2, -9]]), 1.8); line(q([[11, -7], [4, -3]]), 1.8); line(q([[10, -19], [3, -17]]), 1.8);
    return cel(poly(q([[-13, 5], [28, 5], [29, 11], [-13, 11]])), sole, ss, { off: 1.4, lw: 3.8 });
  }
  if (kind === 'heel') {
    cel(curve(q([[-9, -30, 1], [9, -30, 1], [8, -12], [15, -3], [27, 3], [28, 7, 1], [6, 7], [-10, 1, 1], [-11, -10]])), c, cs, { off: 4, hi, hiOff: 1.8 });
    cel(poly(q([[-11, 0], [-2, 3], [-4, 11], [-11, 11]])), sole, ss, { off: 1.4, lw: 3.6 });
    return cel(poly(q([[7, 5.5], [28, 6], [28.6, 11], [9, 11]])), sole, ss, { off: 1.2, lw: 3.6 });
  }
  if (kind === 'dress') {
    cel(curve(q([[-10, -9], [7, -10], [13, -3], [25, 1], [31, 6], [30, 9, 1], [-12, 9, 1], [-13, -2]])), c, cs, { off: 3, hi, hiOff: 1.8 });
    return cel(poly(q([[-13, 7.4], [30, 7.4], [30, 11], [-13, 11]])), sole, ss, { off: 1, lw: 3.4 });
  }
  if (kind === 'jutti') return cel(curve(q([[-11, -5], [5, -6], [14, 0], [25, 0], [32, -7, 1], [31, 5], [24, 11], [-12, 11, 1], [-13, 2]])), c, cs, { off: 3, hi, hiOff: 1.8 });
  cel(curve(q([[-10, -12], [7, -13], [13, -3], [24, 0], [29, 6], [28, 9, 1], [-13, 9, 1], [-13, -2]])), c, cs, { off: 4 });
  cel(poly(q([[-14, 5], [29, 5], [29, 11], [-14, 11]])), sole, ss, { off: 1.6, lw: 3.8 });
  line(q([[8, -8], [2, -2]]), 2); line(q([[13, -4], [7, 2]]), 2);
}
function trouser(l, w, c, cs, far, o = {}) {
  const e = o.end ?? 1.84, q = limbPts(l.h, l.k, l.a, [[0, w[0], w[0]], [.5, w[0] * .97, w[0]], [1.05, w[1], w[1]], [1.85, w[2], w[2] * 1.06]], 0, e, 1, 0);
  cel(poly(q), dim(c, far), dim(cs, far), { off: 5.5, hi: far ? null : o.hi || mix(c, '#ffffff', .3), hiOff: 2.2, inside: o.inside && (() => o.inside(q)) });
  const a = q.mid(1), b = q.mid(1.12); line([[a[0] + w[1] * .75, a[1] - 4], [a[0] - 1, a[1] + 1], [b[0] - w[1] * .3, b[1] + 3]], 1.6, dim(cs, 1, .35));
  if (o.band) { const m = q.mid(e - .05), k = q.mid(e), L = Math.hypot(k[0] - m[0], k[1] - m[1]) || 1, n = [(k[1] - m[1]) / L, -(k[0] - m[0]) / L], r = w[2] + 1.5; for (const [z, v] of [[9, INK], [5.6, dim(o.band, far)]]) line([[m[0] + n[0] * r, m[1] + n[1] * r], [m[0] - n[0] * r, m[1] - n[1] * r]], z, v, 1); }
  return q;
}
function pointer(h, deg, skin, shade, s = 1) {
  const f = frame(h[0], h[1], -deg); cel(poly(limbPts(f.p(5 * s, 6 * s), f.p(5.4 * s, 15 * s), f.p(5 * s, 25 * s), [[0, 3.8, 3.8], [2, 3.1, 3.1]])), skin, shade, { off: 1.4, lw: 4 }); fist(h, deg, skin, shade, { s });
}
// o: skin, sk, c, cs (sleeve), end (0..2 along the arm), w [shoulder, elbow, wrist], hand, prop (drawn under the hand)
function sleeveArm(A, far, o) {
  const sk = dim(o.skin, far), ss = dim(o.sk, far), c = dim(o.c, far), cs = dim(o.cs, far), w = o.w || [13, 10.5, 9], m = o.m || [11, 8, 6];
  if (o.end < 1.9) limb(A.s, A.e, A.h, [[0, m[0], m[0]], [.5, m[0] * 1.05, m[0] * .95], [.95, m[1], m[1]], [1.3, m[1] * 1.14, m[1] * 1.1], [2, m[2], m[2]]], sk, ss, { off: 4, cap1: 0, hi: far ? null : mix(o.skin, '#ffffff', .4), hiOff: 2 });
  if (o.under) o.under();
  if (o.prop) o.prop(A.h, A.a);
  const hs = o.hs || 1.05; if (o.hand !== 'none') (o.hand === 'palm' ? palm : o.hand === 'point' ? (h, d, a, b) => pointer(h, d, a, b, hs) : fist)(A.h, o.hd ?? A.a, sk, ss, { s: hs });
  const prof = [[0, w[0], w[0]], [.6, w[0] * .92, w[0] * .92], [1, w[1], w[1] * 1.1], [2, w[2], w[2] * 1.05]], q = limbPts(A.s, A.e, A.h, prof, 0, o.end, 1, 0);
  cel(poly(q), c, cs, { off: 5, hi: far ? null : o.hi || mix(o.c, '#ffffff', .45), hiOff: 2.2, inside: o.inside && (() => o.inside(q)) });
  if (o.cuff) { const u = q.mid(o.end - .06), v = q.mid(o.end), L = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, n = [(v[1] - u[1]) / L, -(v[0] - u[0]) / L], r = q.rad(o.end, 1); for (const [z, k] of [[8.4, INK], [4.8, dim(o.cuff, far)]]) line([[u[0] + n[0] * r, u[1] + n[1] * r], [u[0] - n[0] * r, u[1] - n[1] * r]], z, k, 1); }
  return q;
}
const neckPiece = (T, C, w = 8) => cel(poly(T.all([[-w, -62], [w + 2, -62], [w + 1, -86], [-w, -86]])), C.sk, dim(C.sk, 1, .2), { off: 0, lw: 4 });
const MALE = [[-12, -8], [-10, -19], [2, -23], [13, -18], [15.4, -7], [14.8, 0], [16.4, 5], [14.6, 13], [8.6, 21.4], [2.6, 21.8], [-5.4, 16], [-10.6, 9]];
const FEM = [[-12, -8], [-10, -18], [2, -22], [12.6, -17], [14.6, -6], [14, 1], [14.8, 5], [12, 12], [6.6, 19.4], [3, 19.6], [-4.4, 14], [-10, 7]];
// Original cartoon face. o: pts, skin, sk, iris, brow, bw (brow weight), lash, lip, smile, nose, inside(q), ear
function face(h, p, o) {
  const q = a => h.all(a), st = p.eye, bad = st === 'hurt' || st === 'ko', mad = st === 'mad';
  cel(curve(q(o.pts || MALE)), o.skin, o.sk, { off: 3.8, hi: mix(o.skin, '#ffffff', .4), hiOff: 1.4, inside() { fill(q([[-16, -26], [19, -26], [17, -9 + (o.fr || 0)], [6, -6 + (o.fr || 0)], [-5, -4], [-9, 4], [-14, 9]]), o.sk); if (o.inside) o.inside(q); } });
  if (o.ear !== 0) { cel(curve(q([[-13, -2.6], [-8.6, -3.6], [-7.4, 2.4], [-9.4, 8], [-12.6, 5.6]])), o.skin, o.sk, { off: 1.6, lw: 3.6 }); line(q([[-11, 0], [-9.4, 2], [-10.4, 4.6]]), 1.2, o.sk); }
  if (!o.noeyes) {
    const eh = o.eh || 7, nr = mad ? .75 : o.narrow || 0;
    eye(h, 3.4, 1, o.ew || 9, eh, st, o.iris, { narrow: nr, look: .15 }); eye(h, 12.4, .8, (o.ew || 9) * .56, eh * .94, st, o.iris, { far: 1, narrow: nr, look: .1 });
    if (o.lash && !bad) { line(q([[-1.4, -.6], [-4.4, -3]]), 2.2); line(q([[-1.2, 1], [-4, 0]]), 1.7); }
  }
  if (o.brow) { const m = mad ? 1.8 : bad ? -2.4 : o.bm || 0, b = (o.by || 0) - (st === 'happy' ? 1.6 : 0); line(q([[-2.4, -5.2 - m + b], [3, -6.6 + m * .3 + b], [8.6, -4.4 + m + b]]), o.bw || 3.2, o.brow); line(q([[11, -4.4 + m + b], [15.6, -5.6 - m + b]]), (o.bw || 3.2) * .84, o.brow); }
  if (o.nose === 'big') cel(curve(q([[9, 1.6], [13.4, 4], [17.4, 8.4], [14.4, 11.4], [9, 10.6]])), o.skin, o.sk, { off: 1.8, lw: 3.2 });
  else if (o.nose === 'dot') line(q([[11.4, 6.4], [13, 7.8], [11.4, 8.4]]), 1.5); else line(q([[10.6, 3], [13.2, 8.2], [10.6, 9.2]]), 1.8);
  const g = p.mo, y = o.my || 13;
  if (g > .3) { const M = curve(q([[3, y - .6], [8, y], [13.4, y - 1.2], [12, y + 6 * g], [6.4, y + 1 + 6 * g]])); G.c.fillStyle = '#7a1e2c'; G.c.fill(M); G.c.save(); G.c.clip(M); line(q([[1, y - .2], [8, y + .8], [15, y - .6]]), 3.6, '#fff'); dot(h.p(8.6, y + 6.4 * g), 4, 2.4, h.deg, '#f0788a'); G.c.restore(); G.c.strokeStyle = INK; G.c.lineWidth = 1.9 * G.lw; G.c.stroke(M); }
  else if (o.lip) { const u = o.smile || 0; line(q([[5, y + .4 - u], [8.4, y + 1], [11.8, y - .2 - u]]), 3.4, o.lip); line(q([[4, y - u], [8.4, y + .8], [12.6, y - .6 - u]]), 1.3); }
  else if (bad) line(q([[4, y + 1.6], [7, y], [10, y + 1.6], [13, y]]), 2);
  else { const u = o.smile || 0; line(q([[3.6, y - u], [8, y + 1.2], [13.2, y - .8 - u * 1.4]]), 2.1); }
}
// Sunglasses over the eyes
function shades(h, col = '#1d1830', rim = '#f2b93b', dy = 0, s = 1) {
  const q = a => h.all(a.map(v => [v[0] * s, v[1] * s + dy, v[2]]));
  line(q([[-11, -2.4], [0, -3]]), 4.2); line(q([[-11, -2.4], [0, -3]]), 1.8, rim);
  for (const L of [[[-2.6, -4.4], [4, -5], [9, -4], [8.6, 2], [4.6, 5.8], [-.4, 4.4], [-2.6, 0]], [[11, -4], [16.4, -4.6], [17.2, 0], [15, 4.8], [11.6, 3]]]) { const P = curve(q(L)); cel(P, col, col, { off: 0, lw: 5.4 }); G.c.strokeStyle = rim; G.c.lineWidth = 1.7 * G.lw; G.c.stroke(P); }
  line(q([[8.6, -3], [11.2, -3]]), 2, rim); line(q([[.6, 1.6], [4.6, -2.8]]), 2, '#8fa0e0'); line(q([[3.2, 3], [6.4, -.6]]), 1.3, '#8fa0e0');
}
function mic(h, a, o = {}) {      // head of the mic points along a
  const f = frame(h[0], h[1], 180 - a), s = o.s || 1, q = b => f.all(b.map(v => [v[0] * s, v[1] * s, v[2]]));
  cel(curve(q([[-3.6, 16, 1], [3.6, 16, 1], [4.6, -14, 1], [-4.6, -14, 1]])), '#4b4a63', '#25233a', { off: 1.8, lw: 4, hi: '#8b8bb0', hiOff: 1.3 });
  cel(curve(q([[-8, -21], [-5.6, -28], [0, -30.6], [5.6, -28], [8, -21], [5, -14], [-5, -14]])), '#e3e6f2', '#8d92b0', { off: 2.6, lw: 4.2 });
  for (const k of [-3.4, .6, 4.4]) { line(q([[k - 2, -28], [k + 1, -16]]), 1, '#767b9c'); } line(q([[-7, -23], [7, -23]]), 1, '#767b9c'); line(q([[-6, -15], [6, -15]]), 3.4, o.ring || '#f2b93b');
}
// Everyone in this set is drawn in the same order; each character supplies the pieces.
function person(S, p, fn) { const J = solve(S, p); withRoot(S, p, () => fn(J, J.T, J.H, J.H.sub(2, -21, 0))); }
function farGrip(S, J, pt, side = -1) { const r = ik(J.F.s, pt, S.ua, S.fa, side); J.F.e = r.k; J.F.h = r.t; J.F.a = Math.atan2(r.t[0] - r.k[0], r.t[1] - r.k[1]) / RAD; }

/* ================= TONMOY BOT ================= */
const TON = {
  ...HUM, hip: 84, neck: [2, -80], sh: [33, -56], ua: 33, fa: 32, hw: 15, th: 39, sn: 37,
  tip(p) { const J = solve(TON, p), m = rootMap(TON, p), d = dir(p.mc); return [m([J.N.h[0] + d[0] * 44, J.N.h[1] + d[1] * 44]), m([J.N.h[0] + d[0] * 8, J.N.h[1] + d[1] * 8])]; },
  draw(p, team, ph) {
    const t = TEAMS[team], me = '#c9d3e6', ms = '#7e88ad', dk = '#4b4a63', ds = '#2a2840';
    const bot = (a, b, w, far) => { cel(poly(limbPts(a, mid2(a, b, .5), b, [[0, w, w], [1, w * .82, w * .82], [2, w, w]])), dim(me, far), dim(ms, far), { off: 3, hi: far ? null : '#fff', hiOff: 1.6 }); for (const k of [.36, .64]) { const m = mid2(a, b, k), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / L * w * .8, -(b[0] - a[0]) / L * w * .8]; line([[m[0] + n[0], m[1] + n[1]], [m[0] - n[0], m[1] - n[1]]], 1.6, ms); } };
    const joint = (m, r, far) => { cel(curve([[m[0] - r, m[1]], [m[0], m[1] - r], [m[0] + r, m[1]], [m[0], m[1] + r]]), dim(dk, far), dim(ds, far), { off: 2, lw: 4 }); dot(m, r * .36, r * .36, 0, dim('#9ea9cc', far)); };
    const leg = (l, far) => { bot(l.h, l.k, 11, far); bot(l.k, l.a, 9.5, far); joint(l.k, 8.4, far); shoe(l, 'sneaker', '#ffffff', '#aeb0cc', t.main, t.dark, far); };
    person(TON, p, (J, T, H) => {
      const arm = (A, far) => {
        bot(A.e, A.h, 8.4, far); joint(A.e, 8.6, far);
        if (!far) mic(A.h, p.mc, { s: 1.35 }); (far && p.fo ? palm : fist)(A.h, far ? A.a : p.mc - 90, dim(me, far), dim(ms, far), { s: 1.2 });
        limb(A.s, A.e, A.h, [[0, 17, 17], [.7, 15, 15.5], [1, 15, 15]], dim(t.main, far), dim(t.dark, far), { s1: .84, cap1: 0, off: 5, hi: far ? null : t.light, hiOff: 2.4 });
        const m = mid2(A.s, A.e, .8), L = S0(A.s, A.e), n = [(A.e[1] - A.s[1]) / L * 15, -(A.e[0] - A.s[0]) / L * 15]; line([[m[0] + n[0], m[1] + n[1]], [m[0] - n[0], m[1] - n[1]]], 8.6, INK, 1); line([[m[0] + n[0], m[1] + n[1]], [m[0] - n[0], m[1] - n[1]]], 5, dim(t.light, far), 1);
      };
      const S0 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      arm(J.F, 1); leg(J.f, 1);
      cel(curve(T.all([[-28, -14], [28, -14], [28, 5], [6, 13], [-28, 7]])), dk, ds, { off: 4 }); leg(J.n);
      // hood behind the neck, then the round hoodie body
      cel(curve(T.all([[-32, -66], [-34, -84], [-18, -92], [8, -90], [22, -80], [20, -64]])), t.dark, dim(t.dark), { off: 4 });
      cel(curve(T.all([[-26, -2, 1], [-43, -20], [-48, -42], [-39, -66], [-14, -79], [18, -79], [41, -66], [51, -42], [46, -18], [27, -2, 1], [0, 3]])), t.main, t.dark, { off: 8, hi: t.light, hiOff: 2.8, inside() {
        cel(curve(T.all([[-15, -31, 1], [22, -31, 1], [30, -13], [20, -10, 1], [-14, -10, 1], [-22, -13]])), t.main, t.dark, { off: 4, lw: 2.6 });
        line(T.all([[-44, -5], [0, 4], [46, -5]]), 9, t.dark); 
        cel(curve(T.all([[-3, -62, 1], [13, -62, 1], [13, -51, 1], [6, -51, 1], [2, -45, 1], [1, -51, 1], [-3, -51, 1]])), '#fff', '#fff', { off: 0, lw: 3 }); for (const x of [0.6, 5, 9.4]) dot(T.p(x, -56.4), 1.5, 1.5, 0, INK);
      } });
      line(T.all([[2, -72], [1, -60]]), 2.4, '#fff'); line(T.all([[16, -71], [18, -58]]), 2.4, '#fff');
      // spring neck, screen head
      const b = T.p(3, -76), hp = [b[0] + Math.sin((p.to + p.hd) * RAD) * p.pop, b[1] - 6 - p.pop], hf = frame(hp[0], hp[1], p.hd + p.pop * p.pw), q = a => hf.all(a);
      { const n = 7, o = []; for (let i = 0; i <= n; i++) { const m = mid2(b, hp, i / n); o.push([m[0] + (i % 2 ? 7 : -7), m[1] + 1]); } line(o, 6.4, INK); line(o, 3, '#dfe6f5'); }
      line(q([[-6, -52], [-10, -68]]), 6, INK); line(q([[-6, -52], [-10, -68]]), 2.6, me); { const a = hf.p(-10, -71); cel(curve([[a[0] - 6, a[1]], [a[0], a[1] - 6], [a[0] + 6, a[1]], [a[0], a[1] + 6]]), t.main, t.dark, { off: 2, hi: t.light, hiOff: 1.4, lw: 4 }); }
      cel(curve(q([[-29, -30], [-29, -44], [-22, -53], [2, -56], [25, -52], [31, -42], [31, -14], [24, -4], [0, -1], [-22, -4], [-29, -14]])), me, ms, { off: 6, hi: '#fff', hiOff: 2.4 });
      cel(curve(q([[-34, -36], [-27, -37], [-26, -20], [-34, -20], [-37, -28]])), t.main, t.dark, { off: 2.6, lw: 4 });
      const scr = curve(q([[-14, -40], [-8, -47], [8, -48.6], [24, -46], [28, -38], [28, -18], [23, -10], [6, -8.6], [-9, -10], [-14, -18]])); cel(scr, '#1b2a4e', '#1b2a4e', { off: 0, lw: 3.6 });
      const c = G.c, lit = p.eye === 'ko' ? '#ff7a7a' : p.eye === 'hurt' ? '#ffd23c' : '#6ff2ff'; c.save(); c.clip(scr); fill(q([[-18, -50], [2, -52], [-12, -6], [-20, -6]]), '#2b4274', 1);
      const e = p.eye; for (const x of [0, 18]) { if (e === 'ko') { line(q([[x - 4, -36], [x + 4, -28]]), 3.6, lit); line(q([[x + 4, -36], [x - 4, -28]]), 3.6, lit); } else if (e === 'hurt') line(q(x ? [[x + 4, -36], [x - 4, -32], [x + 4, -28]] : [[x - 4, -36], [x + 4, -32], [x - 4, -28]]), 3.4, lit, 1); else if (e === 'happy' || e === 'shut') line(q([[x - 5, -30], [x, -35], [x + 5, -30]]), 3.8, lit); else { dot(hf.p(x, -32), 3.6, 5, hf.deg, lit); if (e === 'mad') line(q(x ? [[x + 6, -41], [x - 5, -37]] : [[x - 6, -41], [x + 5, -37]]), 3.2, lit); } }
      if (e === 'ko') line(q([[-2, -17], [4, -20], [10, -16], [16, -19], [21, -17]]), 3, lit); else { const m = .35 + p.mo * .75; fill(q([[-3, -23], [9, -21.4], [22, -23, 1], [19, -22 + 11 * m], [9, -20 + 11 * m], [0, -22 + 11 * m]]), lit); line(q([[1, -20 + 4 * m], [18, -20 + 4 * m]]), 1.4, '#1b2a4e'); }
      c.restore();
      // thick comedian glasses on the screen
      for (const [x, r] of [[-.6, 11], [18.6, 9.6]]) { c.strokeStyle = INK; c.lineWidth = 4 * G.lw; c.stroke(curve(q([[x - r, -33], [x, -33 - r * .92], [x + r * .92, -33], [x, -33 + r * .92]]))); } line(q([[-12, -34], [-27, -35]]), 3.6); 
      arm(J.N);
    });
  }
};

/* ================= SAMAY RIHANA ================= */
const SMY = {
  ...HUM, hip: 144, neck: [1, -72], sh: [17, -60], th: 69, sn: 66, ua: 37, fa: 35,
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#d99a6c', sk: '#a5603f' }, hair = '#2a2233', hs = '#120e1a', jog = '#34324a', js = '#1d1b2e';
    person(SMY, p, (J, T, H, h) => {
      const q = a => h.all(a);
      const leg = (l, far) => { trouser(l, [13.5, 11, 9], jog, js, far, { band: '#4c4a68', end: 1.72, inside: g => { for (let i = 0; i < 9; i++) { const s = .1 + i * .19, m = g.mid(s), e = g.mid(s + .1); line([[m[0] - 10, m[1]], [e[0] - 10, e[1]]], 5, i % 2 ? '#fff' : INK, 1); } } }); shoe(l, 'sneaker', '#ffffff', '#aeb0cc', t.main, t.dark, far); };
      const arm = (A, far) => sleeveArm(A, far, { ...C, c: t.main, cs: t.dark, hi: t.light, w: [15, 13.5, 13.5], end: 1.84, hand: far ? (p.pt ? 'point' : p.fo ? 'palm' : 'fist') : 'fist', hd: far ? undefined : p.mc - 90, prop: far || p.nomic ? null : a => mic(a, p.mc), cuff: '#fff', inside: g => { for (let i = 0; i < 4; i++) { const m = g.mid(1.2 + i * .13), n = dir(A.a + 90); for (const k of [-1, 0, 1]) dot([m[0] + n[0] * k * 9, m[1] + n[1] * k * 9], 4.6, 4.6, 0, (i + k) % 2 ? '#fff' : INK); } } });
      arm(J.F, 1); leg(J.f, 1); leg(J.n);
      // hood, hoodie
      cel(curve(T.all([[-24, -62], [-27, -80], [-14, -88], [8, -86], [18, -76], [16, -62]])), t.dark, dim(t.dark), { off: 4 }); neckPiece(T, C, 7);
      cel(curve(T.all([[-21, 4, 1], [-26, -8], [-25, -40], [-26, -58], [-18, -69], [-8, -74, 1], [2, -66], [11, -74, 1], [20, -68], [26, -56], [25, -36], [26, -8], [21, 4, 1], [0, 8]])), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.6, inside() {
        cel(curve(T.all([[-12, -25, 1], [16, -25, 1], [23, -8], [14, -5, 1], [-11, -5, 1], [-18, -8]])), t.main, t.dark, { off: 4, lw: 2.4 });
        for (let i = 0; i < 9; i++) for (const k of [0, 1]) fill(T.all([[-28 + i * 6.4, -1 + k * 5], [-21.6 + i * 6.4, -1 + k * 5], [-21.6 + i * 6.4, 4 + k * 5], [-28 + i * 6.4, 4 + k * 5]]), (i + k) % 2 ? '#fff' : INK, 1);
        // chess knight on the chest
        fill(T.all([[-3, -30, 1], [14, -30, 1], [13, -35], [11, -42], [13, -50], [8, -55, 1], [6, -52], [0, -47], [-3, -42], [1, -41], [5, -43], [0, -36]]), '#fff'); dot(T.p(6, -48.6), 1.1, 1.1, 0, INK);
      } });
      line(T.all([[-5, -68], [-6, -54]]), 2.4, '#fff'); line(T.all([[8, -68], [9, -55]]), 2.4, '#fff');
      // headphones round the neck
      line(T.all([[-15, -71], [-2, -65], [14, -71]]), 9.4, INK); line(T.all([[-15, -71], [-2, -65], [14, -71]]), 5.4, '#f3f0ff'); for (const x of [-15, 14]) cel(curve(T.all([[x - 6, -73], [x, -79], [x + 6, -73], [x + 5, -63], [x - 5, -63]])), '#4b4a63', '#25233a', { off: 2.4, hi: '#8b8bb0', hiOff: 1.6, lw: 4 });
      cel(curve(q(grow([[-19, 4], [-22, -8], [-17, -20], [-4, -26], [6, -16], [-6, 6], [-12, 10]], 1.3, 4, 0))), hair, hs, { off: 4 });
      face(h, p, { ...C, iris: ['#8a5a34', '#3f2413'], brow: hair, bw: 4, narrow: .5, smile: 2.4, bm: -.6, inside: q => fill(q([[-12, 8], [-5, 10], [2, 14.6], [8, 17.6], [16, 13], [17, 24], [-8, 26]]), mix(C.skin, '#4b2f3a', .3)) });
      cel(curve(q([[-18, 9], [-29, 4], [-27, -7], [-36, -15], [-29, -25], [-31, -36], [-20, -39], [-14, -49], [-3, -45], [6, -52], [14, -44], [26, -44], [26, -33], [34, -25], [26, -16], [20, -9], [11, -12], [7, -6], [2, -12], [-3, -7], [-6, -10], [-8, -1], [-11, -3], [-12, 5]])), hair, hs, { off: 4.6, hi: '#6d5f9a', hiOff: 2.4 });
      for (const [x, y] of [[-20, -28], [-8, -36], [6, -39], [18, -33], [-24, -13], [-9, -22], [8, -26], [20, -22], [-17, -3]]) line(q([[x - 3, y + 2], [x, y - 2], [x + 3.6, y + .6], [x + 1.4, y + 3]]), 1.7, '#6d5f9a');
      arm(J.N);
    });
    if (p.drop >= 0) { const J = solve(SMY, { ...yb, to: 0, hy: 4, a1: 88, a2: 4 }), a = J.N.h; mic([a[0] + 8, lerp(a[1] + 12, -10, p.drop)], lerp(12, 84, clamp(p.drop, 0, 1))); }
  }
};

/* ================= TROMP ================= */
const TRO = {
  ...HUM, hip: 104, neck: [6, -80], sh: [33, -65], ua: 38, fa: 34, th: 49, sn: 47, hw: 13, sword: 1,
  tip(p) { const J = solve(TRO, p), m = rootMap(TRO, p), d = dir(p.sw); return [m([J.N.h[0] + d[0] * 98, J.N.h[1] + d[1] * 98]), m([J.N.h[0] + d[0] * 46, J.N.h[1] + d[1] * 46])]; },
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#f3b98a', sk: '#cc7a50' }, gold = '#ffd23c', gd = '#d98a1e', tr = '#f3ead6', ts = '#bfae9c';
    person(TRO, p, (J, T, H, h) => {
      const q = a => h.all(a);
      const leg = (l, far) => { trouser(l, [23, 17, 14], tr, ts, far); shoe(l, 'dress', '#3a3350', '#1c1426', '#6d4a3a', '#3f2a22', far); };
      const arm = (A, far) => sleeveArm(A, far, { ...C, c: t.main, cs: t.dark, hi: t.light, w: [18, 14, 12.5], end: 1.74, hand: far ? (p.two > .5 ? 'fist' : p.fo ? 'palm' : 'point') : 'fist', hd: far && p.two < .5 ? undefined : p.sw - 90, cuff: '#fff' });
      const club = () => { const f = frame(J.N.h[0], J.N.h[1], 180 - p.sw), g = a => f.all(a); line(g([[0, 20], [0, -86]]), 7.4, INK, 1); line(g([[0, 18], [0, -86]]), 3.6, '#e9eef8', 1); line(g([[0, 20], [0, -10]]), 9, INK, 1); line(g([[0, 19], [0, -9]]), 5.4, '#4b3b5c', 1);
        cel(curve(g([[-5, -84], [6, -84], [23, -89], [29, -97], [21, -104], [-4, -102], [-8, -93]])), gold, gd, { off: 3, hi: '#fff3a8', hiOff: 2 }); };
      arm(J.F, 1); leg(J.f, 1); leg(J.n);
      line(T.all([[-24, -8], [0, -2], [26, -8]]), 9, INK);
      // shirt, then the wide jacket open at the front, then the very long tie
      cel(curve(T.all([[-10, -80], [18, -80], [34, -44], [37, -18], [28, 2], [-4, 4], [-6, -40]])), '#fff', '#b9b3cf', { off: 4 });
      cel(curve(T.all([[-7, -80, 1], [-24, -77], [-42, -65], [-43, -34], [-42, -8], [-42, 18, 1], [-2, 22, 1], [8, -4], [9, -30], [8, -54, 1]])), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.8 });
      cel(curve(T.all([[18, -80, 1], [31, -75], [42, -62], [46, -34], [46, -8], [40, 16, 1], [27, 19, 1], [31, -8], [28, -32], [14, -54, 1]])), t.main, t.dark, { off: 5, hi: t.light, hiOff: 2 });
      ribbon(T.p(12, -73), 104, 12, 20, p.wv * .5, ph, gold, gd, { amp: 5, hang: p.to * .7 + 9, curl: -10, back: -58, hi: '#fff3a8', hiOff: 1.8, notch: 0 });
      cel(curve(T.all([[6, -79, 1], [18, -79, 1], [15.6, -67, 1], [9, -67, 1]])), gold, gd, { off: 2, lw: 4 });
      cel(poly(T.all([[-6, -84], [8, -79], [5, -67], [-10, -75]])), '#fff', '#b9b3cf', { off: 2, lw: 4 }); cel(poly(T.all([[21, -84], [16, -79], [19, -68], [26, -75]])), '#fff', '#b9b3cf', { off: 2, lw: 4 });
      line(T.all([[-9, -75], [-15, -54], [7, -34]]), 2.2, t.dark); dot(T.p(0, -14), 3, 3, 0, gold); cel(curve(T.all([[-22, -57], [-16, -59], [-14, -53], [-20, -51]])), gold, gd, { off: 1, lw: 2.6 });
      // head: square jaw, tan, huge swept hair
      cel(curve(q([[-15, 8], [-20, -8], [-15, -20], [0, -20], [-6, 4], [-11, 12]])), '#f0b429', gd, { off: 3 });
      face(h, p, { ...C, pts: [[-13, -8], [-11, -19], [2, -23], [13, -18], [15.8, -7], [15.4, 0], [17.4, 5], [18, 13], [15, 21], [8, 24.4], [-1, 23.4], [-8, 18], [-12, 9]], iris: ['#59b7ea', '#1c5688'], brow: '#e0982a', bw: 4.6, narrow: .45, bm: .8, my: 14, smile: -1.6, nose: 'dot', inside: q => { fill(q([[-3, 15], [6, 20], [18, 17], [16, 27], [-6, 27]]), C.sk); } });
      line(q([[3, 19.6], [8, 20.6], [12, 19.4]]), 1.5, '#a65a3c');
      cel(curve(q([[-16, 11, 1], [-30, 4, 1], [-27, -18], [-16, -33], [3, -41], [23, -38], [37, -25], [38, -10, 1], [26, -16], [11, -13], [-2, -9], [-8, -3], [-11, 5]])), '#ffd95a', gd, { off: 5, hi: '#fff6c4', hiOff: 2.6 });
      line(q([[-21, -8], [-11, -25], [8, -33], [29, -25]]), 2, gd); line(q([[-13, -4], [-4, -16], [10, -21], [24, -17]]), 2, gd);
      club(); if (p.two > .5) fist(J.F.h, p.sw - 90, C.skin, C.sk, { s: 1.05 });
      arm(J.N);
    });
  }
};

/* ================= GOBIJI ================= */
// A cauliflower on its own, also used for the thrown one
function gobi(c, r, s = 1) {
  const f = frame(c[0], c[1], r), q = a => f.all(a.map(v => [v[0] * s, v[1] * s, v[2]]));
  for (const k of [-1, 1]) cel(curve(q([[0, 15], [k * 14, 12], [k * 22, 0], [k * 20, -11, 1], [k * 10, -4]])), '#6cc24a', '#2f8a3f', { off: 3, hi: '#c0ec8a', hiOff: 1.6, lw: 4 });
  cel(curve(q([[-16, 2], [-17, -8], [-10, -13], [-6, -19], [3, -19], [9, -14], [16, -9], [16, 2], [6, 9], [-7, 9]])), '#fffbe8', '#d9cba0', { off: 4, lw: 4.2 });
  for (const [x, y] of [[-9, -5], [0, -10], [8, -4], [-1, 1]]) line(q([[x - 4, y + 1], [x - 1, y - 3], [x + 3.6, y]]), 1.7, '#c9b987');
  cel(curve(q([[-10, 17], [-13, 6], [0, 11], [13, 6], [10, 17], [0, 20]])), '#8ed65e', '#3f9a45', { off: 3, lw: 4 });
}
const GOB = {
  ...HUM, hip: 92, neck: [3, -72], sh: [27, -58], ua: 34, fa: 31, hw: 11, th: 44, sn: 41,
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#c98a5e', sk: '#94563a' }, kur = '#fff3d6', ks = '#cdb8a4';
    person(GOB, p, (J, T, H, h) => {
      if (p.nm > 0) for (const [A, x] of [[J.N, 40], [J.F, 46]]) { const r = ik(A.s, T.p(x, -50), GOB.ua, GOB.fa, -1); A.e = mid2(A.e, r.k, p.nm); A.h = mid2(A.h, r.t, p.nm); A.a = lerp(A.a, 168, p.nm); }
      const q = a => h.all(a);
      const leg = (l, far) => { trouser(l, [14, 11, 8.5], '#ffffff', '#bcb6d2', far); shoe(l, 'jutti', '#a4552e', '#6d3220', '#6d3220', '#3f1c14', far); };
      const arm = (A, far) => sleeveArm(A, far, { ...C, c: kur, cs: ks, hi: '#fff', w: [14, 12.5, 12.5], end: 1.6, hand: far ? (p.fo ? 'palm' : 'point') : (p.no ? 'palm' : 'fist'), under: !far && p.gb ? () => { const d = dir(A.a); gobi([A.h[0] + d[0] * 20, A.h[1] + d[1] * 20], p.gr, 1); } : null });
      arm(J.F, 1); leg(J.f, 1); leg(J.n);
      // long kurta that follows the knees
      const kx = [J.n.k, J.f.k].sort((a, b) => a[0] - b[0]), w = p.wv * 10;
      cel(curve([...T.all([[-27, -14, 1], [-31, 4]]), [kx[0][0] - 24 - w * .6, kx[0][1] - 6], [kx[0][0] - 23 - w, kx[0][1] + 11, 1], [(kx[0][0] + kx[1][0]) / 2, (kx[0][1] + kx[1][1]) / 2 + 12], [kx[1][0] + 18 - w * .4, kx[1][1] + 11, 1], [kx[1][0] + 20, kx[1][1] - 8], ...T.all([[32, 4], [29, -14, 1]])]), kur, ks, { off: 6, inside() { const m = T.p(4, 0), e = mid2(kx[0], kx[1], .55); line([m, [e[0], e[1] + 12]], 2, ks); line([T.p(-10, 2), [kx[0][0] - 6, kx[0][1]]], 2, ks); for (const k of [0, 1]) line([[kx[0][0] - 24, kx[0][1] + 3 + k * 4], [kx[1][0] + 20, kx[1][1] + 3 + k * 4]], k ? 1.6 : 2.6, t.main); } });
      neckPiece(T, C, 8);
      cel(curve(T.all([[-9, -78, 1], [-25, -71], [-34, -57], [-36, -32], [-32, -5, 1], [2, 2], [35, -5, 1], [41, -30], [35, -57], [25, -71], [12, -78, 1], [2, -74]])), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.8, inside() {
        line(T.all([[4, -76], [10, -40], [8, 0]]), 2.4, t.dark); for (const y of [-62, -50, -38, -26, -14]) dot(T.p(12.5 - Math.abs(y + 32) * .06, y), 2, 2, 0, '#ffd23c');
        line(T.all([[-20, -26], [-8, -24]]), 2.6, t.dark); line(T.all([[-20, -52], [-10, -50]]), 2.6, t.dark); cel(poly(T.all([[-19, -53], [-12, -52], [-14, -62], [-17, -58]])), '#fff', '#cdb8a4', { off: 1, lw: 2 }); } });
      cel(curve(T.all([[-9, -80], [2, -75], [13, -80], [13, -71], [3, -67], [-10, -71]])), t.main, t.dark, { off: 2.6, hi: t.light, hiOff: 1.6, lw: 4 });
      // cauliflower leaves round the head, then face, then the cauliflower hair
      for (const [x, y, r, s] of [[-16, 4, -52, 1.5], [-20, -12, -84, 1.35], [20, -14, 52, 1.2]]) { const f = h.sub(x, y, r); cel(curve(f.all([[-6 * s, 8 * s], [-10 * s, -4 * s], [-6 * s, -18 * s], [2 * s, -26 * s, 1], [8 * s, -14 * s], [8 * s, 2 * s]])), '#6cc24a', '#2f8a3f', { off: 3, hi: '#c0ec8a', hiOff: 1.6, lw: 4 }); line(f.all([[0, 4 * s], [1, -18 * s]]), 1.6, '#c0ec8a'); }
      face(h, p, { ...C, pts: [[-13, -8], [-11, -18], [2, -22], [13, -17], [16, -6], [16, 1], [18, 7], [17, 14], [11, 20.6], [3, 21.6], [-6, 17.6], [-12, 9]], iris: ['#6d4a2c', '#2e1a10'], brow: '#fffbe8', bw: 0.01, nose: 'big', my: 15.6, inside: q => { fill(q([[-9, 6], [0, 5], [3, 10], [-3, 13]]), 'rgba(235,110,90,.35)'); } });
      { const st = p.eye, m = st === 'mad' ? 1.6 : -1, b = [[[-3.4, -6 - m], [3, -8.4], [9.4, -5.4 + m]], [[11, -5.4 + m], [17, -7 - m]]]; for (const v of b) { line(q(v), 7.6, INK); line(q(v), 4.6, '#fffbe8'); } }
      cel(curve(q([[-1, 14, 1], [4, 9.6], [10, 10.4], [15, 9], [20, 12.4], [22, 8, 1], [21, 15.4], [15, 15.6], [10.6, 13.6], [5, 16.6], [-1, 18], [-5, 13, 1]])), '#fffbe8', '#cdbb94', { off: 1.8, lw: 3.6 });
      cel(curve(q([[-15, 5], [-28, 0], [-28, -13], [-37, -22], [-29, -34], [-27, -47], [-13, -47], [-4, -57], [8, -51], [21, -52], [26, -41], [36, -34], [32, -21], [22, -12], [10, -15], [5, -11], [-1, -14], [-6, -9], [-10, -8], [-10, 0]])), '#fffbe8', '#d9cba0', { off: 5.4, hi: '#ffffff', hiOff: 2 });
      for (const [x, y] of [[-24, -28], [-12, -38], [2, -43], [17, -39], [-20, -13], [-9, -24], [4, -29], [18, -26], [-14, -4], [2, -17], [26, -28]]) line(q([[x - 4.4, y + 2], [x - 1.4, y - 2.6], [x + 3, y - 1.4], [x + 4.6, y + 2]]), 2, '#c9b987');
      arm(J.N);
    });
  }
};

/* ================= ARMY ================= */
const ARM = {
  ...HUM, hip: 118, sh: [20, -61], th: 57, sn: 53,
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#e0a173', sk: '#a96748' }, ol = '#8a9a5b', os = '#55633d', spots = ['#5f7043', '#b9b27a'];
    const camo = g => { for (let i = 0; i < 8; i++) { const s = .12 + i * .23, m = g.mid(Math.min(1.95, s)); dot([m[0] + (i % 2 ? 6 : -6), m[1] + (i % 3) * 2], 7, 3.6, i * 40, spots[i % 2]); } };
    person(ARM, p, (J, T, H, h) => {
      const q = a => h.all(a), A = J.N, f = frame(A.h[0], A.h[1], 90 - p.gn), g = a => f.all(a); farGrip(ARM, J, f.p(33, -1)); if (p.sal > 0) { const g = J.H.p(17, -26), r = ik(J.F.s, g, ARM.ua, ARM.fa, -1), k = p.sal; J.F.e = mid2(J.F.e, r.k, k); J.F.h = mid2(J.F.h, r.t, k); J.F.a = Math.atan2(J.F.h[0] - J.F.e[0], J.F.h[1] - J.F.e[1]) / RAD; }
      const leg = (l, far) => { trouser(l, [17, 13, 12], ol, os, far, { inside: camo, end: 1.62 }); shoe(l, 'boot', '#5b4636', '#33261f', '#2a2030', '#1c1426', far); const m = mid2(l.k, l.a, .06); cel(curve([[m[0] - 9, m[1] - 9], [m[0] + 13, m[1] - 9], [m[0] + 13, m[1] + 9], [m[0] - 7, m[1] + 9]]), dim(t.main, far), dim(t.dark, far), { off: 3, hi: far ? null : t.light, hiOff: 1.6, lw: 4 }); };
      const arm = (A, far) => sleeveArm(A, far, { skin: '#4b4a63', sk: '#2a2840', c: ol, cs: os, w: [14.5, 11.5, 9.5], end: 1.72, hand: far && p.sal > .5 ? 'palm' : 'fist', hd: far && p.sal > .5 ? undefined : p.gn - (far ? 70 : 60), inside: camo, cuff: far ? null : t.main });
      // big field pack with a bedroll and an aerial
      line(T.all([[-46, -72], [-58, -128]]), 6.4, INK); line(T.all([[-46, -72], [-58, -128]]), 2.6, '#9a9ac4'); { const a = T.p(-58, -130); dot(a, 6, 6, 0, INK); dot(a, 3.8, 3.8, 0, t.light); }
      cel(curve(T.all([[-14, -72], [-40, -80], [-60, -70], [-64, -40], [-58, -14], [-34, -10], [-14, -16]])), t.main, t.dark, { off: 6, hi: t.light, hiOff: 2.4 }); line(T.all([[-62, -50], [-40, -46], [-18, -50]]), 2.4, t.dark); cel(curve(T.all([[-56, -40], [-34, -38], [-34, -20], [-56, -22]])), t.main, t.dark, { off: 3, lw: 3.6 });
      cel(curve(T.all([[-58, -80], [-48, -92], [-20, -90], [-14, -80], [-22, -70], [-50, -71]])), '#c9b98a', '#8b7a55', { off: 4, hi: '#efe2b8', hiOff: 2 }); line(T.all([[-44, -91], [-43, -71]]), 3.4, '#5b4636'); line(T.all([[-26, -90], [-26, -71]]), 3.4, '#5b4636');
      leg(J.f, 1); leg(J.n);
      cel(curve(T.all([[-20, -14], [19, -14], [20, 4], [3, 10], [-21, 6]])), ol, os, { off: 4 });
      neckPiece(T, C, 7);
      cel(curve(T.all([[-20, -10, 1], [-24, -40], [-26, -60], [-19, -70], [-9, -76, 1], [12, -76, 1], [21, -69], [26, -58], [24, -38], [19, -10, 1]])), ol, os, { off: 6 });
      // padded vest in team colour
      cel(curve(T.all([[-20, -8, 1], [-23, -34], [-20, -60, 1], [-13, -74, 1], [-4, -70], [2, -64], [8, -70], [16, -74, 1], [20, -60, 1], [23, -34], [20, -8, 1], [0, -4]])), t.main, t.dark, { off: 6, hi: t.light, hiOff: 2.8, inside() { line(T.all([[-24, -44], [0, -41], [24, -44]]), 2, t.dark); } });
      for (const x of [-15, -2, 11]) { cel(curve(T.all([[x - 5, -32, 1], [x + 5.4, -32, 1], [x + 6, -15, 1], [x - 5.6, -15, 1]])), t.main, t.dark, { off: 3, lw: 3.6 }); line(T.all([[x - 5, -26], [x + 5.4, -26]]), 2, t.dark); }
      line(T.all([[-21, -8], [0, -4], [20, -8]]), 9, INK); line(T.all([[-21, -8], [0, -4], [20, -8]]), 5.4, '#5b4636');
      cel(curve(q([[-14, 6], [-16, -10], [0, -14], [-6, 4], [-10, 10]])), '#3a2b33', '#1f161d', { off: 2 });
      face(h, p, { ...C, iris: ['#6f9a4a', '#33501f'], brow: '#3a2b33', bw: 3.8, narrow: .3, smile: -.4, inside: q => { line(q([[-3, 7.6], [5, 8.6]]), 2.6, t.dark); line(q([[-3, 11], [4, 11.6]]), 2.6, t.dark); } });
      line(q([[-9, -2], [-5, 12], [3, 21]]), 2.6, '#5b4636');
      // helmet with a wide team stripe
      cel(curve(q([[-25, 0, 1], [-26, -15], [-17, -31], [0, -38], [16, -32], [23, -17], [29, -8, 1], [8, -9], [-8, -5], [-11, 2, 1]])), t.main, t.dark, { off: 5.4, hi: t.light, hiOff: 2.8, inside() { fill(q([[-28, -13], [26, -21], [28, -14], [-28, -5]]), '#fff', 1); } });
      line(q([[-25, 0], [-11, 2], [-8, -5.4], [8, -9.4], [29, -8]]), 2.4);
      for (const [x, y, a] of [[-12, -30, -30], [-3, -36, 6], [8, -34, 34]]) { const f = h.sub(x, y, a); cel(curve(f.all([[0, 5, 1], [-6, -5], [0, -18, 1], [6, -5]])), '#7fb04a', '#3f7a35', { off: 2, lw: 3.8, hi: '#bfe07f', hiOff: 1.3 }); }
      // rifle
      arm(J.F, 1);
      cel(poly(g([[-34, -2], [-10, -5], [-8, 5], [-32, 13]])), '#6b4a34', '#3f2a22', { off: 2.4, hi: '#a67a55', hiOff: 1.6 });
      cel(curve(g([[13, 3, 1], [22, 3, 1], [25, 20, 1], [15, 22, 1]])), '#4b4a63', '#25233a', { off: 2 });
      cel(poly(g([[-12, -9], [38, -9], [38, 3], [-6, 5]])), '#5c5b7c', '#2f2d47', { off: 2.6, hi: '#9a9ac4', hiOff: 1.8 });
      cel(poly(g([[38, -7], [86, -6], [86, -1], [38, 1]])), '#4b4a63', '#25233a', { off: 1.6 }); cel(poly(g([[80, -8.8], [90, -8.8], [90, 1.4], [80, 1.4]])), '#4b4a63', '#25233a', { off: 1.6, lw: 4 });
      cel(poly(g([[0, -17], [20, -17], [20, -10], [0, -10]])), '#4b4a63', '#25233a', { off: 1.6, lw: 4 }); line(g([[28, -4], [36, -4]]), 3.4, t.light, 1);
      arm(J.N);
    });
  }
};

/* ================= SINGHOM ================= */
const SIN = {
  ...HUM, hip: 132, neck: [3, -90], sh: [38, -73], ua: 43, fa: 39, hw: 14, th: 64, sn: 59,
  tip(p) { const J = solve(SIN, p), m = rootMap(SIN, p), d = dir(J.N.a); return [m([J.N.h[0] + d[0] * 32, J.N.h[1] + d[1] * 32]), m([J.N.h[0] - d[0] * 14, J.N.h[1] - d[1] * 14])]; },
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#c98654', sk: '#8f5135' }, kh = '#d9b275', ks = '#9d7345';
    person(SIN, p, (J, T, H, h) => {
      const q = a => h.all(a);
      const leg = (l, far) => { trouser(l, [23, 17, 14], kh, ks, far, { inside: g => { const o = []; for (let i = 0; i < 9; i++) o.push(g.mid(i * .23)); line(o, 1.8, ks); } }); shoe(l, 'dress', '#7a3d25', '#46201a', '#2a2030', '#1c1426', far); };
      const arm = (A, far) => { sleeveArm(A, far, { ...C, c: kh, cs: ks, w: [23, 20, 19], m: [18, 14, 9.6], end: .82, hs: far ? 1.4 : 1.45 * p.big, hand: (far ? p.fo : p.no) ? 'palm' : 'fist', cuff: t.main }); if (far) { const m = mid2(A.e, A.h, .84), n = dir(A.a + 90); line([[m[0] - n[0] * 9, m[1] - n[1] * 9], [m[0] + n[0] * 9, m[1] + n[1] * 9]], 9, INK, 1); line([[m[0] - n[0] * 8, m[1] - n[1] * 8], [m[0] + n[0] * 8, m[1] + n[1] * 8]], 5.4, '#f2b93b', 1); } };
      arm(J.F, 1); leg(J.f, 1);
      cel(curve(T.all([[-22, -14], [21, -14], [22, 5], [4, 12], [-23, 8]])), kh, ks, { off: 4 }); leg(J.n);
      cel(poly(T.all([[-12, -70], [15, -70], [14, -98], [-11, -98]])), C.sk, dim(C.sk, 1, .2), { off: 0, lw: 4 });
      const chest = [[-23, -12, 1], [-28, -30], [-44, -56], [-46, -74], [-33, -87], [-11, -94, 1], [2, -82], [15, -94, 1], [36, -86], [48, -72], [46, -54], [30, -30], [24, -12, 1], [0, -8]];
      cel(curve(T.all(chest)), kh, ks, { off: 7, hi: '#fff0c8', hiOff: 2.6 });
      // team vest over the khaki
      cel(curve(T.all([[-23, -10, 1], [-28, -30], [-42, -53], [-36, -72, 1], [-22, -90, 1], [-8, -86], [2, -66], [12, -86], [24, -90, 1], [37, -72, 1], [44, -52], [30, -30], [24, -10, 1], [0, -6]])), t.main, t.dark, { off: 7, hi: t.light, hiOff: 2.8, inside() {
        line(T.all([[2, -60], [2, -8]]), 2.2, t.dark); line(T.all([[-44, -38], [0, -33], [46, -38]]), 6.4, '#fff'); line(T.all([[-24, -46], [-8, -42]]), 2, t.dark); } });
      { const s = [], o = T.sub(21, -58, 0); for (let i = 0; i < 12; i++) { const r = i % 2 ? 6 : 12; s.push(o.p(Math.sin(i * 30 * RAD) * r, -Math.cos(i * 30 * RAD) * r)); } line([...s, s[0]], 4.4, INK, 1); fill(s, '#ffd23c', 1); dot(o.p(0, 0), 3, 3, 0, '#fff'); }
      cel(poly(T.all([[-11, -95], [0, -86], [-6, -75], [-18, -86]])), kh, ks, { off: 2, lw: 4 }); cel(poly(T.all([[15, -95], [5, -86], [11, -75], [22, -86]])), kh, ks, { off: 2, lw: 4 });
      line(T.all([[-22, -8], [0, -4], [21, -8]]), 12, INK); line(T.all([[-22, -8], [0, -4], [21, -8]]), 8, '#7a3d25'); cel(curve(T.all([[-3, -11], [11, -11], [11, 2], [-3, 2]])), '#f2b93b', '#b0701f', { off: 2, lw: 3.6 });
      cel(curve(q([[-14, 8], [-18, -8], [0, -14], [-6, 6], [-10, 11]])), '#231b28', '#120d16', { off: 2 });
      face(h, p, { ...C, pts: [[-13, -8], [-11, -19], [2, -23], [13.4, -18], [16, -7], [15.6, 0], [17.6, 5], [17.4, 14], [13.4, 22], [4, 23.6], [-6, 18.6], [-12, 9]], iris: ['#6d4a2c', '#2e1a10'], brow: '#231b28', bw: 5, narrow: .4, my: 16.6, smile: -1, by: p.gl ? -1 : 0, noeyes: p.gl > .5 });
      if (p.gl > .5) shades(h, '#241d3a', '#f2b93b', 1);
      cel(curve(q([[-3, 13.4], [3, 8.6], [9.6, 10], [15, 8.6], [21, 12.6], [25, 6, 1], [23, 16], [14.6, 16.4], [9.8, 14.4], [4, 17.6], [-4, 18.4], [-8, 9, 1]])), '#231b28', '#120d16', { off: 1.4, lw: 3, hi: '#5d5478', hiOff: 1.2 });
      // police cap in team colour
      cel(curve(q([[-18, -10, 1], [-32, -22], [-25, -36], [2, -42], [27, -39], [37, -26], [19, -14, 1], [0, -12]])), t.main, t.dark, { off: 5, hi: t.light, hiOff: 2.6 });
      cel(curve(q([[-17, -14, 1], [0, -17], [18, -19, 1], [18.6, -11, 1], [0, -8.6], [-17, -5, 1]])), '#2a2438', '#17121f', { off: 1.6, lw: 4 });
      cel(curve(q([[2, -11, 1], [18, -13.4], [28, -8], [29, -4.4], [17, -6], [3, -6, 1]])), '#2a2438', '#17121f', { off: 1.6, lw: 4, hi: '#7a7a99', hiOff: 1.4 });
      { const o = h.sub(11, -23, 0), s = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 6.6; s.push(o.p(Math.sin(i * 36 * RAD) * r, -Math.cos(i * 36 * RAD) * r)); } line([...s, s[0]], 3.4, INK, 1); fill(s, '#ffd23c', 1); }
      arm(J.N);
    });
  }
};

/* ================= DHURONDAR ================= */
const DHU = {
  ...HUM, hip: 128, sh: [20, -62], th: 62, sn: 58, ua: 38, fa: 35,
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#dba274', sk: '#a0623f' }, hair = '#2b2130', hs = '#140f19', blk = '#3a3548', bs = '#1f1b2b', coat = t.main, cs = t.dark, lin = dim(t.dark, 1, .45);
    person(DHU, p, (J, T, H, h) => {
      const q = a => h.all(a), fl = p.wv, drop = 1 - .48 * clamp((p.hy - 14) / 50, 0, 1);
      const leg = (l, far) => { trouser(l, [15, 11.5, 10], blk, bs, far, { end: 1.6 }); shoe(l, 'boot', '#5a4038', '#33221f', '#1c1426', '#1c1426', far); };
      const arm = (A, far) => sleeveArm(A, far, { ...C, c: coat, cs, hi: t.light, w: [15, 11.5, 11], end: 1.76, hand: 'fist', hd: far ? undefined : p.gn - 20, cuff: t.light, prop: far ? null : a => {
        const f = frame(a[0], a[1], 90 - p.gn), g = v => f.all(v);
        cel(poly(g([[-7, -4], [6, -4], [3, 15], [-9, 15]])), '#7b5136', '#46291f', { off: 2, lw: 4 }); cel(poly(g([[-9, -14], [38, -14], [38, -3], [-7, -2]])), '#e3e8f5', '#8d92b0', { off: 2.6, hi: '#fff', hiOff: 1.6 }); line(g([[-2, -8], [30, -8]]), 1.5, '#767b9c'); line(g([[6, -2], [13, 5], [6, 8]]), 2.6); } });
      ribbon(T.p(-9, -10), 108 * drop, 36, 78, fl * .55, ph + .8, lin, dim(lin), { amp: 7, hang: -7, back: -84, notch: 0, lw: 4.6 });
      arm(J.F, 1); leg(J.f, 1); leg(J.n); neckPiece(T, C, 8);
      cel(curve(T.all([[-18, -8, 1], [-20, -60], [-9, -76, 1], [3, -58], [13, -76, 1], [20, -60], [18, -8, 1], [0, -4]])), blk, bs, { off: 5, inside() { fill(T.all([[-8, -80], [12, -80], [3, -54]]), C.sk, 1); } });
      line(T.all([[-7, -70], [3, -48], [12, -70]]), 4.6, INK); line(T.all([[-7, -70], [3, -48], [12, -70]]), 2.4, '#ffd23c'); dot(T.p(3, -46), 4.6, 4.6, 0, INK); dot(T.p(3, -46), 3, 3, 0, '#ffd23c');
      line(T.all([[-19, -8], [0, -4], [19, -8]]), 9, INK); line(T.all([[-19, -8], [0, -4], [19, -8]]), 5.4, '#7b5136'); cel(curve(T.all([[-1, -10], [9, -10], [9, 0], [-1, 0]])), '#e3e8f5', '#8d92b0', { off: 1.6, lw: 3.4 });
      // long leather coat, open at the front
      ribbon(T.p(-15, -12), 104 * drop, 30, 52, fl * .5, ph, coat, cs, { amp: 6, hang: -3, back: -76, hi: t.light, hiOff: 2.6 });
      ribbon(T.p(18, -12), 98 * drop, 14, 28, fl * .34, ph + 1.6, coat, cs, { amp: 6, hang: 8, back: -60, hi: t.light, hiOff: 1.8 });
      cel(curve(T.all([[-10, -78, 1], [-23, -71], [-28, -60], [-27, -34], [-28, -6, 1], [-4, -4, 1], [-6, -30], [-2, -48, 1]])), coat, cs, { off: 6, hi: t.light, hiOff: 2.8 });
      cel(curve(T.all([[13, -78, 1], [23, -71], [28, -58], [25, -34], [26, -6, 1], [13, -6, 1], [14, -30], [9, -50, 1]])), coat, cs, { off: 4, hi: t.light, hiOff: 2 });
      arm(J.N);
      // shaggy black fur collar
      cel(curve(T.all([[-14, -88], [-26, -92, 1], [-27, -82], [-42, -80, 1], [-34, -70], [-44, -60, 1], [-31, -57], [-32, -46, 1], [-20, -51], [-13, -40, 1], [-8, -54], [0, -66], [10, -56], [16, -40, 1], [22, -52], [33, -48, 1], [32, -58], [42, -62, 1], [33, -71], [38, -81, 1], [26, -82], [20, -90, 1], [12, -80], [0, -74]])), '#4a4260', '#231d33', { off: 5, hi: '#9187b5', hiOff: 2.4 });
      // long loose hair and a full beard
      for (const [x, y, L, w, k] of [[-14, -18, 74, 24, 26], [-14, -6, 78, 24, 12], [-9, 4, 64, 22, 0]]) ribbon(h.p(x, y), L, w, 6, .06 + fl * .62, ph + k * .08, hair, hs, { amp: 16, hang: -k - 4, back: -80 - k * .6, hi: '#6d5f9a', hiOff: 2.2, lw: 4.2 });
      face(h, p, { ...C, iris: ['#9a7a3c', '#4a3212'], brow: hair, bw: 4.4, narrow: .6, my: 13.6, smile: 1, bm: .6, inside: q => { fill(q([[-14, 0], [-8, 1], [-5, 8], [2, 9.6], [8, 9], [14, 8.4], [19, 8], [18, 28], [-14, 28]]), hair); fill(q([[4.4, 12], [8.6, 12.6], [13, 11.6], [11.6, 15.6], [6, 16]]), C.sk); } });
      line(q([[-3, 10], [-2, 16], [3, 21]]), 1.6, '#5d5478'); line(q([[-6, 7], [-6, 13]]), 1.6, '#5d5478'); line(q([[-1, -9], [2.6, -2]]), 2, '#a0523f');
      cel(curve(q([[-10, 26, 1], [-17, 16], [-20, 2], [-21, -12], [-13, -25], [2, -30], [14, -25], [18, -14], [15, -5, 1], [12, -14], [6, -19], [-2, -14], [-7, -3], [-8, 8], [-6, 18]])), hair, hs, { off: 4.6, hi: '#6d5f9a', hiOff: 2.6 });
      line(q([[-15, 8], [-14, -10], [-4, -22]]), 2, '#6d5f9a'); line(q([[-11, 14], [-11, -4], [-2, -17]]), 1.6, '#6d5f9a');
      cel(curve(q([[-19, -14, 1], [-2, -19], [16, -17, 1], [17, -11, 1], [0, -13], [-19, -8, 1]])), t.main, t.dark, { off: 1.8, hi: t.light, hiOff: 1.4, lw: 3.8 });
    });
  }
};

/* ================= SELMON BOI ================= */
const SEL = {
  ...HUM, hip: 112, neck: [2, -80], sh: [37, -65], ua: 40, fa: 36, hw: 12, th: 54, sn: 51,
  tip(p) { const far = p.useF > .5, J = solve(SEL, p), m = rootMap(SEL, p), A = far ? J.F : J.N, d = dir(A.a); return [m([A.h[0] + d[0] * 16, A.h[1] + d[1] * 16]), m([A.h[0] - d[0] * 12 + 4, A.h[1] - d[1] * 12 + 10])]; },
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#e2a06c', sk: '#a9623f' }, hair = '#2a1f2b', hs = '#130d15', den = t.main, ds = t.dark, rage = p.rg > .5;
    person(SEL, p, (J, T, H, h) => {
      const q = a => h.all(a);
      const leg = (l, far) => { trouser(l, [18, 13, 10], den, ds, far, { hi: t.light, inside: g => { const o = []; for (let i = 0; i < 10; i++) { const m = g.mid(i * .2); o.push([m[0] - 7, m[1]]); } line(o, 5, '#fff'); } }); shoe(l, 'boot', '#8a5a3a', '#543220', '#2a2030', '#1c1426', far); };
      const arm = (A, far) => {
        const sk = dim(C.skin, far), ss = dim(C.sk, far), hi = far ? null : '#ffd3a6';
        limb(A.s, A.e, A.h, [[0, 20, 20], [.5, 21.5, 18], [.95, 12.4, 12.4], [1.3, 16.5, 15.4], [2, 9, 9]], sk, ss, { off: 6, cap1: 0, hi, hiOff: 2.4 });
        const u = dir(p[far ? 'b1' : 'a1']), n = [u[1], -u[0]]; line([[A.s[0] + u[0] * 19 - n[0] * 2, A.s[1] + u[1] * 19 - n[1] * 2], [A.s[0] + u[0] * 29 - n[0] * 7, A.s[1] + u[1] * 29 - n[1] * 7]], 1.8, dim('#8f4c3c', far));
        if (!far) { const m = mid2(A.e, A.h, .85), v = dir(A.a + 90), w = dir(A.a); line([[m[0] - v[0] * 8.6, m[1] - v[1] * 8.6], [m[0] + v[0] * 8.6, m[1] + v[1] * 8.6]], 9, INK, 1); line([[m[0] - v[0] * 8, m[1] - v[1] * 8], [m[0] + v[0] * 8, m[1] + v[1] * 8]], 5.2, '#eef3fb', 1); dot([m[0] + v[0] * 2, m[1] + v[1] * 2], 6.6, 5.4, -A.a, INK); dot([m[0] + v[0] * 2, m[1] + v[1] * 2], 4.8, 3.8, -A.a, '#31d6c8'); dot([m[0] + v[0] * 3 + w[0], m[1] + v[1] * 3 + w[1]], 1.4, 1, 0, '#fff'); }
        fist(A.h, A.a, sk, ss, { s: 1.4 });
      };
      arm(J.F, 1); leg(J.f, 1);
      cel(curve(T.all([[-20, -14], [19, -14], [20, 5], [4, 12], [-21, 8]])), den, ds, { off: 5 }); leg(J.n);
      line(T.all([[-20, -8], [0, -4], [19, -8]]), 11, INK); line(T.all([[-20, -8], [0, -4], [19, -8]]), 7, '#5a3626'); cel(curve(T.all([[-3, -13], [13, -13], [14, 3], [-3, 3]])), '#ffd23c', '#b0701f', { off: 2.4, lw: 4, hi: '#fff3a8', hiOff: 1.6 }); { const o = T.sub(5.4, -5, 0), s = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.2 : 5; s.push(o.p(Math.sin(i * 36 * RAD) * r, -Math.cos(i * 36 * RAD) * r)); } fill(s, '#fff', 1); }
      cel(poly(T.all([[-11, -66], [13, -66], [12, -92], [-10, -92]])), C.sk, dim(C.sk, 1, .2), { off: 0, lw: 4 });
      const chest = [[-17, -13, 1], [-21, -30], [-38, -50], [-43, -68], [-31, -79], [-11, -84, 1], [2, -76], [13, -84, 1], [33, -79], [45, -66], [42, -48], [23, -30], [18, -13, 1], [0, -9]];
      cel(curve(T.all(chest)), C.skin, C.sk, { off: 8, hi: '#ffd3a6', hiOff: 2.8, inside() { const c = '#8f4c3c'; line(T.all([[-34, -50], [-16, -41], [3, -47], [22, -41], [39, -50]]), 2.6, c); line(T.all([[3, -70], [3, -14]]), 2, c); for (const y of [-32, -23]) { line(T.all([[-12, y], [0, y + 1.6]]), 2, c); line(T.all([[6, y + 1.6], [17, y]]), 2, c); } } });
      if (!rage) { // sleeveless vest, always open
        cel(curve(T.all([[-9, -83, 1], [-25, -81, 1], [-38, -68, 1], [-35, -48], [-22, -30], [-20, -8, 1], [-9, -7, 1], [-13, -34], [-19, -56]])), t.main, t.dark, { off: 5, hi: t.light, hiOff: 2.6 });
        cel(curve(T.all([[12, -83, 1], [27, -81, 1], [41, -67, 1], [38, -47], [25, -30], [21, -8, 1], [14, -7, 1], [18, -34], [25, -56]])), t.main, t.dark, { off: 4, hi: t.light, hiOff: 2 });
      } else ribbon(T.p(-16, -8), 46, 16, 20, p.wv * .6, ph, t.main, t.dark, { amp: 14, hang: -8, back: -70, notch: 1, hi: t.light, hiOff: 2 });
      line(T.all([[-9, -82], [3, -58], [12, -82]]), 5, INK); line(T.all([[-9, -82], [3, -58], [12, -82]]), 2.6, '#e3e6f2'); dot(T.p(3, -57), 5, 5, 0, INK); dot(T.p(3, -57), 3.2, 3.2, 0, '#e3e6f2');
      // head: clean shaven, tall quiff
      cel(curve(q([[-13, 6], [-18, -6], [-14, -18], [0, -18], [-6, 2], [-10, 9]])), hair, hs, { off: 2 });
      face(h, p, { ...C, pts: [[-13, -8], [-11, -19], [2, -23], [13.4, -18], [15.8, -7], [15.2, 0], [17, 5], [17, 13], [13, 21], [5, 23], [-5, 18], [-11.4, 9]], iris: ['#b0793c', '#5a3514'], brow: hair, bw: 4.6, narrow: .35, my: 13.6, smile: 2, inside: q => fill(q([[-10, 11], [-2, 13.6], [4, 19], [14, 18], [18, 26], [-10, 27]]), mix(C.skin, C.sk, .5)) });
      cel(curve(q([[-13, 5, 1], [-20, -5], [-21, -20], [-14, -34], [0, -47], [18, -52], [32, -44], [29, -34, 1], [23, -25], [14, -16], [5, -15], [-3, -12], [-7, -4], [-8, 4, 1], [-10, -2]])), hair, hs, { off: 5, hi: '#7a5f8e', hiOff: 2.8 });
      line(q([[-13, -17], [-3, -31], [21, -42]]), 2, '#7a5f8e'); line(q([[-7, -13], [3, -22], [17, -27]]), 1.8, '#7a5f8e');
      if (rage && p.eye !== 'ko') for (const s of [0, 1]) { const o = h.p(-8 - s * 5, -8 + s * 6); line([[o[0] - 2, o[1]], [o[0] - 7, o[1] - 5]], 3, '#ff5f4b'); }
      arm(J.N);
    });
  }
};

/* ================= GOSSIP GIRL ================= */
function phone(h, a, t, on) {
  const f = frame(h[0], h[1], 180 - a), q = v => f.all(v.map(z => [z[0] * 1.5, z[1] * 1.5, z[2]]));
  cel(curve(q([[-9, 6, 1], [9, 6, 1], [9.6, -25, 1], [-9.6, -25, 1]])), t.light, t.main, { off: 2, lw: 4.4 });
  fill(q([[-6.8, 3], [6.8, 3], [7.2, -22], [-7.2, -22]]), on ? '#fff' : '#2c2848', 1);
  if (on) { fill(q([[-5, -18], [3, -18], [3, -13], [-5, -13]]), '#ff8fc0', 1); fill(q([[-2, -10], [5, -10], [5, -5], [-2, -5]]), '#8fd0ff', 1); } else line(q([[-4, -6], [4, -18]]), 1.6, '#6d68a0');
}
const GOS = {
  ...HUM, hip: 96, neck: [1, -62], sh: [14, -53], ua: 30, fa: 28, hw: 7, th: 46, sn: 43,
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#f6cba6', sk: '#d18d74' }, hair = '#a5522f', hs = '#6a2b22', hh = '#f0a066';
    person(GOS, p, (J, T, H, h) => {
      const q = a => h.all(a), fl = p.wv;
      const leg = (l, far) => { trouser(l, [12.5, 9, 7], '#4a4366', '#2a2542', far, { end: 1.7 }); shoe(l, 'boot', '#ffffff', '#b9b3cf', t.main, t.dark, far); };
      const arm = (A, far) => sleeveArm(A, far, { ...C, c: t.main, cs: t.dark, hi: t.light, w: [11.5, 9.5, 11], end: 1.72, hs: .92, hand: far ? (p.fo ? 'palm' : 'fist') : 'fist', hd: far ? undefined : p.mc - 90, prop: far || p.nop ? null : a => phone(a, p.mc, t, 1), cuff: '#fff' });
      ribbon(h.p(-12, -4), 78, 36, 14, .06 + fl * .6, ph, hair, hs, { amp: 12, hang: -10, back: -84, hi: hh, hiOff: 2.4 });
      ribbon(h.p(-16, -6), 62, 24, 8, .16 + fl * .6, ph + 1.1, hair, hs, { amp: 15, hang: -18, back: -90, hi: hh, hiOff: 2 });
      arm(J.F, 1); leg(J.f, 1); leg(J.n);
      // pleated skirt to the knee
      const kn = mid2(J.n.h, J.n.k, .8), kf = mid2(J.f.h, J.f.k, .8), L = kn[0] < kf[0] ? [kn, kf] : [kf, kn];
      const hem = [[L[0][0] - 30 - fl * 6, L[0][1] - 1], [L[0][0] - 11, L[0][1] + 6], [(L[0][0] + L[1][0]) / 2 + 2, (L[0][1] + L[1][1]) / 2 + 7], [L[1][0] + 13, L[1][1] + 6], [L[1][0] + 28, L[1][1] - 2]], top = T.all([[-13, -14], [-6, -12], [1, -11], [8, -12], [14, -14]]);
      cel(curve([[...top[0], 1], [...hem[0], 1], hem[1], hem[2], hem[3], [...hem[4], 1], [...top[4], 1]]), '#fff', '#b9b3cf', { off: 5, inside() { for (const i of [1, 2, 3]) line([top[i], hem[i]], 2, '#a29bbd'); line(hem.map(a => [a[0], a[1] - 7]), 4, t.main); } });
      neckPiece(T, C, 5.6);
      cel(curve(T.all([[-14, -10, 1], [-15, -26], [-20, -42], [-20, -55], [-14, -63], [-6, -69, 1], [2, -65], [9, -69, 1], [16, -63], [21, -53], [21, -42], [15, -26], [15, -10, 1], [0, -7]])), t.main, t.dark, { off: 6, hi: t.light, hiOff: 2.6, inside() { line(T.all([[-16, -12], [0, -8], [17, -12]]), 5, t.dark);
        const o = T.sub(4, -38, 0); fill(o.all([[0, 8, 1], [-9, -1], [-7, -8], [0, -4, 1], [7, -8], [9, -1]]), '#fff'); } });
      cel(curve(T.all([[-10, -70], [1, -64], [12, -70], [13, -62], [2, -56], [-12, -62]])), '#fff', '#b9b3cf', { off: 2, lw: 4 });
      cel(curve(q([[-18, 14], [-21, -6], [-14, -22], [0, -26], [2, -8], [-6, 10], [-10, 20]])), hair, hs, { off: 4 });
      face(h, p, { ...C, pts: FEM, iris: ['#58b96a', '#1f5a3a'], brow: hs, bw: 2.4, ew: 10.4, eh: 9.6, lash: 1, lip: '#e8587a', smile: 1.2, nose: 'dot', by: -1.8, my: 12.6, inside: q => { dot(h.p(-1, 8), 4.2, 2.4, h.deg, 'rgba(255,105,120,.5)'); dot(h.p(13, 8), 2.4, 2, h.deg, 'rgba(255,105,120,.5)'); } });
      cel(curve(q([[-9, 24, 1], [-17, 16], [-21, 2], [-20, -14], [-11, -26], [2, -30], [14, -25], [18, -14], [17, -2, 1], [13, -9], [7, -18], [2, -10], [-5, -6], [-8, 2], [-7, 14]])), hair, hs, { off: 4.6, hi: hh, hiOff: 2.6 });
      line(q([[-15, 8], [-15, -8], [-5, -22]]), 2, hh); line(q([[-11, 14], [-11.4, 0], [-4, -13]]), 1.6, hh);
      cel(curve(q([[-19, -18, 1], [-6, -29], [4, -31.6, 1], [6, -25.6, 1], [-4, -23], [-15, -12, 1]])), t.main, t.dark, { off: 2, hi: t.light, hiOff: 1.6, lw: 4 });
      for (const k of [-1, 1]) cel(curve(h.sub(-9, -28, -34).all([[0, 0, 1], [k * 15, -18], [k * 29, -15], [k * 28, 9], [k * 14, 11]])), t.main, t.dark, { off: 2.6, hi: t.light, hiOff: 1.8, lw: 4 }); dot(h.p(-9, -28), 8, 8, 0, INK); dot(h.p(-9, -28), 5.6, 5.6, 0, t.light);
      arm(J.N);
    });
  }
};

/* ================= BADDIE ================= */
const BAD = {
  ...HUM, hip: 136, neck: [1, -70], sh: [23, -58], ua: 35, fa: 32, hw: 8, th: 65, sn: 62,
  bag(J, p) { const d = dir(p.bg), h = J.N.h; return [h[0] + d[0] * p.bl, h[1] + d[1] * p.bl]; },
  tip(p) { const J = solve(BAD, p), m = rootMap(BAD, p), d = dir(p.bg), h = J.N.h; return [m([h[0] + d[0] * (p.bl + 34), h[1] + d[1] * (p.bl + 34)]), m([h[0] + d[0] * (p.bl - 4), h[1] + d[1] * (p.bl - 4)])]; },
  draw(p, team, ph) {
    const t = TEAMS[team], C = { skin: '#b9764a', sk: '#7f452f' }, hair = '#33203f', hs = '#180d20', hh = '#9a5fc0', gold = '#ffd23c', gd = '#d98a1e', blk = '#a04fc4', bs = '#5d2a85';
    person(BAD, p, (J, T, H, h) => {
      const q = a => h.all(a), fl = p.wv;
      const leg = (l, far) => { trouser(l, [15, 10, 7.6], blk, bs, far, { end: 1.6, hi: '#d79af0' }); shoe(l, 'heel', t.main, t.dark, '#fff', '#b9b3cf', far); };
      const puff = g => { for (const s of [.32, .68, 1.04, 1.4]) { const m = g.mid(s), e = g.mid(s + .04), L = Math.hypot(e[0] - m[0], e[1] - m[1]) || 1, n = [(e[1] - m[1]) / L, -(e[0] - m[0]) / L], r = g.rad(s, 1); line([[m[0] + n[0] * r, m[1] + n[1] * r], [m[0] + (e[0] - m[0]) / L * 4, m[1] + (e[1] - m[1]) / L * 4], [m[0] - n[0] * r, m[1] - n[1] * r]], 2.4, t.dark); } };
      const arm = (A, far) => sleeveArm(A, far, { ...C, c: t.main, cs: t.dark, hi: t.light, w: [21, 19, 15], end: 1.7, hs: 1, hand: far && p.fo ? 'palm' : 'fist', cuff: '#fff', inside: puff });
      const bag = () => { const b = BAD.bag(J, p), f = frame(b[0], b[1], -p.bg), g = a => f.all(a.map(z => [z[0] * 1.3, z[1] * 1.3, z[2]])); for (const k of [-1, 1]) { line([J.N.h, g([[k * 13, -2]])[0]], 5.4, INK, 1); line([J.N.h, g([[k * 13, -2]])[0]], 2.4, '#fff3a8', 1); }
        cel(curve(g([[-16, -4, 1], [16, -4, 1], [22, 18], [19, 27], [0, 29], [-19, 27], [-22, 18]])), gold, gd, { off: 5, hi: '#fff3a8', hiOff: 2.6 }); cel(curve(g([[-17, -5, 1], [17, -5, 1], [18, 6], [0, 14], [-18, 6]])), gold, gd, { off: 3, lw: 4 }); dot(f.p(0, 14), 6.4, 6.4, 0, INK); dot(f.p(0, 14), 4.2, 4.2, 0, '#fff'); };
      // very long high ponytail
      const k = h.p(-14, -26), down = clamp(-p.rr / 84, 0, 1); ribbon(k, 132, 34, 5, .12 + fl * .72, ph, hair, hs, { amp: lerp(15, 5, down), hang: lerp(-20, -172, down), back: lerp(-98, -172, down), hi: hh, hiOff: 2.6, leaf: 1 });
      arm(J.F, 1); leg(J.f, 1);
      cel(curve(T.all([[-16, -18], [16, -18], [18, 4], [3, 10], [-18, 7]])), blk, bs, { off: 4 }); leg(J.n);
      neckPiece(T, C, 5.6);
      cel(curve(T.all([[-14, -8, 1], [-13, -60], [14, -60], [15, -8, 1]])), '#fff', '#b9b3cf', { off: 4 }); line(T.all([[-16, -8], [0, -5], [16, -8]]), 8, INK); line(T.all([[-16, -8], [0, -5], [16, -8]]), 4.6, gold);
      // puffer jacket in team colour, zipped open
      cel(curve(T.all([[-6, -74, 1], [-26, -69], [-36, -54], [-36, -34], [-31, -12, 1], [-12, -7], [0, -9, 1], [-1, -34], [2, -56, 1]])), t.main, t.dark, { off: 6, hi: t.light, hiOff: 3, inside() { for (const y of [-52, -38, -24]) line(T.all([[-38, y - 2], [-17, y + 3], [3, y]]), 2.6, t.dark); } });
      cel(curve(T.all([[11, -74, 1], [26, -69], [36, -54], [35, -34], [30, -12, 1], [16, -7], [9, -9, 1], [10, -34], [8, -56, 1]])), t.main, t.dark, { off: 4, hi: t.light, hiOff: 2.2, inside() { for (const y of [-52, -38, -24]) line(T.all([[8, y], [21, y + 3], [38, y - 2]]), 2.6, t.dark); } });
      cel(curve(T.all([[-15, -74], [-4, -66], [4, -62], [12, -67], [19, -74], [21, -66], [10, -57], [3, -53], [-8, -58], [-19, -66]])), '#fff', '#b9b3cf', { off: 3, lw: 4.2 });
      cel(curve(q([[-15, 6], [-18, -8], [-13, -20], [0, -20], [-6, 2], [-10, 9]])), hair, hs, { off: 2 });
      face(h, p, { ...C, pts: FEM, iris: ['#d98a3c', '#6d3514'], brow: hs, bw: 3, ew: 9.6, eh: 7.4, lash: 1, narrow: .5, lip: '#ff4f86', smile: 1.8, nose: 'dot', bm: .8, my: 12.4 });
      cel(curve(q([[-10, 7, 1], [-17, -2], [-19, -14], [-15, -26], [-2, -29], [11, -26], [16, -15], [14.6, -5, 1], [10, -14], [2, -16], [-6, -10], [-8, -1]])), hair, hs, { off: 4.4, hi: hh, hiOff: 2.6 });
      line(q([[-9, -6], [-10, -18], [-14, -25]]), 1.8, hh); line(q([[2, -18], [-6, -22], [-13, -26]]), 1.8, hh);
      cel(curve(q([[-19, -31], [-11, -34], [-6, -27], [-11, -20], [-18, -22]])), t.main, t.dark, { off: 2.4, hi: t.light, hiOff: 1.8, lw: 4 });
      { const o = h.p(-10, 13), c = G.c; for (const [w, col] of [[5.4, INK], [2.6, gold]]) { c.beginPath(); c.arc(o[0], o[1], 5.6, 0, 7); c.strokeStyle = col; c.lineWidth = w * G.lw; c.stroke(); } }
      if (p.gl > .5) shades(h, t.dark, '#fff', .4); else shades(h.sub(-1, -17, -8), t.dark, '#fff', 0, .94);
      bag(); arm(J.N);
    });
  }
};

/* ================= CLIPS ================= */
const HB = { ...ROOT, a1: -8, a2: 62, b1: 22, b2: 74, nx: -19, fx: 19, hy: 5, to: 2, no: 0, fo: 0, gl: 0 };
const tipOf = id => (clip, t) => CHAR[id].S.tip(CHAR[id].clips[clip].pose(t));
// Shared walk. o: S reach, lift, hy, to, arm swing sw; more(p, u, s) changes the pose per character.
function walk(base, dur, o) {
  const S = o.S || 38; return { dur, loop: 1, k: 1, pose(t) { const u = t / dur, n = step(u, S, o.lift || 14), f = step(u + .5, S, o.lift || 14), s = cs(u), w = o.sw ?? 28; const p = { ...base, nx: n[0] - 3, ny: n[1], nr: n[2], fx: f[0] + 3, fy: f[1], fr: f[2], hy: (o.hy ?? 8) + cs(u * 2 - .06) * (o.bob ?? 3.4), hx: 2, to: (o.to ?? 6) + cs(u * 2) * 1.4, tw: -s * (o.tw ?? 6), a1: -s * w - 4, a2: 46 - s * 12, b1: s * w + 6, b2: 50 + s * 12, hd: 1 + sn(u * 2) * 1.5, rr: sn(u) * (o.roll ?? 1.2), wv: o.wv ?? .8, eye: 'mad' }; if (o.more) o.more(p, u, s); return p; }, ev: [[.02, o.st || 'step2'], [dur * .52, o.st || 'step2']] };
}
const strideOf = (dur, S = 38) => 2 * S / (.58 * dur);
const hitClip = (base, a = {}, b = {}) => ({ dur: .46, k: .5, pose: keyed(base, [[0, { fl: 1, eye: 'hurt', to: -18, hd: -22, rx: -9, a1: 44, a2: 44, b1: 66, b2: 48, hy: 9, sx: .93, sy: 1.04, fo: 1, mo: .8, wv: .9, ...a }], [.07, { fl: 0, rx: -16, to: -22 }, 'out'], [.24, { to: 10, hd: 8, hy: 14, sx: 1.02, sy: .98, a1: 8, b1: 28, mo: .3, ...b }], [.46, { ...base }]]) });
const breathe = (w, n, blink) => t => { const p = w(t), b = sn(t / n); p.hy += b * 1.6; p.a1 += b * 2; p.b1 -= b * 1.6; p.hd += sn(t / n + .2) * 1; if (blink && t > blink && t < blink + .1) p.eye = 'shut'; return p; };

/* Tonmoy Bot: tells a joke, then bonks with the microphone. Dies by short circuit: the head springs off. */
const tb = { ...HB, hy: 3, to: 0, a1: 22, a2: 104, mc: 158, b1: 14, b2: 40, pop: 0, pw: 0, nx: -21, fx: 21 };
define('tonmoy', { num: 10, name: 'Tonmoy Bot', type: 'Comedian', group: 'City', cost: 15, role: 'Cheap melee, bonks with his mic', wide: 66, S: TON, h: 236, box: [-134, -370, 300, 408], stride: strideOf(.78, 32), clips: {
  idle: { dur: 3.2, loop: 1, k: 2, pose: breathe(keyed(tb, [[0, {}], [.4, { mo: .8 }], [.6, { mo: .1 }], [.8, { mo: .9 }], [1, { mo: .2 }], [1.2, { mo: .7 }], [1.4, { mo: 0 }], [1.6, { eye: 'happy', mo: 1, b1: 84, b2: 48, fo: 1, to: -5, hd: -7, a1: 4, mc: 140 }, 'back'], [1.75, { hd: -3, pop: 4 }], [1.9, { hd: -8, pop: 0 }], [2.05, { hd: -3, pop: 4 }], [2.2, { hd: -8, pop: 0 }], [2.7, { ...tb }], [3.2, {}]]), 1.6), ev: [[1.6, 'tonmoyJoke']] },
  walk: walk(tb, .78, { S: 32, lift: 17, hy: 4, bob: 4.5, roll: 4, to: 3, st: 'tonmoyStep', more(p, u, s) { p.a1 = 14 - s * 12; p.a2 = 80; p.mc = 150 - s * 8; p.b1 = s * 34 + 6; p.pop = 2 + Math.abs(sn(u + .1)) * 4; p.pw = 0; p.hd = -sn(u) * 5; p.mo = .4; } }),
  attack: { dur: 1, k: 1, pose: keyed(tb, [[0, { eye: 'mad' }], [.26, { a1: 172, a2: 34, mc: 226, to: -15, hd: -10, hx: -9, hy: 2, b1: 62, b2: 30, fo: 1, mo: .9, nx: -26, fx: 26, sy: 1.05, sx: .97 }, 'out'], [.35, { a1: 176, mc: 232, to: -17 }], [.45, { a1: 74, a2: 6, mc: 70, to: 27, hd: 12, hx: 34, hy: 14, b1: -34, b2: 30, fx: 66, nr: 26, ny: -7, sy: .95, sx: 1.04, pop: 0, mo: 1 }, 'snap'], [.53, { mc: 58, a1: 66, pop: 12, pw: .5 }, 'out'], [.66, { pop: 0, pw: 0 }], [1, { ...tb }]]), ev: [[.33, 'tonmoySwing'], [.44, 'tonmoyBonk']], land: [.44], trail: [[.34, .56]] },
  hit: { ...hitClip(tb, { pop: 14, pw: -.9, mc: 176 }, { pop: 3, pw: 0 }), ev: [[0, 'tonmoyHurt']] },
  die: { dur: 2, k: 3, pose: keyed({ ...tb, eye: 'ko', fo: 1 }, [[0, { fl: 1, to: -16, hd: -14, a1: 60, b1: 70, sx: .9, sy: 1.06 }], [.08, { fl: 0 }], [.2, { to: 8, hd: 12, rx: 5 }], [.3, { to: -8, hd: -12, rx: -5 }], [.4, { to: 7, hd: 10, rx: 4 }], [.5, { to: -4, hd: -5, rx: -3 }], [.62, { to: 0, hd: 0, pop: 4, sy: .93, rx: 0 }], [.74, { pop: 86, pw: .12, sy: 1.04, a1: 96, a2: 20, b1: 100, b2: 20 }, 'snap'], [.94, { pop: 44, pw: .5 }], [1.06, { pop: 60, pw: -.4, a1: 40, b1: 40 }], [1.2, { pop: 46, pw: .8, sy: 1 }], [1.44, { to: 24, hy: 34, hd: 10, pop: 40, pw: 1.4, a1: 6, a2: 8, b1: 10, b2: 8, nx: -26, fx: 30 }, 'in'], [1.6, {}], [1.72, { al: 0, sx: 1.12, sy: .8 }], [2, {}]]), ev: [[0, 'tonmoyHurt'], [.12, 'tonmoyZap'], [.7, 'tonmoySpring'], [1.6, 'poof0']] }
}, tip: tipOf('tonmoy') });

/* Samay Rihana: leans in and roasts. Dies with a mic drop. */
const yb = { ...HB, hy: 4, to: -3, a1: 10, a2: 104, mc: 150, b1: 6, b2: 20, pt: 0, nomic: 0, drop: -1, dx: 0, nx: -18, fx: 20 };
define('samay', { num: 11, shot: 'roast', shotCol: '#ff7a1f', name: 'Samay Rihana', type: 'Comedian', group: 'City', cost: 50, role: 'Roasts from range, weakens the target', ranged: 1, wide: 60, S: SMY, h: 290, box: [-174, -322, 348, 360], stride: strideOf(.92, 40), clips: {
  idle: { dur: 3.6, loop: 1, k: 3, pose: breathe(keyed(yb, [[0, {}], [.9, {}], [1.2, { b1: 58, b2: 78, fo: 1, hd: 5, mo: .5, to: 2 }, 'back'], [1.45, { mo: .1, b2: 60 }], [1.7, { mo: .6, b2: 80 }], [1.95, { mo: .1 }], [2.2, { eye: 'happy', mo: .6, hd: -8, to: -7, b1: 30, b2: 40 }], [2.6, { hd: -5 }], [3, { ...yb }], [3.6, {}]]), 1.8, .4), ev: [] },
  walk: walk(yb, .92, { S: 40, to: 1, hy: 7, more(p, u, s) { p.a1 = -8 - s * 16; p.a2 = 30 - s * 8; p.mc = 60 - s * 14; p.hd = -2 + sn(u * 2) * 3; p.eye = 'open'; } }),
  attack: { dur: 1.1, k: 1, pose: keyed(yb, [[0, { eye: 'mad' }], [.24, { to: -14, hd: -12, a1: 4, a2: 122, mc: 158, b1: -16, b2: 50, hx: -8, hy: 6, sy: 1.03 }, 'out'], [.33, { to: -16 }], [.43, { to: 17, hd: 9, a1: 34, a2: 112, mc: 170, b1: 84, b2: 6, pt: 1, mo: 1, hx: 12, hy: 12, fx: 40, wv: .8, sy: .98 }, 'snap'], [.72, { to: 15, mo: .8, b1: 80 }], [.8, { mo: .2 }], [1.1, { ...yb }]]), ev: [[.06, 'samayBreath'], [.43, 'samayRoast']], land: [.43] },
  hit: { ...hitClip(yb, { a1: 30, a2: 90, mc: 160 }), ev: [[0, 'samayHurt']] },
  die: { dur: 2.1, k: 3, pose: keyed({ ...yb, eye: 'hurt', fo: 1 }, [[0, { fl: 1, to: -16, hd: -18, a1: 40, a2: 60, mc: 160, b1: 60, sx: .94, sy: 1.04, mo: .8 }], [.07, { fl: 0 }], [.4, { to: 0, hd: 4, a1: 88, a2: 4, mc: 12, b1: 10, b2: 20, sx: 1, sy: 1, mo: 0, eye: 'open' }], [.62, { eye: 'happy', hd: -6 }], [.64, { nomic: 1, drop: 0 }], [.86, { drop: 1, a1: 96 }, 'in'], [1, { drop: .8, b1: 40, b2: 100, a1: 40, a2: 100, to: -5 }, 'out'], [1.1, { drop: 1 }], [1.4, { eye: 'ko', rr: -50, rx: -30, ry: 14, nx: -4, fx: 28, fy: -10, a1: 120, a2: 10, b1: 130, b2: 10 }, 'in'], [1.52, { rr: -88, ry: 102, rx: -62, ny: 0, fy: -6, a1: 160 }, 'in'], [1.6, { ry: 92, fy: -18 }, 'out'], [1.7, { ry: 102, fy: -4 }], [1.82, {}], [1.92, { al: 0, sy: .7 }], [2.1, {}]]), ev: [[0, 'samayHurt'], [.86, 'samayMicDrop'], [1.52, 'thud'], [1.84, 'poof']] }
} });

/* Tromp: full golf swing. Sent flying like his own ball. */
const ob = { ...HB, hy: 3, to: -2, a1: -4, a2: 26, sw: 14, two: 0, b1: 40, b2: 84, nx: -21, fx: 21 };
define('tromp', { num: 12, name: 'Tromp', type: 'Politician', group: 'City', cost: 20, role: 'Cheap melee, swings a golf club', wide: 64, S: TRO, h: 246, box: [-210, -342, 376, 420], stride: strideOf(.94, 34), clips: {
  idle: { dur: 3.4, loop: 1, k: 3, pose: breathe(keyed(ob, [[0, {}], [.7, { mo: .5 }], [.9, { b1: 62, b2: 62, mo: .1, fo: 1 }], [1.15, { b1: 34, b2: 96, mo: .7 }], [1.4, { b1: 66, b2: 58, mo: .1 }], [1.65, { b1: 34, b2: 96, mo: .7 }], [2, { ...ob, hd: -8, to: -5 }], [2.7, { hd: -8 }], [3.1, { ...ob }], [3.4, {}]]), 1.7, 2.3), ev: [] },
  walk: walk(ob, .94, { S: 34, lift: 16, to: 3, roll: 3.4, hy: 6, sw: 26, st: 'step2', more(p, u, s) { p.a1 = -18 - s * 14; p.a2 = 26; p.sw = -58 - s * 10; p.b1 = s * 32 + 12; p.b2 = 60; } }),
  attack: { dur: 1.1, k: 1, pose: keyed(ob, [[0, { eye: 'mad', two: 1, a1: 26, a2: 16, sw: 26 }], [.12, { sw: 30, to: 12, hd: 10 }], [.4, { a1: -62, a2: -42, sw: -168, to: -2, tw: 11, hd: 12, hx: -8, hy: 8, two: 1, nx: -26, fx: 26, fr: 0, wv: .5 }, 'io'], [.48, { sw: -176, a1: -66 }], [.57, { a1: 36, a2: 6, sw: 58, to: 10, tw: -7, hx: 12, hy: 12, fx: 34, nr: 26, ny: -7, wv: 1, mo: .9 }, 'in'], [.68, { a1: 124, a2: 42, sw: 212, to: -6, tw: -9, hd: -5, hx: 14, hy: 6, nr: 46, ny: -13 }, 'out'], [.84, { sw: 218, mo: 0, hd: -12, eye: 'happy' }], [1.1, { ...ob }]]), ev: [[.47, 'trompSwing'], [.56, 'trompTink']], land: [.56], trail: [[.49, .72]] },
  hit: { ...hitClip(ob, { sw: 70 }, { sw: 30 }), ev: [[0, 'trompHurt']] },
  die: { dur: 1.7, k: 3, pose: keyed({ ...ob, eye: 'ko', fo: 1 }, [[0, { fl: 1, to: -22, hd: -22, a1: 70, b1: 90, sw: 120, sx: .86, sy: 1.1, mo: 1, wv: 1 }], [.08, { fl: 0, rx: -10, ry: -8 }], [1.05, { rx: -340, ry: -440, rr: -830, sx: .4, sy: .4, a1: 130, b1: 140, sw: 170, nx: -10, fx: 16, ny: -16, fy: -30 }, 'lin'], [1.1, { al: 0, sx: .1, sy: .1 }], [1.7, {}]]), ev: [[0, 'trompLaunch'], [1.05, 'trompStar']] }
}, tip: tipOf('tromp') });

/* GobiJi: a speech, then an overarm cauliflower. Bursts into cauliflower and leaves. */
const gb = { ...HB, nm: 0, hy: 3, to: 0, a1: -4, a2: 40, b1: 12, b2: 60, gb: 0, gr: 0, nx: -16, fx: 17 };
define('gobiji', { num: 13, shot: 'gobi', shotCol: '#fffbe8', name: 'GobiJi', type: 'Politician', group: 'City', cost: 50, role: 'Throws cauliflowers, his speech boosts allies', ranged: 1, wide: 60, S: GOB, h: 236, box: [-166, -290, 308, 328], stride: strideOf(1.04, 32), clips: {
  idle: { dur: 4, loop: 1, k: 3, pose: breathe(keyed(gb, [[0, {}], [.5, {}], [.8, { b1: 122, b2: 34, mo: .8, hd: -5, to: -4 }, 'back'], [1.05, { b1: 112, mo: .2 }], [1.3, { b1: 124, mo: .9 }], [1.55, { b1: 112, mo: .2 }], [1.8, { b1: 124, mo: .8 }], [2.2, { b1: 30, b2: 92, a1: 20, a2: 80, nm: 1, no: 1, fo: 1, mo: 0, eye: 'happy', to: 9, hd: 12 }], [2.9, {}], [3.4, { ...gb }], [4, {}]]), 2), ev: [[.8, 'gobijiSpeak']] },
  walk: walk(gb, 1.04, { S: 32, to: 1, hy: 5, lift: 11, wv: .55, st: 'step3', more(p, u, s) { p.b1 = 124 + sn(u * 2) * 5; p.b2 = 36 + sn(u * 2 + .25) * 16; p.fo = 1; p.a1 = -s * 20 - 2; p.a2 = 28; p.eye = 'open'; p.mo = .2; } }),
  attack: { dur: 1.2, k: 1, pose: keyed(gb, [[0, { eye: 'mad' }], [.14, { a1: -30, a2: 30, gb: 0, to: 8, hy: 12 }], [.16, { gb: 1, no: 1 }], [.42, { a1: -164, a2: -52, gb: 1, gr: -90, b1: 92, b2: 8, to: -16, hd: 2, hx: -12, hy: 7, tw: 8, nx: -24, fx: 24, fr: -14, fy: -6, wv: .4, sy: 1.03 }, 'out'], [.5, { a1: -168, to: -18 }], [.58, { a1: -262, a2: 0, gr: 0, to: 12, tw: -6, hx: 10, hy: 9, fr: 0, fy: 0, b1: 10, b2: 40, mo: 1, wv: 1 }, 'lin'], [.59, { gb: 0 }, 'lin'], [.7, { a1: -318, a2: 20, to: 22, hx: 16, hy: 14, nr: 28, ny: -8, fx: 34, b1: -20 }, 'out'], [.86, { a1: -330, mo: .3 }], [1.2, { ...gb, a1: gb.a1 - 360 }]]), ev: [[.16, 'gobijiPick'], [.5, 'gobijiThrow']].map(([t, e]) => e === 'gobijiThrow' ? [.58, e] : [t, e]), land: [.58] },
  hit: { ...hitClip(gb, { no: 1 }), ev: [[0, 'gobijiHurt']] },
  die: { dur: 1.6, k: 2, pose: keyed({ ...gb, eye: 'ko', fo: 1, no: 1 }, [[0, { fl: 1, to: -18, hd: -20, a1: 60, b1: 80, sx: .92, sy: 1.05, mo: 1 }], [.07, { fl: 0 }], [.3, { to: 6, hd: 10, a1: 130, a2: 40, b1: 130, b2: 40, mo: .6 }], [.42, { hd: -8 }], [.54, { hd: 8 }], [.66, { hd: -6, sx: 1.04, sy: .97 }], [.86, { sx: .84, sy: 1.12, hd: 0 }, 'in'], [.94, { sx: 1.35, sy: .5, al: 0 }, 'in'], [1.6, {}]]), ev: [[0, 'gobijiHurt'], [.9, 'gobijiBurst']] }
} });

/* Army: three quick shots. Salutes, then fades. */
const ab = { ...HB, hy: 6, to: 5, a1: -12, a2: 70, gn: 74, sal: 0, nx: -21, fx: 22 };
const az = { a1: 6, a2: 82, gn: 90 };
define('army', { num: 14, shot: 'bullet', shotCol: '#ffd23c', name: 'Army', type: 'Police', group: 'City', cost: 20, role: 'Cheap ranged, long reach, rifle bursts', ranged: 1, wide: 58, S: ARM, h: 262, box: [-130, -290, 272, 344], stride: strideOf(.8, 40), clips: {
  idle: { dur: 2.8, loop: 1, k: 2, pose: breathe(keyed(ab, [[0, {}], [.9, {}], [1.2, { hd: -7, gn: 68 }], [1.7, { hd: -7 }], [2, { ...ab }], [2.8, {}]]), 1.4, 1.4), ev: [] },
  walk: walk(ab, .8, { S: 40, to: 12, hy: 13, sw: 0, more(p, u, s) { p.a1 = -14 + s * 4; p.a2 = 66; p.gn = 64 + s * 4; p.hd = -4; } }),
  attack: { dur: .95, k: 1, pose: keyed(ab, [[0, { eye: 'mad' }], [.18, { ...az, hy: 15, to: 8, hd: 5, nx: -30, fx: 30 }, 'out'], ...[.24, .36, .48].flatMap(t => [[t, { ...az, hx: 0, to: 8, sx: 1 }, 'lin'], [t + .03, { hx: -7, to: 3, gn: 95, a1: 0 }, 'out'], [t + .1, { hx: -1, to: 7, gn: 91, a1: 5 }]]), [.7, { gn: 90 }], [.95, { ...ab }]]), ev: [[.05, 'armyCock'], [.25, 'armyShot'], [.37, 'armyShot'], [.49, 'armyShot']], land: [.25, .37, .49] },
  hit: { ...hitClip(ab, { a1: 10, a2: 70, gn: 110 }, { a1: -6, gn: 60 }), ev: [[0, 'armyHurt']] },
  die: { dur: 2.2, k: 3, pose: keyed({ ...ab, eye: 'hurt', sal: 0 }, [[0, { fl: 1, to: -18, hd: -20, gn: 120, a1: 14, sx: .93, sy: 1.04, mo: .8 }], [.07, { fl: 0 }], [.45, { to: 14, hd: 10, hy: 68, nx: -62, nr: 64, fx: 28, gn: 62, a1: -10, a2: 50, mo: 0 }, 'in'], [.55, { hy: 72, sy: .98 }], [.95, { to: -2, hd: -4, sy: 1, sal: 1, eye: 'mad' }, 'back'], [1.45, { sal: 1 }], [1.95, { al: 0, ry: -26 }, 'lin'], [2.2, {}]]), ev: [[0, 'armyHurt'], [.44, 'armyKneel'], [.95, 'armySalute']] }
} });

/* Singhom: one enormous slap. Falls like a tree. */
const nb = { ...HB, hy: 5, to: 1, a1: -12, a2: 40, b1: 16, b2: 56, gl: 1, big: 1, nx: -24, fx: 24 };
define('singhom', { num: 15, name: 'Singhom', type: 'Police', group: 'City', cost: 55, role: 'Tough melee, the third slap sends them back', wide: 74, S: SIN, h: 294, box: [-202, -318, 376, 356], stride: strideOf(.9, 45), clips: {
  idle: { dur: 3.4, loop: 1, k: 3, pose: breathe(keyed(nb, [[0, {}], [.7, {}], [1, { a1: 58, a2: 112, to: -2, no: 0, hd: -3 }, 'io'], [1.3, { a2: 118, hd: 4 }], [1.6, { a2: 110 }], [2, { ...nb }], [2.3, { b1: 48, b2: 70, a1: 38, a2: 82, tw: 4, hd: 8 }], [2.45, { b1: 52, a1: 42 }], [2.6, { b1: 46, a1: 36 }], [3, { ...nb }], [3.4, {}]]), 1.7), ev: [[2.4, 'singhomCrack']] },
  walk: walk(nb, .9, { S: 45, to: 7, hy: 9, sw: 34, tw: 9, more(p, u, s) { p.a2 = 38 - s * 10; } }),
  attack: { dur: 1.2, k: 1, pose: keyed(nb, [[0, { eye: 'mad' }], [.3, { a1: -104, a2: -14, no: 1, fo: 1, b1: 78, b2: 22, to: -10, tw: 13, hx: -16, hy: 13, nx: -30, fx: 14, fy: -14, fr: -12, hd: 6, big: 1.25, sy: 1.02 }, 'out'], [.4, { a1: -110, to: -12 }], [.5, { a1: 82, a2: 8, big: 1.6, to: 19, tw: -14, hx: 36, hy: 19, fx: 66, fy: 0, fr: 0, nr: 30, ny: -9, b1: -36, b2: 40, mo: 1, wv: 1 }, 'snap'], [.62, { a1: 106, a2: 14, big: 1.45, tw: -17 }, 'out'], [.8, { a1: 112, mo: .5, big: 1.15 }], [1.2, { ...nb }]]), ev: [[.38, 'singhomSwing'], [.46, 'singhomSlap']], land: [.46], trail: [[.41, .64]] },
  hit: { ...hitClip(nb, { to: -11, hd: -14, no: 1, rx: -5 }, { to: 6 }), ev: [[0, 'singhomHurt']] },
  die: { dur: 2.3, k: 3, pose: keyed({ ...nb, eye: 'hurt', fo: 1 }, [[0, { fl: 1, to: -14, hd: -18, a1: 40, b1: 70, sx: .95, sy: 1.03, mo: .8 }], [.07, { fl: 0 }], [.4, { to: 7, hd: 14, a1: 10, a2: 30, b1: 20, b2: 30, rx: -8, mo: .2 }], [.62, { gl: 0, to: -4, hd: -8, rx: -14, eye: 'ko' }], [.9, { to: 3, hd: 5, rx: -10 }], [1.1, { to: -4, hd: -5, rr: -8, a1: 6, a2: 6, b1: 10, b2: 6 }], [1.6, { rr: -90, rx: -46, ry: 88, a1: 30, b1: 30, nx: -12, fx: 14 }, 'in'], [1.7, { ry: 76, ny: -14, fy: -18 }, 'out'], [1.8, { ry: 88, ny: 0, fy: -2 }], [2, {}], [2.1, { al: 0, sy: .75 }], [2.3, {}]]), ev: [[0, 'singhomHurt'], [.56, 'singhomGlasses'], [1.6, 'singhomFall'], [2.02, 'poof']] }
}, tip: tipOf('singhom') });

/* Dhurondar: two fast pistol shots. Turns to smoke. */
const dbz = { ...HB, hy: 5, to: 0, a1: -6, a2: 30, gn: 14, b1: 4, b2: 24, wv: .2, nx: -18, fx: 22 };
define('dhurondar', { num: 16, shot: 'bullet', shotCol: '#ffd23c', name: 'Dhurondar', type: 'Gangster', group: 'City', cost: 20, role: 'Cheap ranged, fast on his feet, pistol', ranged: 1, wide: 58, S: DHU, h: 262, box: [-162, -286, 296, 340], stride: strideOf(.82, 45), clips: {
  idle: { dur: 3.2, loop: 1, k: 2, pose: (w => t => { const p = breathe(w, 1.6, .5)(t); p.wv = .2 + sn(t / 3.2) * .08; return p; })(keyed(dbz, [[0, {}], [1.1, {}], [1.4, { b1: 92, b2: 104, hd: -5, to: -4 }], [1.75, { b1: 40, b2: 120, hd: -10 }], [2.1, { ...dbz }], [3.2, {}]])), ev: [] },
  walk: walk(dbz, .82, { S: 45, to: 8, hy: 9, sw: 26, wv: .9, more(p, u, s) { p.a1 = -10 - s * 14; p.a2 = 44; p.gn = 50 - s * 10; } }),
  attack: { dur: 1.05, k: 1, pose: keyed(dbz, [[0, { eye: 'mad' }], [.2, { a1: 74, a2: 14, gn: 92, tw: 9, to: -3, hd: 3, hx: -3, hy: 8, b1: -26, b2: 30, nx: -28, fx: 26, wv: .5 }, 'back'], [.27, { a1: 76, gn: 90 }], [.31, { a1: 94, a2: 24, gn: 128, hx: -10, to: -9, wv: .9, mo: .5 }, 'out'], [.45, { a1: 75, a2: 14, gn: 90, hx: -3, to: -3 }], [.49, { a1: 98, a2: 26, gn: 134, hx: -12, to: -11, wv: 1 }, 'out'], [.66, { a1: 72, a2: 40, gn: 124, hx: -4, to: -4, mo: 0 }], [1.05, { ...dbz }]]), ev: [[.03, 'dhurondarDraw'], [.27, 'dhurondarShot'], [.45, 'dhurondarShot']], land: [.27, .45] },
  hit: { ...hitClip(dbz, { gn: 80 }, { gn: 30 }), ev: [[0, 'dhurondarHurt']] },
  die: { dur: 2, k: 3, pose: keyed({ ...dbz, eye: 'hurt', fo: 1 }, [[0, { fl: 1, to: -20, hd: -22, a1: 60, gn: 120, b1: 80, sx: .93, sy: 1.04, wv: 1, mo: .8 }], [.07, { fl: 0 }], [.4, { to: 4, hd: 10, a1: 10, gn: 20, b1: 30, wv: .5, mo: 0 }], [.8, { hy: 72, to: 10, hd: 20, nx: -66, nr: 64, fx: 24, a1: 4, a2: 10, gn: 6, b1: 52, b2: 84, fo: 0, wv: .1 }, 'in'], [.9, { hy: 75, sy: .98 }], [1.2, { hd: -10, to: -4, eye: 'mad', sy: 1 }], [1.4, { eye: 'shut', wv: .9 }], [1.8, { al: 0, ry: -20, sy: 1.08, wv: 1 }, 'lin'], [2, {}]]), ev: [[0, 'dhurondarHurt'], [.79, 'armyKneel'], [1.36, 'dhurondarSmoke']] }
} });

/* Selmon Boi: straight punch, then a big uppercut. `rage` is the same attack 40% faster with the shirt off, for below half health. */
const lb = { ...HB, hy: 5, to: 1, a1: -14, a2: 50, b1: 26, b2: 60, useF: 0, rg: 0, nx: -23, fx: 24 };
const punches = k => { const T = v => v / k; return { dur: T(1.15), k: 1, pose: keyed({ ...lb, rg: k > 1 ? 1 : 0 }, [[0, { eye: 'mad', a1: 24, a2: 118, b1: 40, b2: 104, useF: 1 }], [T(.18), { b1: -20, b2: 118, to: -5, tw: -9, hx: -8, hy: 10 }, 'out'], [T(.24), {}], [T(.31), { b1: 88, b2: 2, to: 15, tw: 13, hx: 18, hy: 14, fx: 46, nr: 18, ny: -5, a1: 0, a2: 122, mo: .7 }, 'snap'], [T(.42), {}], [T(.58), { b1: 42, b2: 108, a1: -44, a2: 84, to: 22, tw: 8, hx: 18, hy: 33, hd: 6, useF: 0, mo: 0, nr: 24 }, 'io'], [T(.63), { a1: -48 }], [T(.71), { a1: 106, a2: 40, to: -6, tw: -13, hx: 34, hy: -4, hd: -12, b1: -20, b2: 90, ry: -12, nr: 44, ny: -12, mo: 1, sy: 1.05, wv: 1 }, 'snap'], [T(.84), { a1: 114, ry: -5 }], [T(.95), { ry: 0, sy: .98, hy: 12, mo: .3 }], [T(1.15), { ...lb, rg: k > 1 ? 1 : 0 }]]), ev: [[T(.22), 'selmonSwing'], [T(.29), 'selmonPunch'], [T(.61), 'selmonSwing'], [T(.68), 'selmonUpper']], land: [T(.29), T(.68)], trail: [[T(.24), T(.4)], [T(.63), T(.82)]] }; };
define('selmon', { num: 17, name: 'Selmon Boi', type: 'Gangster', group: 'City', cost: 55, role: 'Tough melee, angrier below half health', wide: 70, S: SEL, h: 262, box: [-190, -314, 384, 392], stride: strideOf(.9, 41), clips: {
  idle: { dur: 3.4, loop: 1, k: 3, pose: breathe(keyed(lb, [[0, {}], [.8, {}], [1.15, { a1: -82, a2: -96, to: -3, hd: -4, tw: 6 }, 'back'], [1.6, { a2: -106, hd: -8 }], [1.8, { a2: -96 }], [2, { a2: -106, eye: 'happy' }], [2.5, { ...lb }], [3.4, {}]]), 1.7, .5), ev: [] },
  walk: walk(lb, .9, { S: 41, to: 3, hy: 7, sw: 24, tw: 12, roll: 2.6, more(p, u, s) { p.a1 -= 8; p.a2 = 48; p.b2 = 56; } }),
  attack: punches(1), rage: punches(1.4),
  hit: { ...hitClip(lb, { to: -12, hd: -18, fo: 0 }), ev: [[0, 'selmonHurt']] },
  die: { dur: 2, k: 2, pose: keyed({ ...lb, eye: 'ko' }, [[0, { fl: 1, to: -20, hd: -26, a1: 60, b1: 80, sx: .9, sy: 1.07, mo: 1 }], [.07, { fl: 0 }], [.36, { ry: -86, rx: -44, rr: -140, a1: 130, a2: 30, b1: 140, b2: 30, nx: 4, ny: -26, fx: 26, fy: -34, sx: 1, sy: 1 }, 'out'], [.66, { ry: 70, rx: -104, rr: -450, a1: 165, a2: 12, b1: 150, b2: 14, nx: 0, ny: -2, fx: 14, fy: -8, to: 0, hd: 12 }, 'in'], [.8, { ry: 48, rx: -122, ny: -18 }, 'out'], [.94, { ry: 72, rx: -132, ny: -4, mo: .4 }, 'in'], [1.45, {}], [1.56, { al: 0, sx: .8, sy: .8 }], [2, {}]]), ev: [[0, 'selmonHurt'], [.66, 'thud'], [.94, 'thud2'], [1.46, 'poof']] }
}, tip: tipOf('selmon') });

/* Gossip Girl: posts a rumour, which flies out as a chat bubble. Vanishes in a cloud of likes. */
const sbz = { ...HB, hy: 3, to: 0, a1: 26, a2: 92, mc: 152, b1: 10, b2: 74, nop: 0, wv: .15, nx: -13, fx: 14 };
define('gossip', { num: 18, shot: 'chat', shotCol: '#ff8fc0', name: 'Gossip Girl', type: 'Queen', group: 'City', cost: 15, role: 'Cheap ranged, sends rumours', ranged: 1, wide: 52, S: GOS, h: 218, box: [-130, -290, 260, 328], stride: strideOf(.76, 34), clips: {
  idle: { dur: 3.4, loop: 1, k: 2, pose: breathe(keyed(sbz, [[0, { hd: 9 }], [.8, { a2: 96 }], [.95, { a2: 90 }], [1.1, { a2: 96 }], [1.3, { hd: -5, to: -4, mo: 1, eye: 'open', b1: 58, b2: 98, fo: 1, a1: 18 }, 'back'], [2, { mo: .9 }], [2.3, { eye: 'happy', mo: .5, hd: 5, b2: 108 }], [2.8, { ...sbz, hd: 9 }], [3.4, {}]]), 1.7, .5), ev: [[1.25, 'gossipGasp']] },
  walk: walk(sbz, .76, { S: 34, to: 3, hy: 5, lift: 12, wv: .8, st: 'step1', more(p, u, s) { p.a1 = 26 - s * 5; p.a2 = 88; p.hd = 7; p.b1 = s * 28 + 6; p.b2 = 60; p.eye = 'open'; } }),
  attack: { dur: 1, k: 1, pose: keyed(sbz, [[0, { hd: 10, eye: 'mad' }], [.1, { a2: 98 }], [.17, { a2: 90 }], [.24, { a2: 98 }], [.36, { a1: -12, a2: 122, to: -11, hd: -4, hx: -7, hy: 7, b1: 44, b2: 112, fo: 1, mo: .2, mc: 176, nx: -20 }, 'out'], [.41, {}], [.5, { a1: 84, a2: 12, mc: 150, to: 13, hd: 3, hx: 12, hy: 10, fx: 32, nr: 20, ny: -6, mo: 1, b1: 62, b2: 116, wv: .9, eye: 'happy' }, 'snap'], [.7, { a1: 80, mo: .6 }], [1, { ...sbz }]]), ev: [[.06, 'gossipType'], [.48, 'gossipSend']], land: [.48] },
  hit: { ...hitClip(sbz, { a1: 60, a2: 60 }), ev: [[0, 'gossipHurt']] },
  die: { dur: 1.6, k: 2, pose: keyed({ ...sbz, eye: 'hurt', fo: 1 }, [[0, { fl: 1, to: -16, hd: -20, a1: 60, a2: 50, b1: 70, sx: .92, sy: 1.05, mo: 1, wv: 1 }], [.07, { fl: 0 }], [.36, { to: 3, hd: 5, a1: 60, a2: 104, mc: 170, b1: 60, b2: 104, mo: 1 }], [.7, { hd: -4, to: -4 }], [.84, { sx: .8, sy: 1.12, eye: 'ko' }, 'in'], [.92, { sx: 1.2, sy: .5, al: 0 }, 'in'], [1.6, {}]]), ev: [[0, 'gossipHurt'], [.88, 'gossipVanish']] }
} });

/* Baddie: winds the handbag round and lets it land. Faints with style. */
const bb = { ...HB, hy: 4, to: -2, a1: -10, a2: 26, bg: 0, bl: 24, b1: -26, b2: 98, gl: 0, wv: .12, nx: -17, fx: 18 };
define('baddie', { num: 19, name: 'Baddie', type: 'Queen', group: 'City', cost: 45, role: 'Fast melee, her third handbag hit stuns', wide: 60, S: BAD, h: 272, box: [-262, -342, 460, 380], stride: strideOf(.84, 43), clips: {
  idle: { dur: 3.4, loop: 1, k: 2, pose: breathe(keyed(bb, [[0, {}], [.9, {}], [1.25, { b1: 122, b2: 96, hd: -9, to: -6, fo: 1 }, 'io'], [1.55, { b1: 96, b2: 40, hd: 7, wv: .5 }, 'out'], [2, { ...bb, hd: 3, wv: .12 }], [2.6, { bg: 5 }], [3, { bg: -4 }], [3.4, { ...bb }]]), 1.7, .5), ev: [[1.5, 'baddieFlip']] },
  walk: walk(bb, .84, { S: 43, to: 0, hy: 7, sw: 16, tw: 8, roll: 2, wv: .75, st: 'baddieStep', more(p, u, s) { p.a1 = -12 - s * 14; p.a2 = 24; p.bg = -s * 20 - 6; p.b1 = s * 26; p.b2 = 44; p.hd = -3 + sn(u * 2) * 2; p.eye = 'open'; } }),
  attack: { dur: 1, k: 1, pose: keyed(bb, [[0, { eye: 'mad' }], [.14, { a1: -44, a2: -4, bg: -80, bl: 30, to: 7, hx: -4, hy: 10, tw: 7, b1: 50, b2: 60, fo: 1 }, 'out'], [.32, { a1: -158, a2: -30, bg: -232, bl: 36, to: -14, tw: 9, hx: -10, hy: 6, b1: 76, b2: 26, nx: -24, wv: .4 }, 'io'], [.38, { bg: -246 }], [.48, { a1: -274, a2: -4, bg: -284, bl: 44, to: 23, tw: -11, hx: 28, hy: 18, fx: 52, nr: 28, ny: -8, b1: -40, b2: 40, mo: 1, wv: 1, hd: 6 }, 'snap'], [.58, { a1: -312, bg: -330, bl: 34, to: 26 }, 'out'], [.72, { bg: -350, mo: .3 }], [1, { ...bb, a1: bb.a1 - 360, bg: -360 }]]), ev: [[.2, 'baddieSpin'], [.38, 'baddieSwing'], [.46, 'baddieBag']], land: [.46], trail: [[.39, .6]] },
  hit: { ...hitClip(bb, { bg: 40, bl: 26 }, { bg: -10 }), ev: [[0, 'baddieHurt']] },
  die: { dur: 2.1, k: 3, pose: keyed({ ...bb, eye: 'hurt', fo: 1 }, [[0, { fl: 1, to: -16, hd: -20, a1: 50, bg: 60, b1: 70, sx: .93, sy: 1.04, mo: .8, wv: .9 }], [.07, { fl: 0 }], [.38, { to: 2, hd: 4, a1: 0, a2: 20, bg: 0, b1: 60, b2: 60, wv: .3, mo: 0 }], [.62, { b1: 116, b2: 98, hd: -16, to: -9, eye: 'shut' }, 'io'], [.95, { hd: -20, to: -12, mo: .5 }], [1.4, { rr: -84, rx: -36, ry: 98, nx: -12, fx: 14, fy: -8, a1: 60, a2: 10, bg: 80, b2: 104, to: -2, hd: -6, wv: .8 }, 'in'], [1.5, { ry: 88, fy: -18 }, 'out'], [1.6, { ry: 98, fy: -4 }], [1.8, {}], [1.9, { al: 0, sy: .8 }], [2.1, {}]]), ev: [[0, 'baddieHurt'], [.6, 'baddieSigh'], [1.4, 'baddieFaint'], [1.82, 'baddieSparkle']] }
}, tip: tipOf('baddie') });

/* ================= EFFECTS ================= */
const rnd = (a, b) => a + Math.random() * (b - a), inCtx = (c, fn) => { const k = [G.c, G.lw, G.lx, G.ly]; G.c = c; G.lw = 1; G.lx = .5; G.ly = -.86; fn(); [G.c, G.lw, G.lx, G.ly] = k; };
const heading = f => Math.atan2(f.vy, f.vx);
const fade = (k, a = .7) => k > a ? (1 - k) / (1 - a) : 1;
const bubble = (c, w, h, flip) => { c.beginPath(); c.moveTo(-w + 10, -h); c.lineTo(w - 10, -h); c.quadraticCurveTo(w, -h, w, -h + 10); c.lineTo(w, h - 10); c.quadraticCurveTo(w, h, w - 10, h); c.lineTo(flip * -4, h); c.lineTo(flip * -20, h + 15); c.lineTo(flip * -18, h); c.lineTo(-w + 10, h); c.quadraticCurveTo(-w, h, -w, h - 10); c.lineTo(-w, -h + 10); c.quadraticCurveTo(-w, -h, -w + 10, -h); c.closePath(); };
FX.roast = (c, k, f) => { const a = heading(f), n = Math.sin(f.t * 40) * 5; c.save(); c.rotate(a); for (const [col, s] of [['#ff7a1f', 1], ['#ffd23c', .68]]) { c.beginPath(); c.moveTo(28 * s, 0); c.quadraticCurveTo(22 * s, -34 * s, -14 * s, -29 * s); c.lineTo(-62 * s, -26 * s - n); c.lineTo(-40 * s, -11 * s); c.lineTo(-88 * s, n); c.lineTo(-42 * s, 10 * s); c.lineTo(-60 * s, 27 * s + n); c.lineTo(-12 * s, 29 * s); c.quadraticCurveTo(24 * s, 32 * s, 28 * s, 0); c.closePath(); if (s === 1) INKED(c, col, 7); else { c.fillStyle = col; c.fill(); } } c.restore();
  // a laughing face in the flames
  c.beginPath(); c.arc(0, 0, 19, 0, 7); INKED(c, '#fff', 5); c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; for (const x of [-7, 7]) { c.beginPath(); c.moveTo(x - 4, -3); c.lineTo(x, -7); c.lineTo(x + 4, -3); c.stroke(); } c.beginPath(); c.moveTo(-9, 2); c.lineTo(9, 2); c.quadraticCurveTo(7, 13, 0, 13); c.quadraticCurveTo(-7, 13, -9, 2); c.closePath(); c.fillStyle = INK; c.fill(); };
FX.flame = (c, k, f) => { const s = 1 - k; c.scale(s, s); c.rotate(heading(f) + Math.PI / 2); c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(14, -4, 9, 7); c.quadraticCurveTo(0, 16, -9, 7); c.quadraticCurveTo(-14, -4, 0, -22); INKED(c, k < .4 ? '#ffd23c' : '#ff7a1f', 4.4); };
FX.ha = (c, k, f) => { const s = k < .2 ? k * 5 : 1; c.globalAlpha = fade(k); c.scale(s, s); c.rotate(f.r); c.font = '900 34px "Dela Gothic One", system-ui, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.strokeText(f.txt || 'HA', 0, 12); c.fillStyle = f.col || '#ffd23c'; c.fillText(f.txt || 'HA', 0, 12); };
FX.gobi = (c, k, f) => inCtx(c, () => gobi([0, 0], f.r * 57, 1.25));
FX.floret = (c, k, f) => { c.rotate(f.r); const s = fade(k); c.scale(s, s); c.beginPath(); c.moveTo(-3, 11); c.lineTo(-4, 3); c.arc(-7, 0, 6, 1.4, 4.6); c.arc(0, -6, 7, 3.4, 6); c.arc(8, 0, 6, 4.8, 8); c.lineTo(3, 11); c.closePath(); INKED(c, '#fffbe8', 4.4); };
FX.leaf = (c, k, f) => { c.rotate(f.r); c.globalAlpha = fade(k); c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(0, -11, 16, 0); c.quadraticCurveTo(0, 10, -15, 0); INKED(c, '#6cc24a', 4); c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.strokeStyle = '#2f8a3f'; c.lineWidth = 2; c.stroke(); };
FX.bullet = (c, k, f) => { c.rotate(heading(f)); const L = f.len || 58; c.beginPath(); c.moveTo(-L, 0); c.lineTo(-4, -4.6); c.arc(0, 0, 5.4, -1.3, 1.3); c.lineTo(-4, 4.6); c.closePath(); INKED(c, '#ffd23c', 5); c.beginPath(); c.moveTo(-L * .5, 0); c.lineTo(0, -2.4); c.lineTo(3, 0); c.lineTo(0, 2.4); c.closePath(); c.fillStyle = '#fff'; c.fill(); };
FX.muzzle = (c, k, f) => { c.scale(f.d || 1, 1); const s = 1 - k * .5; c.scale(s, s); for (const [m, col] of [[1, '#ffb52e'], [.58, '#fff6c4']]) { c.beginPath(); [[-6, -8], [14, -12], [22, -30], [32, -12], [66, 0], [32, 12], [22, 30], [14, 12], [-6, 8]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * m, y * m)); c.closePath(); if (m === 1) INKED(c, col, 6); else { c.fillStyle = col; c.fill(); } } };
FX.shell = (c, k, f) => { c.rotate(f.r); c.globalAlpha = fade(k); c.beginPath(); c.rect(-7, -3, 14, 6); INKED(c, '#e8b23a', 4); };
FX.spark = (c, k, f) => { c.rotate(heading(f)); c.globalAlpha = fade(k); const s = 1 - k * .5; c.beginPath(); c.moveTo(-20 * s, 0); c.lineTo(-2, -8 * s); c.lineTo(-1, -1); c.lineTo(18 * s, 0); c.lineTo(2, 8 * s); c.lineTo(1, 1); c.closePath(); INKED(c, f.col || '#fff27a', 4); };
FX.bolt = (c, k, f) => { c.rotate(heading(f)); const s = 1 - k; c.scale(s, s); c.beginPath(); c.arc(0, 0, 5, 0, 7); INKED(c, f.col || '#dfe6f5', 4); };
FX.speed = (c, k, f) => { c.rotate(heading(f)); c.globalAlpha = 1 - k; c.beginPath(); c.moveTo(-34, 0); c.lineTo(0, -4); c.lineTo(14, 0); c.lineTo(0, 4); c.closePath(); c.fillStyle = f.col || '#fff'; c.fill(); };
FX.shock = (c, k, f) => { const r = lerp(18, 96, 1 - (1 - k) ** 3); c.beginPath(); c.arc(0, 0, r, 0, 7); c.strokeStyle = f.col || '#fff'; c.lineWidth = 17 * (1 - k); c.stroke(); };
FX.smoke = (c, k, f) => { c.globalAlpha = .9 * (1 - k); const r = 13 + k * 22; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f.col || '#5a536f'; c.fill(); c.beginPath(); c.arc(r * .25, -r * .3, r * .55, 0, 7); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); };
FX.chat = (c, k, f) => { const s = Math.min(1, .5 + f.t * 6), d = f.vx < 0 ? -1 : 1; c.scale(s, s); c.rotate(Math.sin(f.t * 22) * .1); bubble(c, 32, 22, d); INKED(c, '#ff8fc0', 6.4); c.fillStyle = '#fff'; for (const i of [-1, 0, 1]) { c.beginPath(); c.arc(i * 16, Math.sin(f.t * 26 + i) * 3, 5.4, 0, 7); c.fill(); } };
FX.heart = (c, k, f) => { c.globalAlpha = fade(k); c.rotate(Math.sin(f.t * 8 + f.r) * .25); c.beginPath(); c.moveTo(0, 13); c.bezierCurveTo(-24, -4, -12, -20, 0, -8); c.bezierCurveTo(12, -20, 24, -4, 0, 13); INKED(c, f.col || '#ff8fc0', 4.6); };
FX.shadesLost = (c, k, f) => { c.rotate(f.r); c.globalAlpha = fade(k, .85); c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.stroke(); for (const x of [-9, 9]) { c.beginPath(); c.ellipse(x, 2, 8, 6, 0, 0, 7); INKED(c, '#241d3a', 4); } };
FX.ball = (c, k, f) => { c.beginPath(); c.arc(0, 0, 8, 0, 7); INKED(c, '#fff', 4.6); };
FX.micro = (c, k, f) => inCtx(c, () => mic([0, 0], f.r * 57, { s: 1.1 }));
FX.wave = (c, k, f) => { c.scale(f.d || 1, 1); c.globalAlpha = 1 - k; c.strokeStyle = f.col || '#ffd23c'; c.lineWidth = 6; c.lineCap = 'round'; for (const i of [0, 1, 2]) { c.beginPath(); c.arc(0, 0, 14 + i * 13 + k * 22, -.55, .55); c.stroke(); } };

const fwd = a => a.d > 0 ? 0 : Math.PI, cone = (a, w = .6) => ({ a0: fwd(a) - w, a1: fwd(a) + w });
const oof = (id, extra) => on(id + 'Hurt', a => { EV.hurt(a); if (extra) extra(a); });
// Tonmoy Bot
on('tonmoyJoke', a => { if (!a.crowd) for (const [x, y, w] of [[74, -230, -.2], [100, -196, .16]]) add('ha', ...a.P(x, y), a.s * .7, .9, { vy: -26 * a.s, r: w }); });
on('tonmoyStep', a => EV.step2(a));
on('tonmoyBonk', a => { a.hit(150, -108); add('shock', ...a.P(150, -108), a.s * .9, .3, { col: '#fff3a8' }); burst('spark', ...a.P(150, -108), a.s * .8, a.n(6), 420, { g: 0, life: .3 }); jolt(8, .08); });
oof('tonmoy', a => burst('spark', ...a.P(6, -190), a.s * .7, a.n(4), 260, { g: 300, life: .35 }));
on('tonmoyZap', a => { burst('spark', ...a.P(0, -150), a.s, a.n(12), 420, { g: 0, life: .5 }); jolt(4, 0); });
on('tonmoySpring', a => { burst('bolt', ...a.P(4, -180), a.s, a.n(9), 460, { ...UP, life: .8 }); });
// Samay Rihana
on('samayRoast', a => { add('wave', ...a.P(54, -196), a.s, .3, { d: a.d, col: '#ffb52e' }); burst('flame', ...a.P(56, -196), a.s * .8, a.n(5), 260, { ...cone(a), g: 0, life: .3 }); a.shoot([60, -194], { kind: 'roast', hit: 'samayBurn', speed: 620, arc: 120, size: .82, trail: 'flame' }); });
impact('samayBurn', (f, a) => { add('star', f.x, f.y, a.s * .9, .24, { col: '#ff9b3d' }); burst('flame', f.x, f.y, a.s, a.n(9), 330, { ...UP, g: -200, life: .5 }); if (!a.crowd) add('ha', f.x, f.y - 74 * a.s, a.s * .8, .6, { r: -.15, vy: -40 * a.s }); jolt(6, .06); });
oof('samay');
on('samayMicDrop', a => { add('puff', ...a.P(82, -4), a.s * .7, .3); add('shock', ...a.P(82, -8), a.s * .5, .3); });
// Tromp
on('trompTink', a => { a.hit(140, -44, '#fff3a8'); burst('leaf', ...a.P(130, -6), a.s * .8, a.n(6), 380, { ...UP, life: .5 }); add('ball', ...a.P(140, -44), a.s, .5, { vx: 620 * a.s * a.d, vy: -760 * a.s, g: 900 * a.s }); jolt(8, .08); });
oof('tromp');
on('trompLaunch', a => { add('star', ...a.P(6, -140), a.s * 1.5, .24); burst('puff', ...a.P(0, -6), a.s, a.n(7), 230, { ...UP, g: 0 }); burst('speed', ...a.P(-20, -120), a.s, a.n(6), 300, { a0: Math.PI * (a.d > 0 ? 1.1 : 1.6), a1: Math.PI * (a.d > 0 ? 1.4 : 1.9), g: 0, life: .4 }); jolt(9, .09); });
on('trompStar', a => add('twinkle', ...a.P(-340, -560), a.s * 1.2, .5));
// GobiJi
on('gobijiSpeak', a => { if (!a.crowd) add('wave', ...a.P(30, -200), a.s * .9, .7, { d: a.d }); });
on('gobijiPick', a => burst('leaf', ...a.P(-46, -100), a.s * .6, a.n(3), 160, { life: .4 }));
on('gobijiThrow', a => { burst('leaf', ...a.P(72, -170), a.s * .7, a.n(4), 220, { life: .5 }); a.shoot([76, -166], { kind: 'gobi', hit: 'gobijiSplat', speed: 540, arc: 700, size: .95, spin: 11 * a.d }); });
impact('gobijiSplat', (f, a) => { add('star', f.x, f.y, a.s, .24, { col: '#fffbe8' }); burst('floret', f.x, f.y, a.s, a.n(8), 420, { ...UP, life: .7 }); burst('leaf', f.x, f.y, a.s * .9, a.n(5), 380, { ...UP, life: .7, g: 600 }); jolt(6, .06); });
oof('gobiji', a => burst('leaf', ...a.P(0, -200), a.s * .8, a.n(4), 260, { life: .6, g: 500 }));
on('gobijiBurst', a => { add('shock', ...a.P(0, -130), a.s * 1.5, .35); burst('floret', ...a.P(0, -140), a.s * 1.4, a.n(20), 560, { life: 1, floor: a.y }); burst('leaf', ...a.P(0, -140), a.s * 1.3, a.n(12), 460, { life: 1.1, g: 400 }); burst('puff', ...a.P(0, -100), a.s * 1.4, a.n(6), 180, { g: 0, col: '#fff' }); jolt(8, 0); });
// Army and Dhurondar
const gun = (x, y, o) => a => { add('muzzle', ...a.P(x, y), a.s * o.m, .09, { d: a.d }); add('shell', ...a.P(x - 46, y - 8), a.s, .7, { vx: -210 * a.s * a.d, vy: -300 * a.s, g: 1100 * a.s, w: 16, floor: a.y }); if (!a.crowd) add('smoke', ...a.P(x + 10, y), a.s * .5, .4, { vy: -60 * a.s, col: '#cfc8dc' }); a.shoot([x + 18, y], { kind: 'bullet', hit: o.hit, speed: 1500, arc: 0, size: o.b }); jolt(o.j, 0); };
on('armyShot', gun(102, -135, { m: .8, b: .75, j: 3, hit: 'armyTick' })); on('dhurondarShot', gun(96, -181, { m: 1, b: 1, j: 5, hit: 'dhurondarTick' }));
for (const [id, s] of [['armyTick', .55], ['dhurondarTick', .75]]) impact(id, (f, a) => { add('star', f.x, f.y, a.s * s, .16, { r: rnd(0, 3) }); burst('spark', f.x, f.y, a.s * .5, a.n(3), 300, { g: 300, life: .25 }); });
oof('army'); oof('dhurondar');
on('armyKneel', a => burst('puff', ...a.P(-46, -4), a.s * .7, a.n(4), 130, { ...UP, g: 0, life: .35 }));
on('armySalute', a => add('twinkle', ...a.P(30, -186), a.s * .7, .4));
on('dhurondarSmoke', a => { for (let i = 0; i < a.n(24); i++) add('smoke', ...a.P(rnd(-44, 34), rnd(-185, -8)), a.s * rnd(.8, 1.3), rnd(.6, 1.1), { vx: rnd(-90, 30) * a.s, vy: rnd(-190, -40) * a.s, col: i % 3 ? '#4a4360' : '#7a7196' }); });
// Singhom
on('singhomSlap', a => { a.hit(140, -194, '#ffd23c', 1.35); add('shock', ...a.P(140, -194), a.s * 1.3, .32); burst('speed', ...a.P(150, -194), a.s * 1.2, a.n(8), 700, { ...cone(a, .8), g: 0, life: .3 }); jolt(12, .11); });
on('singhomCrack', a => { if (!a.crowd) burst('spark', ...a.P(52, -130), a.s * .4, 3, 120, { ...UP, g: 0, life: .25 }); });
oof('singhom');
on('singhomGlasses', a => add('shadesLost', ...a.P(24, -240), a.s, 1.5, { vx: 110 * a.s * a.d, vy: -260 * a.s, g: 900 * a.s, w: 6, floor: a.y - 5 * a.s }));
on('singhomFall', a => { for (const x of [-60, -190]) burst('puff', ...a.P(x, -4), a.s * 1.3, a.n(7), 300, { ...UP, g: 0 }); add('ring', ...a.P(-120, 0), a.s * 1.5, .4); jolt(12, 0); });
// Selmon Boi
on('selmonPunch', a => { a.hit(152, -152); jolt(5, .05); });
on('selmonUpper', a => { a.hit(84, -256, '#5ff0e2', 1.2); add('shock', ...a.P(84, -256), a.s, .3); burst('speed', ...a.P(84, -262), a.s, a.n(6), 560, { ...UP, g: 0, life: .3 }); jolt(10, .1); });
oof('selmon');
// Gossip Girl
on('gossipGasp', a => { if (!a.crowd) add('ha', ...a.P(44, -238), a.s * .9, .7, { txt: '!', col: '#ff8fc0', vy: -20 * a.s }); });
on('gossipSend', a => { burst('heart', ...a.P(80, -160), a.s * .5, a.n(3), 220, { ...cone(a), g: 0, life: .4 }); a.shoot([82, -158], { kind: 'chat', hit: 'gossipPing', speed: 560, arc: 160, size: .8 }); });
impact('gossipPing', (f, a) => { add('star', f.x, f.y, a.s * .8, .22, { col: '#ff8fc0' }); burst('heart', f.x, f.y, a.s * .6, a.n(5), 260, { ...UP, g: 300, life: .5 }); jolt(4, .05); });
oof('gossip');
on('gossipVanish', a => { add('shock', ...a.P(0, -120), a.s * 1.3, .35, { col: '#ffd0e6' }); burst('heart', ...a.P(0, -130), a.s * 1.1, a.n(16), 300, { g: -160, life: 1 }); burst('puff', ...a.P(0, -100), a.s * 1.5, a.n(9), 190, { g: -80, life: .55, col: '#fff' }); });
// Baddie
on('baddieStep', a => EV.step2(a));
on('baddieBag', a => { a.hit(146, -150, '#ffd23c', 1.1); burst('twinkle', ...a.P(146, -150), a.s * .6, a.n(5), 360, { g: 200, life: .5 }); jolt(8, .08); });
oof('baddie');
on('baddieSigh', a => { if (!a.crowd) add('twinkle', ...a.P(40, -262), a.s * .6, .4); });
on('baddieFaint', a => EV.thud(a));
on('baddieSparkle', a => { for (let i = 0; i < a.n(12); i++) add('twinkle', ...a.P(rnd(-230, 10), rnd(-90, -10)), a.s * rnd(.5, .9), rnd(.35, .8), { vy: -80 * a.s }); });

/* ================= SOUNDS ================= */
// A short sung or spoken syllable: a buzz through two vowel filters. No words, so no real voice is copied.
const VOW = { a: [760, 1250], e: [480, 1900], o: [470, 850], u: [330, 750], i: [300, 2300] };
function voice(v, f0, f1, vow, dur, wait = 0, type = 'sawtooth') {
  const t = ac.currentTime + wait, o = ac.createOscillator(), g = env(v, t, .02, dur); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  VOW[vow].forEach((c, i) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = c; b.Q.value = 7; k.gain.value = i ? 2.6 : 4.2; o.connect(b); b.connect(k); k.connect(g); }); o.start(t); o.stop(t + dur + .02);
}
const shot = (v, f, d) => { hiss(f, 260, .5, d, v * 1.1, 0, .002); tone('square', 190, 45, d * .6, v * .3, 0, .002); thump(v * .5, 160); };
sound('tonmoyJoke', v => { smp('hit1', v * .3, 1.5); smp('hit1', v * .3, 1.2, .16); hiss(7000, 5200, .8, .5, v * .3, .32, .004); [0, .12, .24].forEach((w, i) => voice(v * .22, 320 - i * 20, 260, 'a', .09, .5 + w, 'square')); });
sound('tonmoyStep', v => { tone('square', 210, 90, .05, v * .09); smp('metal', v * .06, .7); tone('sine', 130, 55, .1, v * .4); });
sound('tonmoySwing', v => smp('swish2', v * .55, .9));
sound('tonmoyBonk', v => { smp('hit3', v * .8, 1.1); tone('sine', 620, 320, .18, v * .4); tone('sine', 1850, 2050, .3, v * .07, .04, .05); });
sound('tonmoyHurt', v => { smp('metal', v * .5, .8); smp('hit1', v * .7); tone('square', 700, 260, .14, v * .1); });
sound('tonmoyZap', v => { for (let i = 0; i < 6; i++) hiss(3200 - i * 260, 1400, 3, .05, v * .5, i * .08); tone('square', 240, 60, .5, v * .1); });
sound('tonmoySpring', v => { smp('spring', v * .6, 1.1); tone('sine', 240, 880, .28, v * .24); });
sound('samayBreath', v => hiss(600, 2000, 2.5, .3, v * .3, 0, .2));
sound('samayRoast', v => { voice(v * .5, 210, 150, 'a', .26); hiss(700, 2400, .8, .4, v * .6, 0, .05); });
sound('samayBurn', v => { hiss(2200, 400, .7, .4, v * .8); smp('hit1', v * .5, .8); [0, .11, .22].forEach(w => voice(v * .2, 240, 190, 'a', .08, .12 + w)); });
sound('samayHurt', v => { smp('hit2', v * .8); voice(v * .3, 220, 140, 'o', .16); });
sound('samayMicDrop', v => { smp('hit1', v * .8, .7); thump(v * .7, 90); tone('sine', 1400, 1550, .5, v * .07, .05, .1); });
sound('trompSwing', v => smp('swish1', v * .8, .8));
sound('trompTink', v => { smp('metal', v * .7, 1.9); tone('sine', 2600, 2400, .22, v * .22); smp('hit2', v * .7); });
sound('trompHurt', v => { smp('hit2', v * .8, .9); voice(v * .3, 190, 120, 'u', .2); });
sound('trompLaunch', v => { smp('hit3', v); voice(v * .35, 180, 420, 'a', .55, .03); tone('sine', 420, 1700, .95, v * .12, .08, .1); });
sound('trompStar', v => [1568, 2093, 3136].forEach((f, i) => tone('sine', f, f, .35, v * .14, i * .06)));
sound('gobijiSpeak', v => ['a', 'i', 'o', 'e', 'a'].forEach((w, i) => voice(v * .22, 150 + (i % 2) * 24, 128, w, .15, i * .19)));
sound('gobijiPick', v => { smp('hit1', v * .2, 1.7); hiss(1500, 3200, 1, .09, v * .3); });
sound('gobijiThrow', v => { smp('swish2', v * .7, .85); voice(v * .3, 140, 190, 'o', .18); });
sound('gobijiSplat', v => { smp('hit1', v * .8, .8); for (let i = 0; i < 4; i++) hiss(1900 + i * 300, 700, 1.6, .06, v * .5, i * .035); });
sound('gobijiHurt', v => { smp('hit2', v * .8); hiss(1800, 700, 1.5, .08, v * .4); voice(v * .25, 170, 110, 'e', .16); });
sound('gobijiBurst', v => { thump(v * .7); smp('boom', v * .3, 1.5); for (let i = 0; i < 8; i++) hiss(2600 - i * 170, 800, 1.6, .06, v * .45, i * .04); });
sound('armyCock', v => { smp('metal', v * .16, 1.7); smp('metal', v * .16, 1.3, .09); });
sound('armyShot', v => shot(v * .6, 3400, .13)); sound('armyTick', v => smp('hit1', v * .3, 1.5));
sound('armyHurt', v => { smp('hit2', v * .8); smp('metal', v * .2, .9); voice(v * .25, 200, 140, 'a', .14); });
sound('armyKneel', v => { smp('hit1', v * .5, .7); thump(v * .35, 90); });
sound('armySalute', v => [523, 659, 784].forEach((f, i) => tone('triangle', f, f, i === 2 ? .5 : .16, v * .16, i * .14, .02)));
sound('singhomCrack', v => { for (let i = 0; i < 4; i++) hiss(2600, 1500, 2, .025, v * .5, i * .05); });
sound('singhomSwing', v => { smp('swish1', v * .9, .7); voice(v * .35, 130, 190, 'a', .2); });
sound('singhomSlap', v => { hiss(2600, 900, .5, .12, v * .8, 0, .001); smp('hit3', v * .85, 1.1); smp('slam1', v * .5, 1.3); thump(v * .7, 150); });
sound('singhomHurt', v => { smp('hit3', v * .7, .8); voice(v * .3, 130, 95, 'o', .2); });
sound('singhomGlasses', v => { tone('sine', 2900, 2700, .12, v * .12, .45); tone('sine', 3500, 3300, .12, v * .1, .55); });
sound('singhomFall', v => { smp('slam1', v * .9, .8); smp('boom', v * .4, .8); thump(v * .9, 90); });
sound('dhurondarDraw', v => smp('metal', v * .2, 1.4)); sound('dhurondarShot', v => { shot(v * .85, 2300, .2); hiss(900, 300, .7, .4, v * .22, .06); }); sound('dhurondarTick', v => smp('hit2', v * .4, 1.3));
sound('dhurondarHurt', v => { smp('hit2', v * .8); voice(v * .28, 160, 105, 'e', .17); });
sound('dhurondarSmoke', v => { hiss(300, 1500, .7, .8, v * .5, 0, .25); tone('sine', 180, 70, .7, v * .2, 0, .1); });
sound('selmonSwing', v => smp('swish2', v * .5, 1.05)); sound('selmonPunch', v => { smp('hit2', v * .9); thump(v * .3); }); sound('selmonUpper', v => { smp('hit3', v * .8, .95); smp('slam2', v * .25, 1.3); thump(v * .5); voice(v * .3, 150, 210, 'a', .16); });
sound('selmonHurt', v => { smp('hit2', v * .9, .85); voice(v * .28, 145, 100, 'u', .18); });
sound('gossipType', v => [0, .06, .13, .19].forEach((w, i) => tone('square', 1500 + (i % 2) * 260, 1300, .025, v * .07, w)));
sound('gossipGasp', v => hiss(900, 3000, 3, .28, v * .35, 0, .2));
sound('gossipSend', v => { tone('sine', 700, 1500, .13, v * .3); smp('swish3', v * .35, 1.2); voice(v * .2, 380, 460, 'i', .12); });
sound('gossipPing', v => { tone('sine', 1319, 1319, .14, v * .24); tone('sine', 1760, 1760, .24, v * .24, .09); smp('hit1', v * .5, 1.2); });
sound('gossipHurt', v => { smp('hit1', v * .8); voice(v * .26, 480, 330, 'i', .15); });
sound('gossipVanish', v => { hiss(900, 200, .8, .3, v * .5); [1047, 1319, 1568, 2093].forEach((f, i) => tone('sine', f, f * 1.02, .22, v * .14, i * .07)); });
sound('baddieStep', v => { tone('triangle', 900, 340, .035, v * .22); hiss(2600, 1400, 1.4, .03, v * .2); });
sound('baddieFlip', v => smp('swish3', v * .3, .9)); sound('baddieSpin', v => smp('swish3', v * .4, .7)); sound('baddieSwing', v => { smp('swish1', v * .7, .95); voice(v * .24, 330, 420, 'a', .14); });
sound('baddieBag', v => { smp('hit3', v * .75, 1.05); smp('metal', v * .3, 1.6); thump(v * .35); });
sound('baddieHurt', v => { smp('hit2', v * .8, 1.1); voice(v * .26, 400, 280, 'a', .16); });
sound('baddieSigh', v => voice(v * .2, 420, 240, 'a', .5)); sound('baddieFaint', v => { smp('slam2', v * .55); thump(v * .4, 100); });
sound('baddieSparkle', v => [1319, 1760, 2217, 2637].forEach((f, i) => tone('sine', f, f, .3, v * .12, i * .07)));
