// Shared drawing method for every character. Everything is drawn from jointed parts in code, no image files.
// Units: Samurai is about 300 tall, Juhn Sena 250, Duck 110. y grows downward, ground is y = 0, characters face right.
export const RAD = Math.PI / 180, INK = '#1c1426';
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const dir = a => [Math.sin(a * RAD), Math.cos(a * RAD)];          // 0 = hanging down, 90 = forward, 180 = up
export const TEAMS = {
  blue: { main: '#2f8cff', dark: '#1a4fc0', light: '#8fd0ff', glow: '#1f7bff' },
  red: { main: '#ff4b4b', dark: '#b81f3c', light: '#ffa694', glow: '#ff2a3c' }
};
export const G = { c: null, lw: 1, lx: .5, ly: -.86 };                    // current canvas, line weight, light direction

/* ---------- drawing helpers ---------- */
export function frame(x, y, deg) {
  const s = Math.sin(deg * RAD), c = Math.cos(deg * RAD);
  const f = { x, y, deg, p: (a, b) => [x + a * c - b * s, y + a * s + b * c] };
  f.all = pts => pts.map(q => q.length > 2 ? [...f.p(q[0], q[1]), q[2]] : f.p(q[0], q[1]));
  f.sub = (a, b, d) => { const q = f.p(a, b); return frame(q[0], q[1], deg + d); };
  return f;
}
// Smooth path through points. A third value of 1 makes a sharp corner.
export function curve(pts, open) {
  const P = new Path2D(), n = pts.length; P.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const z = open && i === 0 ? a : pts[(i - 1 + n) % n], d = open && i === n - 2 ? b : pts[(i + 2) % n];
    const c1 = a[2] ? [(b[0] - a[0]) / 3, (b[1] - a[1]) / 3] : [(b[0] - z[0]) / 6, (b[1] - z[1]) / 6];
    const c2 = b[2] ? [(b[0] - a[0]) / 3, (b[1] - a[1]) / 3] : [(d[0] - a[0]) / 6, (d[1] - a[1]) / 6];
    P.bezierCurveTo(a[0] + c1[0], a[1] + c1[1], b[0] - c2[0], b[1] - c2[1], b[0], b[1]);
  }
  if (!open) P.closePath();
  return P;
}
// Several closed outlines merged into one shape, so no ink line shows where they overlap.
export const curveD = pts => { const o = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], z = pts[(i - 1 + n) % n], d = pts[(i + 2) % n]; for (let j = 0; j < 8; j++) { const k = j / 8, m = 1 - k; const c1 = [0, 1].map(v => a[v] + (a[2] ? (b[v] - a[v]) / 3 : (b[v] - z[v]) / 6)), c2 = [0, 1].map(v => b[v] - (b[2] ? (b[v] - a[v]) / 3 : (d[v] - a[v]) / 6)); o.push([0, 1].map(v => m ** 3 * a[v] + 3 * m * m * k * c1[v] + 3 * m * k * k * c2[v] + k ** 3 * b[v])); } } return o; };
export function union(...L) { const P = new Path2D(); for (let q of L) { q = [...q]; let A = 0; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; A += a[0] * b[1] - b[0] * a[1]; }); if (A < 0) q.reverse(); P.addPath(poly(q)); } P.many = 1; return P; }
export function poly(pts) { const P = new Path2D(); pts.forEach((p, i) => i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1])); P.closePath(); return P; }
// One cel-shaded part: ink under it, shade tone, base tone pushed toward the light, optional rim of light.
export function cel(P, base, shade, o = {}) {
  const c = G.c, off = o.off ?? 4;
  if (!o.noline) {
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = o.ink || INK; c.lineWidth = (o.lw ?? 4.6) * G.lw;
    c.save(); c.translate(-G.lx * .8, -G.ly * .8); c.stroke(P); c.restore();
  }
  c.fillStyle = shade; c.fill(P);
  c.save(); c.clip(P);
  c.translate(G.lx * off, G.ly * off); c.fillStyle = base; c.fill(P); c.translate(-G.lx * off, -G.ly * off);
  if (o.hi) {
    // Rim of light: the part of the shape that sticks out past itself when moved away from the light.
    const h = o.hiOff ?? 3;
    if (P.many) { c.fillStyle = o.hi; c.fill(P); c.save(); c.translate(-G.lx * h, -G.ly * h); c.clip(P); c.fillStyle = shade; c.fill(P); c.translate(G.lx * (off + h), G.ly * (off + h)); c.fillStyle = base; c.fill(P); c.restore(); }
    else { const R = new Path2D(); R.rect(-900, -900, 1800, 1800); R.addPath(P, new DOMMatrix([1, 0, 0, 1, -G.lx * h, -G.ly * h])); c.fillStyle = o.hi; c.fill(R, 'evenodd'); }
  }
  if (o.inside) o.inside(c);
  c.restore();
}
export function line(pts, w = 2, col = INK, straight) {
  const c = G.c; c.strokeStyle = col; c.lineWidth = w * G.lw; c.lineCap = 'round'; c.lineJoin = 'round';
  if (straight) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  else c.stroke(curve(pts, true));
}
export function fill(pts, col, sharp) { G.c.fillStyle = col; G.c.fill(sharp ? poly(pts) : curve(pts)); }
export function dot(p, rx, ry, rot, col) { const c = G.c; c.beginPath(); c.ellipse(p[0], p[1], rx, ry, rot * RAD, 0, 7); c.fillStyle = col; c.fill(); }

