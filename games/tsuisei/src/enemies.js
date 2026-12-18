// 敵: 種類・行動・出現の監督
import * as THREE from 'three';
import { G, DIFFS } from './state.js';
import { rnd, clamp, angDiff, TAU, wpick, pick, R } from './util.js';
import { groundAt, pushOut, rayWorld, isAbyss } from './terrain.js';
import { hurt, tickStatus, hasBuff, buff, spawnProj, blast, units, ELITES, inRadius, bolt, dot } from './combat.js';
import { buildEnemy, setFlash, eliteShell, part as mpart } from './models.js';
import { sfx } from './audio.js';
import { burst, part, tracer, ring, flashBall, explosion, smoke } from './fx.js';

// 基礎値は Lv1。cost は監督の予算
export const ETYPES = {
  crawler: { name: '這い鬼', hp: 80, dmg: 12, spd: 7.5, r: .55, h: 1.1, cost: 8, w: 1.2, stage: 0, ai: 'melee', reach: 2.2, wind: .35, rate: 1.1, headY: .8, headZ: .8, headR: .3, desc: '群れで駆けてくる小さな鬼。噛みつきは軽いが数が多い。' },
  lantern: { name: '浮灯', hp: 45, dmg: 7, spd: 5, r: .6, h: 1.2, cost: 10, w: 1, stage: 0, ai: 'shooter', fly: 1, range: 32, wind: .9, rate: 3.2, headY: .6, headR: .35, yOff: -.6, desc: '空に浮かぶ灯。溜めてから三連の光弾を撃つ。' },
  beetle: { name: '甲虫', hp: 140, dmg: 14, spd: 4.5, r: .85, h: 1.5, cost: 9, w: 1, stage: 0, ai: 'melee', reach: 2.4, wind: .55, rate: 1.6, headY: .8, headZ: 1, headR: .4, desc: '硬い殻の虫。のろいが頭突きは痛い。' },
  jelly: { name: '泡月', hp: 70, dmg: 20, spd: 6, r: .8, h: 1.6, cost: 12, w: .8, stage: 0, ai: 'bomber', fly: 1, wind: 1.4, headY: .8, headR: .5, yOff: -.8, desc: '漂う泡。近づくと膨らんで破裂する。破裂させる前に落とせ。' },
  golem: { name: '石兵', hp: 480, dmg: 20, spd: 4, r: 1.1, h: 3.8, cost: 40, w: .7, stage: 0, ai: 'golem', reach: 4.5, range: 60, wind: 1.6, rate: 4, headY: 3.4, headZ: .2, headR: .45, desc: '石の兵。近くでは両手で叩き潰し、遠くからは赤い光線で狙う。' },
  spitter: { name: '火吐き', hp: 380, dmg: 16, spd: 4.8, r: 1.1, h: 2.4, cost: 32, w: .6, stage: 1, ai: 'spitter', range: 45, wind: .8, rate: 4, headY: 1.7, headZ: 1.6, headR: .55, desc: '大きな這い鬼。火の玉を何発も吐きつける。' },
  mortar: { name: '砲虫', hp: 260, dmg: 18, spd: 3.6, r: 1.2, h: 2.2, cost: 26, w: .6, stage: 1, ai: 'mortar', range: 70, wind: 1, rate: 5, headY: 1.2, headZ: 1.2, headR: .45, desc: '背中の管から酸の砲弾を撃ち上げる。落ちた所はしばらく焼ける。' },
  shade: { name: '刃影', hp: 160, dmg: 13, spd: 7, r: .55, h: 2.2, cost: 30, w: .6, stage: 2, ai: 'shade', reach: 2.5, wind: .3, rate: .6, headY: 2, headR: .3, desc: '影から影へ跳ぶ。背後に現れて斬りつけてくる。' },
  drone: { name: '群蜂', hp: 30, dmg: 6, spd: 13, r: .4, h: .6, cost: 5, w: .7, stage: 1, ai: 'swarm', fly: 1, wind: .4, rate: 1.2, headY: .3, headR: .25, yOff: -.3, pack: 4, desc: '群れで飛ぶ機械の蜂。速いが脆い。' },
  // 主
  brood: { name: '巣母', hp: 2200, dmg: 22, spd: 3.6, r: 3.2, h: 5, cost: 600, boss: 1, ai: 'brood', range: 60, wind: 1, rate: 3, headY: 3.6, headZ: 4, headR: 1.2, title: '甲虫の巣の母', desc: '甲虫を産み落とし、酸を雨のように吐く巨大な母虫。', drop: 'gland' },
  colossus: { name: '石の巨人', hp: 3200, dmg: 30, spd: 3.2, r: 2.4, h: 9.5, cost: 700, boss: 1, ai: 'colossus', range: 80, wind: 1.2, rate: 3.2, scale: 2.5, headY: 8.5, headZ: .5, headR: 1.1, title: '古き石の番人', desc: '星に残された石の巨人。踏み鳴らしは地を割り、目からは薙ぎ払う光線。', drop: 'knurl' },
  whale: { name: '雷鯨', hp: 2600, dmg: 24, spd: 6, r: 3.4, h: 4.4, cost: 700, boss: 1, ai: 'whale', fly: 1, range: 90, wind: 1, rate: 2.6, headY: 2.2, headZ: 4, headR: 1.4, yOff: -2.2, title: '雲を泳ぐもの', desc: '空を泳ぐ巨大な鯨。雷の珠を撒き、上から爆弾を落とす。', drop: 'whisk' },
  shadelord: { name: '刃王', hp: 2400, dmg: 28, spd: 9, r: 1.4, h: 5.3, cost: 800, boss: 1, ai: 'shadelord', range: 60, wind: .6, rate: 2.2, headY: 4.9, headR: .7, stage: 2, title: '影の玉座の主', desc: '影を渡る刃の王。刃の輪を放ち、残像を連れて斬りかかる。', drop: 'shard' },
  core: { name: '星喰いの核', hp: 40000, dmg: 30, spd: 0, r: 5.5, h: 11, cost: 3000, boss: 1, ai: 'core', fly: 1, range: 200, wind: 1, rate: 2, headY: 5.5, headR: 3.2, yOff: -5.5, title: '墜ちた星の心臓', desc: 'この星を呑んだもの。三つの相を持つ。', final: 1 },
};
const SPAWNABLE = ['crawler', 'lantern', 'beetle', 'jelly', 'golem', 'spitter', 'mortar', 'shade', 'drone'];
export const BOSS_BY_STAGE = [['brood', 'colossus'], ['brood', 'whale', 'colossus'], ['colossus', 'whale', 'shadelord'], ['colossus', 'shadelord', 'whale'], ['whale', 'shadelord', 'brood']];

