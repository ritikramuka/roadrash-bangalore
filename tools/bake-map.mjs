// Bakes a real Bengaluru route from OpenStreetMap (ODbL) + AWS Terrain Tiles into public/data/route.json
import fs from 'node:fs';
import { PNG } from 'pngjs';
const CACHE = '.cache'; fs.mkdirSync(CACHE, { recursive: true });
const START = [12.97555, 77.6030], VIA = [[12.9783, 77.6385]], END = [12.9966, 77.6690];
const O = START, R = 6378137, k = Math.PI / 180;
// local metres: x east, z south (three.js right-handed, y up)
const xy = (la, lo) => [(lo - O[1]) * k * R * Math.cos(O[0] * k), -(la - O[0]) * k * R];
const inv = (x, z) => [O[0] - z / (k * R), O[1] + x / (k * R * Math.cos(O[0] * k))];
// Rough corridor (independent of the solved route) so every query can run in parallel.
const COR = '12.9757,77.6020,12.9740,77.6100,12.9729,77.6170,12.9735,77.6215,12.9765,77.6260,12.9780,77.6330,12.9783,77.6385,12.9800,77.6440,12.9850,77.6500,12.9905,77.6560,12.9935,77.6610,12.9966,77.6690', BB = '(12.960,77.595,13.003,77.676)';
const QS = {
  roads: `way["highway"~"^(trunk|primary|secondary|tertiary|trunk_link|primary_link|secondary_link)$"]${BB};out tags geom;`,
  buildings: `way["building"](around:260,${COR});out tags geom;`,
  rail: `(way["railway"="subway"]${BB};node["station"="subway"]${BB};node["railway"="station"]${BB};);out tags geom;`,
  side: `way["highway"~"^(trunk|primary|secondary|tertiary|residential|unclassified|living_street)$"](around:200,${COR});out tags geom;`,
};
const EP = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
async function overpass(name) {
  const f = `${CACHE}/${name}.json`;
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f));
  for (let t = 0; t < 6; t++) {
    const ep = EP[(t + Object.keys(QS).indexOf(name)) % EP.length];
    try {
      const r = await fetch(ep, { method: 'POST', headers: { 'User-Agent': 'webgame-dev/0.1' }, body: new URLSearchParams({ data: '[out:json][timeout:40];' + QS[name] }), signal: AbortSignal.timeout(45000) });
      if (r.ok) { const j = await r.json(); if (j.elements?.length && !j.remark) { fs.writeFileSync(f, JSON.stringify(j)); console.log('ok', name, ep, j.elements.length); return j; } }
      console.log(name, ep, r.status);
    } catch (e) { console.log(name, ep, e.message); }
    await new Promise(r => setTimeout(r, 2500));
  }
  throw new Error('overpass failed: ' + name + ' (rerun: finished queries are cached)');
}
const got = await Promise.allSettled(['roads', 'buildings', 'rail', 'side'].map(overpass));
for (const g of got) if (g.status === 'rejected') { console.error(g.reason.message); process.exitCode = 1; }
if (process.exitCode) process.exit();
const [roads, bl, rl, sr] = got.map(g => g.value);
// directed graph + Dijkstra
const key = p => p.lat.toFixed(7) + ',' + p.lon.toFixed(7), nodes = new Map(), adj = new Map();
const hav = (a, b) => { const p = xy(a.lat, a.lon), q = xy(b.lat, b.lon); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
for (const w of roads.elements) {
  const ow = w.tags.oneway === 'yes', cost = { primary: 1, trunk: 1, secondary: 1.15, tertiary: 1.5 }[w.tags.highway] ?? 1.25;
  const pref = /Mahatma Gandhi|Swamy Vivekananda|Old Madras/.test(w.tags.name || '') ? 0.7 : 1;
  for (let i = 0; i < w.geometry.length; i++) {
    const a = w.geometry[i]; nodes.set(key(a), a); if (!adj.has(key(a))) adj.set(key(a), []);
    if (i) { const b = w.geometry[i - 1], c = hav(a, b) * cost * pref, n = w.tags.name; adj.get(key(b)).push([key(a), c, n]); adj.get(key(a)).push([key(b), ow ? c * 12 : c, n]); }
  }
}
const near = (q) => { let b, bd = 1e9; for (const [k2, n] of nodes) { if (!adj.get(k2).length) continue; const d = hav(n, { lat: q[0], lon: q[1] }); if (d < bd) bd = d, b = k2; } return b; };
function path(a, b) {
  const D = new Map([[a, 0]]), P = new Map(), Q = [[0, a]], done = new Set();
  while (Q.length) { Q.sort((x, y) => y[0] - x[0]); const [d, u] = Q.pop(); if (u === b) break; if (done.has(u)) continue; done.add(u);
    for (const [v, c, n] of adj.get(u)) if (d + c < (D.get(v) ?? 1e12)) { D.set(v, d + c); P.set(v, [u, n]); Q.push([d + c, v]); } }
  const out = []; let c = b; while (c !== a) { const p = P.get(c); if (!p) throw new Error('no path'); out.unshift([c, p[1]]); c = p[0]; } return out;
}
const stops = [START, ...VIA, END].map(near); let full = [[stops[0], 'Mahatma Gandhi Road']];
for (let i = 1; i < stops.length; i++) full.push(...path(stops[i - 1], stops[i]));
let raw = full.map(([k2, n]) => { const p = nodes.get(k2); return { p: xy(p.lat, p.lon), n }; });
// resample 2 m, gaussian smooth
const STEP = 2; let pts = [], names = [], acc = 0;
for (let i = 1; i < raw.length; i++) { const a = raw[i - 1].p, b = raw[i].p, L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc < L) { const t = acc / L; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); names.push(raw[i].n); acc += STEP; } acc -= L; }
const smooth = (arr, sig) => { const w = Math.ceil(sig * 3); return arr.map((_, i) => { let s = arr[0].map(() => 0), W = 0; for (let j = -w; j <= w; j++) { const q = Math.min(arr.length - 1, Math.max(0, i + j)), g = Math.exp(-j * j / (2 * sig * sig)); arr[q].forEach((v, c) => s[c] += v * g); W += g; } return s.map(v => v / W); }); };
pts = smooth(pts, 9);
// keep smoothing only where radius is too tight
for (let it = 0; it < 60; it++) { const sm = smooth(pts, 6); let bad = 0; const mark = new Float32Array(pts.length);
  for (let i = 8; i < pts.length - 8; i++) { const a = pts[i - 8], b = pts[i], c = pts[i + 8]; const h = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); const dh = Math.abs(Math.atan2(Math.sin(h), Math.cos(h))); if (dh / 16 > 1 / 55) { bad++; for (let j = -30; j <= 30; j++) if (mark[i + j] !== undefined) mark[i + j] = Math.max(mark[i + j], 1 - Math.abs(j) / 31); } }
  if (!bad) break; pts = pts.map((p, i) => [p[0] + (sm[i][0] - p[0]) * mark[i], p[1] + (sm[i][1] - p[1]) * mark[i]]); }
{ const o = [pts[0]], on = [names[0]]; let d = 0; for (let i = 1; i < pts.length; i++) { let a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d + L >= STEP) { const t = (STEP - d) / L; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(a); on.push(names[i]); L = Math.hypot(b[0] - a[0], b[1] - a[1]); d = 0; } d += L; } pts = o; names = on; }
const N = pts.length; console.log('route length m', N * STEP);
const segs = []; names.forEach((n, i) => { if (!segs.length || segs.at(-1).n !== n) segs.push({ n, s: i * STEP }); }); console.log(segs);
// elevation
const Z = 14, tiles = new Map(); async function elev(la, lo) {
  const n = 2 ** Z, fx = (lo + 180) / 360 * n, fy = (1 - Math.asinh(Math.tan(la * k)) / Math.PI) / 2 * n, tx = Math.floor(fx), ty = Math.floor(fy), id = tx + '/' + ty;
  if (!tiles.has(id)) { const f = `${CACHE}/t_${tx}_${ty}.png`; if (!fs.existsSync(f)) fs.writeFileSync(f, Buffer.from(await (await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${id}.png`)).arrayBuffer())); tiles.set(id, PNG.sync.read(fs.readFileSync(f))); }
  const p = tiles.get(id), o = 4 * (Math.floor((fy - ty) * 256) * 256 + Math.floor((fx - tx) * 256)); return p.data[o] * 256 + p.data[o + 1] + p.data[o + 2] / 256 - 32768;
}
let ys = []; for (const p of pts) ys.push([await elev(...inv(...p))]); ys = smooth(ys, 45).map(v => v[0]); const y0 = ys[0]; ys = ys.map(v => v - y0);
console.log('elev range', Math.min(...ys).toFixed(1), Math.max(...ys).toFixed(1));
// nearest-s helper via grid
const G = 60, grid = new Map(); pts.forEach((p, i) => { const g = Math.floor(p[0] / G) + ',' + Math.floor(p[1] / G); (grid.get(g) ?? grid.set(g, []).get(g)).push(i); });
function project(x, z, rad = 3) { let b = -1, bd = 1e9; const gx = Math.floor(x / G), gz = Math.floor(z / G); for (let i = -rad; i <= rad; i++) for (let j = -rad; j <= rad; j++) for (const q of grid.get((gx + i) + ',' + (gz + j)) ?? []) { const d = (pts[q][0] - x) ** 2 + (pts[q][1] - z) ** 2; if (d < bd) bd = d, b = q; } if (b < 0) return null; const a = pts[Math.max(0, b - 1)], c = pts[Math.min(N - 1, b + 1)], tx = c[0] - a[0], tz = c[1] - a[1], L = Math.hypot(tx, tz); return { i: b, d: ((x - pts[b][0]) * -tz + (z - pts[b][1]) * tx) / L }; } // d>0 = right of travel
// buildings + metro + side roads in the corridor
// The playable corridor is d in [-9, 22.4]. Real frontages that intrude are clamped back to its edge.
const LEFT = -9.2, RIGHT = 22.6, buildings = [];
const place = (i, d) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(N - 1, i + 1)], tx = c[0] - a[0], tz = c[1] - a[1], L = Math.hypot(tx, tz); return [pts[i][0] - tz / L * d, pts[i][1] + tx / L * d]; };
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return s / 2; };
for (const b of bl.elements) {
  if (!b.geometry || b.geometry.length < 4 || /roof|train_station|station/.test(b.tags.building)) continue;
  let p = b.geometry.slice(0, -1).map(g => xy(g.lat, g.lon)); const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length, pr = project(cx, cz); if (!pr || Math.abs(pr.d) > 170) continue;
  const side = pr.d < 6.7 ? -1 : 1; // which side of the median
  p = p.map(q => { const r = project(...q); if (!r) return q; if (side < 0 && r.d > LEFT) return place(r.i, LEFT); if (side > 0 && r.d < RIGHT) return place(r.i, RIGHT); return q; });
  p = p.filter((q, i) => { const o = p[(i + 1) % p.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > 0.4; }); if (p.length < 3) continue;
  let A = area(p); if (Math.abs(A) < 28) continue; if (A < 0) p.reverse();
  const pj = p.map(q => project(...q)).filter(Boolean), front = side < 0 ? LEFT - Math.max(...pj.map(q => q.d)) : Math.min(...pj.map(q => q.d)) - RIGHT, is = pj.map(q => q.i);
  buildings.push({ i: pr.i, side, f: +front.toFixed(1), i0: Math.min(...is), i1: Math.max(...is), a: Math.round(Math.abs(A)), lv: parseFloat(b.tags['building:levels']) || (parseFloat(b.tags.height) || 0) / 3.2, t: b.tags.building, p: p.flat().map(v => +v.toFixed(1)) });
}
const rail = new Array(N).fill(null); for (const w of rl.elements) if (w.geometry && w.tags.tunnel !== 'yes' && !/yard|siding/.test(w.tags.service || '')) for (let i = 1; i < w.geometry.length; i++) { const a = xy(w.geometry[i - 1].lat, w.geometry[i - 1].lon), b = xy(w.geometry[i].lat, w.geometry[i].lon), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let j = 0; j <= n; j++) { const q = project(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, 1); if (q && Math.abs(q.d) < 60) (rail[q.i] ??= []).push(q.d); } }
const railD = rail.map(v => v ? +(v.reduce((a, b) => a + b) / v.length).toFixed(1) : null);
const stations = rl.elements.filter(e => e.type === 'node').map(e => ({ n: e.tags['name:en'] || e.tags.name, ...project(...xy(e.lat, e.lon)) })).filter(e => Math.abs(e.d) < 80);
const cross = []; for (const w of sr.elements) { const n = w.tags.name; if (n && names.includes(n)) continue; for (const g of [w.geometry[0], w.geometry.at(-1)]) { const q = project(...xy(g.lat, g.lon)); if (q && Math.abs(q.d) < 26) cross.push({ i: q.i, side: Math.sign(q.d), n: n || null, h: w.tags.highway }); } }
cross.sort((a, b) => a.i - b.i);
fs.writeFileSync('public/data/route.json', JSON.stringify({ step: STEP, origin: O, pts: pts.flat().map(v => +v.toFixed(2)), y: ys.map(v => +v.toFixed(2)), segs, rail: railD, stations, cross, buildings }));
console.log('buildings', buildings.length);
console.log('rail coverage', railD.filter(v => v !== null).length / N, railD.filter((_, i) => i % 100 === 0).join(' ')); console.log(stations.map(s => [s.n, s.i * 2, s.d | 0].join(':')).join(' | ')); console.log('cross', cross.length);
console.log('size', fs.statSync('public/data/route.json').size, 'frontage buildings', buildings.filter(b => b.f < 6).length);
