// 描画の土台: 描画器・空・地形・防壁・戦域ごとの小物
import * as THREE from 'three';
import { Builder, WMAT } from './models.js';
import { makeNoise, mulberry, clamp } from './util.js';
import { WALL_Z } from './defs.js';

export const canvas = document.getElementById('c');
export const soft = (() => { try { const gl = document.createElement('canvas').getContext('webgl2'); const d = gl && gl.getExtension('WEBGL_debug_renderer_info'); const r = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; return /swiftshader|llvmpipe|software/i.test(r); } catch (e) { return false; } })();
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: !soft, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(50, 1, .3, 900);
export const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.3); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true; scene.add(sun); scene.add(sun.target);
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 70, bottom: -70, near: 1, far: 300 });
sun.shadow.bias = -.0006; sun.shadow.normalBias = .3;
scene.fog = new THREE.Fog(0xffffff, 60, 300);
// 爆発の照り返し用 (常に置いて、明るさだけ変える)
// 照明弾(夜の港)
export const flareLight = new THREE.PointLight(0xfff0d0, 0, 170, 1.2); scene.add(flareLight);
export const flashLights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffa050, 0, 30, 1.6); scene.add(l); return l; });

const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, night: { value: 0 } },
  vertexShader: 'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
  fragmentShader: `uniform vec3 top,bot,sunCol,sunDir;uniform float night;varying vec3 vp;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  void main(){float y=vp.y;vec3 c=mix(bot,top,smoothstep(-.02,.5,y));float s=max(0.,dot(vp,sunDir));
  c+=sunCol*(pow(s,600.)*3.+pow(s,10.)*.3*(1.-night*.6));
  vec2 q=vec2(atan(vp.x,vp.z)*40.,y*60.);vec2 id=floor(q);float st=step(.992,h(id))*smoothstep(.05,.4,y)*night;c+=st*vec3(.9,.95,1.)*smoothstep(.45,.0,length(fract(q)-.5));
  gl_FragColor=vec4(c,1.);}`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat); sky.renderOrder = -1; scene.add(sky);

// ---- 地形 ----
let noise = makeNoise(1), TH = null;
const FIELD = 31; // 敵が歩ける幅(片側)
export const FIELD_W = FIELD;
export function groundAt(x, z) {
  const ax = Math.abs(x);
  let h = noise.fbm(x * .02, z * .02, 3) * .6;
  const side = Math.max(0, ax - 40); h += Math.pow(side, 1.35) * .22 + noise.fbm(x * .015 + 7, z * .015, 3) * side * .12;
  const far = Math.max(0, -z - 230); h += far * .25;
  if (z > WALL_Z + 1) h = h * .3 - .9; // 塹壕の床
  if (TH && TH.id === 'port' && z < -205 && ax < 60) h = -3; // 海
  return h;
}
const world = new THREE.Group(); scene.add(world);
const terrMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const waterMat = new THREE.MeshLambertMaterial({ color: 0x0a1424, transparent: true, opacity: .92, emissive: 0x050a14 });
const propMat = WMAT;
export const wallSegs = [];
export let water = null;
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
export { glowTex };

