// Hand-drawn (free style) kolams: festival motifs drawn as SVG paths in a 100x100 box.
// Run: node tools/free.js  -> data/packs/free-festival.json and data/extra-packs.json
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const T = Math.PI * 2;
const f = v => Math.round(v * 100) / 100;
const P = (x, y) => f(x) + ' ' + f(y);
const pol = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const C = { red: '#e53935', orange: '#fb8c00', yellow: '#fdd835', green: '#43a047', pink: '#ec407a', purple: '#8e24aa', blue: '#1e88e5', turmeric: '#f9a825', kumkum: '#c62828', leaf: '#2e7d32', white: '#ffffff', brown: '#8d5524', sky: '#29b6f6' };
function circle(cx, cy, r) { return 'M' + P(cx + r, cy) + 'A' + P(r, r) + ' 0 1 1 ' + P(cx - r, cy) + 'A' + P(r, r) + ' 0 1 1 ' + P(cx + r, cy) + 'Z'; }
function petal(cx, cy, r0, r1, a, w) { // teardrop from radius r0 to tip at r1
  const b = pol(cx, cy, r0, a), t = pol(cx, cy, r1, a), m = (r0 + r1) / 2, n = a + Math.PI / 2;
  const L = [cx + m * Math.cos(a) + w * Math.cos(n), cy + m * Math.sin(a) + w * Math.sin(n)];
  const R = [cx + m * Math.cos(a) - w * Math.cos(n), cy + m * Math.sin(a) - w * Math.sin(n)];
  return 'M' + P(...b) + 'Q' + P(...L) + ' ' + P(...t) + 'Q' + P(...R) + ' ' + P(...b) + 'Z';
}
function roundPetal(cx, cy, r0, r1, a, w) { // fuller petal with cubic curves
  const b = pol(cx, cy, r0, a), t = pol(cx, cy, r1, a), n = a + Math.PI / 2, k = r0 + (r1 - r0) * 0.75;
  const c = (r, s) => [cx + r * Math.cos(a) + s * w * Math.cos(n), cy + r * Math.sin(a) + s * w * Math.sin(n)];
  return 'M' + P(...b) + 'C' + P(...c(r0 + (r1 - r0) * 0.2, 1.2)) + ' ' + P(...c(k + (r1 - r0) * 0.3, 0.9)) + ' ' + P(...t) + 'C' + P(...c(k + (r1 - r0) * 0.3, -0.9)) + ' ' + P(...c(r0 + (r1 - r0) * 0.2, -1.2)) + ' ' + P(...b) + 'Z';
}
function wave(cx, cy, r, n, amp) { // scalloped ring
  let d = ''; const N = n * 16;
  for (let i = 0; i <= N; i++) { const a = i / N * T, rr = r + amp * Math.cos(a * n); const p = pol(cx, cy, rr, a); d += (i ? 'L' : 'M') + P(...p); }
  return d + 'Z';
}
function scallop(cx, cy, r, n, out) { // ring of arcs
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = i / n * T, a1 = (i + 1) / n * T, p0 = pol(cx, cy, r, a0), p1 = pol(cx, cy, r, a1), am = (a0 + a1) / 2;
    const c = pol(cx, cy, r + out, am);
    d += (i ? '' : 'M' + P(...p0)) + 'Q' + P(...c) + ' ' + P(...p1);
  }
  return d + 'Z';
}
function star(cx, cy, r1, r2, n, rot = -Math.PI / 2) { let d = ''; for (let i = 0; i < n * 2; i++) { const p = pol(cx, cy, i % 2 ? r2 : r1, rot + i * Math.PI / n); d += (i ? 'L' : 'M') + P(...p); } return d + 'Z'; }
function dotRing(cx, cy, r, n, dr, off = 0) { const out = []; for (let i = 0; i < n; i++) { const p = pol(cx, cy, r, off + i / n * T); out.push(circle(p[0], p[1], dr)); } return out.join(''); }
function spiral(cx, cy, r, turns, a0 = 0, dir = 1) { let d = ''; const N = 40 * turns; for (let i = 0; i <= N; i++) { const t = i / N, a = a0 + dir * t * turns * T, rr = r * (1 - t * 0.85); d += (i ? 'L' : 'M') + P(...pol(cx, cy, rr, a)); } return d; }
function leaf(x, y, len, a, w) { return petal(x, y, 0, len, a, w) + 'M' + P(x, y) + 'L' + P(...pol(x, y, len * 0.85, a)); }

const out = [];
let seq = 0;
function add(en, ta, tags, v, strokes, extra = {}) { out.push(Object.assign({ i: 'f' + String(++seq).padStart(3, '0'), k: 'f', en, ta, t: tags, v, vb: [0, 0, 100, 100], p: strokes }, extra)); }
const L = 'L';

