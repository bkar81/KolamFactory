// Kolam Factory pack generator. Run: node tools/generate.js
// Reads the drawing engine from index.html (between ENGINE-START / ENGINE-END),
// makes original pulli kolams with a fixed seed and writes data/packs/*.json + data/index.json.
// IDs come from a hash of the design, so they stay the same when this is run again.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const src = html.slice(html.indexOf('/*ENGINE-START*/'), html.indexOf('/*ENGINE-END*/'));
const KE = new Function(src + '; return KE;')();

function rng(seed) { let s = seed >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hash(str) {
  let h1 = 0x811c9dc5, h2 = 0x1b873593;
  for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = Math.imul(h2 ^ c, 2246822507) >>> 0; h2 = (h2 ^ (h2 >>> 13)) >>> 0; }
  return (h1.toString(36) + (h2 & 0xfffff).toString(36));
}


function randomSym(G, orbSets, r) {
  const orb = orbSets[Math.floor(r() * orbSets.length)];
  const pM = 0.06 + r() * 0.3;
  const st = new Array(G.n).fill(0);
  orb.forEach(o => { const v = r() < pM ? 1 : 0; o.forEach(i => st[i] = v); });
  return st;
}
function joinLines(code, G, st, orb, s, r) {
  for (let it = 0; it < orb.length * 3 && s.lines > 1; it++) {
    const o = orb[Math.floor(r() * orb.length)], old = st[o[0]];
    const nv = old === 0 ? 1 : 0; o.forEach(i => st[i] = nv);
    const s2 = KE.stats(code, st);
    if (s2.lines < s.lines) s = s2; else o.forEach(i => st[i] = old);
  }
  return s;
}
function nearDup(G, a, b, min) {
  for (const sy of G.sym) {
    let d = 0;
    for (let i = 0; i < a.length && d < min; i++) if (a[sy.p[i]] !== b[i]) d++;
    if (d < min) return true;
  }
  return false;
}
// "Walls" drawn over the dots decide where the line bounces (M) or runs along (P).
function structured(G, r) {
  const cs = G.cells; let cx = 0, cy = 0; cs.forEach(c => { cx += c.x; cy += c.y; }); cx /= cs.length; cy /= cs.length;
  let R = 0; cs.forEach(c => { R = Math.max(R, Math.hypot(c.x - cx, c.y - cy)); });
  const tri = G.L.g === 'tri';
  const metrics = [
    (x, y) => Math.max(Math.abs(x), Math.abs(y)),
    (x, y) => Math.abs(x) + Math.abs(y),
    (x, y) => Math.hypot(x, y),
    (x, y) => { const a = Math.abs(x), b = Math.abs(y); return Math.max(b * 1.1547, a + b * 0.57735); },
    (x, y) => Math.pow(Math.pow(Math.abs(x), 3) + Math.pow(Math.abs(y), 3), 1 / 3),
    (x, y) => { const t = Math.atan2(y, x), d = Math.hypot(x, y); return d * (1 + 0.18 * Math.cos((tri ? 6 : 4) * t)); }
  ];
  const walls = [], nw = 1 + Math.floor(r() * 3);
  for (let w = 0; w < nw; w++) {
    const kind = r();
    if (kind < 0.5) { const m = metrics[Math.floor(r() * metrics.length)], rad = (0.25 + r() * 0.7) * R; walls.push((x, y) => m(x, y) - rad); }
    else if (kind < 0.7) { // spokes beyond a radius
      const n = tri ? (r() < 0.5 ? 3 : 6) : (r() < 0.5 ? 2 : 4), off = r() < 0.5 ? 0 : Math.PI / n, r0 = r() * R * 0.6;
      walls.push((x, y) => { const d = Math.hypot(x, y); if (d < r0) return 1; let t = Math.atan2(y, x) - off; const seg = Math.PI / n; t = ((t % (2 * seg)) + 2 * seg) % (2 * seg) - seg; return Math.sin(t) * d * (Math.abs(t) < seg / 2 ? 1 : -1) || 1e-9; });
    } else if (kind < 0.85) { // petals: circles around points on the axes
      const n = tri ? 6 : 4, at = (0.35 + r() * 0.45) * R, rad = (0.2 + r() * 0.35) * R, off = r() < 0.5 ? 0 : Math.PI / n;
      walls.push((x, y) => { let mn = 1e9; for (let k = 0; k < n; k++) { const a = off + k * 2 * Math.PI / n; mn = Math.min(mn, Math.hypot(x - at * Math.cos(a), y - at * Math.sin(a)) - rad); } return mn; });
    } else { // parallel bands both ways
      const sp = 1.5 + Math.floor(r() * 3), ph = r() < 0.5 ? 0 : 0.5;
      walls.push((x, y) => Math.min(Math.abs(Math.sin(Math.PI * (x / sp + ph))), Math.abs(Math.sin(Math.PI * (y / sp + ph)))) - 0.5);
    }
  }
  const noise = r() < 0.4 ? r() * 0.08 : 0;
  const st = new Array(G.n).fill(0);
  const sg = v => v > 0 ? 1 : -1;
  G.inner.forEach(e => {
    const [a, b] = e.s, A = cs[a[0]], B = cs[b[0]];
    const ca = A.v[a[1]], cb = A.v[(a[1] + 1) % A.v.length];
    let v = 0;
    for (const f of walls) {
      if (sg(f(A.x - cx, A.y - cy)) !== sg(f(B.x - cx, B.y - cy))) { v = 1; break; }
    }
    st[e.i] = v;
  });
  if (noise) { const orb = KE.orbits(G, G.sym); orb.forEach(o => { if (r() < noise) { const v = st[o[0]] === 0 ? 1 : 0; o.forEach(i => st[i] = v); } }); }
  return st;
}