export function enemyLevel() { return 1 + (G.coeff - 1) / .33; }
let scene;
export function setEnemyScene(s) { scene = s; }
export function spawnEnemy(kind, x, z, o = {}) {
  const D = ETYPES[kind];
  const lv = o.level || enemyLevel();
  const el = o.elite ? ELITES[o.elite] : null;
  // 3面目以降は品目の積み上げに負けないよう上乗せ(周回でさらに)
  const pr = Math.max(0, (G.stage || 0) - 2);
  const hpM = (1 + .3 * (lv - 1)) * (el ? el.hp : 1) * (o.hpMul || 1) * (1 + .12 * pr);
  const dmM = (1 + .2 * (lv - 1)) * (el ? el.dmg : 1) * (1 + .06 * pr);
  const sc = D.scale || 1;
  const y = (D.fly ? groundAt(G.W, x, z) + 5 + rnd(3) : groundAt(G.W, x, z));
  const e = {
    kind, D, team: 'e', alive: true, x, y, z, vx: 0, vy: 0, vz: 0, yaw: rnd(TAU),
    r: D.r, h: D.h, hp: D.hp * hpM, maxHp: D.hp * hpM, dmg: D.dmg * dmM, spd: D.spd * (el && el.tier === 2 ? 1.1 : 1), armor: D.armor || (kind === 'beetle' ? 15 : kind === 'golem' ? 20 : 0),
    level: Math.floor(lv), elite: o.elite || null, isBoss: !!D.boss, buffs: {}, dots: [], state: 'idle', st: 0, cd: rnd(1, 2.5), t: rnd(10),
    headY: D.headY, headZ: (D.headZ || 0) * sc, headR: D.headR, weakHit: true, flash: 0, target: null, mass: D.boss ? 0 : (D.r * D.r * 2), cost: D.cost * (el ? (el.tier === 2 ? 36 : 6) : 1),
    fly: !!D.fly, lostT: 0, spawnT: G.t,
  };
  if (D.yOff) e.y += 0;
  if (!G.sim && scene) {
    e.M = buildEnemy(kind === 'colossus' ? 'colossus' : kind, el ? el.col : 0xff3020, el ? el.col : null);
    e.M.root.scale.setScalar(sc);
    if (el) eliteShell(e.M.root, el.col);
    scene.add(e.M.root);
    // 出現の演出
    burst(x, e.y + 1, z, 16, 5, el ? el.col : 0x80a0ff, .6, .35, { up: 3 });
    ring(x, groundAt(G.W, x, z) + .2, z, D.r * 2 + 1, el ? el.col : 0x80a0ff, .6);
  }
  G.enemies.push(e);
  return e;
}
export function removeEnemy(e) {
  if (e.M && scene) scene.remove(e.M.root);
}
// ---- 行動 ----
function pickTarget(e) {
  let best = null, bd = 1e9;
  for (const u of units('p')) {
    if (!u.alive || hasBuff(u, 'cloak') || u.hidden) continue;
    const d = (u.x - e.x) ** 2 + (u.z - e.z) ** 2 + (u.isPlayer ? 0 : 200);
    if (d < bd) { bd = d; best = u; }
  }
  return best;
}
const tmp = { x: 0, y: 0, z: 0 };
function eshot(e, from, tg, speed, dmg, o = {}) {
  // 少し先読み
  const lead = o.lead ?? .5;
  const dist = Math.hypot(tg.x - from.x, tg.z - from.z);
  const tt = dist / speed * lead;
  const tx = tg.x + (tg.vx || 0) * tt, ty = tg.y + 1 + (tg.vy || 0) * tt * .3, tz = tg.z + (tg.vz || 0) * tt;
  let dx = tx - from.x, dy = ty - from.y, dz = tz - from.z; const l = Math.hypot(dx, dy, dz) || 1;
  dx /= l; dy /= l; dz /= l;
  if (o.spread) { dx += rnd(-o.spread, o.spread); dy += rnd(-o.spread, o.spread) * .5; dz += rnd(-o.spread, o.spread); }
  return spawnProj(Object.assign({ x: from.x, y: from.y, z: from.z, vx: dx * speed, vy: dy * speed, vz: dz * speed, team: 'e', src: e, dmg, life: 5, kind: 'orb', col: o.col || 0xff6040, size: o.size || .35, r: o.r || .35, trail: o.trail ?? (o.col || 0xff6040), proc: 0 }, o.extra || {}));
}
function lob(e, from, tx, ty, tz, flight, dmg, o = {}) {
  const g = o.grav || 25;
  const vx = (tx - from.x) / flight, vz = (tz - from.z) / flight, vy = (ty - from.y + .5 * g * flight * flight) / flight;
  return spawnProj(Object.assign({ x: from.x, y: from.y, z: from.z, vx, vy, vz, grav: g, team: 'e', src: e, dmg, life: flight + 2, kind: 'orb', col: o.col || 0xa0ff40, size: o.size || .5, r: .5, trail: o.col || 0xa0ff40, explode: o.explode || 3.5, proc: 0 }, o.extra || {}));
}
function windupFx(e, col) { if (G.sim) return; e.glow = .4; }

