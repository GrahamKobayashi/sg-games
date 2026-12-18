// 銃座: 建設・照準・射撃・弾・被弾判定
import * as THREE from 'three';
import { G, rl } from './state.js';
import { WEP, SLOT_POS, dmgMul, wepDmgLv, wepRofLv, WALL_Z, EN } from './defs.js';
import { weaponModel, Builder, WMAT } from './models.js';
import { groundAt, scene } from './world.js';
import { hurt, aimPoint } from './enemies.js';
import { rnd, clamp, angDiff } from './util.js';
import { muzzle, tracer, explosion, sparks, dust, deflect, flame, casing, trail, shellFx, removeShellFx, part, flash } from './fx.js';
import { sfx } from './audio.js';

const PLAT_Y = 1.75;
const slotGroup = new THREE.Group(); scene.add(slotGroup);
const _v = new THREE.Vector3(), _a = { x: 0, y: 0, z: 0 };
// 空き座の目印
const emptyGeo = (() => { const b = Builder(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.box(.9, .35, .5, Math.sin(a) * 1.7, .18, -Math.cos(a) * 1.7, i % 2 ? 0xa89060 : 0x8a7450, 0, -a); } b.box(.06, 1.8, .06, 0, .9, 0, 0x3a3a3a); b.box(.7, .4, .02, .36, 1.55, 0, 0xd8c060); return b.build(); })();
const platGeo = (() => { const b = Builder(); b.box(5, PLAT_Y, 4.2, 0, PLAT_Y / 2 - .9, 0, 0x6e6a60); b.box(5.1, .2, 4.3, 0, PLAT_Y - .9, 0, 0x5a564e); return b.build(); })();

export function initSlots(n) {
  for (const c of [...slotGroup.children]) slotGroup.remove(c);
  G.weps = [];
  for (let i = 0; i < n + 1; i++) {
    const [x, z] = SLOT_POS[i];
    const plat = new THREE.Mesh(platGeo, WMAT); plat.position.set(x, 0, z); plat.receiveShadow = true; slotGroup.add(plat);
    const em = new THREE.Mesh(emptyGeo, WMAT); em.position.set(x, PLAT_Y - .9 + .1, z); slotGroup.add(em);
    G.weps.push({ slot: i, x, z, y: PLAT_Y - .9, type: null, lv: 0, empty: em, model: null, ammo: null, queue: [], cd: 0, tgt: null, retT: 0, yaw: 0, pitch: 0, salvo: 0, reload: 0, heat: 0, shots: 0, kills: 0, recoil: 0, flashT: 0, mi: 0 });
  }
  build(G.weps[0], 'hmg', true);
  G.weps[0].ammo = { lv: G.baseLv || 1, spec: null, n: WEP.hmg.rpc, max: WEP.hmg.rpc };
}
export function build(w, type, free) {
  const W = WEP[type];
  if (w.model) slotGroup.remove(w.model.root);
  w.type = type; w.lv = 1 + (w.slot ? rl('vet') : 0); w.empty.visible = false;
  const m = weaponModel(type); m.root.position.set(w.x, w.y, w.z); m.root.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  slotGroup.add(m.root); w.model = m; w.cd = .5; w.salvo = 0; w.reload = 0;
  if (!free) { sfx('build'); explosion(w.x, w.y + .5, w.z, 1.2, { crater: false, col: 0xffe0a0 }); }
}
export function upgradeCost(w) { const W = WEP[w.type]; return Math.round(W.up * Math.pow(1.55, w.lv - 1)); }
export const queueMax = () => 2 + rl('queue');
// 箱を積む
export function loadCrate(w, c) {
  if (!w.type) return false;
  if (!w.ammo) { w.ammo = { lv: c.lv, spec: c.spec, n: WEP[w.type].rpc, max: WEP[w.type].rpc }; }
  else if (w.queue.length < queueMax()) w.queue.push({ lv: c.lv, spec: c.spec });
  else return false;
  sfx('load', .8, 1 + c.lv * .03); w.recoil = .15;
  return true;
}
export function needsAmmo(w) { return w.type && (!w.ammo ? 2 : 0) + (w.queue.length < queueMax() ? 1 : 0); }
export function ammoLeft(w) { return (w.ammo ? w.ammo.n / w.ammo.max : 0) + w.queue.length; }

