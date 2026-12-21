// 塊(16×16×64)ごとの面作り
import * as THREE from 'three';
import { BL, B } from './defs.js';
import { WD, W, H, CS, NC, get, idx } from './world.js';
import { FACE_L, LAYER } from './tex.js';
import { LU, LIGHT_GLSL } from './shade.js';
// 面: 0 +x,1 -x,2 +y,3 -y,4 +z,5 -z
const FN = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// 各面の4頂点 (反時計回り, 外から見て)
const FV = [
  [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]],
  [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
  [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
  [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
  [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]],
];
const UV = [[0, 1], [1, 1], [1, 0], [0, 0]];
class Buf {
  constructor() { this.p = []; this.n = []; this.t = []; this.i = []; this.v = 0; }
  quad(ps, nx, ny, nz, layer, light, uvs = UV, flip = false) {
    const v = this.v;
    for (let k = 0; k < 4; k++) { const p = ps[k]; this.p.push(Math.round(p[0] * 16), Math.round(p[1] * 16), Math.round(p[2] * 16)); this.n.push(nx, ny, nz); this.t.push(Math.round(uvs[k][0] * 16), Math.round(uvs[k][1] * 16), layer, light[k]); }
    if (flip) this.i.push(v, v + 1, v + 3, v + 1, v + 2, v + 3); else this.i.push(v, v + 1, v + 2, v, v + 2, v + 3);
    this.v += 4;
  }
  geo() {
    if (!this.v) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Int16BufferAttribute(new Int16Array(this.p), 3));
    g.setAttribute('aN', new THREE.Int8BufferAttribute(new Int8Array(this.n), 3));
    g.setAttribute('aT', new THREE.Uint8BufferAttribute(new Uint8Array(this.t), 4));
    g.setIndex(this.v > 65535 ? new THREE.Uint32BufferAttribute(new Uint32Array(this.i), 1) : new THREE.Uint16BufferAttribute(new Uint16Array(this.i), 1));
    return g;
  }
}
const VS = `
attribute vec3 aN;attribute vec4 aT;uniform float uTime;
varying vec3 vWp,vN;varying vec3 vUv;varying float vAo,vSky;
void main(){vec3 p=position/16.;vec4 wp=modelMatrix*vec4(p,1.);vWp=wp.xyz;vN=aN;
vUv=vec3(aT.x/16.,aT.y/16.,aT.z);float l=aT.w;vAo=mod(l,4.);vSky=floor(l/4.)/15.;
vAo=.5+vAo/3.*.5;
#ifdef WATER
wp.y-=.12+sin(wp.x*.7+uTime*1.3)*.03+sin(wp.z*.9+uTime)*.03;
#endif
gl_Position=projectionMatrix*viewMatrix*wp;}`;
const FS = `precision highp sampler2DArray;
uniform sampler2DArray uTex;
varying vec3 vWp,vN;varying vec3 vUv;varying float vAo,vSky;
${LIGHT_GLSL}
void main(){vec4 c=texture(uTex,vUv);
#ifdef CUT
if(c.a<.5)discard;
#endif
vec3 n=normalize(vN);
#ifdef CUT
if(!gl_FrontFacing)n=-n;
#endif
vec3 col=c.rgb*lightAt(vWp,n,vSky,vAo);
float a=1.;
#ifdef WATER
a=.78;col+=uSunCol*pow(max(dot(reflect(normalize(vWp-uCam),vec3(0,1,0)),uSunDir),0.),40.)*.6*vSky;
#endif
col=mix(col,col*vec3(1.25,.55,.5),uRed*.6);
gl_FragColor=vec4(fogIt(col,vWp),a);}`;
export const MATS = {};
export function makeMaterials(tex) {
  const u = Object.assign({ uTex: { value: tex } }, LU);
  MATS.solid = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, glslVersion: null });
  MATS.cut = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, defines: { CUT: 1 }, side: THREE.DoubleSide });
  MATS.water = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, defines: { WATER: 1 }, transparent: true, depthWrite: false });
  return MATS;
}
// 空の光と陰り
const sk = (x, y, z) => { if (x < 0 || z < 0 || x >= W || z >= W) return 1; return y >= WD.top[x + z * W] ? 1 : 0; };
const occ = (x, y, z) => { const id = get(x, y, z); return id && BL[id].opaque ? 1 : 0; };
function vertLight(x, y, z, f, vx, vy, vz) {
  // 面の外側の升 (x,y,z)+n から見た頂点の周り
  const n = FN[f]; const ox = x + n[0], oy = y + n[1], oz = z + n[2];
  // 面に平行な2軸
  let ax, ay, az, bx, by, bz;
  if (n[0]) { ax = 0; ay = 1; az = 0; bx = 0; by = 0; bz = 1; } else if (n[1]) { ax = 1; ay = 0; az = 0; bx = 0; by = 0; bz = 1; } else { ax = 1; ay = 0; az = 0; bx = 0; by = 1; bz = 0; }
  const sa = (n[0] ? vy : vx) ? 1 : -1, sb = (n[0] ? vz : n[1] ? vz : vy) ? 1 : -1;
  const s1 = occ(ox + ax * sa, oy + ay * sa, oz + az * sa), s2 = occ(ox + bx * sb, oy + by * sb, oz + bz * sb), c = occ(ox + ax * sa + bx * sb, oy + ay * sa + by * sb, oz + az * sa + bz * sb);
  const ao = s1 && s2 ? 0 : 3 - (s1 + s2 + c);
  const s = sk(ox, oy, oz) + sk(ox + ax * sa, oy + ay * sa, oz + az * sa) + sk(ox + bx * sb, oy + by * sb, oz + bz * sb) + sk(ox + ax * sa + bx * sb, oy + ay * sa + by * sb, oz + az * sa + bz * sb);
  return ao | (Math.round(s / 4 * 15) << 2);
}
const tmpL = [0, 0, 0, 0];
function cubeFace(buf, x, y, z, lx, lz, f, layer, x0 = 0, y0 = 0, z0 = 0, x1 = 1, y1 = 1, z1 = 1) {
  const fv = FV[f], ps = [];
  for (let k = 0; k < 4; k++) { const v = fv[k]; ps.push([lx + (v[0] ? x1 : x0), y + (v[1] ? y1 : y0), lz + (v[2] ? z1 : z0)]); tmpL[k] = vertLight(x, y, z, f, v[0], v[1], v[2]); }
  // 陰りの向きに合わせて対角を選ぶ
  const flip = (tmpL[0] & 3) + (tmpL[2] & 3) < (tmpL[1] & 3) + (tmpL[3] & 3);
  let uvs = UV;
  if (y1 - y0 < 1 && f !== 2 && f !== 3) uvs = [[0, 1], [1, 1], [1, 1 - (y1 - y0)], [0, 1 - (y1 - y0)]];
  buf.quad(ps, FN[f][0], FN[f][1], FN[f][2], layer, tmpL.slice(), uvs, flip);
}
function flatLight(x, y, z) { const s = sk(x, y, z) * 15; const l = 3 | (s << 2); return [l, l, l, l]; }
export function buildChunk(cx, cz) {
  const S = new Buf(), C = new Buf(), Wt = new Buf();
  const bx = cx * CS, bz = cz * CS;
  let maxY = 0;
  for (let lz = 0; lz < CS; lz++) for (let lx = 0; lx < CS; lx++) { const t = WD.top[bx + lx + (bz + lz) * W]; if (t > maxY) maxY = t; }
  maxY = Math.min(H - 1, maxY + 12);
  for (let y = 0; y <= maxY; y++) for (let lz = 0; lz < CS; lz++) for (let lx = 0; lx < CS; lx++) {
    const x = bx + lx, z = bz + lz; const id = WD.b[x + z * W + y * W * W]; if (!id) continue;
    const b = BL[id]; const sh = b.shape;
    if (sh === 'cube' || sh === 'leaves' || sh === 'frame' || sh === 'glass') {
      const buf = sh === 'cube' ? S : C;
      for (let f = 0; f < 6; f++) {
        const n = FN[f]; const nid = get(x + n[0], y + n[1], z + n[2]);
        if (nid) { const nb = BL[nid]; if (nb.opaque) continue; if (nid === id && sh !== 'leaves') continue; if (sh === 'leaves' && (nid === id) && f !== 2) continue; }
        if (y === 0 && f === 3) continue;
        cubeFace(buf, x, y, z, lx, lz, f, FACE_L[id * 6 + f]);
      }
    } else if (sh === 'cross') {
      const L = FACE_L[id * 6], l = flatLight(x, y, z); const o = (sh === 'cross' && id === B.trash) ? 0 : .15;
      C.quad([[lx + o, y, lz + o], [lx + 1 - o, y, lz + 1 - o], [lx + 1 - o, y + 1, lz + 1 - o], [lx + o, y + 1, lz + o]], .7, 0, -.7, L, l);
      C.quad([[lx + 1 - o, y, lz + o], [lx + o, y, lz + 1 - o], [lx + o, y + 1, lz + 1 - o], [lx + 1 - o, y + 1, lz + o]], .7, 0, .7, L, l);
    } else if (sh === 'spike' || sh === 'torch' || sh === 'campfire') {
      const L = FACE_L[id * 6], l = flatLight(x, y, z); const hgt = sh === 'torch' ? .8 : sh === 'campfire' ? .8 : 1; const o = sh === 'torch' ? .3 : 0;
      for (const [a, c] of [[.5, 0], [0, .5]]) {
        if (a) C.quad([[lx + a, y, lz + o], [lx + a, y, lz + 1 - o], [lx + a, y + hgt, lz + 1 - o], [lx + a, y + hgt, lz + o]], 1, 0, 0, L, l);
        else C.quad([[lx + o, y, lz + c], [lx + 1 - o, y, lz + c], [lx + 1 - o, y + hgt, lz + c], [lx + o, y + hgt, lz + c]], 0, 0, 1, L, l);
      }
      if (sh === 'spike') { for (const [a] of [[.2], [.8]]) C.quad([[lx + a, y, lz], [lx + a, y, lz + 1], [lx + a, y + hgt, lz + 1], [lx + a, y + hgt, lz]], 1, 0, 0, L, l); }
    } else if (sh === 'door') {
      const m = WD.m[x + z * W + y * W * W]; const axis = m & 1, open = m & 2, upper = m & 4; const L = FACE_L[id * 6];
      // 閉: 升の中央に薄い板 / 開: 端に回した板
      let x0, x1, z0, z1; const t = .09;
      if (!open) { if (axis === 0) { x0 = 0; x1 = 1; z0 = .5 - t; z1 = .5 + t; } else { z0 = 0; z1 = 1; x0 = .5 - t; x1 = .5 + t; } }
      else { if (axis === 0) { x0 = 0; x1 = t * 2; z0 = 0; z1 = 1; } else { z0 = 0; z1 = t * 2; x0 = 0; x1 = 1; } }
      for (let f = 0; f < 6; f++) { if (f === 2 && !upper && get(x, y + 1, z) === id) continue; if (f === 3 && upper) continue; cubeFace(S, x, y, z, lx, lz, f, L, x0, 0, z0, x1, 1, z1); }
    } else if (sh === 'ladder') {
      const m = WD.m[x + z * W + y * W * W] & 3; const L = FACE_L[id * 6], l = flatLight(x, y, z); const e = .06;
      // m: 0 +x壁, 1 -x壁, 2 +z壁, 3 -z壁 (梯子が張り付く側)
      if (m === 0) C.quad([[lx + 1 - e, y, lz], [lx + 1 - e, y, lz + 1], [lx + 1 - e, y + 1, lz + 1], [lx + 1 - e, y + 1, lz]], -1, 0, 0, L, l);
      else if (m === 1) C.quad([[lx + e, y, lz + 1], [lx + e, y, lz], [lx + e, y + 1, lz], [lx + e, y + 1, lz + 1]], 1, 0, 0, L, l);
      else if (m === 2) C.quad([[lx + 1, y, lz + 1 - e], [lx, y, lz + 1 - e], [lx, y + 1, lz + 1 - e], [lx + 1, y + 1, lz + 1 - e]], 0, 0, -1, L, l);
      else C.quad([[lx, y, lz + e], [lx + 1, y, lz + e], [lx + 1, y + 1, lz + e], [lx, y + 1, lz + e]], 0, 0, 1, L, l);
    } else if (sh === 'slab') {
      const L = FACE_L[id * 6];
      for (let f = 0; f < 6; f++) { if (f === 3) continue; const n = FN[f]; const nid = get(x + n[0], y + n[1], z + n[2]); if (f !== 2 && nid && BL[nid].opaque) continue; cubeFace(S, x, y, z, lx, lz, f, L, .05, 0, .05, .95, .16, .95); }
    } else if (sh === 'water') {
      const L = FACE_L[id * 6];
      for (let f = 0; f < 6; f++) { const n = FN[f]; const nid = get(x + n[0], y + n[1], z + n[2]); if (nid === id) continue; if (nid && BL[nid].opaque) continue; if (f === 3) continue; cubeFace(Wt, x, y, z, lx, lz, f, L); }
    }
  }
  return { s: S.geo(), c: C.geo(), w: Wt.geo() };
}
// ---- 塊の管理 ----
export const CH = { meshes: new Map(), scene: null, radius: 7 };
export function initChunks(scene) { CH.scene = scene; }
function disposeChunk(k) { const e = CH.meshes.get(k); if (!e) return; for (const m of e.list) { CH.scene.remove(m); m.geometry.dispose(); } CH.meshes.delete(k); }
export function rebuild(k) {
  disposeChunk(k);
  const cx = k % NC, cz = (k / NC) | 0; const r = buildChunk(cx, cz); const list = [];
  for (const [g, mat] of [[r.s, MATS.solid], [r.c, MATS.cut], [r.w, MATS.water]]) {
    if (!g) continue; const m = new THREE.Mesh(g, mat); m.position.set(cx * CS, 0, cz * CS); m.matrixAutoUpdate = false; m.updateMatrix();
    g.boundingBox = new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(CS, H, CS)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(8, H / 2, 8), 40);
    if (mat === MATS.water) m.renderOrder = 2;
    CH.scene.add(m); list.push(m);
  }
  CH.meshes.set(k, { list });
}
// 近い塊から作る / 汚れた塊を直す / 遠い塊は捨てる
export function updateChunks(px, pz, budget = 3, all = false) {
  const pcx = px / CS, pcz = pz / CS, R = CH.radius; let n = 0;
  // 汚れた塊(近い順)
  if (WD.dirty.size) { const ds = [...WD.dirty].sort((a, b) => dist(a) - dist(b)); for (const k of ds) { if (dist(k) > R + 1) { WD.dirty.delete(k); disposeChunk(k); continue; } rebuild(k); WD.dirty.delete(k); if (++n >= budget * 2 && !all) return; } }
  function dist(k) { return Math.hypot((k % NC) + .5 - pcx, ((k / NC) | 0) + .5 - pcz); }
  const want = [];
  for (let cz = Math.max(0, Math.floor(pcz - R)); cz <= Math.min(NC - 1, Math.floor(pcz + R)); cz++) for (let cx = Math.max(0, Math.floor(pcx - R)); cx <= Math.min(NC - 1, Math.floor(pcx + R)); cx++) { const k = cx + cz * NC; if (!CH.meshes.has(k) && dist(k) <= R) want.push(k); }
  want.sort((a, b) => dist(a) - dist(b));
  for (const k of want) { rebuild(k); if (++n >= budget && !all) break; }
  for (const k of [...CH.meshes.keys()]) if (dist(k) > R + 1.5) disposeChunk(k);
}
export function clearChunks() { for (const k of [...CH.meshes.keys()]) disposeChunk(k); }
