// 敵: 出現・移動・攻撃・撃破・描画(種類×部品ごとの InstancedMesh)
import * as THREE from 'three';
import { G } from './state.js';
import { EN, WALL_Z, missionInfo } from './defs.js';
import { enemyParts, WMAT } from './models.js';
import { groundAt, FIELD_W } from './world.js';
import { rnd, rint, pick, clamp, R, angDiff } from './util.js';
import { explosion, sparks, dust, fire, smoke, blood, tracer, shellFx, removeShellFx, trail, muzzle, part, flash } from './fx.js';
import { sfx } from './audio.js';

let scene;
const R_ = {}; // type -> { parts:[{mesh,mode,off}], cap }
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color(), _one = new THREE.Vector3(1, 1, 1);
export function initEnemies(sc) {
  scene = sc;
  for (const type in EN) {
    const d = EN[type];
    const cap = d.boss ? 2 : d.kind === 'inf' ? 220 : type === 'drone' ? 80 : 60;
    const parts = enemyParts(type).map(p => {
      const mesh = new THREE.InstancedMesh(p.g, WMAT, cap);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.frustumCulled = false;
      mesh.castShadow = d.kind !== 'inf' || true; mesh.setColorAt(0, _c.set(1, 1, 1));
      scene.add(mesh); return { mesh, mode: p.mode, off: p.off };
    });
    R_[type] = { parts, cap };
  }
}
export function clearEnemies() { G.enemies.length = 0; eshots.length = 0; }

// ---- 出現 ----
export function spawnEnemy(type, x, z, o = {}) {
  const d = EN[type], M = G.mission;
  const hpm = M ? M.hpMul : 1, wm = 1 + .06 * (G.wave - 1);
  const e = {
    type, d, x, z, y: 0, yaw: Math.PI, hp: d.hp * hpm * wm * (o.hpx || 1), arm: d.arm * (M ? Math.pow(1.035, M.g) : 1),
    spd: d.spd * rnd(.88, 1.12), st: 'move', t: 0, ph: rnd(0, 6.28), fireT: rnd(1, d.rate || 2), hitT: 0, burn: 0, burnT: 0, vx: 0, vz: 0,
    tx: clamp(x + rnd(-6, 6), -FIELD_W + 2, FIELD_W - 2), stopZ: WALL_Z - (d.stop ? d.stop * rnd(.85, 1.15) : 1.6), ty: 0, turret: 0, dead: 0, slow: 1,
    alt: d.alt ? d.alt * rnd(.85, 1.2) : 0, dropped: 0, spawnT: 0, strafe: rnd(-1, 1) > 0 ? 1 : -1, alive: 1,
  };
  e.max = e.hp;
  if (d.kind === 'air') e.y = groundAt(x, z) + e.alt; else e.y = groundAt(x, z);
  if (type === 'b_ship') { e.x = 0; e.z = -214; e.y = -1.6; e.yaw = Math.PI / 2; e.stopZ = e.z; }
  if (d.boss) { G.boss = e; }
  G.enemies.push(e);
  return e;
}
// ---- 波の構成 ----
const TIER = { rifle: 0, sprint: 0, shield: 1.5, rpg: 2, bike: 3, jeep: 3.5, apc: 6, tank: 8.5, heli: 4, drone: 3.5, spg: 9 };
export function buildWave(M, w, rs = R) {
  const th = M.th, q = [];
  const lvl = M.mi * 1.4 + w * .75 + M.ti * 3.5 + (G.mode === 'endless' ? w * .5 : 0);
  const types = th.types.filter(t => TIER[t] <= lvl);
  const budget = (10 + w * 5.5 + M.mi * 6) * (1 + M.ti * .25) * (M.boss ? (w === M.waves ? .5 : .85) : 1) * (G.mode === 'endless' ? 1 + w * .03 : 1);
  const dur = 22 + w * 2.4;
  let b = budget, t = 1.5, guard = 0;
  const heavy = types.filter(t => EN[t].cost >= 6);
  // 波ごとに「主役」を決めて単調さを避ける
  const theme = pick(types.length > 3 ? types.slice(2) : types);
  while (b > 0 && guard++ < 400) {
    let ty = rs() < .35 ? theme : types[Math.floor(rs() * types.length)];
    if (EN[ty].cost > b && b < 6) ty = 'rifle';
    if (EN[ty].cost > b * 1.2) continue;
    const cx = rnd(-FIELD_W + 4, FIELD_W - 4);
    if (EN[ty].kind === 'inf' || ty === 'drone') {
      const n = Math.max(2, Math.min(8, Math.round(rnd(3, 7) * (ty === 'drone' ? .7 : 1))));
      for (let i = 0; i < n; i++) q.push({ t: t + i * .3, type: ty, x: clamp(cx + rnd(-5, 5), -FIELD_W + 1, FIELD_W - 1) });
      b -= EN[ty].cost * n;
    } else { q.push({ t, type: ty, x: cx }); b -= EN[ty].cost; }
    t += rnd(.5, 1.5) * dur / Math.max(5, budget / 3);
  }
  // 時間を dur に収める
  const tm = q.reduce((m, e) => Math.max(m, e.t), 1);
  for (const e of q) e.t = e.t / tm * dur;
  if (M.boss && w === M.waves) q.push({ t: 4, type: th.boss, x: 0 });
  q.sort((a, b) => a.t - b.t);
  return q;
}

