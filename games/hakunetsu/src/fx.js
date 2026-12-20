// 粒子(熱・煙)と曳光線
import * as THREE from 'three';
import { partMat, lineMat } from './heatmat.js';
import { scene } from './world.js';
import { rnd } from './util.js';
function makeSys(max, additive) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(max * 3), size = new Float32Array(max), ha = new Float32Array(max * 2);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('ha', new THREE.BufferAttribute(ha, 2).setUsage(THREE.DynamicDrawUsage));
  const mat = partMat(additive); const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  pts.renderOrder = additive ? 3 : 2;
  const P = { max, n: 0, pos, size, ha, geo, mat, pts, d: new Float32Array(max * 14) };
  return P;
}
const ADD = makeSys(6000, true), SMK = makeSys(3500, false);
// d: x y z vx vy vz life max s0 s1 h0 h1 grav drag
function emit(S, x, y, z, vx, vy, vz, life, s0, s1, h0, h1, grav = 0, drag = 0) {
  if (S.n >= S.max) { // 古いものを上書き
    S.n = S.max - 1;
  }
  const k = S.n++ * 14, d = S.d;
  d[k] = x; d[k + 1] = y; d[k + 2] = z; d[k + 3] = vx; d[k + 4] = vy; d[k + 5] = vz; d[k + 6] = 0; d[k + 7] = life; d[k + 8] = s0; d[k + 9] = s1; d[k + 10] = h0; d[k + 11] = h1; d[k + 12] = grav; d[k + 13] = drag;
}
let fxScale = 1;
export function setFxScale(v) { fxScale = v; }
export function setPointScale(v) { ADD.mat.uniforms.uScale.value = v; SMK.mat.uniforms.uScale.value = v; }
function step(S, dt, smoke) {
  const d = S.d; let w = 0;
  for (let i = 0; i < S.n; i++) {
    const k = i * 14; d[k + 6] += dt; if (d[k + 6] >= d[k + 7]) continue;
    const dr = Math.exp(-d[k + 13] * dt);
    d[k + 3] *= dr; d[k + 4] = d[k + 4] * dr - d[k + 12] * dt; d[k + 5] *= dr;
    d[k] += d[k + 3] * dt; d[k + 1] += d[k + 4] * dt; d[k + 2] += d[k + 5] * dt;
    if (d[k + 1] < .05 && d[k + 12] > 0) { d[k + 1] = .05; d[k + 4] *= -.25; d[k + 3] *= .6; d[k + 5] *= .6; }
    if (w !== i) d.copyWithin(w * 14, k, k + 14);
    const t = d[w * 14 + 6] / d[w * 14 + 7], kk = w * 14;
    S.pos[w * 3] = d[kk]; S.pos[w * 3 + 1] = d[kk + 1]; S.pos[w * 3 + 2] = d[kk + 2];
    S.size[w] = d[kk + 8] + (d[kk + 9] - d[kk + 8]) * t;
    const h = d[kk + 10] + (d[kk + 11] - d[kk + 10]) * t;
    if (smoke) { S.ha[w * 2] = h; S.ha[w * 2 + 1] = Math.min(1, t * 6) * (1 - t) * .75; }
    else { S.ha[w * 2] = h; S.ha[w * 2 + 1] = 1; }
    w++;
  }
  S.n = w; S.geo.setDrawRange(0, w);
  S.geo.attributes.position.needsUpdate = true; S.geo.attributes.size.needsUpdate = true; S.geo.attributes.ha.needsUpdate = true;
}
// ---- 曳光線 ----
const LMAX = 1200;
const lgeo = new THREE.BufferGeometry(); const lpos = new Float32Array(LMAX * 6), lht = new Float32Array(LMAX * 2);
lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3).setUsage(THREE.DynamicDrawUsage));
lgeo.setAttribute('ht', new THREE.BufferAttribute(lht, 1).setUsage(THREE.DynamicDrawUsage));
const lines = new THREE.LineSegments(lgeo, lineMat()); lines.frustumCulled = false; lines.renderOrder = 4; scene.add(lines);
let ln = 0;
export function lineBegin() { ln = 0; }
export function line(ax, ay, az, bx, by, bz, ha, hb = ha) { if (ln >= LMAX) return; const k = ln * 6; lpos[k] = ax; lpos[k + 1] = ay; lpos[k + 2] = az; lpos[k + 3] = bx; lpos[k + 4] = by; lpos[k + 5] = bz; lht[ln * 2] = ha; lht[ln * 2 + 1] = hb; ln++; }
export function lineEnd() { lgeo.setDrawRange(0, ln * 2); lgeo.attributes.position.needsUpdate = true; lgeo.attributes.ht.needsUpdate = true; }