export function buildTheater(th, seed = 1) {
  TH = th; noise = makeNoise(seed * 31 + th.pal * 7);
  for (const c of [...world.children]) { world.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== propMat && o.material !== terrMat && o.material !== waterMat) o.material.dispose?.(); }); }
  wallSegs.length = 0; water = null;
  const rnd = mulberry(seed * 7 + 3);
  // 空と光
  skyMat.uniforms.top.value.set(th.sky[0]); skyMat.uniforms.bot.value.set(th.sky[1]); skyMat.uniforms.night.value = th.night ? 1 : 0;
  const sd = th.night ? new THREE.Vector3(-.3, .5, -1).normalize() : th.id === 'desert' ? new THREE.Vector3(.55, .3, -1).normalize() : new THREE.Vector3(-.4, .55, -1).normalize();
  // 光は手前(陣地側)から当てて敵を見やすく。空の太陽は奥に描く
  const ld = new THREE.Vector3(sd.x * .8, Math.max(.55, sd.y + .3), .7).normalize();
  skyMat.uniforms.sunDir.value.copy(sd); skyMat.uniforms.sunCol.value.set(th.sun);
  sun.color.set(th.sun); sun.intensity = th.night ? 1.25 : th.id === 'ruin' ? 1.7 : 2.3;
  sun.position.set(ld.x * 150, ld.y * 150, ld.z * 150 - 40); sun.target.position.set(0, 0, -40);
  hemi.color.set(th.night ? 0x5a6a9a : th.sky[1]); hemi.groundColor.set(th.ground[1]); hemi.intensity = th.night ? 1.15 : 1.25;
  scene.fog.color.set(th.fog); scene.fog.near = th.night ? 60 : 70; scene.fog.far = th.night ? 270 : 320;
  renderer.toneMappingExposure = th.night ? 1.45 : 1.0;
  // 地面
  const W = 320, D = 380, sx = 96, sz = 120;
  const g = new THREE.PlaneGeometry(W, D, sx, sz); g.rotateX(-Math.PI / 2); g.translate(0, 0, -D / 2 + 40);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const c0 = new THREE.Color(th.ground[0]), c1 = new THREE.Color(th.ground[1]), c2 = new THREE.Color(th.ground[2]), cr = new THREE.Color(th.road), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = groundAt(x, z); pos.setY(i, h);
    const n = noise(x * .05, z * .05) * .5 + .5, n2 = noise(x * .2 + 3, z * .2) * .5 + .5;
    tmp.copy(c0).lerp(c1, n * .8).lerp(c2, n2 * .35);
    const road = Math.max(0, 1 - Math.abs(x + Math.sin(z * .02) * 6) / 7) * (z < WALL_Z - 2 ? 1 : 0);
    tmp.lerp(cr, road * .55);
    if (Math.abs(x) > 40) tmp.lerp(c1, clamp((Math.abs(x) - 40) / 30, 0, 1) * .5);
    if (z > WALL_Z + 1) tmp.lerp(new THREE.Color(0x4a4036), .5);
    col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, terrMat); ground.receiveShadow = true; world.add(ground);
  // 遠くの山
  const mb = Builder();
  for (let i = 0; i < 26; i++) { const a = (i / 26 - .5) * 2.6, r = 300 + rnd() * 60, hh = 40 + rnd() * 70; mb.cone(30 + rnd() * 40, hh, Math.sin(a) * r, hh / 2 - 5, -Math.cos(a) * r - 40, tmp.copy(new THREE.Color(th.sky[1])).lerp(new THREE.Color(th.ground[1]), .55).multiplyScalar(th.night ? .5 : .62).getHex(), 5, 0, rnd() * 3); }
  world.add(new THREE.Mesh(mb.build(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));
  // 小物
  const pb = Builder(), cast = Builder();
  const P = (fn) => fn(pb);
  const sidePos = (minAx = 36) => { let x, z; do { x = (rnd() * 2 - 1) * 120; z = -10 - rnd() * 240; } while (Math.abs(x) < minAx); return [x, z]; };
  const rockCol = th.id === 'snow' ? 0x8a929c : th.id === 'desert' ? 0x9a6a46 : 0x5a5650;
  for (let i = 0; i < 70; i++) { const [x, z] = sidePos(34); const s = 1 + rnd() * 4; cast.dodec(s, x, groundAt(x, z) + s * .3, z, rockCol, 1, .7 + rnd() * .5, 1, rnd() * 3, rnd() * 3); if (th.id === 'snow') cast.dodec(s * .8, x, groundAt(x, z) + s * .75, z, 0xf0f4f8, 1, .35, 1, 0, rnd() * 3); }
  // 戦場の中の小さな岩・対戦車障害
  for (let i = 0; i < 26; i++) { const x = (rnd() * 2 - 1) * 30, z = -25 - rnd() * 170, s = .4 + rnd() * .8; pb.dodec(s, x, groundAt(x, z), z, rockCol, 1, .6, 1, rnd() * 3, rnd() * 3); }
  for (let i = 0; i < 8; i++) { const x = (rnd() * 2 - 1) * 30, z = -20 - rnd() * 60, y = groundAt(x, z), ry = rnd() * 3; pb.box(.2, .2, 1.8, x, y + .55, z, 0x5a5a58, .7, ry, 0); pb.box(.2, .2, 1.8, x, y + .55, z, 0x5a5a58, -.7, ry, 0); pb.box(1.8, .2, .2, x, y + .55, z, 0x5a5a58, 0, ry, .7); }
  if (th.id === 'desert') {
    for (let i = 0; i < 9; i++) { const [x, z] = sidePos(48); const h = 8 + rnd() * 16, r = 8 + rnd() * 10; cast.cyl(r * .8, r, h, x, groundAt(x, z) + h / 2 - 1, z, 0xb07a50, 7); cast.cyl(r * .82, r * .8, 1.2, x, groundAt(x, z) + h - .4, z, 0xc89064, 7); }
    for (let i = 0; i < 10; i++) { const x = (i % 2 ? -1 : 1) * (36 + rnd() * 4), z = -10 - i * 24; const y = groundAt(x, z); cast.box(.2, 7, .2, x, y + 3.5, z, 0x5a4030); cast.box(1.6, .15, .15, x, y + 6.6, z, 0x5a4030); }
    wreck(cast, 22, groundAt(22, -70), -70, rnd); wreck(cast, -18, groundAt(-18, -120), -120, rnd);
  } else if (th.id === 'snow') {
    for (let i = 0; i < 90; i++) { const [x, z] = sidePos(36); const y = groundAt(x, z), h = 5 + rnd() * 7; cast.cyl(.25, .3, h * .3, x, y + h * .15, z, 0x4a3828, 6); for (let k = 0; k < 3; k++) cast.cone(h * (.32 - k * .07), h * .45, x, y + h * (.35 + k * .22), z, k === 2 ? 0xf2f6f8 : 0x2a4a3a, 7); }
    wreck(cast, -20, groundAt(-20, -90), -90, rnd);
  } else if (th.id === 'ruin') {
    for (let i = 0; i < 24; i++) {
      const side = i % 2 ? -1 : 1, x = side * (40 + rnd() * 26), z = -6 - Math.floor(i / 2) * 22 - rnd() * 6, y = groundAt(x, z);
      const w = 10 + rnd() * 8, d = 10 + rnd() * 8, h = 8 + rnd() * 22; const c = [0x7a746a, 0x6a6660, 0x8a8076][i % 3];
      cast.box(w, h, d, x, y + h / 2, z, c);
      for (let f = 0; f < h / 3.4 - 1; f++) for (let k = 0; k < 3; k++) pb.box(1.4, 1.6, .2, x - side * 0 + (k - 1) * w * .3, y + 2.4 + f * 3.4, z + d / 2 + .05, 0x1a1c20);
      for (let f = 0; f < h / 3.4 - 1; f++) for (let k = 0; k < 3; k++) pb.box(.2, 1.6, 1.4, x - side * (w / 2 + .05), y + 2.4 + f * 3.4, z + (k - 1) * d * .3, 0x1a1c20);
      if (rnd() < .5) pb.box(w * .6, 2, d * .6, x + side * 1, y + h + 1, z, c, rnd() * .3, 0, rnd() * .3);
    }
    for (let i = 0; i < 30; i++) { const x = (rnd() * 2 - 1) * 34, z = -20 - rnd() * 180; pb.dodec(.8 + rnd() * 1.4, x, groundAt(x, z), z, 0x6a645c, 1.6, .4, 1.2, 0, rnd() * 3); }
    for (let i = 0; i < 12; i++) { const x = (i % 2 ? -1 : 1) * 33, z = -14 - i * 15; const y = groundAt(x, z); cast.box(.15, 6, .15, x, y + 3, z, 0x3a3a3a); cast.box(1.2, .12, .12, x - Math.sign(x) * .6, y + 6, z, 0x3a3a3a); }
    wreck(cast, 12, groundAt(12, -60), -60, rnd); wreck(cast, -24, groundAt(-24, -100), -100, rnd); wreck(cast, 20, groundAt(20, -140), -140, rnd);
  } else if (th.id === 'port') {
    const cc = [0x8a2a22, 0x2a4a7a, 0x3a6a3a, 0x9a7a2a, 0x5a5a62];
    for (let i = 0; i < 40; i++) { const side = i % 2 ? -1 : 1, x = side * (40 + (i % 5) * 7), z = -10 - Math.floor(i / 5) * 24 - (i % 3) * 3, y = groundAt(x, z); const st = 1 + Math.floor(rnd() * 3); for (let k = 0; k < st; k++) cast.box(6.1, 2.6, 2.5, x, y + 1.3 + k * 2.6, z + (k % 2) * .3, cc[Math.floor(rnd() * 5)], 0, side * .05 + k * .03); }
    for (const x of [-52, 50]) { const z = -195, y = 0; cast.box(1.2, 30, 1.2, x - 3, y + 15, z, 0xc89030); cast.box(1.2, 30, 1.2, x + 3, y + 15, z, 0xc89030); cast.box(1.4, 1.4, 34, x, y + 30, z - 8, 0xc89030); cast.box(4, 3, 4, x, y + 28, z, 0x3a3a3a); }
    water = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(0, -1.6, -335); world.add(water);
    // 岸壁
    cast.box(130, 3, 3, 0, -.5, -206, 0x4a4e56);
    for (let i = 0; i < 14; i++) { const x = (i % 2 ? -1 : 1) * 34, z = -8 - Math.floor(i / 2) * 26, y = groundAt(x, z); cast.box(.2, 8, .2, x, y + 4, z, 0x3a3a3a); cast.box(1.5, .2, .4, x - Math.sign(x) * .7, y + 8, z, 0x3a3a3a); lamp(x - Math.sign(x) * 1.4, y + 7.8, z, 0xffc070, 7); }
  }
  // 防壁
  const wb = Builder();
  for (let i = 0; i < 18; i++) {
    const x = -35 + i * 4.12, y = groundAt(x, WALL_Z - 1.2);
    const s = Builder();
    s.box(4, 1.4, 1.2, 0, .7, 0, 0x8a8478); s.box(3.6, .5, .8, 0, 1.6, .1, 0x9a9488); s.box(4.05, .2, 1.25, 0, .3, 0, 0x6a6458);
    for (let k = 0; k < 4; k++) s.box(.9, .4, .6, -1.4 + k * .95, 2.05, .25, k % 2 ? OKS : 0xa89060);
    const m = new THREE.Mesh(s.build(), propMat); m.position.set(x, y, WALL_Z); m.castShadow = true; m.receiveShadow = true; world.add(m);
    wallSegs.push({ m, x, hp: 1, base: y });
    // 鉄条網
    for (let k = 0; k < 3; k++) wb.cyl(.03, .03, 4.2, x, groundAt(x, WALL_Z - 5) + .35 + (k % 2) * .3, WALL_Z - 5 - k * .3, 0x2a2a2a, 4, 0, 0, Math.PI / 2);
    wb.box(.08, 1, .08, x, groundAt(x, WALL_Z - 5) + .5, WALL_Z - 5.3, 0x3a2a1a);
  }
  // 陣地の後ろ: 弾薬箱の山・天幕・旗
  for (let i = 0; i < 10; i++) { const x = (i % 2 ? -1 : 1) * (4 + (i >> 1) * 5.5), z = 5 + (i % 3); wb.box(1.2, .6, .7, x, groundAt(x, z) + .3, z, 0x4a5530); wb.box(1.2, .6, .7, x + .2, groundAt(x, z) + .9, z, 0x5d6a3a); }
  wb.box(.1, 6, .1, -24, 3, 3, 0x3a3a3a);
  world.add(new THREE.Mesh(wb.build(), propMat));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5, 8, 1), new THREE.MeshLambertMaterial({ color: 0x5d6a3a, side: THREE.DoubleSide })); flag.position.set(-22.8, 5.2, 3); world.add(flag); flag.name = 'flag';
  // まとめて追加
  const pm = new THREE.Mesh(pb.build(), propMat); pm.receiveShadow = true; world.add(pm);
  const cm = new THREE.Mesh(cast.build(), propMat); cm.castShadow = true; cm.receiveShadow = true; world.add(cm);
  return { flag };
}
const OKS = 0xb8a070;
function wreck(b, x, y, z, rnd) {
  b.box(3.2, 1.1, 6, x, y + .7, z, 0x4a4038, 0, rnd() * 3); b.box(2.2, .8, 2.4, x + .3, y + 1.6, z, 0x3e362e, 0, rnd() * 3); b.cyl(.15, .15, 3.6, x + 1, y + 1.7, z - 1.5, 0x1a1a1a, 6, Math.PI / 2 - .2, rnd());
}
function lamp(x, y, z, col, s) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  sp.position.set(x, y, z); sp.scale.set(s, s, 1); world.add(sp);
}
export function setWallLook(frac) {
  // 傷んだ区画を沈ませ黒く
  for (const s of wallSegs) {
    const target = clamp(frac * 1.3 - (s.x * 13.7 % 1 + 1) % 1 * .3, 0, 1);
    s.hp += (target - s.hp) * .1;
    s.m.scale.y = .45 + s.hp * .55; s.m.position.y = s.base - (1 - s.hp) * .2;
  }
}
// 視界のサイズ
export const VIEW = { w: 1, h: 1, x: 0, y: 0 };
export function resizeView(w, h, pr) {
  VIEW.w = w; VIEW.h = h;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  const aspect = w / h; camera.aspect = aspect;
  // 横の視野を一定(約64度)に。縦長でも戦場の幅が見えるように
  const hf = (aspect < 1 ? 68 : 56) * Math.PI / 180;
  camera.fov = clamp(2 * Math.atan(Math.tan(hf / 2) / aspect) * 180 / Math.PI, 34, 82);
  camera.updateProjectionMatrix();
}
export function setShadowQuality(q) {
  renderer.shadowMap.enabled = q > 0;
  const sz = q >= 2 ? 2048 : 1024; if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
}
export { world, skyMat };
