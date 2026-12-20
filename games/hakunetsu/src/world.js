// 描画器・カメラ・街の生成・格子・光線判定・焦げ跡
import * as THREE from 'three';
import { GB } from './geo.js';
import { staticMat, groundMat, U } from './heatmat.js';
import { mulberry } from './util.js';

export const S = 320, CELL = 2, N = S / CELL;
export const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setClearColor(0x000000, 1);
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(30, 1, 5, 2600);
export const soft = (() => { try { const gl = renderer.getContext(); const e = gl.getExtension('WEBGL_debug_renderer_info'); const s = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; return /swiftshader|llvmpipe|software/i.test(s); } catch (e) { return false; } })();

export const W = { blk: new Uint8Array(N * N), road: new Uint8Array(N * N), boxes: [], inter: [], places: {}, theme: 'suburb', group: null, roadsX: [], roadsZ: [] };
export const cellOf = (x, z) => { const gx = Math.floor((x + S / 2) / CELL), gz = Math.floor((z + S / 2) / CELL); return gx < 0 || gz < 0 || gx >= N || gz >= N ? -1 : gz * N + gx; };
export const cx = (i) => (i % N) * CELL - S / 2 + CELL / 2, cz = (i) => Math.floor(i / N) * CELL - S / 2 + CELL / 2;
export function blocked(x, z) { const i = cellOf(x, z); return i < 0 ? 1 : W.blk[i]; }

// ---- 焦げ跡(動的熱) ----
const DN = 256;
const dynData = new Uint8Array(DN * DN);
export const dynTex = new THREE.DataTexture(dynData, DN, DN, THREE.RedFormat, THREE.UnsignedByteType);
dynTex.magFilter = dynTex.minFilter = THREE.LinearFilter; dynTex.needsUpdate = true;
let dynDirty = false, dynCool = 0;
export function scorch(x, z, r, amt) {
  const px = (x / S + .5) * DN, pz = (z / S + .5) * DN, pr = Math.max(1, r / S * DN);
  for (let j = Math.floor(pz - pr); j <= pz + pr; j++) for (let i = Math.floor(px - pr); i <= px + pr; i++) {
    if (i < 0 || j < 0 || i >= DN || j >= DN) continue;
    const d = Math.hypot(i - px, j - pz) / pr; if (d > 1) continue;
    const k = j * DN + i, v = dynData[k] + amt * 255 * (1 - d * d) * (.75 + Math.random() * .5);
    dynData[k] = Math.min(255, v);
  }
  dynDirty = true;
}
export function updateDyn(dt) {
  dynCool += dt;
  if (dynCool > .3) {
    const f = dynCool; dynCool = 0;
    for (let k = 0; k < dynData.length; k++) { const v = dynData[k]; if (v) dynData[k] = Math.max(0, v - Math.max(1, v * .028 * f / .3)); }
    dynDirty = true;
  }
  if (dynDirty) { dynTex.needsUpdate = true; dynDirty = false; }
}
export function clearDyn() { dynData.fill(0); dynTex.needsUpdate = true; }

// ---- 光線判定(建物の箱と地面) ----
export function raycast(o, d, maxT = 3000) {
  let best = d.y < 0 ? -o.y / d.y : maxT;
  for (const b of W.boxes) {
    let t0 = 0, t1 = best;
    for (let a = 0; a < 3; a++) {
      const oa = a === 0 ? o.x : a === 1 ? o.y : o.z, da = a === 0 ? d.x : a === 1 ? d.y : d.z;
      const lo = a === 0 ? b[0] : a === 1 ? 0 : b[2], hi = a === 0 ? b[1] : a === 1 ? b[4] : b[3];
      if (Math.abs(da) < 1e-9) { if (oa < lo || oa > hi) { t0 = 1; t1 = 0; break; } continue; }
      let ta = (lo - oa) / da, tb = (hi - oa) / da; if (ta > tb) { const q = ta; ta = tb; tb = q; }
      if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; if (t0 > t1) break;
    }
    if (t0 <= t1 && t0 > 0 && t0 < best) best = t0;
  }
  return best;
}
// 2点間が建物に遮られるか(地上の射線・見通し)
export function losBlocked(ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz);
  const t = raycast({ x: ax, y: ay, z: az }, { x: dx / L, y: dy / L, z: dz / L }, L);
  return t < L - .8;
}

