// 地形・ステージ生成・当たり判定
import * as THREE from 'three';
import { makeNoise, mulberry, clamp, lerp, smooth, TAU } from './util.js';
import { G } from './state.js';

export const THEMES = [
  { id: 'rust', name: '赤錆の荒野', en: 'RUST FLATS', sub: '錆びた台地と風の音',
    sky: [0xf6b27a, 0xffe2b8], fog: 0xe8b58c, fogD: .0062, sun: 0xfff0d8, sunI: 2.2, amb: 0x8a6a5a, ambI: 1.3,
    g: [0xc8734a, 0xd99863, 0xb85a3c, 0x8e4a34], cliffCol: 0x9a4c34, terr: 1.0, hill: 22, step: 9, water: null,
    props: ['rock', 'arch', 'spire', 'bone'], music: 0 },
  { id: 'swamp', name: '霧の湿原', en: 'MIST FEN', sub: '巨大な茸と淀んだ水',
    sky: [0x6a8a8a, 0xbcd6c8], fog: 0x9cb8b0, fogD: .0105, sun: 0xe8fff0, sunI: 1.5, amb: 0x6a8a90, ambI: 1.7,
    g: [0x4e6e48, 0x6f8a52, 0x3e5a4a, 0x55604a], cliffCol: 0x4a5244, terr: .55, hill: 14, step: 6, water: { y: 1.2, col: 0x3a6a62, op: .82 },
    props: ['shroom', 'reed', 'rock', 'log'], music: 1 },
  { id: 'frost', name: '凍てる基地跡', en: 'FROST OUTPOST', sub: '雪に埋もれた誰かの前線基地',
    sky: [0x8aa6c8, 0xe6f0fa], fog: 0xd2e0ee, fogD: .0075, sun: 0xffffff, sunI: 2.0, amb: 0x8ea8c8, ambI: 1.5,
    g: [0xe8eef6, 0xc8d6e6, 0xa8b8cc, 0x7a8aa0], cliffCol: 0x6a7a90, terr: .8, hill: 20, step: 8, water: null,
    props: ['bunker', 'tower', 'pine', 'rock', 'wall'], music: 2 },
  { id: 'sulfur', name: '硫黄の火口', en: 'SULFUR CALDERA', sub: '煮え立つ溶岩と黄色い煙',
    sky: [0x5a2020, 0xe87838], fog: 0x9a4a2a, fogD: .0075, sun: 0xffc080, sunI: 2.4, amb: 0xa05a40, ambI: 2.0,
    g: [0x5a4a46, 0x7a6450, 0x443a3a, 0xd8c040], cliffCol: 0x2c2224, terr: 1.1, hill: 26, step: 10, lava: { y: 2.0, col: 0xff5a10 },
    props: ['obsidian', 'vent', 'rock', 'crystal'], music: 3 },
  { id: 'sky', name: '浮島の庭', en: 'SKY GARDEN', sub: '雲の上に散らばる古い庭',
    sky: [0x5a8ae8, 0xf0e8ff], fog: 0xdce0f6, fogD: .0055, sun: 0xfff6e8, sunI: 2.2, amb: 0x9aa0d0, ambI: 1.5,
    g: [0x7ac06a, 0x9ad07a, 0xd8c8a0, 0xa89888], cliffCol: 0x9a8a7a, terr: .8, hill: 16, step: 7, abyss: true,
    props: ['ruin', 'tree', 'pillar', 'rock'], music: 4 },
  { id: 'core', name: '星核', en: 'THE CORE', sub: '墜ちた星の心臓',
    sky: [0x0a0618, 0x40206a], fog: 0x2a1a48, fogD: .006, sun: 0xd0b0ff, sunI: 1.6, amb: 0x5a40a0, ambI: 1.6,
    g: [0x3a3050, 0x4a3a6a, 0x2a2240, 0x8a6ad8], cliffCol: 0x2a2040, terr: 0, hill: 0, step: 6, abyss: true, arena: true,
    props: ['crystal', 'pillar'], music: 5 },
];

const SIZE = 340, N = 170, CELL = SIZE / N, HALF = SIZE / 2;
export const WORLD = { SIZE, HALF };

