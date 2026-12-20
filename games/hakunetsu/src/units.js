// 屍(型付き配列)・地上班・民間人・車列・巣・ヘリ・火災
import * as THREE from 'three';
import { ZT, ZKEYS } from './defs.js';
import { W, N, S, CELL, cellOf, cx, cz, blocked, losBlocked, scene, scorch } from './world.js';
import { GB } from './geo.js';
import { staticMat } from './heatmat.js';
import { pBegin, pAdd, pEnd } from './people.js';
import { G } from './state.js';
import { rnd, clamp, R, dist2 } from './util.js';
import * as FX from './fx.js';
import { sfx } from './audio.js';

export const MAXZ = 2400;
export const Z = {
  n: 0, x: new Float32Array(MAXZ), z: new Float32Array(MAXZ), vx: new Float32Array(MAXZ), vz: new Float32Array(MAXZ), hp: new Float32Array(MAXZ),
  ty: new Uint8Array(MAXZ), ph: new Float32Array(MAXZ), on: new Uint8Array(MAXZ), cd: new Float32Array(MAXZ), sc: new Float32Array(MAXZ),
  fire: new Float32Array(MAXZ), age: new Float32Array(MAXZ), ry: new Float32Array(MAXZ), hpm: new Float32Array(MAXZ), boost: new Float32Array(MAXZ), stun: new Float32Array(MAXZ),
  alive: 0, free: [],
};
const TY = ZKEYS.map(k => ZT[k]);
export const TYI = Object.fromEntries(ZKEYS.map((k, i) => [k, i]));
// 死体
const MAXC = 1600;
const C = { x: new Float32Array(MAXC), y: new Float32Array(MAXC), z: new Float32Array(MAXC), vx: new Float32Array(MAXC), vy: new Float32Array(MAXC), vz: new Float32Array(MAXC), ry: new Float32Array(MAXC), pit: new Float32Array(MAXC), rol: new Float32Array(MAXC), spin: new Float32Array(MAXC), h0: new Float32Array(MAXC), t: new Float32Array(MAXC), sc: new Float32Array(MAXC), sx: new Float32Array(MAXC), on: new Uint8Array(MAXC), i: 0 };
export const H = []; // 人間
export const T = []; // 車列
export const NE = []; // 巣
export const FI = []; // 火災
export const U2 = { heli: null, bags: null, hmMul: 1, dmgMul: 1, ff: 0, civLost: 0, solLost: 0 };
// 空間格子
const head = new Int32Array(N * N).fill(-1), next = new Int32Array(MAXZ).fill(-1);
// 流れ場
const fdist = new Int32Array(N * N), fdx = new Float32Array(N * N), fdz = new Float32Array(N * N);
const queue = new Int32Array(N * N);
let flowT = 0;

export function clearUnits() {
  Z.n = 0; Z.alive = 0; Z.free = []; Z.on.fill(0); C.on.fill(0); C.i = 0;
  for (const st of ST) scene.remove(st.mesh); ST.length = 0; stMap.fill(0);
  H.length = 0; for (const t of T) scene.remove(t.mesh); T.length = 0; for (const n of NE) scene.remove(n.mesh); NE.length = 0; FI.length = 0;
  if (U2.heli) scene.remove(U2.heli.mesh); U2.heli = null; if (U2.bags) scene.remove(U2.bags); U2.bags = null;
  U2.ff = 0; U2.civLost = 0; U2.solLost = 0; flowT = 0; fdist.fill(-1); head.fill(-1);
}
// 区域の内側で、建物に埋まらない近くの空きマスを探す(区域外や建物の中に湧くと、動けず爆風の格子にも入らず無敵になっていた)
export function freeSpot(x, z) {
  const lim = S / 2 - 3; x = clamp(x, -lim, lim); z = clamp(z, -lim, lim);
  if (!blocked(x, z)) return { x, z };
  for (let r = 1; r <= 12; r++) for (let k = 0; k < 8 * r; k++) {
    const a = k / (8 * r) * 6.2832, qx = x + Math.cos(a) * r * CELL, qz = z + Math.sin(a) * r * CELL;
    if (Math.abs(qx) < lim && Math.abs(qz) < lim && !blocked(qx, qz)) return { x: qx, z: qz };
  }
  return { x, z };
}
export function spawnZ(type, x, z, hpMul = 1) {
  if (Z.alive >= MAXZ - 2) return -1;
  const i = Z.free.length ? Z.free.pop() : Z.n++;
  const t = TY[TYI[type]];
  const q = freeSpot(x, z); x = q.x; z = q.z;
  Z.x[i] = x; Z.z[i] = z; Z.vx[i] = 0; Z.vz[i] = 0; Z.ty[i] = TYI[type]; Z.hp[i] = Z.hpm[i] = t.hp * hpMul * (t.boss ? 1 : 1); Z.ph[i] = R() * 6.28; Z.on[i] = 1;
  Z.cd[i] = 0; Z.sc[i] = rnd(4, 9); Z.fire[i] = 0; Z.age[i] = 0; Z.ry[i] = R() * 6.28; Z.boost[i] = 0; Z.stun[i] = 0;
  Z.alive++;
  return i;
}
function killZ(i, fx, fz, force, gib) {
  if (!Z.on[i]) return;
  Z.on[i] = 0; Z.alive--; Z.free.push(i);
  const t = TY[Z.ty[i]];
  G.kills = (G.kills || 0) + 1; G.killsT = (G.killsT || {}); G.killsT[ZKEYS[Z.ty[i]]] = (G.killsT[ZKEYS[Z.ty[i]]] || 0) + 1;
  if (t.boss) { G.onBossDown && G.onBossDown(i); }
  const x = Z.x[i], z = Z.z[i];
  if (t.boom) { G.later(.05 + Math.random() * .12, () => { blast(x, .8, z, t.boom.r, t.boom.dmg, 12, 'bloat'); FX.explosion(x, .5, z, t.boom.r * .8); scorch(x, z, t.boom.r * .8, .5); sfx('boom', x, z, .5); }); }
  if (gib && !t.boss && t.sz < 1.6) { FX.gib(x, .2, z, t.heat + .2); return; }
  // 死体
  const k = C.i; C.i = (C.i + 1) % MAXC;
  let dx = x - fx, dz = z - fz; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  const f = force / Math.sqrt(t.sz);
  C.on[k] = 1; C.x[k] = x; C.y[k] = t.crawl ? .1 : 0; C.z[k] = z; C.vx[k] = dx * f + rnd(-1, 1); C.vz[k] = dz * f + rnd(-1, 1); C.vy[k] = f > 1 ? f * rnd(.6, 1.1) : 0;
  C.ry[k] = Z.ry[i]; C.pit[k] = t.crawl ? 1.5 : 0; C.rol[k] = 0; C.spin[k] = f > 1 ? rnd(-9, 9) : 0; C.h0[k] = Z.fire[i] > 0 ? 1 : t.heat; C.t[k] = 0; C.sc[k] = t.sz; C.sx[k] = t.w;
}
export function addCorpseHuman(h) {
  const k = C.i; C.i = (C.i + 1) % MAXC;
  C.on[k] = 1; C.x[k] = h.x; C.y[k] = 0; C.z[k] = h.z; C.vx[k] = C.vy[k] = C.vz[k] = 0; C.ry[k] = h.ry || 0; C.pit[k] = 1.57; C.rol[k] = 0; C.spin[k] = 0; C.h0[k] = .95; C.t[k] = 0; C.sc[k] = 1; C.sx[k] = 1;
}