// ---- 敵の攻撃(弾) ----
export const eshots = [];
function fireShot(e, kind, dmg) {
  const tx = clamp(e.x + rnd(-6, 6), -34, 34), tz = WALL_Z + rnd(-.5, .5), ty = groundAt(tx, tz) + rnd(.8, 2);
  const mx = e.x + Math.sin(e.yaw + e.turret) * -(e.d.r + 1), mz = e.z - Math.cos(e.yaw + e.turret) * -(e.d.r + 1);
  const sy = e.y + (e.d.kind === 'air' ? -1 : e.d.h + (kind === 'rocket' ? .4 : 1.2));
  const dx = tx - e.x, dz = tz - e.z, dist = Math.hypot(dx, dz);
  if (kind === 'shell') { // 戦車砲: 速い
    const T = dist / 140; const s = { x: e.x, y: sy, z: e.z, vx: dx / T, vy: (ty - sy) / T, vz: dz / T, t: 0, T, dmg, kind, w: .8, len: 1.2 };
    eshots.push(s); tracer(e.x, sy, e.z, s.vx, s.vy, s.vz, T, 4, 0xffaa60, .18); muzzle(e.x + dx / dist * e.d.r, sy, e.z + dz / dist * e.d.r, dx / dist, 0, dz / dist, 2.5); sfx('tank', .6);
  } else if (kind === 'arty') { // 自走砲: 山なり
    const T = 2.4 + dist / 120, vy = ((ty - sy) + 0.5 * 22 * T * T) / T;
    const s = { x: e.x, y: sy, z: e.z, vx: dx / T, vy, vz: dz / T, t: 0, T, dmg, kind, g: 22, w: 1.4, len: 1.4 }; eshots.push(s); shellFx(s);
    muzzle(e.x, sy + 1, e.z, 0, 1, 0, 3); sfx('arty', .6);
  } else if (kind === 'rocket') {
    const T = dist / 55; const s = { x: e.x, y: sy, z: e.z, vx: dx / T, vy: (ty - sy) / T, vz: dz / T, t: 0, T, dmg, kind, w: .8, len: 1.4, smoke: 1 };
    eshots.push(s); shellFx(s); sfx('rpg', .5);
  }
}
function updateShots(dt) {
  for (let i = eshots.length - 1; i >= 0; i--) {
    const s = eshots[i]; s.t += dt;
    if (s.g) s.vy -= s.g * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    if (s.smoke && Math.random() < .7) trail(s.x, s.y, s.z, .5);
    if (s.t >= s.T) {
      eshots.splice(i, 1); removeShellFx(s);
      explosion(s.x, s.y, s.z, s.kind === 'arty' ? 4 : s.kind === 'shell' ? 3 : 2.2, { crater: false });
      sfx(s.kind === 'rocket' ? 'smallboom' : 'boom', .7);
      G.hurtWall(s.dmg, s.x);
    }
  }
}

