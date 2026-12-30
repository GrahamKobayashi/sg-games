// 地形・道路網・当たり・経路（描画に依存しない）
import { clamp, lerp, sat, smooth, fbm, ridged, vnoise, rng, hash2 } from './util.js';
import { W, H, TOWNS, TRUNKS, JUNCS, RT, DEPOTS, COMPANIES } from './mapdata.js';
export const SEA = 0;
export const townById = Object.fromEntries(TOWNS.map(t => [t.id, t]));
for (const t of TOWNS) { t.R = Math.max(t.nx - 1, t.nz - 1) * t.sp * .62 + 190; t.c = Math.cos(t.rot); t.s = Math.sin(t.rot); }
const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = sat(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
function coast(x, z) { // 岸までの内側距離(正=陸)
  const n = fbm(x / 1500, z / 1500, 4) * 620;
  let d = 1e9;
  const X = (x - 6900) / 6100, Z = (z - 4650) / 4130; d = (1 - Math.pow(Math.pow(Math.abs(X), 2.6) + Math.pow(Math.abs(Z), 2.6), 1 / 2.6)) * 4300 + n;
  const mi = 560 - Math.hypot((x - 7700) * .75, z - 10020) + n * .3; // 美岬島
  const strait = (z - 8700) > 0 ? -(z - 8700) * .9 : 0; d = Math.min(d, d + strait);
  return Math.max(d, mi);
}
export function rawH(x, z) {
  const c = coast(x, z);
  if (c < -400) return -30;
  let h = c < 0 ? c * .075 : 14 * (1 - Math.exp(-c / 160)) + Math.min(c, 1600) * .011;
  if (c > 0) {
    const inl = smooth(100, 1100, c);
    h += (fbm(x / 700, z / 700, 4) * 26 + 6) * inl;
    // 中央山脈: 杉宮北〜峠原〜東
    const r1 = Math.exp(-Math.pow(seg(x, z, 2200, 2600, 6400, 3000) / 1050, 2)), r2 = Math.exp(-Math.pow(seg(x, z, 6400, 3000, 9000, 3300) / 800, 2)), r3 = Math.exp(-Math.pow(seg(x, z, 3500, 5000, 4600, 6000) / 620, 2));
    const m = Math.max(r1, r2 * .82, r3 * .5);
    h += m * (120 + ridged(x / 1300, z / 1300, 5) * 640) * inl;
    // 霧ヶ台の台地
    const p = smooth(2300, 1100, Math.hypot(x - 11100, z - 3400)); h = lerp(h, Math.max(h, 118 + fbm(x / 500, z / 500, 3) * 26), p * inl);
  }
  return h;
}
export function baseH(x, z) {
  let h = rawH(x, z);
  for (const t of TOWNS) { const d = Math.hypot(x - t.x, z - t.z); if (d < t.R + 420) { const k = smooth(t.R + 420, t.R, d); h = lerp(h, t.h - .35, k); } }
  for (const j of JUNCS) { const d = Math.hypot(x - j.x, z - j.z); if (d < 300) h = lerp(h, j.h - .35, smooth(300, 60, d)); }
  return h;
}
export function biome(x, z, h) { // 雪・乾き
  const snow = smooth(3000, 1700, z + fbm(x / 600, z / 600, 2) * 500) * .9 + smooth(330, 470, h) ;
  return sat(snow);
}
/* ---- 道路網 ---- */
export const NODES = {}, ROADS = [], PADS = [];
export const roadById = {};
const DS = 10;
function addNode(id, x, z, h, o = {}) { return NODES[id] = Object.assign({ id, x, z, h, arms: [] }, o); }
export function townPt(t, u, v) { return [t.x + u * t.c - v * t.s, t.z + u * t.s + v * t.c]; }
export function layoutTowns() { // 格子の街路と、街道の取り付け口
  for (const t of TOWNS) for (let i = 0; i < t.nx; i++) for (let j = 0; j < t.nz; j++) { const [x, z] = townPt(t, (i - (t.nx - 1) / 2) * t.sp, (j - (t.nz - 1) / 2) * t.sp); addNode(`${t.id}_${i}_${j}`, x, z, t.h, { town: t.id }); }
  for (const j of JUNCS) addNode(j.id, j.x, j.z, j.h, { junc: 1 });
  const used = {}, ends = [];
  const at = (id) => townById[id] || JUNCS.find(j => j.id === id);
  for (const r of TRUNKS) for (const e of ['a', 'b']) {
    const t = townById[r[e]], o = at(r[e === 'a' ? 'b' : 'a']);
    if (!t) { const j = at(r[e]); const d = Math.atan2(o.z - j.z, o.x - j.x); const q = Math.round(d / (Math.PI / 2)) * Math.PI / 2; ends.push({ r: r.id, e, node: j.id, dx: Math.cos(q), dz: Math.sin(q) }); continue; }
    let best = null, L = Math.hypot(o.x - t.x, o.z - t.z), dx = (o.x - t.x) / L, dz = (o.z - t.z) / L;
    for (let i = 0; i < t.nx; i++) for (let j = 0; j < t.nz; j++) for (const [su, sv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!((su === 1 && i === t.nx - 1) || (su === -1 && i === 0) || (sv === 1 && j === t.nz - 1) || (sv === -1 && j === 0))) continue;
      const k = `${t.id}_${i}_${j}`, ox = su * t.c - sv * t.s, oz = su * t.s + sv * t.c; if (used[k + su + sv]) continue;
      const n = NODES[k], s = (ox * dx + oz * dz) * 260 + ((n.x - t.x) * dx + (n.z - t.z) * dz) - (used[k] ? 60 : 0);
      if (!best || s > best.s) best = { s, k, su, sv, ox, oz };
    }
    used[best.k + best.su + best.sv] = 1; used[best.k] = 1; ends.push({ r: r.id, e, node: best.k, dx: best.ox, dz: best.oz });
  }
  return ends;
}
function mkRoad(id, type, pts, na, nb, o = {}) { // pts: [x,z][] を DS 間隔で
  // 等間隔化
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1], n = Math.max(2, Math.round(len / DS)) + 1, ds = len / (n - 1);
  const X = new Float64Array(n), Z = new Float64Array(n), Y = new Float32Array(n), TX = new Float32Array(n), TZ = new Float32Array(n), K = new Float32Array(n), F = new Uint8Array(n);
  let k = 0; for (let i = 0; i < n; i++) { const s = Math.min(len, i * ds); while (k < pts.length - 2 && cum[k + 1] < s) k++; const t = (s - cum[k]) / (cum[k + 1] - cum[k] || 1); X[i] = lerp(pts[k][0], pts[k + 1][0], t); Z[i] = lerp(pts[k][1], pts[k + 1][1], t); }
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1; TX[i] = dx / l; TZ[i] = dz / l; }
  for (let i = 1; i < n - 1; i++) { const c = TX[i - 1] * TZ[i + 1] - TZ[i - 1] * TX[i + 1]; K[i] = Math.asin(clamp(c, -1, 1)) / (2 * ds); } K[0] = K[1]; K[n - 1] = K[n - 2]; // 正=右曲がり
  const rt = RT[type]; const r = Object.assign({ id, type, rt, hw: rt.hw, n, ds, len, X, Z, Y, TX, TZ, K, F, a: na, b: nb, idx: ROADS.length, trimA: 0, trimB: 0 }, o);
  ROADS.push(r); roadById[id] = r; NODES[na].arms.push({ r, end: 0 }); NODES[nb].arms.push({ r, end: 1 }); return r;
}
function profile(r) {
  const { n, ds, X, Z, Y, F, rt } = r, ha = NODES[r.a].h, hb = NODES[r.b].h, base = new Float32Array(n);
  for (let i = 0; i < n; i++) base[i] = baseH(X[i], Z[i]) + .35;
  if (r.type === 'st') { for (let i = 0; i < n; i++) Y[i] = ha; return; }
  let y = Float32Array.from(base, b => Math.max(b, r.id === 'r9' ? 6 : 5));
  if (r.id === 'r9') for (let i = 0; i < n; i++) { const s = i / (n - 1); if (base[i] < 4) y[i] = 26; }
  const g = rt.gmax * ds;
  const flat = Math.ceil(50 / ds);
  for (let it = 0; it < 60; it++) {
    for (let i = 0; i < flat; i++) { y[i] = ha; y[n - 1 - i] = hb; }
    const q = Float32Array.from(y); for (let i = 1; i < n - 1; i++) { let s = 0, w = 0; for (let k = -4; k <= 4; k++) { const j = clamp(i + k, 0, n - 1); s += q[j]; w++; } y[i] = s / w; }
    for (let i = 0; i < flat; i++) { y[i] = ha; y[n - 1 - i] = hb; }
    for (let p = 0; p < 2; p++) { for (let i = 1; i < n; i++) y[i] = clamp(y[i], y[i - 1] - g, y[i - 1] + g); y[n - 1] = hb; for (let i = n - 2; i >= 0; i--) y[i] = clamp(y[i], y[i + 1] - g, y[i + 1] + g); y[0] = ha; }
  }
  for (let i = 0; i < n; i++) Y[i] = y[i];
  // 橋(1) 隧道(2)
  for (let i = 0; i < n; i++) { const d = Y[i] - base[i]; F[i] = base[i] < 1.5 || d > 8 ? 1 : d < -17 ? 2 : 0; }
  const fill = (v, gap, min) => { let i = 0; while (i < n) { if (F[i] === v) { let j = i; while (j < n && F[j] === v) j++; let k = j; while (k < n && F[k] !== v && k - j < gap) k++; if (k < n && k - j < gap && F[k] === v) { for (let m = j; m < k; m++) F[m] = v; continue; } if (j - i < min) for (let m = i; m < j; m++) F[m] = 0; i = j; } else i++; } };
  fill(2, 9, 9); fill(1, 5, 3);
  for (let i = 0; i < 4; i++) { F[i] = 0; F[n - 1 - i] = 0; }
}
/* 空間索引 */
const CS = 64, GW = Math.ceil(W / CS) + 2, GH = Math.ceil(H / CS) + 2; let GRID = [];
const cellOf = (x, z) => clamp(Math.floor(x / CS), 0, GW - 1) + clamp(Math.floor(z / CS), 0, GH - 1) * GW;
export function indexRoads() {
  GRID = new Array(GW * GH);
  for (const r of ROADS) for (let i = 0; i < r.n - 1; i++) { const c = cellOf((r.X[i] + r.X[i + 1]) / 2, (r.Z[i] + r.Z[i + 1]) / 2); (GRID[c] || (GRID[c] = [])).push(r, i); }
}
/** 近い道ごとに1件。cb(r,i,t,lat,dist) */
const seenD = new Float32Array(400), seenI = new Int16Array(400), seenT = new Float32Array(400), seenL = new Float32Array(400); const touched = [];
export function nearRoads(x, z, range = 1) {
  for (const k of touched) seenD[k] = 0; touched.length = 0;
  const cx = Math.floor(x / CS), cz = Math.floor(z / CS);
  for (let gz = cz - range; gz <= cz + range; gz++) for (let gx = cx - range; gx <= cx + range; gx++) {
    if (gx < 0 || gz < 0 || gx >= GW || gz >= GH) continue; const c = GRID[gx + gz * GW]; if (!c) continue;
    for (let q = 0; q < c.length; q += 2) {
      const r = c[q], i = c[q + 1], ax = r.X[i], az = r.Z[i], dx = r.X[i + 1] - ax, dz = r.Z[i + 1] - az, L2 = dx * dx + dz * dz;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), px = x - ax - dx * t, pz = z - az - dz * t, d = Math.sqrt(px * px + pz * pz) + 1e-4, k = r.idx;
      if (!seenD[k] || d < seenD[k]) { if (!seenD[k]) touched.push(k); seenD[k] = d; seenI[k] = i; seenT[k] = t; seenL[k] = (-dz * px + dx * pz) >= 0 ? d : -d; }
    }
  }
  return touched;
}
export const hit = k => ({ r: ROADS[k], i: seenI[k], t: seenT[k], lat: seenL[k], d: seenD[k], s: (seenI[k] + seenT[k]) * ROADS[k].ds });
export function nearest(x, z, y, range = 1) { // 一番近い道(高さも考慮)
  let b = -1, bs = 1e9; for (const k of nearRoads(x, z, range)) { const r = ROADS[k]; let s = seenD[k] - r.hw; if (y !== undefined) s += Math.max(0, Math.abs(lerp(r.Y[seenI[k]], r.Y[seenI[k] + 1], seenT[k]) - y) - 3) * 4; if (s < bs) { bs = s; b = k; } }
  return b < 0 ? null : hit(b);
}
export const yAt = (r, s) => { const f = clamp(s / r.ds, 0, r.n - 1.001), i = f | 0; return lerp(r.Y[i], r.Y[i + 1], f - i); };
export function at(r, s, o = {}) { const f = clamp(s / r.ds, 0, r.n - 1.0001), i = f | 0, t = f - i; o.x = lerp(r.X[i], r.X[i + 1], t); o.z = lerp(r.Z[i], r.Z[i + 1], t); o.y = lerp(r.Y[i], r.Y[i + 1], t); let tx = lerp(r.TX[i], r.TX[i + 1], t), tz = lerp(r.TZ[i], r.TZ[i + 1], t); const l = Math.hypot(tx, tz); o.tx = tx / l; o.tz = tz / l; o.k = lerp(r.K[i], r.K[i + 1], t); o.f = r.F[i]; return o; }
/** 描画用の地面(道の下は少し沈む) */
export function terrH(x, z) {
  let h = baseH(x, z), wm = 0, sy = 0, sw = 0;
  for (const p of PADS) { const dx = x - p.cx, dz = z - p.cz; if (dx * dx + dz * dz > p.rad2) continue; const u = Math.abs(dx * p.ux + dz * p.uz) - p.hu, w = Math.abs(dx * p.wx + dz * p.wz) - p.hw2; const d = Math.max(u, w) - 9; const k = 1 - sat(d / Math.max(14, Math.abs(h - p.y) * 1.7)); if (k > 0) { const kk = k * k * (3 - 2 * k), q = kk ** 6; wm = Math.max(wm, kk); sy += q * (p.y - .3); sw += q; } }
  for (const k of nearRoads(x, z)) {
    const r = ROADS[k], i = seenI[k]; if (r.F[i] || (r.F[i + 1])) continue;
    const y = lerp(r.Y[i], r.Y[i + 1], seenT[k]) - .3, d = seenD[k] - r.hw - 10, t = 1 - sat(d / Math.max(14, Math.abs(h - y) * 1.6)); if (t <= 0) continue;
    const kk = t * t * (3 - 2 * t), q = kk ** 6; wm = Math.max(wm, kk); sy += q * y; sw += q;
  }
  return sw > 0 ? lerp(h, sy / sw, wm) : h;
}
/** 走行用の地面: 道の上なら路面 */
const G = { y: 0, on: 0, r: null, i: 0, s: 0, lat: 0, f: 0 };
export function ground(x, z, y) {
  let bs = 1e9, bk = -1;
  for (const k of nearRoads(x, z)) { const r = ROADS[k], over = seenD[k] - r.hw; const ry = lerp(r.Y[seenI[k]], r.Y[seenI[k] + 1], seenT[k]); let s = Math.max(over, -1) + (y === undefined ? 0 : Math.max(0, Math.abs(ry - y) - 3) * 4) + seenD[k] * .001; if (s < bs) { bs = s; bk = k; } }
  G.r = null; G.on = 0; G.f = 0;
  if (bk >= 0) {
    const r = ROADS[bk], i = seenI[bk], over = seenD[bk] - r.hw, ry = lerp(r.Y[i], r.Y[i + 1], seenT[bk]);
    G.r = r; G.i = i; G.s = (i + seenT[bk]) * r.ds; G.lat = seenL[bk]; G.f = r.F[i] && (y === undefined || Math.abs(ry - y) < 6) ? r.F[i] : 0;
    if (over < .3 || (G.f && over < 3)) { G.y = ry; G.on = 1; return G; }
    for (const n of [NODES[r.a], NODES[r.b]]) if (Math.hypot(x - n.x, z - n.z) < (n.rad || 0)) { G.y = n.h; G.on = 1; return G; }
    if (over < 4 && !G.f) { const p0 = padAt(x, z); if (p0) { G.y = p0.y; G.on = 1; return G; } G.y = lerp(ry, terrH(x, z), over / 4); return G; }
  }
  const p = padAt(x, z); if (p) { G.y = p.y; G.on = 1; return G; }
  G.y = terrH(x, z); return G;
}
export function padAt(x, z, m = 0) { for (const p of PADS) { const dx = x - p.cx, dz = z - p.cz; if (dx * dx + dz * dz > p.rad2) continue; if (Math.abs(dx * p.ux + dz * p.uz) < p.hu + m && Math.abs(dx * p.wx + dz * p.wz) < p.hw2 + m) return p; } return null; }
/* 敷地: 道の縁に接する長方形。局所座標 (u:道沿い, w:奥へ) */
export function addPad(r, s, side, wid, dep, o) {
  const c = at(r, s), nx = -c.tz * side, nz = c.tx * side; // side=1 右
  const e = r.hw - .3, p = Object.assign({ road: r, s, side, wid, dep, y: c.y, ox: c.x + nx * e, oz: c.z + nz * e, wx: nx, wz: nz, ux: nz, uz: -nx, hu: wid / 2, hw2: dep / 2 }, o);
  p.cx = p.ox + p.wx * dep / 2; p.cz = p.oz + p.wz * dep / 2; p.rad2 = (Math.hypot(p.hu, p.hw2) + 70) ** 2; p.idx = PADS.length; PADS.push(p); return p;
}
export const padPt = (p, u, w) => [p.ox + p.ux * u + p.wx * w, p.oz + p.uz * u + p.wz * w];
/** 向き(方位h)。前方=(sin h,-cos h) */
export const headOf = (dx, dz) => Math.atan2(dx, -dz);
export function buildWorld(baked) {
  const ends = layoutTowns();
  for (const t of TOWNS) for (let i = 0; i < t.nx; i++) for (let j = 0; j < t.nz; j++) {
    const a = NODES[`${t.id}_${i}_${j}`];
    for (const [di, dj] of [[1, 0], [0, 1]]) { const b = NODES[`${t.id}_${i + di}_${j + dj}`]; if (!b) continue; const pts = []; for (let k = 0; k <= 18; k++) pts.push([lerp(a.x, b.x, k / 18), lerp(a.z, b.z, k / 18)]); const per = di ? (j === 0 ? -1 : j === t.nz - 1 ? 1 : 0) : (i === 0 ? 1 : i === t.nx - 1 ? -1 : 0); mkRoad(`${t.id}_${i}${j}${di ? 'h' : 'v'}`, 'st', pts, a.id, b.id, { town: t.id, lim: 40, per, name: t.name + '市街' }); }
  }
  for (const T of TRUNKS) { const p = baked[T.id], ea = ends.find(e => e.r === T.id && e.e === 'a'), eb = ends.find(e => e.r === T.id && e.e === 'b'); const pts = []; for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]]); const r = mkRoad(T.id, T.type, pts, ea.node, eb.node, { trunk: T, lim: T.lim, name: T.name, no: T.no, toll: T.type === 'exp' }); }
  for (const r of ROADS) profile(r);
  indexRoads();
  // 交差点の形
  for (const id in NODES) {
    const n = NODES[id]; for (const a of n.arms) { const r = a.r, i = a.end ? r.n - 1 : 0, sg = a.end ? -1 : 1; a.dx = r.TX[i] * sg; a.dz = r.TZ[i] * sg; a.ang = Math.atan2(a.dz, a.dx); }
    n.arms.sort((p, q) => p.ang - q.ang); const mh = Math.max(...n.arms.map(a => a.r.hw));
    n.trim = n.arms.length === 1 ? 0 : n.arms.length === 2 ? Math.max(14, mh + 9) : Math.max(17, mh + 10); n.rad = n.trim + 1;
    for (const a of n.arms) { if (a.end) a.r.trimB = n.trim; else a.r.trimA = n.trim; a.node = n; }
    n.signal = n.arms.length >= 3 && (n.town === 'takatsu' || n.arms.length >= 4 || !!n.junc || n.arms.some(a => a.r.trunk));
    n.phase = hash2(n.x | 0, n.z | 0) * 40;
  }
  // 敷地
  const R = rng(77);
  for (const t of TOWNS) {
    const per = ROADS.filter(r => r.town === t.id && r.per); const list = DEPOTS[t.id].map(c => ({ kind: 'depot', co: c }));
    list.splice(1, 0, { kind: 'garage' }); list.splice(3, 0, { kind: 'fuel' }); if (['shiomi', 'takatsu', 'shirasu', 'kitanagi'].includes(t.id)) list.push({ kind: 'dealer' });
    const slots = per.slice(); // 端の街路の外側
    for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
    list.forEach((L, i) => {
      let r = slots[i], side, s; if (r) { side = r.per; s = r.len / 2; } else { // 足りなければ内側
        r = slots[i - slots.length]; if (!r) return; side = -r.per; s = r.len / 2; }
      const small = L.kind !== 'depot'; const inner = i >= slots.length;
      const wid = 100, dep = L.kind === 'depot' ? (inner ? 72 : 82) : L.kind === 'fuel' ? 40 : 56;
      const p = addPad(r, s, side, wid, dep, Object.assign({ town: t.id, id: `${t.id}_${L.kind}${L.co ? '_' + L.co : ''}`, name: L.co ? COMPANIES[L.co].name : L.kind === 'garage' ? t.name + '車庫' : L.kind === 'fuel' ? '灯火石油 ' + t.name : '車両販売 ' + t.name }, L)); r['pad' + (side > 0 ? 'R' : 'L')] = p;
    });
  }
  // 休憩所: 街道の途中、平らで真っ直ぐな所
  const NM = { e1a: '汐鳴PA', e1b: '葦原PA', e2: '雲路SA', r1a: '道の駅 はまかぜ', r1b: '道の駅 波切', r2: '道の駅 杉の里', r3: '七曲り茶屋', r4: '鷹見台', r5: '雪見茶屋', r6: '道の駅 麦の丘', r7: '道の駅 風車村', r8: '道の駅 流氷' };
  for (const T of TRUNKS) {
    if (!NM[T.id]) continue; const r = roadById[T.id]; let best = null;
    for (const side of [-1, 1]) for (let i = Math.floor(r.n * .25); i < r.n * .75; i += 2) {
      let c = 0, g = Math.abs(r.Y[i + 6] - r.Y[i - 6]) * 6, bad = 0; for (let k = -9; k <= 9; k++) { if (r.F[i + k]) bad = 1; c += Math.abs(r.K[i + k]) * 900; }
      if (bad) continue; for (const w of [15, 40]) for (const u of [-50, 0, 50]) { const x = r.X[i] - r.TZ[i] * side * (r.hw + w) + r.TX[i] * u, z = r.Z[i] + r.TX[i] * side * (r.hw + w) + r.TZ[i] * u; const b = baseH(x, z); g += Math.abs(b - r.Y[i]) * .8; if (b < 2) g += 60; const nr = nearRoads(x, z); for (const k of nr) if (ROADS[k] !== r && seenD[k] < 60) g += 100; else if (ROADS[k] === r && seenD[k] < w + r.hw - 8) g += 60; }
      const sc = c + g + Math.abs(i / r.n - .5) * 40; if (!best || sc < best.sc) best = { sc, i, side };
    }
    if (best) addPad(r, best.i * r.ds, best.side, 150, 52, { kind: 'rest', id: 'rest_' + T.id, name: NM[T.id] });
  }
  // 柵(ガードレール): 橋・山道の谷側・曲がりの外
  for (const r of ROADS) { r.RL = new Uint8Array(r.n); r.RR = new Uint8Array(r.n); if (r.type === 'st') continue;
    for (let i = 3; i < r.n - 3; i++) for (const sd of [-1, 1]) { const ox = r.X[i] - r.TZ[i] * sd * (r.hw + 26), oz = r.Z[i] + r.TX[i] * sd * (r.hw + 26); const drop = r.Y[i] - baseH(ox, oz); const on = r.F[i] || r.type === 'exp' || drop > (r.type === 'mt' ? 3 : 6) || (Math.abs(r.K[i]) > 1 / 130 && (sd > 0 ? r.K[i] < 0 : r.K[i] > 0) && drop > -1); if (on) (sd > 0 ? r.RR : r.RL)[i] = 1; }
    for (const A of [r.RL, r.RR]) for (let i = 1; i < r.n - 1; i++) if (!A[i] && A[i - 1] && A[i + 1]) A[i] = 1;
    for (const p of PADS) if (p.road === r) { const A = p.side > 0 ? r.RR : r.RL; for (let i = 0; i < r.n; i++) if (Math.abs(i * r.ds - p.s) < p.hu + 12) A[i] = 0; }
    const ta = Math.ceil(NODES[r.a].trim / r.ds) + 1, tb = Math.ceil(NODES[r.b].trim / r.ds) + 1; for (const A of [r.RL, r.RR]) { for (let i = 0; i < ta; i++) A[i] = 0; for (let i = r.n - tb; i < r.n; i++) A[i] = 0; } }
}
/* ---- 経路 ---- */
/** 車線の横位置(進行方向基準でなく道の向き基準)。左側通行 dir=1 は lat<0 */
export function laneLat(r, dir, lane = 0) { const t = r.rt; return -dir * (t.md / 2 + t.lw * (t.n - 1 - lane + .5)); } // lane0=左端
const spdOf = r => (r.lim || 40) * .9 / 3.6;
/** from: {r,s,dir?} → to {r,s}. 戻り: legs [{r,dir,s0,s1}] */
export function route(from, to, opt = {}) {
  const cost = r => r.len / spdOf(r) + 6 + (r.toll && opt.noToll ? 1e4 : 0);
  if (from.r === to.r) { const dir = to.s >= from.s ? 1 : -1; if (!from.dir || from.dir === dir) return { legs: [{ r: from.r, dir, s0: from.s, s1: to.s }], len: Math.abs(to.s - from.s) }; }
  const D = {}, P = {}, open = new Set(); const push = (n, c, p) => { if (!(n in D) || c < D[n]) { D[n] = c; P[n] = p; open.add(n); } };
  const fr = from.r, v = spdOf(fr); if (from.dir !== -1) push(fr.b, (fr.len - from.s) / v, { r: fr, dir: 1, from: null }); if (from.dir !== 1) push(fr.a, from.s / v, { r: fr, dir: -1, from: null });
  const done = new Set(); let bestEnd = null, bestC = 1e18;
  while (open.size) { let u = null; for (const k of open) if (u === null || D[k] < D[u]) u = k; open.delete(u); if (done.has(u)) continue; done.add(u); if (D[u] >= bestC) break;
    for (const a of NODES[u].arms) { const r = a.r, d = a.end ? -1 : 1, o = a.end ? r.a : r.b; if (P[u].r === r) continue;
      if (r === to.r) { const c = D[u] + (d > 0 ? to.s : r.len - to.s) / spdOf(r); if (c < bestC) { bestC = c; bestEnd = { r, dir: d, from: u }; } }
      push(o, D[u] + cost(r), { r, dir: d, from: u }); } }
  if (!bestEnd) return null; const legs = [{ r: bestEnd.r, dir: bestEnd.dir, s0: bestEnd.dir > 0 ? 0 : bestEnd.r.len, s1: to.s }]; let u = bestEnd.from, g = 0;
  while (u && g++ < 200) { const p = P[u]; legs.unshift({ r: p.r, dir: p.dir, s0: p.from ? (p.dir > 0 ? 0 : p.r.len) : from.s, s1: p.dir > 0 ? p.r.len : 0 }); u = p.from; }
  return { legs, len: legs.reduce((s, l) => s + Math.abs(l.s1 - l.s0), 0), time: bestC };
}
