// ブロック世界: 保存・生成・建物
import { B, BL } from './defs.js';
import { fbm, vnoise, hash2, mulberry, clamp } from './util.js';
export const W = 256, H = 64, SEA = 20, CS = 16, NC = W / CS;
export const WD = {
  b: new Uint8Array(W * W * H), m: new Uint8Array(W * W * H),
  top: new Uint8Array(W * W), // 列ごとの最上段の不透明ブロック+1 (空の光)
  ground: new Uint8Array(W * W), // 生成時の地面の高さ
  biome: new Uint8Array(W * W), // 0 森 1 焦土 2 雪 3 町
  dmg: new Map(), // 位置 → 受けた損傷
  diff: new Map(), // 位置 → 生成時から変わった値 (id | meta<<8)
  store: new Map(), // 位置 → 中身(漁った後の箱・収納箱)
  pois: [], dirty: new Set(), seed: 1, onChange: null,
};
export const idx = (x, y, z) => x + z * W + y * W * W;
export const inside = (x, y, z) => x >= 0 && z >= 0 && y >= 0 && x < W && z < W && y < H;
export function get(x, y, z) { if (x < 0 || z < 0 || x >= W || z >= W || y < 0) return B.bedrock; if (y >= H) return 0; return WD.b[x + z * W + y * W * W]; }
export function meta(x, y, z) { if (!inside(x, y, z)) return 0; return WD.m[idx(x, y, z)]; }
// 体がぶつかるか
export function solidAt(x, y, z) { const id = get(x, y, z); if (!id) return false; const b = BL[id]; if (b.shape === 'door') return !(WD.m[idx(x, y, z)] & 2); return b.solid; }
export function opaqueAt(x, y, z) { const id = get(x, y, z); return id ? BL[id].opaque : false; }
function markDirty(x, z) { const cx = x >> 4, cz = z >> 4; WD.dirty.add(cx + cz * NC); const lx = x & 15, lz = z & 15; if (lx === 0 && cx > 0) WD.dirty.add(cx - 1 + cz * NC); if (lx === 15 && cx < NC - 1) WD.dirty.add(cx + 1 + cz * NC); if (lz === 0 && cz > 0) WD.dirty.add(cx + (cz - 1) * NC); if (lz === 15 && cz < NC - 1) WD.dirty.add(cx + (cz + 1) * NC); if (lx === 0 && lz === 0 && cx > 0 && cz > 0) WD.dirty.add(cx - 1 + (cz - 1) * NC); if (lx === 15 && lz === 15 && cx < NC - 1 && cz < NC - 1) WD.dirty.add(cx + 1 + (cz + 1) * NC); if (lx === 0 && lz === 15 && cx > 0 && cz < NC - 1) WD.dirty.add(cx - 1 + (cz + 1) * NC); if (lx === 15 && lz === 0 && cx < NC - 1 && cz > 0) WD.dirty.add(cx + 1 + (cz - 1) * NC); }
function recalcTop(x, z) { let y = H - 1; while (y > 0) { const id = WD.b[idx(x, y, z)]; if (id && BL[id].opaque) break; y--; } WD.top[x + z * W] = y + 1; }
export function set(x, y, z, id, m = 0, gen = false) {
  if (!inside(x, y, z)) return; const i = idx(x, y, z); const old = WD.b[i];
  WD.b[i] = id; WD.m[i] = m; WD.dmg.delete(i);
  if (gen) return;
  WD.diff.set(i, id | (m << 8));
  const ti = x + z * W; if (BL[id].opaque && y >= WD.top[ti]) WD.top[ti] = y + 1; else if (BL[old] && BL[old].opaque && y + 1 >= WD.top[ti]) recalcTop(x, z);
  // 空の光は周りの面にも効く
  markDirty(x, z); if (!BL[old].opaque !== !BL[id].opaque) { for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (dx || dz) { const nx = x + dx, nz = z + dz; if (nx >= 0 && nz >= 0 && nx < W && nz < W) markDirty(nx, nz); } }
  if (WD.onChange) WD.onChange(x, y, z, old, id);
}
export function setMeta(x, y, z, m) { if (!inside(x, y, z)) return; const i = idx(x, y, z); WD.m[i] = m; WD.diff.set(i, WD.b[i] | (m << 8)); markDirty(x, z); if (WD.onChange) WD.onChange(x, y, z, WD.b[i], WD.b[i]); }
export function blockHp(id, x, y, z) { const b = BL[id]; return b.hp * (b.built && WD.hpMul ? WD.hpMul : 1); }
export function surface(x, z) { x = clamp(x | 0, 0, W - 1); z = clamp(z | 0, 0, W - 1); for (let y = H - 2; y > 0; y--) if (solidAt(x, y, z)) return y + 1; return 1; }