// Muscled or sleeved limb through three joints. prof rows: [position 0..2, front radius, back radius].
export function limbPts(a, b, d, prof, s0 = 0, s1 = 2, cap0 = 1, cap1 = 1) {
  const N = 36, mid = s => {
    const B = .22;
    if (s < 1 - B) return [lerp(a[0], b[0], s), lerp(a[1], b[1], s)];
    if (s > 1 + B) return [lerp(b[0], d[0], s - 1), lerp(b[1], d[1], s - 1)];
    const k = (s - 1 + B) / (2 * B), u = [lerp(a[0], b[0], 1 - B), lerp(a[1], b[1], 1 - B)], v = [lerp(b[0], d[0], B), lerp(b[1], d[1], B)];
    return [0, 1].map(i => (1 - k) ** 2 * u[i] + 2 * k * (1 - k) * b[i] + k * k * v[i]);
  };
  const rad = (s, j) => { for (let i = 1; i < prof.length; i++) if (s <= prof[i][0] || i === prof.length - 1) { const p = prof[i - 1], q = prof[i]; let k = clamp((s - p[0]) / (q[0] - p[0]), 0, 1); k = k * k * (3 - 2 * k); return lerp(p[j], q[j], k); } };
  const F = [], K = []; let t0, t1;
  for (let i = 0; i <= N; i++) {
    const s = lerp(s0, s1, i / N), m = mid(s), e = .02, p = mid(Math.max(0, s - e)), q = mid(Math.min(2, s + e));
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    const f = rad(s, 1), k = rad(s, 2);
    F.push([m[0] + t[1] * f, m[1] - t[0] * f]); K.push([m[0] - t[1] * k, m[1] + t[0] * k]);
    if (!i) t0 = [m, t, (f + k) / 2]; if (i === N) t1 = [m, t, (f + k) / 2];
  }
  const capPts = ([m, t, r], sg) => { const o = []; for (let i = 1; i < 12; i++) { const g = Math.PI * i / 12, c = Math.cos(g) * sg, s = Math.sin(g) * sg; o.push([m[0] + r * (t[1] * c + t[0] * s), m[1] + r * (-t[0] * c + t[1] * s)]); } return o; };
  const out = F.concat(cap1 ? capPts(t1, 1) : [], K.reverse(), cap0 ? capPts(t0, -1) : []);
  out.mid = mid; out.rad = rad; return out;
}
export const limb = (a, b, d, prof, base, shade, o = {}) => { const q = limbPts(a, b, d, prof, o.s0, o.s1, o.cap0, o.cap1); cel(poly(q), base, shade, o); return q; };
export function ik(h, t, l1, l2, side) {
  let dx = t[0] - h[0], dy = t[1] - h[1], L = Math.hypot(dx, dy) || 1; const M = (l1 + l2) * .998;
  if (L > M) { t = [h[0] + dx / L * M, h[1] + dy / L * M]; dx = t[0] - h[0]; dy = t[1] - h[1]; L = M; }
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return { k: [h[0] + dx / L * x + dy / L * y * side, h[1] + dy / L * x - dx / L * y * side], t };
}
// Cloth or hair strip that waves. flow 0 = hangs, 1 = streams behind.
export function ribbon(p, len, w0, w1, flow, ph, base, shade, o = {}) {
  const n = 9, L = [], R = []; let x = p[0], y = p[1];
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = lerp(o.hang ?? -8, o.back ?? -82, flow) + Math.sin(ph - i * .75) * (o.amp ?? 16) * (.25 + k) + (o.curl || 0) * k;
    const d = dir(a), w = (o.leaf ? Math.sin(Math.PI * Math.min(1, .12 + k * .88)) * w0 : lerp(w0, w1, k)) / 2;
    L.push([x + d[1] * w, y - d[0] * w]); R.push([x - d[1] * w, y + d[0] * w]);
    x += d[0] * len / n; y += d[1] * len / n;
  }
  if (o.notch) { const a = L[n], b = R[n], m = L[n - 1], q = R[n - 1]; L[n].push(1); R[n].push(1); L.push([(m[0] + q[0]) / 2, (m[1] + q[1]) / 2, 1]); }
  cel(curve(L.concat(R.reverse())), base, shade, { off: 2.4, lw: 4, ...o });
}