export function updateFx(dt) { step(ADD, dt, false); step(SMK, dt, true); }
export function clearFx() { ADD.n = 0; SMK.n = 0; }

// ---- 効果 ----
export function spark(x, y, z, n = 6, sp = 8, h = 1.2) { for (let i = 0; i < n * fxScale; i++) emit(ADD, x, y, z, rnd(-sp, sp), rnd(sp * .3, sp * 1.2), rnd(-sp, sp), rnd(.25, .7), .35, .1, h, .2, 18, .5); }
export function puff(x, y, z, s = 1, h = .42) { emit(SMK, x, y, z, rnd(-.5, .5), rnd(.6, 1.6), rnd(-.5, .5), rnd(2.5, 5), 1.5 * s, 5 * s, h, h * .7, -.05, .3); }
export function dust(x, z, s = 1) { for (let i = 0; i < 3 * fxScale; i++) emit(SMK, x + rnd(-s, s), .5, z + rnd(-s, s), rnd(-2, 2) * s, rnd(1, 3), rnd(-2, 2) * s, rnd(1, 2.2), s * 1.2, s * 3.5, .4, .3, 0, 1.2); }
export function hit25(x, y, z) { emit(ADD, x, y + .3, z, 0, 0, 0, .12, 3, 1.5, 1.6, .5); spark(x, y, z, 3, 6); if (Math.random() < .35) dust(x, z, .6); }
export function explosion(x, y, z, r) {
  const k = fxScale;
  emit(ADD, x, y + r * .2, z, 0, 0, 0, .18, r * 1.9, r * 2.6, 3, 1);
  for (let i = 0; i < 10 * k + r * 2 * k; i++) { const a = Math.random() * 6.283, s = rnd(.2, 1) * r * 2.2; emit(ADD, x, y + .5, z, Math.cos(a) * s, rnd(.4, 1.6) * r * 1.2, Math.sin(a) * s, rnd(.3, .8), r * .35, r * .15, 1.6, .3, 12, 2.5); }
  for (let i = 0; i < 6 * k + r * k; i++) emit(ADD, x + rnd(-r, r) * .4, y + rnd(0, r * .4), z + rnd(-r, r) * .4, rnd(-2, 2), rnd(1, 4), rnd(-2, 2), rnd(.5, 1.3), r * .6, r * .9, 1.4, .35, -1, 1);
  for (let i = 0; i < 4 * k + r * .8 * k; i++) emit(SMK, x + rnd(-r, r) * .5, y + rnd(0, r * .3), z + rnd(-r, r) * .5, rnd(-1.5, 1.5), rnd(1.5, 4), rnd(-1.5, 1.5), rnd(4, 9), r * .6, r * 1.8, .62, .38, -.15, .5);
  spark(x, y, z, 6 + r, 6 + r);
}
export function flame(x, y, z, s = 1) { emit(ADD, x + rnd(-s, s) * .6, y + .2, z + rnd(-s, s) * .6, rnd(-.4, .4), rnd(2, 4.5), rnd(-.4, .4), rnd(.35, .8), s * 1.4, s * .4, 1.35, .5, -2, 1); }
export function muzzle(x, y, z, h = 1.4) { emit(ADD, x, y, z, 0, 0, 0, .06, .9, .5, h, .4); }
export function strobe(x, y, z) { emit(ADD, x, y, z, 0, 0, 0, .07, 1.6, 1.4, 3, 2); }
export function ring(x, z, r, h = 1.2) { for (let i = 0; i < 28 * fxScale; i++) { const a = i / 28 * 6.283; emit(ADD, x, .6, z, Math.cos(a) * r * 2.4, .4, Math.sin(a) * r * 2.4, .45, 1.2, .5, h, .1, 0, 2.2); } }
export function gib(x, y, z, h = .8) { for (let i = 0; i < 4 * fxScale; i++) emit(ADD, x, y + .8, z, rnd(-5, 5), rnd(4, 10), rnd(-5, 5), rnd(.6, 1.2), .45, .3, h, h * .5, 22, .3); }
export function point(x, y, z, size, h, life = .05) { emit(ADD, x, y, z, 0, 0, 0, life, size, size, h, h); }
export function smokeCol(x, y, z, s = 1, h = .45) { emit(SMK, x + rnd(-1, 1) * s, y, z + rnd(-1, 1) * s, rnd(-.6, .6) + .8, rnd(2, 3.5), rnd(-.6, .6), rnd(5, 9), s * 1.5, s * 7, h, h * .55, -.1, .15); }
