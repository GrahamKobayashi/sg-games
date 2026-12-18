// 効果: 粒子(加算/通常)・曳光弾・弾殻・砲弾・弾痕・照り返し
import * as THREE from 'three';
import { rnd, clamp } from './util.js';
import { flashLights } from './world.js';

let scene, camera, scaleU = { value: 400 };
const pmat = (add) => new THREE.ShaderMaterial({
  uniforms: { scale: scaleU, fogColor: { value: new THREE.Color() }, fogNear: { value: 1 }, fogFar: { value: 1000 } },
  vertexShader: `attribute float size;attribute vec4 col;varying vec4 vc;varying float fd;uniform float scale;
    void main(){vc=col;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*scale/max(.5,-mv.z);fd=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `varying vec4 vc;varying float fd;uniform vec3 fogColor;uniform float fogNear,fogFar;
    void main(){vec2 p=gl_PointCoord-.5;float d=length(p);if(d>.5)discard;float a=vc.a*smoothstep(.5,${add ? '.0' : '.25'},d);
    float f=smoothstep(fogNear,fogFar,fd);${add ? 'gl_FragColor=vec4(vc.rgb*a*(1.-f),1.);' : 'gl_FragColor=vec4(mix(vc.rgb,fogColor,f),a);'}}`,
  transparent: true, depthWrite: false, blending: add ? THREE.CustomBlending : THREE.NormalBlending,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
});
function makeSys(n, add) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), size = new Float32Array(n);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('col', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  const mat = pmat(add); const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = add ? 3 : 2;
  const P = []; for (let i = 0; i < n; i++) P.push({ on: 0 });
  return { g, pos, col, size, pts, P, n, free: 0, mat };
}
let A, N; // 加算・通常
// 曳光弾
const TR_N = 600; let tracers, trList = [];
// 砲弾/ロケット
const SH_N = 120; let shellMesh, shList = [];
// 弾痕
const CR_N = 160; let craters, crList = [], crIdx = 0;
// 弾殻
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1), _c = new THREE.Color();
let fxScale = 1;
export function setFxScale(s) { fxScale = s; }
export function initFx(sc, cam) {
  scene = sc; camera = cam;
  A = makeSys(5000, true); N = makeSys(3500, false); scene.add(A.pts); scene.add(N.pts);
  tracers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), TR_N);
  tracers.instanceMatrix.setUsage(THREE.DynamicDrawUsage); tracers.count = 0; tracers.frustumCulled = false; scene.add(tracers);
  tracers.setColorAt(0, _c.set(1, 1, 1));
  const sg = new THREE.CylinderGeometry(.12, .12, 1, 6); sg.rotateX(Math.PI / 2);
  shellMesh = new THREE.InstancedMesh(sg, new THREE.MeshLambertMaterial({ color: 0x2a2a26 }), SH_N); shellMesh.count = 0; shellMesh.frustumCulled = false; scene.add(shellMesh);
  const cg = new THREE.CircleGeometry(1, 12); cg.rotateX(-Math.PI / 2);
  craters = new THREE.InstancedMesh(cg, new THREE.MeshBasicMaterial({ color: 0x14110e, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), CR_N);
  craters.count = 0; craters.frustumCulled = false; craters.renderOrder = 1; scene.add(craters);
}
export function clearFx() {
  for (const s of [A, N]) for (const p of s.P) p.on = 0;
  trList.length = 0; shList.length = 0; crList.length = 0; crIdx = 0; craters.count = 0;
}
function spawnP(S, x, y, z, vx, vy, vz, life, size, r, g, b, a, o = {}) {
  for (let k = 0; k < S.n; k++) {
    const i = (S.free + k) % S.n, p = S.P[i];
    if (!p.on) { S.free = (i + 1) % S.n; p.on = 1; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.t = 0; p.life = life; p.s0 = size; p.s1 = o.s1 ?? size; p.r = r; p.g = g; p.b = b; p.a = a; p.grav = o.grav ?? 0; p.drag = o.drag ?? 0; p.r1 = o.r1 ?? r; p.g1 = o.g1 ?? g; p.b1 = o.b1 ?? b; p.ground = o.ground; return p; }
  }
  return null;
}
export const part = (add, ...a) => spawnP(add ? A : N, ...a);
// ---- 部品の効果 ----
export function muzzle(x, y, z, dx, dy, dz, big = 1) {
  if (fxScale < .5 && Math.random() < .5) return;
  for (let i = 0; i < 3; i++) { const s = (i + 1) * .5 * big; part(true, x + dx * s * .6, y + dy * s * .6, z + dz * s * .6, dx * 2, dy * 2, dz * 2, .05, .9 * big * (1.4 - i * .3), 1, .75, .3, 1); }
  part(true, x, y, z, 0, 0, 0, .06, 2.2 * big, 1, .55, .2, .6);
  if (Math.random() < .5) part(false, x, y, z, dx * 3 + rnd(-.5, .5), dy * 3 + 1, dz * 3, .6, .6 * big, .7, .7, .7, .25, { s1: 2 * big, drag: 2 });
}
export function sparks(x, y, z, n = 6, col = [1, .8, .4], sp = 8) {
  n = Math.ceil(n * fxScale);
  for (let i = 0; i < n; i++) part(true, x, y, z, rnd(-sp, sp), rnd(0, sp * 1.2), rnd(-sp, sp), rnd(.15, .4), rnd(.15, .3), col[0], col[1], col[2], 1, { grav: 22, drag: 1, ground: 1 });
}
export function deflect(x, y, z) { sparks(x, y, z, 5, [.8, .9, 1], 10); part(true, x, y, z, 0, 0, 0, .08, 1.2, .7, .8, 1, 1); }
export function blood(x, y, z) { // 暗い煙と破片で表現(血は出さない)
  for (let i = 0; i < 3 * fxScale; i++) part(false, x, y, z, rnd(-2, 2), rnd(1, 4), rnd(-2, 2), rnd(.4, .7), .5, .25, .22, .2, .6, { s1: 1.2, grav: 4, drag: 2 });
}
export function dust(x, y, z, s = 1) {
  for (let i = 0; i < 4 * fxScale; i++) part(false, x + rnd(-s, s), y + .2, z + rnd(-s, s), rnd(-1.5, 1.5), rnd(.5, 2), rnd(-1.5, 1.5), rnd(.8, 1.6), s * .8, .55, .48, .4, .45, { s1: s * 2.5, drag: 1.5 });
}
export function explosion(x, y, z, r = 4, o = {}) {
  const k = fxScale;
  part(true, x, y + r * .2, z, 0, 0, 0, .12, r * 3.2, 1, .9, .7, 1);
  for (let i = 0; i < 14 * k * Math.min(2, r / 3); i++) { const a = Math.random() * 6.28, sp = rnd(.3, 1) * r * 2.4; part(true, x, y + .5, z, Math.cos(a) * sp, rnd(.5, 1.5) * r * 1.4, Math.sin(a) * sp, rnd(.25, .5), r * rnd(.35, .7), 1, rnd(.45, .7), .15, 1, { s1: r * .2, drag: 3, r1: .6, g1: .15, b1: .05 }); }
  for (let i = 0; i < 9 * k * Math.min(2, r / 3); i++) part(false, x + rnd(-r, r) * .4, y + rnd(0, r * .6), z + rnd(-r, r) * .4, rnd(-2, 2), rnd(1.5, 4), rnd(-2, 2), rnd(1.6, 3.2), r * .6, .16, .14, .13, .75, { s1: r * 1.9, drag: 1.2 });
  for (let i = 0; i < 10 * k; i++) part(false, x, y + .5, z, rnd(-1, 1) * r * 3, rnd(1, 3) * r * 1.6, rnd(-1, 1) * r * 3, rnd(.7, 1.3), .3, .2, .17, .15, 1, { grav: 25, ground: 1 });
  sparks(x, y + .5, z, 10, [1, .7, .3], r * 3);
  if (o.crater !== false) crater(x, z, r * .7);
  flash(x, y + 2, z, r * 2.2, o.col || 0xffa050);
}
export function fire(x, y, z, s = 1) {
  part(true, x + rnd(-.4, .4) * s, y, z + rnd(-.4, .4) * s, rnd(-.3, .3), rnd(2, 4) * s, rnd(-.3, .3), rnd(.4, .7), s * rnd(.8, 1.3), 1, .55, .15, .9, { s1: s * .3, r1: .6, g1: .1, b1: .02 });
}
export function smoke(x, y, z, s = 1, dark = .14) {
  part(false, x + rnd(-.3, .3), y, z + rnd(-.3, .3), rnd(-.4, .4) + .6, rnd(1.5, 3), rnd(-.4, .4), rnd(2.5, 4), s, dark, dark, dark * 1.05, .55, { s1: s * 4, drag: .3 });
}
export function flame(x, y, z, dx, dy, dz, len) {
  for (let i = 0; i < 4; i++) { const sp = len * rnd(1.4, 2); part(true, x, y, z, dx * sp + rnd(-2, 2), dy * sp + rnd(-1, 2), dz * sp + rnd(-2, 2), rnd(.4, .6), .5, 1, .7, .3, 1, { s1: 3.6, r1: .8, g1: .2, b1: .02, drag: .6 }); }
  if (Math.random() < .3) part(false, x + dx * len * .7, y + 1, z + dz * len * .7, 0, 2, 0, 1.6, 1.5, .1, .1, .1, .4, { s1: 5 });
}
export function casing(x, y, z, dx, dz) {
  part(true, x, y, z, dx * 3 + rnd(-.5, .5), rnd(2.5, 4), dz * 3 + rnd(-.5, .5), .9, .09, 1, .75, .3, .9, { grav: 18, ground: 1 });
}
export function trail(x, y, z, s = .6) { part(false, x, y, z, rnd(-.3, .3), rnd(0, .6), rnd(-.3, .3), rnd(.8, 1.4), s, .7, .68, .65, .35, { s1: s * 3.5, drag: 1 }); part(true, x, y, z, 0, 0, 0, .06, s * 1.2, 1, .7, .3, .9); }
export function snow(cx, cz) { for (let i = 0; i < 2; i++) part(false, cx + rnd(-60, 60), rnd(18, 30), cz + rnd(-90, 20), rnd(-1, 1) + 1.5, -rnd(2, 3.5), rnd(-1, 1), 9, .22, .95, .97, 1, .85); }
export function ember(cx, cz) { part(true, cx + rnd(-40, 40), rnd(0, 6), cz + rnd(-100, -5), rnd(-.5, .5), rnd(.5, 1.5), rnd(-.5, .5), 3, .18, 1, .5, .2, .8); }
export function crater(x, z, r) {
  const i = crIdx % CR_N; crIdx++;
  crList[i] = { x, z, r: Math.min(r, 5) * rnd(.8, 1.2), t: 0 };
  craters.count = Math.min(CR_N, crIdx);
}
const flashes = [];
export function flash(x, y, z, I, col = 0xffa050) {
  let best = flashLights[0]; for (const l of flashLights) if (l.intensity < best.intensity) best = l;
  best.position.set(x, y, z); best.color.set(col); best.intensity = Math.max(best.intensity, I * 6); best.distance = 12 + I * 3;
}
// 曳光弾 (見た目だけ。当たり判定は weapons 側)
export function tracer(x, y, z, vx, vy, vz, life, len, col, w = .07) {
  if (trList.length >= TR_N) trList.shift();
  trList.push({ x, y, z, vx, vy, vz, t: 0, life, len, col, w });
}
export function shellFx(o) { if (shList.length < SH_N) shList.push(o); }
export function removeShellFx(o) { const i = shList.indexOf(o); if (i >= 0) shList.splice(i, 1); }
// ---- 更新 ----
export function updateFx(dt, groundAt) {
  for (const S of [A, N]) {
    let n = 0;
    for (let i = 0; i < S.n; i++) {
      const p = S.P[i]; if (!p.on) continue;
      p.t += dt; if (p.t >= p.life) { p.on = 0; continue; }
      if (p.drag) { const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy *= d; p.vz *= d; }
      p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.ground) { const gy = groundAt(p.x, p.z) + .05; if (p.y < gy) { p.y = gy; p.vy *= -.3; p.vx *= .5; p.vz *= .5; } }
      const u = p.t / p.life;
      S.pos[n * 3] = p.x; S.pos[n * 3 + 1] = p.y; S.pos[n * 3 + 2] = p.z;
      S.col[n * 4] = p.r + (p.r1 - p.r) * u; S.col[n * 4 + 1] = p.g + (p.g1 - p.g) * u; S.col[n * 4 + 2] = p.b + (p.b1 - p.b) * u;
      S.col[n * 4 + 3] = p.a * (u < .1 && S === N ? u / .1 : 1) * (1 - u * u);
      S.size[n] = p.s0 + (p.s1 - p.s0) * u; n++;
    }
    S.g.setDrawRange(0, n);
    S.g.attributes.position.needsUpdate = true; S.g.attributes.col.needsUpdate = true; S.g.attributes.size.needsUpdate = true;
    S.mat.uniforms.fogColor.value.copy(scene.fog.color); S.mat.uniforms.fogNear.value = scene.fog.near; S.mat.uniforms.fogFar.value = scene.fog.far;
  }
  // 曳光弾
  let k = 0;
  for (let i = trList.length - 1; i >= 0; i--) {
    const t = trList[i]; t.t += dt; if (t.t > t.life) { trList.splice(i, 1); continue; }
    t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt;
    const sp = Math.hypot(t.vx, t.vy, t.vz) || 1;
    _v.set(t.vx / sp, t.vy / sp, t.vz / sp); _q.setFromUnitVectors(_z, _v);
    const L = Math.min(t.len, sp * t.t + .01);
    _m.compose(_s.set(t.x - _v.x * L / 2, t.y - _v.y * L / 2, t.z - _v.z * L / 2), _q, new THREE.Vector3(t.w, t.w, L));
    tracers.setMatrixAt(k, _m); tracers.setColorAt(k, _c.set(t.col)); k++;
  }
  tracers.count = k; tracers.instanceMatrix.needsUpdate = true; if (tracers.instanceColor) tracers.instanceColor.needsUpdate = true;
  // 砲弾
  k = 0;
  for (const s of shList) { const sp = Math.hypot(s.vx, s.vy, s.vz) || 1; _v.set(s.vx / sp, s.vy / sp, s.vz / sp); _q.setFromUnitVectors(_z, _v); _m.compose(_s.set(s.x, s.y, s.z), _q, new THREE.Vector3(s.w || 1, s.w || 1, s.len || 1)); shellMesh.setMatrixAt(k++, _m); }
  shellMesh.count = k; shellMesh.instanceMatrix.needsUpdate = true;
  // 弾痕
  for (let i = 0; i < craters.count; i++) { const c = crList[i]; if (!c) continue; c.t += dt; const f = clamp(1 - (c.t - 20) / 10, 0, 1); _m.compose(_s.set(c.x, groundAt(c.x, c.z) + .06, c.z), _q.identity(), new THREE.Vector3(c.r * f + .001, 1, c.r * f + .001)); craters.setMatrixAt(i, _m); }
  craters.instanceMatrix.needsUpdate = true;
  for (const l of flashLights) l.intensity *= Math.max(0, 1 - dt * 9);
}
export function setScale(h, fov) { scaleU.value = h * .5 / Math.tan(fov * Math.PI / 360); }