// 1. Flowers (24)
const petalsList = [5, 6, 8, 8, 10, 12, 6, 8, 16, 9, 7, 12];
petalsList.forEach((n, i) => {
  const colour = i % 2 === 1;
  const s = [];
  const fills = [C.red, C.orange, C.pink, C.purple, C.yellow, C.blue];
  const fc = fills[i % fills.length];
  s.push({ d: circle(50, 50, 7 + (i % 3)), f: colour ? C.yellow : null });
  let d1 = ''; for (let k = 0; k < n; k++) d1 += (i % 3 === 2 ? petal : roundPetal)(50, 50, 9, 30 + (i % 4) * 3, k / n * T - Math.PI / 2, 7 + 24 / n);
  s.push({ d: d1, f: colour ? fc : null });
  if (i % 4 !== 3) { let d2 = ''; for (let k = 0; k < n; k++) d2 += petal(50, 50, 30 + (i % 4) * 3, 44, (k + 0.5) / n * T - Math.PI / 2, 4 + 12 / n); s.push({ d: d2, f: colour ? C.green : null }); }
  if (i % 3 === 0) s.push({ d: dotRing(50, 50, 47, n * 2, 1.2), f: L });
  add('Flower ' + n + ' petals', n + ' இதழ் பூ', ['Flower', 'Margazhi'].concat(colour ? ['Colour'] : []), n > 9 ? 2 : 1, s);
  // twin version: layered lotus-like flower
  const s2 = [{ d: circle(50, 50, 5), f: colour ? C.turmeric : null }];
  for (let layer = 0; layer < 3; layer++) { let d = ''; for (let k = 0; k < n; k++) d += roundPetal(50, 50, 5 + layer * 9, 22 + layer * 11, (k + layer * 0.5) / n * T - Math.PI / 2, 5 + 14 / n + layer); s2.push({ d, f: colour ? [C.yellow, C.orange, C.red][layer] : null }); }
  s2.push({ d: scallop(50, 50, 47, n * 2, 2.5) });
  add('Layered flower ' + n, 'அடுக்கு பூ ' + n, ['Flower'].concat(colour ? ['Colour'] : []).concat(i % 4 === 0 ? ['Competition'] : []), 2 + (n >= 10 ? 1 : 0) > 3 ? 3 : 2 + (n >= 10 ? 1 : 0), s2);
});

// 2. Lotus side view (6)
for (let i = 0; i < 6; i++) {
  const colour = i % 2 === 0, s = [];
  const n = 5 + (i % 3) * 2;
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k - (n - 1) / 2) * (Math.PI * 0.75 / (n - 1));
    s.push({ d: roundPetal(50, 66, 2, 36 - Math.abs(k - (n - 1) / 2) * 4, a, 7), f: colour ? (k % 2 ? C.pink : '#f48fb1') : null });
  }
  s.push({ d: 'M' + P(18, 70) + 'Q' + P(50, 82) + ' ' + P(82, 70), f: null });
  s.push({ d: 'M' + P(12, 80) + 'Q' + P(26, 74) + ' ' + P(40, 80) + 'Q' + P(54, 86) + ' ' + P(68, 80) + 'Q' + P(80, 74) + ' ' + P(90, 80), c: colour ? C.sky : L });
  s.push({ d: 'M' + P(16, 88) + 'Q' + P(30, 82) + ' ' + P(44, 88) + 'Q' + P(58, 94) + ' ' + P(72, 88) + 'Q' + P(80, 84) + ' ' + P(86, 88), c: colour ? C.sky : L });
  if (i >= 3) { s.push({ d: leaf(20, 72, 16, Math.PI * 1.1, 5), f: colour ? C.green : null }); s.push({ d: leaf(80, 72, 16, -Math.PI * 0.1, 5), f: colour ? C.green : null }); }
  add('Lotus ' + (i + 1), 'தாமரை ' + (i + 1), ['Lotus', 'Flower'].concat(colour ? ['Colour'] : []), i < 3 ? 1 : 2, s);
}