export function buildStage(themeIdx, seed, scene) {
  const T = THEMES[themeIdx];
  const nz = makeNoise(seed), nz2 = makeNoise(seed + 77), rr = mulberry(seed * 3 + 1);
  const H = new Float32Array((N + 1) * (N + 1));
  const abyss = new Uint8Array((N + 1) * (N + 1));
  const W = { T, themeIdx, seed, H, abyss, obs: [], grid: new Map(), props: [], pads: [], spots: [], objs: [], waterY: T.water ? T.water.y : T.lava ? T.lava.y : -999, lava: !!T.lava };
  // 高さ場
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i * CELL - HALF, z = j * CELL - HALF;
    let h;
    const r = Math.hypot(x, z) / HALF;
    if (T.arena) {
      h = 4 + nz.fbm(x * .02, z * .02, 3) * 1.5;
      if (r > .55) h -= (r - .55) * 400;
      // 段
      const rings = r * HALF;
      if (rings > 40 && rings < 48) h += 3;
    } else {
      const s = .0065;
      let base = nz.fbm(x * s, z * s, 5) * T.hill * 1.6 + nz2.ridge(x * s * .7, z * s * .7, 3) * T.hill * .9 * T.terr;
      // 段丘(崖)を作る
      const st = T.step, q = base / st, fl = Math.floor(q), fr = q - fl;
      const ter = (fl + smooth(clamp((fr - .62) / .38, 0, 1))) * st;
      h = lerp(base, ter, .82 * T.terr);
      // 縁は山で囲う
      const edge = clamp((Math.max(Math.abs(x), Math.abs(z)) / HALF - .84) / .16, 0, 1);
      h += edge * edge * 60;

    }
    // 浮島の穴
    if (T.abyss && !T.arena) {
      const m = nz2.fbm(x * .011 + 9, z * .011 - 3, 3) + .22 - Math.max(0, r - .7) * 1.6;
      if (m < 0) { h = h - 6 + m * 260; abyss[j * (N + 1) + i] = 1; }
    }
    if (T.arena && r > .58) abyss[j * (N + 1) + i] = 1;
    H[j * (N + 1) + i] = h;
  }
  // 水・溶岩の高さは地形の低い方から決める
  if (T.water || T.lava) {
    const inner = [];
    for (let j = 0; j <= N; j += 2) for (let i = 0; i <= N; i += 2) { const x = i * CELL - HALF, z = j * CELL - HALF; if (Math.max(Math.abs(x), Math.abs(z)) < HALF * .8) inner.push(H[j * (N + 1) + i]); }
    inner.sort((a, b) => a - b);
    W.waterY = inner[Math.floor(inner.length * (T.water ? .24 : .16))] + .3;
    if (T.water) for (let k = 0; k < H.length; k++) H[k] = Math.max(H[k], W.waterY - 2.2);
  }
  W.h = (x, z) => heightAt(W, x, z);
  // 出発地点と転送門の候補: 平らで高い所
  W.isOpen = (x, z) => {
    const h = W.h(x, z);
    if (h < W.waterY + .4) return false;
    if (isAbyss(W, x, z)) return false;
    const e = 2.5, d = Math.abs(W.h(x + e, z) - h) + Math.abs(W.h(x - e, z) - h) + Math.abs(W.h(x, z + e) - h) + Math.abs(W.h(x, z - e) - h);
    return d < 3.2;
  };
  // 地点選び
  const tries = (fn, n = 400) => { for (let k = 0; k < n; k++) { const r = fn(k); if (r) return r; } return null; };
  const lim = HALF * (T.arena ? .4 : .72);
  W.randSpot = (minD = 0, from = null, maxD = 1e9, rnd = rr) => tries(() => {
    const x = (rnd() * 2 - 1) * lim, z = (rnd() * 2 - 1) * lim;
    if (!W.isOpen(x, z)) return null;
    if (from) { const d = Math.hypot(x - from.x, z - from.z); if (d < minD || d > maxD) return null; }
    return { x, z, y: W.h(x, z) };
  }, 600);
  if (T.arena) {
    W.start = { x: 0, z: -HALF * .38, y: 0 }; W.start.y = W.h(W.start.x, W.start.z);
    W.tpPos = { x: 0, z: 0, y: W.h(0, 0) };
  } else {
    W.start = W.randSpot() || { x: 0, z: 0, y: W.h(0, 0) };
    W.tpPos = W.randSpot(120, W.start) || W.randSpot(70, W.start) || W.randSpot();
  }
  flatten(W, W.start.x, W.start.z, 9);
  flatten(W, W.tpPos.x, W.tpPos.z, 14);
  W.start.y = W.h(W.start.x, W.start.z); W.tpPos.y = W.h(W.tpPos.x, W.tpPos.z);

  if (!G.sim) buildMeshes(W, scene, rr);
  placeProps(W, rr, scene);
  if (!G.sim) placeDetail(W, mulberry(seed + 99), scene);
  placePads(W, rr, scene);
  return W;
}
function flatten(W, cx, cz, rad) {
  const ci = Math.round((cx + HALF) / CELL), cj = Math.round((cz + HALF) / CELL), R = Math.ceil(rad / CELL) + 2;
  const target = W.h(cx, cz);
  for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
    if (i < 0 || j < 0 || i > N || j > N) continue;
    const x = i * CELL - HALF, z = j * CELL - HALF, d = Math.hypot(x - cx, z - cz);
    const k = clamp(1 - (d - rad) / 6, 0, 1);
    const id = j * (N + 1) + i;
    W.H[id] = lerp(W.H[id], target, smooth(k));
    if (k > .5) W.abyss[id] = 0;
  }
}
export function heightAt(W, x, z) {
  const fx = (x + HALF) / CELL, fz = (z + HALF) / CELL;
  let i = Math.floor(fx), j = Math.floor(fz);
  if (i < 0) i = 0; if (j < 0) j = 0; if (i >= N) i = N - 1; if (j >= N) j = N - 1;
  const u = clamp(fx - i, 0, 1), v = clamp(fz - j, 0, 1), H = W.H, S = N + 1;
  const a = H[j * S + i], b = H[j * S + i + 1], c = H[(j + 1) * S + i], d = H[(j + 1) * S + i + 1];
  // 三角形分割に合わせる(PlaneGeometryの分割: a-c-b / c-d-b)
  if (u + v <= 1) return a + (b - a) * u + (c - a) * v;
  return d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export function isAbyss(W, x, z) {
  const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL);
  if (i < 0 || j < 0 || i > N || j > N) return true;
  return W.abyss[j * (N + 1) + i] === 1;
}
export function normalAt(W, x, z, out) {
  const e = 1;
  out.set(W.h(x - e, z) - W.h(x + e, z), 2 * e, W.h(x, z - e) - W.h(x, z + e)).normalize();
  return out;
}