// ---- 人間 ----
export function addHuman(kind, role, x, z, o = {}) {
  const hpBase = kind === 'sol' ? 100 * U2.hmMul : 60;
  const h = { kind, role, x, z, vx: 0, vz: 0, hp: hpBase, max: hpBase, down: false, bleed: 0, dead: false, cd: rnd(0, .5), ph: R() * 6, ry: 0, rev: 0, off: { x: 0, z: 0 }, hidden: false, ride: null, flash: 0, gren: rnd(2, 5), strobe: R(), shoot: 0, tx: 0, tz: 0, ...o };
  H.push(h); return h;
}
export const aliveHumans = () => H.filter(h => !h.dead && !h.hidden);
export function squadCenter() {
  let x = 0, z = 0, n = 0;
  for (const h of H) if (h.kind === 'sol' && !h.dead && !h.hidden) { x += h.x; z += h.z; n++; }
  if (!n) for (const t of T) if (t.hp > 0 && !t.gone) { x += t.x; z += t.z; n++; }
  return n ? { x: x / n, z: z / n, n } : null;
}

// ---- 車列 ----
export function addTruck(x, z, path) {
  const gb = new GB();
  gb.box(0, .5, -1, 2.5, 2.6, 6.2, 0, .28, .3); // 荷台(タンク)
  gb.box(0, .5, 3.2, 2.5, 2.2, 2.2, 0, .32, .34); // 運転台
  gb.box(0, .9, 4.4, 2, 1, .6, 0, .9, .9); // 機関(熱い)
  gb.box(1.1, 2.6, 2.2, .25, 1.3, .25, 0, 1.1, 1.1); // 排気管
  for (const dz of [-3, -1, 3.2]) for (const dx of [-1.2, 1.2]) gb.box(dx, 0, dz, .5, 1, 1, 0, .62, .62);
  const mesh = new THREE.Mesh(gb.geom(), staticMat()); scene.add(mesh);
  const t = { x, z, ry: 0, hp: 900, max: 900, path, pi: 1, spd: 0, mesh, gone: false, burn: 0, stuck: 0 };
  T.push(t); return t;
}
// ---- 巣 ----
// bld を渡すと「巣窟の家」: 家の中に巣があり、屋根や壁から巣が溢れている。屋根への着弾も巣に効く
export function addNest(x, z, hp, bld) {
  const gb = new GB();
  if (bld) {
    const hx = (bld.x1 - bld.x0) / 2, hz = (bld.z1 - bld.z0) / 2, y = bld.h;
    // 屋根を破って盛り上がる塊と、窓・壁から垂れる塊
    gb.blob(0, y + 2.6, 0, 2.6, .92, 0, .7); gb.blob(hx * .45, y + 1.6, -hz * .3, 1.9, .88, 0, .6); gb.blob(-hx * .45, y + 1.5, hz * .35, 1.8, .88, 0, .6);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + rnd(-.3, .3), sx = Math.cos(a), sz = Math.sin(a); const k = Math.min(hx / Math.abs(sx || 1e-3), hz / Math.abs(sz || 1e-3)); gb.blob(sx * k * 1.05, rnd(.6, y * .8), sz * k * 1.05, rnd(1, 1.5), .85, 0, 1.4); }
  }
  gb.blob(0, 0, 0, 3.2, .95, 0, .55); gb.blob(1.8, 0, 1, 2, .9, 0, .6); gb.blob(-1.6, 0, -1.2, 2.2, .9, 0, .5);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; gb.box(Math.cos(a) * 3.5, 0, Math.sin(a) * 3.5, .6, rnd(.8, 2), .6, a, .8, .8); }
  const mesh = new THREE.Mesh(gb.geom(), staticMat()); mesh.position.set(x, 0, z); scene.add(mesh);
  const n = { x, z, hp, max: hp, cd: rnd(2, 6), mesh, dead: false, ar: 12, bld: bld || null };
  NE.push(n);
  for (let gz = -2; gz <= 2; gz++) for (let gx = -2; gx <= 2; gx++) { const i = cellOf(x + gx * CELL, z + gz * CELL); if (i >= 0 && gx * gx + gz * gz <= 4) W.blk[i] = 0; }
  return n;
}
// ---- 土嚢 ----
export function addBags(x, z, r) {
  const gb = new GB();
  for (let i = 0; i < 14; i++) { if (i % 7 === 3) continue; const a = i / 14 * 6.283; gb.box(x + Math.cos(a) * r, 0, z + Math.sin(a) * r, 2.6, 1, 1, -a + 1.5708, .3, .34); }
  U2.bags = new THREE.Mesh(gb.geom(), staticMat()); scene.add(U2.bags);
}
// ---- ヘリ ----
export function addHeli(x, z) {
  const gb = new GB();
  gb.box(0, 0, 0, 2.6, 2.6, 8, 0, .36, .4); gb.box(0, .9, -7, .8, 1, 7, 0, .3, .32); gb.box(0, 2.6, .5, 1.6, .7, 3, 0, 1.15, 1.2); gb.box(0, 2.1, -10.5, .3, 2.4, 1.2, 0, .35, .35);
  for (const dx of [-1.6, 1.6]) gb.box(dx, -.6, 0, .25, .3, 6, 0, .3, .3);
  const rot = new GB(); rot.box(0, 0, 0, 16, .15, .5, 0, .5, .5); rot.box(0, 0, 0, .5, .15, 16, 0, .5, .5);
  const mesh = new THREE.Group(); const body = new THREE.Mesh(gb.geom(), staticMat()); const rm = new THREE.Mesh(rot.geom(), staticMat()); rm.position.y = 3.4;
  mesh.add(body, rm); scene.add(mesh);
  U2.heli = { x, z, y: 120, ty: 0, mesh, rm, state: 'in', t: 0, ry: rnd(0, 6) };
  mesh.position.set(x, 120, z - 200);
  return U2.heli;
}