function rowsUpDown(a, b, step) { const r = []; for (let v = a; v <= b; v += step) r.push(v); for (let v = b - step; v >= a; v -= step) r.push(v); return r.join('-'); }
const FAMILIES = {
  square: [['2x2', 6], ['3x3', 60], ['4x4', 140], ['5x5', 220], ['6x6', 220], ['7x7', 240], ['8x8', 200], ['9x9', 200], ['10x10', 130], ['11x11', 110], ['12x12', 80], ['13x13', 60], ['15x15', 40]],
  rect: [['3x2', 6], ['4x2', 8], ['4x3', 25], ['5x3', 35], ['5x4', 40], ['6x4', 40], ['7x3', 25], ['7x5', 45], ['8x6', 40], ['9x5', 35], ['9x7', 35]],
  cut: [['2-4-4-2', 60], ['2-4-4-4-2', 60], ['3-5-5-5-3', 120], ['2-4-6-6-4-2', 120], ['4-6-6-6-6-4', 100], ['3-5-7-7-7-5-3', 110], ['4-6-8-8-8-8-6-4', 70], ['5-7-9-9-9-9-9-7-5', 50]],
  diamond: [['1-3-1', 3], ['3-5-3', 20], ['2-4-2', 10], ['1-3-5-3-1', 90], ['2-4-6-4-2', 80], ['3-5-7-5-3', 110], ['1-3-5-7-5-3-1', 150], ['4-6-8-6-4', 70], ['2-4-6-8-6-4-2', 90], ['5-7-9-7-5', 80], ['1-3-5-7-9-7-5-3-1', 160], ['3-5-7-9-7-5-3', 100], ['1-3-5-7-9-11-9-7-5-3-1', 120], ['1-3-5-7-9-11-13-11-9-7-5-3-1', 80], ['1-3-5-7-9-11-13-15-13-11-9-7-5-3-1', 50]],
  // triangle and hexagon dots are left out until they look like real kolams
  triangle: [] // later: [['H2', 3], ['T4', 10], ['T5', 15], ['T6', 20], ['H3', 30], ['t:4-5-6-5-4', 25], ['H4', 40], ['H5', 30]]
};

