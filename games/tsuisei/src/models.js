// 形: 隊員・敵・物を基本図形から組む
import * as THREE from 'three';

const matCache = new Map();
export function mat(col, em = 0, opt = {}) {
  const k = col + ':' + em + ':' + (opt.t || '') + (opt.op || '');
  let m = matCache.get(k);
  if (!m) {
    if (em) m = new THREE.MeshBasicMaterial({ color: col, transparent: !!opt.op, opacity: opt.op || 1, blending: opt.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !opt.add });
    else m = new THREE.MeshLambertMaterial({ color: col, flatShading: true, transparent: !!opt.op, opacity: opt.op || 1 });
    matCache.set(k, m);
  }
  return m;
}
const geoCache = new Map();
function geo(kind, a = 1, b = 1, c = 1, d = 0) {
  const k = kind + a + ',' + b + ',' + c + ',' + d;
  let g = geoCache.get(k);
  if (g) return g;
  switch (kind) {
    case 'box': g = new THREE.BoxGeometry(a, b, c); break;
    case 'sph': g = new THREE.IcosahedronGeometry(a, b | 0); break;
    case 'cyl': g = new THREE.CylinderGeometry(a, b, c, d || 8); break;
    case 'cone': g = new THREE.ConeGeometry(a, b, c | 0 || 6); break;
    case 'oct': g = new THREE.OctahedronGeometry(a, 0); break;
    case 'tor': g = new THREE.TorusGeometry(a, b, 6, c | 0 || 16); break;
    case 'cap': g = new THREE.CapsuleGeometry(a, b, 3, 8); break;
  }
  geoCache.set(k, g);
  return g;
}
export function part(parent, kind, args, col, pos = [0, 0, 0], rot = [0, 0, 0], em = 0, opt) {
  const m = new THREE.Mesh(geo(kind, ...args), mat(col, em, opt));
  m.position.set(...pos); if (rot) m.rotation.set(...rot);
  if (!em) { m.castShadow = true; }
  parent.add(m);
  return m;
}
const piv = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// ---- 隊員 ----
export function buildSurvivor(kind, pal) {
  const root = new THREE.Group(), body = piv(root, 0, 0, 0);
  const P = { root, body };
  const c = pal;
  // 脚
  P.legL = piv(body, -.17, .9, 0); P.legR = piv(body, .17, .9, 0);
  for (const L of [P.legL, P.legR]) {
    part(L, 'box', [.2, .48, .22], c.cloth, [0, -.24, 0]);
    const knee = piv(L, 0, -.46, 0); L.knee = knee;
    part(knee, 'box', [.18, .46, .2], c.cloth, [0, -.22, 0]);
    part(knee, 'box', [.22, .14, .32], c.boot, [0, -.44, .05]);
    part(L, 'box', [.22, .12, .24], c.armor, [0, -.42, .04]);
  }
  // 胴
  P.torso = piv(body, 0, .95, 0);
  part(P.torso, 'box', [.52, .56, .3], c.cloth, [0, .3, 0]);
  part(P.torso, 'box', [.56, .38, .36], c.armor, [0, .38, .02]); // ベスト
  part(P.torso, 'box', [.5, .14, .32], c.boot, [0, .04, 0]); // ベルト
  part(P.torso, 'box', [.42, .46, .22], c.pack, [0, .36, -.27]); // 背嚢
  // 頭
  P.head = piv(P.torso, 0, .68, 0);
  part(P.head, 'box', [.26, .28, .28], c.skin, [0, .12, 0]);
  part(P.head, 'box', [.32, .18, .34], c.helm, [0, .26, -.01]); // 兜
  part(P.head, 'box', [.26, .07, .05], c.visor, [0, .15, .15], [0, 0, 0], 1); // 光る眼
  // 腕
  P.armL = piv(P.torso, -.33, .52, 0); P.armR = piv(P.torso, .33, .52, 0);
  for (const A of [P.armL, P.armR]) {
    part(A, 'box', [.16, .36, .18], c.cloth, [0, -.16, 0]);
    part(A, 'box', [.2, .16, .22], c.armor, [0, -.02, 0]);
    const el = piv(A, 0, -.32, 0); A.el = el;
    part(el, 'box', [.15, .34, .16], c.cloth, [0, -.15, 0]);
    part(el, 'box', [.14, .12, .14], c.skin, [0, -.34, 0]);
  }
  // 武器
  P.gun = piv(P.armR.el, 0, -.36, .05); P.gun.rotation.x = Math.PI / 2;
  if (kind === 'ranger') {
    part(P.gun, 'box', [.09, .14, .7], 0x2a2c30, [0, 0, .25]);
    part(P.gun, 'box', [.06, .06, .3], 0x1a1c20, [0, .02, .7]);
    part(P.gun, 'box', [.08, .2, .08], 0x2a2c30, [0, -.12, .2]);
    part(P.gun, 'box', [.1, .06, .18], c.armor, [0, .1, .25]);
    P.muz = piv(P.gun, 0, .02, .86);
  } else if (kind === 'gren') {
    part(P.gun, 'cyl', [.14, .14, .7, 8], 0x3a3634, [0, 0, .3], [Math.PI / 2, 0, 0]);
    part(P.gun, 'cyl', [.17, .17, .2, 8], c.armor, [0, 0, .1], [Math.PI / 2, 0, 0]);
    part(P.gun, 'box', [.08, .22, .08], 0x2a2c30, [0, -.15, 0]);
    P.muz = piv(P.gun, 0, 0, .7);
    // 肩の砲
    part(P.torso, 'cyl', [.1, .1, .5, 6], 0x3a3634, [-.32, .78, -.1], [Math.PI / 2, 0, 0]);
  } else if (kind === 'marks') {
    part(P.gun, 'box', [.07, .11, 1.25], 0x30302c, [0, 0, .45]);
    part(P.gun, 'cyl', [.05, .05, .32, 6], 0x101010, [0, .12, .3], [Math.PI / 2, 0, 0]);
    part(P.gun, 'box', [.07, .2, .06], 0x30302c, [0, -.12, .1]);
    P.muz = piv(P.gun, 0, 0, 1.1);
    // 外套
    part(P.torso, 'box', [.62, .7, .08], c.pack, [0, .25, -.2], [.12, 0, 0]);
  } else if (kind === 'vang') {
    part(P.gun, 'box', [.05, .1, 1.3], 0xdde6f0, [0, 0, .62], [0, 0, 0], 0);
    part(P.gun, 'box', [.02, .04, 1.25], c.visor, [0, .06, .62], [0, 0, 0], 1);
    part(P.gun, 'box', [.22, .05, .07], c.armor, [0, 0, 0]);
    P.muz = piv(P.gun, 0, 0, 1.2);
    // 鞘(背)
    part(P.torso, 'box', [.08, .08, .9], 0x2a2024, [.12, .4, -.3], [.8, 0, .4]);
  } else if (kind === 'eng') {
    part(P.gun, 'box', [.14, .16, .5], 0x40403c, [0, 0, .18]);
    part(P.gun, 'cyl', [.05, .05, .2, 6], c.visor, [0, .04, .5], [Math.PI / 2, 0, 0], 1);
    P.muz = piv(P.gun, 0, .04, .6);
    part(P.torso, 'box', [.5, .5, .3], c.armor, [0, .4, -.35]);
    part(P.torso, 'cyl', [.04, .04, .7, 5], 0x303030, [.18, .9, -.4]);
  }
  root.traverse(o => { if (o.isMesh) o.userData.base = o.material; });
  return P;
}
// 歩行の手続きアニメ
export function animHumanoid(P, t, speed, air, aimPitch, firing, sprint) {
  const s = Math.min(1, speed / 7), ph = t * (sprint ? 11 : 8.5);
  const sw = Math.sin(ph) * .75 * s;
  if (air) { P.legL.rotation.x = -.5; P.legR.rotation.x = .3; P.legL.knee.rotation.x = .9; P.legR.knee.rotation.x = .4; }
  else {
    P.legL.rotation.x = sw; P.legR.rotation.x = -sw;
    P.legL.knee.rotation.x = Math.max(0, -Math.sin(ph - .6)) * 1.1 * s;
    P.legR.knee.rotation.x = Math.max(0, Math.sin(ph - .6)) * 1.1 * s;
  }
  P.body.position.y = air ? 0 : Math.abs(Math.cos(ph)) * .06 * s;
  P.torso.rotation.x = sprint ? .28 : .06 * s;
  const aim = firing || !sprint;
  if (aim) {
    P.armR.rotation.x = -Math.PI / 2 + aimPitch * .9; P.armR.el.rotation.x = 0; P.armR.rotation.z = 0;
    P.armL.rotation.x = -Math.PI / 2.3 + aimPitch * .9; P.armL.rotation.z = -.55; P.armL.el.rotation.x = -.3;
    P.head.rotation.x = aimPitch * .5;
  } else {
    P.armR.rotation.x = -sw * .9; P.armL.rotation.x = sw * .9; P.armR.el.rotation.x = -.5; P.armL.el.rotation.x = -.5; P.armL.rotation.z = 0;
    P.head.rotation.x = 0;
  }
}
export const SURV_PAL = {
  ranger: { cloth: 0x5a6a48, armor: 0x7a8456, boot: 0x2c2a24, pack: 0x6a5a40, skin: 0xd8a888, helm: 0x4a5a3a, visor: 0xffb040 },
  gren: { cloth: 0x4a4a52, armor: 0xd8742c, boot: 0x2a2a2e, pack: 0x5a5a60, skin: 0xc89878, helm: 0xc86424, visor: 0x60e0ff },
  marks: { cloth: 0x5a5a50, armor: 0x8a8670, boot: 0x2a2824, pack: 0x6a6a56, skin: 0xd8b090, helm: 0x5a5a50, visor: 0xff4040 },
  vang: { cloth: 0x2a2a34, armor: 0xe8e8f0, boot: 0x1a1a20, pack: 0xb02030, skin: 0xe0b8a0, helm: 0xe8e8f0, visor: 0x40ffe0 },
  eng: { cloth: 0x4a4434, armor: 0xf0c030, boot: 0x2a261e, pack: 0x5a5040, skin: 0xd8a888, helm: 0xf0c030, visor: 0x40ff80 },
};