// 3. Mandala rings (14)
for (let i = 0; i < 14; i++) {
  const colour = i % 3 !== 0, s = [], n = [8, 12, 16, 10, 6, 24, 9][i % 7];
  s.push({ d: circle(50, 50, 5), f: colour ? C.kumkum : null });
  s.push({ d: star(50, 50, 16, 8, n / 2 | 0 || 4), f: colour ? C.yellow : null });
  s.push({ d: wave(50, 50, 22, n, 2.5) , f: null});
  let pd = ''; for (let k = 0; k < n; k++) pd += petal(50, 50, 24, 36, (k + 0.5) / n * T, 4 + 20 / n);
  s.push({ d: pd, f: colour ? [C.red, C.green, C.purple, C.orange][i % 4] : null });
  s.push({ d: scallop(50, 50, 38, n * (i % 2 ? 2 : 1), 4) });
  if (i % 2 === 0) s.push({ d: dotRing(50, 50, 46, n * 2, 1.1), f: L });
  if (i % 3 === 1) s.push({ d: circle(50, 50, 46.5) });
  add('Rangoli ring ' + (i + 1), 'வட்டக் கோலம் ' + (i + 1), ['Rangoli', 'Diwali'].concat(colour ? ['Colour'] : []).concat(i > 9 ? ['Competition'] : []), i < 4 ? 2 : 3, s);
}

// 4. Pongal pot (8)
function pot(i) {
  const colour = i % 2 === 1, s = [];
  const cane = i % 4 < 2;
  if (cane) {
    [[24, 92, 30, 10], [76, 92, 70, 10]].forEach(([x1, y1, x2, y2]) => {
      s.push({ d: 'M' + P(x1, y1) + 'L' + P(x2, y2), c: colour ? '#6d4c41' : L, w: 2.4 });
      for (let k = 1; k < 6; k++) { const t = k / 6, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; s.push({ d: 'M' + P(x - 2.5, y) + 'L' + P(x + 2.5, y), c: colour ? '#3e2723' : L }); }
      s.push({ d: leaf(x2, y2, 14, -Math.PI / 2 + (x1 < 50 ? -0.6 : 0.6), 3.5) + leaf(x2, y2, 12, -Math.PI / 2 + (x1 < 50 ? 0.4 : -0.4), 3), f: colour ? C.green : null });
    });
  }
  // pot body
  s.push({ d: 'M' + P(36, 46) + 'C' + P(18, 52) + ' ' + P(18, 84) + ' ' + P(38, 88) + 'L' + P(62, 88) + 'C' + P(82, 84) + ' ' + P(82, 52) + ' ' + P(64, 46) + 'Z', f: colour ? C.orange : null });
  s.push({ d: 'M' + P(36, 46) + 'L' + P(38, 40) + 'L' + P(62, 40) + 'L' + P(64, 46), f: colour ? C.brown : null });
  s.push({ d: 'M' + P(33, 40) + 'L' + P(67, 40) });
  // overflowing pongal
  s.push({ d: 'M' + P(38, 40) + 'Q' + P(36, 30) + ' ' + P(42, 32) + 'Q' + P(44, 24) + ' ' + P(50, 28) + 'Q' + P(56, 22) + ' ' + P(58, 31) + 'Q' + P(65, 29) + ' ' + P(62, 40), f: colour ? C.white : null });
  // band decoration
  s.push({ d: 'M' + P(24, 62) + 'Q' + P(50, 70) + ' ' + P(76, 62) });
  let dd = ''; for (let k = 0; k < 7; k++) { const x = 30 + k * 6.7, y = 64.5 + Math.sin(k / 6 * Math.PI) * 2.6; dd += circle(x, y, 1.6); }
  s.push({ d: dd, f: colour ? C.yellow : L });
  if (i % 4 === 1 || i % 4 === 3) { // sun
    s.push({ d: circle(50, 12, 6), f: colour ? C.yellow : null });
    let r = ''; for (let k = 0; k < 10; k++) { const a = k / 10 * T, p1 = pol(50, 12, 8, a), p2 = pol(50, 12, 11.5, a); r += 'M' + P(...p1) + 'L' + P(...p2); } s.push({ d: r, c: colour ? C.orange : L });
  }
  if (i >= 4) { // kolam dots at base
    let b = ''; for (let k = 0; k < 9; k++) b += circle(14 + k * 9, 96, 1.2); s.push({ d: b, f: L });
    s.push({ d: 'M' + P(10, 92) + 'Q' + P(50, 99) + ' ' + P(90, 92) });
  }
  add('Pongal pot ' + (i + 1), 'பொங்கல் பானை ' + (i + 1), ['Pongal'].concat(colour ? ['Colour'] : []), i < 4 ? 2 : 3, s);
}
for (let i = 0; i < 8; i++) pot(i);