// ---- 障害物(円柱/箱) ----
export function addObs(W, o) {
  W.obs.push(o);
  const r = o.r || Math.max(o.hx, o.hz) * 1.42;
  const x0 = Math.floor((o.x - r) / 8), x1 = Math.floor((o.x + r) / 8), z0 = Math.floor((o.z - r) / 8), z1 = Math.floor((o.z + r) / 8);
  for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const k = a * 1000 + b; let l = W.grid.get(k); if (!l) W.grid.set(k, l = []); l.push(o); }
}
const _near = [];
export function obsNear(W, x, z) {
  _near.length = 0;
  const l = W.grid.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8));
  if (l) for (const o of l) _near.push(o);
  return _near;
}
// 物の上面の高さ(丸い岩やきのこの傘は中央が高い丸屋根)
export function surfAt(o, x, z) {
  if (!o.dome) return o.top;
  const d = Math.min(Math.hypot(x - o.x, z - o.z), o.r), q = d / o.sr;
  return o.cy + o.ry * Math.sqrt(Math.max(0, 1 - q * q));
}
// 足元の高さ(障害物の上に立てる)
export function groundAt(W, x, z, y = 1e9) {
  let g = W.h(x, z);
  const l = W.grid.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8));
  if (l) for (const o of l) {
    if (o.top < g) continue;
    if (insideObs(o, x, z, -.1)) { const sf = surfAt(o, x, z); if (sf > g && sf <= y + .7) g = sf; }
  }
  return g;
}
function insideObs(o, x, z, pad) {
  if (o.r) { const dx = x - o.x, dz = z - o.z, r = o.r + pad; return dx * dx + dz * dz < r * r; }
  return Math.abs(x - o.x) < o.hx + pad && Math.abs(z - o.z) < o.hz + pad;
}
// 横方向の押し出し。p={x,y,z}, rad
let _stamp = 1;
export function pushOut(W, p, rad, h = 1.8) {
  // 体の円が重なる全ての格子を見る(大きな体が隣の格子の物を抜けないように)
  const st = ++_stamp;
  const x0 = Math.floor((p.x - rad) / 8), x1 = Math.floor((p.x + rad) / 8), z0 = Math.floor((p.z - rad) / 8), z1 = Math.floor((p.z + rad) / 8);
  let hit = false;
  for (let pass = 0; pass < 2; pass++) {
    let any = false;
    for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) {
      const l = W.grid.get(a * 1000 + b);
      if (!l) continue;
      for (const o of l) {
        if (o._st === st + pass * .5) continue; o._st = st + pass * .5;
        if (p.y >= (o.dome ? surfAt(o, p.x, p.z) : o.top) - .45 || p.y + h < o.bot) continue;
        if (o.r) {
          const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = o.r + rad;
          if (d < m) { if (d > 1e-4) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; } else p.x = o.x + m; any = true; }
        } else {
          const dx = p.x - o.x, dz = p.z - o.z, ox = o.hx + rad - Math.abs(dx), oz = o.hz + rad - Math.abs(dz);
          if (ox > 0 && oz > 0) { if (ox < oz) p.x += (Math.sign(dx) || 1) * ox; else p.z += (Math.sign(dz) || 1) * oz; any = true; }
        }
      }
    }
    if (!any) break; hit = true;
  }
  return hit;
}
// 光線: 地形と障害物。戻り値 距離(なければ maxD)
export function rayWorld(W, ox, oy, oz, dx, dy, dz, maxD) {
  let best = maxD;
  // 障害物(通る格子を粗く)
  const seen = new Set();
  const stepC = 6;
  for (let t = 0; t <= Math.min(maxD, 160) + stepC; t += stepC) {
    const x = ox + dx * t, z = oz + dz * t;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const l = W.grid.get((Math.floor(x / 8) + a) * 1000 + Math.floor(z / 8) + b);
      if (!l) continue;
      for (const o of l) {
        if (seen.has(o)) continue; seen.add(o);
        const tt = rayObs(o, ox, oy, oz, dx, dy, dz);
        if (tt >= 0 && tt < best) best = tt;
      }
    }
  }
  // 地形
  let prev = 0, step = .7;
  for (let t = 0; t < best; t += step) {
    const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
    if (y < W.h(x, z)) {
      // 二分で詰める
      let a = prev, b = t;
      for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (oy + dy * m < W.h(ox + dx * m, oz + dz * m)) b = m; else a = m; }
      return Math.min(best, a);
    }
    prev = t;
    step = Math.min(2.5, .7 + t * .02);
  }
  return best;
}
function rayObs(o, ox, oy, oz, dx, dy, dz) {
  if (o.dome) {
    // 楕円体(横 sr・縦 ry)。傘や噴気口は上半分だけ
    const fx = (ox - o.x) / o.sr, fy = (oy - o.cy) / o.ry, fz = (oz - o.z) / o.sr, ex = dx / o.sr, ey = dy / o.ry, ez = dz / o.sr;
    const a = ex * ex + ey * ey + ez * ez, b = 2 * (fx * ex + fy * ey + fz * ez), c = fx * fx + fy * fy + fz * fz - 1;
    const disc = b * b - 4 * a * c; if (disc < 0) return -1;
    const sq = Math.sqrt(disc), t0 = (-b - sq) / (2 * a), t1 = (-b + sq) / (2 * a);
    if (!o.half) return c < 0 ? 0 : t0 >= 0 ? t0 : -1;
    if (c < 0 && oy >= o.cy) return 0;
    if (t0 >= 0 && oy + dy * t0 >= o.cy - .05) return t0;
    // 平らな底面を下から抜けるとき
    if (dy > 0 && oy < o.cy) { const tp = (o.cy - oy) / dy; if (tp >= 0 && tp >= t0 && tp <= t1) return tp; }
    return -1;
  }
  if (o.r) {
    const fx = ox - o.x, fz = oz - o.z;
    const a = dx * dx + dz * dz, b = 2 * (fx * dx + fz * dz), c = fx * fx + fz * fz - o.r * o.r;
    if (c < 0) { // 中から
      if (oy > o.top || oy < o.bot) { const t = dy !== 0 ? ((dy > 0 ? o.bot : o.top) - oy) / dy : -1; if (t > 0) { const x = ox + dx * t - o.x, z = oz + dz * t - o.z; if (x * x + z * z < o.r * o.r) return t; } return -1; }
      return 0;
    }
    if (a < 1e-9) return -1;
    const disc = b * b - 4 * a * c; if (disc < 0) return -1;
    const t = (-b - Math.sqrt(disc)) / (2 * a); if (t < 0) return -1;
    const y = oy + dy * t;
    if (y >= o.bot && y <= o.top) return t;
    // 上面
    if (dy < 0 && oy > o.top) { const tt = (o.top - oy) / dy; const x = ox + dx * tt - o.x, z = oz + dz * tt - o.z; if (x * x + z * z < o.r * o.r) return tt; }
    return -1;
  }
  let tmin = 0, tmax = 1e9;
  const sl = (o0, d, lo, hi) => {
    if (Math.abs(d) < 1e-9) return o0 >= lo && o0 <= hi;
    let t1 = (lo - o0) / d, t2 = (hi - o0) / d; if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); return tmin <= tmax;
  };
  if (!sl(ox, dx, o.x - o.hx, o.x + o.hx)) return -1;
  if (!sl(oz, dz, o.z - o.hz, o.z + o.hz)) return -1;
  if (!sl(oy, dy, o.bot, o.top)) return -1;
  return tmin;
}