// ---- 被害 ----
// 爆風: 屍・人間・車・巣に。src: 'player' | 'bloat' | 'sol' | 'fire'
export function blast(x, y, z, r, dmg, ap, src, wep) {
  let kills = 0, ffHit = 0;
  const r2 = r * r, g0x = Math.max(0, Math.floor((x - r + S / 2) / CELL)), g1x = Math.min(N - 1, Math.floor((x + r + S / 2) / CELL));
  const g0z = Math.max(0, Math.floor((z - r + S / 2) / CELL)), g1z = Math.min(N - 1, Math.floor((z + r + S / 2) / CELL));
  for (let gz = g0z; gz <= g1z; gz++) for (let gx = g0x; gx <= g1x; gx++) {
    let i = head[gz * N + gx];
    while (i >= 0) {
      const nx = next[i];
      if (Z.on[i]) {
        const t = TY[Z.ty[i]], rr = r + t.sz * .4;
        const d2 = dist2(x, z, Z.x[i], Z.z[i]);
        if (d2 < rr * rr) {
          const d = Math.sqrt(d2), f = d < rr * .3 ? 1 : 1 - (d - rr * .3) / (rr * .7) * .85;
          const arm = t.ar <= ap ? 1 : Math.max(.12, ap / t.ar);
          const dm = dmg * f * arm * (G.dmgMul || 1);
          Z.hp[i] -= dm; G.dmgDealt = (G.dmgDealt || 0) + dm;
          if (wep === 'inc') Z.fire[i] = 5;
          if (Z.hp[i] <= 0) { kills++; killZ(i, x, z, Math.min(16, (dmg / 60) * f * 2.2) * (r > 3 ? 1 : .3), -Z.hp[i] > Z.hpm[i] * 2.5 && dmg > 300); }
          else if (r > 5) { Z.stun[i] = Math.max(Z.stun[i], .5 * f); Z.vx[i] += (Z.x[i] - x) / (d + .5) * f * 4; Z.vz[i] += (Z.z[i] - z) / (d + .5) * f * 4; }
        }
      }
      i = nx;
    }
  }
  // 人間(30mm の貫通弾は味方に当てない)
  if (wep !== 'c30') for (const h of H) {
    if (h.dead || h.hidden) continue;
    const d2 = dist2(x, z, h.x, h.z), rr = r + .4; if (d2 > rr * rr) continue;
    const d = Math.sqrt(d2), f = d < rr * .3 ? 1 : 1 - (d - rr * .3) / (rr * .7) * .85;
    let dm = dmg * f * (h.kind === 'sol' ? .5 : .8) * (src === 'sol' ? 0 : 1);
    if (h.inBags) dm *= .55;
    if (dm <= 0) continue;
    hurtHuman(h, dm, src === 'player' ? 'ff' : src);
    if (src === 'player') ffHit++;
  }
  if (wep !== 'c30') for (const t of T) { if (t.gone || t.hp <= 0) continue; const d2 = dist2(x, z, t.x, t.z), rr = r + 2; if (d2 > rr * rr) continue; const f = 1 - Math.sqrt(d2) / rr; const dm = dmg * f * .25; hurtTruck(t, dm); if (src === 'player') ffHit++; }
  if (wep !== 'c30') for (const st of ST) { if (st.dead || st.t === 'mine') continue; const d2 = dist2(x, z, st.x, st.z), rr = r + st.w; if (d2 > rr * rr) continue; const f = 1 - Math.sqrt(d2) / rr; hurtStruct(st, dmg * f * (src === 'player' ? .2 : .35)); }
  hitNests(x, z, r, dmg, ap, false);
  if (src === 'player' && ffHit) { U2.ff += ffHit; G.onFF && G.onFF(); }
  return kills;
}
// 巣への被害。家の巣は家の外形からの距離で測る。roof=true は屋根への着弾(家の巣にだけ効く)
export function hitNests(x, z, r, dmg, ap, roof) {
  for (const n of NE) {
    if (n.dead || (roof && !n.bld)) continue;
    let d;
    if (n.bld) { const b = n.bld, dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1); d = Math.hypot(dx, dz); }
    else d = Math.sqrt(dist2(x, z, n.x, n.z));
    const rr = r + 3.5; if (d > rr) continue;
    const f = 1 - d / rr * .7, arm = n.ar <= ap ? 1 : Math.max(.12, ap / n.ar);
    n.hp -= dmg * f * arm; n.flash = .15; if (n.hp <= 0) killNest(n);
  }
}
export function hurtHuman(h, dm, why) {
  if (h.dead || h.hidden) return;
  h.hp -= dm; h.flash = .2;
  if (h.hp <= 0) {
    if (h.kind === 'civ') { h.dead = true; U2.civLost++; addCorpseHuman(h); G.onHumanDead && G.onHumanDead(h, why); return; }
    if (!h.down) { h.down = true; h.hp = 0; h.bleed = 30 * (1 + .2 * (G.infLv || 0)); G.onDown && G.onDown(h, why); }
    else if (dm > 40) { h.dead = true; U2.solLost++; addCorpseHuman(h); G.onHumanDead && G.onHumanDead(h, why); }
  }
}
function hurtTruck(t, dm) {
  if (t.hp <= 0) return; t.hp -= dm;
  if (t.hp <= 0) { t.hp = 0; t.burn = 30; FX.explosion(t.x, 1.5, t.z, 7); scorch(t.x, t.z, 8, .9); blast(t.x, 1, t.z, 8, 150, 10, 'truck'); G.onTruckDead && G.onTruckDead(t); sfx('boom', t.x, t.z, .9); t.mesh.material.uniforms.uMul.value = .7; }
}
function killNest(n) {
  n.dead = true; n.hp = 0; FX.explosion(n.x, 1, n.z, 9); FX.ring(n.x, n.z, 9); scorch(n.x, n.z, 11, 1); G.onNestDead && G.onNestDead(n); sfx('boom', n.x, n.z, 1);
  n.mesh.material.uniforms.uMul.value = .45; n.mesh.scale.y = .4;
  FI.push({ x: n.x, z: n.z, r: n.bld ? 7 : 5, t: n.bld ? 40 : 25, dps: 30 });
  if (n.bld) { FX.explosion(n.x, n.bld.h, n.z, 8); scorch(n.x, n.z, 14, 1); }
}
export function addFire(x, z, r, t) { FI.push({ x, z, r, t, dps: 34 }); }

