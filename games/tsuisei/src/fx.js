// 演出: 粒子・曳光・爆発・ダメージ数字
import * as THREE from 'three';
import { G } from './state.js';
import { rnd, TAU } from './util.js';

let scene, camera;
const PMAX = 4000;
function makePoints(additive) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(PMAX * 3), col = new Float32Array(PMAX * 4), size = new Float32Array(PMAX);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    uniforms: { scale: { value: 600 } },
    vertexShader: `attribute vec4 color;attribute float size;varying vec4 vc;uniform float scale;
      void main(){vc=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float dz=-mv.z;vc.a*=smoothstep(.8,3.5,dz);gl_PointSize=min(size*scale/max(.5,dz),110.);}`,
    fragmentShader: `varying vec4 vc;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;if(r>1.)discard;float a=vc.a*(1.-r);gl_FragColor=vec4(vc.rgb*${additive ? 'a' : '1.'},${additive ? '1.' : 'a'});}`,
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  return { pts, geo, pos, col, size, n: 0, list: [], mat };
}
let PA, PN, TR, pools = { ball: [], ring: [] }, dmgEls = [], dmgLayer;
export function initFx(sc, cam) {
  scene = sc; camera = cam;
  PA = makePoints(true); PN = makePoints(false);
  scene.add(PN.pts); scene.add(PA.pts); PN.pts.renderOrder = 5; PA.pts.renderOrder = 6;
  // 曳光
  const TMAX = 600, tg = new THREE.BufferGeometry();
  const tp = new Float32Array(TMAX * 6), tc = new Float32Array(TMAX * 6);
  tg.setAttribute('position', new THREE.BufferAttribute(tp, 3).setUsage(THREE.DynamicDrawUsage));
  tg.setAttribute('color', new THREE.BufferAttribute(tc, 3).setUsage(THREE.DynamicDrawUsage));
  const tl = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  tl.frustumCulled = false; tl.renderOrder = 7; scene.add(tl);
  TR = { geo: tg, pos: tp, col: tc, list: [], max: TMAX };
  dmgLayer = document.getElementById('dmg');
}
export function setFxScale(h) { if (PA) { PA.mat.uniforms.scale.value = h * .9; PN.mat.uniforms.scale.value = h * .9; } }
const _c = new THREE.Color();
// p: {x,y,z, vx,vy,vz, life, size, col(hex), grav, drag, grow, add}
export function part(x, y, z, vx, vy, vz, life, size, col, opt = {}) {
  if (G.sim) return;
  const S = opt.add === false ? PN : PA;
  if (S.list.length >= PMAX) S.list.shift();
  _c.set(col);
  S.list.push({ x, y, z, vx, vy, vz, life, max: life, size, r: _c.r, g: _c.g, b: _c.b, grav: opt.grav || 0, drag: opt.drag || 0, grow: opt.grow || 0, a: opt.a || 1 });
}
export function burst(x, y, z, n, speed, col, life = .5, size = .25, opt = {}) {
  if (G.sim) return;
  n = Math.ceil(n * (G.quality < .7 ? .5 : 1));
  for (let i = 0; i < n; i++) {
    const a = rnd(TAU), b = rnd(-1, 1), s = speed * rnd(.3, 1), c = Math.sqrt(1 - b * b);
    part(x, y, z, Math.cos(a) * c * s, b * s + (opt.up || 0), Math.sin(a) * c * s, life * rnd(.6, 1.2), size * rnd(.6, 1.3), col, opt);
  }
}
export let SMOKE_TINT = 0x8a7a6a;
export function setSmokeTint(c) { SMOKE_TINT = c; }
export function smoke(x, y, z, n, col = null, size = 1.2, life = 1.2) {
  if (G.sim) return;
  _c.set(col ?? SMOKE_TINT); const c2 = new THREE.Color(SMOKE_TINT); _c.lerp(c2, .5); const hex = _c.getHex();
  n = Math.min(n, 8);
  for (let i = 0; i < n; i++) part(x + rnd(-.5, .5), y + rnd(-.3, .3), z + rnd(-.5, .5), rnd(-1, 1), rnd(.5, 2), rnd(-1, 1), life * rnd(.7, 1.2), Math.min(2.2, size) * rnd(.7, 1.3), hex, { add: false, drag: 1.5, grow: .9, a: .35 });
}
export function tracer(x0, y0, z0, x1, y1, z1, col = 0xffe0a0, life = .08, w = 1) {
  if (G.sim) return;
  if (TR.list.length >= TR.max) TR.list.shift();
  _c.set(col);
  TR.list.push({ x0, y0, z0, x1, y1, z1, r: _c.r * w, g: _c.g * w, b: _c.b * w, life, max: life });
}
function pool(kind) {
  const p = pools[kind];
  for (const m of p) if (!m.visible) return m;
  let m;
  if (kind === 'ball') m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  else { m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 40), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; }
  m.renderOrder = 8; scene.add(m); p.push(m); return m;
}
const anims = [];
export function explosion(x, y, z, r, col = 0xff8a30) {
  if (G.sim) return;
  const m = pool('ball'); m.visible = true; m.position.set(x, y, z); m.material.color.set(col); m.material.opacity = .9; m.scale.setScalar(r * .3);
  anims.push({ m, t: 0, life: .35, r0: r * .3, r1: r, kind: 'ball' });
  const g = pool('ring'); g.visible = true; g.position.set(x, y + .2, z); g.material.color.set(col); g.material.opacity = .8; g.scale.setScalar(.1);
  anims.push({ m: g, t: 0, life: .4, r0: .2, r1: r * 1.3, kind: 'ring' });
  burst(x, y, z, 10 + r * 3, r * 4, col, .5, .35 + r * .05, { drag: 2 });
  burst(x, y, z, 6 + r * 2, r * 2.5, 0xffffcc, .25, .25, { drag: 3 });
  smoke(x, y, z, Math.min(6, 2 + r * .5), null, r * .25 + .6, 1);
}
export function ring(x, y, z, r, col, life = .5) {
  if (G.sim) return;
  const g = pool('ring'); g.visible = true; g.position.set(x, y, z); g.material.color.set(col); g.material.opacity = .9; g.scale.setScalar(.1);
  anims.push({ m: g, t: 0, life, r0: .2, r1: r, kind: 'ring' });
}
export function flashBall(x, y, z, r, col, life = .12) {
  if (G.sim) return;
  const m = pool('ball'); m.visible = true; m.position.set(x, y, z); m.material.color.set(col); m.material.opacity = 1; m.scale.setScalar(r);
  anims.push({ m, t: 0, life, r0: r, r1: r * 1.4, kind: 'ball' });
}
// ダメージ数字
const nums = [];
export function dmgNum(x, y, z, v, kind = 0) {
  if (G.sim || !dmgLayer) return;
  // 同じ場所の小さい数字はまとめない(手応え重視)が上限は持つ
  if (nums.length > 70) { const o = nums.shift(); o.el.style.display = 'none'; dmgEls.push(o.el); }
  let el = dmgEls.pop();
  if (!el) { el = document.createElement('div'); el.className = 'dn'; dmgLayer.appendChild(el); }
  el.style.display = 'block';
  el.textContent = kind === 3 ? '+' + Math.round(v) : Math.round(v) + (kind === 1 ? '!' : '');
  el.className = 'dn' + (kind === 1 ? ' crit' : kind === 2 ? ' hurt' : kind === 3 ? ' heal' : kind === 4 ? ' proc' : '');
  nums.push({ el, x: x + rnd(-.4, .4), y, z: z + rnd(-.4, .4), t: 0, vy: 2.2 + rnd(1), big: kind === 1 });
}
const _v = new THREE.Vector3();
export function updateFx(dt, W, H) {
  if (G.sim) return;
  for (const S of [PA, PN]) {
    let n = 0; const L = S.list;
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      p.life -= dt; if (p.life <= 0) continue;
      p.vy -= p.grav * dt; const d = 1 - p.drag * dt; p.vx *= d; p.vy *= d; p.vz *= d;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.size *= 1 + p.grow * dt;
      L[n++] = p;
      const k = n - 1, f = p.life / p.max;
      S.pos[k * 3] = p.x; S.pos[k * 3 + 1] = p.y; S.pos[k * 3 + 2] = p.z;
      S.col[k * 4] = p.r; S.col[k * 4 + 1] = p.g; S.col[k * 4 + 2] = p.b; S.col[k * 4 + 3] = Math.min(1, f * 1.5) * p.a;
      S.size[k] = p.size;
    }
    L.length = n;
    S.geo.setDrawRange(0, n);
    S.geo.attributes.position.needsUpdate = true; S.geo.attributes.color.needsUpdate = true; S.geo.attributes.size.needsUpdate = true;
  }
  {
    let n = 0; const L = TR.list;
    for (let i = 0; i < L.length; i++) {
      const t = L[i]; t.life -= dt; if (t.life <= 0) continue; L[n++] = t;
      const k = n - 1, f = t.life / t.max, P = TR.pos, C = TR.col;
      // 尾は先に消える
      const tx = t.x1 + (t.x0 - t.x1) * f, ty = t.y1 + (t.y0 - t.y1) * f, tz = t.z1 + (t.z0 - t.z1) * f;
      P[k * 6] = tx; P[k * 6 + 1] = ty; P[k * 6 + 2] = tz; P[k * 6 + 3] = t.x1; P[k * 6 + 4] = t.y1; P[k * 6 + 5] = t.z1;
      C[k * 6] = t.r * f * .4; C[k * 6 + 1] = t.g * f * .4; C[k * 6 + 2] = t.b * f * .4; C[k * 6 + 3] = t.r * f; C[k * 6 + 4] = t.g * f; C[k * 6 + 5] = t.b * f;
    }
    L.length = n; TR.geo.setDrawRange(0, n * 2);
    TR.geo.attributes.position.needsUpdate = true; TR.geo.attributes.color.needsUpdate = true;
  }
  for (let i = anims.length - 1; i >= 0; i--) {
    const a = anims[i]; a.t += dt; const f = a.t / a.life;
    if (f >= 1) { a.m.visible = false; anims.splice(i, 1); continue; }
    const e = 1 - Math.pow(1 - f, 3);
    a.m.scale.setScalar(a.r0 + (a.r1 - a.r0) * e);
    a.m.material.opacity = (1 - f) * (a.kind === 'ring' ? .8 : .9);
  }
  // 数字
  for (let i = nums.length - 1; i >= 0; i--) {
    const o = nums[i]; o.t += dt; o.y += o.vy * dt; o.vy -= 4 * dt;
    if (o.t > .9) { o.el.style.display = 'none'; dmgEls.push(o.el); nums.splice(i, 1); continue; }
    _v.set(o.x, o.y, o.z).project(camera);
    if (_v.z > 1) { o.el.style.opacity = 0; continue; }
    const sx = (_v.x * .5 + .5) * innerWidth, sy = (-_v.y * .5 + .5) * innerHeight;
    const sc = o.t < .1 ? 1 + (o.big ? 1.2 : .6) * (1 - o.t / .1) : 1;
    o.el.style.transform = `translate(${sx | 0}px,${sy | 0}px) translate(-50%,-50%) scale(${sc.toFixed(2)})`;
    o.el.style.opacity = o.t > .6 ? (1 - (o.t - .6) / .3).toFixed(2) : 1;
  }
}
export function clearFx() {
  if (!PA) return;
  PA.list.length = 0; PN.list.length = 0; TR.list.length = 0;
  for (const a of anims) a.m.visible = false; anims.length = 0;
  for (const o of nums) { o.el.style.display = 'none'; dmgEls.push(o.el); } nums.length = 0;
}
