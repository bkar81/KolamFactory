// Classic kolams redrawn from a reference sheet: two made with the dot-grid method and one traced
// by hand (the woven star does not follow the dot-grid rule). Run: node tools/classic.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const KE = new Function(html.slice(html.indexOf('/*ENGINE-START*/'), html.indexOf('/*ENGINE-END*/')) + '; return KE;')();
const code = '2-4-4-2', G = KE.grid(code);
function idx(x, y) { return G.cells.findIndex(c => Math.abs(c.x - x) < 1e-6 && Math.abs(c.y - y) < 1e-6); }
function states(turns) {
  const st = new Array(G.n).fill(0);
  turns.forEach(([a, b]) => { const ia = idx(a[0], a[1]), ib = idx(b[0], b[1]); const e = G.inner.find(e => (e.s[0][0] === ia && e.s[1][0] === ib) || (e.s[0][0] === ib && e.s[1][0] === ia)); st[e.i] = 1; });
  return st;
}
const fish = states([[[1, 0], [1, 1]], [[0, 1], [0, 2]], [[1, 1], [1, 2]], [[3, 1], [3, 2]], [[1, 2], [1, 3]]]);
const net = states([[[1, 0], [2, 0]], [[0, 1], [0, 2]], [[2, 1], [3, 1]], [[1, 2], [1, 3]]]);
// woven star: two lines, each the same quarter turned four times (traced point by point)
const C = [425, 435], S = 197;
const q1 = [[410, 125], [378, 100], [345, 83], [310, 82], [278, 95], [258, 128], [250, 172], [248, 215], [250, 258], [254, 298], [262, 351], [280, 389], [327, 408], [374, 389], [393, 342], [374, 295], [327, 276], [286, 290], [254, 302], [215, 333], [165, 385]];
const q2 = [[515, 57], [470, 72], [410, 125], [330, 172], [248, 215], [165, 238], [100, 255], [60, 282]];
function rot(p, k) { let [x, y] = p; for (let i = 0; i < k; i++) { const dx = x - C[0], dy = y - C[1]; x = C[0] + dy; y = C[1] - dx; } return [x, y]; }
function loop(q) { let pts = []; for (let k = 0; k < 4; k++) pts = pts.concat(q.map(p => rot(p, k))); return pts; }
// unit dot coords -> 100 box (dots 0..3 map to 16.7..83.3)
const toBox = p => [((p[0] - C[0]) / S + 1.5) * 22.2222 + 16.6667, ((p[1] - C[1]) / S + 1.5) * 22.2222 + 16.6667];
function spline(pts) {
  const n = pts.length, f = v => v.toFixed(2); let d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
  }
  return d + 'Z';
}
const dots = G.cells.map(c => [+(c.x * 22.2222 + 16.6667).toFixed(2), +(c.y * 22.2222 + 16.6667).toFixed(2)]);
const sf = KE.stats(code, fish), sn = KE.stats(code, net);
const kolams = [
  { i: 'c-fish-chain', L: code, s: KE.encode(fish), k: 's', d: 12, n: sf.lines, x: sf.cross, v: 1, t: ['Beginner', 'Classic'], en: '2-4-4-2 · Fish chain', ta: '2-4-4-2 · மீன் சங்கிலி' },
  { i: 'c-diamond-net', L: code, s: KE.encode(net), k: 's', d: 12, n: sn.lines, x: sn.cross, v: 1, t: ['Beginner', 'Classic'], en: '2-4-4-2 · Diamond net', ta: '2-4-4-2 · வைர வலை' },
  { i: 'c-woven-star', L: code, k: 'f', sk: 1, d: 12, n: 2, v: 2, t: ['Classic', 'Margazhi'], en: '2-4-4-2 · Woven star', ta: '2-4-4-2 · பின்னல் நட்சத்திரம்', vb: [0, 0, 100, 100], dots: dots, dr: 1.6, lw: 1.3, p: [loop(q1), loop(q2)].map(l => ({ d: spline(l.map(toBox)) })) }
];
fs.writeFileSync(path.join(root, 'data/packs/classic.json'), JSON.stringify({ pack: 'classic', name: 'Classic kolams', kolams }));
console.log('classic', kolams.length, sf.lines, sn.lines);