// 5. Karumbu - sugarcane (4)
for (let i = 0; i < 4; i++) {
  const colour = i % 2 === 1, s = [];
  const pairs = i < 2 ? [[30, 95, 62, 8], [70, 95, 38, 8]] : [[20, 95, 40, 8], [50, 95, 50, 6], [80, 95, 60, 8]];
  pairs.forEach(([x1, y1, x2, y2]) => {
    s.push({ d: 'M' + P(x1, y1) + 'L' + P(x2, y2), c: colour ? '#5d4037' : L, w: 2.6 });
    let nd = ''; for (let k = 1; k < 8; k++) { const t = k / 8, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; nd += 'M' + P(x - 3, y + 0.5) + 'L' + P(x + 3, y - 0.5); } s.push({ d: nd, c: colour ? '#3e2723' : L });
    s.push({ d: leaf(x2, y2, 16, -Math.PI / 2 - 0.7, 3.5) + leaf(x2, y2, 18, -Math.PI / 2 + 0.7, 3.5) + leaf(x2, y2, 12, -Math.PI / 2, 3), f: colour ? C.green : null });
  });
  s.push({ d: 'M' + P(30, 70) + 'Q' + P(50, 78) + ' ' + P(70, 70) + 'L' + P(66, 76) + 'M' + P(30, 70) + 'L' + P(34, 76), c: colour ? C.red : L });
  add('Sugarcane ' + (i + 1), 'கரும்பு ' + (i + 1), ['Pongal', 'Karumbu'].concat(colour ? ['Colour'] : []), 1, s);
}

// 6. Maadu - cow face (4)
for (let i = 0; i < 4; i++) {
  const colour = i % 2 === 1, s = [];
  s.push({ d: 'M' + P(36, 30) + 'C' + P(30, 50) + ' ' + P(34, 74) + ' ' + P(42, 84) + 'Q' + P(50, 90) + ' ' + P(58, 84) + 'C' + P(66, 74) + ' ' + P(70, 50) + ' ' + P(64, 30) + 'Q' + P(50, 22) + ' ' + P(36, 30) + 'Z', f: colour ? '#ffffff' : null });
  s.push({ d: 'M' + P(38, 28) + 'C' + P(28, 22) + ' ' + P(24, 12) + ' ' + P(30, 4) + 'M' + P(62, 28) + 'C' + P(72, 22) + ' ' + P(76, 12) + ' ' + P(70, 4), c: colour ? C.orange : L, w: 2 });
  s.push({ d: 'M' + P(34, 36) + 'Q' + P(18, 34) + ' ' + P(14, 44) + 'Q' + P(26, 46) + ' ' + P(34, 42) + 'M' + P(66, 36) + 'Q' + P(82, 34) + ' ' + P(86, 44) + 'Q' + P(74, 46) + ' ' + P(66, 42), f: colour ? '#bcaaa4' : null });
  s.push({ d: circle(42, 48, 2.6) + circle(58, 48, 2.6), f: L });
  s.push({ d: 'M' + P(40, 72) + 'Q' + P(50, 66) + ' ' + P(60, 72) + 'Q' + P(62, 82) + ' ' + P(50, 84) + 'Q' + P(38, 82) + ' ' + P(40, 72) + 'Z', f: colour ? '#f8bbd0' : null });
  s.push({ d: circle(45.5, 76, 1.3) + circle(54.5, 76, 1.3), f: L });
  s.push({ d: 'M' + P(50, 30) + 'L' + P(46, 38) + 'L' + P(50, 42) + 'L' + P(54, 38) + 'Z', f: colour ? C.kumkum : null });
  if (i >= 2) { let b = ''; for (let k = 0; k < 9; k++) b += circle(34 + k * 4, 92 + Math.sin(k / 8 * Math.PI) * 3, 1.5); s.push({ d: 'M' + P(32, 90) + 'Q' + P(50, 98) + ' ' + P(68, 90) }); s.push({ d: b, f: colour ? C.yellow : L }); }
  add('Maadu (cow) ' + (i + 1), 'மாடு ' + (i + 1), ['Pongal', 'Mattu Pongal'].concat(colour ? ['Colour'] : []), 2, s);
}

// 7. Sun (5)
for (let i = 0; i < 5; i++) {
  const colour = i % 2 === 0, s = [];
  s.push({ d: circle(50, 50, 16), f: colour ? C.yellow : null });
  s.push({ d: circle(50, 50, 10), f: colour ? C.orange : null });
  const n = 12 + i * 2; let r = '';
  for (let k = 0; k < n; k++) {
    const a = k / n * T;
    if (i % 3 === 0) r += petal(50, 50, 19, 40, a, 3.5);
    else if (i % 3 === 1) { r += 'M' + P(...pol(50, 50, 19, a)); for (let q = 1; q <= 6; q++) r += 'L' + P(...pol(50, 50, 19 + q * 3.6, a + (q % 2 ? 0.06 : -0.06))); }
    else r += 'M' + P(...pol(50, 50, 19, a - 0.12)) + 'L' + P(...pol(50, 50, 40, a)) + 'L' + P(...pol(50, 50, 19, a + 0.12));
  }
  s.push({ d: r, f: colour && i % 3 !== 1 ? C.orange : null, c: colour ? C.orange : L });
  if (i > 1) s.push({ d: dotRing(50, 50, 45, n, 1.3), f: L });
  add('Sun ' + (i + 1), 'சூரியன் ' + (i + 1), ['Pongal', 'Sun'].concat(colour ? ['Colour'] : []), 1, s);
}

