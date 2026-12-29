// 他の車と信号
import { ROADS, NODES, at, laneLat, nearRoads, nearest, headOf } from './geo.js';
import { clamp, lerp, rng, sat, wrap } from './util.js';
export const CARS = []; const R = rng(Date.now() & 0xffff);
export const KINDS = [ // len wid h 重み
  { k: 'kei', len: 3.4, w: 1.48, wt: 5, vm: 1 }, { k: 'sedan', len: 4.6, w: 1.76, wt: 6, vm: 1.05 }, { k: 'van', len: 4.7, w: 1.7, wt: 5, vm: 1 }, { k: 'ktruck', len: 3.4, w: 1.48, wt: 3, vm: .9 }, { k: 'truck4', len: 8.2, w: 2.3, wt: 3, vm: .93 }, { k: 'bus', len: 10.5, w: 2.48, wt: 1, vm: .9 },
];
const WT = KINDS.reduce((s, k) => s + k.wt, 0); const pickKind = () => { let q = R() * WT; for (const k of KINDS) if ((q -= k.wt) < 0) return k; return KINDS[0]; };
export const COLS = ['#e8e8e6', '#e8e8e6', '#d8dadc', '#2a2d33', '#1c2d4a', '#8c1f24', '#9aa3aa', '#5a6b4c', '#c9b98a', '#3f6f9a', '#d27a2a', '#f0e6d0'];
/* 信号: 'g' 'y' 'r' */
const CYC = 40; export let clock = 0;
export function sigGroup(n, a) { if (a.grp === undefined) { const a0 = n.arms[0].ang; for (const b of n.arms) { const d = Math.abs(wrap(b.ang - a0)); b.grp = d < Math.PI / 4 || d > Math.PI * .75 ? 0 : 1; } if (n.arms.every(b => b.grp === 0)) n.arms[1].grp = 1; } return a.grp; }
export function signal(n, a) { if (!n.signal) return 'g'; let t = (clock + n.phase + sigGroup(n, a) * CYC / 2) % CYC; return t < 15 ? 'g' : t < 18 ? 'y' : 'r'; }
export const armOf = (n, r, end) => n.arms.find(a => a.r === r && a.end === end);
function bez(p0, d0, p1, d1) { const L = Math.hypot(p1.x - p0.x, p1.z - p0.z) * .42; const c = [p0.x, p0.z, p0.x + d0.x * L, p0.z + d0.z * L, p1.x - d1.x * L, p1.z - d1.z * L, p1.x, p1.z]; const pts = []; let len = 0; for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t, a = u * u * u, b = 3 * u * u * t, e = 3 * u * t * t, f = t * t * t; pts.push([a * c[0] + b * c[2] + e * c[4] + f * c[6], a * c[1] + b * c[3] + e * c[5] + f * c[7], 0]); if (i) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); pts[i][2] = len; } return { pts, len }; }
export function lanePt(r, dir, lane, s) { const p = at(r, s), l = laneLat(r, dir, lane); return { x: p.x - p.tz * l, z: p.z + p.tx * l, y: p.y, dx: p.tx * dir, dz: p.tz * dir, tx: p.tx, tz: p.tz }; }
/** 交差点を抜ける線 */
export function turnPath(n, arm, lane, out, olane) { const r = arm.r, s0 = arm.end ? r.len - r.trimB : r.trimA, d0 = arm.end ? 1 : -1; const o = out.r, s1 = out.end ? o.len - o.trimB : o.trimA, d1 = out.end ? -1 : 1; const a = lanePt(r, d0, lane, s0), b = lanePt(o, d1, olane, s1); return bez(a, { x: a.dx, z: a.dz }, b, { x: b.dx, z: b.dz }); }
export function turnType(arm, out) { const d = wrap(out.ang - (arm.ang + Math.PI)); return Math.abs(d) < .6 ? 0 : d > 0 ? 1 : -1; } // 1=右折 -1=左折
function chooseNext(c) {
  const n = NODES[c.dir > 0 ? c.r.b : c.r.a], arm = armOf(n, c.r, c.dir > 0 ? 1 : 0); let tot = 0; const o = n.arms.filter(a => a !== arm); if (!o.length) { c.next = null; return; }
  const w = o.map(a => { const t = turnType(arm, a); let q = (t === 0 ? 3 : 1) * (a.r.type === 'st' ? 1 : 1.6); if (c.r.rt.n > 1 && c.lane === 1 && t === -1) q *= .1; tot += q; return q; }); let q = R() * tot, i = 0; while (i < o.length - 1 && (q -= w[i]) > 0) i++;
  const out = o[i], tt = turnType(arm, out); const ol = out.r.rt.n > 1 ? (tt === 1 ? 1 : c.r.rt.n > 1 ? c.lane : 0) : 0; c.next = { n, arm, out, tt, olane: ol, path: turnPath(n, arm, c.lane, out, ol) };
}
let id = 1;
export function spawn(r, dir, lane, s) { const K = pickKind(); if (K.k === 'ktruck' && r.type === 'exp') return null; const c = { id: id++, r, dir, lane, s, v: 0, K, len: K.len, col: COLS[Math.floor(R() * COLS.length)], tmp: .88 + R() * .24, x: 0, z: 0, y: 0, h: 0, j: null, u: 0, wait: 0, brake: 0, blink: 0, hz: 0, stop: 0, off: 0, seed: R() }; c.v = (r.lim / 3.6) * .85; chooseNext(c); pose(c); CARS.push(c); return c; }
function pose(c) {
  if (c.j) { const p = c.j.path.pts, f = c.u / c.j.path.len * 14, i = Math.min(13, f | 0), t = f - i; c.x = lerp(p[i][0], p[i + 1][0], t); c.z = lerp(p[i][1], p[i + 1][1], t); c.y = c.j.n.h; const q = Math.min(13, i + 1); const hx = lerp(p[i + 1][0] - p[i][0], p[Math.min(14, i + 2)][0] - p[q][0] || p[i + 1][0] - p[i][0], t), hz = lerp(p[i + 1][1] - p[i][1], p[Math.min(14, i + 2)][1] - p[q][1] || p[i + 1][1] - p[i][1], t); c.h = headOf(hx, hz); c.pitch = 0; }
  else { const p = at(c.r, c.s), l = laneLat(c.r, c.dir, c.lane) + (c.off || 0) * -c.dir; c.x = p.x - p.tz * l; c.z = p.z + p.tx * l; c.y = p.y; c.h = headOf(p.tx * c.dir, p.tz * c.dir); const i = Math.min(c.r.n - 2, c.s / c.r.ds | 0); c.pitch = Math.atan((c.r.Y[i + 1] - c.r.Y[i]) / c.r.ds) * c.dir; }
}
export function clearCars() { CARS.length = 0; }
/** pl: {x,z,v,circ:[{x,z}],hazard} */
export function updateTraffic(dt, pl, o) {
  clock += dt; const want = o.count;
  // 自車の点を道の座標へ
  for (const q of pl.circ) { const n = nearest(q.x, q.z, pl.y); q.r = null; if (n && n.d < n.r.hw + 2) { q.r = n.r; q.s = n.s; q.lat = n.lat; } }
  // 補充
  if (CARS.length < want && (updateTraffic.t = (updateTraffic.t || 0) + dt) > .12) {
    updateTraffic.t = 0; const a = R() * 6.283, d = lerp(230, 620, R()), x = pl.x + Math.cos(a) * d, z = pl.z + Math.sin(a) * d, n = nearest(x, z, undefined, 2);
    if (n) { const s = clamp(n.s, n.r.trimA + 12, n.r.len - n.r.trimB - 12), p = at(n.r, s), dd = Math.hypot(p.x - pl.x, p.z - pl.z); const dir = R() < .5 ? 1 : -1, lane = n.r.rt.n > 1 && R() < .4 ? 1 : 0; const w = n.r.type === 'st' ? .55 : n.r.type === 'mt' ? .35 : 1; if (s > n.r.trimA + 5 && dd > 220 && dd < 680 && R() < w && !CARS.some(c => c.r === n.r && !c.j && Math.abs(c.s - s) < 32)) spawn(n.r, dir, lane, s); }
  }
  for (let i = CARS.length - 1; i >= 0; i--) {
    const c = CARS[i], d = Math.hypot(c.x - pl.x, c.z - pl.z); if (d > 760 || (c.wait > 40 && d > 90) || c.dead > 12 || (c.dead > 6 && d > 60) || c.kill || c.wait > 110) { CARS.splice(i, 1); continue; }
    if (c.dead) { c.dead += dt; c.v = Math.max(0, c.v - 7 * dt); c.hz = 1; if (c.knx) { c.x += c.knx * dt; c.z += c.knz * dt; c.h += c.knr * dt; const k = Math.exp(-dt * 3); c.knx *= k; c.knz *= k; c.knr *= k; } continue; }
    let gap = 1e9, vl = 0; const half = c.len / 2; const see = (g, v) => { if (g < gap) { gap = g; vl = v; } };
    const K = 1; let vmax = (c.r.lim / 3.6) * c.tmp * c.K.vm;
    if (!c.j) {
      const rem = c.dir > 0 ? c.r.len - c.r.trimB - c.s : c.s - c.r.trimA; // 停止線まで
      for (const e of CARS) if (e !== c) { if (!e.j && e.r === c.r && e.dir === c.dir && e.lane === c.lane) { const g = (e.s - c.s) * c.dir; if (g > 0) see(g - half - e.len / 2, e.v); } else if (rem < 60 && c.next) { if (e.j && e.j.out === c.next.out && e.j.olane === c.next.olane) see(rem + c.next.path.len - (e.j.path.len - e.u) - half - e.len / 2 + 0, e.v); else if (!e.j && e.r === c.next.out.r && e.dir === (c.next.out.end ? -1 : 1) && e.lane === c.next.olane) { const es = c.next.out.end ? e.r.len - e.r.trimB - e.s : e.s - e.r.trimA; if (es < 40) see(rem + c.next.path.len + es - half - e.len / 2, e.v); } } }
      const lat = laneLat(c.r, c.dir, c.lane); for (const q of pl.circ) if (q.r === c.r && Math.abs(q.lat - lat) < 1.3 + c.K.w / 2 + .15) { const g = (q.s - c.s) * c.dir; if (g > -1) see(g - half - 1.5, Math.max(0, pl.v * Math.cos(pl.h - c.h))); }
      // 曲がり
      for (const la of [10, 30, 55]) { const p = at(c.r, clamp(c.s + c.dir * la, 0, c.r.len)); if (Math.abs(p.k) > .004) vmax = Math.min(vmax, Math.sqrt(2.6 / Math.abs(p.k)) + la * .05); }
      if (rem < 70 && c.next) {
        const nx = c.next, sg = signal(nx.n, nx.arm); const tv = nx.tt === 0 ? 12 : nx.tt === 1 ? 6.5 : 5.2; vmax = Math.min(vmax, Math.sqrt(tv * tv + 2 * 2 * Math.max(0, rem))); c.blink = nx.tt;
        let stop = sg === 'r' || (sg === 'y' && rem > c.v * c.v / 7); 
        if (!stop && rem < 14) stop = !canEnter(c, nx, pl, sg); if (stop) see(rem - half + .6 < -2 ? 1e9 : Math.max(.1, rem - half + .5), 0);
      } else if (c.blink && rem < c.r.len - 60) c.blink = 0;
    } else {
      const nx = c.j, P = nx.path; vmax = nx.tt === 0 ? 13 : nx.tt === 1 ? 7 : 5.6;
      for (const e of CARS) if (e !== c) { if (e.j && e.j.path === P) continue; if (e.j && e.j.out === nx.out && e.j.olane === nx.olane) { const g = (P.len - c.u) - (e.j.path.len - e.u); if (g > 0) see(g - half - e.len / 2, e.v); } else if (!e.j && e.r === nx.out.r && e.dir === (nx.out.end ? -1 : 1) && e.lane === nx.olane) { const es = nx.out.end ? e.r.len - e.r.trimB - e.s : e.s - e.r.trimA; if (es < 30) see(P.len - c.u + es - half - e.len / 2, e.v); } }
      for (const q of pl.circ) for (const p of P.pts) if (p[2] > c.u - 1 && Math.hypot(p[0] - q.x, p[1] - q.z) < 1.4 + c.K.w / 2) see(p[2] - c.u - half - .8, 0);
    }
    // 追従(IDM風)
    const s0 = 2.6, want2 = s0 + c.v * 1.35 + c.v * (c.v - vl) / 5; let a = 1.7 * (1 - Math.pow(c.v / Math.max(vmax, .5), 4)); if (gap < 1e8) a -= 1.7 * (Math.max(want2, 0) / Math.max(gap, .25)) ** 2; a = clamp(a, -7.5, 1.7);
    c.v = Math.max(0, c.v + a * dt); if (gap < .4) c.v = 0; c.brake = a < -.6 || c.v < .3 ? 1 : 0; c.wait = c.v < .4 ? c.wait + dt : 0; c.near = gap; c.hz = 0;
    const ds = c.v * dt; if (c.j) { c.u += ds; if (c.u >= c.j.path.len) { const o2 = c.j.out, q = c.u - c.j.path.len; c.r = o2.r; c.dir = o2.end ? -1 : 1; c.lane = c.j.olane; c.s = o2.end ? c.r.len - c.r.trimB - q : c.r.trimA + q; c.j = null; c.blink = 0; chooseNext(c); } }
    else { c.s += ds * c.dir; const rem = c.dir > 0 ? c.r.len - c.r.trimB - c.s : c.s - c.r.trimA; if (rem <= 0) { if (c.next) { c.j = c.next; c.u = -rem; } else c.kill = 1; } }
    pose(c);
  }
}
function canEnter(c, nx, pl, sg) {
  const n = nx.n, trg = nx.path.pts; for (const q of pl.circ) if (Math.hypot(q.x - n.x, q.z - n.z) < n.trim + 1) for (const p of trg) if (Math.hypot(p[0] - q.x, p[1] - q.z) < 3) return false;
  for (const e of CARS) { if (e === c || !e.j || e.j.n !== n) continue; if (e.j.arm === nx.arm) continue; const oppo = n.signal && sigGroup(n, e.j.arm) === sigGroup(n, nx.arm); if (oppo && nx.tt !== 1 && e.j.tt !== 1) continue; if (cross(nx.path, e.j.path)) return false; }
  if (nx.tt === 1 || !n.signal) { const mine = nx.arm; for (const a of n.arms) { if (a === mine) continue; const same = sigGroup(n, a) === sigGroup(n, mine); if (n.signal && !same) continue; if (n.signal ? sg !== 'g' : (mine.r.trunk && !a.r.trunk)) continue; const comes = (r, s, dir, v) => { if (r !== a.r) return false; if ((dir > 0) !== (a.end === 1)) return false; const rem = a.end ? r.len - r.trimB - s : s - r.trimA; return rem > -2 && rem < 12 + v * 3.2; }; for (const e of CARS) if (!e.j && comes(e.r, e.s, e.dir, e.v) && (e.v > 1 || !n.signal && e.wait > c.wait)) { if (!e.next || !e.next.path || cross(nx.path, e.next.path)) return false; } if (pl.circ[0].r && comes(pl.circ[0].r, pl.circ[0].s, pl.dir, pl.v) && pl.v > 1.5) return false; } }
  return true;
}
function cross(a, b) { for (let i = 0; i < 15; i += 1) for (let j = 0; j < 15; j += 1) if (Math.abs(a.pts[i][0] - b.pts[j][0]) + Math.abs(a.pts[i][1] - b.pts[j][1]) < 3.2) return true; return false; }
export const carBox = c => ({ x: c.x, z: c.z, hx: c.K.w / 2, hz: c.len / 2, c: Math.cos(c.h), s: Math.sin(c.h), r: Math.hypot(c.K.w, c.len) / 2, car: c });