// Quality check: what a real sikku kolam needs (every dot ringed by the line, crossings only in the
// gaps between dots, no loose ends) is built into the method. On top of that we drop designs with
// too many separate lines, too many plain circles, or too few turns to look designed.
function quality(G, st, s) {
  const nM = st.reduce((a, v) => a + (v === 1), 0), n = st.length;
  if (s.lines > (s.dots <= 16 ? 2 : s.dots <= 49 ? 3 : 4)) return false;
  // dots with every side turned are plain circles; a few are fine (like the woven star), many look empty
  let circles = 0; const cs = G.cells;
  cs.forEach((c, ci) => { if (c.e.every(e => e.s.length === 1 || st[e.i] === 1)) circles++; });
  if (circles > Math.max(1, cs.length * 0.2)) return false;
  if (n > 4 && nM / n > 0.45) return false;
  return true;
}

const seen = new Set(), packs = {};
// the classic pack's designs are not made again here
const classicFile = path.join(root, 'data/packs/classic.json');
if (fs.existsSync(classicFile)) JSON.parse(fs.readFileSync(classicFile, 'utf8')).kolams.filter(k => k.s).forEach(k => { const G = KE.grid(k.L); seen.add(k.L + '|' + KE.canon(G, KE.decode(k.s, G.n))); });
let total = 0;
for (const [fam, list] of Object.entries(FAMILIES)) {
  const out = [];
  for (const [code, target] of list) {
    const G = KE.grid(code); if (!G) throw new Error('bad layout ' + code);
    const subs = KE.subgroups(G), orbSets = subs.map(g => KE.orbits(G, g));
    const r = rng(0x5eed ^ parseInt(hash(code).slice(0, 6), 36));
    let made = 0, tries = 0;
    const kept = [];
    const minDist = Math.max(2, Math.round(G.n * (G.L.g === 'tri' ? 0.14 : 0.08)));
    while (made < target && tries < target * 120) {
      tries++;
      const st = r() < 0.55 ? structured(G, r) : randomSym(G, orbSets, r);
      let s = KE.stats(code, st);
      if (s.lines > 1 && r() < 0.8) s = joinLines(code, G, st, orbSets[Math.floor(r() * orbSets.length)], s, r);
      if (!quality(G, st, s)) continue;
      if (kept.some(o => nearDup(G, o, st, minDist))) continue;
      const cn = code + '|' + KE.canon(G, st);
      if (seen.has(cn)) continue;
      seen.add(cn); kept.push(st.slice());
      const v = KE.level(s.dots, s.lines);
      const tags = [];
      if (v === 1) tags.push('Beginner');
      if (s.dots >= 100 || (s.lines === 1 && s.dots >= 64)) tags.push('Competition');
      const hsh = parseInt(hash(cn).slice(0, 4), 36);
      if (v === 2 && hsh % 4 === 0) tags.push('Margazhi');
      out.push({ i: 'k' + hash(cn), L: code, s: KE.encode(st), k: 's', d: s.dots, n: s.lines, x: s.cross, v: v, t: tags });
      made++;
    }
    console.log(fam.padEnd(9), code.padEnd(44), made + '/' + target, 'tries', tries);
  }
  packs[fam] = out; total += out.length;
}
const dir = path.join(root, 'data/packs');
fs.mkdirSync(dir, { recursive: true });
fs.readdirSync(dir).filter(f => /^pulli-/.test(f)).forEach(f => fs.unlinkSync(path.join(dir, f)));
const index = { app: 'Kolam Factory', updated: new Date().toISOString().slice(0, 10), packs: [] };
const names = { square: 'Square dots', rect: 'Rectangle dots', cut: 'Square dots, corners cut', diamond: 'Diamond rows (straight)', triangle: 'Triangle dots' };
for (const [fam, list] of Object.entries(packs)) {
  if (!list.length) continue;
  const file = 'packs/pulli-' + fam + '.json';
  fs.writeFileSync(path.join(root, 'data', file), JSON.stringify({ pack: 'pulli-' + fam, name: names[fam], kolams: list }));
  index.packs.push({ id: 'pulli-' + fam, file: file, name: names[fam], count: list.length, v: 2 });
}
const extraFile = path.join(root, 'data', 'extra-packs.json');
if (fs.existsSync(extraFile)) JSON.parse(fs.readFileSync(extraFile, 'utf8')).forEach(p => { index.packs.push(p); total += p.count; });
index.total = total;
fs.writeFileSync(path.join(root, 'data/index.json'), JSON.stringify(index, null, 1));
console.log('TOTAL', total);