// ---- 流れ場 ----
function buildFlow() {
  fdist.fill(-1); let qh = 0, qt = 0;
  const seed = (x, z) => { const i = cellOf(x, z); if (i >= 0 && fdist[i] < 0) { fdist[i] = 0; queue[qt++] = i; } };
  for (const h of H) if (!h.dead && !h.hidden) seed(h.x, h.z);
  for (const t of T) if (!t.gone && t.hp > 0) seed(t.x, t.z);
  for (const st of ST) if (!st.dead && st.t !== 'mine') seed(st.x, st.z);
  while (qh < qt) {
    const i = queue[qh++], x = i % N, z = (i / N) | 0, d = fdist[i] + 1;
    if (x > 0) { const j = i - 1; if (fdist[j] < 0 && (W.blk[j] === 0 || stMap[j])) { fdist[j] = d; queue[qt++] = j; } }
    if (x < N - 1) { const j = i + 1; if (fdist[j] < 0 && (W.blk[j] === 0 || stMap[j])) { fdist[j] = d; queue[qt++] = j; } }
    if (z > 0) { const j = i - N; if (fdist[j] < 0 && (W.blk[j] === 0 || stMap[j])) { fdist[j] = d; queue[qt++] = j; } }
    if (z < N - 1) { const j = i + N; if (fdist[j] < 0 && (W.blk[j] === 0 || stMap[j])) { fdist[j] = d; queue[qt++] = j; } }
  }
  for (let i = 0; i < N * N; i++) {
    const d = fdist[i]; if (d <= 0) { fdx[i] = fdz[i] = 0; continue; }
    const x = i % N, z = (i / N) | 0; let bx = 0, bz = 0, bd = d;
    for (let oz = -1; oz <= 1; oz++) for (let ox = -1; ox <= 1; ox++) {
      if (!ox && !oz) continue; const nx = x + ox, nz = z + oz; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
      const j = nz * N + nx, dj = fdist[j]; if (dj < 0) continue;
      if (ox && oz && (fdist[z * N + nx] < 0 || fdist[nz * N + x] < 0)) continue; // 角をすり抜けない
      const v = dj + (ox && oz ? .41 : 0);
      if (v < bd) { bd = v; bx = ox; bz = oz; }
    }
    const L = Math.hypot(bx, bz) || 1; fdx[i] = bx / L; fdz[i] = bz / L;
  }
}
export const flowDist = (x, z) => { const i = cellOf(x, z); return i < 0 ? -1 : fdist[i]; };

