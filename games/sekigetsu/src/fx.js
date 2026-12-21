// 粒子・弾道・光・手元
import * as THREE from 'three';
import { LU, NL } from './shade.js';
import { rnd, clamp } from './util.js';
const MAXP = 3000;
const pos = new Float32Array(MAXP * 3), col = new Float32Array(MAXP * 3), siz = new Float32Array(MAXP);
const PS = []; // {x,y,z,vx,vy,vz,t,life,r,g,b,s,grav,glow}
let pts, geo;
export const FX = { lights: [], tracers: [], scene: null };
export function initFx(scene) {
  FX.scene = scene;
  geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('size', new THREE.BufferAttribute(siz, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 600 }, uFogCol: LU.uFogCol, uFogD: LU.uFogD, uCam: LU.uCam },
    vertexShader: `attribute float size;attribute vec3 color;varying vec3 vC;varying float vF;uniform float uScale,uFogD;uniform vec3 uCam;
    void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uScale/max(-mv.z,.1);gl_Position=projectionMatrix*mv;vF=1.-exp(-length(position-uCam)*uFogD);}`,
    fragmentShader: `varying vec3 vC;varying float vF;uniform vec3 uFogCol;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(mix(vC,uFogCol,clamp(vF,0.,1.)),1.);}`,
  });
  pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  // 弾道
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(400 * 6), 3));
  FX.tline = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: .55 })); FX.tline.frustumCulled = false; scene.add(FX.tline);
}
export function part(x, y, z, vx, vy, vz, life, c, s = .06, grav = 9, glow = 0) { if (PS.length >= MAXP) PS.shift(); PS.push({ x, y, z, vx, vy, vz, t: 0, life, r: ((c >> 16) & 255) / 255, g: ((c >> 8) & 255) / 255, b: (c & 255) / 255, s, grav, glow }); }
export function burst(x, y, z, n, c, sp = 3, life = .6, s = .06, grav = 9) { for (let i = 0; i < n; i++) part(x, y, z, rnd(-sp, sp), rnd(-sp * .3, sp), rnd(-sp, sp), life * rnd(.6, 1.3), c, s * rnd(.6, 1.4), grav); }
export function blood(x, y, z, n = 8) { burst(x, y, z, n, 0x6a0a08, 2.5, .6, .07); }
export function tracer(ax, ay, az, bx, by, bz) { FX.tracers.push({ a: [ax, ay, az], b: [bx, by, bz], t: .06 }); }
export function flash(x, y, z, r, cr, cg, cb, life) { FX.lights.push({ x, y, z, r, c: [cr, cg, cb], t: life, life }); }
export function updateFx(dt) {
  let n = 0;
  for (let i = PS.length - 1; i >= 0; i--) { const p = PS[i]; p.t += dt; if (p.t >= p.life) { PS.splice(i, 1); continue; } p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
  for (const p of PS) { const k = 1 - p.t / p.life; pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = p.z; const gl = p.glow ? 1.4 : 1; col[n * 3] = p.r * gl; col[n * 3 + 1] = p.g * gl; col[n * 3 + 2] = p.b * gl; siz[n] = p.s * (p.glow ? k : Math.min(1, k * 3)); n++; }
  geo.setDrawRange(0, n); geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.attributes.size.needsUpdate = true;
  // 弾道
  const tp = FX.tline.geometry.attributes.position; let m = 0;
  for (let i = FX.tracers.length - 1; i >= 0; i--) { const t = FX.tracers[i]; t.t -= dt; if (t.t <= 0) { FX.tracers.splice(i, 1); continue; } if (m < 400) { tp.array.set(t.a, m * 6); tp.array.set(t.b, m * 6 + 3); m++; } }
  FX.tline.geometry.setDrawRange(0, m * 2); tp.needsUpdate = true;
  for (let i = FX.lights.length - 1; i >= 0; i--) { const l = FX.lights[i]; l.t -= dt; if (l.t <= 0) FX.lights.splice(i, 1); }
}
// 近くの光を 8 個まで uniform へ (固定の光源 + 一瞬の光)
export function pushLights(fixed, cx, cy, cz, tm) {
  const all = [];
  for (const l of FX.lights) all.push({ x: l.x, y: l.y, z: l.z, r: l.r, c: l.c, k: l.t / l.life, d: Math.hypot(l.x - cx, l.y - cy, l.z - cz) - 20 });
  for (const l of fixed) { const d = Math.hypot(l.x - cx, l.y - cy, l.z - cz); if (d < 60) all.push({ x: l.x, y: l.y, z: l.z, r: l.r, c: l.c, k: .85 + Math.sin(tm * 9 + l.x * 3) * .08 + Math.sin(tm * 23 + l.z) * .05, d }); }
  all.sort((a, b) => a.d - b.d);
  for (let i = 0; i < NL; i++) { const l = all[i]; if (!l) { LU.uLP.value[i].set(0, -999, 0, 1); LU.uLC.value[i].set(0, 0, 0); continue; } LU.uLP.value[i].set(l.x, l.y, l.z, l.r); LU.uLC.value[i].set(l.c[0] * l.k, l.c[1] * l.k, l.c[2] * l.k); }
}
export function clearFx() { PS.length = 0; FX.tracers.length = 0; FX.lights.length = 0; }
