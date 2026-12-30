// 街道の線形を、地形の勾配を避けて引く(A*) → src/baked.js
import fs from 'fs';
import { baseH, layoutTowns, NODES } from '../src/geo.js';
import { W, H, TOWNS, TRUNKS, JUNCS, RT } from '../src/mapdata.js';
const C = 50, gw = W / C | 0, gh = H / C | 0, hs = new Float32Array(gw * gh), block = new Float32Array(gw * gh);
for (let z = 0; z < gh; z++) for (let x = 0; x < gw; x++) hs[x + z * gw] = baseH(x * C, z * C);
const ends = layoutTowns();
for (let z = 0; z < gh; z++) for (let x = 0; x < gw; x++) for (const t of TOWNS) { const u = (x * C - t.x) * t.c + (z * C - t.z) * t.s, v = -(x * C - t.x) * t.s + (z * C - t.z) * t.c; const hu = (t.nx - 1) * t.sp / 2, hv = (t.nz - 1) * t.sp / 2; if (Math.abs(u) < hu + 115 && Math.abs(v) < hv + 115) block[x + z * gw] = 50; else if (Math.abs(u) < hu + 170 && Math.abs(v) < hv + 170) block[x + z * gw] = 4; }
const D16 = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if ((a || b) && !(a % 2 === 0 && b % 2 === 0)) D16.push([a, b, Math.hypot(a, b) * C, Math.atan2(b, a)]);
function astar(r, sx, sz, sdir, gx, gz) {
  const nd = D16.length, N = gw * gh * nd, best = new Float32Array(N).fill(1e9), prev = new Int32Array(N).fill(-1); const heap = []; const up = i => { while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }; const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
  const gm = RT[r.type].gmax * (r.type === 'mt' ? .62 : .8), turnW = r.type === 'exp' ? 900 : r.type === 'mt' ? 22 : 220, exp = r.type === 'exp';
  for (let d = 0; d < nd; d++) { let dd = Math.abs(Math.atan2(Math.sin(D16[d][3] - sdir), Math.cos(D16[d][3] - sdir))); if (dd < .5) { const k = (sx + sz * gw) * nd + d; best[k] = 0; heap.push([0, k]); up(heap.length - 1); } }
  while (heap.length) {
    const [f, k] = pop(), c = k / nd | 0, d = k % nd, x = c % gw, z = c / gw | 0; if (x === gx && z === gz) { const out = []; let q = k; while (q >= 0) { const cc = q / nd | 0; out.unshift([(cc % gw) * C, (cc / gw | 0) * C]); q = prev[q]; } return out; }
    const g0 = best[k]; if (f > g0 + Math.hypot(gx - x, gz - z) * C + 1) continue;
    for (let e = 0; e < nd; e++) {
      const [a, b, L, an] = D16[e]; let t = Math.abs(an - D16[d][3]); if (t > Math.PI) t = 2 * Math.PI - t; if (t > 1.15) continue; const nx = x + a, nz = z + b; if (nx < 6 || nz < 6 || nx >= gw - 6 || nz >= gh - 6) continue;
      const nc = nx + nz * gw, h0 = hs[c], h1 = hs[nc], gr = Math.abs(h1 - h0) / L; let cost = L * (1 + Math.pow(gr / gm, 2) * (exp ? .5 : 1.4)) + turnW * t * t; if (h1 < 2) cost += L * (r.id === 'r9' ? .2 : 9); else if (h1 < 5) cost += L * 1.2; cost += block[nc] * L + block[x + (a / 2 | 0) + (z + (b / 2 | 0)) * gw] * L;
      const nk = nc * nd + e; if (g0 + cost < best[nk]) { best[nk] = g0 + cost; prev[nk] = k; heap.push([best[nk] + Math.hypot(gx - nx, gz - nz) * C, nk]); up(heap.length - 1); }
    }
  }
  throw 'no path ' + r.id;
}
const out = {}; const order = ['e1a', 'e1b', 'e2', 'r9', 'r4', 'r6', 'r1a', 'r1b', 'r2', 'r3', 'r5', 'r7', 'r8'];
// 取り付け口の前は他の道を通さない
const mark = (pts, rad, v) => { for (const [px, pz] of pts) for (let z = Math.floor((pz - rad) / C); z <= (pz + rad) / C; z++) for (let x = Math.floor((px - rad) / C); x <= (px + rad) / C; x++) if (Math.hypot(x * C - px, z * C - pz) < rad) block[x + z * gw] = Math.max(block[x + z * gw], v); };
for (const id of order) {
  const r = TRUNKS.find(t => t.id === id), A = ends.find(e => e.r === id && e.e === 'a'), B = ends.find(e => e.r === id && e.e === 'b'), na = NODES[A.node], nb = NODES[B.node], ST = 150;
  const sx = Math.round((na.x + A.dx * ST) / C), sz = Math.round((na.z + A.dz * ST) / C), gx = Math.round((nb.x + B.dx * ST) / C), gz = Math.round((nb.z + B.dz * ST) / C);
  const save = block.slice(); for (const [n, e] of [[na, A], [nb, B]]) for (let q = 60; q < 230; q += 20) { const cx = Math.round((n.x + e.dx * q) / C), cz = Math.round((n.z + e.dz * q) / C); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) block[cx + a + (cz + b) * gw] = Math.min(block[cx + a + (cz + b) * gw], .3); }
  // 他の道の口を塞ぐ
  for (const e of ends) if (e.r !== id) { const n = NODES[e.node], p = []; for (let q = 40; q < 320; q += 30) p.push([n.x + e.dx * q, n.z + e.dz * q]); mark(p, 45, 60); }
  let p = astar(r, sx, sz, Math.atan2(A.dz, A.dx), gx, gz); block.set(save);
  p = [[na.x, na.z], [na.x + A.dx * 50, na.z + A.dz * 50], [na.x + A.dx * 100, na.z + A.dz * 100], ...p.slice(1, -1), [nb.x + B.dx * 100, nb.z + B.dz * 100], [nb.x + B.dx * 50, nb.z + B.dz * 50], [nb.x, nb.z]];
  // 等間隔→ガウス平滑→曲率を抑える
  const res = (q, ds) => { const o = [q[0]]; let acc = 0; for (let i = 1; i < q.length; i++) { let [ax, az] = q[i - 1], [bx, bz] = q[i], L = Math.hypot(bx - ax, bz - az), t = ds - acc; while (t <= L) { o.push([ax + (bx - ax) * t / L, az + (bz - az) * t / L]); t += ds; } acc = L - (t - ds); } o.push(q[q.length - 1]); return o; };
  let q = res(p, 10); const Rm = r.type === 'exp' ? 340 : r.type === 'mt' ? 33 : 95, pin = 4;
  const sm = (sig, mask) => { const o = q.map(v => v.slice()), w = Math.ceil(sig * 2.5); for (let i = pin; i < q.length - pin; i++) { if (mask && !mask[i]) continue; let sx = 0, sz = 0, s = 0; const ww = Math.min(w, i, q.length - 1 - i); for (let k = -ww; k <= ww; k++) { const g = Math.exp(-k * k / (2 * sig * sig)); sx += q[i + k][0] * g; sz += q[i + k][1] * g; s += g; } o[i] = [sx / s, sz / s]; } q = o; };
  sm(r.type === 'exp' ? 16 : r.type === 'mt' ? 2.4 : 7); const curv = i => { const a = q[Math.max(0, i - 2)], b = q[i], c = q[Math.min(q.length - 1, i + 2)]; const x1 = b[0] - a[0], z1 = b[1] - a[1], x2 = c[0] - b[0], z2 = c[1] - b[1], l = (Math.hypot(x1, z1) + Math.hypot(x2, z2)) / 2; return Math.abs(Math.atan2(x1 * z2 - z1 * x2, x1 * x2 + z1 * z2)) / (l || 1); };
  let worst = 0; for (let it = 0; it < 400; it++) { q = res(q, 10); const m = new Uint8Array(q.length); worst = 0; for (let i = 3; i < q.length - 3; i++) { const c = curv(i); const Rl = Math.min(i, q.length - 1 - i) < 30 ? Math.min(Rm, 60) : Rm; if (c * Rl > worst) worst = c * Rl; if (c > 1 / Rl) for (let k = -8; k <= 8; k++) if (q[i + k]) m[i + k] = 1; } if (worst <= 1) break; sm(3, m); }
  mark(q, r.type === 'exp' ? 105 : 85, 40); q = q.filter((v, i) => i % 2 === 0 || i === q.length - 1 || i < 8 || i > q.length - 9); out[id] = q.flat().map(v => Math.round(v * 10) / 10);
  console.log(id, 'len', q.length * 20, 'Rmin', worst.toFixed(2));
}
fs.writeFileSync(new URL('../src/baked.js', import.meta.url), 'export default ' + JSON.stringify(out) + ';\n');
