// 隊員(プレイヤー)の操作・能力値・カメラ
import * as THREE from 'three';
import { G, DIFFS } from './state.js';
import { IN, key, press, moveVec } from './input.js';
import { clamp, lerp, rnd, angDiff, TAU, hyper } from './util.js';
import { groundAt, pushOut, rayWorld, isAbyss } from './terrain.js';
import { hurt, heal, hitscan, tickStatus, hasBuff, buff, inRadius, blast, nearest, units, cnt, dot } from './combat.js';
import { buildSurvivor, animHumanoid, SURV_PAL, setFlash } from './models.js';
import { SURV } from './survivors.js';
import { useEquip, EQUIP_CD } from './equip.js';
import { sfx } from './audio.js';
import { tracer, burst, part, flashBall, smoke, ring } from './fx.js';

export const CAM = { yaw: 0, pitch: -.15, dist: 4.4, fov: 72, zoom: 0, shake: 0, recoil: 0, sens: 1 };
const GRAV = 28;
export function createPlayer(sid, scene) {
  const S = SURV[sid];
  const P = {
    isPlayer: true, team: 'p', sid, S, alive: true,
    x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, r: .45, h: 1.8, headY: 1.65, headR: .2,
    hp: S.hp, maxHp: S.hp, shield: 0, maxShield: 0, barrier: 0, armor: S.armor || 0, regen: S.regen, dmg: S.dmg, crit: 1, critMul: 2, atkSpd: 1, spd: 7,
    level: 1, xp: 0, items: {}, itemOrder: [], buffs: {}, dots: [], equip: null, equipCd: 0, equipStock: 1,
    skills: S.skills.map(d => ({ d, cd: 0, stock: d.stock || 1, max: d.stock || 1, next: 0 })),
    jumps: 0, grounded: false, lastHurt: -99, lastSafe: null, invuln: 0, flash: 0, fireT: -9, still: 0, airT: 0, fallV: 0,
    dirty: true, luck: 0, sprinting: false, infused: 0, revives: 0, model: null, t: 0, lastStep: 0,
  };
  if (scene) {
    P.model = buildSurvivor(S.model, SURV_PAL[S.model]);
    scene.add(P.model.root);
  }
  calcStats(P);
  P.hp = P.maxHp;
  return P;
}
export function calcStats(P) {
  const S = P.S, it = P.items, lv = P.level, n = (k) => it[k] || 0, b = (k) => hasBuff(P, k);
  let maxHp = S.hp + S.hpLv * (lv - 1) + 25 * n('ration') + 40 * n('knurl') + (P.infused || 0);
  maxHp *= Math.pow(.5, n('glass'));
  let maxShield = maxHp * .08 * n('shieldgen');
  if (n('trans')) { maxShield += maxHp * (1.25 + .25 * n('trans')); maxHp = 1; }
  const ratio = P.maxHp > 0 ? P.hp / P.maxHp : 1;
  P.maxHp = Math.max(1, maxHp); P.maxShield = maxShield;
  P.hp = Math.min(P.maxHp, Math.max(P.hp, 0) > 0 ? P.maxHp * ratio : P.hp);
  P.regen = (S.regen + .2 * (lv - 1) + 1.6 * n('knurl')) * DIFFS[G.diff].regen;
  P.dmg = (S.dmg + S.dmg * .2 * (lv - 1)) * Math.pow(2, n('glass'));
  P.crit = 1 + 10 * n('scope') + 5 * n('predator') + 5 * n('scythe') + 10 * n('shard') + (b('hud') ? 100 : 0) + (b('cloakCrit') ? 100 : 0);
  P.critMul = 2 + .5 * n('shard');
  P.atkSpd = 1 + .15 * n('trigger') + .12 * b('predator') + (b('frenzy') ? .5 : 0) + (b('warhorn') ? .7 : 0) + (b('banner') ? .3 : 0);
  let spd = 1 + .14 * n('boots') + (b('frenzy') ? .5 : 0) + .25 * b('harpoon') + (b('banner') ? .3 : 0) + (b('cloak') ? .4 : 0) + (b('fly') ? .3 : 0);
  if (b('slow')) spd *= .5; if (b('frozen') || b('stun')) spd = 0;
  P.spd = 7 * spd;
  P.sprintMul = 1.45 + .25 * n('stim');
  P.armor = (S.armor || 0);
  P.jumpMax = 1 + n('jumper');
  P.luck = n('clover') - n('purity');
  P.cdFlat = 2 * n('purity') > 0 ? 2 + (n('purity') - 1) : 0;
  P.dirty = false;
  for (const s of P.skills) { const add = s.d.slot === 1 ? n('mag') : s.d.slot === 2 ? 2 * n('afterburner') : 0; s.max = (s.d.stock || 1) + add; }
}
export function giveItem(P, id, k = 1) {
  P.items[id] = (P.items[id] || 0) + k;
  if (!P.itemOrder.includes(id)) P.itemOrder.push(id);
  if (P.items[id] <= 0) { delete P.items[id]; P.itemOrder = P.itemOrder.filter(x => x !== id); }
  P.dirty = true;
  if (id === 'gland' && G.onGland) G.onGland();
}
export function itemCount(P) { let s = 0; for (const k in P.items) s += P.items[k]; return s; }
export function addXp(P, v) {
  P.xp += v;
  while (P.xp >= xpNeed(P.level)) {
    P.xp -= xpNeed(P.level); P.level++; P.dirty = true; calcStats(P); P.hp = Math.min(P.maxHp, P.hp + P.maxHp * .25);
    sfx('level'); ring(P.x, P.y + .3, P.z, 5, 0xffe080, .9); burst(P.x, P.y + 1, P.z, 30, 6, 0xffe080, .9, .3, { up: 3 });
    if (G.onLevel) G.onLevel(P.level);
    if (P.items.banner) G.dropBanner(P.x, P.y, P.z);
  }
}
export const xpNeed = (lv) => Math.round(20 * Math.pow(1.5, lv - 1));