// 8. Lamps (8)
function agal(cx, cy, sc, colour, s) {
  s.push({ d: 'M' + P(cx - 20 * sc, cy) + 'Q' + P(cx, cy + 16 * sc) + ' ' + P(cx + 20 * sc, cy) + 'Q' + P(cx + 24 * sc, cy - 3 * sc) + ' ' + P(cx + 26 * sc, cy - 6 * sc) + 'L' + P(cx - 20 * sc, cy) + 'Z', f: colour ? C.orange : null });
  s.push({ d: 'M' + P(cx + 18 * sc, cy - 4 * sc) + 'C' + P(cx + 10 * sc, cy - 14 * sc) + ' ' + P(cx + 20 * sc, cy - 22 * sc) + ' ' + P(cx + 22 * sc, cy - 30 * sc) + 'C' + P(cx + 28 * sc, cy - 20 * sc) + ' ' + P(cx + 30 * sc, cy - 10 * sc) + ' ' + P(cx + 22 * sc, cy - 5 * sc) + 'Z', f: colour ? C.yellow : null });
}
for (let i = 0; i < 8; i++) {
  const colour = i % 2 === 0, s = [];
  if (i < 4) {
    agal(46, 62, 1.1, colour, s);
    if (i % 2 === 1) { s.push({ d: scallop(50, 66, 34, 14, 4) }); }
    let b = ''; for (let k = 0; k < 7; k++) b += circle(22 + k * 9.3, 86, 1.4); s.push({ d: b, f: colour ? C.red : L });
    if (i >= 2) { s.push({ d: leaf(14, 70, 14, -2.6, 4) + leaf(86, 70, 14, -0.5, 4), f: colour ? C.green : null }); }
    add('Agal vilakku ' + (i + 1), 'அகல் விளக்கு ' + (i + 1), ['Diwali', 'Karthigai', 'Lamp'].concat(colour ? ['Colour'] : []), 1, s);
  } else {
    // kuthu vilakku (tall lamp)
    s.push({ d: 'M' + P(30, 94) + 'L' + P(70, 94) + 'Q' + P(64, 86) + ' ' + P(54, 84) + 'L' + P(46, 84) + 'Q' + P(36, 86) + ' ' + P(30, 94) + 'Z', f: colour ? C.turmeric : null });
    s.push({ d: 'M' + P(47, 84) + 'L' + P(47, 50) + 'M' + P(53, 84) + 'L' + P(53, 50), w: 1.6 });
    s.push({ d: circle(50, 70, 4) + circle(50, 58, 3), f: colour ? C.turmeric : null });
    s.push({ d: 'M' + P(28, 46) + 'Q' + P(50, 58) + ' ' + P(72, 46) + 'L' + P(28, 46) + 'Z', f: colour ? C.turmeric : null });
    for (let k = 0; k < 3; k++) { const x = 34 + k * 16; s.push({ d: 'M' + P(x, 44) + 'C' + P(x - 4, 38) + ' ' + P(x - 1, 32) + ' ' + P(x, 26) + 'C' + P(x + 1, 32) + ' ' + P(x + 4, 38) + ' ' + P(x, 44) + 'Z', f: colour ? C.yellow : null }); }
    s.push({ d: 'M' + P(50, 46) + 'L' + P(50, 36) + 'M' + P(46, 30) + 'Q' + P(50, 18) + ' ' + P(54, 30) + 'Q' + P(50, 34) + ' ' + P(46, 30) + 'Z', f: colour ? C.turmeric : null });
    if (i >= 6) s.push({ d: scallop(50, 54, 46, 18, 3) });
    add('Kuthu vilakku ' + (i - 3), 'குத்து விளக்கு ' + (i - 3), ['Diwali', 'Karthigai', 'Lamp'].concat(colour ? ['Colour'] : []), 2, s);
  }
}