export function updateEnemy(e, dt, W) {
  e.t += dt;
  tickStatus(e, dt);
  if (!e.alive) return;
  const D = e.D;
  e.flash = Math.max(0, e.flash - dt);
  e.glow = Math.max(0, (e.glow || 0) - dt);
  const frozen = hasBuff(e, 'frozen') || hasBuff(e, 'stun');
  const slow = hasBuff(e, 'slow') ? .5 : 1;
  if (!e.target || !e.target.alive || hasBuff(e.target, 'cloak') || e.target.hidden || (e.retarget = (e.retarget || 0) - dt) < 0) { e.target = pickTarget(e); e.retarget = 2; }
  const T = e.target;
  // 位置関係
  let dx = 0, dz = 0, dist = 1e9;
  if (T) { dx = T.x - e.x; dz = T.z - e.z; dist = Math.hypot(dx, dz); }
  const want = { mx: 0, mz: 0, face: true };
  if (e.idle) { if (dist < 34 || e.lastHit) e.idle = false; else { e.wa = (e.wa ?? rnd(TAU)) + rnd(-.5, .5) * dt; want.mx = Math.sin(e.wa) * .3; want.mz = Math.cos(e.wa) * .3; want.face = false; e.yaw = e.wa; } }
  if (!frozen && T && !e.idle) AI[D.ai](e, T, dt, dist, dx, dz, want, W);
  if (frozen) { e.state = 'idle'; }
  // 移動
  const sp = e.spd * slow * (e.state === 'idle' || e.state === 'move' ? 1 : .25);
  const l = Math.hypot(want.mx, want.mz);
  let mx = 0, mz = 0; if (l > 0) { mx = want.mx / l * sp; mz = want.mz / l * sp; }
  if (frozen) { mx = 0; mz = 0; }
  // 群れの間隔
  if (!e.isBoss) for (const o of G.enemies) {
    if (o === e || !o.alive) continue;
    const ox = e.x - o.x, oz = e.z - o.z, d2 = ox * ox + oz * oz, rr = (e.r + o.r) * 1.1;
    if (d2 < rr * rr && d2 > 1e-4) { const d = Math.sqrt(d2); mx += ox / d * 3; mz += oz / d * 3; }
  }
  const k = Math.min(1, dt * (e.fly ? 3 : 8));
  e.vx += (mx - e.vx) * k; e.vz += (mz - e.vz) * k;
  e.x += e.vx * dt; e.z += e.vz * dt;
  if (!e.fly) {
    e.vy -= 28 * dt; e.y += e.vy * dt;
    const g = groundAt(W, e.x, e.z, e.y + 1.5);
    if (e.y <= g) { e.y = g; e.vy = 0; }
    pushOut(W, e, e.r * .8, e.h);
    if (e.y < -40) { e.hp = 0; e.alive = false; }
  } else {
    const g = W.h(e.x, e.z);
    const tgtY = e.flyY !== undefined ? e.flyY : (T ? Math.max(g + 4, T.y + (D.boss ? 9 : 4.5) + Math.sin(e.t * .7) * 1.5) : g + 6);
    e.vy += ((tgtY - e.y) * 1.5 - e.vy) * Math.min(1, dt * 2);
    if (frozen) e.vy = -6;
    e.y += e.vy * dt;
    if (e.y < g + 1) e.y = g + 1;
  }
  const lim = 168; e.x = clamp(e.x, -lim, lim); e.z = clamp(e.z, -lim, lim);
  if (want.face && T && !frozen) { const ty = Math.atan2(dx, dz); e.yaw += angDiff(e.yaw, ty) * Math.min(1, dt * (e.isBoss ? 3 : 7)); }
  // 灼エリート: 足跡の炎
  if (e.elite === 'fire' && (e.trailT = (e.trailT || 0) - dt) < 0) { e.trailT = .5; G.zones.push({ x: e.x, y: e.y, z: e.z, r: 1.5, t: 3, tick: 0, dps: e.dmg * .6, src: e, team: 'e', kind: 'fire', col: 0xff6a20 }); }
  // 遠く離れすぎたら近くへ出直す
  if (!e.isBoss && !e.idle && dist > 150 && G.t - e.spawnT > 20) { e.alive = false; e.despawn = true; }
}
const AI = {
  melee(e, T, dt, dist, dx, dz, w) {
    const D = e.D;
    e.cd -= dt;
    if (e.state === 'wind') {
      e.st -= dt; w.face = true;
      if (e.st <= 0) {
        e.state = 'rec'; e.st = .4;
        const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw);
        for (const u of units('p')) { const ux = u.x - e.x, uz = u.z - e.z, d = Math.hypot(ux, uz); if (d < D.reach + u.r && (ux * fx + uz * fz) / (d || 1) > .3 && Math.abs(u.y - e.y) < 2.5) hurt(u, { dmg: e.dmg, src: e }); }
        e.vx += fx * 8; e.vz += fz * 8; sfx('slash', .4, .6);
      }
      return;
    }
    if (e.state === 'rec') { e.st -= dt; if (e.st <= 0) e.state = 'move'; return; }
    e.state = 'move';
    w.mx = dx; w.mz = dz;
    if (dist < D.reach && e.cd <= 0) { e.state = 'wind'; e.st = D.wind; e.cd = D.rate; windupFx(e); }
  },
  shooter(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt;
    // 距離を保って横に回る
    const want = 18;
    const side = Math.sin(e.t * .5 + e.spawnT) > 0 ? 1 : -1;
    w.mx = dx * (dist - want) / dist + -dz / dist * side * .8; w.mz = dz * (dist - want) / dist + dx / dist * side * .8;
    if (e.state === 'wind') { e.st -= dt; w.mx *= .2; w.mz *= .2; if (e.st <= 0) { e.state = 'move'; for (let i = 0; i < 3; i++) G.later(i * .14, () => { if (e.alive && T.alive) { eshot(e, { x: e.x, y: e.y, z: e.z }, T, 34, e.dmg, { col: 0xffb040, size: .3, spread: .03 }); sfx('eshot', .5); } }); } return; }
    if (dist < D.range && e.cd <= 0 && losTo(e, T)) { e.state = 'wind'; e.st = D.wind; e.cd = D.rate + rnd(1); sfx('charge', .25, 1.5); }
  },
  bomber(e, T, dt, dist, dx, dz, w) {
    const D = e.D;
    if (e.state === 'wind') { e.st -= dt; e.flyY = T.y + 1.5; const s = 1 + (D.wind - e.st) * .5; if (e.M) e.M.root.scale.setScalar(s); w.mx = dx * .3; w.mz = dz * .3;
      if (e.st <= 0) { blast(e.x, e.y, e.z, 9, e.dmg * 2.2, e, { col: 0xc080ff }); e.alive = false; e.hp = 0; e.noReward = false; }
      return; }
    w.mx = dx; w.mz = dz; e.flyY = T.y + 3;
    if (dist < 7) { e.state = 'wind'; e.st = D.wind; sfx('charge', .4, 1.2); }
  },
  swarm(e, T, dt, dist, dx, dz, w) {
    e.cd -= dt;
    if (e.state === 'dive') { e.st -= dt; e.flyY = T.y + 1; w.mx = dx * 3; w.mz = dz * 3; if (dist < 1.6 && Math.abs(e.y - T.y - 1) < 2) { hurt(T, { dmg: e.dmg, src: e }); e.state = 'move'; e.cd = e.D.rate; e.flyY = undefined; } if (e.st <= 0) { e.state = 'move'; e.flyY = undefined; } return; }
    const a = e.t * 2 + e.spawnT * 7; w.mx = dx + Math.cos(a) * 6; w.mz = dz + Math.sin(a) * 6; e.flyY = T.y + 4 + Math.sin(a) * 2;
    if (dist < 10 && e.cd <= 0) { e.state = 'dive'; e.st = 1.2; }
  },
  golem(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt; e.cd2 = (e.cd2 ?? 3) - dt;
    if (e.state === 'clap') { e.st -= dt; if (e.st <= 0) { e.state = 'rec'; e.st = .8; const f = 2.5; const x = e.x + Math.sin(e.yaw) * f, z = e.z + Math.cos(e.yaw) * f; blast(x, e.y + 1, z, 5, e.dmg * 2, e, { col: 0xc8b8a0 }); } return; }
    if (e.state === 'laser') {
      e.st -= dt; w.face = true;
      const hx = e.x + Math.sin(e.yaw) * .5, hy = e.y + D.headY * (D.scale || 1), hz = e.z + Math.cos(e.yaw) * .5;
      // 狙いは遅れて追う
      e.lx = e.lx === undefined ? T.x : e.lx + (T.x - e.lx) * dt * 2; e.ly = e.ly === undefined ? T.y + 1 : e.ly + (T.y + 1 - e.ly) * dt * 2; e.lz = e.lz === undefined ? T.z : e.lz + (T.z - e.lz) * dt * 2;
      if (!G.sim) tracer(hx, hy, hz, e.lx, e.ly, e.lz, 0xff2020, .03, .4 + (1 - e.st / D.wind) * .8);
      if (e.st <= 0) {
        e.state = 'rec'; e.st = .6;
        const ddx = e.lx - hx, ddy = e.ly - hy, ddz = e.lz - hz, L = Math.hypot(ddx, ddy, ddz);
        const wall = rayWorld(G.W, hx, hy, hz, ddx / L, ddy / L, ddz / L, 120);
        const ex = hx + ddx / L * wall, ey = hy + ddy / L * wall, ez = hz + ddz / L * wall;
        tracer(hx, hy, hz, ex, ey, ez, 0xff6040, .35, 3);
        blast(ex, ey, ez, 4, e.dmg * 2.2, e, { col: 0xff4020 }); sfx('laser', .8);
        e.lx = e.ly = e.lz = undefined;
      }
      return;
    }
    if (e.state === 'rec') { e.st -= dt; if (e.st <= 0) e.state = 'move'; return; }
    e.state = 'move'; w.mx = dx; w.mz = dz;
    if (dist < D.reach + 1 && e.cd <= 0) { e.state = 'clap'; e.st = 1; e.cd = 3; windupFx(e); }
    else if (dist > 10 && dist < D.range && e.cd2 <= 0 && losTo(e, T)) { e.state = 'laser'; e.st = D.wind; e.cd2 = D.rate + rnd(2); sfx('charge', .5, .6); }
  },
  spitter(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt;
    if (e.state === 'wind') { e.st -= dt; if (e.st <= 0) { e.state = 'rec'; e.st = 1.2; const head = { x: e.x + Math.sin(e.yaw) * 2, y: e.y + 1.8, z: e.z + Math.cos(e.yaw) * 2 };
      for (let i = 0; i < 5; i++) G.later(i * .2, () => { if (e.alive) { eshot(e, head, T, 26, e.dmg, { col: 0xff6020, size: .55, r: .6, spread: .06, extra: { explode: 2.5 } }); sfx('fire', .5); } }); } return; }
    if (e.state === 'rec') { e.st -= dt; if (e.st <= 0) e.state = 'move'; return; }
    e.state = 'move';
    if (dist > 14) { w.mx = dx; w.mz = dz; } else { w.mx = -dx; w.mz = -dz; }
    if (dist < D.range && e.cd <= 0 && losTo(e, T)) { e.state = 'wind'; e.st = D.wind; e.cd = D.rate + rnd(1.5); sfx('roar', .4, 1.4); }
  },
  mortar(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt;
    if (e.state === 'wind') { e.st -= dt; if (e.st <= 0) { e.state = 'move';
      for (let i = 0; i < 3; i++) { const tx = T.x + (T.vx || 0) * 1.2 + rnd(-4, 4), tz = T.z + (T.vz || 0) * 1.2 + rnd(-4, 4), ty = groundAt(G.W, tx, tz);
        const p = lob(e, { x: e.x, y: e.y + 2.6, z: e.z }, tx, ty, tz, 1.8 + i * .15, e.dmg, { col: 0xa0ff40, explode: 3.5 });
        p.onBoom = (pp) => G.zones.push({ x: pp.x, y: pp.y, z: pp.z, r: 3.5, t: 3, tick: 0, dps: e.dmg * .5, src: e, team: 'e', kind: 'acid', col: 0x90ff40 });
        ring(tx, ty + .2, tz, 3.5, 0xa0ff40, 1.9); }
      sfx('gl', .6); } return; }
    e.state = 'move';
    if (dist > 40) { w.mx = dx; w.mz = dz; } else if (dist < 22) { w.mx = -dx; w.mz = -dz; }
    if (dist < D.range && e.cd <= 0) { e.state = 'wind'; e.st = D.wind; e.cd = D.rate + rnd(2); }
  },
  shade(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt; e.tp = (e.tp ?? rnd(2, 5)) - dt;
    if (e.state === 'wind') { e.st -= dt; if (e.st <= 0) { e.state = 'rec'; e.st = .3; if (Math.hypot(T.x - e.x, T.z - e.z) < D.reach + 1) hurt(T, { dmg: e.dmg, src: e }); sfx('slash', .5, 1.3); dot(T, 'bleed', e.dmg * .3, 2, e); } return; }
    if (e.state === 'rec') { e.st -= dt; if (e.st <= 0) e.state = 'move'; return; }
    e.state = 'move'; w.mx = dx; w.mz = dz;
    if (e.tp <= 0 && dist > 6) { // 背後に跳ぶ
      e.tp = rnd(5, 8); smoke(e.x, e.y + 1, e.z, 6, 0x301030, 1, .8);
      const a = (T.yaw || 0) + Math.PI + rnd(-.6, .6); e.x = T.x + Math.sin(a) * 4; e.z = T.z + Math.cos(a) * 4; e.y = groundAt(G.W, e.x, e.z);
      smoke(e.x, e.y + 1, e.z, 6, 0x301030, 1, .8); sfx('dash', .5);
    }
    if (dist < D.reach && e.cd <= 0) { e.state = 'wind'; e.st = D.wind; e.cd = D.rate + rnd(.5); }
  },
  // ---- 主 ----
  brood(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt; e.cd2 = (e.cd2 ?? 6) - dt;
    if (e.state === 'spit') { e.st -= dt; if (e.st <= 0) { e.state = 'rec'; e.st = 1;
      for (let i = 0; i < 8; i++) { const tx = T.x + rnd(-8, 8), tz = T.z + rnd(-8, 8), ty = groundAt(G.W, tx, tz);
        const p = lob(e, { x: e.x + Math.sin(e.yaw) * 4, y: e.y + 4, z: e.z + Math.cos(e.yaw) * 4 }, tx, ty, tz, 1.4 + rnd(.6), e.dmg, { col: 0x90ff60, explode: 4 });
        p.onBoom = (pp) => G.zones.push({ x: pp.x, y: pp.y, z: pp.z, r: 4, t: 4, tick: 0, dps: e.dmg * .4, src: e, team: 'e', kind: 'acid', col: 0x80ff40 }); }
      sfx('roar', .8, .8); } return; }
    if (e.state === 'birth') { e.st -= dt; if (e.st <= 0) { e.state = 'rec'; e.st = .8; const n = Math.min(5, 2 + Math.floor(G.coeff)); for (let i = 0; i < n; i++) { const a = rnd(TAU); spawnEnemy(R() < .5 ? 'beetle' : 'crawler', e.x + Math.cos(a) * 6, e.z + Math.sin(a) * 6, { noReward: true }); } } return; }
    if (e.state === 'rec') { e.st -= dt; if (e.st <= 0) e.state = 'move'; return; }
    e.state = 'move'; w.mx = dx; w.mz = dz;
    if (dist < 6 && e.cd <= 0) { e.state = 'rec'; e.st = 1; blast(e.x + Math.sin(e.yaw) * 4, e.y + 1, e.z + Math.cos(e.yaw) * 4, 6, e.dmg * 2, e, { col: 0x80c0c0 }); e.cd = 2.5; }
    else if (e.cd2 <= 0) { e.state = 'birth'; e.st = 1.6; e.cd2 = 14; sfx('roar', 1, .6); }
    else if (dist < D.range && e.cd <= 0) { e.state = 'spit'; e.st = D.wind; e.cd = D.rate + rnd(1); }
  },
  colossus(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt; e.cd2 = (e.cd2 ?? 4) - dt;
    if (e.state === 'stomp') { e.st -= dt; if (e.st <= 0) { e.state = 'rec'; e.st = 1;
      // 衝撃波: 地を這う輪
      const x = e.x, y = e.y, z = e.z; sfx('boom', 1, 1.3); G.shake(.6);
      for (let k = 0; k < 3; k++) G.later(k * .35, () => { const r = 6 + k * 7; ring(x, y + .3, z, r, 0xd8c8a8, .5); for (const u of units('p')) { const d = Math.hypot(u.x - x, u.z - z); if (Math.abs(d - r) < 3.2 && u.y - groundAt(G.W, u.x, u.z) < 1.2) hurt(u, { dmg: e.dmg * 1.6, src: e }); } });
      } return; }
    if (e.state === 'sweep') {
      e.st -= dt; w.face = false;
      const hx = e.x, hy = e.y + D.headY * .95, hz = e.z;
      const a = e.sweepA + (1 - e.st / 2.2) * e.sweepDir * 1.6;
      e.yaw += angDiff(e.yaw, a) * Math.min(1, dt * 8);
      if (e.st < 1.9) {
        const dx2 = Math.sin(a), dz2 = Math.cos(a), dy2 = -.28, L = Math.hypot(dx2, dy2, dz2);
        const wall = rayWorld(G.W, hx, hy, hz, dx2 / L, dy2 / L, dz2 / L, 90);
        const ex = hx + dx2 / L * wall, ey = hy + dy2 / L * wall, ez = hz + dz2 / L * wall;
        tracer(hx, hy, hz, ex, ey, ez, 0xff3020, .05, 3);
        if (!G.sim) burst(ex, ey, ez, 2, 4, 0xff6040, .3, .4);
        // 線上の味方を焼く
        for (const u of units('p')) { const t = ((u.x - hx) * dx2 + (u.y + 1 - hy) * dy2 + (u.z - hz) * dz2) / (L * L); if (t < 0 || t * L > wall) continue; const px = hx + dx2 * t, py = hy + dy2 * t, pz = hz + dz2 * t; if (Math.hypot(u.x - px, u.y + 1 - py, u.z - pz) < 1.6 && (!u.sweepHit || G.t - u.sweepHit > .5)) { u.sweepHit = G.t; hurt(u, { dmg: e.dmg * 1.2, src: e }); } }
      } else if (!G.sim) tracer(hx, hy, hz, hx + Math.sin(a) * 60, hy - 16, hz + Math.cos(a) * 60, 0xff2020, .03, .5);
      if (e.st <= 0) { e.state = 'rec'; e.st = .6; }
      return;
    }
    if (e.state === 'throw') { e.st -= dt; if (e.st <= 0) { e.state = 'rec'; e.st = .6; for (let i = 0; i < 3; i++) { const tx = T.x + (T.vx || 0) + rnd(-5, 5), tz = T.z + (T.vz || 0) + rnd(-5, 5); lob(e, { x: e.x, y: e.y + 9, z: e.z }, tx, groundAt(G.W, tx, tz), tz, 1.6 + i * .2, e.dmg * 1.5, { col: 0xb0a090, size: 1, explode: 5 }); } sfx('heavy', .8, .6); } return; }
    if (e.state === 'rec') { e.st -= dt; if (e.st <= 0) e.state = 'move'; return; }
    e.state = 'move'; w.mx = dx; w.mz = dz;
    if (dist < 12 && e.cd <= 0) { e.state = 'stomp'; e.st = 1.1; e.cd = 4; sfx('roar', .8, .5); }
    else if (e.cd2 <= 0 && dist < D.range) { if (R() < .55) { e.state = 'sweep'; e.st = 2.2; e.sweepA = Math.atan2(dx, dz) - .8; e.sweepDir = 1; if (R() < .5) { e.sweepA += 1.6; e.sweepDir = -1; } sfx('laser', 1, .7); } else { e.state = 'throw'; e.st = .9; } e.cd2 = D.rate + rnd(2); }
  },
  whale(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt; e.cd2 = (e.cd2 ?? 5) - dt;
    // 周回
    const a = e.t * .25 + e.spawnT; const R0 = 26;
    w.mx = (T.x + Math.cos(a) * R0) - e.x; w.mz = (T.z + Math.sin(a) * R0) - e.z; w.face = false;
    e.yaw += angDiff(e.yaw, Math.atan2(e.vx, e.vz)) * Math.min(1, dt * 2);
    e.flyY = T.y + 14;
    if (e.cd <= 0) { e.cd = D.rate + rnd(1);
      // 雷の珠: ゆっくり追う
      for (let i = 0; i < 3; i++) G.later(i * .3, () => { if (!e.alive) return; const p = eshot(e, { x: e.x, y: e.y + 2, z: e.z }, T, 10, e.dmg * 1.2, { col: 0x80d0ff, size: .7, r: .8, extra: { homing: 1.2, target: T, speed: 11, life: 7, explode: 3 } }); sfx('zap', .6); });
    }
    if (e.cd2 <= 0) { e.cd2 = 7 + rnd(3); // 爆撃: 進路上に
      for (let i = 0; i < 8; i++) G.later(i * .18, () => { if (!e.alive) return; spawnProj({ x: e.x, y: e.y - 2, z: e.z, vx: e.vx * .5, vy: -4, vz: e.vz * .5, grav: 20, team: 'e', src: e, dmg: e.dmg * 1.5, life: 6, kind: 'orb', col: 0xffd040, size: .6, r: .6, explode: 5, trail: 0xffa040, proc: 0 }); });
      sfx('roar', .8, .7);
    }
  },
  shadelord(e, T, dt, dist, dx, dz, w) {
    const D = e.D; e.cd -= dt; e.cd2 = (e.cd2 ?? 4) - dt; e.tp = (e.tp ?? 6) - dt;
    if (e.state === 'ring') { e.st -= dt; if (e.st <= 0) { e.state = 'rec'; e.st = .8; const n = 14; for (let i = 0; i < n; i++) { const a = i / n * TAU; spawnProj({ x: e.x, y: e.y + 1.5, z: e.z, vx: Math.cos(a) * 16, vy: 0, vz: Math.sin(a) * 16, team: 'e', src: e, dmg: e.dmg, life: 4, kind: 'orb', col: 0xff3060, size: .45, r: .5, trail: 0xff3060, proc: 0 }); } sfx('slash', 1, .6); } return; }
    if (e.state === 'dash') { e.st -= dt; w.face = false; const s = 34; e.x += e.dvx * s * dt; e.z += e.dvz * s * dt; for (const u of units('p')) if (Math.hypot(u.x - e.x, u.z - e.z) < 2.6 && (!u.dashHitE || G.t - u.dashHitE > .6)) { u.dashHitE = G.t; hurt(u, { dmg: e.dmg * 1.4, src: e }); } if (!G.sim) part(e.x, e.y + 2, e.z, 0, 0, 0, .4, 1.5, 0x601030, { add: false, a: .6 }); if (e.st <= 0) { e.state = 'rec'; e.st = .5; } return; }
    if (e.state === 'dwind') { e.st -= dt; if (e.st <= 0) { e.state = 'dash'; e.st = .6; const l = Math.hypot(dx, dz) || 1; e.dvx = dx / l; e.dvz = dz / l; sfx('dash', 1); } return; }
    if (e.state === 'rec') { e.st -= dt; if (e.st <= 0) e.state = 'move'; return; }
    e.state = 'move'; w.mx = dx; w.mz = dz;
    if (e.tp <= 0) { e.tp = 7 + rnd(3); smoke(e.x, e.y + 2, e.z, 12, 0x200820, 2, 1); const a = rnd(TAU); e.x = T.x + Math.cos(a) * 12; e.z = T.z + Math.sin(a) * 12; e.y = groundAt(G.W, e.x, e.z); smoke(e.x, e.y + 2, e.z, 12, 0x200820, 2, 1); sfx('dash', 1, .6); e.state = 'ring'; e.st = .5; return; }
    if (e.cd <= 0 && dist < 30) { e.state = 'dwind'; e.st = .55; e.cd = 3 + rnd(1); sfx('charge', .6, 1.4); }
    else if (e.cd2 <= 0) { e.state = 'ring'; e.st = .7; e.cd2 = D.rate + rnd(2); }
  },
  core(e, T, dt, dist, dx, dz, w) {
    // 3つの相: 体力で変わる
    const D = e.D; e.cd -= dt; e.cd2 = (e.cd2 ?? 6) - dt; e.cd3 = (e.cd3 ?? 10) - dt;
    const ph = e.hp > e.maxHp * .66 ? 0 : e.hp > e.maxHp * .33 ? 1 : 2;
    if (ph !== e.phase) { e.phase = ph; if (ph > 0) { G.announce(ph === 1 ? '核が殻を脱いだ' : '核が燃え上がる', '第' + (ph + 1) + 'の相'); sfx('boss'); G.shake(.8); for (let i = 0; i < 3 + ph * 2; i++) { const a = rnd(TAU); spawnEnemy(pick(['golem', 'shade', 'spitter']), Math.cos(a) * 30, Math.sin(a) * 30, { elite: ph === 2 ? pick(['fire', 'bolt', 'ice']) : null, noReward: true }); } } }
    e.flyY = groundAt(G.W, 0, 0) + 14 + Math.sin(e.t * .6) * 2; w.mx = -e.x; w.mz = -e.z; w.face = true;
    const src = { x: e.x, y: e.y + 5.5, z: e.z };
    if (e.cd <= 0) { e.cd = [2.4, 1.8, 1.3][ph]; // 扇状の弾
      const n = 7 + ph * 3, base = Math.atan2(dx, dz);
      for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * .12; spawnProj({ ...src, vx: Math.sin(a) * 22, vy: (T.y + 1 - src.y) / (dist / 22 || 1), vz: Math.cos(a) * 22, team: 'e', src: e, dmg: e.dmg, life: 6, kind: 'orb', col: 0xb080ff, size: .45, r: .5, trail: 0xb080ff, proc: 0 }); }
      sfx('eshot', 1, .6);
    }
    if (e.cd2 <= 0) { e.cd2 = [8, 6, 4.5][ph]; // 地面に落ちる柱
      for (let i = 0; i < 6 + ph * 3; i++) { const x = T.x + rnd(-14, 14), z = T.z + rnd(-14, 14), y = groundAt(G.W, x, z); ring(x, y + .2, z, 3.5, 0xff60c0, 1.2); G.later(1.2, () => { tracer(x, y + 40, z, x, y, z, 0xff80e0, .3, 4); blast(x, y + 1, z, 3.5, e.dmg * 2, e, { col: 0xff60c0 }); }); }
    }
    if (ph >= 1 && e.cd3 <= 0) { e.cd3 = ph === 2 ? 9 : 13; // 回る光線
      const a0 = rnd(TAU); for (let k = 0; k < (ph === 2 ? 3 : 2); k++) e.beams = (e.beams || []).concat([{ a: a0 + k * TAU / (ph === 2 ? 3 : 2), t: 5 }]); sfx('laser', 1, .5);
    }
    if (e.beams) for (const b of e.beams) {
      b.t -= dt; b.a += dt * .55;
      const dx2 = Math.sin(b.a), dz2 = Math.cos(b.a), hy = groundAt(G.W, 0, 0) + 1.2;
      if (!G.sim) tracer(e.x, hy, e.z, e.x + dx2 * 70, hy, e.z + dz2 * 70, b.t > 4.2 ? 0x802040 : 0xff4080, .04, b.t > 4.2 ? .6 : 3.5);
      if (b.t < 4.2) for (const u of units('p')) { const t = (u.x - e.x) * dx2 + (u.z - e.z) * dz2; if (t < 0 || t > 70) continue; const px = e.x + dx2 * t, pz = e.z + dz2 * t; if (Math.hypot(u.x - px, u.z - pz) < 1.3 && u.y < hy + 1.2 && (!u.beamHit || G.t - u.beamHit > .5)) { u.beamHit = G.t; hurt(u, { dmg: e.dmg * 1.5, src: e }); } }
    }
    if (e.beams) e.beams = e.beams.filter(b => b.t > 0);
  },
};
function losTo(e, T) {
  const ox = e.x, oy = e.y + e.h * .8, oz = e.z, dx = T.x - ox, dy = T.y + 1 - oy, dz = T.z - oz, l = Math.hypot(dx, dy, dz);
  return rayWorld(G.W, ox, oy, oz, dx / l, dy / l, dz / l, l) >= l - .5;
}
// ---- 見た目 ----
export function updateEnemyModel(e, dt) {
  const M = e.M; if (!M) return;
  M.root.position.set(e.x, e.y + (e.D.yOff ? e.D.yOff * (e.D.scale || 1) * -1 + 0 : 0), e.z);
  if (e.D.fly) M.root.position.y = e.y - (e.D.yOff || 0) * 0 ;
  M.root.rotation.y = e.yaw;
  const sp = Math.hypot(e.vx, e.vz), t = e.t;
  const ph = t * (4 + sp * 1.2);
  switch (e.kind) {
    case 'crawler': case 'spitter': if (M.legs) M.legs.forEach((L, i) => L.rotation.x = Math.sin(ph + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)) * .6 * Math.min(1, sp / 3)); if (M.tail) M.tail.rotation.y = Math.sin(t * 3) * .4;
      if (M.body) M.body.rotation.x = e.state === 'wind' ? -.35 : e.state === 'rec' ? .25 : 0; break;
    case 'beetle': case 'mortar': case 'brood': if (M.legs) M.legs.forEach((L, i) => L.rotation.y = Math.sin(ph + i) * .4 * Math.min(1, sp / 2)); if (M.head) M.head.rotation.x = e.state === 'wind' ? -.5 : e.state === 'rec' ? .4 : 0; if (M.tube) M.tube.rotation.x = e.state === 'wind' ? -.4 : 0; break;
    case 'lantern': M.body.position.y = Math.sin(t * 2) * .2; if (M.ring) M.ring.rotation.z = t * 2; if (M.core) M.core.scale.setScalar(e.state === 'wind' ? 1.4 + Math.sin(t * 30) * .2 : 1); break;
    case 'jelly': if (M.tent) M.tent.forEach((T, i) => T.rotation.x = Math.sin(t * 3 + i) * .3); M.body.position.y = Math.sin(t * 1.5) * .3; break;
    case 'golem': case 'colossus': { const s = Math.min(1, sp / 2); if (M.legL) { M.legL.rotation.x = Math.sin(ph * .6) * .4 * s; M.legR.rotation.x = -Math.sin(ph * .6) * .4 * s; }
      if (M.armL) { const up = e.state === 'clap' || e.state === 'stomp' ? -2.6 : e.state === 'throw' ? -2.2 : 0; M.armL.rotation.x = up || Math.sin(ph * .6) * .3 * s; M.armR.rotation.x = up || -Math.sin(ph * .6) * .3 * s; }
      if (M.eye) M.eye.scale.setScalar(e.state === 'laser' || e.state === 'sweep' ? 1.8 + Math.sin(t * 40) * .3 : 1); break; }
    case 'shade': case 'shadelord': if (M.armL) { const a = e.state === 'wind' || e.state === 'dwind' ? -2.4 : e.state === 'rec' || e.state === 'dash' ? .8 : Math.sin(ph) * .4; M.armL.rotation.x = a; M.armR.rotation.x = e.state === 'ring' ? -1.5 : a * .8; } M.body.position.y = Math.sin(t * 2) * .1; break;
    case 'drone': if (M.wings) { M.wings[0].rotation.z = Math.sin(t * 60) * .5; M.wings[1].rotation.z = -Math.sin(t * 60) * .5; } break;
    case 'whale': M.body.rotation.z = Math.sin(t * .8) * .1; if (M.tail) M.tail.rotation.x = Math.sin(t * 1.5) * .3; if (M.orbs) M.orbs.forEach((o, i) => o.position.y = 2.4 + Math.sin(t * 3 + i) * .3); break;
    case 'core': if (M.rings) M.rings.forEach((g, i) => { g.rotation.x = t * (.3 + i * .2); g.rotation.y = t * (.2 - i * .15); }); if (M.shell) { M.shell.rotation.y = t * .3; M.shell.visible = e.phase === 0 || e.phase === undefined; } if (M.heart) M.heart.scale.setScalar(1 + Math.sin(t * 3) * .08 + (e.phase || 0) * .1); if (M.shards) M.shards.forEach((s, i) => { const a = t * .8 + i / 6 * TAU; s.position.set(Math.cos(a) * 9, Math.sin(t * 2 + i) * 2, Math.sin(a) * 9); s.rotation.y = t * 3; }); break;
  }
  const fl = e.flash > 0 || (e.glow > 0 && Math.floor(e.t * 20) % 2 === 0);
  if (fl !== !!M.flashing) { M.flashing = fl; setFlash(M.root, fl); }
  if (hasBuff(e, 'frozen') && !G.sim && R() < .3) part(e.x + rnd(-e.r, e.r), e.y + rnd(e.h), e.z + rnd(-e.r, e.r), 0, .5, 0, .5, .3, 0xc0f0ff);
}