// ---- 照準 ----
function canHit(W, e) { if (!e.alive) return false; const air = e.d.kind === 'air'; return air ? W.air : W.gnd; }
function pickTarget(w, W) {
  let best = null, bs = -1e9;
  const range = W.rng * (w.slot === 0 ? 1 : 1);
  for (const e of G.enemies) {
    if (!canHit(W, e)) continue;
    const dx = e.x - w.x, dz = e.z - w.z, d = Math.hypot(dx, dz) - (e.type === 'b_ship' ? 60 : 0);
    if (d > range || (W.minr && d < W.minr)) continue;
    if (e.z < -200 && e.type !== 'b_ship') continue; // 見えない遠方
    let s = -d; // 近い順
    const threat = (e.z - WALL_Z) * 1; // 防壁に近いほど
    if (w.type === 'at') s = e.arm * 3 + e.hp * .002 - d * .2 + (e.d.boss ? 200 : 0);
    else if (w.type === 'aa') s = (e.d.kind === 'air' ? 1000 : 0) - d;
    else if (w.type === 'mortar' || w.type === 'rocket') { let c = 0; for (const o of G.enemies) if (o.alive && o.d.kind !== 'air' && Math.abs(o.x - e.x) < 8 && Math.abs(o.z - e.z) < 8) c += 1 + Math.min(3, o.hp / 400); s = c * 10 - d * .05; }
    else if (w.type === 'cannon') s = -d + (e.d.kind === 'veh' && e.arm < 20 ? 20 : 0) + (e.d.kind === 'air' ? 25 : 0);
    else s = threat + (e.d.stop === 0 ? 25 : 0) - (e.arm > 25 ? 40 : 0);
    if (e === w.tgt) s += 6;
    if (s > bs) { bs = s; best = e; }
  }
  return best;
}
// 弾道の予測(直射)
function lead(w, e, spd, out) {
  aimPoint(e, out);
  if (!spd) return out;
  const d = Math.hypot(out.x - w.x, out.y - w.y - 2, out.z - w.z), t = d / spd;
  out.x += e.vx * t; out.z += e.vz * t; return out;
}