/* ---------- shared body parts ---------- */
export function fist(h, deg, skin, shade, o = {}) {
  const f = frame(h[0], h[1], -deg), s = o.s || 1, q = p => f.all(p.map(a => [a[0] * s, a[1] * s, a[2]]));
  cel(curve(q([[-7, -3], [-8, 6], [-4, 12], [4, 12.5], [8.5, 8], [8.5, 0], [6, -4]])), skin, shade, { off: 2.6, lw: 4.2 });
  line(q([[8, 2.5], [2, 3], [-1, 6]]), 1.6); line(q([[7.5, 6.5], [2, 7]]), 1.4); line(q([[6, 10], [2, 10.2]]), 1.3);
}
export function palm(h, deg, skin, shade, o = {}) {
  const f = frame(h[0], h[1], -deg), s = o.s || 1, q = p => f.all(p.map(a => [a[0] * s, a[1] * s, a[2]]));
  cel(curve(q([[-6, -3], [-7, 7], [-9, 17], [-6, 18.5], [-3.5, 11], [-3.6, 21], [-.4, 21.8], [.8, 11.5], [2.4, 20.5], [5.4, 19.8], [4.8, 10], [9, 9], [12.5, 4.5], [10.5, 2.6], [6, 2]])), skin, shade, { off: 2.4, lw: 4 });
}
export function eye(f, x, y, w, h, st, iris, o = {}) {
  const q = p => f.all(p), far = o.far ? .8 : 1;
  if (st === 'shut') return line(q([[x - w / 2, y], [x, y + h * .38], [x + w / 2, y - h * .05]]), 2.6 * far);
  if (st === 'happy') return line(q([[x - w / 2, y + h * .2], [x, y - h * .4], [x + w / 2, y + h * .2]]), 2.6 * far);
  if (st === 'hurt') return line(q(o.far ? [[x + w / 2, y - h * .45], [x - w * .4, y], [x + w / 2, y + h * .4]] : [[x - w / 2, y - h * .5], [x + w * .4, y], [x - w / 2, y + h * .45]]), 2.5 * far, INK, 1);
  if (st === 'ko') { line(q([[x - w * .4, y - h * .45], [x + w * .4, y + h * .45]]), 2.5 * far); return line(q([[x + w * .4, y - h * .45], [x - w * .4, y + h * .45]]), 2.5 * far); }
  const n = o.narrow || 0, E = curve(q([[x - w / 2, y - h * (.12 - n * .1)], [x - w * .1, y - h * (.52 - n * .2)], [x + w / 2, y - h * (.2 - n * .15)], [x + w * .38, y + h * .3], [x - w * .15, y + h * .44]])), c = G.c;
  c.fillStyle = '#fff'; c.fill(E); c.save(); c.clip(E);
  const ip = f.p(x + w * (o.look ?? .1), y - h * .03);
  dot(ip, w * .27 / far, h * .5, f.deg, iris[1]); dot(f.p(x + w * (o.look ?? .1), y + h * .14), w * .2 / far, h * .27, f.deg, iris[0]);
  dot(ip, w * .1, h * .17, f.deg, INK); c.restore();
  dot(f.p(x + w * ((o.look ?? .1) + .1), y - h * .2), w * .09, h * .11, 0, '#fff');
  line(q([[x - w * .56, y - h * (.06 - n * .1)], [x - w * .1, y - h * (.54 - n * .2)], [x + w * .54, y - h * (.2 - n * .15)]]), 2.8 * far);
  line(q([[x - w * .1, y + h * .47], [x + w * .32, y + h * .36]]), 1.1);
}

