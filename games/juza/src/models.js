// 手続きモデル: 箱・円柱を頂点色付きで1つの形に合わせる
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
export function Builder() {
  const list = [];
  function add(g, x, y, z, col, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    g.applyMatrix4(_m);
    const n = g.attributes.position.count, ca = new Float32Array(n * 3);
    _c.set(col);
    // ほんの少し上面を明るく(擬似AO)
    const pos = g.attributes.position.array;
    for (let i = 0; i < n; i++) { const k = 1; ca[i * 3] = _c.r * k; ca[i * 3 + 1] = _c.g * k; ca[i * 3 + 2] = _c.b * k; }
    g.setAttribute('color', new THREE.BufferAttribute(ca, 3));
    list.push(g); return api;
  }
  const api = {
    box: (w, h, d, x, y, z, col, rx, ry, rz) => add(new THREE.BoxGeometry(w, h, d), x, y, z, col, rx, ry, rz),
    cyl: (rt, rb, h, x, y, z, col, seg = 8, rx, ry, rz) => add(new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z, col, rx, ry, rz),
    sph: (r, x, y, z, col, sx = 1, sy = 1, sz = 1, det = 1) => add(new THREE.IcosahedronGeometry(r, det), x, y, z, col, 0, 0, 0, sx, sy, sz),
    cone: (r, h, x, y, z, col, seg = 8, rx, ry, rz) => add(new THREE.ConeGeometry(r, h, seg), x, y, z, col, rx, ry, rz),
    dodec: (r, x, y, z, col, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0) => add(new THREE.DodecahedronGeometry(r, 0), x, y, z, col, rx, ry, 0, sx, sy, sz),
    // 車輪 (x軸まわり)
    wheel: (r, w, x, y, z, col) => add(new THREE.CylinderGeometry(r, r, w, 10), x, y, z, col, 0, 0, Math.PI / 2),
    build() { const g = mergeGeometries(list, false); g.computeVertexNormals(); g.computeBoundingSphere(); return g; },
  };
  return api;
}

// ---- 敵の色 ----
const EK = { dark: 0x4a5058, mid: 0x646c76, lite: 0x7e8792, red: 0xc23a2a, skin: 0x8a6a50, black: 0x1c1f24, glass: 0x2a3440, glow: 0xff5a3a };

