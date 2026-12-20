// 手続きジオメトリの組み立て(位置・法線・熱)
import * as THREE from 'three';
export class GB {
  constructor() { this.p = []; this.n = []; this.k = []; this.part = []; }
  quad(a, b, c, d, nx, ny, nz, h, w, part = 0) {
    for (const v of [a, b, c, a, c, d]) { this.p.push(v[0], v[1], v[2]); this.n.push(nx, ny, nz); this.k.push(h, w); this.part.push(part); }
  }
  // 中心(x,z)・底y・大きさ・Y回転。hs=側面の熱 ht=上面の熱 w=窓フラグ
  box(x, y, z, sx, sy, sz, ry = 0, hs = .25, ht = hs, w = 0, part = 0, noBottom = true) {
    const c = Math.cos(ry), s = Math.sin(ry), hx = sx / 2, hz = sz / 2;
    const P = (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c];
    const N = (lx, lz) => [lx * c + lz * s, lz * c - lx * s];
    const v = [P(-hx, 0, -hz), P(hx, 0, -hz), P(hx, 0, hz), P(-hx, 0, hz), P(-hx, sy, -hz), P(hx, sy, -hz), P(hx, sy, hz), P(-hx, sy, hz)];
    let n;
    n = N(0, 1); this.quad(v[3], v[2], v[6], v[7], n[0], 0, n[1], hs, w, part);
    n = N(0, -1); this.quad(v[1], v[0], v[4], v[5], n[0], 0, n[1], hs, w, part);
    n = N(1, 0); this.quad(v[2], v[1], v[5], v[6], n[0], 0, n[1], hs, w, part);
    n = N(-1, 0); this.quad(v[0], v[3], v[7], v[4], n[0], 0, n[1], hs, w, part);
    this.quad(v[4], v[7], v[6], v[5], 0, 1, 0, ht, w === 1 ? 0 : w, part);
    if (!noBottom) this.quad(v[0], v[1], v[2], v[3], 0, -1, 0, hs, 0, part);
  }
  // 切妻屋根
  gable(x, y, z, sx, sz, rh, ry, h) {
    const c = Math.cos(ry), s = Math.sin(ry), hx = sx / 2 + .4, hz = sz / 2 + .4;
    const P = (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c];
    const a = P(-hx, 0, -hz), b = P(hx, 0, -hz), cc = P(hx, 0, hz), d = P(-hx, 0, hz), r0 = P(-hx, rh, 0), r1 = P(hx, rh, 0);
    const sl = Math.atan2(rh, hz), ny = Math.cos(sl), nz = Math.sin(sl);
    const n1 = [-s * nz, c * nz]; // 局所 -z 側
    this.quad(b, a, r0, r1, -n1[0], ny, -n1[1], h, 0);
    this.quad(d, cc, r1, r0, n1[0], ny, n1[1], h, 0);
    const ex = [c, -s];
    this.p.push(...a, ...d, ...r0); this.p.push(...cc, ...b, ...r1);
    for (let i = 0; i < 3; i++) { this.n.push(-ex[0], 0, -ex[1]); this.k.push(h * .9, 0); this.part.push(0); }
    for (let i = 0; i < 3; i++) { this.n.push(ex[0], 0, ex[1]); this.k.push(h * .9, 0); this.part.push(0); }
  }
  // 低多面体の玉(木の葉など)
  blob(x, y, z, r, h, seg = 6, sy = 1) {
    const g = new THREE.IcosahedronGeometry(r, 0); const p = g.attributes.position, nn = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { this.p.push(x + p.getX(i), y + p.getY(i) * sy, z + p.getZ(i)); this.n.push(nn.getX(i), nn.getY(i), nn.getZ(i)); this.k.push(h, 2); this.part.push(0); }
    g.dispose();
  }
  cyl(x, y, z, r, hgt, h, seg = 8, ht = h) {
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1), cm = Math.cos((a0 + a1) / 2), sm = Math.sin((a0 + a1) / 2);
      this.quad([x + c0 * r, y, z + s0 * r], [x + c1 * r, y, z + s1 * r], [x + c1 * r, y + hgt, z + s1 * r], [x + c0 * r, y + hgt, z + s0 * r], cm, 0, sm, h, 0);
      this.p.push(x, y + hgt, z, x + c1 * r, y + hgt, z + s1 * r, x + c0 * r, y + hgt, z + s0 * r); for (let k = 0; k < 3; k++) { this.n.push(0, 1, 0); this.k.push(ht, 0); this.part.push(0); }
    }
  }
  geom(withPart = false) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('hk', new THREE.Float32BufferAttribute(this.k, 2));
    if (withPart) g.setAttribute('part', new THREE.Float32BufferAttribute(this.part, 1));
    g.computeBoundingSphere();
    return g;
  }
}