/* ---------- body solver for the two humans ---------- */
export function solve(S, p) {
  const hip = [p.hx, -S.hip + p.hy], T = frame(hip[0], hip[1], p.to), neck = T.p(...S.neck), H = frame(neck[0], neck[1], p.hd);
  const sn = T.p(-S.sh[0] + p.tw, S.sh[1]), sf = T.p(S.sh[0] - p.tw, S.sh[1] + 2);
  const arm = (s, a, b) => { const d = dir(a), e = [s[0] + d[0] * S.ua, s[1] + d[1] * S.ua], g = dir(a + b); return { s, e, h: [e[0] + g[0] * S.fa, e[1] + g[1] * S.fa], a: a + b }; };
  const N = arm(sn, p.a1, p.a2), F = arm(sf, p.b1, p.b2);
  if (S.sword) {
    const d = dir(p.sw), g = [N.h[0] - d[0] * 17, N.h[1] - d[1] * 17], r = ik(sf, g, S.ua, S.fa, -1), k = p.two;
    F.e = [lerp(F.e[0], r.k[0], k), lerp(F.e[1], r.k[1], k)]; F.h = [lerp(F.h[0], r.t[0], k), lerp(F.h[1], r.t[1], k)];
    F.a = Math.atan2(F.h[0] - F.e[0], F.h[1] - F.e[1]) / RAD;
  }
  const leg = (sx, x, y, r) => { const h = T.p(sx, 2), q = ik(h, [x, y - S.ank], S.th, S.sn, 1); return { h, k: q.k, a: q.t, r }; };
  return { hip, T, H, N, F, n: leg(-S.hw, p.nx, p.ny, p.nr), f: leg(S.hw, p.fx, p.fy, p.fr) };
}
// Whole-body move: position, spin about the hips, squash.
export function rootMap(S, p) { const s = Math.sin(p.rr * RAD), c = Math.cos(p.rr * RAD), hx = p.hx, hy = -S.hip + p.hy; return ([x, y]) => { x -= hx; y -= hy; return [p.rx + hx + (x * c - y * s) * p.sx, p.ry * 1 + (hy + x * s + y * c) * p.sy]; }; }
export function withRoot(S, p, fn) {
  const c = G.c, hx = p.hx, hy = -S.hip + p.hy, L = [G.lx, G.ly]; c.save();
  c.translate(p.rx, p.ry); c.scale(p.sx, p.sy); c.translate(hx, hy); c.rotate(p.rr * RAD); c.translate(-hx, -hy);
  const s = Math.sin(-p.rr * RAD), k = Math.cos(-p.rr * RAD); G.lx = L[0] * k - L[1] * s; G.ly = L[0] * s + L[1] * k;
  fn(); [G.lx, G.ly] = L; c.restore();
}

/* ---------- clips ----------
   Each key: [time, changes, easing into it]. Values carry forward from the key before. */
export const E = { io: k => k * k * (3 - 2 * k), in: k => k * k * k, out: k => 1 - (1 - k) ** 3, lin: k => k, back: k => { const s = 2.2; k--; return k * k * ((s + 1) * k + s) + 1; }, snap: k => 1 - (1 - k) ** 5 };
export const ROOT = { rx: 0, ry: 0, rr: 0, sx: 1, sy: 1, al: 1, fl: 0, hx: 0, hy: 0, to: 0, tw: 0, hd: 0, nx: 0, ny: 0, nr: 0, fx: 0, fy: 0, fr: 0, wv: 0, mo: 0, eye: 'open' };
export function keyed(base, keys) {
  let acc = { ...base }; const K = keys.map(([t, ch, e]) => (acc = { ...acc, ...ch }, { t, p: acc, e: E[e || 'io'] }));
  return t => {
    if (t <= K[0].t) return { ...K[0].p };
    for (let i = 1; i < K.length; i++) if (t < K[i].t) {
      const a = K[i - 1], b = K[i], k = b.e((t - a.t) / (b.t - a.t)), o = {};
      for (const n in b.p) o[n] = typeof b.p[n] === 'number' ? lerp(a.p[n], b.p[n], k) : (k > .5 ? b.p[n] : a.p[n]);
      return o;
    }
    return { ...K[K.length - 1].p };
  };
}
export const TAU = Math.PI * 2, sn = v => Math.sin(v * TAU), cs = v => Math.cos(v * TAU);
// Foot path for one leg: on the ground for `st` of the cycle, then swings forward.
export function step(k, S, lift, st = .58) {
  k = ((k % 1) + 1) % 1;
  if (k < st) { const u = k / st; return [lerp(S, -S, u), 0 - Math.max(0, u - .72) * 26, u < .14 ? lerp(-16, 0, u / .14) : u > .66 ? lerp(0, 38, (u - .66) / .34) : 0]; }
  const u = (k - st) / (1 - st), e = E.io(u); return [lerp(-S, S, e), -7 * (1 - u) - Math.sin(Math.PI * u) * lift, lerp(38, -16, E.io(Math.min(1, u * 1.15)))];
}