// 部品 { g:形, mode, off:[x,y,z] }  mode: body | legA | legB | turret | rotor | tail
export function enemyParts(type) {
  const P = [];
  const part = (b, mode = 'body', off = [0, 0, 0]) => P.push({ g: b.build(), mode, off });
  if (type === 'rifle' || type === 'sprint' || type === 'shield' || type === 'rpg') {
    const b = Builder();
    const coat = type === 'sprint' ? 0x7a6450 : type === 'shield' ? 0x5a626c : 0x646c76;
    b.box(.5, .62, .3, 0, 1.22, 0, coat); // 胴
    b.box(.52, .14, .32, 0, .95, 0, EK.black); // 帯
    b.box(.54, .18, .34, 0, 1.4, 0, 0x3a3226); // 弾帯ベスト
    b.sph(.17, 0, 1.68, 0, EK.skin);
    b.sph(.2, 0, 1.75, 0, EK.dark, 1.05, .62, 1.1); // 鉄帽
    b.box(.22, .05, .05, 0, 1.69, -.16, EK.glow); // 光る目元(敵の印)
    b.box(.15, .5, .15, -.33, 1.2, -.05, coat, -.4); b.box(.15, .5, .15, .33, 1.2, -.08, coat, -.7);
    if (type === 'rpg') { b.cyl(.09, .09, 1.2, .28, 1.55, -.05, 0x5a6a40, 8, Math.PI / 2 - .1); b.cone(.12, .25, .28, 1.6, -.72, 0x6a4a2a, 8, -Math.PI / 2); }
    else if (type === 'shield') { b.box(.9, 1.3, .08, 0, 1.05, -.42, 0x6e7680); b.box(.3, .08, .09, 0, 1.5, -.43, EK.black); b.box(.9, .06, .1, 0, .45, -.42, EK.red); }
    else { b.box(.07, .08, .9, .18, 1.25, -.45, EK.black); b.box(.09, .14, .3, .18, 1.2, -.12, 0x4a3828); }
    if (type === 'sprint') { b.box(.3, .2, .2, 0, 1.25, .25, 0x8a4a20); b.box(.31, .06, .21, 0, 1.3, .25, EK.red); }
    part(b);
    const l = Builder(); l.box(.17, .9, .2, 0, -.45, 0, 0x30353c); l.box(.19, .14, .3, 0, -.88, -.05, EK.black);
    const lg = l.build();
    P.push({ g: lg, mode: 'legA', off: [-.13, .92, 0] }, { g: lg, mode: 'legB', off: [.13, .92, 0] });
  } else if (type === 'bike') {
    const b = Builder();
    b.wheel(.42, .16, 0, .42, -.75, EK.black); b.wheel(.42, .16, 0, .42, .75, EK.black);
    b.box(.3, .3, 1.3, 0, .75, 0, EK.mid); b.box(.34, .2, .5, 0, .95, -.3, EK.red); b.box(.6, .05, .05, 0, 1.15, -.65, EK.black);
    b.box(.4, .55, .3, 0, 1.35, .05, 0x4a5058, -.3); b.sph(.17, 0, 1.75, -.15, EK.dark, 1, .7, 1.1); b.box(.2, .05, .05, 0, 1.7, -.33, EK.glow);
    b.box(.4, .35, .35, 0, 1.0, .55, 0x8a4a20); // 爆薬
    part(b);
  } else if (type === 'jeep') {
    const b = Builder();
    for (const [x, z] of [[-.95, -1.2], [.95, -1.2], [-.95, 1.2], [.95, 1.2]]) b.wheel(.48, .35, x, .48, z, EK.black);
    b.box(1.9, .6, 3.6, 0, .95, 0, EK.mid); b.box(1.8, .4, 1.2, 0, 1.2, -1.15, EK.dark); b.box(1.7, .05, .8, 0, 1.65, -.6, EK.glass, -.9);
    b.box(1.92, .12, 3.62, 0, .7, 0, EK.red);
    b.box(.45, .8, .35, -.45, 1.55, .2, 0x4a5058); b.sph(.17, -.45, 2.05, .2, EK.dark, 1, .7, 1.1);
    part(b);
    const t = Builder(); t.cyl(.12, .12, .5, 0, .25, 0, EK.black); t.box(.25, .25, .6, 0, .55, 0, EK.dark); t.box(.08, .08, 1.3, 0, .58, -.85, EK.black); t.box(.6, .45, .06, 0, .6, -.35, EK.lite);
    P.push({ g: t.build(), mode: 'turret', off: [0, 1.25, .8] });
  } else if (type === 'apc') {
    const b = Builder();
    for (let i = 0; i < 4; i++) for (const x of [-1.25, 1.25]) b.wheel(.55, .45, x, .55, -1.8 + i * 1.2, EK.black);
    b.box(2.4, 1.2, 5, 0, 1.35, 0, EK.mid); b.box(2.2, .6, 1.2, 0, 1.2, -2.7, EK.dark, -.5);
    b.box(2.42, .14, 5.02, 0, 1.0, 0, EK.red); b.box(2.0, .4, 3.4, 0, 2.1, .4, EK.dark);
    for (let i = 0; i < 3; i++) b.box(.05, .2, .4, 1.22, 1.6, -1 + i * 1, EK.glass);
    part(b);
    const t = Builder(); t.cyl(.55, .6, .45, 0, .22, 0, EK.lite, 10); t.box(.12, .12, 1.4, 0, .3, -.9, EK.black);
    P.push({ g: t.build(), mode: 'turret', off: [0, 2.3, -.3] });
  } else if (type === 'tank' || type === 'spg' || type === 'b_lion') {
    const big = type === 'b_lion' ? 1.7 : 1;
    const b = Builder();
    const L = 6.2, W = 3.4;
    for (const x of [-W / 2 + .35, W / 2 - .35]) {
      b.box(.7, .9, L, x, .55, 0, EK.black);
      for (let i = 0; i < 6; i++) b.wheel(.36, .72, x, .45, -L / 2 + .6 + i * (L - 1.2) / 5, 0x2a2e33);
    }
    b.box(W - 1.3, .9, L - .4, 0, 1.1, 0, EK.mid); b.box(W, .25, L - .8, 0, 1.55, 0, EK.dark);
    b.box(W - .2, .5, 1.2, 0, 1.1, -L / 2 + .3, EK.mid, -.5); b.box(W + .02, .12, .4, 0, 1.6, -L / 2 + 1, EK.red);
    if (type === 'b_lion') { b.box(W + .4, .5, L - 1, 0, 1.7, 0, EK.dark); b.box(.4, .6, L - 1.4, -W / 2 - .1, 1.2, 0, EK.red); b.box(.4, .6, L - 1.4, W / 2 + .1, 1.2, 0, EK.red); }
    if (type === 'spg') b.box(W - .4, 1.4, 2.6, 0, 2.3, 1.2, EK.mid);
    P.push({ g: scaleG(b.build(), big), mode: 'body', off: [0, 0, 0] });
    const t = Builder();
    if (type === 'spg') { t.box(.4, .4, 2, 0, .1, 0, EK.dark); t.cyl(.2, .26, 5.5, 0, .9, -2.5, EK.black, 8, -Math.PI / 2 + .5); }
    else {
      t.box(2.4, .8, 2.8, 0, .4, .2, EK.lite); t.box(2.0, .5, 1.0, 0, .35, -1.4, EK.mid, .3);
      t.cyl(.16, .2, 4.2, 0, .45, -3.1, EK.black, 8, Math.PI / 2); t.cyl(.24, .24, .5, 0, .45, -5.1, EK.dark, 8, Math.PI / 2);
      t.cyl(.35, .35, .3, .6, .95, .5, EK.dark); t.box(2.42, .1, 1.5, 0, .75, .5, EK.red);
      if (type === 'b_lion') { t.cyl(.12, .14, 2.8, .9, .3, -2.4, EK.black, 8, Math.PI / 2); t.cyl(.12, .14, 2.8, -.9, .3, -2.4, EK.black, 8, Math.PI / 2); }
    }
    P.push({ g: scaleG(t.build(), big), mode: 'turret', off: [0, (type === 'spg' ? 2.9 : 1.75) * big, (type === 'spg' ? 1.2 : .3) * big] });
  } else if (type === 'heli' || type === 'b_hawk') {
    const big = type === 'b_hawk' ? 2.0 : 1;
    const b = Builder();
    b.sph(1.1, 0, 0, 0, EK.mid, 1.1, 1, 2.1); b.box(.9, .7, 1, 0, .15, -1.6, EK.glass, .3);
    b.box(.35, .4, 5, 0, .3, 3.4, EK.mid); b.box(.1, 1.4, .8, 0, .9, 5.7, EK.dark);
    b.box(3.4, .15, .6, 0, -.3, .2, EK.dark); for (const x of [-1.6, 1.6]) { b.cyl(.2, .2, 1.3, x, -.5, .2, EK.lite, 6, Math.PI / 2); }
    b.box(1.4, .1, .4, 0, -1.15, 0, EK.black); b.box(.08, .6, .08, -.6, -.85, 0, EK.black); b.box(.08, .6, .08, .6, -.85, 0, EK.black);
    b.box(2.24, .14, .8, 0, -.05, 1.2, EK.red); b.cyl(.15, .15, .5, 0, 1.1, 0, EK.black);
    b.box(.06, .06, .9, 0, -.55, -2.2, EK.black);
    P.push({ g: scaleG(b.build(), big), mode: 'body', off: [0, 0, 0] });
    const r = Builder(); r.box(9, .06, .35, 0, 0, 0, EK.black); r.box(.35, .06, 9, 0, 0, 0, EK.black);
    P.push({ g: scaleG(r.build(), big), mode: 'rotor', off: [0, 1.4 * big, 0] });
    const tr = Builder(); tr.box(.06, 2, .2, 0, 0, 0, EK.black);
    P.push({ g: scaleG(tr.build(), big), mode: 'tail', off: [.2 * big, .9 * big, 5.7 * big] });
  } else if (type === 'drone') {
    const b = Builder();
    b.box(.5, .25, .9, 0, 0, 0, EK.dark); b.box(.15, .2, .2, 0, 0, -.5, EK.glow);
    for (const [x, z] of [[-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]]) { b.box(.5, .06, .08, x / 2, 0, z / 2, EK.black, 0, Math.atan2(x, z)); b.cyl(.32, .32, .03, x, .12, z, 0x8890a0, 10); }
    b.box(.3, .25, .3, 0, -.22, 0, 0x8a4a20);
    part(b);
  } else if (type === 'b_fort') {
    const b = Builder();
    for (const x of [-5.5, 5.5]) { b.box(3, 2.4, 14, x, 1.3, 0, EK.black); for (let i = 0; i < 7; i++) b.wheel(1, 2.9, x, 1.1, -6 + i * 2, 0x2a2e33); }
    b.box(10, 3.2, 13, 0, 3.6, 0, EK.mid); b.box(12.4, .5, 14.4, 0, 5.3, 0, EK.dark); b.box(12.5, .6, 1, 0, 4.4, -6.8, EK.red);
    b.box(7, 3, 7, 0, 7, 2, EK.dark); b.box(3, 5, 3, 3, 10, 4, EK.mid); b.box(3.1, .5, 3.1, 3, 12.2, 4, EK.red);
    b.cyl(.2, .2, 4, -2, 10, 4, EK.black); b.box(10.4, 1, 13.4, 0, 2, 0, EK.dark);
    for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { b.cyl(1, 1.2, 1, x, 6, z, EK.lite, 10); b.cyl(.15, .15, 3, x, 6.2, z - 1.8, EK.black, 6, Math.PI / 2); }
    part(b);
    const t = Builder(); t.box(4, 1.6, 4.4, 0, .8, 0, EK.lite); t.cyl(.4, .5, 9, 0, 1, -5.5, EK.black, 8, Math.PI / 2); t.box(4.1, .3, 1.6, 0, 1.4, .5, EK.red);
    P.push({ g: t.build(), mode: 'turret', off: [0, 8.5, -1.5] });
  } else if (type === 'b_ship') {
    const b = Builder();
    b.box(22, 6, 60, 0, 1, 0, EK.dark); b.box(22.4, 1, 60.4, 0, 3.6, 0, EK.red); b.cone(11, 14, 0, 1, -36, EK.dark, 4, -Math.PI / 2, Math.PI / 4);
    b.box(20, 1, 56, 0, 4.4, 0, EK.mid);
    b.box(10, 12, 12, 5, 10, 14, EK.mid); b.box(8, 4, 10, 5, 18, 14, EK.lite); b.box(8.2, .8, 10.2, 5, 16, 14, EK.glass); b.cyl(.4, .4, 10, 5, 25, 14, EK.black);
    b.box(10, 1, 3, 5, 20.5, 14, EK.red);
    for (let i = 0; i < 5; i++) b.box(4, 2, 4, -6, 6, -18 + i * 9, 0x5a6470);
    part(b);
    const t = Builder(); t.box(6, 2.5, 7, 0, 1.2, 0, EK.lite); t.cyl(.45, .55, 12, -1, 1.5, -7, EK.black, 8, Math.PI / 2); t.cyl(.45, .55, 12, 1, 1.5, -7, EK.black, 8, Math.PI / 2);
    P.push({ g: t.build(), mode: 'turret', off: [0, 6, -14] });
  }
  return P;
}
function scaleG(g, s) { if (s !== 1) g.scale(s, s, s); g.computeBoundingSphere(); return g; }

