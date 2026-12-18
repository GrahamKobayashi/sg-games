// 戦闘: ダメージ計算・発動・弾・爆発・状態異常
import * as THREE from 'three';
import { G } from './state.js';
import { R, rnd, clamp, TAU, hyper } from './util.js';
import { ITEMS, PROC_ITEMS } from './items.js';
import { sfx } from './audio.js';
import { burst, explosion, tracer, dmgNum, part, ring, flashBall, smoke } from './fx.js';
import { rayWorld } from './terrain.js';

export const ELITES = {
  fire: { name: '灼', col: 0xff6a20, hp: 4, dmg: 2, tier: 1 },
  ice: { name: '凍', col: 0x80e0ff, hp: 4, dmg: 2, tier: 1 },
  bolt: { name: '雷', col: 0x60a0ff, hp: 4, dmg: 2, tier: 1 },
  venom: { name: '蝕', col: 0x70ff60, hp: 12, dmg: 5, tier: 2 },
  void: { name: '虚', col: 0xc060ff, hp: 12, dmg: 5, tier: 2 },
};
export function cnt(u, id) { return (u.items && u.items[id]) || 0; }
export function luck(u) { return u ? (u.luck || 0) : 0; }
// 運を考慮した確率判定(%で渡す)
export function roll(pct, u) {
  const L = luck(u); let r = R() * 100 < pct;
  if (L > 0) for (let i = 0; i < L && !r; i++) r = R() * 100 < pct;
  if (L < 0) for (let i = 0; i < -L && r; i++) r = R() * 100 < pct;
  return r;
}
export function units(team) { // 指定チームの戦える相手
  if (team === 'e') return G.enemies;
  const l = G.allies.filter(a => a.alive && a.targetable !== false); if (G.P && G.P.alive) l.push(G.P); return l;
}
export function foes(u) { return u.team === 'p' ? G.enemies : units('p'); }
export function nearest(x, y, z, team, maxR, exclude) {
  let best = null, bd = maxR * maxR;
  for (const e of (team === 'e' ? G.enemies : units('p'))) {
    if (!e.alive || (exclude && exclude.has(e)) || e.invis) continue;
    const dx = e.x - x, dy = (e.y + e.h * .5) - y, dz = e.z - z, d = dx * dx + dy * dy + dz * dz;
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
export function inRadius(x, y, z, r, team) {
  const out = [];
  for (const e of (team === 'e' ? G.enemies : units('p'))) {
    if (!e.alive) continue;
    const dx = e.x - x, dy = clamp(y, e.y, e.y + e.h) - y, dz = e.z - z, rr = r + e.r;
    if (dx * dx + dy * dy + dz * dz < rr * rr) out.push(e);
  }
  return out;
}
// ---- バフ ----
export function buff(u, id, t, stacks = 1, max = 99) {
  const b = u.buffs[id];
  if (b) { b.t = Math.max(b.t, t); b.n = Math.min(max, b.n + stacks); } else u.buffs[id] = { t, n: Math.min(max, stacks) };
  u.dirty = true;
}
export const hasBuff = (u, id) => u.buffs[id] ? u.buffs[id].n : 0;
export function dot(target, kind, dps, t, src) {
  if (!target.alive) return;
  // 炎は重ねず更新、出血・毒は重なる
  if (kind === 'fire') { const d = target.dots.find(d => d.kind === 'fire' && d.src === src); if (d) { d.dps = Math.max(d.dps, dps); d.t = Math.max(d.t, t); return; } }
  // 自分側にかかる継続ダメージは種類ごとに最大5本まで(古い物から消す)
  if (target.team === 'p') { const same = target.dots.filter(d => d.kind === kind); if (same.length >= 5) target.dots.splice(target.dots.indexOf(same[0]), 1); }
  target.dots.push({ kind, dps, t, src, acc: 0 });
}
// ---- ダメージ ----
const tmpV = new THREE.Vector3();
// info: {dmg, crit?, proc, mask, x,y,z, kind, src, noProc, force}
export function hurt(target, info) {
  if (!target.alive) return 0;
  const src = info.src;
  let d = info.dmg;
  if (target.team === 'p') return hurtPlayerSide(target, info);
  // 会心
  let crit = info.crit;
  if (crit === undefined && src) crit = roll(src.crit || 0, src);
  if (crit) d *= src && src.critMul ? src.critMul : 2;
  // 品目による倍率
  if (src && src.items && !info.flat) {
    const it = src.items;
    if (it.pry && target.hp >= target.maxHp * .9) d *= 1 + .75 * it.pry;
    if (it.focus && src.x !== undefined && Math.hypot(target.x - src.x, target.z - src.z) < 13) d *= 1 + .2 * it.focus;
    if (it.drill && target.isBoss) d *= 1 + .2 * it.drill;
    if (hasBuff(target, 'mark')) d *= 1.5;
  }
  if (target.weakHit && info.head) { d *= 1.5; crit = true; }
  // 装甲
  let ar = target.armor || 0; if (hasBuff(target, 'shred')) ar -= 60;
  d *= ar >= 0 ? 100 / (100 + ar) : 2 - 100 / (100 - ar);
  if (target.dmgMul) d *= target.dmgMul;
  d = Math.max(1, d);
  // 断頭
  target.hp -= d;
  target.lastHit = G.t; target.flash = .08;
  target.aggro = src || target.aggro;
  G.stats.dmg += d; if (d > G.stats.maxHit) G.stats.maxHit = d;
  if (src && src.items && src.items.guill && target.elite && target.hp < target.maxHp * hyper(.13, src.items.guill) && target.hp > 0) { target.hp = 0; dmgNum(target.x, target.y + target.h + .5, target.z, 0, 4); }
  if (!info.noNum) dmgNum(info.x ?? target.x, (info.y ?? target.y + target.h) + .3, info.z ?? target.z, d, crit ? 1 : info.kind === 'proc' ? 4 : 0);
  if (!info.silent) { if (crit) sfx('crit', .7); else sfx('hit', .5, 1 + rnd(-.1, .1)); }
  if (G.onHitMark && src === G.P) G.onHitMark(crit, info.head);
  // 衝撃
  if (info.force && !target.isBoss && target.mass !== 0) { const f = info.force / (target.mass || 1); target.vx += f * (info.fx || 0); target.vy += f * (info.fy || 0); target.vz += f * (info.fz || 0); }
  // 発動
  if (src && !info.noProc && info.proc > 0) onHit(src, target, info, d, crit);
  if (target.hp <= 0) kill(target, src, info);
  return d;
}
function hurtPlayerSide(t, info) {
  if (t.invuln > 0 || G.state !== 'play') return 0;
  let d = info.dmg;
  if (t.isPlayer) {
    if (t.items.charm && roll(hyper(.15, t.items.charm) * 100, null)) { dmgNum(t.x, t.y + 2, t.z, 0, 4); sfx('shield'); return 0; }
    d *= G.dmgTakenMul;
  }
  let ar = t.armor || 0; if (t.sprinting && t.items && t.items.rose) ar += 30 * t.items.rose;
  if (hasBuff(t, 'armorUp')) ar += 100;
  d *= ar >= 0 ? 100 / (100 + ar) : 2 - 100 / (100 - ar);
  if (t.items && t.items.plate) d = Math.max(1, d - 5 * t.items.plate);
  t.lastHurt = G.t;
  // 障壁 → 盾 → 体力
  let rem = d;
  if (t.barrier > 0) { const a = Math.min(t.barrier, rem); t.barrier -= a; rem -= a; }
  if (t.shield > 0 && rem > 0) { const a = Math.min(t.shield, rem); t.shield -= a; rem -= a; if (t.shield <= 0) sfx('shield'); }
  t.hp -= rem;
  const isDot = info.kind === 'dot';
  if (!isDot) t.flash = .1;
  if (t.isPlayer) {
    G.stats.taken += d;
    if (isDot) {
      // 継続ダメージ: 数字はまとめて0.5秒ごと、音と画面効果は控えめに(打撃扱いの連鎖はしない)
      t.dotAcc = (t.dotAcc || 0) + d;
      if (!t.dotNumT || G.t - t.dotNumT > .5) { t.dotNumT = G.t; dmgNum(t.x, t.y + 2.2, t.z, t.dotAcc, 2); t.dotAcc = 0; }
      if (d > t.maxHp * .04 && G.onHurt) G.onHurt(d * .5, info);
    } else {
      dmgNum(t.x, t.y + 2.2, t.z, d, 2);
      if (!t.hurtSfxT || G.t - t.hurtSfxT > .12) { t.hurtSfxT = G.t; sfx('hurt', .8); }
      if (G.onHurt) G.onHurt(d, info);
      if (info.src && info.src.items === undefined && info.src.elite) eliteOnHit(info.src, t);
      onHurtItems(t, info, d);
    }
  }
  if (t.hp <= 0) {
    if (t.isPlayer) { if (G.onPlayerDeath) G.onPlayerDeath(info); }
    else kill(t, info.src, info);
  }
  return d;
}
function eliteOnHit(e, t) {
  if (e.elite === 'fire') dot(t, 'fire', e.dmg * .2, 3, e);
  if (e.elite === 'ice') buff(t, 'slow', 1.5);
  if (e.elite === 'venom') buff(t, 'noheal', 8);
}
// ---- 撃破 ----
export function kill(u, src, info) {
  if (!u.alive) return;
  u.alive = false; u.hp = 0;
  if (u.team === 'e') {
    G.kills++; G.stats.kills++;
    if (u.elite) G.stats.elites++;
    if (u.isBoss) G.stats.bosses++;
    if (G.onEnemyKilled) G.onEnemyKilled(u, src, info);
    const P = G.P;
    if (P && P.alive) onKill(P, u, info || {});
    // 死に際のエリート効果
    if (u.elite === 'ice') { const x = u.x, y = u.y + 1, z = u.z; G.later(1.3, () => { explosion(x, y, z, 6, 0x9ae8ff); sfx('ice'); for (const p of inRadius(x, y, z, 6, 'p')) { hurt(p, { dmg: u.dmg * 1.5, src: u }); buff(p, 'frozen', 1.2); } }); ring(x, y, z, 6, 0x9ae8ff, 1.3); }
    if (u.elite === 'void') { const x = u.x, y = u.y + 1, z = u.z; G.later(1.0, () => { explosion(x, y, z, 7, 0xc060ff); for (const p of inRadius(x, y, z, 7, 'p')) hurt(p, { dmg: u.dmg * 2.5, src: u }); }); ring(x, y, z, 7, 0xc060ff, 1); }
  }
}
// ---- 当たったとき(攻撃側の品目) ----
const MASK = {};
PROC_ITEMS.forEach((id, i) => MASK[id] = 1 << i);
export function onHit(src, target, info, d, crit) {
  const it = src.items; if (!it) return;
  const pc = info.proc, mask = info.mask || 0, base = src.dmg;
  const x = info.x ?? target.x, y = info.y ?? target.y + target.h * .5, z = info.z ?? target.z;
  if (it.leech) heal(src, it.leech * pc, true);
  if (it.scythe && crit) heal(src, (4 + 4 * it.scythe) * pc, true);
  if (it.predator && crit) buff(src, 'predator', 1, 1, 1 + 2 * it.predator);
  if (it.chrono) buff(target, 'slow', 2 * it.chrono);
  if (it.shatter) buff(target, 'shred', 8);
  if (it.bleed && roll(10 * it.bleed * pc, src)) dot(target, 'bleed', base * .8, 3, src);
  if (it.stun && roll(hyper(.05, it.stun) * 100 * pc, src)) buff(target, 'stun', 2);
  if (src.elite === 'fire' || hasBuff(src, 'aspfire')) dot(target, 'fire', base * .5, 3, src);
  if (hasBuff(src, 'aspice') && roll(10 * pc, src)) buff(target, 'frozen', 1.5);
  if (hasBuff(src, 'aspbolt') && roll(30 * pc, src)) G.later(.4, () => { if (target.alive) blast(target.x, target.y + 1, target.z, 3, base * 1.5, src, { col: 0x60a0ff, proc: 0, kind: 'proc' }); });
  // 発動する品目(連鎖は mask で止める)
  if (it.sticky && !(mask & MASK.sticky) && roll(5 * it.sticky * pc, src)) {
    const tg = target, m = mask | MASK.sticky; const dd = d * 1.8;
    if (!G.sim) part(x, y, z, 0, 0, 0, 1.5, .5, 0xff4040);
    G.later(1.5, () => { if (!tg.alive) return; blast(tg.x, tg.y + tg.h * .5, tg.z, 3.5, dd, src, { mask: m, proc: 0, flat: 1, col: 0xff6040 }); });
  }
  if (it.atg && !(mask & MASK.atg) && roll(10 * pc, src)) { missile(src, x, y + .5, z, target, d * 3 * it.atg / (crit ? 2 : 1), mask | MASK.atg); }
  if (it.uke && !(mask & MASK.uke) && roll(25 * pc, src)) chain(src, target, 3 + 2 * (it.uke - 1), 20 + 2 * (it.uke - 1), d * .8, mask | MASK.uke);
  if (it.whisk && !(mask & MASK.whisk) && roll(10 * pc, src)) { const tg = target; G.later(.25, () => { if (tg.alive || true) { strike(tg.x, tg.y, tg.z, d * 5 * it.whisk, src, mask | MASK.whisk); } }); }
  if (it.magma && !(mask & MASK.magma) && roll(10 * pc, src)) for (let i = 0; i < 3; i++) magmaBall(src, target, d * 3 * it.magma, mask | MASK.magma, i);
  if (it.hook && !(mask & MASK.hook) && roll(hyper(.2, it.hook) * 100 * pc, src)) hooks(src, x, y, z, 5 * it.hook, d, mask | MASK.hook);
  if (it.behemoth && !(mask & MASK.behemoth) && info.kind !== 'dot') blast(x, y, z, 1.5 + 2.5 * it.behemoth, d * .6, src, { mask: mask | MASK.behemoth, proc: 0, flat: 1, col: 0xffa040, small: 1 });
  if (it.bandF && !(mask & MASK.bandF) && d >= base * 4 && !hasBuff(src, 'bandFcd')) { buff(src, 'bandFcd', 10); flameTornado(src, target, base * 3 * it.bandF, mask | MASK.bandF); }
  if (it.bandI && !(mask & MASK.bandI) && d >= base * 4 && !hasBuff(src, 'bandIcd')) { buff(src, 'bandIcd', 10); blast(target.x, target.y + 1, target.z, 5, base * 2.5 * it.bandI, src, { mask: mask | MASK.bandI, proc: 1, col: 0x9ae8ff }); for (const e of inRadius(target.x, target.y, target.z, 5, 'e')) buff(e, 'slow', 3); sfx('ice'); }
  if (it.crown && roll(30 * pc, src)) { G.addGold(Math.ceil(G.coeff * it.crown), true); }
}
// ---- 倒したとき ----
export function onKill(P, v, info) {
  const it = P.items, base = P.dmg;
  const x = v.x, y = v.y + v.h * .5, z = v.z;
  if (it.fuel) { const r = 8 + 4 * it.fuel; blast(x, y, z, r, base * 1.5, P, { proc: 0, col: 0xff7a20, kind: 'proc' }); for (const e of inRadius(x, y, z, r, 'e')) dot(e, 'fire', base * (.5 + .25 * it.fuel), 3, P); sfx('fire'); }
  if (it.wisp) { G.later(.15, () => { blast(x, y, z, 12 + 2.4 * (it.wisp - 1), base * (3.5 + 2.8 * (it.wisp - 1)), P, { proc: 1, col: 0xff9040, mask: MASK.wisp }); sfx('boom', .7); }); }
  if (it.tooth) G.spawnOrb(x, v.y + .5, z, 8 + P.maxHp * .02 * it.tooth);
  if (it.infuse) { const cap = 100 * it.infuse; if ((P.infused || 0) < cap) { P.infused = (P.infused || 0) + (v.isBoss ? 10 : v.elite ? 3 : 1); P.dirty = true; } }
  if (it.harpoon) buff(P, 'harpoon', 1 + .5 * it.harpoon, 5, 5);
  if (it.pauldron) { P.killTimes = (P.killTimes || []).filter(t => G.t - t < 1); P.killTimes.push(G.t); if (P.killTimes.length >= 4) buff(P, 'frenzy', 2 + 4 * it.pauldron); }
  if (it.dagger) for (let i = 0; i < 3; i++) dagger(P, x, y + 1, z, base * 1.5 * it.dagger, i);
  if (it.bandolier && roll(100 * (1 - 1 / Math.pow(1 + it.bandolier, .33)), P)) G.spawnAmmo(x, v.y + .5, z);
  if (it.ghor && roll(4 * it.ghor, P)) { G.spawnGoldBag(x, v.y + .5, z, Math.ceil(25 * G.coeff)); }
  if (v.elite && it.bell) buff(P, 'nocd', 4 * it.bell);
  if (v.elite && it.vultures) buff(P, 'asp' + v.elite, 3 + 5 * it.vultures);
  // 月貨
  if (roll(v.isBoss ? 30 : v.elite ? 2 : .5, null)) G.spawnLunar(x, v.y + .5, z);
}
function onHurtItems(P, info, d) {
  const it = P.items;
  if (it.medkit) { const amt = 20 * it.medkit + P.maxHp * .05; G.later(1.1, () => { if (P.alive) heal(P, amt); }); }
  if (it.razor) { const ts = inRadius(P.x, P.y, P.z, 25, 'e').slice(0, 3 + 2 * it.razor); for (const e of ts) { tracer(P.x, P.y + 1, P.z, e.x, e.y + e.h * .5, e.z, 0xd0d0d0, .15); hurt(e, { dmg: P.dmg * 1.6, src: P, proc: .5, kind: 'proc' }); } }
  if (it.stealth && P.hp < P.maxHp * .25 && !hasBuff(P, 'stealthcd')) { buff(P, 'cloak', 5); buff(P, 'stealthcd', 30 / (1 + it.stealth * .3)); sfx('dash'); }
  if (it.crown) G.addGold(-Math.min(G.gold, Math.ceil(G.gold * .02 * it.crown * d / P.maxHp * 10)), true);
}
export function heal(u, amt, silent) {
  if (!u.alive || amt <= 0) return;
  if (hasBuff(u, 'noheal')) return;
  if (u.items && u.items.rack) amt *= 1 + u.items.rack;
  const before = u.hp; u.hp = Math.min(u.maxHp, u.hp + amt);
  const over = amt - (u.hp - before);
  if (over > 0 && u.items && u.items.aegis) u.barrier = Math.min(u.maxHp + u.maxShield, (u.barrier || 0) + over * .5 * u.items.aegis);
  if (!silent && u.isPlayer && amt > 3) { dmgNum(u.x, u.y + 2, u.z, amt, 3); sfx('heal'); }
}
// ---- 攻撃の部品 ----
// 範囲爆発: dmg は絶対値
export function blast(x, y, z, r, dmg, src, o = {}) {
  if (!o.noFx) { if (o.small) { flashBall(x, y, z, r * .6, o.col || 0xffa040, .15); } else { explosion(x, y, z, r, o.col || 0xff8a30); if (!o.silent) sfx(r > 6 ? 'boom' : 'smallboom', Math.min(1, .5 + r * .05)); } }
  const team = src ? (src.team === 'p' ? 'e' : 'p') : 'e';
  const hits = inRadius(x, y, z, r, team);
  for (const e of hits) {
    const dx = e.x - x, dz = e.z - z, dl = Math.hypot(dx, dz) || 1;
    hurt(e, { dmg, src, proc: o.proc ?? 1, mask: o.mask, x: e.x, y: e.y + e.h, z: e.z, kind: o.kind || 'blast', flat: o.flat, crit: o.crit, force: o.force, fx: dx / dl, fy: .5, fz: dz / dl, noNum: o.noNum, silent: true });
  }
  if (G.onBlast) G.onBlast(x, y, z, r);
  return hits.length;
}
export function chain(src, first, n, range, dmg, mask) {
  const hit = new Set([first]); let cur = first;
  sfx('zap');
  for (let i = 0; i < n; i++) {
    const nx = nearest(cur.x, cur.y + cur.h * .5, cur.z, 'e', range, hit);
    if (!nx) break; hit.add(nx);
    bolt(cur.x, cur.y + cur.h * .5, cur.z, nx.x, nx.y + nx.h * .5, nx.z, 0x9ad0ff);
    hurt(nx, { dmg, src, proc: .2, mask, kind: 'proc', flat: 1 });
    cur = nx;
  }
}
export function bolt(x0, y0, z0, x1, y1, z1, col = 0x9ad0ff) {
  if (G.sim) return;
  const n = 6; let px = x0, py = y0, pz = z0;
  for (let i = 1; i <= n; i++) {
    const f = i / n, j = i === n ? 0 : 1;
    const qx = x0 + (x1 - x0) * f + rnd(-.6, .6) * j, qy = y0 + (y1 - y0) * f + rnd(-.6, .6) * j, qz = z0 + (z1 - z0) * f + rnd(-.6, .6) * j;
    tracer(px, py, pz, qx, qy, qz, col, .18, 1.6); px = qx; py = qy; pz = qz;
  }
  burst(x1, y1, z1, 5, 5, col, .25, .2);
}
export function strike(x, y, z, dmg, src, mask) { // 落雷
  bolt(x + rnd(-2, 2), y + 30, z + rnd(-2, 2), x, y, z, 0xc0e0ff);
  blast(x, y + 1, z, 4, dmg, src, { mask, proc: .5, flat: 1, col: 0x80b0ff, kind: 'proc' }); sfx('zap', 1);
}
function hooks(src, x, y, z, n, d, mask) {
  const ts = inRadius(x, y, z, 30, 'e').slice(0, n);
  for (const e of ts) { tracer(x, y, z, e.x, e.y + 1, e.z, 0xd0c0a0, .3); hurt(e, { dmg: d, src, proc: .33, mask, kind: 'proc', flat: 1 }); if (!e.isBoss) { const dx = x - e.x, dz = z - e.z, l = Math.hypot(dx, dz) || 1; e.vx += dx / l * 14; e.vz += dz / l * 14; e.vy += 4; } }
}
// ---- 弾 ----
export function spawnProj(o) {
  const p = Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grav: 0, r: .3, life: 5, team: 'p', pierce: 0, hitList: null, homing: 0, target: null, speed: 0, col: 0xffaa40, size: .3, trail: 0 }, o);
  p.alive = true;
  if (!G.sim && G.makeProjMesh) G.makeProjMesh(p);
  G.projs.push(p);
  return p;
}
export function missile(src, x, y, z, target, dmg, mask) {
  sfx('missile', .6);
  spawnProj({ x, y, z, vx: rnd(-6, 6), vy: 14, vz: rnd(-6, 6), speed: 32, homing: 5, target, team: src.team, src, dmg, mask, life: 4, kind: 'missile', col: 0xffd060, size: .25, trail: 0xffa040, explode: 3, proc: 1 });
}
function dagger(src, x, y, z, dmg, i) {
  const a = i / 3 * TAU;
  spawnProj({ x, y, z, vx: Math.cos(a) * 8, vy: 10, vz: Math.sin(a) * 8, speed: 28, homing: 6, target: null, seek: 1, team: 'p', src, dmg, mask: MASK.dagger, life: 3, kind: 'dagger', col: 0xffe0f0, size: .22, trail: 0xff80c0, proc: 1 });
}
function magmaBall(src, target, dmg, mask, i) {
  spawnProj({ x: src.x, y: src.y + 2.5, z: src.z, vx: (target.x - src.x) * .5 + rnd(-4, 4), vy: 14 + i * 2, vz: (target.z - src.z) * .5 + rnd(-4, 4), grav: 30, team: 'p', src, dmg, mask, life: 4, kind: 'magma', col: 0xff6020, size: .45, trail: 0xff8030, explode: 4, proc: .7 });
}
function flameTornado(src, target, dmg, mask) {
  const x = target.x, z = target.z;
  G.zones.push({ x, z, y: target.y, r: 4, t: 3, tick: 0, dps: dmg / 3, src, team: 'p', kind: 'fire', col: 0xff6a20, mask });
  sfx('fire', 1);
}
export function updateProjs(dt, W) {
  const L = G.projs;
  for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i];
    if (!p.alive) { L.splice(i, 1); if (p.mesh) G.freeProjMesh(p); continue; }
    p.life -= dt;
    if (p.homing) {
      if (p.seek && (!p.target || !p.target.alive)) p.target = nearest(p.x, p.y, p.z, p.team === 'p' ? 'e' : 'p', 60);
      if (p.target && p.target.alive) {
        const tx = p.target.x - p.x, ty = p.target.y + p.target.h * .5 - p.y, tz = p.target.z - p.z, l = Math.hypot(tx, ty, tz) || 1;
        const k = Math.min(1, p.homing * dt);
        p.vx += (tx / l * p.speed - p.vx) * k; p.vy += (ty / l * p.speed - p.vy) * k; p.vz += (tz / l * p.speed - p.vz) * k;
      }
    }
    if (p.onTick) { p.tickT = (p.tickT || 0) - dt; if (p.tickT <= 0) { p.tickT = p.tick; p.onTick(p); } }
    if (p.boomer && p.life < 1.2 && !p.back) { p.back = true; p.hitList = null; }
    if (p.back && p.src) { const tx = p.src.x - p.x, ty = p.src.y + 1.4 - p.y, tz = p.src.z - p.z, l = Math.hypot(tx, ty, tz) || 1; p.vx = tx / l * 34; p.vy = ty / l * 34; p.vz = tz / l * 34; if (l < 1.5) p.life = 0; }
    p.vy -= p.grav * dt;
    const ox = p.x, oy = p.y, oz = p.z;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.trail && !G.sim && R() < .7) part(p.x, p.y, p.z, rnd(-.5, .5), rnd(-.5, .5), rnd(-.5, .5), .35, p.size * 1.4, p.trail);
    // 当たり: 敵
    let done = false;
    const team = p.team === 'p' ? 'e' : 'p';
    if (p.kind !== 'mine') for (const e of (team === 'e' ? G.enemies : units('p'))) {
      if (!e.alive || (p.hitList && p.hitList.has(e))) continue;
      const cy = clamp(p.y, e.y, e.y + e.h), dx = e.x - p.x, dy = cy - p.y, dz = e.z - p.z, rr = e.r + p.r;
      if (dx * dx + dy * dy + dz * dz < rr * rr) {
        if (p.explode) { detonate(p); done = true; break; }
        hurt(e, { dmg: p.dmg, src: p.src, proc: p.proc ?? 1, mask: p.mask, x: p.x, y: p.y, z: p.z, kind: p.kind, flat: p.flat });
        if (p.onHit) p.onHit(p, e);
        if (p.pierce > 0) { p.pierce--; (p.hitList ||= new Set()).add(e); } else { done = true; break; }
      }
    }
    if (p.kind === 'mine') {
      const gh = W.h(p.x, p.z);
      if (!p.stuck && p.y <= gh + .2) { p.stuck = true; p.y = gh + .2; p.vx = p.vy = p.vz = 0; p.grav = 0; p.armT = G.t + .4; }
      if (p.stuck) { p.vx = p.vy = p.vz = 0; p.x = ox; p.y = oy; p.z = oz; }
      if (p.stuck && G.t > p.armT) {
        if (inRadius(p.x, p.y, p.z, 3, 'e').length) { blast(p.x, p.y + .5, p.z, 8, p.dmgMine, p.src, { col: p.col, force: 8 }); done = true; }
        else if (!G.sim && Math.floor(G.t * 3) % 2 && p.mesh) p.mesh.scale.setScalar(1.3); else if (p.mesh) p.mesh.scale.setScalar(1);
      }
      if (p.life <= 0) done = true;
      if (done) { p.alive = false; }
      else if (p.mesh) p.mesh.position.set(p.x, p.y, p.z);
      continue;
    }
    if (!done) {
      const gh = W.h(p.x, p.z);
      if (p.boomer || p.kind === 'preon') { if (p.life <= 0) { if (p.explode) detonate(p); done = true; } }
      else if (p.y < gh || p.life <= 0) { if (p.explode) detonate(p); else if (p.y < gh && !G.sim) burst(p.x, gh + .1, p.z, 4, 3, p.col, .3, .2); done = true; }
      else if (!p.boomer && p.kind !== 'preon') {
        // 速い弾が薄い壁や尾根をすり抜けないよう、移動した線分で調べる
        const dx = p.x - ox, dy = p.y - oy, dz = p.z - oz, l = Math.hypot(dx, dy, dz);
        let hitT = -1;
        if (l > 0 && (W.grid.get(Math.floor(p.x / 8) * 1000 + Math.floor(p.z / 8)) || W.grid.get(Math.floor(ox / 8) * 1000 + Math.floor(oz / 8)) || l > 1.2)) {
          const t = rayWorld(W, ox, oy, oz, dx / l, dy / l, dz / l, l); if (t < l) hitT = t;
        }
        if (hitT >= 0) { const k = Math.max(0, hitT - .15) / l; p.x = ox + dx * k; p.y = oy + dy * k; p.z = oz + dz * k; if (p.explode) detonate(p); else if (!G.sim) burst(p.x, p.y, p.z, 4, 3, p.col, .3, .2); done = true; }
      }
    }
    if (done) { p.alive = false; if (p.onEnd) p.onEnd(p); }
    else if (p.mesh) { p.mesh.position.set(p.x, p.y, p.z); if (p.kind === 'missile' || p.kind === 'dagger' || p.kind === 'arrow') p.mesh.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz); }
  }
}
function detonate(p) {
  blast(p.x, p.y, p.z, p.explode, p.dmg, p.src, { mask: p.mask, proc: p.proc ?? 1, col: p.col, flat: p.flat, force: p.force });
  if (p.onBoom) p.onBoom(p);
}
// ---- 毎フレームの状態異常 ----
export function tickStatus(u, dt) {
  for (const k in u.buffs) { const b = u.buffs[k]; b.t -= dt; if (b.t <= 0) { delete u.buffs[k]; u.dirty = true; } }
  if (u.dots.length) {
    for (let i = u.dots.length - 1; i >= 0; i--) {
      const d = u.dots[i]; d.t -= dt; d.acc += dt;
      if (d.acc >= .25) {
        d.acc -= .25;
        const col = d.kind === 'fire' ? 0xff7020 : d.kind === 'bleed' ? 0xc01818 : 0x60ff40;
        if (!G.sim && (u.team === 'e' || (u.dotFxN = (u.dotFxN || 0) + 1) % 2)) burst(u.x, u.y + u.h * .6, u.z, u.team === 'e' ? 2 : 1, 2, col, .4, .25, { up: 2 });
        hurt(u, { dmg: d.dps * .25, src: d.src, proc: 0, kind: 'dot', flat: 1, crit: false, silent: true, noNum: u.team === 'e' ? false : false });
        if (!u.alive) return;
      }
      if (d.t <= 0) u.dots.splice(i, 1);
    }
  }
}
export function updateZones(dt) {
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; z.t -= dt; z.tick -= dt;
    if (!G.sim && R() < .8) part(z.x + rnd(-z.r, z.r) * .7, z.y + rnd(0, 3), z.z + rnd(-z.r, z.r) * .7, 0, rnd(2, 5), 0, .6, .6, z.col);
    if (z.kind === 'well') {
      for (const e of inRadius(z.x, z.y, z.z, z.r, 'e')) { if (e.isBoss) continue; const dx = z.x - e.x, dy = z.y - e.y, dz = z.z - e.z, l = Math.hypot(dx, dy, dz) || 1; const f = Math.min(30, 120 / l) * dt; e.vx += dx / l * f; e.vy += dy / l * f + 30 * dt; e.vz += dz / l * f; }
      if (!G.sim) for (let k = 0; k < 4; k++) { const a = rnd(TAU), r = rnd(2, z.r); part(z.x + Math.cos(a) * r, z.y + rnd(-2, 2), z.z + Math.sin(a) * r, -Math.cos(a) * r * 1.5, 0, -Math.sin(a) * r * 1.5, .6, .4, 0x9060ff); }
    }
    if (z.kind === 'dome') {
      for (const p of G.projs) if (p.team === 'e' && p.alive && Math.hypot(p.x - z.x, p.y - z.y, p.z - z.z) < z.r) { p.alive = false; burst(p.x, p.y, p.z, 4, 3, 0x60ffa0, .3, .2); }
      for (const u of units('p')) if (Math.hypot(u.x - z.x, u.z - z.z) < z.r) buff(u, 'armorUp', .3);
    }
    if (z.tick <= 0) {
      z.tick = .25;
      if (z.kind === 'well' || z.kind === 'dome') { if (z.t <= 0) G.zones.splice(i, 1); continue; }
      for (const e of inRadius(z.x, z.y + 1, z.z, z.r, z.team === 'p' ? 'e' : 'p')) {
        if (z.kind === 'heal') { heal(e, z.dps * .25, true); continue; }
        hurt(e, { dmg: z.dps * .25, src: z.src, proc: .1, mask: z.mask, kind: 'dot', flat: 1, crit: false, silent: true });
      }
    }
    if (z.t <= 0) G.zones.splice(i, 1);
  }
}
// ヒットスキャン: 光線で最初に当たる敵(team 側)を探す
const _seen = new Set();
export function hitscan(W, ox, oy, oz, dx, dy, dz, maxD, team, pierce = false, rad = 0) {
  const wall = rayWorld(W, ox, oy, oz, dx, dy, dz, maxD);
  const hits = [];
  for (const e of (team === 'e' ? G.enemies : units('p'))) {
    if (!e.alive) continue;
    // 縦の円柱として判定 + 頭(弱点)
    const t = rayCyl(ox, oy, oz, dx, dy, dz, e, rad);
    if (t >= 0 && t < wall) {
      let head = false;
      if (e.headY) { const hy = e.y + e.headY, hx = e.x + Math.sin(e.yaw) * (e.headZ || 0), hz = e.z + Math.cos(e.yaw) * (e.headZ || 0); const ht = raySph(ox, oy, oz, dx, dy, dz, hx, hy, hz, e.headR + rad * .3); if (ht >= 0) head = true; }
      hits.push({ e, t, head });
    }
  }
  hits.sort((a, b) => a.t - b.t);
  if (!pierce && hits.length > 1) hits.length = 1;
  return { wall, hits };
}
function raySph(ox, oy, oz, dx, dy, dz, cx, cy, cz, r) {
  const fx = ox - cx, fy = oy - cy, fz = oz - cz, b = fx * dx + fy * dy + fz * dz, c = fx * fx + fy * fy + fz * fz - r * r, h = b * b - c;
  if (h < 0) return -1; const t = -b - Math.sqrt(h); return t >= 0 ? t : (c < 0 ? 0 : -1);
}
function rayCyl(ox, oy, oz, dx, dy, dz, e, pad) {
  const r = e.r + pad, fx = ox - e.x, fz = oz - e.z;
  const a = dx * dx + dz * dz, b = fx * dx + fz * dz, c = fx * fx + fz * fz - r * r;
  if (c < 0) { if (oy >= e.y && oy <= e.y + e.h) return 0; }
  if (a < 1e-9) return -1;
  const h = b * b - a * c; if (h < 0) return -1;
  const t0 = (-b - Math.sqrt(h)) / a, t1 = (-b + Math.sqrt(h)) / a;
  if (t1 < 0) return -1;
  const ts = Math.max(0, t0);
  const y0 = oy + dy * ts, y1 = oy + dy * t1;
  if ((y0 < e.y && y1 < e.y) || (y0 > e.y + e.h && y1 > e.y + e.h)) return -1;
  if (y0 >= e.y && y0 <= e.y + e.h) return ts;
  // 上下面から入る
  const ty = dy > 0 ? (e.y - oy) / dy : (e.y + e.h - oy) / dy;
  return ty >= ts && ty <= t1 ? ty : -1;
}
