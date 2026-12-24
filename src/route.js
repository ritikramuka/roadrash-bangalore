// Real road centreline. Everything in the game lives in (s, d): metres along / metres right of the line.
export const X = { L: -5.4, R: 5.4, M0: 5.4, M1: 8.0, OL: 8.0, OR: 18.8, FL: -8.9, FR: 22.3, MID: 6.7 };
export class Route {
  constructor(j) {
    this.j = j; this.step = j.step; const n = this.n = j.pts.length / 2; this.len = (n - 1) * j.step;
    this.px = new Float32Array(n); this.pz = new Float32Array(n); this.tx = new Float32Array(n); this.tz = new Float32Array(n); this.y = Float32Array.from(j.y); this.k = new Float32Array(n);
    for (let i = 0; i < n; i++) { this.px[i] = j.pts[2 * i]; this.pz[i] = j.pts[2 * i + 1]; }
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), x = this.px[b] - this.px[a], z = this.pz[b] - this.pz[a], l = Math.hypot(x, z); this.tx[i] = x / l; this.tz[i] = z / l; }
    for (let i = 3; i < n - 3; i++) this.k[i] = (this.tx[i - 3] * this.tz[i + 3] - this.tz[i - 3] * this.tx[i + 3]) / (6 * this.step); // >0 = bends right
    // openings in the median at real junctions
    this.open = []; let last = -200;
    for (const c of j.cross) { const s = c.i * this.step; if (c.side > 0 && s - last > 150 && s > 40) { this.open.push({ s, n: c.n, half: 9 }); last = s; } }
  }
  at(s, d, o = {}) {
    const f = Math.max(0, Math.min(this.n - 1.001, s / this.step)), i = f | 0, t = f - i, u = 1 - t;
    let tx = this.tx[i] * u + this.tx[i + 1] * t, tz = this.tz[i] * u + this.tz[i + 1] * t; const l = Math.hypot(tx, tz); tx /= l; tz /= l;
    const over = s < 0 ? s : s > this.len ? s - this.len : 0;
    o.x = this.px[i] * u + this.px[i + 1] * t - tz * d + tx * over; o.z = this.pz[i] * u + this.pz[i + 1] * t + tx * d + tz * over; o.y = this.y[i] * u + this.y[i + 1] * t;
    o.tx = tx; o.tz = tz; o.h = Math.atan2(-tx, -tz); o.pitch = Math.atan2(this.y[i + 1] - this.y[i], this.step); o.k = this.k[i]; return o;
  }
  isOpen(s) { for (const o of this.open) if (Math.abs(o.s - s) < o.half) return o; return null; }
  area(s) { let r = this.j.segs[0].n; for (const g of this.j.segs) if (g.s <= s) r = g.n; return r; }
}
export const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