// ---- 敵 ----
// 各 builder は {root, parts...} を返す。アニメは enemies.js 側で。
export function buildEnemy(kind, eye = 0xff3020, tint = null) {
  const root = new THREE.Group(), E = { root };
  const tc = (c) => tint ? new THREE.Color(c).lerp(new THREE.Color(tint), .35).getHex() : c;
  switch (kind) {
    case 'crawler': { // 四つ足の這い鬼
      const b = piv(root, 0, .55, 0); E.body = b;
      part(b, 'box', [.6, .4, 1.1], tc(0x6a4a8a), [0, 0, 0]);
      part(b, 'box', [.5, .35, .5], tc(0x7a5a9a), [0, .1, .65]);
      part(b, 'cone', [.08, .4, 4], 0xe8d8c8, [.15, .1, .95], [Math.PI / 2, 0, 0]);
      part(b, 'cone', [.08, .4, 4], 0xe8d8c8, [-.15, .1, .95], [Math.PI / 2, 0, 0]);
      part(b, 'box', [.35, .06, .06], eye, [0, .2, .91], [0, 0, 0], 1);
      for (let i = 0; i < 3; i++) part(b, 'cone', [.1, .3, 4], tc(0x4a2a6a), [0, .3, -.3 + i * .3], [-.3, 0, 0]);
      E.legs = [];
      for (const [x, z] of [[-.35, .35], [.35, .35], [-.35, -.35], [.35, -.35]]) { const L = piv(b, x, -.1, z); part(L, 'box', [.14, .5, .14], tc(0x4a3a6a), [0, -.25, 0]); E.legs.push(L); }
      E.tail = piv(b, 0, 0, -.55); part(E.tail, 'cone', [.15, .8, 4], tc(0x5a3a7a), [0, 0, -.4], [-Math.PI / 2, 0, 0]);
      break; }
    case 'lantern': { // 浮灯
      const b = piv(root, 0, 0, 0); E.body = b;
      part(b, 'oct', [.55], tc(0x2a2a3a), [0, 0, 0]);
      E.core = part(b, 'sph', [.32, 1], eye, [0, 0, .2], [0, 0, 0], 1);
      E.ring = part(b, 'tor', [.75, .05, 18], tc(0x8a7a5a), [0, 0, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 3; i++) part(b, 'cone', [.08, .6, 3], tc(0x3a3a4a), [Math.cos(i * 2.1) * .3, -.6, Math.sin(i * 2.1) * .3], [Math.PI, 0, 0]);
      break; }
    case 'beetle': { // 甲虫
      const b = piv(root, 0, .7, 0); E.body = b;
      part(b, 'sph', [.75, 1], tc(0x3a5a6a), [0, .1, -.1]).scale.set(1, .8, 1.2);
      part(b, 'box', [.9, .14, 1.3], tc(0x2a7a7a), [0, .5, -.1], [.1, 0, 0]);
      E.head = piv(b, 0, 0, .8); part(E.head, 'box', [.6, .5, .45], tc(0x2a3a4a), [0, 0, 0]);
      part(E.head, 'cone', [.12, .7, 4], 0xd8d0b0, [-.2, -.1, .4], [Math.PI / 2.2, 0, 0]);
      part(E.head, 'cone', [.12, .7, 4], 0xd8d0b0, [.2, -.1, .4], [Math.PI / 2.2, 0, 0]);
      part(E.head, 'box', [.4, .07, .06], eye, [0, .1, .23], [0, 0, 0], 1);
      E.legs = [];
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = (Math.floor(i / 2) - 1) * .45; const L = piv(b, s * .6, -.1, z); part(L, 'box', [.5, .1, .1], tc(0x1a2a3a), [s * .25, -.15, 0], [0, 0, s * -.6]); E.legs.push(L); }
      break; }
    case 'golem': { // 石兵
      const b = piv(root, 0, 0, 0); E.body = b;
      E.legL = piv(b, -.5, 1.4, 0); E.legR = piv(b, .5, 1.4, 0);
      for (const L of [E.legL, E.legR]) part(L, 'box', [.6, 1.4, .7], tc(0x8a8478), [0, -.7, 0]);
      E.torso = piv(b, 0, 1.4, 0);
      part(E.torso, 'box', [1.7, 1.5, 1.1], tc(0x9a9488), [0, .8, 0]);
      part(E.torso, 'box', [1.2, .3, 1.15], tc(0x5a7a5a), [0, .2, 0]);
      E.head = piv(E.torso, 0, 1.75, .1);
      part(E.head, 'box', [.7, .6, .7], tc(0x8a8478), [0, 0, 0]);
      E.eye = part(E.head, 'sph', [.18, 1], eye, [0, .05, .35], [0, 0, 0], 1);
      E.armL = piv(E.torso, -1.1, 1.3, 0); E.armR = piv(E.torso, 1.1, 1.3, 0);
      for (const A of [E.armL, E.armR]) { part(A, 'box', [.55, 1.5, .6], tc(0x7a7468), [0, -.7, 0]); part(A, 'box', [.7, .5, .7], tc(0x6a6458), [0, -1.5, 0]); }
      break; }
    case 'shade': { // 刃影
      const b = piv(root, 0, 0, 0); E.body = b;
      part(b, 'cone', [.45, 1.6, 5], tc(0x1a1020), [0, .8, 0], [Math.PI, 0, 0]);
      part(b, 'box', [.7, .5, .35], tc(0x2a1a30), [0, 1.65, 0]);
      E.head = piv(b, 0, 2.05, 0); part(E.head, 'cone', [.25, .5, 4], tc(0x2a1a30), [0, .1, 0]);
      part(E.head, 'box', [.3, .05, .05], eye, [0, 0, .14], [0, 0, 0], 1);
      E.armL = piv(b, -.45, 1.8, 0); E.armR = piv(b, .45, 1.8, 0);
      for (const A of [E.armL, E.armR]) { part(A, 'box', [.12, .7, .12], tc(0x2a1a30), [0, -.35, 0]); part(A, 'cone', [.06, .9, 3], eye, [0, -.95, .1], [Math.PI, 0, 0], 1); }
      break; }
    case 'jelly': { // 泡月
      const b = piv(root, 0, 0, 0); E.body = b;
      E.bell = part(b, 'sph', [.8, 1], tc(0x8a5ac8), [0, 0, 0], [0, 0, 0], 0, { op: .85 }); E.bell.scale.set(1, .7, 1);
      E.core = part(b, 'sph', [.3, 1], eye, [0, -.05, 0], [0, 0, 0], 1);
      E.tent = [];
      for (let i = 0; i < 6; i++) { const T = piv(b, Math.cos(i) * .45, -.4, Math.sin(i) * .45); part(T, 'cone', [.06, 1.3, 3], tc(0xc89af0), [0, -.6, 0], [Math.PI, 0, 0]); E.tent.push(T); }
      break; }
    case 'spitter': { // 火吐き(大きな這い鬼)
      const b = piv(root, 0, 1.3, 0); E.body = b;
      part(b, 'box', [1.3, 1.1, 2.4], tc(0x8a3a2a), [0, 0, 0]);
      E.head = piv(b, 0, .3, 1.3); part(E.head, 'box', [1, .8, 1.1], tc(0x9a4a30), [0, 0, .3]);
      part(E.head, 'box', [.9, .25, .9], tc(0x3a1a10), [0, -.4, .35]);
      E.mouth = part(E.head, 'box', [.6, .12, .1], eye, [0, -.2, .86], [0, 0, 0], 1);
      for (let i = 0; i < 5; i++) part(b, 'cone', [.18, .6, 4], tc(0xe8c040), [0, .7, -.9 + i * .45], [-.4, 0, 0]);
      E.legs = [];
      for (const [x, z] of [[-.7, .8], [.7, .8], [-.7, -.8], [.7, -.8]]) { const L = piv(b, x, -.3, z); part(L, 'box', [.3, 1.1, .3], tc(0x6a2a1a), [0, -.5, 0]); E.legs.push(L); }
      break; }
    case 'mortar': { // 砲虫(背中の砲で撃つ)
      const b = piv(root, 0, 1, 0); E.body = b;
      part(b, 'sph', [.9, 1], tc(0x5a6a3a), [0, 0, 0]).scale.set(1.2, .8, 1.4);
      E.tube = piv(b, 0, .5, -.2); part(E.tube, 'cyl', [.28, .34, 1.2, 8], tc(0x3a4a2a), [0, .5, 0]);
      part(E.tube, 'tor', [.3, .08, 10], eye, [0, 1.1, 0], [Math.PI / 2, 0, 0], 1);
      part(b, 'box', [.5, .1, .1], eye, [0, .1, 1.25], [0, 0, 0], 1);
      E.legs = [];
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = (Math.floor(i / 2) - 1) * .6; const L = piv(b, s * .9, -.2, z); part(L, 'box', [.12, 1, .12], tc(0x2a3a1a), [0, -.4, 0], [0, 0, s * .4]); E.legs.push(L); }
      break; }
    case 'drone': { // 群蜂
      const b = piv(root, 0, 0, 0); E.body = b;
      part(b, 'sph', [.28, 0], tc(0xc8a030), [0, 0, 0]).scale.set(1, .8, 1.4);
      part(b, 'cone', [.08, .3, 3], 0x202020, [0, 0, -.45], [-Math.PI / 2, 0, 0]);
      part(b, 'box', [.2, .05, .05], eye, [0, .05, .35], [0, 0, 0], 1);
      E.wings = [part(b, 'box', [.7, .02, .25], 0xe8f0ff, [-.4, .2, 0], [0, 0, 0], 0, { op: .5 }), part(b, 'box', [.7, .02, .25], 0xe8f0ff, [.4, .2, 0], [0, 0, 0], 0, { op: .5 })];
      break; }
    // ---- 主 ----
    case 'brood': { // 巣母
      const b = piv(root, 0, 2.6, 0); E.body = b;
      part(b, 'sph', [2.4, 1], tc(0x2a4a5a), [0, .6, -1.5]).scale.set(1, .8, 1.5);
      part(b, 'sph', [1.6, 1], tc(0x3a7a7a), [0, .8, 1.2]);
      E.head = piv(b, 0, 1, 2.6); part(E.head, 'box', [1.6, 1.2, 1.2], tc(0x1a3a4a), [0, 0, 0]);
      part(E.head, 'box', [1.2, .15, .1], eye, [0, .2, .62], [0, 0, 0], 1);
      for (const s of [-1, 1]) part(E.head, 'cone', [.25, 1.8, 4], 0xd8d0b0, [s * .5, -.3, 1.1], [Math.PI / 2.3, 0, s * .2]);
      for (let i = 0; i < 4; i++) part(b, 'box', [1.6, .2, 2.2], tc(0x4ab0a0), [i % 2 ? 1.2 : -1.2, 1.8, -1.2], [0, 0, i % 2 ? -.5 : .5], 0, { op: .7 });
      E.legs = [];
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = (Math.floor(i / 2) - 1) * 1.4; const L = piv(b, s * 1.8, -.3, z); part(L, 'box', [2, .3, .3], tc(0x1a2a3a), [s * 1, -1, 0], [0, 0, s * -.9]); E.legs.push(L); }
      break; }
    case 'colossus': { // 石の巨人(golem を拡大)
      return buildEnemy('golem', eye, tint || 0x6a8aa0);
    }
    case 'whale': { // 雷鯨
      const b = piv(root, 0, 0, 0); E.body = b;
      part(b, 'sph', [2.6, 1], tc(0x3a4a7a), [0, 0, 0]).scale.set(1, .8, 2.2);
      part(b, 'sph', [2.2, 1], tc(0xd8d0e8), [0, -.9, .5]).scale.set(.9, .5, 1.8);
      for (const s of [-1, 1]) { part(b, 'box', [3.5, .2, 1.6], tc(0x2a3a6a), [s * 3, -.4, .5], [0, 0, s * -.3]); part(b, 'box', [.12, .12, .12], eye, [s * 1.6, .3, 4.2], [0, 0, 0], 1).scale.setScalar(3); }
      E.tail = piv(b, 0, 0, -5); part(E.tail, 'box', [3.6, .2, 1.4], tc(0x2a3a6a), [0, 0, -.8]);
      E.orbs = [];
      for (let i = 0; i < 4; i++) E.orbs.push(part(b, 'sph', [.45, 1], 0x9ae0ff, [0, 2.4, -3 + i * 2], [0, 0, 0], 1));
      break; }
    case 'shadelord': { // 刃王
      const r = buildEnemy('shade', eye, tint || 0x400020);
      r.root.scale.setScalar(2.4);
      part(r.head, 'cone', [.35, .9, 5], 0xffd060, [0, .45, 0]);
      return r;
    }
    case 'wurm': { // 溶岩蛇 体節
      E.segs = [];
      for (let i = 0; i < 16; i++) {
        const s = piv(root, 0, 0, 0); const r = 1.8 - i * .06;
        part(s, 'sph', [r, 1], tc(i % 2 ? 0x5a2a1a : 0x4a2018), [0, 0, 0]);
        part(s, 'cone', [.35, 1.2, 4], tc(0xffa040), [0, r * .9, 0], [0, 0, 0], i % 3 === 0 ? 1 : 0);
        if (i === 0) { part(s, 'box', [1.8, .3, .2], eye, [0, .3, r * .95], [0, 0, 0], 1); for (const q of [-1, 1]) part(s, 'cone', [.3, 1.6, 4], 0xe8d8c8, [q * .9, -.3, r], [Math.PI / 2, 0, q * .3]); }
        E.segs.push(s);
      }
      break; }
    case 'core': { // 星の主
      const b = piv(root, 0, 0, 0); E.body = b;
      E.heart = part(b, 'sph', [3, 2], 0x9a60ff, [0, 0, 0], [0, 0, 0], 1);
      E.shell = part(b, 'oct', [5], tc(0x2a1a40), [0, 0, 0], [0, 0, 0], 0, { op: .55 });
      E.rings = [];
      for (let i = 0; i < 3; i++) { const g = piv(b, 0, 0, 0); part(g, 'tor', [7 + i * 1.6, .25, 40], i === 1 ? 0xffd070 : 0xb090ff, [0, 0, 0], [0, 0, 0], 1); E.rings.push(g); }
      E.shards = [];
      for (let i = 0; i < 6; i++) E.shards.push(part(b, 'crystalLike' === 0 ? 'oct' : 'oct', [1.1], 0xd0b0ff, [0, 0, 0], [0, 0, 0], 1));
      break; }
  }
  root.traverse(o => { if (o.isMesh) o.userData.base = o.material; });
  return E;
}
// 一時的な色替え(被弾の白ひかり)
const flashMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
export function setFlash(root, on) {
  root.traverse(o => { if (o.isMesh && o.userData.base) o.material = on ? flashMat : o.userData.base; });
}
// エリートの殻: 輪郭を少し大きい発光殻で
export function eliteShell(root, col) {
  const mats = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide });
  const add = [];
  root.traverse(o => { if (o.isMesh && !o.userData.shell && o.material && !o.material.isMeshBasicMaterial) add.push(o); });
  for (const o of add) { const s = new THREE.Mesh(o.geometry, mats); s.scale.setScalar(1.14); s.userData.shell = 1; o.add(s); }
}