/* ---------- registry and drawing entry points ---------- */
export const CHAR = {};
// define('duck', { name, type, group, cost, role, S, h, box, stride, clips, tip? }). See README.md for every field.
export function define(id, C) { CHAR[id] = { box: [-215, -420, 470, 500], ...C, id }; }
// Bare character, no team outline. `still` leaves out whole-body travel (the caller adds it).
export function drawChar(c, id, clip, t, team, lw = 1, still, noTrail) {
  const C = CHAR[id], K = C.clips[clip], p = K.pose(t), at = [p.rx, p.ry]; if (still) p.rx = p.ry = 0;
  G.c = c; G.lw = lw * (C.lw || 1); G.lx = .5; G.ly = -.86;
  if (p.al > .02) C.S.draw(p, team, t / K.dur * TAU * (K.k || 1), clip, t);
  if (!noTrail && K.trail) drawTrail(c, id, clip, t, team);
  if (still) [p.rx, p.ry] = at;
  return p;
}
// Weapon arc. C.tip(clip, t) gives [outer point, inner point] of the blade at a time.
export function drawTrail(c, id, clip, t, team) {
  const C = CHAR[id]; for (const [a, b] of C.clips[clip].trail || []) if (t > a && t < b) {
    const head = Math.min(t, a + .1), tail = clamp(a + (t - a - .05) * .85, a, head), age = clamp((t - a - .1) / (b - a - .1), 0, 1), n = 18, O = [], I = [];
    if (head - tail < .004) continue;
    for (let i = 0; i <= n; i++) { const k = i / n, q = C.tip(clip, lerp(tail, head, k)); O.push(q[0]); I.push([lerp(q[0][0], q[1][0], k * (1 - age)), lerp(q[0][1], q[1][1], k * (1 - age))]); }
    const P = poly(O.concat(I.reverse())); c.save(); c.lineJoin = 'round'; c.strokeStyle = TEAMS[team].main; c.lineWidth = 6; c.globalAlpha = .9 * (1 - age * age); c.stroke(P); c.fillStyle = '#fff'; c.fill(P); c.restore();
  }
}
// One finished frame on its own canvas: team-coloured outline, hit flash, no travel. Use it to bake sprites.
// scale = pixels per unit. Returns { c, p, box }: draw c at box (units), moved by p.rx, p.ry, with alpha p.al.
export const GLOW = 4;
const pads = {};
function pad(k, w, h) { const c = pads[k] ||= document.createElement('canvas'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height); return x; }
export function renderFrame(id, clip, t, team, scale, { lw = 1, glow = GLOW, into } = {}) {
  const [x, y, w, h] = CHAR[id].box, W = Math.ceil(w * scale), H = Math.ceil(h * scale), a = pad('a', W, H), b = pad('b', W, H);
  a.setTransform(scale, 0, 0, scale, -x * scale, -y * scale); const p = drawChar(a, id, clip, t, team, lw, 1, 1); a.setTransform(1, 0, 0, 1, 0, 0);
  if (p.fl > .02) { a.globalCompositeOperation = 'source-atop'; a.globalAlpha = p.fl; a.fillStyle = '#fff'; a.fillRect(0, 0, W, H); }
  b.drawImage(a.canvas, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = TEAMS[team].glow; b.fillRect(0, 0, W, H);
  const c = into || document.createElement('canvas'); c.width = W; c.height = H; const o = c.getContext('2d'), r = glow * scale * (CHAR[id].h < 150 ? .75 : 1);
  if (glow) for (let i = 0; i < 16; i++) o.drawImage(b.canvas, 0, 0, W, H, Math.cos(i * TAU / 16) * r, Math.sin(i * TAU / 16) * r, W, H);
  o.drawImage(a.canvas, 0, 0, W, H, 0, 0, W, H);
  if (CHAR[id].clips[clip].trail) { o.setTransform(scale, 0, 0, scale, -x * scale, -y * scale); drawTrail(o, id, clip, t, team); }
  return { c, p, box: [x, y, w, h] };
}
// Live drawing at the context's current transform (feet at 0,0). For close-ups; bake with renderFrame for crowds.
let live; export function drawTeam(c, id, clip, t, team, o = {}) {
  const m = c.getTransform(), s = Math.hypot(m.a, m.b), f = renderFrame(id, clip, t, team, s, { ...o, into: live ||= document.createElement('canvas') }), [x, y, w, h] = f.box;
  c.save(); c.globalAlpha *= f.p.al; c.translate(f.p.rx, f.p.ry); c.drawImage(f.c, x, y, w, h); c.restore(); return f.p;
}