// ---- 更新 ----
const NB = [];
export function updateUnits(dt) {
  flowT -= dt; if (flowT <= 0) { flowT = .35; buildFlow(); }
  // 空間格子
  head.fill(-1);
  for (let i = 0; i < Z.n; i++) if (Z.on[i]) { const c = cellOf(Z.x[i], Z.z[i]); if (c >= 0) { next[i] = head[c]; head[c] = i; } else next[i] = -1; }
  const hs = H.filter(h => !h.dead && !h.hidden);
  const hsZ = ST.length ? hs.filter(h => !(h.ride && h.ride.struct)) : hs;
  // 屍
  for (let i = 0; i < Z.n; i++) {
    if (!Z.on[i]) continue;
    const t = TY[Z.ty[i]]; Z.age[i] += dt;
    let x = Z.x[i], z = Z.z[i];
    if (Z.fire[i] > 0) { Z.fire[i] -= dt; Z.hp[i] -= 12 * dt; if (Math.random() < dt * 6) FX.flame(x, .8, z, .5); if (Z.hp[i] <= 0) { killZ(i, x, z, 0, false); continue; } }
    if (Z.stun[i] > 0) Z.stun[i] -= dt;
    if (Z.boost[i] > 0) Z.boost[i] -= dt;
    const c = cellOf(x, z);
    let spd = t.spd * (Z.boost[i] > 0 ? 1.7 : 1) * (Z.stun[i] > 0 ? .2 : 1) * (G.zSpd || 1);
    let dx = 0, dz = 0, target = null, tgtTruck = null;
    const fd = c >= 0 ? fdist[c] : -1;
    if (fd >= 0 && fd <= 4) {
      // 近い: 直接向かう
      let bd = 1e9;
      for (const h of hsZ) { const d = dist2(x, z, h.x, h.z); if (d < bd) { bd = d; target = h; } }
      for (const tr of T) { if (tr.gone || tr.hp <= 0) continue; const d = dist2(x, z, tr.x, tr.z) - 6; if (d < bd) { bd = d; target = null; tgtTruck = tr; } }
      const tx = target ? target.x : tgtTruck ? tgtTruck.x : x, tz = target ? target.z : tgtTruck ? tgtTruck.z : z;
      const L = Math.sqrt(dist2(x, z, tx, tz)) || 1; dx = (tx - x) / L; dz = (tz - z) / L;
      const reach = (target ? .85 : 2.6) + t.sz * .35;
      if (L < reach) {
        spd = 0; Z.cd[i] -= dt;
        if (Z.cd[i] <= 0) { Z.cd[i] = .8; if (target) hurtHuman(target, t.dps * .8, 'z'); else if (tgtTruck) hurtTruck(tgtTruck, t.dps * .8); }
      }
    } else if (fd > 0) { dx = fdx[c]; dz = fdz[c]; }
    else { // 道を失った: 中心へ
      const L = Math.hypot(x, z) || 1; dx = -x / L; dz = -z / L; spd *= .5;
    }
    // 施設・壁に取り付く
    if (spd > 0 && ST.length && c >= 0) {
      const gx = c % N, gz = (c / N) | 0; let sb = null;
      for (let oz = -2; oz <= 2 && !sb; oz++) for (let ox = -2; ox <= 2; ox++) { const nx = gx + ox, nz = gz + oz; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue; const k = stMap[nz * N + nx]; if (k) { const st = ST[k - 1]; if (!st.dead && st.block) { sb = st; break; } } }
      if (sb) {
        const ex = Math.max(Math.abs(x - sb.x) - sb.w, 0), ez = Math.max(Math.abs(z - sb.z) - sb.w, 0);
        if (Math.hypot(ex, ez) < 2.3 + t.sz * .35 && (!target || dist2(x, z, target.x, target.z) > 9)) {
          spd = 0; Z.cd[i] -= dt; dx = sb.x - x; dz = sb.z - z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
          if (Z.cd[i] <= 0) { Z.cd[i] = .8; hurtStruct(sb, t.dps * .8 * (t.boss ? 2 : 1)); }
        }
      }
    }
    if (t.boss && G.bossTick) G.bossTick(i, dt);
    // 叫び
    if (t.scream && fd >= 0 && fd < 22) { Z.sc[i] -= dt; if (Z.sc[i] <= 0) { Z.sc[i] = 11; G.onScream && G.onScream(i); FX.ring(x, z, 14, 1); for (let j = 0; j < Z.n; j++) if (Z.on[j] && dist2(x, z, Z.x[j], Z.z[j]) < 900) Z.boost[j] = 6; } }
    // 速度(慣性つき)
    const ax = dx * spd, az = dz * spd, k = Math.min(1, dt * 4);
    Z.vx[i] += (ax - Z.vx[i]) * k; Z.vz[i] += (az - Z.vz[i]) * k;
    // 離れ
    if (c >= 0) {
      const gx = c % N, gz = (c / N) | 0; const rad = .55 * t.sz + .3;
      for (let oz = -1; oz <= 1; oz++) for (let ox = -1; ox <= 1; ox++) {
        const nx = gx + ox, nz = gz + oz; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
        let j = head[nz * N + nx], cnt = 0;
        while (j >= 0 && cnt < 8) { if (j !== i) { const ddx = x - Z.x[j], ddz = z - Z.z[j], d2 = ddx * ddx + ddz * ddz, rr = rad + .55 * TY[Z.ty[j]].sz; if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), p = (rr - d) / d * .5; x += ddx * p * .5; z += ddz * p * .5; } cnt++; } j = next[j]; }
      }
    }
    // 押し合いで建物の中へ押し込まない
    if (blocked(x, z) && !blocked(Z.x[i], Z.z[i])) { x = Z.x[i]; z = Z.z[i]; }
    let nx = x + Z.vx[i] * dt, nz = z + Z.vz[i] * dt;
    if (blocked(x, z)) {
      // もう建物や区域外に埋まっている: 近くの空きマスへ歩いて出る(母体も同じ)
      if (!Z.esc) Z.esc = {};
      let e = Z.esc[i]; if (!e || e.t < G.t) { const q = freeSpot(x, z); e = Z.esc[i] = { x: q.x, z: q.z, t: G.t + 1 }; }
      const ex = e.x - x, ez = e.z - z, el = Math.hypot(ex, ez) || 1, es = Math.min(el, Math.max(2.5, t.spd) * dt);
      nx = x + ex / el * es; nz = z + ez / el * es;
    } else if (blocked(nx, nz)) { if (!blocked(nx, z)) nz = z; else if (!blocked(x, nz)) nx = x; else { nx = x; nz = z; } }
    if (Math.abs(nx) > S / 2 + 30 || Math.abs(nz) > S / 2 + 30) { nx = x; nz = z; }
    Z.x[i] = nx; Z.z[i] = nz;
    const v = Math.hypot(Z.vx[i], Z.vz[i]);
    if (v > .2) { const ry = Math.atan2(Z.vx[i], Z.vz[i]); Z.ry[i] += Math.atan2(Math.sin(ry - Z.ry[i]), Math.cos(ry - Z.ry[i])) * Math.min(1, dt * 6); }
    Z.ph[i] += dt * (1.5 + v * 2.4 / Math.sqrt(t.sz));
  }
  // 死体
  for (let k = 0; k < MAXC; k++) {
    if (!C.on[k]) continue; C.t[k] += dt;
    if (C.vy[k] !== 0 || C.y[k] > 0.01) {
      C.vy[k] -= 22 * dt; C.x[k] += C.vx[k] * dt; C.y[k] += C.vy[k] * dt; C.z[k] += C.vz[k] * dt; C.pit[k] += C.spin[k] * dt;
      if (C.y[k] <= 0) { C.y[k] = 0; C.vy[k] = 0; C.vx[k] = C.vz[k] = 0; C.pit[k] = Math.random() < .5 ? 1.57 : -1.57; C.rol[k] = rnd(-.3, .3); FX.dust(C.x[k], C.z[k], .5); }
    } else if (C.pit[k] === 0) { C.pit[k] += 0; C.t[k] < .5 ? 0 : 0; C.pit[k] = Math.random() < .5 ? 1.57 : -1.57; }
  }
  updateHumans(dt, hs);
  if (ST.length) updateStructs(dt);
  updateTrucks(dt);
  // 巣
  for (const n of NE) {
    if (n.dead) continue;
    const pulse = .5 + .5 * Math.sin(G.t * 3 + n.x);
    n.mesh.material.uniforms.uAdd.value = pulse * .12 + (n.flash > 0 ? .4 : 0); if (n.flash > 0) n.flash -= dt;
    n.mesh.scale.setScalar(1 + pulse * .04);
    n.cd -= dt; if (n.cd <= 0) { n.cd = rnd(5, 8) / (G.nestRate || 1); const k = 1 + Math.floor(Math.random() * 3); for (let j = 0; j < k; j++) spawnZ(G.pickType ? G.pickType() : 'walk', n.x + rnd(-3, 3), n.z + rnd(-3, 3), G.hpMul || 1); }
    if (Math.random() < dt * 2) FX.smokeCol(n.x, 2, n.z, .8, .6);
  }
  // 火災
  for (let k = FI.length - 1; k >= 0; k--) {
    const f = FI[k]; f.t -= dt; if (f.t <= 0) { FI.splice(k, 1); continue; }
    const n = Math.min(6, f.r * f.r * .08) * dt * 10;
    for (let j = 0; j < n; j++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * f.r; FX.flame(f.x + Math.cos(a) * r, 0, f.z + Math.sin(a) * r, .8); }
    if (Math.random() < dt * 3) FX.smokeCol(f.x, 2, f.z, 1, .55);
    f.tick = (f.tick || 0) - dt;
    if (f.tick <= 0) {
      f.tick = .5; scorch(f.x, f.z, f.r, .18);
      for (let i = 0; i < Z.n; i++) if (Z.on[i] && dist2(f.x, f.z, Z.x[i], Z.z[i]) < f.r * f.r) { Z.fire[i] = 4; Z.hp[i] -= f.dps * .5; if (Z.hp[i] <= 0) killZ(i, f.x, f.z, 0, false); }
      for (const h of hs) if (dist2(f.x, f.z, h.x, h.z) < f.r * f.r) hurtHuman(h, f.dps * .5 * .6, 'fire');
    }
  }
}