// ---- 生成 ----
let RR = Math.random;
const r = () => RR();
const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
const S = (x, y, z, id, m = 0) => set(x, y, z, id, m, true);
const G = (x, y, z) => get(x, y, z);
function fillBox(x0, y0, z0, x1, y1, z1, id, m = 0) { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) S(x, y, z, id, m); }
// 町は中央より少し南東
export const TOWN = { x0: 96, z0: 100, n: 5, lot: 16, road: 4 };
const TOWNY = 24;
function townExtent() { const s = TOWN.n * (TOWN.lot + TOWN.road) + TOWN.road; return { x0: TOWN.x0, z0: TOWN.z0, x1: TOWN.x0 + s, z1: TOWN.z0 + s }; }
function baseHeight(x, z, s) {
  let h = 26 + (fbm(x / 70, z / 70, 4, s) - .5) * 18 + (fbm(x / 22, z / 22, 2, s + 5) - .5) * 5;
  // 北西の山
  const md = Math.hypot(x - 40, z - 40); h += Math.max(0, 1 - md / 60) * 16 * fbm(x / 30, z / 30, 3, s + 9);
  // 南西の湖
  const ld = Math.hypot(x - 52, z - 196); h -= Math.max(0, 1 - ld / 30) * 14;
  // 町は平らに
  const e = townExtent(); const dx = Math.max(e.x0 - 6 - x, 0, x - e.x1 - 6), dz = Math.max(e.z0 - 6 - z, 0, z - e.z1 - 6); const d = Math.hypot(dx, dz); const t = clamp(d / 26, 0, 1);
  h = TOWNY * (1 - t) + h * t;
  // 端は少し持ち上げる(世界の縁)
  const edge = Math.min(x, z, W - 1 - x, W - 1 - z); if (edge < 6) h += (6 - edge) * 1.5;
  return clamp(Math.round(h), 6, H - 12);
}
function biomeAt(x, z, s) {
  const e = townExtent(); if (x >= e.x0 - 4 && x <= e.x1 + 4 && z >= e.z0 - 4 && z <= e.z1 + 4) return 3;
  const n = fbm(x / 90, z / 90, 2, s + 33);
  if (z < 70 + n * 30 && x < 170) return 2; // 北の雪
  if (x > 175 + (n - .5) * 40) return 1; // 東の焦土
  return 0;
}
export function generate(seed) {
  WD.seed = seed; RR = mulberry(seed * 7 + 3);
  WD.b.fill(0); WD.m.fill(0); WD.dmg.clear(); WD.diff.clear(); WD.store.clear(); WD.pois = [];
  const s = seed % 1000;
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const h = baseHeight(x, z, s), bi = biomeAt(x, z, s); WD.ground[x + z * W] = h; WD.biome[x + z * W] = bi;
    const topB = bi === 2 ? B.snowgrass : bi === 1 ? B.ash : B.grass;
    S(x, 0, z, B.bedrock);
    const dd = 3 + (hash2(x, z, 4) * 2 | 0);
    for (let y = 1; y < h; y++) {
      let id = y >= h - 1 ? topB : y >= h - dd ? B.dirt : B.stone;
      if (h <= SEA + 1 && y >= h - 2) id = B.sand;
      if (id === B.stone) { const o = hash2(x * 3 + y * 17, z * 5 - y * 11, s + 2); const v = vnoise(x / 5 + y * .7, z / 5 - y * .3, s + 7); if (v > .86) id = o < .4 ? B.coal : o < .75 ? B.ironore : B.nitre; else if (v > .82 && bi === 1) id = B.ironore; }
      S(x, y, z, id);
    }
    if (h <= SEA) for (let y = h; y <= SEA; y++) S(x, y, z, B.water);
  }
  buildTown();
  buildRoadsOut(s);
  buildWilds(s);
  decorate(s);
  // 上端の光
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) recalcTop(x, z);
}
// 道
function road(x, z, y) { if (x < 0 || z < 0 || x >= W || z >= W) return; S(x, y - 1, z, B.asphalt); for (let k = 0; k < 6; k++) S(x, y + k, z, 0); for (let k = 2; k < 5; k++) if (!BL[G(x, y - k, z)].solid || G(x, y - k, z) === B.water) S(x, y - k, z, B.dirt); }
function buildTown() {
  const T = TOWN, step = T.lot + T.road, e = townExtent();
  // 地面をならす
  for (let z = e.z0 - 2; z <= e.z1 + 2; z++) for (let x = e.x0 - 2; x <= e.x1 + 2; x++) { for (let y = 1; y < TOWNY - 1; y++) if (!G(x, y, z) || G(x, y, z) === B.water) S(x, y, z, y < TOWNY - 3 ? B.stone : B.dirt); S(x, TOWNY - 1, z, B.grass); for (let y = TOWNY; y < H; y++) S(x, y, z, 0); }
  for (let i = 0; i <= T.n; i++) for (let a = 0; a < T.road; a++) for (let t = e.x0; t <= e.x1; t++) { road(t, e.z0 + i * step + a, TOWNY); road(e.x0 + i * step + a, t, TOWNY); }
  // 白線
  for (let i = 0; i <= T.n; i++) for (let t = e.x0; t <= e.x1; t += 3) { if ((t - e.x0) % step >= T.road) { S(t, TOWNY - 1, e.z0 + i * step + 2, B.concrete); S(e.x0 + i * step + 2, TOWNY - 1, t, B.concrete); } }
  const kinds = [];
  for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) kinds.push([i, j]);
  const plan = {};
  // 固定の施設
  plan['2,2'] = 'shop'; plan['1,3'] = 'gunshop'; plan['3,1'] = 'clinic'; plan['0,0'] = 'gas'; plan['4,4'] = 'warehouse'; plan['3,3'] = 'park'; plan['4,1'] = 'warehouse'; plan['0,4'] = 'lotcars';
  for (const [i, j] of kinds) {
    const x0 = e.x0 + T.road + i * step, z0 = e.z0 + T.road + j * step;
    const k = plan[i + ',' + j] || (r() < .85 ? 'house' : 'lotcars');
    if (k === 'house') { const w = ri(8, 12), d = ri(8, 12); house(x0 + ri(1, T.lot - w - 1), z0 + ri(1, T.lot - d - 1), w, d, TOWNY, r() < .45 ? 2 : 1, j % 2 ? 'z0' : 'z1'); }
    else if (k === 'shop') shop(x0 + 1, z0 + 1, 14, 12, TOWNY, 'store');
    else if (k === 'gunshop') shop(x0 + 2, z0 + 2, 12, 10, TOWNY, 'gun');
    else if (k === 'clinic') shop(x0 + 1, z0 + 2, 14, 11, TOWNY, 'clinic');
    else if (k === 'gas') gas(x0 + 1, z0 + 1, TOWNY);
    else if (k === 'warehouse') warehouse(x0 + 1, z0 + 1, 14, 14, TOWNY);
    else if (k === 'park') { for (let n = 0; n < 5; n++) tree(x0 + ri(2, 13), TOWNY, z0 + ri(2, 13), 0); WD.pois.push({ x: x0 + 8, z: z0 + 8, n: '公園', k: 'park', sl: [] }); }
    else if (k === 'lotcars') { for (let n = 0; n < 4; n++) car(x0 + ri(2, 11), TOWNY, z0 + ri(2, 12), r() < .5); WD.pois.push({ x: x0 + 8, z: z0 + 8, n: '駐車場', k: 'lot', sl: [[x0 + 8, TOWNY, z0 + 8]] }); }
  }
  // 道の上の廃車
  for (let n = 0; n < 14; n++) { const i = ri(0, T.n), a = ri(0, 1); const t = e.x0 + ri(4, e.x1 - e.x0 - 4); if (r() < .5) car(t, TOWNY, e.z0 + i * step + a * 2, true); else car(e.x0 + i * step + a * 2, TOWNY, t, false); }
}
// 外への道: 町から 北(雪)、西(湖と農家)、東(焦土の前哨基地)
function buildRoadsOut(s) {
  const e = townExtent();
  const paths = [[[e.x0 + 2 + 2 * 20, e.z0], [e.x0 + 42, 30], [70, 12]], [[e.x0, e.z0 + 62], [40, e.z0 + 62], [8, e.z0 + 80]], [[e.x1, e.z0 + 42], [220, e.z0 + 30], [245, 60]], [[e.x0 + 82, e.z1], [e.x0 + 82, 246]]];
  for (const p of paths) for (let k = 0; k < p.length - 1; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1]; const n = Math.max(Math.abs(bx - ax), Math.abs(bz - az)); let py = null; for (let t = 0; t <= n; t++) { const x = Math.round(ax + (bx - ax) * t / n), z = Math.round(az + (bz - az) * t / n); let gy = WD.ground[clamp(x, 0, W - 1) + clamp(z, 0, W - 1) * W]; if (x >= e.x0 && x <= e.x1 && z >= e.z0 && z <= e.z1) continue; gy = Math.max(gy, SEA + 1); if (py !== null) gy = clamp(gy, py - 1, py + 1); py = gy; for (let a = -2; a <= 1; a++) { if (Math.abs(bx - ax) > Math.abs(bz - az)) road(x, z + a, gy); else road(x + a, z, gy); } if (r() < .02) car(x, gy, z, Math.abs(bx - ax) > Math.abs(bz - az)); } }
}
function flatten(x0, z0, x1, z1, y, top) { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { for (let yy = 1; yy < y - 1; yy++) if (!BL[G(x, yy, z)].solid) S(x, yy, z, B.dirt); S(x, y - 1, z, top || G(x, y - 1, z) || B.grass); if (!BL[G(x, y - 1, z)].solid) S(x, y - 1, z, B.grass); for (let yy = y; yy < H; yy++) S(x, yy, z, 0); } }
function avgH(x0, z0, x1, z1) { let s = 0, n = 0; for (let z = z0; z <= z1; z += 2) for (let x = x0; x <= x1; x += 2) { s += WD.ground[x + z * W]; n++; } return Math.round(s / n); }
function buildWilds(s) {
  // 農家 (西)
  { const x = 30, z = 150, y = Math.max(SEA + 2, avgH(x, z, x + 30, z + 24)); flatten(x - 2, z - 2, x + 32, z + 26, y); house(x, z, 11, 10, y, 2, 'z1', 'farm'); barn(x + 16, z + 2, 13, 18, y); }
  // 山小屋 ×4
  for (const [x, z] of [[60, 60], [24, 100], [150, 40], [120, 228]]) { const y = avgH(x, z, x + 8, z + 7); flatten(x - 1, z - 1, x + 9, z + 8, y); house(x, z, 8, 7, y, 1, 'z1', 'cabin'); }
  // 焦土の前哨基地 (東)
  { const x = 205, z = 150, y = avgH(x, z, x + 26, z + 26); flatten(x - 2, z - 2, x + 28, z + 28, y, B.ash); outpost(x, z, y); }
  // 雪の電波塔小屋
  { const x = 96, z = 24, y = avgH(x, z, x + 12, z + 10); flatten(x - 1, z - 1, x + 13, z + 11, y, B.snowgrass); shop(x, z, 12, 10, y, 'radio'); for (let k = 0; k < 18; k++) { S(x + 15, y + k, z + 4, B.metal); if (k % 3 === 0) { S(x + 15, y + k, z + 4 + 1, B.ladder, 2); } } }
  // 湖畔の釣り小屋
  { const x = 70, z = 176, y = Math.max(SEA + 2, avgH(x, z, x + 7, z + 6)); flatten(x - 1, z - 1, x + 8, z + 7, y); house(x, z, 7, 6, y, 1, 'z0', 'cabin'); }
}
// 木と草など
function decorate(s) {
  const e = townExtent();
  for (let z = 3; z < W - 3; z++) for (let x = 3; x < W - 3; x++) {
    const bi = WD.biome[x + z * W]; if (bi === 3) continue;
    const y = surface(x, z); const below = G(x, y - 1, z);
    if (below !== B.grass && below !== B.snowgrass && below !== B.ash) continue;
    if (G(x, y, z)) continue;
    const f = fbm(x / 40, z / 40, 2, s + 50); const h = hash2(x, z, s + 51);
    const dens = bi === 0 ? .02 + f * .07 : bi === 2 ? .015 + f * .04 : .012;
    if (h < dens) { tree(x, y, z, bi === 1 ? 2 : (bi === 2 || hash2(x, z, 9) < .45) ? 1 : 0); continue; }
    const h2 = hash2(x, z, s + 52);
    if (h2 > .985) { S(x, y, z, B.pebble); continue; } if (h2 > .975 && bi !== 2) { S(x, y, z, B.stick); continue; }
    if (bi === 0) { if (h2 < .22) S(x, y, z, B.tallgrass); else if (h2 < .232) S(x, y, z, B.berry); else if (h2 < .238) S(x, y, z, B.mushroom); else if (h2 < .243) S(x, y, z, B.boulder); }
    else if (bi === 2) { if (h2 < .05) S(x, y, z, B.tallgrass); else if (h2 < .06) S(x, y, z, B.boulder); }
    else if (bi === 1) { if (h2 < .04) S(x, y, z, B.tallgrass); else if (h2 < .05) S(x, y, z, B.boulder); else if (h2 < .053) S(x, y, z, B.trash); else if (h2 < .058) S(x, y, z, B.mushroom); }
  }
}
export function tree(x, y, z, kind) {
  if (x < 2 || z < 2 || x > W - 3 || z > W - 3) return;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const b = G(x + dx, y, z + dz); if (b && b !== B.tallgrass) return; }
  if (kind === 2) { const h = 3 + (r() * 4 | 0); for (let k = 0; k < h; k++) S(x, y + k, z, B.deadlog); if (r() < .5) { S(x + 1, y + h - 2, z, B.deadlog); } return; }
  if (kind === 1) { const h = 6 + (r() * 5 | 0); for (let k = 0; k < h; k++) S(x, y + k, z, B.log); for (let k = 2; k < h + 1; k++) { const rad = Math.max(0, Math.round((h + 1 - k) * .45)); for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) if (Math.abs(dx) + Math.abs(dz) <= rad + .5 && !G(x + dx, y + k, z + dz)) S(x + dx, y + k, z + dz, B.pine); } S(x, y + h, z, B.pine); return; }
  const h = 4 + (r() * 3 | 0); for (let k = 0; k < h; k++) S(x, y + k, z, B.log);
  for (let dy = -2; dy <= 1; dy++) { const rad = dy === 1 ? 1 : 2; for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) { if (Math.abs(dx) === rad && Math.abs(dz) === rad && r() < .6) continue; if (!G(x + dx, y + h + dy, z + dz)) S(x + dx, y + h + dy, z + dz, B.leaves); } }
}
export function car(x, y, z, alongX) { const L = 4, Wd = 2; for (let a = 0; a < L; a++) for (let b = 0; b < Wd; b++) { const X = alongX ? x + a : x + b, Z = alongX ? z + b : z + a; if (X < 1 || Z < 1 || X >= W - 1 || Z >= W - 1) continue; if (G(X, y, Z) && G(X, y, Z) !== B.tallgrass) continue; S(X, y, Z, B.car); if (a >= 1 && a <= 2 && !G(X, y + 1, Z)) S(X, y + 1, Z, B.car); } }
// ---- 家 ----
function loot(x, y, z, id) { if (!G(x, y, z)) S(x, y, z, id); }
function house(x0, z0, w, d, y0, floors, front, style) {
  const wall = style === 'cabin' ? B.log : style === 'farm' ? B.planks : [B.plaster, B.brick, B.planks, B.plaster][ri(0, 3)];
  const floorB = style === 'cabin' ? B.planks : r() < .5 ? B.planks : B.tile;
  const x1 = x0 + w - 1, z1 = z0 + d - 1, top = y0 + floors * 4;
  const poi = { x: x0 + w / 2, z: z0 + d / 2, y: y0, n: style === 'cabin' ? '山小屋' : style === 'farm' ? '農家' : '民家', k: 'house', sl: [], box: [x0, z0, x1, z1] };
  fillBox(x0 - 1, y0, z0 - 1, x1 + 1, top + 6, z1 + 1, 0);
  fillBox(x0, y0 - 2, z0, x1, y0 - 2, z1, B.concrete);
  for (let f = 0; f < floors; f++) {
    const fy = y0 + f * 4;
    fillBox(x0, fy - 1, z0, x1, fy - 1, z1, f === 0 ? floorB : B.planks);
    for (let y = fy; y < fy + 3; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (x === x0 || x === x1 || z === z0 || z === z1) S(x, y, z, wall);
    // 窓
    for (let x = x0 + 2; x < x1 - 1; x += 3) { S(x, fy + 1, z0, B.glass); S(x, fy + 1, z1, B.glass); }
    for (let z = z0 + 2; z < z1 - 1; z += 3) { S(x0, fy + 1, z, B.glass); S(x1, fy + 1, z, B.glass); }
    // 仕切り
    const px = x0 + Math.floor(w / 2) + ri(-1, 1);
    for (let y = fy; y < fy + 3; y++) for (let z = z0 + 1; z < z1; z++) S(px, y, z, wall === B.log ? B.planks : wall);
    const gz = z0 + ri(2, d - 3); S(px, fy, gz, 0); S(px, fy + 1, gz, 0);
    if (r() < .6) { S(px, fy, gz, B.door, 1); S(px, fy + 1, gz, B.door, 1 | 4); }
    // 漁れる物
    const spots = [];
    for (let x = x0 + 1; x < x1; x++) { spots.push([x, fy, z0 + 1]); spots.push([x, fy, z1 - 1]); }
    for (let z = z0 + 2; z < z1 - 1; z++) { spots.push([x0 + 1, fy, z]); spots.push([x1 - 1, fy, z]); }
    const nL = Math.round(w * d / 14);
    const pool = style === 'farm' ? [B.cabinet, B.crate, B.fridge, B.trash] : [B.cabinet, B.cabinet, B.fridge, B.bookcase, B.medcab, B.trash, B.trash, B.crate];
    for (let n = 0; n < nL; n++) { const [x, y, z] = spots[ri(0, spots.length - 1)]; if (x === px) continue; loot(x, y, z, pool[ri(0, pool.length - 1)]); }
    // 寝ている屍
    for (let n = 0; n < 1 + floors + (r() < .5 ? 1 : 0); n++) poi.sl.push([x0 + ri(1, w - 2) + .5, fy, z0 + ri(1, d - 2) + .5]);
  }
  // 階段 (2階建て): 奥の壁ぞいに上る
  if (floors > 1) for (let f = 0; f < floors - 1; f++) { const fy = y0 + f * 4; const sx = x1 - 1; for (let k = 0; k < 4; k++) { const z = z0 + 1 + k; for (let y = fy; y < fy + k; y++) S(sx, y, z, B.planks); S(sx, fy + k, z, 0); S(sx, fy + k + 1, z, 0); S(sx, fy + k + 2, z, 0); S(sx - 1, fy + k, z, G(sx - 1, fy + k, z) === wall ? 0 : G(sx - 1, fy + k, z)); } for (let k = 0; k < 4; k++) { for (let y = fy + 3; y <= fy + 3; y++) S(sx, y, z0 + 1 + k, k < 3 ? 0 : B.planks); } }
  // 玄関
  const dz = front === 'z0' ? z0 : z1, dx = x0 + ri(2, Math.floor(w / 2) - 1);
  S(dx, y0, dz, B.door, 0); S(dx, y0 + 1, dz, B.door, 4);
  if (style === 'farm' || style === 'cabin') { S(x1, y0, z0 + 2, 0); S(x1, y0 + 1, z0 + 2, 0); }
  // 屋根
  const roofB = style === 'cabin' ? B.planks : B.roof;
  for (let k = 0; ; k++) { const ax = x0 - 1 + k, bx = x1 + 1 - k; if (ax > bx) break; for (let z = z0 - 1; z <= z1 + 1; z++) { S(ax, top - 1 + k, z, roofB); S(bx, top - 1 + k, z, roofB); } if (k > 0) for (let z = z0; z <= z1; z++) { if (z === z0 || z === z1) for (let x = ax; x <= bx; x++) S(x, top - 1 + k, z, wall === B.log ? B.planks : wall); } if (k > 6) break; }
  fillBox(x0, top - 1, z0, x1, top - 1, z1, B.planks);
  WD.pois.push(poi);
}
function shop(x0, z0, w, d, y0, kind) {
  const x1 = x0 + w - 1, z1 = z0 + d - 1, wall = kind === 'clinic' ? B.plaster : kind === 'radio' ? B.metal : B.brick;
  fillBox(x0, y0, z0, x1, y0 + 6, z1, 0);
  fillBox(x0, y0 - 1, z0, x1, y0 - 1, z1, B.tile);
  for (let y = y0; y < y0 + 4; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (x === x0 || x === x1 || z === z0 || z === z1) S(x, y, z, wall);
  fillBox(x0, y0 + 4, z0, x1, y0 + 4, z1, B.concrete);
  for (let x = x0 + 1; x < x1; x++) { S(x, y0 + 5, z0, B.concrete); S(x, y0 + 5, z1, B.concrete); }
  // 前面の窓と入口
  for (let x = x0 + 1; x < x1; x++) { S(x, y0 + 1, z1, B.glass); S(x, y0 + 2, z1, B.glass); }
  const mx = x0 + (w >> 1); S(mx, y0, z1, B.door, 0); S(mx, y0 + 1, z1, B.door, 4); S(mx + 1, y0, z1, B.door, 0); S(mx + 1, y0 + 1, z1, B.door, 4);
  S(x0 + 1, y0, z0, B.door, 0); S(x0 + 1, y0 + 1, z0, B.door, 4);
  const poi = { x: x0 + w / 2, z: z0 + d / 2, y: y0, n: kind === 'gun' ? '銃砲店' : kind === 'clinic' ? '診療所' : kind === 'radio' ? '無線小屋' : '雑貨店', k: 'shop', sl: [], box: [x0, z0, x1, z1] };
  const shelf = kind === 'gun' ? [B.crate, B.cabinet] : kind === 'clinic' ? [B.medcab, B.medcab, B.cabinet] : [B.cabinet, B.fridge, B.crate, B.cabinet];
  for (let row = z0 + 2; row < z1 - 2; row += 3) for (let x = x0 + 2; x < x1 - 2; x++) { if (x === mx || x === mx + 1) continue; if (r() < .8) S(x, y0, row, shelf[ri(0, shelf.length - 1)]); }
  for (let n = 0; n < 3; n++) loot(x0 + ri(1, w - 2), y0, z0 + ri(1, d - 2), B.trash);
  if (kind === 'gun' || kind === 'radio') { S(x1 - 1, y0, z0 + 1, B.safe); S(x1 - 2, y0, z0 + 1, B.safe); }
  if (kind === 'clinic') { S(x1 - 1, y0, z0 + 1, B.medcab); S(x0 + 1, y0, z0 + 2, B.medcab); }
  for (let n = 0; n < (kind === 'radio' ? 2 : 4); n++) poi.sl.push([x0 + ri(1, w - 2) + .5, y0, z0 + ri(1, d - 2) + .5]);
  if (kind === 'clinic') poi.sl.push([x0 + 2.5, y0, z0 + 2.5]);
  WD.pois.push(poi);
}
function gas(x0, z0, y0) {
  fillBox(x0, y0 - 1, z0, x0 + 13, y0 - 1, z0 + 13, B.concrete);
  for (const [x, z] of [[x0 + 2, z0 + 2], [x0 + 9, z0 + 2], [x0 + 2, z0 + 7], [x0 + 9, z0 + 7]]) for (let y = y0; y < y0 + 4; y++) S(x, y, z, B.concrete);
  fillBox(x0 + 1, y0 + 4, z0 + 1, x0 + 10, y0 + 4, z0 + 8, B.metal);
  S(x0 + 5, y0, z0 + 4, B.pump); S(x0 + 6, y0, z0 + 4, B.pump); S(x0 + 5, y0, z0 + 5, B.pump); S(x0 + 6, y0, z0 + 5, B.pump);
  // 小さな売店
  const sx = x0 + 1, sz = z0 + 10; for (let y = y0; y < y0 + 3; y++) for (let x = sx; x <= sx + 8; x++) for (let z = sz; z <= sz + 4; z++) if (x === sx || x === sx + 8 || z === sz || z === sz + 4) S(x, y, z, B.plaster);
  fillBox(sx, y0 + 3, sz, sx + 8, y0 + 3, sz + 4, B.concrete); S(sx + 4, y0, sz, B.door); S(sx + 4, y0 + 1, sz, B.door, 4); S(sx + 2, y0 + 1, sz, B.glass); S(sx + 6, y0 + 1, sz, B.glass);
  S(sx + 1, y0, sz + 3, B.fridge); S(sx + 2, y0, sz + 3, B.cabinet); S(sx + 6, y0, sz + 3, B.cabinet); S(sx + 7, y0, sz + 3, B.crate); S(sx + 7, y0, sz + 1, B.trash);
  car(x0 + 3, y0, z0 + 5, true);
  WD.pois.push({ x: x0 + 7, z: z0 + 7, y: y0, n: '給油所', k: 'gas', sl: [[x0 + 4.5, y0, z0 + 12.5], [x0 + 8.5, y0, z0 + 3.5], [x0 + 10.5, y0, z0 + 6.5]], box: [x0, z0, x0 + 13, z0 + 13] });
}
function warehouse(x0, z0, w, d, y0) {
  const x1 = x0 + w - 1, z1 = z0 + d - 1;
  fillBox(x0, y0 - 1, z0, x1, y0 - 1, z1, B.concrete);
  for (let y = y0; y < y0 + 6; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (x === x0 || x === x1 || z === z0 || z === z1) S(x, y, z, B.metal);
  fillBox(x0, y0 + 6, z0, x1, y0 + 6, z1, B.metal);
  // 大きな搬入口
  const mx = x0 + (w >> 1) - 1; for (let x = mx; x < mx + 3; x++) for (let y = y0; y < y0 + 3; y++) S(x, y, z1, 0);
  for (let n = 0; n < 9; n++) { const x = x0 + ri(2, w - 3), z = z0 + ri(2, d - 4), h = ri(1, 3); for (let y = 0; y < h; y++) S(x, y0 + y, z, B.crate); }
  // 中二階と梯子
  for (let x = x0 + 1; x < x1; x++) for (let z = z0 + 1; z < z0 + 4; z++) S(x, y0 + 3, z, B.metal);
  for (let y = y0; y < y0 + 4; y++) S(x0 + 1, y, z0 + 4, B.ladder, 3);
  S(x0 + 1, y0 + 3, z0 + 4, 0); S(x0 + 1, y0 + 3, z0 + 3, 0);
  S(x0 + 3, y0 + 4, z0 + 1, B.crate); S(x0 + 4, y0 + 4, z0 + 1, B.safe); S(x1 - 2, y0 + 4, z0 + 1, B.crate);
  car(x0 + 3, y0, z1 - 4, true);
  WD.pois.push({ x: x0 + w / 2, z: z0 + d / 2, y: y0, n: '倉庫', k: 'warehouse', sl: [[x0 + 4.5, y0, z0 + 7.5], [x0 + 9.5, y0, z0 + 9.5], [x0 + 6.5, y0 + 4, z0 + 2.5], [x0 + 11.5, y0, z0 + 6.5], [x0 + 3.5, y0, z0 + 11.5]], box: [x0, z0, x1, z1] });
}
function barn(x0, z0, w, d, y0) {
  const x1 = x0 + w - 1, z1 = z0 + d - 1;
  fillBox(x0, y0 - 1, z0, x1, y0 - 1, z1, B.planks);
  for (let y = y0; y < y0 + 5; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (x === x0 || x === x1 || z === z0 || z === z1) S(x, y, z, B.planks);
  for (let k = 0; k < 8; k++) { const ax = x0 - 1 + k, bx = x1 + 1 - k; if (ax > bx) break; for (let z = z0 - 1; z <= z1 + 1; z++) { S(ax, y0 + 5 + k, z, B.roof); S(bx, y0 + 5 + k, z, B.roof); } for (const z of [z0, z1]) for (let x = ax + 1; x < bx; x++) S(x, y0 + 5 + k, z, B.planks); }
  const mx = x0 + (w >> 1) - 1; for (let x = mx; x < mx + 3; x++) for (let y = y0; y < y0 + 3; y++) S(x, y, z1, 0);
  for (let n = 0; n < 12; n++) { const x = x0 + ri(1, w - 2), z = z0 + ri(1, d - 4); const h = ri(1, 2); for (let y = 0; y < h; y++) S(x, y0 + y, z, B.hay); }
  S(x0 + 1, y0, z0 + 1, B.crate); S(x0 + 2, y0, z0 + 1, B.crate); S(x1 - 1, y0, z0 + 1, B.crate);
  WD.pois.push({ x: x0 + w / 2, z: z0 + d / 2, y: y0, n: '納屋', k: 'barn', sl: [[x0 + 3.5, y0, z0 + 8.5], [x0 + 8.5, y0, z0 + 12.5], [x0 + 6.5, y0, z0 + 4.5]], box: [x0, z0, x1, z1] });
}
function outpost(x0, z0, y0) {
  const x1 = x0 + 26, z1 = z0 + 26;
  for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) for (let y = 0; y < 2; y++) S(x, y0 + y, z, B.sandbag);
  for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) for (let y = 0; y < 2; y++) S(x, y0 + y, z, B.sandbag);
  for (let k = 12; k < 15; k++) for (let y = 0; y < 2; y++) S(x0 + k, y0 + y, z1, 0);
  // 兵舎
  for (const [bx, bz] of [[x0 + 3, z0 + 3], [x0 + 15, z0 + 3]]) { for (let y = y0; y < y0 + 4; y++) for (let x = bx; x <= bx + 8; x++) for (let z = bz; z <= bz + 7; z++) if (x === bx || x === bx + 8 || z === bz || z === bz + 7) S(x, y, z, B.metal); fillBox(bx, y0 + 4, bz, bx + 8, y0 + 4, bz + 7, B.metal); S(bx + 4, y0, bz + 7, B.door); S(bx + 4, y0 + 1, bz + 7, B.door, 4); S(bx + 1, y0, bz + 1, B.safe); S(bx + 2, y0, bz + 1, B.crate); S(bx + 7, y0, bz + 1, B.crate); S(bx + 7, y0, bz + 2, B.medcab); S(bx + 1, y0, bz + 5, B.crate); }
  // 見張り台
  for (let y = 0; y < 7; y++) { S(x0 + 22, y0 + y, z0 + 22, B.metal); S(x0 + 21, y0 + y, z0 + 22, B.ladder, 1); }
  fillBox(x0 + 20, y0 + 7, z0 + 20, x0 + 24, y0 + 7, z0 + 24, B.planks); S(x0 + 21, y0 + 7, z0 + 22, 0); S(x0 + 21, y0 + 7, z0 + 22, B.ladder, 1);
  S(x0 + 23, y0 + 8, z0 + 23, B.crate);
  for (let n = 0; n < 3; n++) car(x0 + 4 + n * 6, y0, z0 + 16, true);
  for (let n = 0; n < 6; n++) S(x0 + ri(2, 24), y0, z0 + ri(13, 24), B.barbed);
  WD.pois.push({ x: x0 + 13, z: z0 + 13, y: y0, n: '前哨基地', k: 'outpost', sl: [[x0 + 7.5, y0, z0 + 6.5], [x0 + 19.5, y0, z0 + 6.5], [x0 + 12.5, y0, z0 + 14.5], [x0 + 8.5, y0, z0 + 20.5], [x0 + 18.5, y0, z0 + 19.5], [x0 + 22.5, y0 + 8, z0 + 21.5]], box: [x0, z0, x1, z1], soldier: 1 });
}
export function applyDiff(entries) { for (const [i, v] of entries) { WD.b[i] = v & 255; WD.m[i] = v >> 8; WD.diff.set(i, v); } for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) recalcTop(x, z); }
export function townCenter() { const e = townExtent(); return { x: (e.x0 + e.x1) / 2, z: (e.z0 + e.z1) / 2, e }; }
