// 地面・海・木・畑
import * as THREE from 'three';
import { clamp, lerp, sat, smooth, fbm, vnoise, hash2 } from './util.js';
import { baseH, terrH, biome, nearRoads, ROADS, hit, padAt, NODES } from './geo.js';
import { W, H, TOWNS } from './mapdata.js';
import { GB } from './gb.js';
import { U } from './env.js';
export const CH = 320, CN = 40; const chunks = new Map(); let scene, matN, matF, far, treeMat; const opt = { r: 3, trees: 1 };
const townK = (x, z) => { let k = 0; for (const t of TOWNS) { const u = Math.abs((x - t.x) * t.c + (z - t.z) * t.s) - (t.nx - 1) * t.sp / 2, v = Math.abs(-(x - t.x) * t.s + (z - t.z) * t.c) - (t.nz - 1) * t.sp / 2; k = Math.max(k, smooth(200, 60, Math.max(u, v))); } return k; };
export const forest = (x, z, h) => { const n = fbm(x / 420 + 9, z / 420 - 4, 3); let k = smooth(-.12, .22, n + smooth(40, 170, h) * .42 - smooth(9000, 11500, x) * .22); k *= 1 - smooth(400, 560, h); k *= smooth(2.5, 7, h); const d = Math.hypot(x - 1900, z - 4900); k = Math.max(k, smooth(2100, 900, d) * .9 * smooth(3, 9, h)); return k * (1 - townK(x, z)); };
const field = (x, z, h, sl) => smooth(3, 7, h) * smooth(170, 110, h) * smooth(.16, .07, sl) * (1 - smooth(.25, .5, forest(x, z, h))) * (1 - townK(x, z)) * smooth(-.35, -.1, vnoise(x / 700 + 3, z / 700));
const A = new THREE.Color(), B = new THREE.Color(), GRASS = [new THREE.Color('#76844a'), new THREE.Color('#8a9052'), new THREE.Color('#5d7340')], FOR = new THREE.Color('#38552c'), ROCK = new THREE.Color('#77716a'), SAND = new THREE.Color('#b8a982'), SNOW = new THREE.Color('#e9eef4'), DIRT = new THREE.Color('#84765a'), SEAB = new THREE.Color('#4a6a62');
function colorAt(x, z, h, sl, o, i, road) {
  const n = vnoise(x / 90, z / 90) * .5 + .5; A.copy(GRASS[0]).lerp(GRASS[1], n).lerp(GRASS[2], smooth(.1, .9, vnoise(x / 23, z / 23) * .5 + .5) * .5); const f = forest(x, z, h); A.lerp(FOR, f * .75); A.lerp(DIRT, townK(x, z) * .35 + road * .35); A.lerp(ROCK, smooth(.42, .75, sl)); A.lerp(ROCK, smooth(330, 480, h) * .6); A.lerp(SAND, smooth(4.2, 2, h)); if (h < 0) A.lerp(SEAB, smooth(0, -5, h));
  const s = biome(x, z, h); A.lerp(SNOW, smooth(.35, .62, s + vnoise(x / 30, z / 30) * .12) * (1 - smooth(.6, 1.1, sl)) * smooth(.6, 2, h)); o[i] = A.r; o[i + 1] = A.g; o[i + 2] = A.b; return s;
}
function mat(near) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uN: U.noise, uBox: U.box, uTime: U.time }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aF;varying float vF;varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF;vW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vF;varying vec3 vW;uniform sampler2D uN;uniform vec4 uBox;').replace('#include <color_fragment>', `#include <color_fragment>
${near ? '' : 'if(vW.x>uBox.x&&vW.x<uBox.y&&vW.z>uBox.z&&vW.z<uBox.w)discard;'}
vec4 n1=texture2D(uN,vW.xz*.021);vec4 n2=texture2D(uN,vW.xz*.11);float dt=distance(vW,cameraPosition);
if(vF>.02){float a=floor(vW.x/900.)*1.7+floor(vW.z/900.)*2.3;float cs=cos(a),sn=sin(a);vec2 p=vec2(vW.x*cs-vW.z*sn,vW.x*sn+vW.z*cs);vec2 sz=vec2(58.,31.);p.x+=step(1.,mod(floor(p.y/sz.y),2.))*22.;vec2 c=floor(p/sz),f=fract(p/sz)*sz;float r=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);
vec3 fc=r<.34?vec3(.22,.36,.08):r<.58?vec3(.46,.4,.1):r<.72?vec3(.2,.14,.075):r<.86?vec3(.12,.26,.07):vec3(.3,.36,.13);float row=sin((r<.5?f.y:f.x)*(r<.72?5.2:3.1));float fade=smoothstep(260.,40.,dt);fc*=1.+row*.2*fade;float e=min(min(f.x,sz.x-f.x),min(f.y,sz.y-f.y));fc=mix(vec3(.24,.23,.13),fc,smoothstep(.7,1.5,e));float snowy=step(.62,min(diffuseColor.r,diffuseColor.b));diffuseColor.rgb=mix(diffuseColor.rgb,fc,smoothstep(.3,.55,vF+n1.r*.2-.1)*(1.-snowy*.8));}
diffuseColor.rgb*=.72+n1.r*.34+(n2.g-.5)*.42*smoothstep(500.,20.,dt)+(n2.b-.5)*.16*smoothstep(60.,5.,dt);`);
  }; m.customProgramCacheKey = () => near ? 'tn' : 'tf'; return m;
}
function gridGeo(x0, z0, n, cs, hf, near) {
  const m = n + 3, hs = new Float32Array(m * m); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) hs[i + j * m] = hf(x0 + (i - 1) * cs, z0 + (j - 1) * cs);
  const k = n + 1, sk = near ? 4 * k : 0, N = k * k + sk, p = new Float32Array(N * 3), nn = new Float32Array(N * 3), c = new Float32Array(N * 3), f = new Float32Array(N); let q = 0;
  for (let j = 0; j < k; j++) for (let i = 0; i < k; i++, q++) { const o = i + 1 + (j + 1) * m, x = x0 + i * cs, z = z0 + j * cs, h = hs[o], dx = (hs[o - 1] - hs[o + 1]) / (2 * cs), dz = (hs[o - m] - hs[o + m]) / (2 * cs), l = Math.hypot(dx, 1, dz), sl = Math.hypot(dx, dz); p[q * 3] = x - x0; p[q * 3 + 1] = h; p[q * 3 + 2] = z - z0; nn[q * 3] = dx / l; nn[q * 3 + 1] = 1 / l; nn[q * 3 + 2] = dz / l; const s = colorAt(x, z, h, sl, c, q * 3, 0); f[q] = field(x, z, h, sl) * (1 - smooth(.3, .5, s) * .5); }
  const idx = []; const cx = x0, cz = z0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = i + j * k; if (near && holeAt(cx + (i + .5) * cs, cz + (j + .5) * cs, cs, hs[i + 1 + (j + 1) * m])) continue; idx.push(a, a + k, a + 1, a + 1, a + k, a + k + 1); }
  if (near) { const ed = [[0, 1], [n * k, 1], [0, k], [n, k]]; ed.forEach(([s0, st], e) => { const b = q; for (let i = 0; i < k; i++, q++) { const a = (s0 + i * st) * 3; for (let d = 0; d < 3; d++) { p[q * 3 + d] = p[a + d]; nn[q * 3 + d] = nn[a + d]; c[q * 3 + d] = c[a + d]; } p[q * 3 + 1] -= 7; f[q] = f[a / 3]; if (i) { const a0 = s0 + (i - 1) * st, a1 = s0 + i * st, b0 = b + i - 1, b1 = b + i; if (e === 0 || e === 3) idx.push(a0, a1, b0, b0, a1, b1); else idx.push(a0, b0, a1, a1, b0, b1); } } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aF', new THREE.BufferAttribute(f, 1)); g.setIndex(idx); return g;
}
/** 隧道の口: 道に重なる斜面を抜く */
export const PORTALS = [];
function holeAt(x, z, cs, h) { for (const p of PORTALS) { const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz > 3600) continue; const f = dx * p.tx + dz * p.tz, l = Math.abs(-p.tz * dx + p.tx * dz); if (f > -6 && f < 26 && l < p.w + 1) return true; } return false; }
/* 木 */
const TG = {};
function treeGeos() {
  const ced = (n, seg) => { const g = new GB(); if (n > 1) g.cyl(0, 0, 0, .22, .16, 1.8, 5, '#5a4430', 'y', 0); for (let i = 0; i < n; i++) { const y = (n > 1 ? 1.3 : .6) + i * (n > 2 ? 2.2 : 3.1), r = (n > 1 ? 1.9 : 2) * (1 - i / (n + .8)); g.cyl(0, y, 0, r, i === n - 1 ? 0 : r * .32, n > 1 ? (n > 2 ? 3.1 : 4.3) : 8, seg, i % 2 ? '#ffffff' : '#dcdcdc', 'y', 0); } return g.geo(); };
  const leaf = (hi) => { const g = new GB(); g.cyl(0, 0, 0, .24, .16, 2.4, 5, '#6a5038', 'y', 0); if (hi) { g.sph(0, 4.2, 0, 2.2, 7, 5, '#ffffff', .95); g.sph(1.1, 3.5, .5, 1.5, 6, 4, '#dedede', .9); g.sph(-1, 3.6, -.6, 1.6, 6, 4, '#e8e8e8', .9); } else g.sph(0, 4, 0, 2.5, 5, 3, '#f0f0f0', .95); return g.geo(); };
  TG.c0 = ced(3, 7); TG.c1 = ced(1, 5); TG.b0 = leaf(1); TG.b1 = leaf(0); const bu = new GB(); bu.sph(0, .5, 0, 1, 6, 4, '#ffffff', .75, 0); TG.s0 = bu.geo();
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), Yx = new THREE.Vector3(0, 1, 0), _col = new THREE.Color();
function trees(x0, z0) {
  const L = { c: [], b: [], s: [] }, st = 13; const n = Math.floor(CH / st);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const gx = Math.round(x0 / st) + i, gz = Math.round(z0 / st) + j, a = hash2(gx, gz), b = hash2(gx + 991, gz - 77), d = hash2(gx - 313, gz + 555), x = x0 + (i + a) * st, z = z0 + (j + b) * st; const bh = baseH(x, z); if (bh < 2.4) continue; const f = forest(x, z, bh); const inTown = townK(x, z); const p = Math.max(f * .95, .035 * (1 - inTown)); if (d > p * opt.trees) { continue; }
    let ok = true; for (const k of nearRoads(x, z)) { const q = hit(k); if (q.d < q.r.hw + (q.r.F[q.i] === 2 ? 0 : 7.5)) { ok = false; break; } } if (!ok || padAt(x, z, 6)) continue; for (const id of ['misakig']) { const t = NODES[id]; if (Math.hypot(x - t.x, z - t.z) < 32) ok = false; } if (!ok) continue;
    const h = terrH(x, z), sl = Math.abs(terrH(x + 3, z) - h) + Math.abs(terrH(x, z + 3) - h); if (sl > 4.6) continue; const sn = biome(x, z, h), ced = hash2(gx + 5, gz + 9) < .3 + smooth(40, 160, h) * .5 + smooth(2600, 1500, Math.hypot(x - 1900, z - 4900)) * .5 + sn; const sz = .75 + hash2(gx * 3, gz * 7) * .75;
    const v = hash2(gx + 71, gz + 13), t = ced ? L.c : L.b; const c = _col; if (ced) c.setHSL(.29 + v * .06, .32, .13 + v * .05); else c.setHSL(.2 + v * .1, .42, .17 + v * .08); if (z > 9300 && !ced) c.setHSL(.24, .5, .2); if (sn > .5) c.lerp(SNOW, clamp((sn - .4) * 1.3, 0, ced ? .72 : .5)); t.push([x - x0, h - .3, z - z0, sz * (ced ? 1.12 : 1), v * 6.28, c.r, c.g, c.b]);
  } return L;
}
function inst(l, g, cast) { const m = new THREE.InstancedMesh(g, treeMat, l.length); l.forEach((t, i) => { _p.set(t[0], t[1], t[2]); _q.setFromAxisAngle(Yx, t[4]); _s.set(t[3], t[3] * (.9 + (t[4] % 1) * .3), t[3]); m.setMatrixAt(i, _m.compose(_p, _q, _s)); m.setColorAt(i, _col.setRGB(t[5], t[6], t[7])); }); m.castShadow = cast; m.receiveShadow = false; m.computeBoundingSphere(); return m; }
export function initTerrain(sc, o) {
  scene = sc; Object.assign(opt, o); matN = mat(true); matF = mat(false); treeMat = new THREE.MeshLambertMaterial({ vertexColors: true }); treeGeos();
  const fc = 70, nx = Math.ceil((W + 2400) / fc); const farH = (x, z) => { const d = Math.max(-x, x - W, -z, z - H); if (d > 700) return -30; let h = terrH(x, z); return h; };
  const g = gridGeo(-1200, -2600, nx, fc, farH, false); far = new THREE.Mesh(g, matF); far.position.set(-1200, -.6, -2600); far.receiveShadow = false; far.frustumCulled = false; scene.add(far);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(44000, 44000, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: true, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { ...U }), vertexShader: `varying vec3 w;
