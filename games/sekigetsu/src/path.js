// 屍の道しるべ: プレイヤー周りの立てる升を逆向きに Dijkstra (塞がれていたら壊す費用)
import { BL, B } from './defs.js';
import { WD, W, H, get, solidAt, idx } from './world.js';
import { Heap } from './util.js';
export const PR_ = 34, PY = 12; // 半径・上下
const SX = PR_ * 2, SY = PY * 2;
export const PF = { ox: 0, oy: 0, oz: 0, d: new Float32Array(SX * SX * SY), ok: false, t: 0, dirty: true, n: 0 };
const heap = new Heap(8192);
const INF = 1e9;
// ブロック1つを壊す費用 (歩数換算)
export function brk(x, y, z) {
  const id = get(x, y, z); if (!id) return 0; const b = BL[id];
  if (b.shape === 'door' && (WD.m[idx(x, y, z)] & 2)) return 0;
  if (!b.solid) return b.trap ? 5 : id === B.water ? 1.5 : 0;
  if (id === B.bedrock) return INF;
  const left = b.hp * (b.built && WD.hpMul ? WD.hpMul : 1) - (WD.dmg.get(idx(x, y, z)) || 0);
  return 3 + left / 25 * (b.nat && !b.tree ? 2.5 : 1);
}
const floorAt = (x, y, z) => { if (solidAt(x, y - 1, z)) return true; const id = get(x, y, z); return id === B.ladder || get(x, y - 1, z) === B.ladder; };
export const enter = (x, y, z) => brk(x, y, z) + brk(x, y + 1, z);
const li = (x, y, z) => (x - PF.ox) + (z - PF.oz) * SX + (y - PF.oy) * SX * SX;
export function inField(x, y, z) { return x >= PF.ox && x < PF.ox + SX && z >= PF.oz && z < PF.oz + SX && y >= PF.oy && y < PF.oy + SY; }
export function fieldAt(x, y, z) { if (!PF.ok || !inField(x, y, z)) return INF; return PF.d[li(x, y, z)]; }
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
// 区域の写し (固い・梯子・壊す費用)
const LX = SX, LY = SY + 4; // y は oy-1 .. oy+SY+2
const SOL = new Uint8Array(LX * LX * LY), LAD = new Uint8Array(LX * LX * LY), BRK = new Float32Array(LX * LX * LY);
const ci = (x, y, z) => (x - PF.ox) + (z - PF.oz) * LX + (y - PF.oy + 1) * LX * LX;
function snapshot() {
  for (let ly = 0; ly < LY; ly++) { const y = PF.oy - 1 + ly; for (let lz = 0; lz < LX; lz++) { const z = PF.oz + lz; for (let lx = 0; lx < LX; lx++) { const x = PF.ox + lx; const i = lx + lz * LX + ly * LX * LX; const id = get(x, y, z); if (!id) { SOL[i] = 0; LAD[i] = 0; BRK[i] = 0; continue; } SOL[i] = solidAt(x, y, z) ? 1 : 0; LAD[i] = id === B.ladder ? 1 : 0; BRK[i] = brk(x, y, z); } } }
}
export function computeField(px, py, pz) {
  PF.ox = Math.floor(px) - PR_; PF.oz = Math.floor(pz) - PR_; PF.oy = Math.floor(py) - PY;
  const D = PF.d; D.fill(INF); heap.clear();
  const t0 = performance.now(); snapshot(); PF.snapT = performance.now() - t0;
  const inC = (x, y, z) => x >= PF.ox && x < PF.ox + SX && z >= PF.oz && z < PF.oz + SX && y >= PF.oy - 1 && y < PF.oy + SY + 3;
  const sol = (x, y, z) => inC(x, y, z) ? SOL[ci(x, y, z)] === 1 : solidAt(x, y, z);
  const fl = (x, y, z) => { if (!inC(x, y - 1, z) || !inC(x, y, z)) return floorAt(x, y, z); return SOL[ci(x, y - 1, z)] === 1 || LAD[ci(x, y, z)] === 1 || LAD[ci(x, y - 1, z)] === 1; };
  const bk = (x, y, z) => inC(x, y, z) ? BRK[ci(x, y, z)] : brk(x, y, z);
  const ent = (x, y, z) => bk(x, y, z) + bk(x, y + 1, z);
  // 出発点: 足元の升 (空中なら下の床)
  let sx = Math.floor(px), sy = Math.floor(py + .05), sz = Math.floor(pz);
  for (let k = 0; k < 6 && !fl(sx, sy, sz); k++) sy--;
  const seed = (x, y, z, c) => { if (!inField(x, y, z)) return; const i = li(x, y, z); if (c < D[i]) { D[i] = c; heap.push(c, i); } };
  seed(sx, sy, sz, 0); for (const [dx, dz] of N8) if (!sol(sx + dx, sy, sz + dz) && !sol(sx + dx, sy + 1, sz + dz)) seed(sx + dx, sy, sz + dz, .8);
  // 高い所にいる: 周りの地面も目的地にする (そこで支えを壊す)
  for (const [dx, dz] of [[0, 0], ...N8]) { for (let yy = sy - 1; yy > sy - 14; yy--) { const x = sx + dx, z = sz + dz; if (sol(x, yy, z) && !(dx === 0 && dz === 0)) break; if (fl(x, yy, z) && !sol(x, yy, z) && !sol(x, yy + 1, z)) { if (yy < sy - 1) seed(x, yy, z, 1 + (sy - yy) * 1.2); break; } } }
  let n = 0; const A = SX * SX, SL = SOL, LA = LAD, BR = BRK;
  // c = 写しの添字 (= 場の添字 + A)
  const FL = (c) => SL[c - A] === 1 || LA[c] === 1 || LA[c - A] === 1;
  const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];
  while (heap.n) {
    const i = heap.pop(); const dB = heap.top; if (dB > D[i]) continue; if (dB > 200) break; n++;
    const lx = i % SX, lz = ((i / SX) | 0) % SX, ly = (i / A) | 0; const c = i + A;
    const eB = BR[c] + BR[c + A];
    const fB = FL(c);
    for (let k = 0; k < 8; k++) {
      const nx = lx + DX[k], nz = lz + DZ[k]; if (nx < 0 || nz < 0 || nx >= SX || nz >= SX) continue;
      const off = DX[k] + DZ[k] * SX; const diag = k >= 4;
      if (diag) { if (eB > 0 || SL[c + DX[k]] || SL[c + DZ[k] * SX] || SL[c + DX[k] + A] || SL[c + DZ[k] * SX + A]) continue; }
      const nc = c + off, ni = i + off;
      if (FL(nc)) { const v = dB + (diag ? 1.414 : 1) + eB; if (v < D[ni]) { D[ni] = v; heap.push(v, ni); } }
      if (diag) continue;
      if (fB && ly > 0 && FL(nc - A)) { const v = dB + 1.5 + eB + BR[nc + A]; if (v < D[ni - A]) { D[ni - A] = v; heap.push(v, ni - A); } }
      if (eB === 0) { for (let kk = 1; kk <= 5; kk++) { const yy = ly + kk; if (yy + 2 >= SY + 3) break; if (SL[c + (kk + 1) * A]) break; if (yy >= SY) break; const q = nc + kk * A; if (FL(q) && !SL[q] && !SL[q + A]) { const v = dB + 1 + kk * .3, qi = ni + kk * A; if (v < D[qi]) { D[qi] = v; heap.push(v, qi); } break; } } }
    }
    if ((LA[c] || LA[c - A]) && ly > 0 && FL(c - A)) { const v = dB + 1.6; if (v < D[i - A]) { D[i - A] = v; heap.push(v, i - A); } }
  }
  PF.ok = true; PF.n = n; PF.dirty = false;
}
// 屍の次の一歩: 周りの候補から (道のり + 一歩の費用) が最小のもの
export function nextStep(x, y, z) {
  if (!PF.ok || !inField(x, y, z)) return null;
  let best = null, bc = INF;
  const here = fieldAt(x, y, z);
  for (let k = 0; k < 8; k++) {
    const bx = x + N8[k][0], bz = z + N8[k][1]; const diag = k >= 4;
    if (diag && (solidAt(bx, y, z) || solidAt(x, y, bz) || solidAt(bx, y + 1, z) || solidAt(x, y + 1, bz))) continue;
    const base = diag ? 1.414 : 1;
    // 同じ高さ
    if (floorAt(bx, y, bz)) { const e = enter(bx, y, bz); if (!(diag && e > 0)) { const c = fieldAt(bx, y, bz) + base + e; if (c < bc) { bc = c; best = { x: bx, y, z: bz, e, up: 0 }; } } }
    if (diag) continue;
    // 上る
    if (floorAt(bx, y + 1, bz) && solidAt(bx, y, bz)) { const e = enter(bx, y + 1, bz) + brk(x, y + 2, z); const c = fieldAt(bx, y + 1, bz) + 1.5 + e; if (c < bc) { bc = c; best = { x: bx, y: y + 1, z: bz, e, up: 1 }; } }
    // 落ちる
    if (!solidAt(bx, y, bz) && !solidAt(bx, y + 1, bz)) for (let kk = 1; kk <= 5; kk++) { const yy = y - kk; if (solidAt(bx, yy, bz)) break; if (floorAt(bx, yy, bz)) { const c = fieldAt(bx, yy, bz) + 1 + kk * .3; if (c < bc) { bc = c; best = { x: bx, y: yy, z: bz, e: 0, up: -kk }; } break; } }
  }
  if ((get(x, y, z) === B.ladder || get(x, y + 1, z) === B.ladder)) { const c = fieldAt(x, y + 1, z) + 1.6; if (c < bc) { bc = c; best = { x, y: y + 1, z, e: 0, up: 1, lad: 1 }; } }
  if (best && bc >= here + .01 && here < INF) { /* 局所の谷: そのまま */ }
  return best;
}