function updateHumans(dt, hs) {
  for (const h of H) {
    if (h.dead || h.hidden) continue;
    if (h.flash > 0) h.flash -= dt;
    if (h.down) {
      h.bleed -= dt;
      if (h.bleed <= 0) { h.dead = true; if (h.kind === 'sol') U2.solLost++; addCorpseHuman(h); G.onHumanDead && G.onHumanDead(h, 'bleed'); continue; }
      // 蘇生: 近くに立っている兵
      let helper = null;
      for (const o of hs) if (o !== h && o.kind === 'sol' && !o.down && dist2(o.x, o.z, h.x, h.z) < 5) { if (!helper || o.role === 'med') helper = o; }
      if (helper) { h.rev += dt * (helper.role === 'med' ? 2.2 : 1); if (h.rev > 4) { h.down = false; h.rev = 0; h.hp = h.max * .45; G.onRevive && G.onRevive(h); } }
      else h.rev = Math.max(0, h.rev - dt);
      continue;
    }
    // 移動目標
    let tx = h.tx, tz = h.tz;
    if (h.ride) { const t = h.ride; const c = Math.cos(t.ry), s = Math.sin(t.ry); h.x = t.x + h.off.x * c + h.off.z * s; h.z = t.z - h.off.x * s + h.off.z * c; h.vx = h.vz = 0; if (t.hp <= 0 && !h.down) hurtHuman(h, 999, 'truck'); }
    else {
      // 倒れた仲間の所へ(衛生兵優先)
      if (h.kind === 'sol') { const dn = hs.find(o => o.down && o.kind === 'sol'); if (dn && (h.role === 'med' || dist2(h.x, h.z, dn.x, dn.z) < 100)) { tx = dn.x + .8; tz = dn.z; } }
      const dx = tx - h.x, dz = tz - h.z, L = Math.hypot(dx, dz);
      const sp = h.kind === 'civ' ? 3.2 : 3.4;
      if (L > .4) { const v = Math.min(sp, L * 2); h.vx = dx / L * v; h.vz = dz / L * v; } else { h.vx *= .8; h.vz *= .8; }
      let nx = h.x + h.vx * dt, nz = h.z + h.vz * dt;
      if (blocked(nx, nz) === 1) { if (!blocked(nx, h.z)) nz = h.z; else if (!blocked(h.x, nz)) nx = h.x; else { nx = h.x; nz = h.z; } }
      h.x = nx; h.z = nz;
    }
    const v = Math.hypot(h.vx, h.vz); h.ph += dt * (1.5 + v * 2.6);
    // 射撃
    if (h.kind === 'sol') {
      h.cd -= dt; h.shoot -= dt;
      const st = SOL[h.role] || SOL.rifle;
      if (h.cd <= 0) {
        h.cd = st.cd * rnd(.85, 1.15);
        const tg = nearestZ(h.x, h.z, st.range + (h.rangeBonus || 0));
        const ey = (h.ride && h.ride.rideY || 0) + 1.4;
        if (tg >= 0 && !losBlocked(h.x, ey, h.z, Z.x[tg], 1.2, Z.z[tg])) {
          const ty = TY[Z.ty[tg]];
          h.ry = Math.atan2(Z.x[tg] - h.x, Z.z[tg] - h.z); h.shoot = .25;
          G.solShots = (G.solShots || 0) + 1;
          if (Math.random() < st.acc) {
            const dm = st.dmg * (G.solDmg || 1) * (ty.ar > 4 ? Math.max(.2, 4 / ty.ar) : 1);
            Z.hp[tg] -= dm; if (Z.hp[tg] <= 0) killZ(tg, h.x, h.z, 2, false);
          }
          FX.muzzle(h.x + Math.sin(h.ry) * .7, 1.4, h.z + Math.cos(h.ry) * .7, 1.3);
          G.tracers.push({ ax: h.x, ay: ey, az: h.z, bx: Z.x[tg], by: .9, bz: Z.z[tg], t: .05 });
          sfx('rifle', h.x, h.z, h.role === 'mg' ? .5 : .7);
        }
      }
      if (h.role === 'gren') { h.gren -= dt; if (h.gren <= 0) { h.gren = 5; const tg = nearestZ(h.x, h.z, 30, 8); if (tg >= 0) { const gx = Z.x[tg], gz = Z.z[tg]; G.later(.7, () => { blast(gx, .5, gz, 4.5, 110 * (G.solDmg || 1), 8, 'sol'); FX.explosion(gx, .3, gz, 3); scorch(gx, gz, 3, .5); sfx('thump', gx, gz, .6); }); } } }
    }
  }
}
export const SOL = { rifle: { cd: .45, dmg: 15, range: 26, acc: .5 }, mg: { cd: .12, dmg: 7, range: 30, acc: .42 }, med: { cd: .6, dmg: 12, range: 22, acc: .5 }, gren: { cd: .5, dmg: 14, range: 26, acc: .5 } };
export function nearestZ(x, z, range, minD = 0) {
  const gx0 = Math.max(0, Math.floor((x - range + S / 2) / CELL)), gx1 = Math.min(N - 1, Math.floor((x + range + S / 2) / CELL));
  const gz0 = Math.max(0, Math.floor((z - range + S / 2) / CELL)), gz1 = Math.min(N - 1, Math.floor((z + range + S / 2) / CELL));
  let best = -1, bd = range * range, md = minD * minD;
  for (let gz = gz0; gz <= gz1; gz++) for (let gx = gx0; gx <= gx1; gx++) { let i = head[gz * N + gx]; while (i >= 0) { if (Z.on[i]) { const d = dist2(x, z, Z.x[i], Z.z[i]); if (d < bd && d >= md) { bd = d; best = i; } } i = next[i]; } }
  return best;
}
export function countZ(x, z, r) {
  let c = 0; const gx0 = Math.max(0, Math.floor((x - r + S / 2) / CELL)), gx1 = Math.min(N - 1, Math.floor((x + r + S / 2) / CELL));
  const gz0 = Math.max(0, Math.floor((z - r + S / 2) / CELL)), gz1 = Math.min(N - 1, Math.floor((z + r + S / 2) / CELL));
  for (let gz = gz0; gz <= gz1; gz++) for (let gx = gx0; gx <= gx1; gx++) { let i = head[gz * N + gx]; while (i >= 0) { if (Z.on[i] && dist2(x, z, Z.x[i], Z.z[i]) < r * r) c++; i = next[i]; } }
  return c;
}