// ---- 描画 ----
function buildMeshes(W, scene, rr) {
  const T = W.T;
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, N, N);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, cols = new Float32Array(pos.count * 3);
  const c = new THREE.Color(), c2 = new THREE.Color(), nrm = new THREE.Vector3();
  const nz = makeNoise(W.seed + 5);
  const g0 = new THREE.Color(T.g[0]), g1 = new THREE.Color(T.g[1]), g2 = new THREE.Color(T.g[2]), g3 = new THREE.Color(T.g[3]), cl = new THREE.Color(T.cliffCol);
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k), z = pos.getZ(k);
    // PlaneGeometry の並びは (i, j) と一致: 行は z
    const i = k % (N + 1), j = Math.floor(k / (N + 1));
    const h = W.H[j * (N + 1) + i];
    pos.setY(k, h);
    normalAt(W, x, z, nrm);
    const n = nz.fbm(x * .05, z * .05, 3) * .5 + .5;
    c.copy(g0).lerp(g1, clamp(n, 0, 1));
    const hn = clamp((h - 0) / 40, 0, 1);
    c.lerp(g2, hn * .6);
    if (T.id === 'frost') { c.lerp(g0, clamp(nrm.y * 1.4 - .4, 0, 1)); }
    if (T.id === 'sulfur') { const s = nz.fbm(x * .02 + 4, z * .02, 2); if (s > .25) c.lerp(g3, clamp((s - .25) * 3, 0, .8)); }
    const steep = clamp((.86 - nrm.y) * 4, 0, 1);
    c2.copy(cl).multiplyScalar(.85 + n * .3);
    c.lerp(c2, steep);
    if (W.waterY > -100 && h < W.waterY + .6) c.lerp(g3, .5);
    if (W.abyss[j * (N + 1) + i]) c.lerp(cl, .7).multiplyScalar(.7);
    cols[k * 3] = c.r; cols[k * 3 + 1] = c.g; cols[k * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  scene.add(mesh); W.objs.push(mesh);
  if (T.water) {
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), new THREE.MeshLambertMaterial({ color: T.water.col, transparent: true, opacity: T.water.op }));
    wm.rotation.x = -Math.PI / 2; wm.position.y = W.waterY; scene.add(wm); W.objs.push(wm); W.waterMesh = wm;
  }
  if (T.lava) {
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE, 40, 40), new THREE.MeshBasicMaterial({ color: T.lava.col }));
    lm.rotation.x = -Math.PI / 2; lm.position.y = W.waterY; scene.add(lm); W.objs.push(lm); W.lavaMesh = lm;
  }
  if (T.abyss) {
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(SIZE * 4, SIZE * 4), new THREE.MeshBasicMaterial({ color: T.arena ? 0x2a1050 : 0xf4f0ff, transparent: true, opacity: .9, fog: true }));
    cm.rotation.x = -Math.PI / 2; cm.position.y = -60; scene.add(cm); W.objs.push(cm);
  }
}