// 9. Stars (6)
for (let i = 0; i < 6; i++) {
  const colour = i % 2 === 1, n = [5, 6, 8, 5, 6, 8][i], s = [];
  s.push({ d: star(50, 50, 44, 20, n), f: colour ? C.blue : null });
  s.push({ d: star(50, 50, 28, 13, n, -Math.PI / 2 + Math.PI / n), f: colour ? C.yellow : null });
  s.push({ d: circle(50, 50, 7), f: colour ? C.red : null });
  if (i >= 3) s.push({ d: dotRing(50, 50, 32, n, 1.4, -Math.PI / 2), f: L });
  add('Star ' + n + ' points', n + ' முனை நட்சத்திரம்', ['New Year', 'Star', 'Christmas'].concat(colour ? ['Colour'] : []), i < 3 ? 1 : 2, s);
}

// 10. Izhai (creeper / vine) kolams (8)
for (let i = 0; i < 8; i++) {
  const colour = i % 2 === 1, s = [];
  if (i < 4) { // square frame of vines with curls
    let d = ''; const N = 4 + i;
    const side = (x1, y1, x2, y2) => { for (let k = 0; k < N; k++) { const t0 = k / N, t1 = (k + 1) / N, ax = x1 + (x2 - x1) * t0, ay = y1 + (y2 - y1) * t0, bx = x1 + (x2 - x1) * t1, by = y1 + (y2 - y1) * t1; const nx = -(y2 - y1) / 80 * 6 * (k % 2 ? 1 : -1), ny = (x2 - x1) / 80 * 6 * (k % 2 ? 1 : -1); d += (k === 0 ? 'M' + P(ax, ay) : '') + 'Q' + P((ax + bx) / 2 + nx, (ay + by) / 2 + ny) + ' ' + P(bx, by); } };
    side(10, 10, 90, 10); side(90, 10, 90, 90); side(90, 90, 10, 90); side(10, 90, 10, 10);
    s.push({ d });
    let lv = ''; [[10, 10], [90, 10], [90, 90], [10, 90]].forEach(([x, y], k) => { lv += spiral(x + (x < 50 ? 8 : -8), y + (y < 50 ? 8 : -8), 7, 1.5, k * Math.PI / 2); }); s.push({ d: lv, c: colour ? C.green : L });
    let lf = ''; for (let k = 0; k < N; k++) { const x = 10 + (k + 0.5) * 80 / N; lf += leaf(x, 10, 7, Math.PI / 2 + (k % 2 ? 0.6 : -0.6), 2.2) + leaf(x, 90, 7, -Math.PI / 2 + (k % 2 ? 0.6 : -0.6), 2.2); } s.push({ d: lf, f: colour ? C.green : null });
    s.push({ d: wave(50, 50, 18, 6 + i * 2, 3), f: colour ? C.pink : null });
    s.push({ d: circle(50, 50, 5), f: colour ? C.yellow : null });
  } else { // circular vine
    const n = 6 + (i - 4) * 2; let d = '';
    for (let k = 0; k <= n * 20; k++) { const a = k / (n * 20) * T, rr = 34 + 5 * Math.sin(a * n); d += (k ? 'L' : 'M') + P(...pol(50, 50, rr, a)); }
    s.push({ d: d + 'Z' });
    let sp = ''; for (let k = 0; k < n; k++) { const a = (k + 0.25) / n * T, p = pol(50, 50, 44, a); sp += spiral(p[0], p[1], 5, 1.4, a + Math.PI, 1); } s.push({ d: sp, c: colour ? C.green : L });
    let lf = ''; for (let k = 0; k < n; k++) { const a = (k + 0.75) / n * T, p = pol(50, 50, 30, a); lf += leaf(p[0], p[1], 9, a + Math.PI, 3); } s.push({ d: lf, f: colour ? C.green : null });
    s.push({ d: star(50, 50, 16, 8, n / 2 | 0), f: colour ? C.orange : null });
  }
  add('Izhai vine ' + (i + 1), 'இழைக் கோலம் ' + (i + 1), ['Izhai', 'Margazhi'].concat(colour ? ['Colour'] : []), i < 4 ? 2 : 3, s);
}