// ---- 監督(出現) ----
export const DIR = { credit: 0, timer: 3, tpMul: 1, rate: 1 };
export function resetDirector(startCredit = 0) { DIR.credit = startCredit; DIR.timer = 8; }
// ステージ開始時に地図のあちこちへ住人を置く
export function populateMonsters(W, budget) {
  let n = 0;
  while (budget > 8 && n < 30) {
    const k = wpick(SPAWNABLE.filter(c => (ETYPES[c].stage || 0) <= Math.max(G.stage % 5, G.loop ? 9 : 0) && ETYPES[c].cost <= budget), c => ETYPES[c].w);
    if (!k) break;
    const s = W.randSpot(); if (!s) break;
    if (Math.hypot(s.x - W.start.x, s.z - W.start.z) < 60) continue;
    const m = Math.min(4, Math.max(1, Math.floor(budget / ETYPES[k].cost / 4)));
    for (let i = 0; i < m; i++) { const e = spawnEnemy(k, s.x + rnd(-3, 3), s.z + rnd(-3, 3)); e.idle = true; budget -= ETYPES[k].cost; n++; }
  }
}
export function updateDirector(dt, P, W) {
  const tp = G.tp && G.tp.state === 'charging';
  const rate = (3.2 + 1.3 * G.coeff) * (tp ? 1.7 : 1) * DIR.rate;
  DIR.credit += rate * dt;
  DIR.timer -= dt;
  const alive = G.enemies.filter(e => e.alive && !e.isBoss).length;
  const cap = (tp ? 55 : 40) + Math.min(20, G.stage * 3);
  if (DIR.timer > 0 || alive >= cap || !P.alive) return;
  DIR.timer = tp ? rnd(2, 4) : rnd(3, 6);
  const stage = G.stage % 5, loop = G.loop;
  const cards = SPAWNABLE.filter(k => (ETYPES[k].stage || 0) <= Math.max(stage, loop ? 9 : 0));
  // 予算内のカード
  const afford = cards.filter(k => ETYPES[k].cost <= DIR.credit);
  if (!afford.length) return;
  // 強いカードを優先しがちに(予算が大きいほど)
  const k = wpick(afford, c => ETYPES[c].w * (1 + Math.min(3, DIR.credit / (ETYPES[c].cost * 8))));
  const D = ETYPES[k];
  // エリート
  let elite = null;
  const t2 = loop > 0;
  if (DIR.credit >= D.cost * 6 && G.coeff > 1.4 && R() < clamp(.25 + G.coeff * .06, 0, .85)) {
    const pool = ['fire', 'ice', 'bolt'];
    if (t2 && DIR.credit >= D.cost * 36 && R() < .4) elite = pick(['venom', 'void']);
    else elite = pick(pool);
  }
  const cost = D.cost * (elite ? (ELITES[elite].tier === 2 ? 36 : 6) : 1);
  // 出現場所: プレイヤーから 25〜55m、視線の外を好む
  const spot = findSpawn(P, W, D.fly);
  if (!spot) return;
  let n = 0; const maxN = D.pack || 6;
  while (DIR.credit >= cost && n < maxN && alive + n < cap) {
    DIR.credit -= cost;
    spawnEnemy(k, spot.x + rnd(-4, 4), spot.z + rnd(-4, 4), { elite });
    n++;
    if (R() < .2 && !D.pack) break;
  }
}
function findSpawn(P, W, fly) {
  for (let i = 0; i < 30; i++) {
    const a = rnd(TAU), d = rnd(24, 55);
    const x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d;
    if (Math.abs(x) > 158 || Math.abs(z) > 158) continue;
    if (!fly && (isAbyss(W, x, z) || W.h(x, z) < W.waterY - .2 || (W.lava && W.h(x, z) < W.waterY + .3))) continue;
    if (!fly && Math.abs(W.h(x, z) - P.y) > 20) continue;
    return { x, z };
  }
  return null;
}
export function spawnBoss(W, kind, o = {}) {
  const tp = G.tp;
  const D = ETYPES[kind];
  // 予算: 時間で強くなる(多いと2体・エリート)
  const credits = 600 * Math.pow(G.coeff, 1.05) * (o.mul || 1);
  let elite = null, count = 1;
  if (credits > D.cost * 6 && G.coeff > 3) elite = pick(['fire', 'ice', 'bolt']);
  if (credits > D.cost * 2.6 && !elite) count = 2;
  if (o.single) { count = 1; elite = null; }
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = rnd(TAU), d = o.dist ?? rnd(26, 36);
    const x = (o.x ?? tp.x) + Math.cos(a) * d, z = (o.z ?? tp.z) + Math.sin(a) * d;
    const e = spawnEnemy(kind, x, z, { elite });
    e.target = G.P;
    out.push(e);
  }
  sfx('boss');
  return out;
}
