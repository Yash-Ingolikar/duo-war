// Stand-in character art from the playable concept, drawn in code. Feet at (0,0), up is negative, about 100 units tall, facing right.
export const Art = (() => {
  const INK = '#1b1230', T = Math.PI * 2;
  const mix = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  let c;
  const path = (pts, close) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); };
  const paint = (col, w = 3) => { c.fillStyle = col; c.fill(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
  const poly = (pts, col, w) => { path(pts, 1); paint(col, w); };
  const ell = (x, y, rx, ry, col, w = 3, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, T); paint(col, w); };
  const line = (pts, col, w) => { path(pts); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const at = (x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };
  // fill a path with flat colour plus one hard shadow on its back edge (cel shading)
  const cel = (draw, col, w = 3, dx = 7, dy = -3) => { draw(); c.fillStyle = mix(col.startsWith('#') ? col : '#888888', .74); c.fill(); c.save(); c.clip(); c.translate(dx, dy); draw(); c.fillStyle = col; c.fill(); c.restore(); draw(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
  const E = (x, y, rx, ry, r = 0) => () => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, T); };
  const P = pts => () => path(pts, 1);

  function limb(x, y, a1, l1, a2, l2, w, col, col2) {
    const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
    line([[x, y], [kx, ky], [ex, ey]], INK, w + 5); line([[x, y], [kx, ky], [ex, ey]], col, w);
    if (col2) { const mx = kx + Math.sin(a2) * l2 * .2, my = ky + Math.cos(a2) * l2 * .2; line([[mx, my], [ex, ey]], col2, w); }
    return [ex, ey, a2];
  }
  function pose(anim, f, ranged) {
    const s = Math.sin(f * T), k = Math.cos(f * T);
    const p = { l1: .1, l1b: .05, l2: -.12, l2b: -.2, a1: .35, a1b: .9, a2: -.2, a2b: .4, lean: 0, y: 0, head: 0 };
    if (anim === 'walk') Object.assign(p, { l1: .62 * s, l1b: .62 * s - Math.max(0, -k) * .95 - .06, l2: -.62 * s, l2b: -.62 * s - Math.max(0, k) * .95 - .06, a1: -.6 * s + .1, a1b: -.6 * s + .85, a2: .6 * s, a2b: .6 * s + .75, lean: .1, y: Math.abs(k) * 3 });
    if (anim === 'idle') Object.assign(p, { y: -s * 1, a1: .4 + s * .05, a1b: 1.1 + s * .06 });
    if (anim === 'atk') {
      if (ranged) { const r = f < .3 ? f / .3 : f < .5 ? 1 : 1 - (f - .5) * 2, kick = f > .3 && f < .5 ? .25 : 0; Object.assign(p, { a1: .3 + 1.25 * r + kick, a1b: .8 + .8 * r + kick, a2: .3 + .7 * r, a2b: 1 + .4 * r, l1: .35, l1b: .1, l2: -.35, l2b: -.45, lean: -.06 * r }); }
      else { const w = f < .35 ? -f / .35 * 2.7 : f < .6 ? -2.7 + (f - .35) / .25 * 4.2 : 1.5 - (f - .6) / .4 * 1.1; Object.assign(p, { a1: w, a1b: w + (f < .35 ? -.5 : .15), a2: -.5, a2b: .5, l1: .55, l1b: .15, l2: -.45, l2b: -.65, lean: f < .35 ? -.14 : .22, y: -2 }); }
    }
    if (anim === 'block') Object.assign(p, { a1: 1, a1b: 2.5, a2: .9, a2b: 2.3, l1: .4, l1b: 0, l2: -.4, l2b: -.6, lean: -.08, y: -5 });
    if (anim === 'jump') Object.assign(p, { l1: .9, l1b: -.3, l2: .1, l2b: -1, a1: -.8, a1b: -.2, a2: 1.2, a2b: 1.6, lean: .1 });
    if (anim === 'hurt') Object.assign(p, { a1: -.9, a1b: -.4, a2: 1.1, a2b: 1.5, l1: .5, l1b: .2, l2: -.2, l2b: -.5, lean: -.35, head: -.25 });
    if (anim === 'dash') Object.assign(p, { l1: 1, l1b: .5, l2: -1, l2b: -1.2, a1: 1.5, a1b: 1.6, a2: -1, a2b: -.6, lean: .45, y: -12 });
    if (anim === 'cast') Object.assign(p, { a1: 2.7, a1b: 2.9, a2: 2.4, a2b: 2.8, l1: .35, l1b: .1, l2: -.35, l2b: -.45, lean: -.05, y: s * 2 });
    return p;
  }
  function human(L, p) {
    const w = L.w || 1, lw = 9 * w, aw = 7.5 * w, sk = L.skin || '#e8b287';
    c.save(); c.translate(0, p.y * -1);
    const hipY = -47, sh = -81;
    if (L.cape) { const s = p.lean * 30; cel(P([[-6, sh + 2], [6, sh + 2], [-14 - s, -14], [-32 - s, -20]]), L.cape); }
    c.save(); c.translate(0, hipY); c.rotate(p.lean); c.translate(0, -hipY);
    limb(-2, sh + 5, p.a2, 17, p.a2b, 15, aw, mix(L.sleeve || L.top, .72), L.short ? mix(sk, .75) : 0); c.restore();
    const shoe = (e, k) => { c.beginPath(); c.ellipse(e[0] + 4, e[1] + 1, 8, 4.4, 0, 0, T); paint(k ? mix(L.shoe || '#3a2c4a', .8) : L.shoe || '#3a2c4a', 2.5); };
    shoe(limb(-3 * w, hipY, p.l2, 23, p.l2b, 21, lw, mix(L.pants, .72), L.shorts ? mix(sk, .75) : 0), 1);
    shoe(limb(3 * w, hipY, p.l1, 23, p.l1b, 21, lw, L.pants, L.shorts ? sk : 0));
    c.translate(0, hipY); c.rotate(p.lean); c.translate(0, -hipY);
    const b = 13 * w, h = 10 * w;
    if (L.robe) cel(P([[-h, hipY - 8], [h, hipY - 8], [h + 6 + L.robe * 5, hipY + L.robe * 36], [-h - 6 - L.robe * 5, hipY + L.robe * 36]]), L.robeC || L.top);
    if (L.back) L.back();
    cel(P([[-b, sh + 1], [b, sh + 1], [h, hipY], [-h, hipY]]), L.top);
    if (L.chest) L.chest(w);
    at(1, -89, p.head, () => { c.translate(0, 0); head(L, sk); });
    const e = limb(2, sh + 6, p.a1, 17, p.a1b, 15, aw, L.sleeve || L.top, L.short ? sk : 0);
    ell(e[0], e[1], 5 * w, 5 * w, sk, 2.5);
    if (L.prop) at(e[0], e[1], -e[2], L.prop);
    c.restore();
  }
  function head(L, sk) {
    if (L.hairBack) L.hairBack();
    line([[0, 6], [0, 12]], INK, 11); line([[0, 6], [0, 12]], mix(sk.startsWith('#') ? sk : '#e8b287', .8), 7);
    cel(E(1, -4, 10.5, 11.5), sk, 3, 5, -1);
    const y = -5;
    if (L.shades) { poly([[-1, y - 4], [12, y - 4], [11, y + 2], [6, y + 3], [4, y], [2, y + 3], [-1, y + 2]], INK, 1); line([[3, y - 2], [5, y - 2]], '#fff', 1.4); }
    else { for (const x of [3, 8.5]) { ell(x, y, 2.1, 2.7, '#fff', 0); ell(x + .6, y, 1.3, 1.9, L.eye || INK, 0); } line([[0, y - 5], [4.6, y - 3.6]], INK, 1.9); line([[7, y - 3.6], [11, y - 5]], INK, 1.9); }
    line([[4, 3], [8, 2.6]], INK, 1.7);
    if (L.face) L.face();
    if (L.hair) L.hair();
  }
  const cap = (col, brim = 1) => () => { c.beginPath(); c.arc(0, -7, 12, Math.PI, 0); c.closePath(); paint(col); if (brim) poly([[6, -9], [21, -7], [20, -4], [6, -5]], mix(col, .8), 2.5); };
  const hair = (col, k = 0) => () => { c.beginPath(); c.moveTo(-11, 1); c.lineTo(-13, -10); c.quadraticCurveTo(-6, -21 - k, 7, -17 - k); c.quadraticCurveTo(14, -13, 11, -8); c.quadraticCurveTo(2, -13, -5, -7); c.closePath(); paint(col); };
  const longHair = col => () => { c.beginPath(); c.moveTo(4, -16); c.quadraticCurveTo(-18, -18, -15, 8); c.lineTo(-17, 24); c.lineTo(0, 21); c.lineTo(4, 0); c.closePath(); paint(col); };
  const beard = (col, l = 8) => () => { c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(4, 1, 11, 0); c.quadraticCurveTo(11, 6 + l, 4, 7 + l); c.quadraticCurveTo(-5, 8, -6, 0); paint(col, 2.5); };
  const stache = col => () => line([[1, 1.4], [6, -.6], [11, 1.4]], col, 3.4);
  const stick = (col, l = 40, w = 5) => () => { line([[0, -8], [0, l]], INK, w + 4); line([[0, -8], [0, l]], col, w); };
  const gun = (l = 24, col = '#4b4560') => () => { c.rotate(Math.PI / 2); poly([[-6, -4], [l, -4], [l, 2], [6, 2], [4, 9], [-3, 9]], col, 2.5); };
  const blade = (l = 46, col = '#e9f2ff') => () => { c.rotate(.2); poly([[-2.6, 4], [2.6, 4], [4, l], [-1, l + 6]], col, 2.5); poly([[-7, 2], [7, 2], [7, 6], [-7, 6]], '#ffb400', 2); line([[0, -10], [0, 1]], INK, 5); };
  const mic = () => { line([[0, -6], [0, 9]], INK, 7); ell(0, 12, 6, 6, '#c9cbd8', 2.5); };
  const tie = col => () => { poly([[-1, -79], [6, -79], [5, -74], [8, -56], [3, -51], [-1, -56], [0, -74]], col, 2); };
  const text = (t, x, y, s, col = '#fff') => { c.font = `900 ${s}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.fillStyle = col; c.fillText(t, x, y); };

  const H = { // people
    10: { w: 1.25, top: '#7fd1e8', pants: '#3c4a7a', skin: '#b9c4d6', eye: '#ff2d55', hair: () => { c.beginPath(); c.roundRect(-12, -20, 25, 12, 4); paint('#8e9bb3'); line([[0, -20], [0, -30]], INK, 3); ell(0, -31, 3.6, 3.6, '#ff2d55', 2.5); }, chest: () => { ell(3, -66, 6, 6, '#ffe14d', 2.5); }, prop: mic },
    11: { top: '#ffb400', pants: '#2b2f55', hair: hair('#241a33', 3), face: beard('#241a33', 2), prop: mic, chest: () => line([[2, -80], [4, -50]], INK, 2) },
    12: { w: 1.15, top: '#2347a0', pants: '#20387e', skin: '#ffb27a', hair: () => { c.beginPath(); c.moveTo(-12, 0); c.lineTo(-12, -13); c.quadraticCurveTo(2, -27, 19, -14); c.quadraticCurveTo(12, -8, 0, -11); c.lineTo(-7, -4); c.closePath(); paint('#ffd94a'); }, chest: tie('#e8332a'), prop: () => ell(0, 5, 8, 9, '#ffb27a', 3) },
    13: { top: '#ff8a1f', sleeve: '#fff3d6', pants: '#fff3d6', robe: .45, robeC: '#fff3d6', face: beard('#ffffff', 9), hair: () => { for (const [x, y, r] of [[-9, -11, 6], [-3, -17, 7], [6, -17, 6.5], [11, -12, 4.5]]) ell(x, y, r, r, '#ffffff', 2.5); }, prop: () => { ell(0, 8, 9, 8, '#fff7e0', 2.5); ell(0, 1, 9, 4, '#4fae4a', 2.5); } },
    14: { top: '#5f7a3a', pants: '#4e6530', chest: () => { poly([[-10, -74], [11, -74], [10, -54], [-9, -54]], '#46592b', 2.5); }, hair: () => { c.beginPath(); c.arc(0, -6, 14, Math.PI, 0); c.closePath(); paint('#46592b'); line([[-14, -6], [15, -6]], INK, 4); }, prop: gun(36, '#3b3d3a') },
    15: { w: 1.25, top: '#c9a368', pants: '#a9834c', face: stache(INK), shades: 1, hair: cap('#a9834c'), chest: () => { line([[-10, -50], [10, -50]], '#5a2f1a', 6); poly([[4, -72], [9, -70], [7, -64], [2, -66]], '#ffe14d', 2); }, prop: stick('#b0713a', 38) },
    16: { top: '#2a2438', pants: '#2a2438', robe: .4, robeC: '#352d49', hairBack: longHair('#1f1829'), hair: hair('#30263f'), face: beard('#30263f', 3), prop: gun(20) },
    17: { w: 1.4, top: '#d63a3a', sleeve: '#d9995f', skin: '#d9995f', pants: '#30558c', hair: hair('#2b1d1d', 4), chest: w => { line([[0, -80], [2, -50]], INK, 2.5); }, prop: () => { ell(0, 5, 9, 10, '#d9995f', 3); line([[-8, -4], [8, -4]], '#36c7d0', 5); } },
    18: { top: '#ff5fa8', pants: '#f0b48e', robe: .5, hairBack: longHair('#7a3b20'), hair: hair('#8c4526', 2), shoe: '#ff5fa8', short: 1, prop: () => { c.rotate(1.2); c.beginPath(); c.roundRect(-5, -4, 11, 18, 3); paint('#33d1ff', 2.5); } },
    19: { top: '#1f1b2d', pants: '#1f1b2d', robe: .55, robeC: '#7a1fd1', hairBack: longHair('#c2186b'), hair: hair('#d81b72', 3), shades: 1, shoe: '#ffb400', short: 1, prop: () => { line([[-5, 14], [0, 0], [5, 14]], '#ffb400', 3); c.beginPath(); c.roundRect(-11, 13, 22, 16, 4); paint('#e8332a', 3); } },
    20: { top: '#ff9a2e', pants: '#ff9a2e', robe: .8, sleeve: '#c98b5d', skin: '#c98b5d', hair: () => { hair('#5a4a4a')(); ell(-2, -23, 6.5, 6, '#5a4a4a'); }, face: beard('#6b5a5a', 13), chest: () => line([[-8, -80], [0, -62], [10, -80]], '#8a3b1d', 4), prop: stick('#7b4a25', 34, 4) },
    21: { top: '#5b2aa8', pants: '#5b2aa8', robe: 1, eye: '#b4ff3b', hairBack: () => cel(E(-2, -5, 16, 18), '#43208a'), hair: () => { c.beginPath(); c.arc(-1, -5, 15, Math.PI * .85, Math.PI * 1.85); c.quadraticCurveTo(0, -14, -9, 6); c.closePath(); paint('#5b2aa8'); }, chest: () => ell(2, -64, 6, 4, '#b4ff3b', 2.5), prop: () => ell(0, 10, 8, 8, '#b4ff3b', 3) },
    22: { k: .8, top: '#f3f0ff', pants: '#f7dfe3', skin: '#fbeef0', robe: .7, eye: '#e8332a', hairBack: longHair('#2a2036'), hair: hair('#2a2036', 1), short: 1, face: () => { ell(9, 0, 2.4, 1.6, '#ff8fa8', 0); }, prop: blade(20) },
    23: { top: '#26223a', pants: '#26223a', robe: 1.05, skin: '#d8efe6', eye: '#19e0a6', hairBack: () => cel(P([[-12, -16], [8, -20], [6, 18], [-18, 24]]), '#26223a'), hair: () => { c.beginPath(); c.moveTo(-11, 4); c.lineTo(-13, -10); c.quadraticCurveTo(0, -24, 13, -10); c.quadraticCurveTo(0, -14, -4, 4); c.closePath(); paint('#fff'); }, chest: () => { poly([[-9, -81], [11, -81], [8, -72], [-6, -72]], '#fff', 2); }, prop: () => ell(0, 10, 7, 7, '#19e0a6', 3) },
    24: { w: 1.35, top: '#3fbf4a', pants: '#3a5fa8', shorts: 1, short: 1, hair: cap('#3fbf4a'), chest: () => text('JS', 1, -60, 14), prop: () => { ell(0, 5, 9, 10, '#e8b287', 3); line([[-8, -5], [8, -5]], '#fff', 5); } },
    25: { top: '#c8102e', pants: '#ffffff', shorts: 1, short: 1, hair: hair('#2b1d1d', 6), shoe: '#ffe14d', chest: () => text('7', 1, -58, 19), prop: 0 },
    26: { top: '#e8eefb', pants: '#4a4f63', skin: '#9fc58a', eye: '#e8332a', hair: hair('#4a3b33'), chest: () => { tie('#3b6fd6')(); }, prop: () => { c.rotate(1.3); poly([[-3, -3], [22, -3], [22, 13], [-3, 13]], '#8d93a8', 2.5); } },
    27: { w: 1.12, top: '#5a5f7a', pants: '#474b63', skin: '#8fb87b', eye: '#e8332a', hair: () => { line([[-11, -3], [-12, -9]], '#4a3b33', 5); }, face: () => { ell(3, -5, 3.6, 3.6, 'rgba(255,255,255,.35)', 1.8); ell(9.6, -5, 3, 3.6, 'rgba(255,255,255,.35)', 1.8); }, chest: tie('#e8332a'), prop: () => { poly([[-9, 4], [11, 4], [11, 18], [-9, 18]], '#fff', 2.5); line([[-9, 4], [1, 12], [11, 4]], INK, 2); } },
    28: { top: '#e8b287', pants: '#ffffff', shorts: 1, robe: .5, robeC: '#58c7f0', shoe: '#ff7fb0', hair: () => { c.beginPath(); c.arc(0, -8, 14, Math.PI * .95, .1); c.closePath(); paint('#ff9ccc'); }, prop: () => { line([[0, -6], [0, 16]], INK, 7); line([[0, -6], [0, 16]], '#b0713a', 4); poly([[-7, 13], [7, 13], [6, 23], [-6, 23]], '#ffe9b0', 2.5); } },
    29: { top: '#ff4fb0', pants: '#f3c8a8', robe: .42, shoe: '#ffffff', skin: '#f6cba9', hairBack: longHair('#ffe07a'), hair: hair('#ffe07a', 2), chest: () => { for (const [x, y] of [[-5, -72], [5, -66], [-2, -58]]) ell(x, y, 1.7, 1.7, '#fff', 0); }, prop: () => { c.rotate(1.9); line([[0, 0], [30, 0]], INK, 7); line([[0, 0], [30, 0]], '#8a4b2a', 4); ell(-6, 0, 11, 9, '#d9853b', 3); ell(-6, 0, 3, 3, INK, 0); } },
  };
  const HEROES = [
    { w: 1.1, top: '#c6283a', pants: '#2b2b52', robe: .55, robeC: '#2b2b52', sleeve: '#3d3d70', skin: '#efc19b', chest: () => { for (const y of [-74, -65, -56]) line([[-11, y], [12, y]], '#ffb400', 2.6); }, hairBack: () => poly([[-6, -14], [-22, -6], [-26, 10], [-12, 0]], '#1f1a33'), hair: () => { hair('#1f1a33', 1)(); poly([[-2, -16], [-12, -34], [3, -21], [14, -34], [9, -15]], '#ffb400', 2.5); }, prop: blade(50) },
    { top: '#2d2350', pants: '#241b42', sleeve: '#3a2e66', skin: '#e3b18c', cape: '#7b2ff2', eye: '#b06bff', hair: () => { c.beginPath(); c.arc(0, -6, 13.5, Math.PI * .9, Math.PI * 1.97); c.quadraticCurveTo(2, -14, -6, 4); c.closePath(); paint('#2d2350'); }, face: () => { poly([[-8, -1], [12, -1], [10, 8], [-5, 9]], '#7b2ff2', 2.5); }, chest: () => line([[-12, -78], [10, -50]], '#c9cbd8', 3), prop: blade(26) },
    { top: '#8a4a24', pants: '#3b4a66', sleeve: '#a65b2c', skin: '#d99e70', robe: .6, robeC: '#8a4a24', face: () => { poly([[-8, 1], [12, 1], [4, 14]], '#e8332a', 2.5); }, hair: () => { ell(1, -12, 23, 4.6, '#5c3117'); poly([[-10, -13], [-8, -26], [10, -26], [12, -13]], '#5c3117'); line([[-9, -15], [11, -15]], '#ffb400', 3); }, chest: () => line([[-13, -80], [8, -50]], '#ffb400', 3.4), prop: gun(24, '#c9cbd8') },
    { top: '#126a8a', pants: '#0e4f68', robe: 1, sleeve: '#1b8bb0', skin: '#f0c7a4', cape: '#ff7a1f', eye: '#1fd1ff', hairBack: longHair('#f4f7ff'), hair: hair('#f4f7ff', 6), chest: () => ell(2, -66, 5, 6, '#ffb400', 2.5), prop: () => { c.rotate(-1.75); stick('#6b4226', 40, 4)(); line([[0, -30], [0, 0]], INK, 8); line([[0, -30], [0, 0]], '#6b4226', 4); ell(0, 44, 8, 8, '#ff7a1f', 3); ell(1, 43, 3.4, 3.4, '#ffe14d', 0); } },
  ];

  // creatures and objects: a body shape with little arms, legs and an angry face
  const eyes = (x, y, k = 1, col = INK) => { for (const d of [-6, 6]) { ell(x + d * k, y, 4.6 * k, 5.6 * k, '#fff', 2); ell(x + d * k + 1.4 * k, y + .6, 2.1 * k, 2.8 * k, col, 0); } line([[x - 12 * k, y - 9 * k], [x - 2 * k, y - 4 * k]], INK, 3.2 * k); line([[x + 12 * k, y - 9 * k], [x + 2 * k, y - 4 * k]], INK, 3.2 * k); };
  const grin = (x, y, w = 8) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w, x + w, y); c.closePath(); paint('#fff', 2.4); };
  function legs(p, y, sp, col, w = 7, l = 1) { const h = -y / 2 * l; for (const [a, b, d, k] of [[p.l2, p.l2b, -sp, .74], [p.l1, p.l1b, sp, 1]]) { const e = limb(d, y, a, h, b, h, w, mix(col, k)); ell(e[0] + 3, e[1], 7, 4, mix(col, k * .9), 2.5); } }
  function arms(p, x, y, col, front, w = 6.5, l = 13) { const e = front ? limb(x, y, p.a1, l, p.a1b, l, w, col) : limb(-x, y, p.a2, l, p.a2b, l, w, mix(col, .74)); if (front) ell(e[0], e[1], w * .75, w * .75, col, 2.5); }
  const C = {
    0: p => { legs(p, -20, 6, '#ff9a1f', 4.5); cel(() => { c.beginPath(); c.moveTo(-34, -44); c.quadraticCurveTo(-22, -34, -8, -44); c.quadraticCurveTo(14, -50, 22, -34); c.quadraticCurveTo(20, -14, -4, -14); c.quadraticCurveTo(-30, -16, -34, -44); }, '#ffe14d'); cel(E(12, -56, 15, 14), '#ffe14d'); const o = Math.max(0, p.a1 - .6) * 5; poly([[24, -60], [42, -56 - o], [25, -53]], '#ff9a1f'); poly([[24, -53], [38, -50 + o], [23, -48]], '#e87c10'); eyes(15, -60, .62); at(-6, -32, p.a2 * .5, () => cel(E(-4, 2, 13, 8), '#ffcf26')); },
    1: p => { legs(p, -30, 9, '#4c86b8', 9); poly([[-14, -60], [-46, -70], [-36, -44], [-16, -36]], '#4c86b8'); arms(p, 12, -58, '#4c86b8', 0, 8, 15); cel(() => { c.beginPath(); c.moveTo(-18, -26); c.quadraticCurveTo(-30, -92, 8, -108); c.quadraticCurveTo(40, -98, 40, -78); c.quadraticCurveTo(22, -70, 20, -26); c.closePath(); }, '#5b9bd1'); c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(-2, -64, 26, -72); c.quadraticCurveTo(20, -50, 18, -28); c.closePath(); paint('#fff', 2.4); poly([[-14, -78], [-36, -98], [-18, -98]], '#4c86b8'); poly([[10, -78], [38, -80], [28, -70], [14, -68]], '#c8253c', 2.4); for (const x of [16, 22, 28]) poly([[x - 3, -79], [x + 3, -79], [x, -73]], '#fff', 1); eyes(17, -90, .6); arms(p, 10, -56, '#5b9bd1', 1, 9, 16); },
    2: p => { legs(p, -22, 5, '#3a8f3f', 5); arms(p, 9, -44, '#e8332a', 0); cel(() => { c.beginPath(); c.moveTo(-4, -78); c.quadraticCurveTo(24, -78, 19, -46); c.quadraticCurveTo(12, -20, -22, -10); c.quadraticCurveTo(-8, -28, -15, -50); c.quadraticCurveTo(-18, -72, -4, -78); }, '#f03a2e'); poly([[-10, -74], [2, -84], [14, -73], [2, -70]], '#3a8f3f'); line([[2, -82], [-4, -94]], INK, 7); line([[2, -82], [-4, -94]], '#3a8f3f', 3.5); eyes(4, -56, .8); grin(4, -41, 7); arms(p, 9, -42, '#f03a2e', 1); },
    3: p => { const w = Math.sin(p.l1 * 3) * 12; poly([[-12, -66], [-52, -98 - w], [-46, -68], [-30, -58]], '#a81f3c'); poly([[-10, -26], [-52, -20], [-40, -34], [-14, -44]], '#c22f3f'); legs(p, -28, 10, '#d8404a', 10); cel(E(0, -48, 22, 27), '#e2484f'); c.beginPath(); c.ellipse(7, -44, 12, 20, 0, 0, T); paint('#ffd27a', 2.4); cel(() => { c.beginPath(); c.moveTo(-14, -84); c.quadraticCurveTo(-6, -108, 18, -102); c.lineTo(42, -88); c.quadraticCurveTo(42, -76, 24, -76); c.lineTo(-2, -70); c.closePath(); }, '#e2484f'); poly([[-6, -98], [-20, -116], [4, -104]], '#ffd27a'); poly([[8, -103], [2, -122], [16, -103]], '#ffd27a'); eyes(12, -90, .62); line([[22, -80], [38, -82]], INK, 2.4); ell(36, -88, 1.6, 1.6, INK, 0); arms(p, 10, -56, '#e2484f', 1, 8, 13); },
    4: p => { legs(p, -20, 7, '#2f8f4e', 6); arms(p, 12, -48, '#2f8f4e', 0, 9, 13); cel(() => { c.beginPath(); c.roundRect(-17, -86, 34, 70, 17); }, '#3fb465'); for (const [x, y] of [[-8, -74], [9, -72], [-9, -34], [8, -28], [-10, -54]]) line([[x - 3, y - 3], [x + 3, y + 3]], '#d9ffd9', 2.4); ell(2, -88, 7, 5, '#ff5fa8', 2.5); eyes(3, -62, .8); line([[-3, -46], [9, -46]], INK, 3); arms(p, 12, -46, '#3fb465', 1, 10, 14); },
    5: p => { legs(p, -24, 8, '#6b4226', 7); arms(p, 18, -46, '#6b4226', 0); cel(E(0, -50, 27, 28), '#8a5a33'); for (const [x, y] of [[-14, -62], [-16, -40], [14, -30], [-4, -28]]) line([[x, y], [x + 5, y + 5]], '#5a371d', 2.4); poly([[-4, -76], [-26, -94], [-2, -86], [2, -104], [8, -86], [30, -92], [8, -76]], '#4fae4a'); eyes(5, -54, .95); grin(5, -39, 9); arms(p, 20, -46, '#8a5a33', 1); },
    6: p => { legs(p, -18, 6, '#6c7488', 5); cel(P([[-18, -18], [-22, -40], [-6, -56], [16, -52], [23, -32], [14, -14]]), '#a4adc2'); eyes(4, -38, .75); line([[0, -25], [9, -26]], INK, 2.6); arms(p, 17, -32, '#a4adc2', 1, 5.5, 10); },
    7: p => { legs(p, -26, 14, '#5f5a6e', 12); arms(p, 26, -66, '#5f5a6e', 0, 14, 20); cel(P([[-34, -24], [-40, -64], [-20, -96], [14, -102], [38, -76], [38, -36], [22, -20]]), '#847d96', 3.5, 10, -5); line([[-26, -70], [-14, -60], [-18, -48]], INK, 2.6); line([[22, -40], [14, -32]], INK, 2.6); eyes(10, -72, 1.15, '#e8332a'); line([[-2, -48], [22, -50]], INK, 4); arms(p, 26, -64, '#847d96', 1, 16, 22); },
    8: p => { legs(p, -18, 5, '#8a8fa3', 5); arms(p, 11, -30, '#8a8fa3', 0, 5); cel(() => { c.beginPath(); c.moveTo(-9, -32); c.quadraticCurveTo(-26, -48, -20, -64); c.quadraticCurveTo(-12, -82, 4, -81); c.quadraticCurveTo(24, -78, 24, -58); c.quadraticCurveTo(22, -44, 11, -32); c.closePath(); }, '#fff04d'); poly([[-9, -34], [11, -34], [9, -15], [-7, -15]], '#aab0c4'); line([[-9, -27], [10, -27]], INK, 2.2); line([[-9, -21], [9, -21]], INK, 2.2); eyes(4, -60, .8); grin(4, -46, 6); arms(p, 11, -29, '#aab0c4', 1, 5.5, 13); for (const [x, y, a, b] of [[-30, -70, -38, -74], [-20, -88, -25, -96], [6, -92, 6, -101], [28, -84, 34, -91]]) line([[x, y], [a, b]], '#ffb400', 4); },
    9: p => { const o = p.l1 * 5; poly([[-4, -34 + o], [12, -34 + o], [4, -20 + o], [13, -20 + o], [-6, 2 + o], [-1, -14 + o], [-10, -14 + o]], '#ffe14d'); c.save(); c.translate(0, o); c.beginPath(); for (const [x, y, r] of [[-24, -48, 17], [22, -48, 19], [-10, -66, 21], [12, -70, 20], [0, -44, 20]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, T); } c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.fillStyle = '#6a5aa8'; c.fill(); c.save(); c.clip(); c.translate(5, -7); c.beginPath(); for (const [x, y, r] of [[-24, -48, 15], [22, -48, 17], [-10, -66, 20], [12, -70, 19], [0, -44, 14]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, T); } c.fillStyle = '#8b7bd0'; c.fill(); c.restore(); eyes(8, -58, 1.05, '#7a1fd1'); line([[2, -42], [16, -43]], INK, 3); c.restore(); },
  };
  C.walkless = [9];

  function troop(ctx, id, anim, f, ranged) {
    c = ctx; c.lineJoin = c.lineCap = 'round'; const p = pose(anim, f, ranged);
    c.save(); if (C[id]) { c.translate(0, p.y * -1 - 2); c.rotate(p.lean * .6); C[id](p); } else { const L = H[id]; if (L.k) c.scale(L.k, L.k); human(L, p); } c.restore();
  }
  function hero(ctx, k, anim, f) { c = ctx; c.lineJoin = c.lineCap = 'round'; c.save(); human(HEROES[k], pose(anim, f, k > 1)); c.restore(); }
  // projectile art, drawn about 16 units wide, moving right
  function shot(ctx, id, t) {
    c = ctx; c.lineJoin = c.lineCap = 'round';
    ({ 0: () => { c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, -9, 8, 0); c.quadraticCurveTo(0, 9, -14, 0); paint('#4fc3ff', 2.4); }, 3: () => { ell(-6, 0, 13, 8, '#ff7a1f', 2.5); ell(0, 0, 8, 5, '#ffe14d', 0); }, 5: () => ell(0, 0, 9, 9, '#8a5a33'), 6: () => poly([[-5, -4], [3, -5], [6, 2], [-2, 5]], '#a4adc2', 2.4),
      9: () => poly([[-16, -3], [0, -7], [-2, -1], [14, -1], [-2, 7], [0, 1]], '#ffe14d', 2.4), 11: () => { text('HA', 0, 6, 18, '#1b1230'); text('HA', -1, 5, 17, '#ffb400'); }, 13: () => at(0, 0, t * .3, () => { for (const [x, y] of [[-5, 2], [4, 3], [0, -5]]) ell(x, y, 6, 6, '#fff7e0', 2.4); }),
      14: () => { line([[-10, 0], [6, 0]], INK, 5); line([[-10, 0], [6, 0]], '#ffe14d', 2.6); }, 16: () => { line([[-8, 0], [5, 0]], INK, 5); line([[-8, 0], [5, 0]], '#fff', 2.4); }, 18: () => { c.beginPath(); c.roundRect(-10, -8, 20, 13, 5); paint('#fff', 2.4); for (const x of [-5, 0, 5]) ell(x, -1.5, 1.6, 1.6, '#ff5fa8', 0); },
      21: () => { ell(0, 0, 9, 9, '#b4ff3b'); ell(3, 0, 3, 5, INK, 0); }, 23: () => { ell(-4, 0, 12, 7, '#19e0a6', 2.4); ell(3, -1, 2, 2.6, INK, 0); }, 25: () => at(0, 0, t * .5, () => { ell(0, 0, 8, 8, '#fff'); poly([[-3, -3], [3, -3], [4, 2], [0, 5], [-4, 2]], INK, 0); }), 27: () => { poly([[-10, -6], [10, -6], [10, 7], [-10, 7]], '#fff', 2.4); line([[-10, -6], [0, 2], [10, -6]], INK, 2); }, 29: () => { ell(-3, 5, 5, 4, '#ff4fb0', 2.4); line([[2, 5], [2, -10], [9, -7]], INK, 3); },
    }[id] || (() => ell(0, 0, 6, 6, '#fff')))();
  }
  return { troop, hero, shot, INK, mix };
})();