// 11. Peacock feather (3)
for (let i = 0; i < 3; i++) {
  const colour = i !== 1, s = [];
  const cx = 50, cy = 34;
  s.push({ d: 'M' + P(cx, 96) + 'Q' + P(cx - 4, 64) + ' ' + P(cx, 52), c: colour ? '#6d4c41' : L, w: 1.6 });
  let barbs = ''; for (let k = 0; k < 16; k++) { const y = 92 - k * 3, x = cx - (y - 52) * 0.1; barbs += 'M' + P(x, y) + 'Q' + P(x - 10, y - 6) + ' ' + P(x - 14 + k * 0.3, y - 14) + 'M' + P(x, y) + 'Q' + P(x + 10, y - 6) + ' ' + P(x + 14 - k * 0.3, y - 14); } s.push({ d: barbs, c: colour ? C.green : L });
  s.push({ d: 'M' + P(cx, 54) + 'C' + P(cx - 30, 40) + ' ' + P(cx - 18, 4) + ' ' + P(cx, 4) + 'C' + P(cx + 18, 4) + ' ' + P(cx + 30, 40) + ' ' + P(cx, 54) + 'Z', f: colour ? C.green : null });
  s.push({ d: 'M' + P(cx, 46) + 'C' + P(cx - 18, 38) + ' ' + P(cx - 12, 14) + ' ' + P(cx, 14) + 'C' + P(cx + 12, 14) + ' ' + P(cx + 18, 38) + ' ' + P(cx, 46) + 'Z', f: colour ? C.turmeric : null });
  s.push({ d: 'M' + P(cx, 40) + 'C' + P(cx - 9, 36) + ' ' + P(cx - 7, 22) + ' ' + P(cx, 22) + 'C' + P(cx + 7, 22) + ' ' + P(cx + 9, 36) + ' ' + P(cx, 40) + 'Z', f: colour ? C.blue : null });
  s.push({ d: circle(cx, 32, 3.4), f: colour ? '#0d47a1' : null });
  add('Peacock feather ' + (i + 1), 'மயில் இறகு ' + (i + 1), ['Peacock'].concat(colour ? ['Colour'] : []), 2, s);
}

// 12. Butterfly (3)
for (let i = 0; i < 3; i++) {
  const colour = i !== 2, s = [];
  const wing = (sx) => 'M' + P(50, 46) + 'C' + P(50 + sx * 10, 18) + ' ' + P(50 + sx * 44, 8) + ' ' + P(50 + sx * 40, 34) + 'C' + P(50 + sx * 38, 46) + ' ' + P(50 + sx * 20, 50) + ' ' + P(50, 52) + 'C' + P(50 + sx * 22, 54) + ' ' + P(50 + sx * 38, 66) + ' ' + P(50 + sx * 30, 80) + 'C' + P(50 + sx * 22, 92) + ' ' + P(50 + sx * 6, 74) + ' ' + P(50, 58) + 'Z';
  s.push({ d: wing(-1) + wing(1), f: colour ? [C.orange, C.purple][i] : null });
  s.push({ d: circle(32, 32, 5) + circle(68, 32, 5) + circle(36, 68, 3.5) + circle(64, 68, 3.5), f: colour ? C.yellow : null });
  s.push({ d: 'M' + P(50, 36) + 'Q' + P(46, 54) + ' ' + P(50, 76) + 'Q' + P(54, 54) + ' ' + P(50, 36) + 'Z', f: colour ? '#4e342e' : L });
  s.push({ d: 'M' + P(49, 38) + 'Q' + P(44, 26) + ' ' + P(40, 22) + 'M' + P(51, 38) + 'Q' + P(56, 26) + ' ' + P(60, 22) });
  add('Butterfly ' + (i + 1), 'வண்ணத்துப்பூச்சி ' + (i + 1), ['Butterfly', 'Kids'].concat(colour ? ['Colour'] : []), 1, s);
}

// 13. Fish pair (2)  14. Conch (2)
for (let i = 0; i < 2; i++) {
  const colour = i === 0, s = [];
  const fish = (cy, dir) => 'M' + P(50 - dir * 30, cy) + 'Q' + P(50, cy - 18) + ' ' + P(50 + dir * 26, cy) + 'Q' + P(50, cy + 18) + ' ' + P(50 - dir * 30, cy) + 'Z' + 'M' + P(50 + dir * 26, cy) + 'L' + P(50 + dir * 38, cy - 10) + 'L' + P(50 + dir * 38, cy + 10) + 'Z';
  s.push({ d: fish(32, 1) + fish(68, -1), f: colour ? C.sky : null });
  s.push({ d: circle(30, 30, 2) + circle(70, 66, 2), f: L });
  let sc = ''; for (let k = 0; k < 4; k++) { sc += 'M' + P(40 + k * 6, 26) + 'Q' + P(43 + k * 6, 32) + ' ' + P(40 + k * 6, 38) + 'M' + P(60 - k * 6, 62) + 'Q' + P(57 - k * 6, 68) + ' ' + P(60 - k * 6, 74); } s.push({ d: sc });
  s.push({ d: wave(50, 50, 48, 16, 1.6), c: colour ? C.blue : L });
  add('Twin fish ' + (i + 1), 'இரட்டை மீன் ' + (i + 1), ['Fish'].concat(colour ? ['Colour'] : []), 2, s);
}
for (let i = 0; i < 2; i++) {
  const colour = i === 1, s = [];
  s.push({ d: 'M' + P(30, 30) + 'C' + P(56, 4) + ' ' + P(84, 30) + ' ' + P(76, 58) + 'C' + P(70, 80) + ' ' + P(50, 92) + ' ' + P(40, 92) + 'C' + P(44, 80) + ' ' + P(36, 66) + ' ' + P(24, 60) + 'C' + P(14, 52) + ' ' + P(18, 38) + ' ' + P(30, 30) + 'Z', f: colour ? '#fff8e1' : null });
  s.push({ d: spiral(56, 42, 16, 2.2, 0, 1), c: colour ? C.orange : L });
  s.push({ d: 'M' + P(40, 92) + 'L' + P(36, 98) + 'L' + P(48, 96) + 'Z' });
  add('Sangu (conch) ' + (i + 1), 'சங்கு ' + (i + 1), ['Sangu'].concat(colour ? ['Colour'] : []), 2, s);
}