// ---- 街の生成 ----
let built = [];
export function buildMap(theme, seed, mtype) {
  for (const o of built) { scene.remove(o); o.geometry?.dispose(); o.material?.dispose?.(); }
  built = [];
  const R = mulberry(seed), rnd = (a, b) => a + R() * (b - a);
  W.blk.fill(0); W.road.fill(0); W.boxes = []; W.inter = []; W.places = {}; W.theme = theme; W.lots = []; W.bld = [];
  const gb = new GB();
  // 地面テクスチャ
  const TS = 1024, cv = document.createElement('canvas'); cv.width = cv.height = TS; const g = cv.getContext('2d');
  const toPx = (x) => (x / S + .5) * TS;
  const shade = (v) => { const c = Math.round(v * 255); return `rgb(${c},0,0)`; };
  g.fillStyle = shade(theme === 'city' ? .44 : theme === 'harbor' ? .42 : .36); g.fillRect(0, 0, TS, TS);
  // 草地のむら
  for (let i = 0; i < 900; i++) { g.fillStyle = shade(rnd(.28, .44)); g.globalAlpha = .25; g.beginPath(); g.arc(R() * TS, R() * TS, rnd(4, 26), 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const sp = theme === 'city' ? 46 : theme === 'harbor' ? 56 : 50, rw = theme === 'city' ? 13 : 9;
  const water = theme === 'harbor' ? S / 2 - 62 : 9999; // z>water は海
  const lines = (axisWater) => { const a = []; let p = -S / 2 + rnd(18, 30); while (p < S / 2 - 16) { a.push(p); p += sp + rnd(-8, 10); } return a; };
  const xs = lines(), zs = lines().filter(z => z < water - 14);
  W.roadsX = xs; W.roadsZ = zs;
  const markRoad = (x0, z0, x1, z1) => { for (let z = z0; z < z1; z += CELL) for (let x = x0; x < x1; x += CELL) { const i = cellOf(x + 1, z + 1); if (i >= 0) W.road[i] = 1; } };
  const zEnd = Math.min(S / 2, water);
  for (const x of xs) { markRoad(x - rw / 2, -S / 2, x + rw / 2, zEnd); }
  for (const z of zs) { markRoad(-S / 2, z - rw / 2, S / 2, z + rw / 2); }
  // 歩道 → 車道
  g.fillStyle = shade(.5);
  for (const x of xs) g.fillRect(toPx(x - rw / 2 - 2), 0, (rw + 4) / S * TS, toPx(zEnd));
  for (const z of zs) g.fillRect(0, toPx(z - rw / 2 - 2), TS, (rw + 4) / S * TS);
  g.fillStyle = shade(.6);
  for (const x of xs) g.fillRect(toPx(x - rw / 2), 0, rw / S * TS, toPx(zEnd));
  for (const z of zs) g.fillRect(0, toPx(z - rw / 2), TS, rw / S * TS);
  g.fillStyle = shade(.7);
  for (const x of xs) for (let z = -S / 2; z < zEnd; z += 7) g.fillRect(toPx(x - .15), toPx(z), 1, 3.5 / S * TS);
  for (const z of zs) for (let x = -S / 2; x < S / 2; x += 7) g.fillRect(toPx(x), toPx(z - .15), 3.5 / S * TS, 1);
  for (const x of xs) for (const z of zs) W.inter.push({ x, z });
  if (theme === 'harbor') { // 海と岸壁
    g.fillStyle = shade(.05); g.fillRect(0, toPx(water), TS, TS);
    for (let z = water; z < S / 2; z += CELL) for (let x = -S / 2; x < S / 2; x += CELL) { const i = cellOf(x + 1, z + 1); if (i >= 0) W.blk[i] = 2; }
    g.fillStyle = shade(.55); g.fillRect(0, toPx(water - 14), TS, 14 / S * TS);
    markRoad(-S / 2, water - 12, S / 2, water - 2);
    // 桟橋
    for (let k = 0; k < 3; k++) { const px = -100 + k * 100 + rnd(-10, 10); g.fillStyle = shade(.45); g.fillRect(toPx(px - 6), toPx(water), 12 / S * TS, 40 / S * TS); for (let z = water; z < water + 40; z += CELL) for (let x = px - 6; x < px + 6; x += CELL) { const i = cellOf(x + 1, z + 1); if (i >= 0) { W.blk[i] = 0; W.road[i] = 1; } } gb.box(px, -1.4, water + 20, 12, 1.4, 40, 0, .24, .3); }
    // 岸壁のクレーン
    for (let k = 0; k < 4; k++) { const x = -130 + k * 85; crane(gb, x, water - 7, rnd); }
  }
  const solid = (x0, z0, x1, z1, h, top = h, hit = true) => {
    for (let z = z0; z < z1; z += CELL * .5) for (let x = x0; x < x1; x += CELL * .5) { const i = cellOf(x, z); if (i >= 0 && !W.road[i]) W.blk[i] = 1; }
    if (hit) W.boxes.push([x0, x1, z0, z1, top]);
  };
  // 区画
  const xb = [-S / 2 - 8, ...xs, S / 2 + 8], zb = [-S / 2 - 8, ...zs, zEnd - (theme === 'harbor' ? 14 : -8)];
  for (let a = 0; a < xb.length - 1; a++) for (let b = 0; b < zb.length - 1; b++) {
    const x0 = Math.max(-S / 2 + 2, xb[a] + rw / 2 + 2.5), x1 = Math.min(S / 2 - 2, xb[a + 1] - rw / 2 - 2.5);
    const z0 = Math.max(-S / 2 + 2, zb[b] + rw / 2 + 2.5), z1 = Math.min(zEnd - 2, zb[b + 1] - rw / 2 - 2.5);
    if (x1 - x0 < 10 || z1 - z0 < 10) continue;
    const blk = { x0, x1, z0, z1, kind: '' };
    if (mtype === 'basedef' && x0 < 58 && x1 > -58 && z0 < 58 && z1 > -58) { if (x0 > -62 && x1 < 62 && z0 > -62 && z1 < 62) continue; W.lots.push(blk); continue; }
    const r = R();
    if (theme === 'suburb') {
      if (r < .14) { park(blk); }
      else if (r < .24) { lot(blk, 'parking'); }
      else if (r < .3 && (x1 - x0) > 34) { bigBuilding(blk, rnd(7, 10), 1); }
      else houses(blk);
    } else if (theme === 'harbor') {
      if (r < .22) containers(blk);
      else if (r < .34) tanks(blk);
      else if (r < .42) lot(blk, 'yard');
      else warehouses(blk);
    } else {
      if (r < .1) park(blk);
      else if (r < .17) lot(blk, 'plaza');
      else towers(blk);
    }
  }
  function park(b) {
    b.kind = 'park'; g.fillStyle = shade(.3); g.fillRect(toPx(b.x0), toPx(b.z0), (b.x1 - b.x0) / S * TS, (b.z1 - b.z0) / S * TS);
    const n = Math.floor((b.x1 - b.x0) * (b.z1 - b.z0) / 70);
    for (let i = 0; i < n; i++) tree(rnd(b.x0 + 2, b.x1 - 2), rnd(b.z0 + 2, b.z1 - 2));
    W.lots.push(b);
  }
  function lot(b, kind) {
    b.kind = kind; g.fillStyle = shade(kind === 'plaza' ? .52 : .56); g.fillRect(toPx(b.x0), toPx(b.z0), (b.x1 - b.x0) / S * TS, (b.z1 - b.z0) / S * TS);
    if (kind === 'parking') { g.fillStyle = shade(.66); for (let x = b.x0 + 3; x < b.x1 - 3; x += 3) { g.fillRect(toPx(x), toPx(b.z0 + 2), 1, 5 / S * TS); g.fillRect(toPx(x), toPx(b.z1 - 7), 1, 5 / S * TS); } for (let x = b.x0 + 4; x < b.x1 - 4; x += 3) if (R() < .45) car(x, b.z0 + 4.5, 1.57 + rnd(-.1, .1)); }
    if (kind === 'yard') { for (let i = 0; i < 4; i++) { const x = rnd(b.x0 + 5, b.x1 - 5), z = rnd(b.z0 + 5, b.z1 - 5); gb.box(x, 0, z, rnd(2, 4), rnd(1, 2.4), rnd(2, 4), rnd(0, 3), .26, .3); } }
    if (kind === 'plaza') { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; gb.cyl(x, 0, z, 4, .8, .3, 12); for (let i = 0; i < 6; i++) tree(rnd(b.x0 + 2, b.x1 - 2), rnd(b.z0 + 2, b.z1 - 2)); }
    W.lots.push(b);
  }
  function tree(x, z) { const h = rnd(4, 8); gb.box(x, 0, z, .5, h * .5, .5, 0, .28, .28); gb.blob(x, h * .55, z, rnd(1.8, 3.2), rnd(.2, .27), 0, .9); }
  function car(x, z, ry, burnt) {
    const h = burnt ? .18 : rnd(.22, .3);
    gb.box(x, .3, z, 1.8, .8, 4.2, ry, h, h + .02); gb.box(x - Math.sin(ry) * .3, 1.1, z - Math.cos(ry) * .3, 1.6, .6, 2.2, ry, h - .02, h);
    const i = cellOf(x, z); if (i >= 0) W.blk[i] = 1; W.boxes.push([x - 1.3, x + 1.3, z - 1.3, z + 1.3, 1.6]);
  }
  function houses(b) {
    b.kind = 'houses';
    const lw = rnd(13, 17), ld = (b.z1 - b.z0) / 2;
    for (let x = b.x0; x + lw <= b.x1 + .1; x += lw) for (let side = 0; side < 2; side++) {
      const z0 = side ? b.z0 + ld : b.z0, z1 = side ? b.z1 : b.z0 + ld;
      if (z1 - z0 < 9) continue;
      const hx = rnd(7, Math.min(11, lw - 3)), hz = rnd(7, Math.min(10, z1 - z0 - 3)), cxh = x + lw / 2, czh = side ? z1 - hz / 2 - 1.5 : z0 + hz / 2 + 1.5;
      const wh = rnd(3.2, 6.2), warm = R() < .18 ? .08 : 0;
      gb.box(cxh, 0, czh, hx, wh, hz, 0, .25 + warm, .27, 1); { const rot = R() < .5; gb.gable(cxh, wh, czh, rot ? hz : hx, rot ? hx : hz, rnd(1.8, 3), rot ? 1.5708 : 0, .25 + warm * .6); } // 回した屋根は幅と奥行きを入れ替える(ずれていた)
      if (R() < .3) gb.box(cxh + hx * .25, wh + 1, czh, .6, 2, .6, 0, .5, .5); // 煙突
      solid(cxh - hx / 2, czh - hz / 2, cxh + hx / 2, czh + hz / 2, wh, wh + 1.5); W.bld.push({ x0: cxh - hx / 2, x1: cxh + hx / 2, z0: czh - hz / 2, z1: czh + hz / 2, h: wh });
      // 庭木と塀
      if (R() < .7) tree(x + rnd(2, lw - 2), side ? z0 + rnd(1.5, 3) : z1 - rnd(1.5, 3));
      gb.box(x + lw / 2, 0, side ? z1 - .1 : z0 + .1, lw, 1.1, .2, 0, .26, .3);
      if (R() < .2) car(cxh + rnd(-2, 2), side ? z0 + 2.4 : z1 - 2.4, 1.57);
      W.lots.push({ x0: x, x1: x + lw, z0, z1, kind: 'yard' });
    }
  }
  function bigBuilding(b, h, win) {
    b.kind = 'big';
    const x0 = b.x0 + 2, x1 = b.x1 - 2, z0 = b.z0 + 2, z1 = b.z1 - 2;
    gb.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, 0, .24, .27, win); roofStuff((x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0, z1 - z0);
    solid(x0, z0, x1, z1, h, h + 1.5); W.bld.push({ x0, x1, z0, z1, h });
  }
  function roofStuff(x, h, z, sx, sz) {
    gb.box(x, h, z - sz / 2 + .3, sx, .8, .6, 0, .24, .3); gb.box(x, h, z + sz / 2 - .3, sx, .8, .6, 0, .24, .3);
    gb.box(x - sx / 2 + .3, h, z, .6, .8, sz, 0, .24, .3); gb.box(x + sx / 2 - .3, h, z, .6, .8, sz, 0, .24, .3);
    const n = Math.floor(sx * sz / 120);
    for (let i = 0; i < n; i++) { const hot = R() < .5; gb.box(x + rnd(-sx / 2 + 2, sx / 2 - 2), h, z + rnd(-sz / 2 + 2, sz / 2 - 2), rnd(1.2, 2.5), rnd(.8, 1.6), rnd(1.2, 2.5), 0, hot ? .58 : .3, hot ? .7 : .32); }
  }
  function warehouses(b) {
    b.kind = 'ware';
    const w = b.x1 - b.x0, d = b.z1 - b.z0, two = w > 48;
    const parts = two ? [[b.x0, b.x0 + w / 2 - 2], [b.x0 + w / 2 + 2, b.x1]] : [[b.x0, b.x1]];
    for (const [a0, a1] of parts) {
      const h = rnd(8, 13), zz0 = b.z0 + 3, zz1 = b.z1 - rnd(5, 10);
      gb.box((a0 + a1) / 2, 0, (zz0 + zz1) / 2, a1 - a0 - 2, h, zz1 - zz0, 0, .22, .25, 0);
      gb.gable((a0 + a1) / 2, h, (zz0 + zz1) / 2, zz1 - zz0, a1 - a0 - 2, 2, 1.5708, .25);
      for (let x = a0 + 4; x < a1 - 4; x += 6) gb.box(x, h + 1, (zz0 + zz1) / 2, .9, .6, .9, 0, .62, .62);
      solid(a0 + 1, zz0, a1 - 1, zz1, h, h + 1.5); W.bld.push({ x0: a0 + 1, x1: a1 - 1, z0: zz0, z1: zz1, h });
      if (R() < .6) { const x = rnd(a0 + 3, a1 - 3); truckStatic(x, zz1 + 3); }
    }
    W.lots.push({ x0: b.x0, x1: b.x1, z0: b.z1 - 4, z1: b.z1, kind: 'apron' });
  }
  function truckStatic(x, z) { gb.box(x, .4, z, 2.4, 2.6, 7, 0, .24, .26); gb.box(x, .4, z - 4.6, 2.4, 2, 2.2, 0, .3, .3); solid(x - 1.2, z - 5.7, x + 1.2, z + 3.5, 3); }
  function containers(b) {
    b.kind = 'cont'; g.fillStyle = shade(.5); g.fillRect(toPx(b.x0), toPx(b.z0), (b.x1 - b.x0) / S * TS, (b.z1 - b.z0) / S * TS);
    for (let x = b.x0 + 2; x < b.x1 - 13; x += 14) for (let z = b.z0 + 2; z < b.z1 - 3; z += 5.5) {
      if (R() < .22) continue;
      const st = 1 + Math.floor(R() * 3);
      for (let s = 0; s < st; s++) gb.box(x + 6, s * 2.6, z + 1.25, 12, 2.6, 2.45, 0, rnd(.19, .27), rnd(.24, .3));
      solid(x, z, x + 12, z + 2.5, st * 2.6);
    }
    W.lots.push(b);
  }
  function tanks(b) {
    b.kind = 'tank'; const r = Math.min(b.x1 - b.x0, b.z1 - b.z0) / 2 - 3;
    const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, h = rnd(8, 14);
    gb.cyl(x, 0, z, r, h, .2, 16, .23); solid(x - r * .85, z - r * .85, x + r * .85, z + r * .85, h);
    gb.box(x, 0, b.z0 + 1, b.x1 - b.x0, 1.5, .3, 0, .26, .3);
    W.lots.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z0 + 3, kind: 'apron' });
  }
  function towers(b) {
    b.kind = 'towers';
    const w = b.x1 - b.x0, d = b.z1 - b.z0, nx = Math.max(1, Math.round(w / 20)), nz = Math.max(1, Math.round(d / 20));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (nx > 1 && nz > 1 && i > 0 && i < nx - 1 && j > 0 && j < nz - 1) continue;
      if (R() < .1) continue;
      const a0 = b.x0 + w * i / nx + .5, a1 = b.x0 + w * (i + 1) / nx - .5, c0 = b.z0 + d * j / nz + .5, c1 = b.z0 + d * (j + 1) / nz - .5;
      const h = R() < .1 ? rnd(24, 34) : rnd(8, 18), warm = R() < .2 ? .06 : 0;
      gb.box((a0 + a1) / 2, 0, (c0 + c1) / 2, a1 - a0, h, c1 - c0, 0, .23 + warm, .27, 1); roofStuff((a0 + a1) / 2, h, (c0 + c1) / 2, a1 - a0, c1 - c0);
      solid(a0, c0, a1, c1, h, h + 1.5); W.bld.push({ x0: a0, x1: a1, z0: c0, z1: c1, h });
    }
  }
  function crane(gb, x, z, rnd) {
    for (const dx of [-4, 4]) for (const dz of [-3, 3]) gb.box(x + dx, 0, z + dz, .8, 22, .8, 0, .24, .24);
    gb.box(x, 22, z, 10, 2.5, 8, 0, .25, .3); gb.box(x, 24.5, z + 10, 2, 1.6, 50, 0, .24, .27);
    W.boxes.push([x - 5, x + 5, z - 4, z + 4, 26]);
  }
  // 放置車両(道の上)
  for (let i = 0; i < (theme === 'city' ? 26 : 16); i++) {
    const onX = R() < .5, rr = onX ? xs[Math.floor(R() * xs.length)] : zs[Math.floor(R() * zs.length)];
    const along = rnd(-S / 2 + 15, (onX ? zEnd : S / 2) - 15), off = (R() < .5 ? -1 : 1) * rnd(1.5, rw / 2 - 1.2);
    const x = onX ? rr + off : along, z = onX ? along : rr + off;
    if (W.inter.some(p => Math.abs(p.x - x) < 9 && Math.abs(p.z - z) < 9)) continue;
    if (mtype === 'basedef' && Math.abs(x) < 62 && Math.abs(z) < 62) continue;
    car(x, z, onX ? rnd(-.3, .3) : 1.57 + rnd(-.3, .3), R() < .3);
    // 道は塞がない(車の格子だけ塞ぐ)
  }
  if (mtype === 'basedef') { g.fillStyle = shade(.52); g.fillRect(toPx(-46), toPx(-46), 92 / S * TS, 92 / S * TS); g.fillStyle = shade(.6); for (let k = -42; k <= 42; k += 6) { g.fillRect(toPx(k), toPx(-46), 1, 92 / S * TS); g.fillRect(toPx(-46), toPx(k), 92 / S * TS, 1); } }
  // 区域外の街並み(装飾・判定なし)
  for (let i = 0; i < 260; i++) {
    const a = R() * 6.283, rr = rnd(S / 2 + 20, S / 2 + 420); const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (theme === 'harbor' && z > water) continue;
    if (Math.abs(x) < S / 2 + 22 && Math.abs(z) < S / 2 + 22) continue; // 区域内の道に食い込まない
    if (R() < .4) tree(x, z); else { const sx = rnd(8, theme === 'city' ? 26 : 14), sz = rnd(8, 18), h = theme === 'city' ? rnd(8, 30) : rnd(3, 9); gb.box(x, 0, z, sx, h, sz, 0, .24, .27, theme === 'city' ? 1 : 0); }
  }
  // 地面
  const stTex = new THREE.CanvasTexture(cv); stTex.magFilter = THREE.LinearFilter; stTex.minFilter = THREE.LinearMipmapLinearFilter; stTex.anisotropy = 4;
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(S * 5, S * 5).rotateX(-Math.PI / 2), groundMat(stTex, dynTex, S));
  scene.add(gm); built.push(gm);
  const city = new THREE.Mesh(gb.geom(), staticMat()); scene.add(city); built.push(city);
  W.cityMesh = city;
  W.water = water;
  // 交差点で区域内のもの
  W.inter = W.inter.filter(p => Math.abs(p.x) < S / 2 - 8 && Math.abs(p.z) < S / 2 - 8);
  clearDyn();
  return W;
}
W.bld = [];
export function resetBld() { W.bld = []; }
// 経路: 道を好むダイクストラ(格子)
export function findPath(ax, az, bx, bz) {
  const s = cellOf(ax, az), e = cellOf(bx, bz); if (s < 0 || e < 0) return [];
  const dist = new Float32Array(N * N).fill(1e9), prev = new Int32Array(N * N).fill(-1);
  const heap = [[0, s]]; dist[s] = 0;
  const push = (d, i) => { heap.push([d, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (; ;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  while (heap.length) {
    const [d, i] = pop(); if (d > dist[i]) continue; if (i === e) break;
    const x = i % N, z = (i / N) | 0;
    for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + ox, nz = z + oz; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
      const j = nz * N + nx; if (W.blk[j]) continue;
      const nd = d + (W.road[j] ? 1 : 4); if (nd < dist[j]) { dist[j] = nd; prev[j] = i; push(nd, j); }
    }
  }
  const out = []; let k = e; if (prev[k] < 0 && k !== s) return [];
  while (k >= 0) { out.push({ x: cx(k), z: cz(k) }); k = prev[k]; }
  out.reverse();
  // 間引き(直線の点を除く)
  const simp = [out[0]];
  for (let i = 1; i < out.length - 1; i++) { const a = simp[simp.length - 1], b = out[i], c = out[i + 1]; if (Math.abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)) > .01) simp.push(b); }
  simp.push(out[out.length - 1]);
  return simp;
}
export function resizeView(w, h, pr) { renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
export { U };