// ---- 操作 ----
function btn(name) {
  if (IN.bot) return !!IN.bot[name];
  switch (name) {
    case 'fire': return IN.m0 || !!IN.vfire;
    case 'alt': return IN.m1 || !!IN.valt;
    case 'util': return key('util') || !!IN.vutil;
    case 'spec': return key('spec') || !!IN.vspec;
    case 'jump': return key('jump') || !!IN.vjump;
    case 'sprint': return key('sprint') || !!IN.vsprint;
    case 'equip': return key('equip') || !!IN.vequip;
    case 'use': return key('use') || !!IN.vuse;
  }
  return false;
}
let jumpHeld = false, useHeld = false, sprintToggle = false, sprintHeld = false, equipHeld = false;
const _fwd = new THREE.Vector3(), _right = new THREE.Vector3();
export function camBasis() {
  const cy = Math.cos(CAM.yaw), sy = Math.sin(CAM.yaw), cp = Math.cos(CAM.pitch), sp = Math.sin(CAM.pitch);
  return { fx: sy * cp, fy: sp, fz: cy * cp, rx: -cy, rz: sy, hx: sy, hz: cy };
}
export function updatePlayer(P, dt, W) {
  P.t += dt;
  if (!P.alive) return;
  if (P.dirty) calcStats(P);
  tickStatus(P, dt);
  if (!P.alive) return;
  if (P.dirty) calcStats(P);
  // 視点
  if (!IN.bot) {
    const s = .0022 * CAM.sens * (1 - CAM.zoom * .6);
    CAM.yaw -= IN.mdx * s; CAM.pitch -= IN.mdy * s * (IN.invert ? -1 : 1);
    if (IN.tdx) { CAM.yaw -= IN.tdx * .006 * CAM.sens; CAM.pitch -= IN.tdy * .006 * CAM.sens; IN.tdx = IN.tdy = 0; }
  } else { CAM.yaw = IN.bot.yaw ?? CAM.yaw; CAM.pitch = IN.bot.pitch ?? CAM.pitch; }
  CAM.pitch = clamp(CAM.pitch, -1.35, 1.25);
  CAM.recoil *= Math.exp(-dt * 10);
  const B = camBasis();
  // 回復
  const outOfCombat = G.t - P.lastHurt > 7;
  let regen = P.regen + (outOfCombat ? 3 * cnt(P, 'tea') : 0);
  if (P.hp < P.maxHp && regen > 0 && !hasBuff(P, 'noheal')) P.hp = Math.min(P.maxHp, P.hp + regen * dt * (P.items.rack ? 1 + P.items.rack : 1));
  if (P.maxShield > 0 && G.t - P.lastHurt > (P.items.trans ? 3.5 : 7)) P.shield = Math.min(P.maxShield, P.shield + P.maxShield * dt * .5);
  if (P.barrier > 0) P.barrier = Math.max(0, P.barrier - (P.maxHp + P.maxShield) * .02 * dt);
  P.invuln = Math.max(0, P.invuln - dt);
  // 胞子
  const [mx, mz] = moveVec();
  const moving = Math.abs(mx) + Math.abs(mz) > .05;
  if (!moving && P.grounded) P.still += dt; else P.still = 0;
  if (P.items.spores && P.still > 1) { P.sporeT = (P.sporeT || 0) - dt; if (P.sporeT <= 0) { P.sporeT = .5; const r = 3 + 1.5 * P.items.spores; heal(P, P.maxHp * (.045 + .0225 * (P.items.spores - 1)) * .5, true); if (!G.sim) for (let i = 0; i < 6; i++) part(P.x + rnd(-r, r), P.y + .2, P.z + rnd(-r, r), 0, rnd(.5, 1.5), 0, 1, .2, 0x80ff80); } }
  // 放電塔
  if (P.items.tesla) { P.teslaT = (P.teslaT || 0) + dt; const on = (P.teslaT % 20) < 10; P.teslaOn = on; if (on) { P.teslaZ = (P.teslaZ || 0) - dt; if (P.teslaZ <= 0) { P.teslaZ = .5; const ts = inRadius(P.x, P.y + 1, P.z, 35, 'e').sort((a, b) => ((a.x - P.x) ** 2 + (a.z - P.z) ** 2) - ((b.x - P.x) ** 2 + (b.z - P.z) ** 2)).slice(0, 1 + 2 * P.items.tesla); for (const e of ts) { G.bolt(P.x, P.y + 1.6, P.z, e.x, e.y + e.h * .5, e.z, 0x9ad0ff); hurt(e, { dmg: P.dmg * 2, src: P, proc: .3, kind: 'proc', mask: 1 << 11, flat: 1 }); } if (ts.length) G.sfx('zap', .5); } } }
  // 移動
  const stunned = hasBuff(P, 'stun') || hasBuff(P, 'frozen');
  let wx = (B.hx * mz + B.rx * mx), wz = (B.hz * mz + B.rz * mx);
  if (stunned) { wx = wz = 0; }
  // 疾走: 自動疾走は前進中かつ撃っていない時
  const sp = btn('sprint'); if (sp && !sprintHeld) sprintToggle = !sprintToggle; sprintHeld = sp;
  const firingRecently = G.t - P.fireT < .35;
  let sprint = (IN.autoSprint ? mz > .5 : (sprintToggle || sp)) && moving && !firingRecently && !P.noSprint;
  if (!moving) sprintToggle = false;
  P.sprinting = sprint;
  let speed = P.spd * (sprint ? P.sprintMul : 1);
  if (CAM.zoom > .5) speed *= .5;
  if (P.inWater) speed *= .8;
  const tx = wx * speed, tz = wz * speed;
  if (P.dashT > 0) { P.dashT -= dt; P.vx = P.dvx; P.vz = P.dvz; if (P.dvy !== undefined) P.vy = P.dvy; if (P.dashT <= 0) { P.dvy = undefined; if (P.onDashEnd) { const f = P.onDashEnd; P.onDashEnd = null; f(); } } }
  else {
    const acc = P.grounded ? 60 : 14;
    P.vx += clamp(tx - P.vx, -acc * dt, acc * dt); P.vz += clamp(tz - P.vz, -acc * dt, acc * dt);
  }
  // 跳躍
  const jb = btn('jump');
  if (jb && !jumpHeld && !stunned) {
    if (P.grounded || P.coyote > 0) { P.vy = P.items.stomp ? 13.5 : 10.5; P.grounded = false; P.coyote = 0; P.jumps = 1; sfx('jump'); }
    else if (P.jumps < P.jumpMax) { P.vy = 10; P.jumps++; sfx('jump'); burst(P.x, P.y, P.z, 10, 4, 0xd0f0ff, .35, .25); ring(P.x, P.y, P.z, 1.6, 0xd0f0ff, .3); }
  }
  jumpHeld = jb;
  // 飛行
  if (hasBuff(P, 'fly')) { if (jb) P.vy = Math.min(P.vy + 40 * dt, 8); P.vy = Math.max(P.vy, -3); if (R2() < .5) part(P.x, P.y + .8, P.z, 0, -4, 0, .3, .3, 0xffa040); }
  P.vy -= GRAV * dt * (P.vy < 0 && P.items.stomp && !hasBuff(P, 'fly') ? 1.6 : 1);
  if (P.vy < -60) P.vy = -60;
  const prevY = P.y;
  P.x += P.vx * dt; P.z += P.vz * dt; P.y += P.vy * dt;
  // 壁
  pushOut(W, P, P.r, P.h);
  // 急な崖は登れない
  const g = groundAt(W, P.x, P.z, P.y);
  if (P.grounded && g > prevY + .9) { P.x -= P.vx * dt; P.z -= P.vz * dt; }
  const g2 = groundAt(W, P.x, P.z, P.y);
  P.coyote = Math.max(0, (P.coyote || 0) - dt);
  if (P.y <= g2 + .02 && P.vy <= 0) {
    if (!P.grounded) {
      const fall = -P.vy;
      if (fall > 12) { sfx('land'); burst(P.x, g2 + .1, P.z, 8, 3, 0xc8b8a0, .4, .4, { add: false }); }
      if (P.items.stomp && fall > 20) { const k = clamp((fall - 20) / 35, 0, 1); blast(P.x, g2 + .5, P.z, 5 + k * 5, P.dmg * (2 + k * 8) * (1 + .3 * (P.items.stomp - 1)), P, { col: 0xffb060, proc: 1 }); CAM.shake = .5; }
      if (P.onLand) { const f = P.onLand; P.onLand = null; f(); }
    }
    P.y = g2; P.vy = 0; P.grounded = true; P.jumps = 0;
  } else if (P.y > g2 + .25) { if (P.grounded) P.coyote = .12; P.grounded = false; }
  else if (P.vy <= 0) { P.y = g2; P.grounded = true; }
  // 境界
  const lim = 165; P.x = clamp(P.x, -lim, lim); P.z = clamp(P.z, -lim, lim);
  // 水・溶岩・奈落
  P.inWater = W.waterY > -100 && !W.lava && P.y < W.waterY - .3;
  if (W.lava && P.y < W.waterY + .1 && P.grounded) { if (!P.lavaT || G.t - P.lavaT > .5) { P.lavaT = G.t; hurt(P, { dmg: P.maxHp * .08, src: null }); dot(P, 'fire', P.maxHp * .03, 2, null); P.vy = 9; P.grounded = false; } }
  if (P.grounded && !isAbyss(W, P.x, P.z) && P.y > W.waterY && (!P.lastSafeT || G.t - P.lastSafeT > .5)) { P.lastSafe = { x: P.x, y: P.y, z: P.z }; P.lastSafeT = G.t; }
  if (P.y < -40 && P.lastSafe) { P.x = P.lastSafe.x; P.y = P.lastSafe.y + 4; P.z = P.lastSafe.z; P.vx = P.vz = P.vy = 0; hurt(P, { dmg: P.maxHp * .1, src: null }); sfx('hurt'); }
  // 跳躍台
  for (const pd of W.pads) { if (Math.abs(P.x - pd.x) < 1.6 && Math.abs(P.z - pd.z) < 1.6 && Math.abs(P.y - pd.y) < 1 && P.vy <= 0) { P.vx = pd.vx; P.vy = pd.vy; P.vz = pd.vz; P.dashT = 0; P.grounded = false; P.padT = G.t; P.jumps = 0; sfx('jump', 1.5); ring(pd.x, pd.y + .2, pd.z, 3, 0x80ffd0, .4); P.dashT = .01; P.dvx = pd.vx; P.dvz = pd.vz; P.airLock = 1.5; } }
  if (P.airLock > 0) { P.airLock -= dt; if (!P.grounded) { const ax = P.airLockV; } }
  // 足音
  if (P.grounded && moving && P.t - P.lastStep > (sprint ? .28 : .36)) { P.lastStep = P.t; sfx('step', .5); }
  // 技
  const nocd = hasBuff(P, 'nocd');
  for (let i = 0; i < 4; i++) {
    const s = P.skills[i];
    s.next -= dt;
    if (s.stock < s.max) { s.cd -= dt * (nocd ? 30 : 1); if (s.cd <= 0) { s.stock++; s.cd = s.stock < s.max ? skillCd(P, s) : 0; } }
  }
  if (!stunned) {
    const names = ['fire', 'alt', 'util', 'spec'];
    for (let i = 0; i < 4; i++) {
      const s = P.skills[i], d = s.d, held = btn(names[i]);
      if (d.onHold) d.onHold(P, s, held, dt);
      if (!held) { s.wasHeld = false; continue; }
      if (d.press && s.wasHeld) continue;
      s.wasHeld = true;
      if (s.next > 0) continue;
      const needStock = !d.free;
      if (needStock && s.stock <= 0) continue;
      if (d.use(P, s, W) !== false) {
        if (needStock) { if (!nocd) { s.stock--; if (s.cd <= 0) s.cd = skillCd(P, s); } }
        s.next = d.rate ? d.rate / (d.noAs ? 1 : P.atkSpd) : .15;
        if (!d.noFireT) P.fireT = G.t;
        if (P.buffs.cloak && i !== 2) { delete P.buffs.cloak; P.dirty = true; }
      }
    }
  }
  // 装置
  const eq = btn('equip');
  P.equipCd = Math.max(0, P.equipCd - dt);
  const eqMax = 1 + cnt(P, 'fuelcell');
  if (P.equip && P.equipStock < eqMax && P.equipCd <= 0 && EQUIP_CD(P) > 0) { P.equipStock++; if (P.equipStock < eqMax) P.equipCd = EQUIP_CD(P); }
  if (P.equip && ((eq && !equipHeld) || (P.items.gesture && P.equipStock > 0)) && P.equipStock > 0 && EQUIP_CD(P) > 0) {
    if (useEquip(P, P.equip, W) !== false) { P.equipStock--; if (P.equipCd <= 0) P.equipCd = EQUIP_CD(P); if (P.items.warhorn) buff(P, 'warhorn', 4 + 4 * P.items.warhorn); sfx('equip'); }
  }
  equipHeld = eq;
  // 調べる
  const ub = btn('use');
  if (ub && !useHeld && G.focusInter) G.interact(G.focusInter);
  useHeld = ub;
  // 向き
  const aiming = G.t - P.fireT < 1.2 || CAM.zoom > .1 || !sprint;
  let targetYaw = aiming ? CAM.yaw : Math.atan2(P.vx, P.vz);
  if (!aiming && Math.hypot(P.vx, P.vz) < .5) targetYaw = P.yaw;
  P.yaw += angDiff(P.yaw, targetYaw) * Math.min(1, dt * (aiming ? 25 : 10));
  P.flash = Math.max(0, P.flash - dt);
}
let _r = 1; function R2() { _r = (_r * 16807) % 2147483647; return _r / 2147483647; }
export function skillCd(P, s) { let c = s.d.cd; if (s.d.slot === 2 && P.items.afterburner) c *= Math.pow(.67, P.items.afterburner); c = Math.max(.5, c - (P.cdFlat || 0)); return c; }