// 小物と障害物
const PROTO = {};
function proto(kind) {
  if (PROTO[kind]) return PROTO[kind];
  let g;
  const ico = (r, d, j = .25, s = 1) => { const q = new THREE.IcosahedronGeometry(r, d); const p = q.attributes.position; const r2 = mulberry(r * 99 + d); for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) * (1 + (r2() - .5) * j), p.getY(i) * (1 + (r2() - .5) * j) * s, p.getZ(i) * (1 + (r2() - .5) * j)); } q.computeVertexNormals(); return q; };
  switch (kind) {
    case 'rock': g = ico(1, 1, .45, .7); break;
    case 'spire': g = new THREE.CylinderGeometry(.5, 1.2, 1, 6, 3); g.translate(0, .5, 0); break;
    case 'pillar': g = new THREE.CylinderGeometry(.85, 1, 1, 8); g.translate(0, .5, 0); break;
    case 'box': g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, .5, 0); break;
    case 'cone': g = new THREE.ConeGeometry(1, 1, 7); g.translate(0, .5, 0); break;
    case 'cyl': g = new THREE.CylinderGeometry(1, 1, 1, 9); g.translate(0, .5, 0); break;
    case 'cap': g = new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2); g.scale(1, .55, 1); break;
    case 'crystal': g = new THREE.OctahedronGeometry(1, 0); g.scale(.45, 1.4, .45); g.translate(0, 1, 0); break;
    case 'torus': g = new THREE.TorusGeometry(1, .22, 6, 14, Math.PI); break;
    case 'rib': g = new THREE.TorusGeometry(1, .07, 5, 12, Math.PI); break;
    case 'blade': g = new THREE.ConeGeometry(.12, 1, 3); g.translate(0, .5, 0); break;
  }
  return PROTO[kind] = g;
}
function placeProps(W, rr, scene) {
  const T = W.T, inst = new Map();
  const put = (kind, x, y, z, sx, sy, sz, ry, col, emiss = 0) => {
    let L = inst.get(kind + emiss); if (!L) inst.set(kind + emiss, L = { kind, em: emiss, list: [] });
    L.list.push({ x, y, z, sx, sy, sz, ry, col });
  };
  const near = (x, z, p, r) => Math.hypot(x - p.x, z - p.z) < r;
  const okP = (x, z, r = 12) => !near(x, z, W.start, r) && !near(x, z, W.tpPos, r + 10);
  const cnt = T.arena ? 40 : 170;
  for (let k = 0; k < cnt; k++) {
    const x = (rr() * 2 - 1) * HALF * .9, z = (rr() * 2 - 1) * HALF * .9;
    if (!okP(x, z)) continue;
    if (isAbyss(W, x, z)) continue;
    const y = W.h(x, z);
    if (W.waterY > -100 && y < W.waterY - .3 && T.id !== 'swamp') continue;
    const kind = T.props[Math.floor(rr() * T.props.length)];
    const ry = rr() * TAU;
    const tint = (hex, v = .12) => { const c = new THREE.Color(hex); c.offsetHSL((rr() - .5) * .03, 0, (rr() - .5) * v); return c; };
    switch (kind) {
      case 'rock': { const s = 1.2 + rr() * 3.5; put('rock', x, y - s * .2, z, s, s, s, ry, tint(T.cliffCol)); addObs(W, { x, z, r: s * .8, bot: y - 2, top: y + s * .5, dome: 1, cy: y - s * .2, ry: s * .7, sr: s * .98 }); break; }
      case 'arch': { if (rr() < .5) break; const s = 6 + rr() * 6; put('torus', x, y - 1, z, s, s * 1.2, s * .9, ry, tint(T.cliffCol));
        const dx = Math.cos(ry) * s, dz = -Math.sin(ry) * s; addObs(W, { x: x + dx, z: z + dz, r: 1.4 * s / 6, bot: y - 2, top: y + 2 }); addObs(W, { x: x - dx, z: z - dz, r: 1.4 * s / 6, bot: y - 2, top: y + 2 }); break; }
      case 'spire': { const h = 8 + rr() * 16, r = 1.6 + rr() * 2; put('spire', x, y - 1, z, r, h, r, ry, tint(T.cliffCol)); addObs(W, { x, z, r: r * .9, bot: y - 2, top: y + h - 1 }); break; }
      case 'bone': { // 巨大な生き物の肋骨
        const s2 = 3 + rr() * 3, dx = Math.cos(ry), dz = -Math.sin(ry);
        for (let i = 0; i < 5; i++) { const cx = x + dx * (i - 2) * s2 * .55, cz = z + dz * (i - 2) * s2 * .55, sx = s2 * (1 - Math.abs(i - 2) * .12); put('rib', cx, y - .6, cz, sx, s2 * 1.3 * (1 - Math.abs(i - 2) * .12), s2, ry + Math.PI / 2, tint(0xe8dcc4, .05)); for (const sg of [-1, 1]) addObs(W, { x: cx - sg * sx * Math.sin(ry), z: cz - sg * sx * Math.cos(ry), r: .35, bot: y - 2, top: y + 2.2 }); }
        put('box', x, y - .25, z, .5, .5, s2 * 2.8, ry + Math.PI / 2, tint(0xd8ccb4, .05)); break; }
      case 'shroom': { const h = 4 + rr() * 10, r = 3 + h * .45; put('cyl', x, y - .5, z, .5 + h * .05, h, .5 + h * .05, ry, tint(0xd8d0b8)); put('cap', x, y + h - .6, z, r, r, r, ry, tint(rr() < .5 ? 0xa04878 : 0x4a8aa8), 0);
        addObs(W, { x, z, r: .6 + h * .05, bot: y - 2, top: y + h - .8 }); addObs(W, { x, z, r: r * .9, bot: y + h - 1.4, top: y + h - .6 + r * .55, dome: 1, half: 1, cy: y + h - .6, ry: r * .55, sr: r }); break; }
      case 'reed': { for (let i = 0; i < 7; i++) put('blade', x + (rr() - .5) * 4, y - .2, z + (rr() - .5) * 4, 1, 1.5 + rr() * 2, 1, rr() * TAU, tint(0x8a9a5a)); break; }
      case 'log': { put('cyl', x, y + .5, z, .7, 7, .7, ry, tint(0x5a4a3a)); addObs(W, { x, z, r: .8, bot: y - 2, top: y + 7.3 }); break; }
      case 'bunker': { const w = 4 + rr() * 5, d = 4 + rr() * 5, h = 2.5 + rr() * 2; put('box', x, y - .5, z, w * 2, h + .5, d * 2, 0, tint(0x8a8f96, .08)); addObs(W, { x, z, hx: w, hz: d, bot: y - 2, top: y + h }); break; }
      case 'wall': { const w = 6 + rr() * 6, along = rr() < .5; put('box', x, y - .5, z, along ? w * 2 : 1.2, 3, along ? 1.2 : w * 2, 0, tint(0x9aa0a8, .06)); addObs(W, { x, z, hx: along ? w : .6, hz: along ? .6 : w, bot: y - 2, top: y + 2.5 }); break; }
      case 'tower': { const h = 10 + rr() * 8; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('cyl', x + a * 1.4, y - .5, z + b * 1.4, .15, h, .15, 0, tint(0x6a6a70)); put('box', x, y + h - 2, z, 4, 2.2, 4, 0, tint(0x7a7068)); addObs(W, { x, z, hx: 2, hz: 2, bot: y + h - 2.5, top: y + h + .2 }); break; }
      case 'pine': { const h = 6 + rr() * 8; put('cyl', x, y - .3, z, .3, h * .4, .3, 0, tint(0x4a3a30)); put('cone', x, y + Math.max(2.3, h * .25), z, h * .28, h * .8, h * .28, ry, tint(0x3a5a50)); addObs(W, { x, z, r: .5, bot: y - 2, top: y + h * .6 }); break; }
      case 'obsidian': { const h = 3 + rr() * 9; put('crystal', x, y - 1, z, h * .5, h * .7, h * .5, ry, tint(0x1a1418, .05)); addObs(W, { x, z, r: h * .25, bot: y - 2, top: y + h * .9 }); break; }
      case 'vent': { put('cone', x, y - .5, z, 2.5, 1.6, 2.5, ry, tint(0xd8c040, .1)); addObs(W, { x, z, r: 2, bot: y - 2, top: y + 1.1, dome: 1, half: 1, cy: y - .5, ry: 1.6, sr: 2.5 }); W.props.push({ type: 'vent', x, y: y + 1, z }); break; }
      case 'crystal': { for (let i = 0; i < 3; i++) { const cx = x + (rr() - .5) * 3, cz = z + (rr() - .5) * 3, sx = 1 + rr(), sy = 1.2 + rr() * 2; put('crystal', cx, y - .5, cz, sx, sy, 1 + rr(), rr() * TAU, tint(T.id === 'core' ? 0xb080ff : 0xffa040, .1), 1); addObs(W, { x: cx, z: cz, r: .4 * sx, bot: y - 2, top: y - .5 + 1.6 * sy }); } break; }
      case 'ruin': { const h = 3 + rr() * 6; put('box', x, y - .5, z, 1.6, h, 1.6, ry, tint(0xe8e0d0, .05)); put('box', x + 3, y - .5, z, 1.6, h * .7, 1.6, ry, tint(0xe8e0d0, .05)); addObs(W, { x, z, r: 1.1, bot: y - 2, top: y + h - .5 }); addObs(W, { x: x + 3, z, r: 1.1, bot: y - 2, top: y + h * .7 - .5 }); break; }
      case 'tree': { const h = 5 + rr() * 6; put('cyl', x, y - .3, z, .35, h * .6, .35, 0, tint(0x6a5040)); put('rock', x, y + h * .65, z, h * .35, h * .3, h * .35, ry, tint(0x70b860)); addObs(W, { x, z, r: .5, bot: y - 2, top: y + h * .5 }); break; }
      case 'pillar': { const h = 6 + rr() * 14; put('pillar', x, y - .5, z, 1.2, h, 1.2, ry, tint(T.id === 'core' ? 0x4a3a70 : 0xe0d8c8, .06)); addObs(W, { x, z, r: 1.3, bot: y - 2, top: y + h - .5 }); break; }
    }
  }
  if (G.sim) return;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  for (const L of inst.values()) {
    const mat = L.em ? new THREE.MeshBasicMaterial({}) : new THREE.MeshLambertMaterial({ flatShading: true });
    const im = new THREE.InstancedMesh(proto(L.kind), mat, L.list.length);
    L.list.forEach((p, i) => { e.set(0, p.ry, 0); q.setFromEuler(e); v.set(p.x, p.y, p.z); s.set(p.sx, p.sy, p.sz); m4.compose(v, q, s); im.setMatrixAt(i, m4); im.setColorAt(i, p.col); });
    im.castShadow = true; im.receiveShadow = true;
    scene.add(im); W.objs.push(im);
  }
}
// 地面の細かい飾り(当たり判定なし)
const DETAIL = {
  rust: [['rock', .25, .6, 0xa05a3c, 0, 900], ['blade', .3, .6, 0x9a7040, 1, 700]],
  swamp: [['blade', .6, 1.4, 0x6a9a4a, 1, 1600], ['blade', .5, 1, 0x8aa85a, 1, 600], ['sph', .15, .3, 0xd0ff90, 2, 160]],
  frost: [['rock', .3, .7, 0x6a7a90, 0, 700], ['cap', .6, 1.4, 0xf4f8ff, 0, 500], ['blade', .4, .8, 0x7a8a70, 1, 300]],
  sulfur: [['rock', .3, .8, 0x2a2224, 0, 900], ['crystal', .2, .5, 0xf0d040, 2, 300], ['sph', .2, .4, 0xff7020, 2, 120]],
  sky: [['blade', .5, 1.1, 0x8ad070, 1, 1500], ['sph', .14, .24, 0xffe0f0, 2, 300], ['sph', .14, .24, 0xffe060, 2, 200], ['rock', .25, .5, 0xc8c0b0, 0, 300]],
  core: [['crystal', .3, .8, 0xb080ff, 2, 400], ['rock', .3, .7, 0x3a2a50, 0, 400]],
};
function placeDetail(W, rr, scene) {
  const L = DETAIL[W.T.id]; if (!L) return;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const q2 = G.quality < .7 ? .45 : 1;
  for (const [kind, s0, s1, hex, mode, n0] of L) {
    const n = Math.floor(n0 * q2);
    const geo = kind === 'sph' ? new THREE.IcosahedronGeometry(1, 0) : proto(kind);
    const mat = mode === 2 ? new THREE.MeshBasicMaterial({}) : new THREE.MeshLambertMaterial({ flatShading: true });
    const im = new THREE.InstancedMesh(geo, mat, n);
    let k = 0;
    for (let i = 0; i < n * 3 && k < n; i++) {
      const lim = W.T.arena ? HALF * .5 : HALF * .86;
      const x = (rr() * 2 - 1) * lim, z = (rr() * 2 - 1) * lim;
      if (isAbyss(W, x, z)) continue;
      const y = W.h(x, z);
      if (W.waterY > -100 && y < W.waterY + .1 && W.T.id !== 'swamp') continue;
      const s = s0 + rr() * (s1 - s0);
      if (mode === 1) { e.set((rr() - .5) * .5, rr() * TAU, (rr() - .5) * .5); sc.set(s * .5, s * 1.4, s * .5); }
      else if (kind === 'cap') { e.set(0, rr() * TAU, 0); sc.set(s * 1.5, s * .7, s * 1.5); }
      else { e.set(rr() * TAU, rr() * TAU, rr() * TAU); sc.set(s, s * .7, s); }
      q.setFromEuler(e); v.set(x, y - (mode === 1 ? .05 : s * .2) + (kind === 'sph' ? .25 : 0), z); m4.compose(v, q, sc);
      im.setMatrixAt(k, m4); col.set(hex); col.offsetHSL((rr() - .5) * .04, 0, (rr() - .5) * .12); im.setColorAt(k, col); k++;
    }
    im.count = k; im.receiveShadow = true;
    scene.add(im); W.objs.push(im);
  }
}
// 跳躍台: 低い所から高い台地へ
function placePads(W, rr, scene) {
  if (W.T.arena) return;
  let made = 0;
  for (let k = 0; k < 500 && made < 9; k++) {
    const p = W.randSpot(0, null, 1e9, rr); if (!p) break;
    // 近くの高い所
    let best = null;
    for (let a = 0; a < 24; a++) {
      const ang = a / 24 * TAU, d = 16 + rr() * 22, x = p.x + Math.cos(ang) * d, z = p.z + Math.sin(ang) * d;
      if (!W.isOpen(x, z)) continue;
      const y = W.h(x, z);
      if (y > p.y + 7 && (!best || y > best.y)) best = { x, z, y };
    }
    if (!best) continue;
    if (W.pads.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 30)) continue;
    // 打ち上げ速度: 頂点が着地点より4m上
    const g = 28, peak = best.y + 5 - p.y, vy = Math.sqrt(2 * g * peak), tUp = vy / g, tDown = Math.sqrt(2 * (best.y + 5 - best.y) / g);
    const tt = tUp + tDown, vx = (best.x - p.x) / tt, vz = (best.z - p.z) / tt;
    W.pads.push({ x: p.x, y: p.y, z: p.z, vx, vy, vz, to: best });
    made++;
  }
}
export function clearStage(W, scene) {
  for (const o of W.objs) { scene.remove(o); if (o.geometry && !Object.values(PROTO).includes(o.geometry)) o.geometry.dispose(); if (o.material) o.material.dispose(); }
}