// 15. New Year frames with the year in big digits (3)
const DIG = { '2': 'M0 2 Q0 0 3 0 Q6 0 6 2.6 Q6 4.4 0 10 L6 10', '0': 'M3 0 Q0 0 0 5 Q0 10 3 10 Q6 10 6 5 Q6 0 3 0 Z', '7': 'M0 0 L6 0 L2 10', '6': 'M5.5 0.6 Q4 0 3 0 Q0 0 0 6 Q0 10 3 10 Q6 10 6 7 Q6 4.2 3 4.2 Q0.6 4.2 0.2 6.4', '1': 'M1.4 1.8 L3.6 0 L3.6 10 M1.4 10 L5.8 10', '8': 'M3 0 Q0.4 0 0.4 2.4 Q0.4 4.6 3 4.8 Q6 5 6 7.4 Q6 10 3 10 Q0 10 0 7.4 Q0 5 3 4.8 Q5.6 4.6 5.6 2.4 Q5.6 0 3 0 Z' };
function digits(str, x, y, sc) { let d = ''; [...str].forEach((ch, k) => { const tr = DIG[ch]; d += tr.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, (m, a, _, b) => P(x + k * 8 * sc + (+a) * sc, y + (+b) * sc)); }); return d; }
for (let i = 0; i < 3; i++) {
  const colour = i !== 1, s = [], yr = ['2027', '2027', '2028'][i];
  s.push({ d: scallop(50, 50, 40, 20, 5), f: null });
  s.push({ d: circle(50, 50, 34), f: colour ? '#1a237e' : null });
  s.push({ d: digits(yr, 26, 42, 1.6), c: colour ? C.yellow : L, w: 1.6 });
  let st = ''; for (let k = 0; k < 8; k++) { const p = pol(50, 50, 46, k / 8 * T); st += star(p[0], p[1], 4, 1.8, 5); } s.push({ d: st, f: colour ? C.yellow : null });
  s.push({ d: star(50, 22, 5, 2.2, 5) + star(50, 78, 5, 2.2, 5), f: colour ? C.orange : null });
  add('New Year ' + yr + (i === 1 ? ' (plain)' : ''), 'புத்தாண்டு ' + yr, ['New Year'].concat(colour ? ['Colour'] : []), 1, s);
}

// 1.1.0: keep only the designs that read as real kolams; cartoon-style ones are left out
const DROP = /^(Sugarcane|Maadu|Sangu|Twin fish|Butterfly|New Year|Peacock)/;
const keep = out.filter(k => !DROP.test(k.en) && !(/^Pongal pot/.test(k.en) && [1, 2, 5, 6].indexOf(+k.en.split(' ').pop()) >= 0));
out.length = 0; keep.forEach(k => out.push(k));
fs.mkdirSync(path.join(root, 'data/packs'), { recursive: true });
fs.writeFileSync(path.join(root, 'data/packs/free-festival.json'), JSON.stringify({ pack: 'free-festival', name: 'Festival and free-hand', kolams: out }));
const extra = [{ id: 'free-festival', file: 'packs/free-festival.json', name: 'Festival and free-hand', count: out.length, v: 2 }];
const cl = path.join(root, 'data/packs/classic.json');
if (fs.existsSync(cl)) extra.unshift({ id: 'classic', file: 'packs/classic.json', name: 'Classic kolams', count: JSON.parse(fs.readFileSync(cl, 'utf8')).kolams.length, v: 1 });
fs.writeFileSync(path.join(root, 'data/extra-packs.json'), JSON.stringify(extra, null, 1));
console.log('free kolams', out.length);
