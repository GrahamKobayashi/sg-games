// 人影(屍・兵・民間人・死体)を1つの InstancedMesh で描く
import * as THREE from 'three';
import { GB } from './geo.js';
import { peopleMat } from './heatmat.js';
import { scene } from './world.js';
const MAX = 5200;
function humanoid() {
  const g = new GB();
  g.box(-.12, 0, 0, .17, .95, .2, 0, 1, 1, 0, 1); g.box(.12, 0, 0, .17, .95, .2, 0, 1, 1, 0, 2);
  g.box(0, .93, 0, .44, .64, .26, 0, 1, 1, 0, 0);
  g.box(-.3, .9, 0, .13, .66, .15, 0, 1, 1, 0, 3); g.box(.3, .9, 0, .13, .66, .15, 0, 1, 1, 0, 4);
  g.box(0, 1.57, 0, .23, .28, .25, 0, 1, 1, 0, 5);
  // 底面も(倒れた時に見える)
  const geo = g.geom(true); return geo;
}
const geo = humanoid();
const iA = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); iA.setUsage(THREE.DynamicDrawUsage);
geo.setAttribute('iA', iA);
export const mesh = new THREE.InstancedMesh(geo, peopleMat(), MAX);
mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0;
scene.add(mesh);
const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3();
let n = 0;
export function pBegin() { n = 0; }
// pitch: 前に倒す角(這い・死体)  roll: 横倒し
export function pAdd(x, y, z, ry, sx, sy, sz, heat, phase, amp, arm = 0, pitch = 0, roll = 0) {
  if (n >= MAX) return;
  e.set(pitch, ry, roll); q.setFromEuler(e); p.set(x, y, z); s.set(sx * 1.25, sy * 1.25, sz * 1.25); m.compose(p, q, s);
  m.toArray(mesh.instanceMatrix.array, n * 16);
  const a = iA.array, k = n * 4; a[k] = heat; a[k + 1] = phase; a[k + 2] = amp; a[k + 3] = arm;
  n++;
}
export function pEnd() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; iA.needsUpdate = true; }
