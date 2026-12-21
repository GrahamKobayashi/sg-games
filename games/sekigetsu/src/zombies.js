// 屍と獣: 動き・判断・描画
import * as THREE from 'three';
import { ZT, BL, B } from './defs.js';
import { G, P, perk } from './state.js';
import { WD, W, H, get, solidAt, idx, surface } from './world.js';
import { fieldAt, nextStep, computeField, PF, enter, brk } from './path.js';
import { LU, LIGHT_GLSL } from './shade.js';
import { rnd, irnd, pick, clamp, TAU } from './util.js';
export const Z = []; // 生きている・倒れた体
export const AT = { // 獣
  deer: { n: '鹿', hp: 90, sp: 2, run: 7.5, h: 1.3, xp: 30, col: [0x7a5a3a], skin: 0x6a4a30, animal: 1, quad: 1, drop: [['meat', 4, 6], ['leather', 2, 3], ['bone', 1, 2]] },
  rabbit: { n: '野兎', hp: 20, sp: 1.5, run: 6.5, h: .4, xp: 10, col: [0x8a7a68], skin: 0x8a7a68, animal: 1, quad: 1, small: 1, drop: [['meat', 1, 1], ['leather', 0, 1]] },
  wolf: { n: '狼', hp: 140, sp: 2.5, run: 6.8, dmg: 14, bd: 6, rate: .8, h: .9, xp: 70, col: [0x5a5a5e], skin: 0x5a5a5e, quad: 1, dog: 1, wolf: 1, drop: [['meat', 2, 3], ['leather', 1, 2]] },
};
export const TYPE = (t) => ZT[t] || AT[t];
const MAXI = 1400;
let mesh, colAttr, skyAttr;
const M = new THREE.Matrix4(), Mr = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
export function initZombies(scene) {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.ShaderMaterial({
    uniforms: LU,
    vertexShader: `attribute vec3 iCol;attribute float iSky;varying vec3 vC,vWp,vN,vLp;varying float vSky;
    void main(){vC=iCol;vSky=iSky;vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);vWp=wp.xyz;vLp=position;vN=normalize(mat3(modelMatrix*instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `varying vec3 vC,vWp,vN,vLp;varying float vSky;${LIGHT_GLSL}
    float h3(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 c=vC;
    if(c.r>1.5){gl_FragColor=vec4(c-1.,1.);return;}
    float n=h3(vLp*7.+vWp*.0)*.18+h3(vLp*19.)*.1;c*=.86+n;
    // 血と汚れ
    c=mix(c,vec3(.22,.05,.04),step(.9,h3(vLp*11.+3.))*.55);
    vec3 col=c*lightAt(vWp,normalize(vN),vSky,1.);col=mix(col,col*vec3(1.25,.55,.5),uRed*.6);
    gl_FragColor=vec4(fogIt(col,vWp),1.);}`,
  });
  mesh = new THREE.InstancedMesh(g, mat, MAXI); mesh.frustumCulled = false; mesh.count = 0;
  colAttr = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 3), 3); skyAttr = new THREE.InstancedBufferAttribute(new Float32Array(MAXI), 1);
  g.setAttribute('iCol', colAttr); g.setAttribute('iSky', skyAttr);
  scene.add(mesh);
}
let uid = 1;
export function spawnZ(type, x, y, z, o = {}) {
  const T = TYPE(type); if (!T) return null;
  const D = G.diffD || { zhp: 1 };
  const lvMul = T.animal ? 1 : (1 + Math.max(0, G.day - 1) * .025) * D.zhp;
  const e = { id: uid++, type, T, x, y, z, vx: 0, vy: 0, vz: 0, yaw: rnd(TAU), hp: T.hp * lvMul, maxHp: T.hp * lvMul, st: o.sleep ? 'sleep' : 'idle', t: 0, atkT: 0, think: rnd(.3), walk: rnd(10), dead: false, deadT: 0, horde: !!o.horde, tx: x, tz: z, ty: y, aware: !!o.horde, col: pick(T.col), stuck: 0, lastX: x, lastZ: z, hitT: 0, spitT: rnd(2, 5), screamN: 0, poi: o.poi, burn: 0, ground: false, loot: null, scale: o.scale || (T.small ? 1 : rnd(.94, 1.08)), slow: 0, flinch: 0, legless: false };
  Z.push(e); return e;
}
export function aliveCount(filter) { let n = 0; for (const e of Z) if (!e.dead && (!filter || filter(e))) n++; return n; }
// ---- 物理 ----
function coll(x, y, z, h) { const r = .28; const x0 = Math.floor(x - r), x1 = Math.floor(x + r), z0 = Math.floor(z - r), z1 = Math.floor(z + r), y0 = Math.floor(y), y1 = Math.floor(y + h - .01); for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (solidAt(xx, yy, zz)) return true; return false; }
function movePhys(e, dt) {
  const h = Math.min(e.T.h, 1.7);
  let nx = e.x + e.vx * dt; if (!coll(nx, e.y, e.z, h)) e.x = nx; else { e.bumpX = Math.sign(e.vx); e.vx = 0; }
  let nz = e.z + e.vz * dt; if (!coll(e.x, e.y, nz, h)) e.z = nz; else { e.bumpZ = Math.sign(e.vz); e.vz = 0; }
  const lad = get(Math.floor(e.x), Math.floor(e.y + .1), Math.floor(e.z)) === B.ladder;
  if (lad && e.climb) e.vy = 2.6; else e.vy -= 24 * dt;
  e.vy = Math.max(e.vy, -30);
  let ny = e.y + e.vy * dt; e.ground = false;
  if (!coll(e.x, ny, e.z, h)) e.y = ny; else { if (e.vy < 0) { e.y = Math.floor(ny) + 1; e.ground = true; if (e.vy < -14) hurtZ(e, (-e.vy - 14) * 8, null); } e.vy = 0; }
  if (!e.ground && e.vy <= 0 && coll(e.x, e.y - .04, e.z, h)) e.ground = true;
  if (e.y < 1) { e.y = surface(e.x, e.z); e.vy = 0; }
}
// ---- 打撃 ----
export function hurtZ(e, d, src, o = {}) {
  if (e.dead) return 0;
  if (e.T.ar && !o.pierce) d *= 1 - e.T.ar;
  if (e.st === 'sleep') { d *= 1 + perk('sneak') * .5 + (o.melee ? .5 : 0); }
  e.hp -= d; e.hitT = .15; e.flinch = Math.min(.5, d / e.maxHp * 2);
  if (!e.T.animal || e.T.wolf) { e.aware = true; e.st = 'chase'; } else { e.st = 'flee'; e.fleeT = 8; }
  if (o.kb) { e.vx += o.kb.x; e.vz += o.kb.z; }
  if (e.hp <= 0) kill(e, src, o);
  return d;
}
function kill(e, src, o) {
  e.dead = true; e.deadT = 0; e.hp = 0; e.fallDir = rnd() < .5 ? 1 : -1;
  if (!e.T.animal) { G.stats.kills++; G.kills++; }
  if (src === 'p') { G.addXp && G.addXp(Math.round(e.T.xp * (o.head ? 1.3 : 1))); }
  if (e.T.animal) e.loot = 'butcher';
  else if (rnd() < (e.T.helm ? .8 : .32)) e.loot = e.T.helm ? 'soldier' : 'zombie';
  if (e.T.bomb) { G.explode && G.explode(e.x, e.y + 1, e.z, 4.5, 260, 'z'); e.gone = true; }
  G.sfx && G.sfx(e.T.animal ? 'animaldie' : 'zdie', e);
}
// ---- 判断 ----
export function noise(x, y, z, r) { for (const e of Z) { if (e.dead || e.T.animal && !e.T.wolf) continue; const d = Math.hypot(e.x - x, e.z - z); if (d < r) { if (e.st === 'sleep' && d > r * .7 && rnd() < .5) continue; e.st = 'chase'; e.tx = x; e.ty = y; e.tz = z; e.invest = 12; } } }
function sees(e) {
  const dx = P.x - e.x, dz = P.z - e.z, dy = P.y + 1.5 - (e.y + 1.5); const d = Math.hypot(dx, dz, dy);
  const night = G.night; let range = night ? 18 : 14; if (P.crouch) range *= .5 - perk('sneak') * .04; if (night && P.flash) range *= 1.6; if (P.sprint) range *= 1.3;
  if (e.st === 'sleep') range = P.crouch ? 2.5 : 5.5;
  if (d > range) return false; if (d < 2.2) return true;
  // 視線
  const n = Math.ceil(d * 2); for (let i = 1; i < n; i++) { const t = i / n; if (solidAt(Math.floor(e.x + dx * t), Math.floor(e.y + 1.5 + dy * t), Math.floor(e.z + dz * t))) return false; }
  return true;
}
const T0 = { x: 0, y: 0, z: 0 };
export function updateZombies(dt) {
  const night = G.night; let near = 0;
  for (let i = Z.length - 1; i >= 0; i--) {
    const e = Z[i];
    if (e.dead) { e.deadT += dt; if (e.gone || e.deadT > (e.loot ? 300 : 25)) { Z.splice(i, 1); } continue; }
    const T = e.T; const dxp = P.x - e.x, dzp = P.z - e.z, dp = Math.hypot(dxp, dzp);
    if (dp > 130 && !e.horde) { Z.splice(i, 1); continue; } // 遠すぎる
    if (dp < 30) near++;
    e.think -= dt; e.atkT -= dt; e.hitT -= dt; if (e.flinch > 0) e.flinch -= dt;
    if (e.burn > 0) { e.burn -= dt; hurtZ(e, 18 * dt, 'p', { pierce: 1 }); if (e.dead) continue; }
    // 足元の罠
    const fb = get(Math.floor(e.x), Math.floor(e.y + .1), Math.floor(e.z)); if (BL[fb].trap) { hurtZ(e, BL[fb].trap * dt, 'trap', { pierce: 1 }); G.dmgBlock && G.dmgBlock(Math.floor(e.x), Math.floor(e.y + .1), Math.floor(e.z), 6 * dt * 4, 'z'); e.slow = .4; if (e.dead) continue; }
    if (e.slow > 0) e.slow -= dt;
    const run = !T.animal && (night || e.horde || G.blood) && e.st === 'chase';
    let sp = (run ? T.run : T.sp) * (e.slow > 0 ? .45 : 1) * (e.flinch > 0 ? .3 : 1) * (e.legless ? .35 : 1);
    if (T.animal && e.st === 'flee') sp = T.run;
    // 気づく
    if (!P.dead && e.think <= 0) {
      e.think = .25 + rnd(.15);
      if (T.animal && !T.wolf) { if (dp < (P.crouch ? 6 : 14) && e.st !== 'flee') { e.st = 'flee'; e.fleeT = 6; } }
      else if (e.horde || e.aware && dp < 60) { e.st = 'chase'; e.aware = true; }
      else if (sees(e)) { if (e.st === 'sleep') G.sfx && G.sfx('zwake', e); e.st = 'chase'; e.aware = true; if (T.scream && !e.screamN) { e.screamN = 1; e.screamT = 0; } }
      else if (e.st === 'chase' && dp > 40) { e.aware = false; e.st = 'idle'; }
      if (e.st === 'chase') { e.tx = P.x; e.ty = P.y; e.tz = P.z; }
    }
    if (e.st === 'sleep') { e.vx *= .8; e.vz *= .8; movePhys(e, dt); continue; }
    // 叫び女: 仲間を呼ぶ
    if (T.scream && e.screamN && e.screamN < 4) { e.screamT -= dt; if (e.screamT <= 0) { e.screamT = 14; e.screamN++; G.sfx && G.sfx('scream', e); G.callHorde && G.callHorde(e.x, e.z, irnd(3, 5)); noise(e.x, e.y, e.z, 40); } }
    let wx = 0, wz = 0; e.climb = false;
    if (e.st === 'flee') { e.fleeT -= dt; if (e.fleeT <= 0) e.st = 'idle'; const d = Math.max(dp, .1); wx = -dxp / d; wz = -dzp / d; }
    else if (e.st === 'chase' || e.invest > 0) {
      if (e.invest > 0 && e.st !== 'chase') e.invest -= dt;
      const tx = e.st === 'chase' ? P.x : e.tx, tz = e.st === 'chase' ? P.z : e.tz;
      const cx = Math.floor(e.x), cy = Math.floor(e.y + .05), cz = Math.floor(e.z);
      const toPlayer = e.st === 'chase';
      const f = toPlayer ? fieldAt(cx, cy, cz) : 1e9;
      // 攻撃の範囲
      const dyp = P.y - e.y;
      if (toPlayer && dp < 1.7 && dyp > 1.6 && !P.dead) { // 真上にいる: 支えを壊す
        const px = Math.floor(P.x), pz = Math.floor(P.z); let tgt = null;
        for (let yy = cy; yy <= cy + 2 && !tgt; yy++) if (solidAt(px, yy, pz)) tgt = { x: px, y: yy, z: pz };
        if (!tgt) for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (solidAt(px + ax, cy + 1, pz + az) && Math.hypot(px + ax + .5 - e.x, pz + az + .5 - e.z) < 1.6) { tgt = { x: px + ax, y: cy + 1, z: pz + az }; break; } }
        if (tgt) attackBlock(e, tgt, dt); wx = dxp * .2; wz = dzp * .2;
      } else if (toPlayer && dp < (T.dog ? 1.25 : 1.35) && dyp > -1.4 && dyp < (T.crawl ? .8 : 1.6) && !P.dead) {
        if (e.atkT <= 0) { e.atkT = T.rate; e.swing = .35; G.hitPlayer && G.hitPlayer(T.dmg * (G.diffD ? G.diffD.zdmg : 1), e); }
        wx = dxp / dp * .2; wz = dzp / dp * .2;
      } else if (T.spit && toPlayer && dp < 16 && dp > 4 && (e.spitT -= dt) <= 0 && sees(e)) { e.spitT = rnd(3, 5); e.swing = .5; G.spit && G.spit(e); }
      else if (f < 1e8) {
        const nsx = nextStep(cx, cy, cz);
        if (e.stepT > 0) e.stepT -= dt;
        if (nsx) {
          if (nsx.e > 0) { // 塞がれている: 叩く
            const tgt = blockToHit(cx, cy, cz, nsx);
            if (tgt) { attackBlock(e, tgt, dt); wx = (nsx.x + .5 - e.x) * .3; wz = (nsx.z + .5 - e.z) * .3; }
            else { wx = nsx.x + .5 - e.x; wz = nsx.z + .5 - e.z; }
          } else { wx = nsx.x + .5 - e.x; wz = nsx.z + .5 - e.z; if (nsx.up > 0 && e.ground && Math.hypot(wx, wz) < 1.1) { if (nsx.lad) e.climb = true; else e.vy = 7.2; } if (nsx.lad) e.climb = true; }
          // 道の先がプレイヤーの升なら直接
          if (dp < 2.5) { wx = dxp; wz = dzp; }
        }
      } else {
        // 場の外か届かない: まっすぐ / 真下の柱を叩く
        wx = tx - e.x; wz = tz - e.z; const d = Math.hypot(wx, wz);
        if (toPlayer && d < 1.6 && P.y - e.y > 1.5) { // 上にいる: 柱を壊す
          const px = Math.floor(P.x), pz = Math.floor(P.z); let tgt = null;
          for (let yy = cy; yy <= cy + 2 && !tgt; yy++) if (solidAt(px, yy, pz)) tgt = [px, yy, pz];
          if (!tgt) for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (solidAt(cx + ax, cy + 1, cz + az) && Math.sign(ax) === Math.sign(px - cx) && Math.sign(az) === Math.sign(pz - cz)) { tgt = [cx + ax, cy + 1, cz + az]; break; } }
          if (tgt) attackBlock(e, { x: tgt[0], y: tgt[1], z: tgt[2] }, dt); wx *= .2; wz *= .2;
        } else if (d > .5) { const fx = Math.floor(e.x + wx / d * .7), fz = Math.floor(e.z + wz / d * .7); if (solidAt(fx, cy, fz) || solidAt(fx, cy + 1, fz)) { if (!solidAt(fx, cy + 1, fz) && !solidAt(fx, cy + 2, fz) && !solidAt(cx, cy + 2, cz)) { if (e.ground) e.vy = 7.2; } else attackBlock(e, { x: fx, y: solidAt(fx, cy, fz) ? cy : cy + 1, z: fz }, dt); } }
        if (!toPlayer && d < 2) { e.invest = 0; e.st = 'idle'; }
      }
    } else { // ぶらつく
      e.wT = (e.wT || 0) - dt; if (e.wT <= 0) { e.wT = rnd(3, 8); e.wdir = rnd() < .4 ? null : rnd(TAU); }
      if (e.wdir != null) { wx = Math.sin(e.wdir); wz = Math.cos(e.wdir); sp *= .5; const fx = Math.floor(e.x + wx * .7), fz = Math.floor(e.z + wz * .7); if (solidAt(fx, Math.floor(e.y + .05) + 1, fz)) e.wdir = null; else if (solidAt(fx, Math.floor(e.y + .05), fz) && e.ground) e.vy = 7; }
      if (G.blood || G.horde) { e.st = 'chase'; e.aware = true; }
    }
    // 速さ
    const wl = Math.hypot(wx, wz); if (wl > .01) { wx /= Math.max(wl, 1); wz /= Math.max(wl, 1); const ty = Math.atan2(wx, wz); let dy = ty - e.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); e.yaw += dy * Math.min(1, dt * 8); }
    const acc = e.ground ? 10 : 2;
    e.vx += (wx * sp - e.vx) * Math.min(1, acc * dt); e.vz += (wz * sp - e.vz) * Math.min(1, acc * dt);
    // 押し合い
    for (let j = i - 1; j >= Math.max(0, i - 40); j--) { const o = Z[j]; if (o.dead) continue; const ddx = e.x - o.x, ddz = e.z - o.z, dd = ddx * ddx + ddz * ddz; if (dd < .36 && dd > 1e-6 && Math.abs(e.y - o.y) < 1.5) { const d = Math.sqrt(dd), push = (.6 - d) * 3; e.vx += ddx / d * push; e.vz += ddz / d * push; o.vx -= ddx / d * push; o.vz -= ddz / d * push; } }
    if (dp < .55 && Math.abs(P.y - e.y) < 1.5) { e.vx -= dxp / dp * 2; e.vz -= dzp / dp * 2; }
    movePhys(e, dt);
    e.walk += Math.hypot(e.vx, e.vz) * dt * 2.2;
    if (e.swing > 0) e.swing -= dt;
    // 詰まり: 同じ場所から動けない → 前を叩く
    e.stuckT = (e.stuckT || 0) + dt; if (e.stuckT > 1.2) { const mv = Math.hypot(e.x - e.lastX, e.z - e.lastZ); e.stuckT = 0; e.lastX = e.x; e.lastZ = e.z; if (mv < .25 && e.st === 'chase' && wl > .1) { e.stuck++; if (e.ground) e.vy = 6.8; const fx = Math.floor(e.x + Math.sin(e.yaw) * .8), fz = Math.floor(e.z + Math.cos(e.yaw) * .8), cy = Math.floor(e.y + .05); if (solidAt(fx, cy + 1, fz)) e.forceHit = { x: fx, y: cy + 1, z: fz }; else if (solidAt(fx, cy, fz)) e.forceHit = { x: fx, y: cy, z: fz }; } else { e.stuck = 0; e.forceHit = null; } }
    if (e.forceHit) { attackBlock(e, e.forceHit, dt); if (!solidAt(e.forceHit.x, e.forceHit.y, e.forceHit.z)) e.forceHit = null; }
    // うめき声
    if (!T.animal && rnd() < dt * (e.st === 'chase' ? .25 : .06) && dp < 30) G.sfx && G.sfx(T.dog ? 'dog' : 'groan', e);
  }
  G.nearZ = near;
}
function blockToHit(cx, cy, cz, ns) {
  const c = [];
  if (ns.up > 0) { c.push([cx, cy + 2, cz]); c.push([ns.x, ns.y, ns.z]); c.push([ns.x, ns.y + 1, ns.z]); }
  else { c.push([ns.x, ns.y + 1, ns.z]); c.push([ns.x, ns.y, ns.z]); }
  // 体の高さの方を先に (頭の高さ→足)
  for (const [x, y, z] of c) if (brk(x, y, z) > 0 && (solidAt(x, y, z) || BL[get(x, y, z)].trap)) return { x, y, z };
  return null;
}
function attackBlock(e, b, dt) {
  e.yaw = Math.atan2(b.x + .5 - e.x, b.z + .5 - e.z);
  if (e.atkT > 0) return; e.atkT = e.T.rate; e.swing = .35;
  G.dmgBlock && G.dmgBlock(b.x, b.y, b.z, (e.T.bd || 10) * (G.diffD ? Math.sqrt(G.diffD.zdmg) : 1), 'z');
}
// ---- 描画 ----
let ni = 0;
function box(cx, cy, cz, sx, sy, sz, col, sky, root, pivot, rx = 0, rz = 0, ry = 0) {
  if (ni >= MAXI) return;
  // root * T(pivot) * R * T(c) * S
  M.copy(root);
  if (pivot) { Mr.makeTranslation(pivot[0], pivot[1], pivot[2]); M.multiply(Mr); E.set(rx, ry, rz, 'YXZ'); Mr.makeRotationFromEuler(E); M.multiply(Mr); }
  Mr.makeTranslation(cx, cy, cz); M.multiply(Mr); Mr.makeScale(sx, sy, sz); M.multiply(Mr);
  mesh.setMatrixAt(ni, M); C.set(col); if (col === 'eye') C.setRGB(2, 1.6, 1.1);
  colAttr.array[ni * 3] = C.r; colAttr.array[ni * 3 + 1] = C.g; colAttr.array[ni * 3 + 2] = C.b; skyAttr.array[ni] = sky; ni++;
}
const ROOT = new THREE.Matrix4(), RR = new THREE.Matrix4();
export function drawZombies(cam) {
  ni = 0;
  const cx = cam.position.x, cz = cam.position.z;
  for (const e of Z) {
    const dd = Math.hypot(e.x - cx, e.z - cz); if (dd > 110) continue;
    const T = e.T, sc = e.scale;
    const sky = e.y + 1 >= WD.top[clamp(Math.floor(e.x), 0, W - 1) + clamp(Math.floor(e.z), 0, W - 1) * W] ? 1 : 0;
    // 倒れる
    let tilt = 0; if (e.dead) tilt = Math.min(1, e.deadT * 3) * 1.5 * e.fallDir;
    const sleep = e.st === 'sleep';
    ROOT.makeTranslation(e.x, e.y + (e.dead ? Math.min(1, e.deadT * 3) * .12 : 0), e.z); RR.makeRotationY(e.yaw); ROOT.multiply(RR);
    if (tilt) { RR.makeRotationX(tilt); ROOT.multiply(RR); }
    if (sleep) { RR.makeTranslation(0, -.45, 0); ROOT.multiply(RR); RR.makeRotationX(-.35); ROOT.multiply(RR); }
    RR.makeScale(sc, sc, sc); ROOT.multiply(RR);
    const w = e.walk, sw = Math.sin(w * 2.4), skin = e.hitT > 0 ? 0xffffff : T.skin, cl = e.col;
    const atk = e.swing > 0 ? Math.sin(e.swing / .35 * Math.PI) : 0;
    if (T.quad) {
      const big = T.small ? .35 : T.animal ? 1.15 : .8, L = T.small ? .14 : .45 * big;
      const bh = L + .18 * big;
      box(0, bh, 0, .3 * big, .32 * big, .9 * big, cl, sky, ROOT);
      box(0, bh + .18 * big, .55 * big, .22 * big, .24 * big, .34 * big, skin, sky, ROOT, null);
      if (T.animal && !T.small && e.type === 'deer') { box(.08, bh + .45 * big, .55 * big, .04, .3, .04, 0x4a3a28, sky, ROOT); box(-.08, bh + .45 * big, .55 * big, .04, .3, .04, 0x4a3a28, sky, ROOT); }
      if (T.small) { box(.04, bh + .3, .2, .04, .16, .04, cl, sky, ROOT); box(-.04, bh + .3, .2, .04, .16, .04, cl, sky, ROOT); }
      if (T.dog && !e.dead) { box(.06, bh + .22 * big, .73 * big, .04, .04, .02, 'eye', sky, ROOT); box(-.06, bh + .22 * big, .73 * big, .04, .04, .02, 'eye', sky, ROOT); }
      for (const [lx, lz, ph] of [[.11, .35, 0], [-.11, .35, Math.PI], [.11, -.35, Math.PI], [-.11, -.35, 0]]) box(0, -L / 2, 0, .09 * big, L, .09 * big, cl, sky, ROOT, [lx * big, L, lz * big], Math.sin(w * 3 + ph) * .7, 0);
      continue;
    }
    const fat = T.fat ? 1.45 : T.slim ? .85 : 1; const hh = T.h / 1.8;
    if (T.crawl || e.legless) {
      // 這う: 体を前に倒す
      RR.makeTranslation(0, .25, 0); ROOT.multiply(RR); RR.makeRotationX(1.35); ROOT.multiply(RR);
      box(0, .31, 0, .44, .62, .26, cl, sky, ROOT);
      box(0, .8, -.05, .28, .28, .28, skin, sky, ROOT);
      box(0, -.3, 0, .12, .6, .12, skin, sky, ROOT, [.27, .55, 0], -1.6 + sw * .6);
      box(0, -.3, 0, .12, .6, .12, skin, sky, ROOT, [-.27, .55, 0], -1.6 - sw * .6);
      if (!e.legless) { box(0, -.2, 0, .14, .4, .14, cl, sky, ROOT, [.1, 0, 0], .2); }
      continue;
    }
    const legL = .82 * hh, torso = .62 * hh;
    const lean = e.st === 'chase' && !e.dead ? (G.night || G.blood ? .32 : .15) : .05;
    // 脚
    box(0, -legL / 2, 0, .17 * fat, legL, .17 * fat, cl === 0xb8b0a0 ? skin : 0x2a2c30 + (cl & 0x0f0f0f), sky, ROOT, [.12 * fat, legL, 0], sw * .6);
    box(0, -legL / 2, 0, .17 * fat, legL, .17 * fat, cl === 0xb8b0a0 ? skin : 0x2a2c30 + (cl & 0x0f0f0f), sky, ROOT, [-.12 * fat, legL, 0], -sw * .6);
    // 胴
    const tx = Math.sin(w * 1.2) * .06;
    RR.makeTranslation(0, legL, 0); ROOT.multiply(RR); E.set(lean + (e.flinch > 0 ? -e.flinch : 0), 0, tx, 'YXZ'); RR.makeRotationFromEuler(E); ROOT.multiply(RR);
    box(0, torso / 2, 0, .46 * fat, torso, .27 * fat * (T.fat ? 1.3 : 1), cl, sky, ROOT);
    if (T.bomb) box(0, torso * .55, .2, .3, .22, .08, 0x5a1a10, sky, ROOT), box(0, torso * .6, .25, .06, .06, .02, 'eye', sky, ROOT);
    // 頭
    const hd = .29 * (T.fat ? 1.05 : 1);
    box(0, hd / 2, 0, hd, hd, hd, skin, sky, ROOT, [0, torso + .02, 0], Math.sin(w * .7) * .15 - .1, Math.sin(w * .5) * .2);
    if (T.helm) box(0, hd * .85, 0, hd * 1.12, hd * .45, hd * 1.12, 0x3a4430, sky, ROOT, [0, torso + .02, 0], Math.sin(w * .7) * .15 - .1, Math.sin(w * .5) * .2);
    if ((T.eyes || G.blood) && !e.dead) { box(.07, hd * .6, hd / 2 + .01, .05, .03, .02, 'eye', sky, ROOT, [0, torso + .02, 0], Math.sin(w * .7) * .15 - .1, Math.sin(w * .5) * .2); box(-.07, hd * .6, hd / 2 + .01, .05, .03, .02, 'eye', sky, ROOT, [0, torso + .02, 0], Math.sin(w * .7) * .15 - .1, Math.sin(w * .5) * .2); }
    // 腕: 前に伸ばす (攻撃で振り下ろす)
    const reach = e.st === 'chase' && !e.dead ? -1.35 : -.2;
    const arm = .68 * hh;
    box(0, -arm / 2, 0, .13 * (T.fat ? 1.3 : 1), arm, .13 * (T.fat ? 1.3 : 1), skin, sky, ROOT, [.3 * fat, torso - .05, 0], reach + sw * .15 + atk * 1.1, -.08);
    box(0, -arm / 2, 0, .13 * (T.fat ? 1.3 : 1), arm, .13 * (T.fat ? 1.3 : 1), skin, sky, ROOT, [-.3 * fat, torso - .05, 0], reach - sw * .15 + atk * .9, .08);
  }
  mesh.count = ni; mesh.instanceMatrix.needsUpdate = true; colAttr.needsUpdate = true; skyAttr.needsUpdate = true;
}
// 光線と体: 当たった体・距離・頭か
export function rayZ(ox, oy, oz, dx, dy, dz, maxD, skipDead = true) {
  let best = null, bd = maxD;
  for (const e of Z) {
    if (e.dead && skipDead) continue;
    const T = e.T; const crawl = T.crawl || e.legless || T.quad; const h = (crawl ? Math.min(T.h, .75) : T.h) * e.scale; const r = (T.fat ? .42 : T.quad && !T.small ? .45 : .32) * e.scale;
    const x0 = e.x - r, x1 = e.x + r, y0 = e.y, y1 = e.y + h, z0 = e.z - r, z1 = e.z + r;
    let tmin = 0, tmax = bd;
    for (const [o, d, a, b] of [[ox, dx, x0, x1], [oy, dy, y0, y1], [oz, dz, z0, z1]]) { if (Math.abs(d) < 1e-6) { if (o < a || o > b) { tmin = 1e9; break; } } else { let t1 = (a - o) / d, t2 = (b - o) / d; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; } tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) break; } }
    if (tmin <= tmax && tmin < bd) { bd = tmin; const hy = oy + dy * tmin; best = { e, d: tmin, head: !crawl && hy > e.y + h * .82, legs: !crawl && hy < e.y + h * .4 }; }
  }
  return best;
}
export function clearZ() { Z.length = 0; }