// ---- 攻撃の道具(スキルが使う) ----
export function muzzle(P) {
  const B = camBasis(), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw);
  return { x: P.x + sy * .7 - cy * .32, y: P.y + 1.42, z: P.z + cy * .7 + sy * .32 };
}
// 照準点(カメラ中心から)
export const AIM = { x: 0, y: 0, z: 0, d: 100, enemy: null };
export function updateAim(P, W, camPos) {
  const B = camBasis();
  const ox = camPos.x, oy = camPos.y, oz = camPos.z;
  const r = hitscan(W, ox, oy, oz, B.fx, B.fy, B.fz, 400, 'e', false, .2);
  let t = r.wall; AIM.enemy = null;
  if (r.hits.length) { t = r.hits[0].t; AIM.enemy = r.hits[0].e; }
  // カメラより手前(隊員の背後)は撃たない
  t = Math.max(t, CAM.dist + 1);
  AIM.x = ox + B.fx * t; AIM.y = oy + B.fy * t; AIM.z = oz + B.fz * t; AIM.d = t;
}
export function aimDir(from, spread = 0) {
  let dx = AIM.x - from.x, dy = AIM.y - from.y, dz = AIM.z - from.z; const l = Math.hypot(dx, dy, dz) || 1;
  dx /= l; dy /= l; dz /= l;
  if (spread) { dx += rnd(-spread, spread); dy += rnd(-spread, spread); dz += rnd(-spread, spread); const l2 = Math.hypot(dx, dy, dz); dx /= l2; dy /= l2; dz /= l2; }
  return { x: dx, y: dy, z: dz };
}
// 弾丸(ヒットスキャン)。coef は基礎ダメージ倍率
export function shoot(P, W, coef, o = {}) {
  const m = o.from || muzzle(P), d = aimDir(m, o.spread || 0);
  const res = hitscan(W, m.x, m.y, m.z, d.x, d.y, d.z, o.range || 220, 'e', !!o.pierce, o.rad || .15);
  let end = res.wall;
  for (const h of res.hits) {
    const e = h.e, hx = m.x + d.x * h.t, hy = m.y + d.y * h.t, hz = m.z + d.z * h.t;
    hurt(e, { dmg: P.dmg * coef, src: P, proc: o.proc ?? 1, x: hx, y: hy, z: hz, kind: 'bullet', head: h.head && o.weak, crit: o.crit, force: o.force, fx: d.x, fy: d.y, fz: d.z });
    burst(hx, hy, hz, 5, 6, o.hitCol || 0xffe0a0, .2, .18);
    if (!o.pierce) end = h.t;
  }
  const ex = m.x + d.x * Math.min(end, 300), ey = m.y + d.y * Math.min(end, 300), ez = m.z + d.z * Math.min(end, 300);
  tracer(m.x, m.y, m.z, ex, ey, ez, o.col || 0xffd890, o.tl || .07, o.tw || 1);
  if (!res.hits.length && end < 300) burst(ex, ey, ez, 4, 3, 0xd8c8a0, .3, .15);
  flashBall(m.x, m.y, m.z, o.flash || .22, o.col || 0xffd890, .05);
  CAM.recoil += o.recoil ?? .012;
  return res;
}
export function lob(P, o) { // 放物線の弾
  const m = muzzle(P), d = aimDir(m, o.spread || 0), sp = o.speed || 40;
  return G.spawnProj(Object.assign({ x: m.x, y: m.y, z: m.z, vx: d.x * sp, vy: d.y * sp + (o.up || 0), vz: d.z * sp, team: 'p', src: P, life: 4 }, o));
}
export function melee(P, range, arc, coef, o = {}) {
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
  let n = 0;
  for (const e of G.enemies) {
    if (!e.alive) continue;
    const dx = e.x - P.x, dz = e.z - P.z, dist = Math.hypot(dx, dz) - e.r;
    if (dist > range) continue;
    if (Math.abs(e.y + e.h * .5 - (P.y + 1)) > range + e.h * .5) continue;
    const dot = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
    if (dot < Math.cos(arc) && dist > .8) continue;
    hurt(e, { dmg: P.dmg * coef, src: P, proc: o.proc ?? 1, kind: 'melee', force: o.force || 4, fx, fy: o.up || .2, fz, x: e.x, y: e.y + e.h * .6, z: e.z });
    if (o.launch && !e.isBoss) e.vy = o.launch;
    burst(e.x, e.y + e.h * .6, e.z, 8, 6, o.col || 0xc0fff0, .25, .2);
    n++;
  }
  return n;
}
// ---- 見た目更新 ----
export function updatePlayerModel(P, dt) {
  if (!P.model) return;
  const M = P.model;
  M.root.position.set(P.x, P.y, P.z);
  M.root.rotation.y = P.yaw;
  const sp = Math.hypot(P.vx, P.vz);
  animHumanoid(M, P.t, sp, !P.grounded, CAM.pitch, G.t - P.fireT < 1.2 || CAM.zoom > .1, P.sprinting);
  if (P.animHook) P.animHook(P, M, dt);
  const cloak = hasBuff(P, 'cloak');
  M.root.visible = P.alive && (!cloak || (P.t * 8 % 1) < .35) && CAM.dist > .8;
  if (P.flash > 0 !== !!M.flashing) { M.flashing = P.flash > 0; setFlash(M.root, M.flashing); }
}