// ---- 弾 ----
export const projs = [];
function shoot(w, W, tx, ty, tz, mz) {
  const lvl = w.ammo ? w.ammo.lv : G.baseLv, spec = w.ammo ? w.ammo.spec : null;
  let dmg = W.dmg * dmgMul(lvl) * wepDmgLv(w.lv) * (w.slot === 0 ? 1 + .15 * rl('main') : 1);
  const o = { dmg, lv: lvl, spec, ap: W.apx || 0, burn: 0, splash: W.splash || 0, pierce: W.pierce || 0, air: W.airx || 1, gnd: W.gndx || 1, wep: w };
  if (spec === 'ap') o.ap = Math.max(o.ap, .7);
  if (spec === 'inc') o.burn = dmg * .4;
  if (spec === 'he') o.splash = Math.max(o.splash * 1.4, 2.2);
  const sx = mz.x, sy = mz.y, sz = mz.z;
  if (w.type === 'mortar') {
    const d = Math.hypot(tx - sx, tz - sz), T = 1.6 + d / 70, g = 24;
    const p = { kind: 'mortar', x: sx, y: sy, z: sz, vx: (tx - sx) / T, vz: (tz - sz) / T, vy: (ty - sy + .5 * g * T * T) / T, g, t: 0, T, ...o, w: 1.3, len: 1.3 };
    projs.push(p); shellFx(p); return;
  }
  if (w.type === 'rocket') {
    const d = Math.hypot(tx - sx, tz - sz), T = .5 + d / W.spd, g = 6;
    const p = { kind: 'rocket', x: sx, y: sy, z: sz, vx: (tx - sx) / T, vz: (tz - sz) / T, vy: (ty - sy + .5 * g * T * T) / T, g, t: 0, T, ...o, w: 1, len: 1.6, wob: rnd(0, 6) };
    projs.push(p); shellFx(p); return;
  }
  // 直射
  let dx = tx - sx, dy = ty - sy, dz = tz - sz; const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
  const sp = W.spread || 0; if (sp) { dx += rnd(-sp, sp); dy += rnd(-sp, sp) * .7; dz += rnd(-sp, sp); }
  const v = W.spd;
  const p = { kind: 'bullet', x: sx, y: sy, z: sz, vx: dx * v, vy: dy * v, vz: dz * v, t: 0, T: Math.max(W.rng, L + 15) / v * 1.1, ...o, hit: null };
  projs.push(p);
  const thick = Math.min(.32, .05 + lvl * .022) * (w.type === 'at' ? 2.2 : w.type === 'cannon' ? 1.4 : 1);
  const col = spec === 'ap' ? 0x8ac8ff : spec === 'inc' ? 0xff6a3a : spec === 'he' ? 0xffe060 : lvl >= 9 ? 0xff9a50 : 0xffd080;
  p.trc = 1; tracer(sx, sy, sz, p.vx, p.vy, p.vz, p.T, w.type === 'at' ? 9 : 4 + lvl * .25, col, thick);
}
function splashAt(p, x, y, z, r, mul = 1) {
  for (const e of G.enemies) {
    if (!e.alive || e.d.kind === 'air' && y < e.y - 4) continue;
    const ap = aimPoint(e, _a); const d = Math.hypot(ap.x - x, (ap.y - y) * .5, ap.z - z) - e.d.r * .5;
    if (d > r) continue;
    const f = 1 - Math.max(0, d) / r * .5;
    hurt(e, p.dmg * mul * f * (e.d.kind === 'air' ? p.air : p.gnd), { ap: p.ap, burn: p.burn, splash: 1, x, z });
  }
}
export function updateProjs(dt) {
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i]; p.t += dt;
    const ox = p.x, oy = p.y, oz = p.z;
    if (p.g) p.vy -= p.g * dt;
    if (p.kind === 'rocket') { p.x += Math.sin(p.t * 9 + p.wob) * dt * 2; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.kind === 'mortar' || p.kind === 'rocket') {
      if (p.kind === 'rocket' && Math.random() < .9) trail(p.x, p.y, p.z, .45);
      if (p.t >= p.T) {
        projs.splice(i, 1); removeShellFx(p);
        explosion(p.x, p.y, p.z, p.splash * .7, {}); sfx(p.kind === 'mortar' ? 'boom' : 'smallboom', .7);
        splashAt(p, p.x, p.y, p.z, p.splash);
        if (p.kind === 'mortar') G.shake = Math.max(G.shake, .12);
      }
      continue;
    }
    // 直射弾: 線分と球
    let hitE = null, best = 1e9;
    const sx = p.x - ox, sy = p.y - oy, sz = p.z - oz, sl2 = sx * sx + sy * sy + sz * sz;
    for (const e of G.enemies) {
      if (!e.alive || (p.hitList && p.hitList.includes(e))) continue;
      const ap = aimPoint(e, _a), r = e.d.r * (e.d.kind === 'inf' ? 1.25 : 1.05);
      const wx = ap.x - ox, wy = ap.y - oy, wz = ap.z - oz;
      const tt = clamp((wx * sx + wy * sy + wz * sz) / (sl2 || 1), 0, 1);
      const cx = ox + sx * tt - ap.x, cy = (oy + sy * tt - ap.y) * (e.d.kind === 'inf' ? .6 : 1), cz = oz + sz * tt - ap.z;
      const d2 = cx * cx + cy * cy + cz * cz;
      if (d2 < r * r && tt < best) { best = tt; hitE = e; }
    }
    if (hitE) {
      const hx = ox + sx * best, hy = oy + sy * best, hz = oz + sz * best;
      const air = hitE.d.kind === 'air';
      const o = { ap: p.ap, burn: p.burn, x: hx, z: hz };
      const eff = hurt(hitE, p.dmg * (air ? p.air : p.gnd), o);
      if (o.deflected) { deflect(hx, hy, hz); G.onDeflect?.(hitE, hx, hy, hz); sfx('ping', .5); }
      else { sparks(hx, hy, hz, hitE.d.kind === 'inf' ? 2 : 4, hitE.d.kind === 'inf' ? [.6, .5, .4] : [1, .8, .4], 5); if (Math.random() < .3) sfx('hit', .4); }
      if (p.splash) { splashAt(p, hx, hy, hz, p.splash, p.wep.type === 'cannon' ? .6 : .45); explosion(hx, hy, hz, p.splash * .5, { crater: false }); if (p.wep.type === 'cannon') sfx('pop', .35); }
      if (p.pierce > 0 && !o.deflected) { p.pierce--; (p.hitList ||= []).push(hitE); p.dmg *= .8; }
      else { projs.splice(i, 1); continue; }
    }
    const gy = groundAt(p.x, p.z);
    if (p.y < gy || p.t > p.T) {
      if (p.y < gy + .5) { if (Math.random() < .5) dust(p.x, gy, p.z, .4); if (p.splash) { explosion(p.x, gy, p.z, p.splash * .5, { crater: false }); splashAt(p, p.x, gy, p.z, p.splash, .5); } }
      projs.splice(i, 1);
    }
  }
}

