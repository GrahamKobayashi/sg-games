// 形づくりの道具: 箱・円柱・面を色つきで1つの形にまとめる
import * as THREE from 'three';
const _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3();
export class GB {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.m = new THREE.Matrix4(); this.st = []; this.nv = 0; }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { this.st.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z)); return this; }
  pop() { this.m = this.st.pop(); return this; }
  v(x, y, z, nx, ny, nz, u, w) { _v.set(x, y, z).applyMatrix4(this.m); _n.set(nx, ny, nz).transformDirection(this.m); this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z); this.c.push(_c.r, _c.g, _c.b); this.u.push(u, w); return this.nv++; }
  col(c) { _c.set(c); return this; }
  /** 反時計回り4点 */
  quad(a, b, c, d, col, uv = [0, 0, 1, 1]) { if (col !== undefined) _c.set(col); const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const o = this.nv; this.v(...a, nx, ny, nz, uv[0], uv[1]); this.v(...b, nx, ny, nz, uv[2], uv[1]); this.v(...c, nx, ny, nz, uv[2], uv[3]); this.v(...d, nx, ny, nz, uv[0], uv[3]); this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); return this; }
  tri(a, b, c, col) { if (col !== undefined) _c.set(col); const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0]; const l = Math.hypot(nx, ny, nz) || 1; const o = this.nv; for (const q of [a, b, c]) this.v(...q, nx / l, ny / l, nz / l, 0, 0); this.i.push(o, o + 1, o + 2); return this; }
  /** 中心x,z 底y。o.top=上面の縮み o.uv=[side], skip='b'底なし */
  box(x, y, z, w, h, d, col, o = {}) {
    if (col !== undefined) _c.set(col); const a = w / 2, b = d / 2, tx = a * (o.tx ?? 1), tz0 = o.zf !== undefined ? -b + o.zf : -b * (o.tz ?? 1), tz1 = o.zb !== undefined ? b - o.zb : b * (o.tz ?? 1), Y = y + h;
    const P = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], [x - tx, Y, z + tz0], [x + tx, Y, z + tz0], [x + tx, Y, z + tz1], [x - tx, Y, z + tz1]], uv = o.uv;
    const c0 = _c.clone(); const f = (i, j, k, l, q) => { _c.copy(c0); this.quad(P[i], P[j], P[k], P[l], undefined, q || [0, 0, 0, 0]); };
    f(1, 0, 4, 5, uv && uv(w, h)); f(3, 2, 6, 7, uv && uv(w, h)); f(2, 1, 5, 6, uv && uv(d, h)); f(0, 3, 7, 4, uv && uv(d, h)); if (!o.noTop) { if (o.topCol) c0.set(o.topCol); f(7, 6, 5, 4, o.topUv); } if (o.bot) f(0, 1, 2, 3); return this;
  }
  /** 軸 'x'|'y'|'z' の円柱 */
  cyl(x, y, z, r0, r1, h, seg, col, ax = 'y', cap = 1) {
    if (col !== undefined) _c.set(col); const c0 = _c.clone(); const T = (a, r, t) => { const s = Math.cos(a) * r, q = Math.sin(a) * r; return ax === 'y' ? [x + s, y + t, z + q] : ax === 'x' ? [x + t, y + s, z + q] : [x + q, y + s, z + t]; };
    for (let i = 0; i < seg; i++) { const a = i / seg * 6.28318, b = (i + 1) / seg * 6.28318; _c.copy(c0); const o = this.nv; const nn = q => { const t = T(q, 1, 0); return [t[0] - x, t[1] - y, t[2] - z]; }; const n0 = nn(a), n1 = nn(b); this.v(...T(a, r0, 0), ...n0, i / seg, 0); this.v(...T(b, r0, 0), ...n1, (i + 1) / seg, 0); this.v(...T(b, r1, h), ...n1, (i + 1) / seg, 1); this.v(...T(a, r1, h), ...n0, i / seg, 1); this.i.push(o, o + 2, o + 1, o, o + 3, o + 2); if (cap) { if (r1 > .001) this.tri(T(a, r1, h), T(b, r1, h), T(0, 0, h), undefined), this.i.splice(-3, 3, this.nv - 3, this.nv - 1, this.nv - 2), this.fixN(3, T(0, 0, 1), T(0, 0, 0)); if (r0 > .001 && cap > 1) this.tri(T(b, r0, 0), T(a, r0, 0), T(0, 0, 0), undefined), this.i.splice(-3, 3, this.nv - 3, this.nv - 1, this.nv - 2), this.fixN(3, T(0, 0, 0), T(0, 0, 1)); } } return this;
  }
  fixN(k, a, b) { _n.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]).transformDirection(this.m); for (let i = 1; i <= k; i++) { const o = (this.nv - i) * 3; this.n[o] = _n.x; this.n[o + 1] = _n.y; this.n[o + 2] = _n.z; } }
  sph(x, y, z, r, seg, ring, col, sy = 1, half = 0) { if (col !== undefined) _c.set(col); const o = this.nv; for (let j = 0; j <= ring; j++) for (let i = 0; i <= seg; i++) { const t = j / ring * (half ? Math.PI / 2 : Math.PI), p = i / seg * 6.28318, nx = Math.sin(t) * Math.cos(p), ny = Math.cos(t), nz = Math.sin(t) * Math.sin(p); this.v(x + nx * r, y + ny * r * sy, z + nz * r, nx, ny / sy, nz, i / seg, j / ring); } for (let j = 0; j < ring; j++) for (let i = 0; i < seg; i++) { const a = o + j * (seg + 1) + i, b = a + seg + 1; this.i.push(a, a + 1, b, b, a + 1, b + 1); } return this; }
  torus(x, y, z, R, r, seg, tub, col) { if (col !== undefined) _c.set(col); const o = this.nv; for (let j = 0; j <= seg; j++) for (let i = 0; i <= tub; i++) { const a = j / seg * 6.28318, b = i / tub * 6.28318, nx = Math.cos(b) * Math.cos(a), ny = Math.cos(b) * Math.sin(a), nz = Math.sin(b); this.v(x + Math.cos(a) * R + nx * r, y + Math.sin(a) * R + ny * r, z + nz * r, nx, ny, nz, 0, 0); } for (let j = 0; j < seg; j++) for (let i = 0; i < tub; i++) { const a = o + j * (tub + 1) + i, b = a + tub + 1; this.i.push(a, b, a + 1, b, b + 1, a + 1); } return this; }
  get empty() { return !this.nv; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.nv > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); return g; }
  mesh(mat, cast, recv = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = !!cast; m.receiveShadow = recv; return m; }
}
export function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tex(w, h, fn, o = {}) { const t = new THREE.CanvasTexture(canvas(w, h, fn)); t.colorSpace = o.lin ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = o.an ?? 8; if (o.rep) { t.wrapS = o.rep === 'v' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; } return t; }