function updateTrucks(dt) {
  for (let k = 0; k < T.length; k++) {
    const t = T[k];
    if (t.gone) continue;
    if (t.hp <= 0) { t.burn -= dt; if (t.burn > 0 && Math.random() < dt * 10) FX.flame(t.x + rnd(-1, 1), 2, t.z + rnd(-1, 1), 1.2); if (Math.random() < dt * 3) FX.smokeCol(t.x, 3, t.z, 1.2, .55); continue; }
    const p = t.path[t.pi];
    if (!p) { t.gone = true; scene.remove(t.mesh); G.onTruckOut && G.onTruckOut(t); continue; }
    const dx = p.x - t.x, dz = p.z - t.z, L = Math.hypot(dx, dz);
    if (L < 3) { t.pi++; continue; }
    const hx = dx / L, hz = dz / L;
    // 前方の障害: 屍の塊・前の車
    let block = 0;
    for (let j = 0; j < Z.n; j++) { if (!Z.on[j]) continue; const ox = Z.x[j] - t.x, oz = Z.z[j] - t.z; const f = ox * hx + oz * hz; if (f > 0 && f < 7) { const sd = Math.abs(ox * hz - oz * hx); if (sd < 2) { const ty = TY[Z.ty[j]]; if (t.spd > 2.5 && ty.sz < 1.6 && f < 4) { killZ(j, t.x, t.z, 6, false); t.hp -= 4; FX.dust(Z.x[j], Z.z[j], .6); } else block += ty.sz < 1.6 ? 1 : 5; } } }
    for (let j = 0; j < k; j++) { const o = T[j]; if (o.gone) continue; const ox = o.x - t.x, oz = o.z - t.z; const f = ox * hx + oz * hz; if (f > 0 && f < 14 && Math.abs(ox * hz - oz * hx) < 3) block += 10; }
    const want = block >= 4 ? 0 : (G.convoyGo === false ? 0 : 4.6);
    t.spd += clamp(want - t.spd, -dt * 8, dt * 2.5);
    t.x += hx * t.spd * dt; t.z += hz * t.spd * dt;
    const ry = Math.atan2(hx, hz); t.ry += Math.atan2(Math.sin(ry - t.ry), Math.cos(ry - t.ry)) * Math.min(1, dt * 3);
    t.stuck = t.spd < .5 ? t.stuck + dt : 0;
    if (Math.random() < dt * 4) FX.puff(t.x + Math.sin(t.ry) * 2.2 + 1, 3.8, t.z + Math.cos(t.ry) * 2.2, .4, .7);
    t.mesh.material.uniforms.uMul.value = 1 + (t.hp < t.max * .35 ? .2 : 0);
  }
  for (const t of T) { if (t.gone) continue; t.mesh.position.set(t.x, 0, t.z); t.mesh.rotation.y = t.ry; }
}

// ---- 描画 ----
export function renderUnits(time) {
  pBegin();
  for (let i = 0; i < Z.n; i++) {
    if (!Z.on[i]) continue;
    const t = TY[Z.ty[i]], s = t.sz; const burn = Z.fire[i] > 0 ? .5 : 0;
    const amp = t.sw * Math.min(1, Math.hypot(Z.vx[i], Z.vz[i]) / Math.max(.6, t.spd * .6));
    if (t.crawl) pAdd(Z.x[i], .22, Z.z[i], Z.ry[i], s, s, s, t.heat + burn, Z.ph[i], .35, -.2, 1.35);
    else pAdd(Z.x[i], 0, Z.z[i], Z.ry[i], s * t.w, s, s * t.w, t.heat + burn, Z.ph[i], amp, .9 + (Z.stun[i] > 0 ? -1.4 : 0), 0, Math.sin(Z.ph[i] * .5) * .06);
  }
  for (let k = 0; k < MAXC; k++) {
    if (!C.on[k]) continue;
    const h = .3 + (C.h0[k] - .3) * Math.exp(-C.t[k] / 28), s = C.sc[k];
    if (C.t[k] > 240) { C.on[k] = 0; continue; }
    pAdd(C.x[k], C.y[k] + .13 * s, C.z[k], C.ry[k], s * C.sx[k], s, s * C.sx[k], h, 0, 0, C.rol[k] * 2, C.pit[k] || 0, C.rol[k]);
  }
  for (const h of H) {
    if (h.dead || h.hidden) continue;
    const heat = (h.kind === 'sol' ? .95 : .9) + (h.flash > 0 ? .3 : 0);
    if (h.down) { pAdd(h.x, .14, h.z, h.ry, 1, 1, 1, heat * .95, 0, 0, 0, 1.57, 0); }
    else { const v = Math.hypot(h.vx, h.vz); const ry = v > .3 ? Math.atan2(h.vx, h.vz) : h.ry; if (v > .3) h.ry = ry; pAdd(h.x, h.ride ? (h.ride.rideY ?? 2.6) : 0, h.z, ry, 1, 1, 1, heat, h.ph, Math.min(.7, v * .25), h.kind === 'sol' ? .9 : h.civUp ? -2.2 * Math.max(0, Math.sin(time * 6)) : 0); }
    // 赤外線ストロボ(味方の兵)
    if (h.kind === 'sol' && ((time + h.strobe) % 1.1) < .07) FX.strobe(h.x, (h.ride ? (h.ride.rideY ?? 2.6) : 0) + 2.2, h.z);
  }
  pEnd();
}