#include <fog_pars_vertex>
void main(){w=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, fragmentShader: `varying vec3 w;uniform float time;uniform vec3 sun,sunC,sky,hor;uniform sampler2D noise;
#include <common>
#include <fog_pars_fragment>
void main(){vec3 V=normalize(cameraPosition-w);float d=distance(cameraPosition,w);vec2 a=texture2D(noise,w.xz*.012+time*.008).rg+texture2D(noise,w.xz*.031-time*.011).rg+texture2D(noise,w.xz*.11+vec2(time*.03,0.)).gr*.6;a=(a-1.3)*.34*(1./(1.+d*.0009));vec3 N=normalize(vec3(a.x,1.,a.y));float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 rc=mix(hor,sky,1.-pow(1.-R.y,3.));vec3 deep=(sky*.16+vec3(.004,.02,.022))*(.4+hor.g);vec3 c=mix(deep,rc,F)+sunC*pow(max(dot(R,sun),0.),220.)*3.*step(0.,sun.y);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
#include <fog_fragment>
}` })); sea.position.set(W / 2, 0, H / 2); scene.add(sea);
}
export function updateTerrain(px, pz, budget = 1) {
  const cx = Math.floor(px / CH), cz = Math.floor(pz / CH), r = opt.r; let made = 0; const want = [];
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) want.push([Math.max(Math.abs(i), Math.abs(j)) + (Math.abs(i) + Math.abs(j)) * .01, cx + i, cz + j]); want.sort((a, b) => a[0] - b[0]);
  for (const [d, i, j] of want) {
    const k = i + ',' + j; let c = chunks.get(k); if (!c) { if (made >= budget) continue; made++; const x0 = i * CH, z0 = j * CH, g = gridGeo(x0, z0, CN, CH / CN, terrH, true); g.computeBoundingSphere(); const m = new THREE.Mesh(g, matN); m.position.set(x0, 0, z0); m.receiveShadow = true; scene.add(m); c = { m, i, j, x0, z0, T: trees(x0, z0), lod: -1, g: null }; chunks.set(k, c); }
    const dx = Math.max(c.x0 - px, 0, px - c.x0 - CH), dz = Math.max(c.z0 - pz, 0, pz - c.z0 - CH), dd = Math.hypot(dx, dz), lod = dd < 130 ? 0 : 1; if (lod !== c.lod) { if (c.lod === 0 && dd < 175) continue; c.lod = lod; if (c.g) { scene.remove(c.g); c.g.children.forEach(m => m.dispose()); } c.g = new THREE.Group(); c.g.position.set(c.x0, 0, c.z0); for (const t of ['c', 'b']) if (c.T[t].length) c.g.add(inst(c.T[t], TG[t + lod], lod === 0)); scene.add(c.g); }
  }
  for (const [k, c] of chunks) if (Math.abs(c.i - cx) > r + 1 || Math.abs(c.j - cz) > r + 1) { scene.remove(c.m); c.m.geometry.dispose(); if (c.g) { scene.remove(c.g); c.g.children.forEach(m => m.dispose()); } chunks.delete(k); }
  // 遠景を隠す範囲: 揃っている矩形
  let R = r; for (; R >= 0; R--) { let ok = true; for (let j = -R; j <= R && ok; j++) for (let i = -R; i <= R; i++) if (!chunks.has((cx + i) + ',' + (cz + j))) { ok = false; break; } if (ok) break; }
  if (R >= 0) U.box.value.set((cx - R) * CH, (cx + R + 1) * CH, (cz - R) * CH, (cz + R + 1) * CH); else U.box.value.set(0, 0, 0, 0); return made;
}