// ---- 毎フレーム ----
export function updateWeps(dt) {
  for (const w of G.weps) {
    if (!w.type) continue;
    const W = WEP[w.type], m = w.model;
    w.cd -= dt; w.retT -= dt; w.recoil = Math.max(0, w.recoil - dt * 6); w.flashT -= dt;
    // 弾の補充
    if ((!w.ammo || w.ammo.n <= 0) && w.queue.length) { const c = w.queue.shift(); w.ammo = { lv: c.lv, spec: c.spec, n: W.rpc, max: W.rpc }; sfx('reload', .5); }
    if (w.ammo && w.ammo.n <= 0 && !w.queue.length) w.ammo = null;
    const fever = G.feverT > 0;
    const hasAmmo = !!w.ammo || fever;
    // 目標
    const manual = w.slot === 0 && G.manual;
    if (!manual && (w.retT <= 0 || !w.tgt || !w.tgt.alive)) { w.tgt = pickTarget(w, W); w.retT = .3; }
    let tx, ty, tz, have = false;
    if (manual) { tx = G.manual.x; ty = G.manual.y; tz = G.manual.z; have = true; }
    else if (w.tgt) {
      const d = Math.hypot(w.tgt.x - w.x, w.tgt.z - w.z) - (w.tgt.type === 'b_ship' ? 60 : 0);
      if (d > W.rng || !canHit(W, w.tgt)) w.tgt = null;
      else { lead(w, w.tgt, W.spd || (w.type === 'mortar' ? d / (1.6 + d / 70) : 0), _v); tx = _v.x; ty = _v.y; tz = _v.z; have = true; }
    }
    // 向き
    const px = w.x, py = w.y + m.pitch.position.y, pz = w.z;
    if (have) {
      const wantYaw = Math.atan2(-(tx - px), -(tz - pz));
      const hd = Math.hypot(tx - px, tz - pz);
      let wantP = Math.atan2(ty - py, hd);
      if (w.type === 'mortar') wantP = 0; // 迫撃砲は砲身を立てたまま
      if (w.type === 'rocket') wantP = .25 + clamp(hd / 400, 0, .3);
      const ts = w.type === 'at' ? 1.6 : w.type === 'rocket' ? 1.4 : w.type === 'mortar' ? 2 : 4.5;
      const dy = angDiff(w.yaw, wantYaw); w.yaw += clamp(dy, -ts * dt, ts * dt);
      w.pitch += clamp(wantP - w.pitch, -ts * dt, ts * dt);
      w.aligned = Math.abs(dy) < (w.type === 'flame' ? .35 : .08);
    } else { w.aligned = false; w.pitch += (0 - w.pitch) * dt; }
    m.yaw.rotation.y = w.yaw;
    m.pitch.rotation.x = w.type === 'mortar' ? -.75 : w.pitch;
    m.pitch.position.z = w.recoil * (w.type === 'at' ? 1.2 : .25);
    // 撃つ
    const rofMul = wepRofLv(w.lv) * (fever ? 1.5 : 1);
    if (w.type === 'rocket') {
      if (w.reload > 0) { w.reload -= dt * rofMul; continue; }
    }
    if (have && w.aligned && hasAmmo && w.cd <= 0) {
      if (w.type === 'flame') { flameTick(w, W, tx, tz); w.cd = 1 / (W.rof * rofMul); consume(w, fever); continue; }
      const mz = m.muzzles[w.mi % m.muzzles.length]; w.mi++;
      mz.getWorldPosition(_v); const mx = _v.x, my = _v.y, mzz = _v.z;
      // 銃口の向き
      const dx = -Math.sin(w.yaw) * Math.cos(w.pitch), dy = Math.sin(w.pitch), dz = -Math.cos(w.yaw) * Math.cos(w.pitch);
      shoot(w, W, tx, ty, tz, { x: mx, y: my, z: mzz });
      const big = w.type === 'at' ? 3 : w.type === 'cannon' ? 1.6 : w.type === 'mortar' ? 1.8 : w.type === 'rocket' ? 1.4 : w.type === 'aa' ? .8 : 1 + (w.ammo ? w.ammo.lv * .06 : 0);
      if (w.type === 'mortar') muzzle(mx, my, mzz, 0, 1, 0, big); else muzzle(mx, my, mzz, dx, dy, dz, big);
      if (w.type === 'hmg' || w.type === 'aa' || w.type === 'cannon') casing(w.x + Math.cos(w.yaw) * .4, py, w.z - Math.sin(w.yaw) * .4, Math.cos(w.yaw), -Math.sin(w.yaw));
      flash(mx, my, mzz, w.type === 'at' ? 3 : 1, 0xffc070);
      w.recoil = w.type === 'at' ? 1 : .6; w.shots++;
      sfx(w.type, w.slot === 0 ? .8 : .5, 1 + (w.ammo ? (w.ammo.lv - 1) * -.03 : 0));
      if (w.slot === 0) G.shake = Math.max(G.shake, .04 + (w.ammo ? w.ammo.lv * .006 : 0));
      if (w.type === 'at') G.shake = Math.max(G.shake, .15);
      consume(w, fever);
      if (w.type === 'rocket') { w.salvo++; if (w.salvo >= W.salvo) { w.salvo = 0; w.reload = W.reload; } w.cd = .12; }
      else w.cd = 1 / (W.rof * rofMul);
    }
  }
}
function consume(w, fever) { if (fever) return; if (w.ammo) { w.ammo.n--; } }
function flameTick(w, W, tx, tz) {
  const m = w.model; m.muzzles[0].getWorldPosition(_v);
  const dx = -Math.sin(w.yaw), dz = -Math.cos(w.yaw);
  flame(_v.x, _v.y, _v.z, dx, .05, dz, W.rng * .5);
  const lvl = w.ammo ? w.ammo.lv : G.baseLv, spec = w.ammo ? w.ammo.spec : null;
  const dmg = W.dmg * dmgMul(lvl) * wepDmgLv(w.lv);
  for (const e of G.enemies) {
    if (!e.alive || e.d.kind === 'air') continue;
    const ex = e.x - w.x, ez = e.z - w.z, d = Math.hypot(ex, ez); if (d > W.rng) continue;
    const a = Math.abs(angDiff(Math.atan2(-ex, -ez), w.yaw)); if (a > W.cone + e.d.r / Math.max(d, 1)) continue;
    hurt(e, dmg, { ap: spec === 'ap' ? .7 : .3, burn: dmg * (spec === 'inc' ? 1.2 : .6), splash: 1 });
  }
  if (Math.random() < .3) sfx('flame', .4);
}
// 主銃座の手動照準: 画面上の点 → 世界の点
const ray = new THREE.Raycaster();
export function screenToWorld(nx, ny, camera) {
  ray.setFromCamera({ x: nx, y: ny }, camera);
  const o = ray.ray.origin, d = ray.ray.direction;
  // 敵に近い点を優先、無ければ地面
  let best = null, bd = 1e9;
  for (const e of G.enemies) {
    if (!e.alive) continue; const ap = aimPoint(e, _a);
    const wx = ap.x - o.x, wy = ap.y - o.y, wz = ap.z - o.z; const t = wx * d.x + wy * d.y + wz * d.z; if (t < 0) continue;
    const cx = o.x + d.x * t - ap.x, cy = o.y + d.y * t - ap.y, cz = o.z + d.z * t - ap.z; const dd = Math.hypot(cx, cy, cz) / Math.max(1, t * .02);
    if (dd < e.d.r * 1.8 + 1 && dd < bd) { bd = dd; best = { x: ap.x, y: ap.y, z: ap.z, e }; }
  }
  if (best) return best;
  // 地面との交点(数歩)
  let t = 0; for (let k = 0; k < 80; k++) { t += 4; const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < groundAt(x, z)) return { x, y: groundAt(x, z), z }; }
  return { x: o.x + d.x * 200, y: o.y + d.y * 200, z: o.z + d.z * 200 };
}