// ---- 拠点の構造物 ----
export const ST = [];
const stMap = new Uint16Array(N * N);
const SDEF = {
  hq: { hp: 5000, w: 9, block: 1 }, fac: { hp: 1600, w: 5.4, block: 1 }, wall: { hp: 900, w: 2.9, block: 1 },
  tower: { hp: 1100, w: 2.2, block: 1, rideY: 5.6 }, mg: { hp: 900, w: 2.4, block: 1, rideY: .9 }, mine: { hp: 1, w: 1, block: 0 },
};
export function addStruct(t, x, z, o = {}) {
  const d = SDEF[t]; const gb = new GB(); const hpMul = o.hpMul || 1;
  if (t === 'hq') { gb.box(0, 0, 0, 17, 6.5, 17, 0, .32, .3, 1); gb.box(0, 6.5, 0, 6, 2.5, 6, 0, .34, .34); for (const [a, b] of [[-6, -6], [6, 6], [6, -6]]) gb.box(a, 6.5, b, 2, 1.2, 2, 0, .75, .8); gb.box(-10, 0, 4, 2.6, 2, 4, 0, .95, 1); gb.cyl(4, 9, 4, .15, 8, .4, 6); }
  else if (t === 'fac') { const h = o.h || 4.5; gb.box(0, 0, 0, 10.5, h, 10.5, 0, .28, .27, 1); gb.box(2, h, 2, 2, 1, 2, 0, .7, .75); gb.box(-3, h, -3, 1.2, 2.2, 1.2, 0, .55, .6); }
  else if (t === 'wall') { gb.box(0, 0, 0, 5.8, 2.5, 5.8, 0, .27, .3); for (let k = -2; k <= 2; k += 2) gb.box(k, 2.5, 0, .5, .2, 5.8, 0, .3, .3); }
  else if (t === 'tower') { for (const a of [-1.6, 1.6]) for (const b of [-1.6, 1.6]) gb.box(a, 0, b, .35, 5.4, .35, 0, .26, .26); gb.box(0, 5.2, 0, 4, .4, 4, 0, .28, .3); for (const [a, b, sx, sz] of [[0, -1.9, 4, .25], [0, 1.9, 4, .25], [-1.9, 0, .25, 4], [1.9, 0, .25, 4]]) gb.box(a, 5.6, b, sx, 1.1, sz, 0, .29, .29); gb.box(0, 8.2, 0, 4.4, .3, 4.4, 0, .27, .3); }
  else if (t === 'mg') { for (let i = 0; i < 8; i++) { if (i === 2) continue; const a = i / 8 * 6.283; gb.box(Math.cos(a) * 2, 0, Math.sin(a) * 2, 1.8, .9, .9, -a + 1.5708, .3, .33); } gb.box(0, .9, .6, .25, .25, 1.6, 0, .5, .5); }
  else if (t === 'mine') { gb.cyl(0, 0, 0, .45, .14, .33, 8, .36); }
  const mesh = new THREE.Mesh(gb.geom(), staticMat()); mesh.position.set(x, 0, z); mesh.rotation.y = o.ry || 0; scene.add(mesh);
  const st = { t, x, z, ry: 0, hp: d.hp * hpMul, max: d.hp * hpMul, w: d.w, block: d.block, mesh, dead: false, struct: true, rideY: d.rideY, label: o.label || '', key: o.key };
  ST.push(st); const k = ST.length;
  if (d.block) { for (let zz = z - d.w; zz <= z + d.w; zz += CELL * .5) for (let xx = x - d.w; xx <= x + d.w; xx += CELL * .5) { const i = cellOf(xx, zz); if (i >= 0) { W.blk[i] = 1; stMap[i] = k; } } }
  else { const i = cellOf(x, z); if (i >= 0) stMap[i] = k; }
  if (t === 'hq' || t === 'fac') W.boxes.push([x - d.w, x + d.w, z - d.w, z + d.w, t === 'hq' ? 9 : (o.h || 4.5)]);
  return st;
}
export function hurtStruct(st, dm) {
  if (st.dead) return; st.hp -= dm; st.flash = .12;
  if (st.hp <= 0) {
    st.hp = 0; st.dead = true; FX.explosion(st.x, 1, st.z, st.w * .8 + 2); scorch(st.x, st.z, st.w + 3, .8); sfx('boom', st.x, st.z, .8);
    st.mesh.material.uniforms.uMul.value = .55; st.mesh.scale.y = st.t === 'tower' ? .25 : .4;
    for (let zz = st.z - st.w; zz <= st.z + st.w; zz += CELL * .5) for (let xx = st.x - st.w; xx <= st.x + st.w; xx += CELL * .5) { const i = cellOf(xx, zz); if (i >= 0) { W.blk[i] = 0; } }
    if (st.t === 'hq' || st.t === 'fac') FI.push({ x: st.x, z: st.z, r: st.w, t: 30, dps: 20 });
    G.onStructDead && G.onStructDead(st);
  }
}
function updateStructs(dt) {
  for (const st of ST) {
    if (st.dead) { if (st.t !== 'mine' && st.t !== 'wall' && Math.random() < dt * 2) FX.smokeCol(st.x, 2, st.z, 1, .5); continue; }
    if (st.flash > 0) { st.flash -= dt; st.mesh.material.uniforms.uAdd.value = .25; } else st.mesh.material.uniforms.uAdd.value = 0;
    if (st.t === 'mine' && countZ(st.x, st.z, 2.2) > 0) { st.dead = true; st.hp = 0; scene.remove(st.mesh); blast(st.x, .3, st.z, 6, 420, 20, 'sol'); FX.explosion(st.x, .3, st.z, 4); scorch(st.x, st.z, 5, .8); sfx('boom', st.x, st.z, .6); }
    if (st.t === 'hq' && Math.random() < dt * 3) FX.puff(st.x - 10, 2.6, st.z + 4, .5, .8);
  }
}