// ---- 味方の銃座 ----
const OK = { olive: 0x5d6a3a, olive2: 0x4a5530, steel: 0x3a3e42, gun: 0x23262a, brass: 0xc8a040, sand: 0xb8a070, wood: 0x6a4a2a, cloth: 0x7a7458 };
export function weaponModel(type) {
  // 返り値: { root, yaw, pitch, muzzles:[Object3D] }
  const root = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group();
  root.add(yaw); yaw.add(pitch);
  const mat = WMAT;
  const mk = (b) => new THREE.Mesh(b.build(), mat);
  const muzzles = [];
  const mz = (x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); pitch.add(o); muzzles.push(o); };
  const base = Builder();
  // 土嚢の円陣
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (Math.cos(a) > .55 && type !== 'hmg') continue; base.box(1.1, .45, .6, Math.sin(a) * 2.1, .25, -Math.cos(a) * 2.1, i % 2 ? OK.sand : 0xa89060, 0, -a); if (i % 3 === 0) base.box(1.1, .45, .6, Math.sin(a) * 2.1, .7, -Math.cos(a) * 2.1, 0xb09868, 0, -a + .2); }
  const baseMesh = mk(base); root.add(baseMesh);
  const y = Builder(), p = Builder();
  if (type === 'hmg') {
    y.cyl(.12, .2, 1.1, 0, .55, 0, OK.steel); y.box(.9, .1, .2, 0, .05, .3, OK.steel); y.box(.12, .12, .9, 0, .1, .55, OK.steel, .4);
    p.box(.32, .34, 1.1, 0, 0, 0, OK.gun); p.cyl(.11, .11, 1.3, 0, .02, -1.2, OK.steel, 10, Math.PI / 2); p.cyl(.05, .05, .6, 0, .02, -2.1, OK.gun, 8, Math.PI / 2);
    p.cyl(.08, .07, .2, 0, .02, -2.45, OK.gun, 8, Math.PI / 2);
    p.box(1.3, .55, .06, 0, -.02, -.75, OK.olive); p.box(.5, .3, .06, -.4, .38, -.75, OK.olive); p.box(.5, .3, .06, .4, .38, -.75, OK.olive); // 防盾(照準の切り欠き)
    p.box(.42, .36, .5, -.42, -.05, .1, OK.olive2); p.box(.44, .05, .52, -.42, .14, .1, OK.brass); p.box(.08, .5, .08, 0, -.1, .42, OK.steel); p.box(.36, .06, .06, 0, -.32, .45, OK.wood); p.box(.06, .1, .2, 0, .23, .2, OK.gun); p.box(.12, .12, .04, 0, .3, .3, OK.gun);
    p.box(.28, .24, .4, .3, -.05, .05, OK.olive2); p.box(.06, .3, .06, -.15, -.1, .6, OK.wood, .3); p.box(.06, .3, .06, .15, -.1, .6, OK.wood, .3);
    for (let i = 0; i < 6; i++) p.box(.06, .1, .05, .45 + i * .02, -.2 - i * .08, .05, OK.brass, 0, 0, .3);
    mz(0, .02, -2.6);
    pitch.position.set(0, 1.15, 0);
  } else if (type === 'cannon') {
    y.box(1.3, .5, 1.3, 0, .35, 0, OK.olive2); y.box(.3, .8, .9, -.55, .9, 0, OK.olive); y.box(.3, .8, .9, .55, .9, 0, OK.olive);
    p.box(.7, .55, 1.4, 0, 0, .1, OK.olive); p.cyl(.09, .1, 2.6, 0, 0, -1.8, OK.gun, 8, Math.PI / 2); p.cyl(.14, .14, .4, 0, 0, -3.0, OK.gun, 8, Math.PI / 2);
    p.box(.4, .5, .5, .55, -.05, .2, OK.olive2); p.box(1.6, .9, .06, 0, .2, -.6, OK.olive);
    mz(0, 0, -3.2); pitch.position.set(0, 1.2, 0);
  } else if (type === 'mortar') {
    y.box(1.2, .12, 1.2, 0, .1, 0, OK.steel); y.box(.08, .9, .08, -.3, .5, -.4, OK.steel, .4); y.box(.08, .9, .08, .3, .5, -.4, OK.steel, .4);
    p.cyl(.13, .15, 1.9, 0, .7, 0, OK.olive2, 10); p.cyl(.16, .16, .1, 0, 1.65, 0, OK.gun, 10);
    for (let i = 0; i < 4; i++) base.box(.4, .35, .3, 1.2, .2 + i * .02, .8 + i * .32, OK.olive2);
    mz(0, 1.7, 0); pitch.position.set(0, .2, 0);
  } else if (type === 'at') {
    y.box(.12, .12, 2.6, -.7, .2, .9, OK.olive2, 0, .35); y.box(.12, .12, 2.6, .7, .2, .9, OK.olive2, 0, -.35);
    y.wheel(.45, .2, -.9, .45, 0, 0x22262a); y.wheel(.45, .2, .9, .45, 0, 0x22262a);
    p.box(1.8, 1.0, .08, 0, .2, -.2, OK.olive, -.15); p.box(.4, .4, 1.0, 0, 0, .3, OK.olive2);
    p.cyl(.1, .13, 3.6, 0, .05, -2.0, OK.gun, 8, Math.PI / 2); p.box(.3, .2, .3, 0, .05, -3.85, OK.gun);
    mz(0, .05, -4.1); pitch.position.set(0, .85, 0);
  } else if (type === 'aa') {
    y.cyl(.8, .9, .4, 0, .2, 0, OK.olive2, 10); y.box(.5, .5, .5, -.8, .7, .2, OK.olive); y.box(.2, .8, .7, .45, .8, 0, OK.olive);
    p.box(.8, .45, 1.2, 0, 0, 0, OK.olive); for (const x of [-.28, .28]) { p.cyl(.06, .07, 2.6, x, .05, -1.8, OK.gun, 8, Math.PI / 2); p.cyl(.1, .1, .3, x, .05, -3.0, OK.gun, 8, Math.PI / 2); }
    p.box(.2, .6, .4, -.55, .2, .2, OK.brass);
    p.box(.5, .5, .04, 0, .5, -.3, 0x203040); mz(-.28, .05, -3.2); mz(.28, .05, -3.2); pitch.position.set(0, 1.2, 0);
  } else if (type === 'flame') {
    y.box(1, .3, 1, 0, .15, 0, OK.steel); y.cyl(.35, .35, 1.2, -.5, .9, .5, 0x8a3a2a, 10); y.cyl(.35, .35, 1.2, .5, .9, .5, 0x8a3a2a, 10);
    p.box(.4, .4, 1, 0, 0, 0, OK.olive2); p.cyl(.1, .12, 1.8, 0, 0, -1.3, OK.gun, 8, Math.PI / 2); p.cyl(.15, .1, .3, 0, 0, -2.3, OK.brass, 8, Math.PI / 2);
    mz(0, 0, -2.5); pitch.position.set(0, 1.1, 0);
  } else if (type === 'rocket') {
    y.box(1.6, .6, 2.2, 0, .4, .2, OK.olive2); y.box(.3, .8, .3, 0, .9, 0, OK.steel);
    p.box(1.8, 1.0, 2.4, 0, .1, 0, OK.olive); for (let i = 0; i < 8; i++) { const x = -.6 + (i % 4) * .4, yy = i < 4 ? .32 : -.1; p.cyl(.15, .15, .1, x, yy, -1.21, 0x111111, 8, Math.PI / 2); mz(x, yy, -1.3); }
    pitch.position.set(0, 1.3, 0);
  }
  yaw.add(mk(y)); pitch.add(mk(p));
  // 土嚢を足し直し(迫撃砲の箱)
  if (type === 'mortar') { baseMesh.geometry.dispose(); baseMesh.geometry = base.build(); }
  return { root, yaw, pitch, muzzles };
}
export const WMAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