// ---- 更新 ----
const atkMul = () => (G.mission ? Math.pow(1.05, G.mission.g) : 1) * (1 + .03 * (G.wave - 1));
export function updateEnemies(dt) {
  const L = G.enemies, wireSlow = G.wireSlow;
  for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i], d = e.d; e.t += dt; if (e.hitT > 0) e.hitT -= dt;
    if (!e.alive) { updateDead(e, dt); if (e.dead > (d.kind === 'inf' ? 7 : 10)) L.splice(i, 1); continue; }
    // 燃焼
    if (e.burnT > 0) { e.burnT -= dt; hurt(e, e.burn * dt, { burnTick: 1 }); if (Math.random() < dt * 10) fire(e.x, e.y + d.h + (d.kind === 'air' ? 0 : .3), e.z, d.r * .8); if (!e.alive) continue; }
    const px = e.x, pz = e.z;
    if (d.kind === 'air') updateAir(e, dt);
    else if (d.kind === 'ship') updateShip(e, dt);
    else updateGround(e, dt, wireSlow);
    e.vx = (e.x - px) / Math.max(dt, 1e-4); e.vz = (e.z - pz) / Math.max(dt, 1e-4);
  }
  // 地上の押し合い(簡易)
  for (let i = 0; i < L.length; i++) {
    const a = L[i]; if (!a.alive || a.d.kind !== 'inf' && a.d.kind !== 'veh') continue;
    for (let j = i + 1; j < L.length; j++) {
      const b = L[j]; if (!b.alive || b.d.kind === 'air' || b.d.kind === 'ship') continue;
      const dx = b.x - a.x, dz = b.z - a.z, r = a.d.r + b.d.r; if (dx * dx + dz * dz > r * r || Math.abs(dz) > r) continue;
      const dd = Math.hypot(dx, dz) || .01, push = (r - dd) * .5;
      const wa = a.d.kind === 'veh' && b.d.kind === 'inf' ? .1 : .5;
      a.x -= dx / dd * push * wa; b.x += dx / dd * push * (1 - wa);
    }
  }
  updateShots(dt);
}
function updateGround(e, dt, wireSlow) {
  const d = e.d;
  if (e.st === 'move') {
    let sp = e.spd * e.slow; if (wireSlow && e.z > WALL_Z - 8) sp *= .75;
    if (d.boss) sp *= 1;
    const dz = e.stopZ - e.z;
    e.z += Math.min(dz, sp * dt);
    e.x += clamp(e.tx - e.x, -1, 1) * sp * .35 * dt;
    const want = Math.atan2(clamp(e.tx - e.x, -1, 1) * .35, 1) + Math.PI; e.yaw += angDiff(e.yaw, want) * Math.min(1, dt * 3);
    if (dz <= .05) { e.st = 'attack'; e.yaw = Math.PI; }
    // 兵員車は途中で歩兵を降ろす
    if (d.drop && !e.dropped && e.z > -105) { e.dropped = 1; for (let k = 0; k < d.drop; k++) spawnEnemy('rifle', e.x + (k - 1.5) * 1.4, e.z + 2.5, { hpx: .9 }); sfx('door', .5); }
    if (d.kind === 'veh' && Math.random() < dt * 4) dust(e.x + rnd(-1, 1), e.y, e.z + d.r * .8, d.r * .5);
  } else {
    // 攻撃
    if (!d.stop) { // 自爆
      G.hurtWall(d.boom * atkMul(), e.x); explosion(e.x, e.y + 1, e.z, d.kind === 'veh' ? 3.2 : 2.4); sfx('boom', .8);
      e.hp = 0; die(e, true); return;
    }
    if (d.dps) {
      G.hurtWall(d.dps * atkMul() * dt, e.x);
      e.fireT -= dt; if (e.fireT <= 0) {
        e.fireT = d.kind === 'inf' ? rnd(.25, .8) : rnd(.08, .16);
        const sy = e.y + (d.kind === 'inf' ? 1.3 : 2.2), tx = e.x + rnd(-3, 3), ty = groundAt(tx, WALL_Z) + rnd(.5, 2.2);
        const dx = tx - e.x, dy = ty - sy, dz = WALL_Z - e.z, L = Math.hypot(dx, dy, dz), sp = 160;
        tracer(e.x, sy, e.z - .5, dx / L * sp, dy / L * sp, dz / L * sp, L / sp, 2.2, 0xff7050, .05);
        if (d.kind !== 'inf' || Math.random() < .3) sfx('eshot', .35, d.kind === 'inf' ? 1.2 : .8);
        if (Math.random() < .2) sparks(tx, ty, WALL_Z - .6, 2, [1, .8, .5], 3);
      }
    }
    if (d.shot) {
      e.fireT -= dt;
      if (d.boss && d.spawn) { e.spawnT -= dt; if (e.spawnT <= 0) { e.spawnT = 9; for (let k = 0; k < 4; k++) spawnEnemy(d.spawn, e.x + rnd(-6, 6), e.z + 4, { hpx: .9 }); } }
      if (e.fireT <= 0) { e.fireT = d.rate * rnd(.85, 1.15); fireShot(e, e.type === 'spg' ? 'arty' : d.kind === 'inf' ? 'rocket' : 'shell', d.shot * atkMul()); }
    }
  }
  e.y = groundAt(e.x, e.z);
  // 砲塔は防壁へ
  if (d.shot || d.dps) { const wy = Math.atan2(e.x * .6, -(WALL_Z - e.z)); e.turret += angDiff(e.turret, angDiff(e.yaw, wy)) * Math.min(1, dt * 2); }
}
function updateAir(e, dt) {
  const d = e.d;
  if (!d.stop) { // ドローン: 防壁へ突っ込む
    const tx = e.tx, tz = WALL_Z, ty = groundAt(tx, tz) + 1.2;
    const dx = tx - e.x, dz = tz - e.z, dy = ty - e.y, L = Math.hypot(dx, dz);
    const sp = e.spd * e.slow;
    e.x += dx / Math.max(L, 1) * sp * dt; e.z += dz / Math.max(L, 1) * sp * dt;
    if (L < 40) e.y += dy * Math.min(1, dt * 1.5); else e.y += (groundAt(e.x, e.z) + e.alt - e.y) * dt;
    e.yaw = Math.atan2(dx, dz) + Math.PI;
    if (L < 1.5) { G.hurtWall(d.boom * atkMul(), e.x); explosion(e.x, e.y, e.z, 2.2); sfx('boom', .7); e.hp = 0; die(e, true); }
    return;
  }
  // ヘリ: 停止距離で横に流れながら撃つ
  const dz = e.stopZ - e.z;
  if (dz > .5) { e.z += Math.min(dz, e.spd * dt); e.tilt = .25; }
  else { e.st = 'attack'; e.x += e.strafe * 3 * dt; if (Math.abs(e.x) > FIELD_W) e.strafe = -Math.sign(e.x); e.tilt = .05; }
  e.y += (groundAt(e.x, e.z) + e.alt + Math.sin(e.t * 1.3) * .8 - e.y) * Math.min(1, dt * 2);
  e.yaw = Math.PI + Math.sin(e.t * .7) * .15;
  if (e.st === 'attack') {
    e.fireT -= dt;
    if (d.spawn) { e.spawnT -= dt; if (e.spawnT <= 0) { e.spawnT = 8; for (let k = 0; k < 5; k++) spawnEnemy(d.spawn, e.x + rnd(-5, 5), e.z - 2, {}); } }
    if (e.fireT <= 0) { e.fireT = d.rate * rnd(.85, 1.15); for (let k = 0; k < d.burst; k++) G.later(k * .18, () => { if (e.alive) fireShot(e, 'rocket', d.shot * atkMul()); }); }
  }
}
function updateShip(e, dt) {
  e.y = -1.6 + Math.sin(e.t * .5) * .3; e.st = 'attack';
  e.fireT -= dt; e.spawnT -= dt;
  if (e.spawnT <= 0) { e.spawnT = 22; for (let k = 0; k < 1; k++) { const a = spawnEnemy('apc', rnd(-20, 20), -200, {}); a.dropped = 0; } for (let k = 0; k < 5; k++) spawnEnemy('rifle', rnd(-20, 20), -198, {}); sfx('horn', .5); }
  if (e.fireT <= 0) { e.fireT = e.d.rate * rnd(.85, 1.15); fireShot(e, 'arty', e.d.shot * atkMul()); }
}

