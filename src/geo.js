import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const C = new THREE.Color();
export function norm(g, color = 0xffffff) { // uniform attribute layout so anything merges with anything
  if (g.index) g = g.toNonIndexed(); const n = g.attributes.position.count;
  if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (!g.attributes.color) { C.set(color); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[3 * i] = C.r; a[3 * i + 1] = C.g; a[3 * i + 2] = C.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); g.morphAttributes = {}; return g;
}
export class Kit { // collects geometry by material key
  constructor() { this.b = {}; }
  add(mat, g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); g = norm(g, color); g.applyMatrix4(m); (this.b[mat] ??= []).push(g); return this; }
  both(mat, f, color, x, y, z, rx = 0, ry = 0, rz = 0) { this.add(mat, f(), color, x, y, z, rx, ry, rz); return this.add(mat, f(), color, -x, y, z, rx, -ry, -rz); }
  kit(k, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { for (const m in k.b) for (const g of k.b[m]) this.add(m, g.clone(), 0, x, y, z, rx, ry, rz); return this; }
  merged() { const o = {}; for (const k in this.b) o[k] = mergeGeometries(this.b[k]); return o; }
  group(mats, shadow = true) { const g = new THREE.Group(), m = this.merged(); for (const k in m) { const e = new THREE.Mesh(m[k], mats[k]); e.castShadow = shadow && !/glass|lamp/.test(k); e.receiveShadow = true; g.add(e); } return g; }
}
export const box = (w, h, d, r = 0) => { if (!r) return new THREE.BoxGeometry(w, h, d); const s = [[-d / 2, .0, .0], [-d / 2 + r, 1, 1], [d / 2 - r, 1, 1], [d / 2, 0, 0]]; return loft(s.map(([z, a]) => ({ z, w: a ? w : w - 2 * r, y0: a ? -h / 2 : -h / 2 + r, y1: a ? h / 2 : h / 2 - r, n: 9 })), 20); };
export const cyl = (r0, r1, h, s = 14) => new THREE.CylinderGeometry(r0, r1, h, s);
export const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
export const cap = (r, l, s = 8) => new THREE.CapsuleGeometry(r, l, 4, s);
export function surf(fn, nu, nv) { const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
// Smooth body from super-elliptic cross sections: {z, w, y0, y1, n, x}
export function loft(S, seg = 28) {
  const p = [], uv = [], ix = [], pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  S.forEach((s, j) => { const e = 2 / (s.n ?? 4); for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2; p.push((s.x ?? 0) + s.w / 2 * pw(Math.cos(a), e), (s.y0 + s.y1) / 2 + (s.y1 - s.y0) / 2 * pw(Math.sin(a), e), s.z); uv.push(i / seg, j / (S.length - 1)); } });
  for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg, c = a + seg, d = b + seg; ix.push(a, b, c, b, d, c); }
  for (const [j, f] of [[0, 1], [S.length - 1, 0]]) { const s = S[j], c = p.length / 3; p.push(s.x ?? 0, (s.y0 + s.y1) / 2, s.z); uv.push(.5, .5); for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; f ? ix.push(c, b, a) : ix.push(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