// ---- 被弾・撃破 ----
// o: {ap: 装甲無視率, burn: 燃焼威力, splash: 範囲内, deflectFx}
export function hurt(e, dmg, o = {}) {
  if (!e.alive) return 0;
  let eff;
  if (o.burnTick) eff = dmg;
  else {
    const arm = e.arm * (1 - (o.ap || 0));
    eff = Math.max(dmg * .1, dmg - arm);
    if (dmg - arm < dmg * .1 && !o.splash) { e.deflect = (e.deflect || 0) + 1; o.deflected = 1; }
  }
  e.hp -= eff; e.hitT = .07; G.dmgDealt += eff;
  if (o.burn) { e.burn = Math.max(e.burn, o.burn / 3); e.burnT = 3; }
  if (e.hp <= 0) die(e, false, o);
  return eff;
}
export function die(e, self, o = {}) {
  if (!e.alive) return; e.alive = 0; e.st = 'dead'; e.dead = 0;
  const d = e.d;
  if (e === G.boss) G.boss = null;
  if (!self) {
    G.kills++;
    const bounty = Math.round(d.bounty * (1 + .05 * (G.mission ? G.mission.g : 0)) * G.lootMul);
    G.addCash(bounty, e.x, e.y + d.h + 1, e.z);
    G.addFever(d.boss ? 40 : Math.min(8, 1 + d.bounty * .12));
  }
  if (d.kind === 'inf') {
    const f = o.splash ? 9 : 3; e.fvx = (e.x - (o.x ?? e.x)) * .3 + rnd(-1, 1); e.fvy = rnd(2, 4) + (o.splash ? 5 : 0); e.fvz = -f * .6 + rnd(-1, 1);
    e.spin = rnd(-5, 5); e.tiltT = 0; blood(e.x, e.y + 1.2, e.z);
    if (!self) sfx('kill', .4, rnd(.9, 1.2));
  } else if (d.kind === 'air') {
    e.fvx = rnd(-4, 4); e.fvy = 0; e.fvz = e.vz * .5; e.spin = rnd(-3, 3);
    explosion(e.x, e.y, e.z, d.boss ? 7 : 2.8, { crater: false }); sfx('boom', 1);
  } else {
    explosion(e.x, e.y + 1, e.z, d.boss ? 9 : Math.max(3, d.r * 1.3)); sfx(d.boss || e.type === 'tank' ? 'bigboom' : 'boom', 1);
    G.shake = Math.max(G.shake, d.boss ? 1.4 : e.type === 'tank' ? .6 : .3);
    if (e.type === 'apc' && !e.dropped) { for (let k = 0; k < 2; k++) spawnEnemy('rifle', e.x + (k - .5) * 2, e.z + 3, { hpx: .7 }); }
    e.fvy = d.r > 2.5 ? 0 : 4;
  }
  if (d.boss) { G.shake = 2; for (let k = 0; k < 6; k++) G.later(k * .25, () => explosion(e.x + rnd(-1, 1) * d.r, e.y + rnd(1, 4), e.z + rnd(-1, 1) * d.r, 5)); }
}
function updateDead(e, dt) {
  const d = e.d; e.dead += dt;
  if (d.kind === 'inf') {
    e.tiltT = Math.min(1, e.tiltT + dt * 3);
    const gy = groundAt(e.x, e.z);
    if (e.y > gy || e.fvy > 0) { e.fvy -= 20 * dt; e.x += e.fvx * dt; e.y += e.fvy * dt; e.z += e.fvz * dt; e.yaw += e.spin * dt; if (e.y < gy) { e.y = gy; e.fvy = 0; e.fvx *= .3; e.fvz *= .3; } }
    if (e.dead > 5) e.y -= dt * .5;
  } else if (d.kind === 'air') {
    const gy = groundAt(e.x, e.z);
    if (e.y > gy + .5) { e.fvy -= 14 * dt; e.y += e.fvy * dt; e.x += e.fvx * dt; e.z += e.fvz * dt; e.yaw += e.spin * dt * 2; if (Math.random() < .6) smoke(e.x, e.y, e.z, 1.2, .08); if (Math.random() < .4) fire(e.x, e.y, e.z, 1.2); if (e.y <= gy + .5) { explosion(e.x, gy, e.z, d.boss ? 8 : 3.5); sfx('boom', .8); e.fvx = e.fvz = 0; } }
    else { e.y = gy + .3; if (Math.random() < dt * 5) smoke(e.x, e.y + 1, e.z, 1.4); }
    if (e.dead > 7) e.y -= dt;
  } else {
    if (Math.random() < dt * 6) smoke(e.x + rnd(-1, 1), e.y + d.h * 1.5, e.z, d.r * .6, .1);
    if (Math.random() < dt * 8 && e.dead < 6) fire(e.x + rnd(-1, 1), e.y + d.h, e.z + rnd(-1, 1), d.r * .5);
    if (e.dead > 8) e.y -= dt * .8;
  }
}

// ---- 描画 ----
export function renderEnemies(t) {
  const counts = {};
  for (const k in R_) counts[k] = 0;
  for (const e of G.enemies) {
    const R0 = R_[e.type]; const idx = counts[e.type]; if (idx >= R0.cap) continue; counts[e.type]++;
    const d = e.d, alive = e.alive;
    let rx = 0, rz = 0;
    if (!alive && d.kind === 'inf') { rx = -1.45 * e.tiltT; }
    if (d.kind === 'air') { rx = -(e.tilt || 0); if (!alive) rz = e.dead * 2; }
    if (d.kind === 'veh' && alive) rx = Math.sin(e.t * 9 + e.ph) * .01;
    _q.setFromEuler(_e.set(rx, e.yaw, rz, 'YXZ'));
    _m.compose(_p.set(e.x, e.y, e.z), _q, _s.set(d.sc, d.sc, d.sc));
    // 色: 被弾で白く、残骸は黒く、燃えていれば赤く
    let cr = 1, cg = 1, cb = 1;
    if (!alive && d.kind !== 'inf') { cr = cg = cb = .25; }
    else if (!alive) { const f = Math.max(.45, 1 - e.dead * .2); cr = cg = cb = f; }
    if (e.hitT > 0 && alive) { cr = cg = cb = 2.6; }
    else if (e.burnT > 0 && alive) { cr = 1.7; cg = .8; cb = .6; }
    _c.setRGB(cr, cg, cb);
    for (const P of R0.parts) {
      _m2.identity();
      const off = P.off;
      if (P.mode === 'legA' || P.mode === 'legB') {
        const sw = alive && e.st === 'move' ? Math.sin(e.t * e.spd * 2.1 + e.ph) * .65 * (P.mode === 'legA' ? 1 : -1) : alive ? 0 : .2;
        _m2.compose(_p.set(off[0], off[1], off[2]), _q.setFromEuler(_e.set(sw, 0, 0)), _one);
      } else if (P.mode === 'turret') {
        _m2.compose(_p.set(off[0], off[1], off[2]), _q.setFromEuler(_e.set(0, e.turret || 0, 0)), _one);
      } else if (P.mode === 'rotor') {
        _m2.compose(_p.set(off[0], off[1], off[2]), _q.setFromEuler(_e.set(0, t * (alive ? 28 : 6), 0)), _one);
      } else if (P.mode === 'tail') {
        _m2.compose(_p.set(off[0], off[1], off[2]), _q.setFromEuler(_e.set(t * 40, 0, 0)), _one);
      } else {
        // 歩兵の体は歩みで少し上下
        const bob = d.kind === 'inf' && alive && e.st === 'move' ? Math.abs(Math.sin(e.t * e.spd * 2.1 + e.ph)) * .06 : 0;
        _m2.makeTranslation(off[0], off[1] + bob, off[2]);
      }
      _m2.premultiply(_m);
      P.mesh.setMatrixAt(idx, _m2); P.mesh.setColorAt(idx, _c);
    }
  }
  for (const k in R_) for (const P of R_[k].parts) { P.mesh.count = counts[k]; P.mesh.instanceMatrix.needsUpdate = true; if (P.mesh.instanceColor) P.mesh.instanceColor.needsUpdate = true; }
}
// 照準の中心
export function aimPoint(e, out) { out.x = e.x; out.y = e.y + (e.d.kind === 'air' ? 0 : e.d.h); out.z = e.z; return out; }
