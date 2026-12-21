// 手に持った物の使い方・ブロックの損傷・作業・爆発・飛び物
import { B, BL, IT, TOOLMUL, isWeapon } from './defs.js';
import { G, P, perk } from './state.js';
import { WD, W, H, get, set, meta, setMeta, idx, solidAt, inside, blockHp } from './world.js';
import { checkCollapse } from './struct.js';
import { Z, rayZ, hurtZ, noise } from './zombies.js';
import { held, add, take, count, rollLoot, mk } from './inv.js';
import { lookDir, eye, bodyHits, PR } from './player.js';
import { IN, press, down } from './input.js';
import { part, burst, blood, tracer, flash } from './fx.js';
import { rnd, clamp, chance, irnd } from './util.js';
// ---- 光線 (DDA) ----
// mode: 'any' 空気と水以外 / 'shot' 弾が止まる物 (固い物と硝子)
export function ray(ox, oy, oz, dx, dy, dz, maxD, mode = 'any') {
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
  const tdx = Math.abs(1 / dx), tdy = Math.abs(1 / dy), tdz = Math.abs(1 / dz);
  let tx = dx ? ((sx > 0 ? x + 1 - ox : ox - x) * tdx) : 1e9, ty = dy ? ((sy > 0 ? y + 1 - oy : oy - y) * tdy) : 1e9, tz = dz ? ((sz > 0 ? z + 1 - oz : oz - z) * tdz) : 1e9;
  let t = 0, nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < 400; i++) {
    const id = get(x, y, z);
    if (id && (id !== B.water || mode === 'water')) { const b = BL[id]; let hit = false; if (mode === 'any' || mode === 'water') hit = true; else if (mode === 'shot') hit = solidAt(x, y, z) || id === B.glass; else if (mode === 'solid') hit = solidAt(x, y, z); if (hit) return { x, y, z, id, nx, ny, nz, d: t }; }
    if (tx < ty && tx < tz) { t = tx; x += sx; tx += tdx; nx = -sx; ny = 0; nz = 0; } else if (ty < tz) { t = ty; y += sy; ty += tdy; nx = 0; ny = -sy; nz = 0; } else { t = tz; z += sz; tz += tdz; nx = 0; ny = 0; nz = -sz; }
    if (t > maxD) return null;
  }
  return null;
}
// ---- ブロックの損傷 ----
export function blockColor(id) { const m = { earth: 0x6a4a30, stone: 0x8a8a86, wood: 0x8a6a44, metal: 0x707880, soft: 0xa0a0a0, plant: 0x4a7a30 }; return m[BL[id].mat] || 0x888888; }
export function dmgBlock(x, y, z, d, src) {
  const id = get(x, y, z); if (!id || id === B.water || id === B.bedrock) return false;
  const b = BL[id]; const i = idx(x, y, z); const hp = blockHp(id);
  const nd = (WD.dmg.get(i) || 0) + d;
  if (src === 'z' && rnd() < .5) burst(x + .5, y + .5, z + .5, 2, blockColor(id), 2, .5, .05);
  if (nd >= hp) { breakBlock(x, y, z, src); return true; }
  WD.dmg.set(i, nd); G.crackDirty = true;
  if (src === 'z') G.sfx && G.sfx(b.mat === 'metal' ? 'zhitmetal' : 'zhitblock', { x: x + .5, y, z: z + .5 });
  return false;
}
export function breakBlock(x, y, z, src) {
  const id = get(x, y, z); const b = BL[id]; const i = idx(x, y, z);
  // 扉は上下まとめて
  if (b.shape === 'door') { const m = meta(x, y, z); const oy = (m & 4) ? y - 1 : y + 1; if (get(x, oy, z) === id) { set(x, oy, z, 0); } }
  set(x, y, z, 0);
  burst(x + .5, y + .5, z + .5, 14, blockColor(id), 3, .9, .08);
  G.sfx && G.sfx('break', { x: x + .5, y, z: z + .5 }, { mat: b.mat });
  if (src === 'p') {
    const mul = 1 + perk('mine') * .15;
    for (const [it, a, bb] of b.drop || []) { const n = Math.round(irnd(a, bb === undefined ? a : bb) * (b.nat || b.tree ? mul : 1)); if (n > 0) { const left = add(it, n); G.onGain && G.onGain(it, n - left); if (left) G.dropBag && G.dropBag(x + .5, y, z + .5, [{ id: it, n: left }]); } }
    if (b.loot && !WD.store.has(i)) { const L = rollLoot(b.loot); if (L.length) G.dropBag && G.dropBag(x + .5, y, z + .5, L); }
    G.addXp && G.addXp(b.nat ? 2 : 4);
  }
  if (WD.store.has(i)) { const L = WD.store.get(i).filter(Boolean); WD.store.delete(i); if (L.length) G.dropBag && G.dropBag(x + .5, y, z + .5, L); }
  if (b.light) G.lightsDirty = true;
  // 崩れる
  const fallen = checkCollapse(x, y, z);
  if (fallen.length) {
    G.sfx && G.sfx('collapse', { x, y, z }, { n: fallen.length });
    let wood = 0, fiber = 0;
    for (const [fx, fy, fz, fid] of fallen) { if (fallen.length < 200 || rnd() < .3) burst(fx + .5, fy + .5, fz + .5, 3, blockColor(fid), 2, 1.2, .1, 14); if (BL[fid].tree && BL[fid].shape !== 'leaves') wood += 3; if (BL[fid].shape === 'leaves' && rnd() < .2) fiber++; if (BL[fid].light) G.lightsDirty = true; }
    if (src === 'p' && wood) { const n = Math.round(wood * (1 + perk('mine') * .15)); add('wood', n); G.onGain && G.onGain('wood', n); if (fiber) { add('fiber', fiber); } }
    // 下にいる者に当たる
    const cols = new Map(); for (const [fx, fy, fz, fid] of fallen) { if (BL[fid].shape === 'leaves') continue; const k = fx + fz * W; cols.set(k, (cols.get(k) || 0) + 1); }
    for (const e of Z) { if (e.dead) continue; const k = Math.floor(e.x) + Math.floor(e.z) * W; if (cols.has(k)) hurtZ(e, 40 * cols.get(k), src); }
    const pk = Math.floor(P.x) + Math.floor(P.z) * W; if (cols.has(pk)) { let above = fallen.some(([fx, fy, fz]) => fx + fz * W === pk && fy > P.y); if (above) G.hurt && G.hurt(25 * cols.get(pk), 'collapse'); }
  }
  PATHDIRTY();
}
const PATHDIRTY = () => { G.pathDirty = true; };
// ---- 手の動き ----
export const ACT = { cd: 0, swingT: 0, swing: 0, useT: 0, useMax: 0, reload: 0, draw: 0, aim: false, lastHit: null, upg: null, eatId: null };
function wear(o, n = 1) { if (!o || o.d === undefined) return; o.d -= n; if (o.d <= 0) { G.toast && G.toast(IT[o.id].n + ' が壊れた', '#ff7a5a'); G.sfx && G.sfx('brokentool'); P.belt[P.sel] = null; } }
export function qmul(o) { return o && o.q ? 1 + (o.q - 1) * .1 : 1; }
export function updateAct(dt) {
  ACT.cd -= dt; if (ACT.swingT > 0) ACT.swingT -= dt;
  if (ACT.pend) { ACT.pend.t -= dt; if (ACT.pend.t <= 0) { const q = ACT.pend; ACT.pend = null; meleeHit(q.h, q.d, q.weak); } }
  const h = held(); const d = h ? IT[h.id] : null;
  G.aim = false; G.aimZoom = 1;
  if (G.uiOpen || P.dead) { ACT.useT = 0; ACT.draw = 0; return; }
  // 装填
  if (ACT.reload > 0) { ACT.reload -= dt; if (ACT.reload <= 0) finishReload(); }
  if (press('KeyR') && d && (d.k === 'gun' || d.k === 'bow' && d.mag)) startReload();
  if (press('KeyR') && d && d.k === 'block' && (d.place === 'door' || d.place === 'irondoor' || d.place === 'ladder')) { G.rot = ((G.rot || 0) + 1) % 4; G.toast && G.toast('向き ' + '東西南北'[G.rot], '#cfc6b0'); }
  // 使う(食べる・飲む・治す)
  if (ACT.useT > 0) { ACT.useT -= dt; if (!IN.lmb || !h || h.id !== ACT.eatId) { ACT.useT = 0; } else if (ACT.useT <= 0) consume(h); return; }
  if (!d) { melee(null, { id: 'fist', tool: 'fist', dmg: 9, bdmg: 9, rate: .5, stam: 3, reach: 2.2 }); return; }
  if (d.k === 'tool' || d.k === 'melee') melee(h, d);
  else if (d.k === 'gun') gun(h, d, dt);
  else if (d.k === 'bow') bow(h, d, dt);
  else if (d.k === 'block' || d.place) { if ((IN.rmbP || IN.lmbP) && ACT.cd <= 0) place(h, d); }
  else if (d.k === 'food' || d.k === 'drink' || d.k === 'med') { if (IN.lmbP) { ACT.eatId = h.id; ACT.useMax = ACT.useT = d.use || .9; G.sfx && G.sfx(d.k === 'drink' ? 'drink' : d.k === 'med' ? 'bandage' : 'eat'); } }
  else if (d.k === 'throw') { if (IN.lmbP && ACT.cd <= 0) { ACT.cd = .8; throwIt(h, d); } }
  else if (d.k === 'book') { if (IN.lmbP) { take(h.id, 1); P.pts++; G.toast && G.toast('手引書を読んだ: 技能点 +1', '#ffd870'); G.sfx && G.sfx('levelup'); } }
}
function consume(h) {
  const d = IT[h.id]; const cook = 1 + perk('cook') * .12, med = 1 + perk('med') * .15;
  if (d.f) P.food = Math.min(100, P.food + d.f * cook); if (d.w) P.drink = Math.min(100, P.drink + d.w);
  if (d.h) P.hp = Math.min(P.maxHp, P.hp + d.h * (d.k === 'med' ? med : cook));
  if (d.st2) P.st = Math.min(P.maxSt, P.st + d.st2);
  if (d.cure) { P.infect = Math.max(0, P.infect - 40); P.sick = 0; }
  if (d.sick && chance(d.sick)) { P.sick = 40; G.toast && G.toast('腹を下した', '#c8b060'); }
  take(h.id, 1); if (d.empty) add(d.empty, 1);
  G.onUse && G.onUse(h.id);
}
// ---- 近接・道具 ----
function melee(h, d) {
  const want = IN.lmb; if (!want || ACT.cd > 0) return;
  const rate = d.rate * (G.diffD && false ? 1 : 1);
  ACT.cd = rate; ACT.swingT = .28; ACT.swing = (ACT.swing + 1) % 2;
  const stam = d.stam * (1 - perk('str') * .06); const weak = P.st < stam; P.st = Math.max(0, P.st - stam);
  G.sfx && G.sfx('swing');
  ACT.pend = { t: .11, h, d, weak };
}
function meleeHit(h, d, weak) {
  if (P.dead) return;
  const e = eye(), l = lookDir(); const reach = d.reach || 2.4;
  const bh = ray(e.x, e.y, e.z, l.x, l.y, l.z, reach, 'any');
  const zh = rayZ(e.x, e.y, e.z, l.x, l.y, l.z, Math.min(reach, bh ? bh.d : reach) + .15);
  const q = qmul(h); const wk = weak ? .5 : 1;
  if (zh) {
    const ism = d.tool === 'melee' || d.id === 'fist';
    let dmg = d.dmg * q * wk * (ism ? 1 + perk('str') * .15 : 1) * (zh.head ? 1.6 : 1);
    if (zh.e.st === 'sleep') noise(zh.e.x, zh.e.y, zh.e.z, 6);
    const kb = (d.kb || .4) * 2.5; hurtZ(zh.e, dmg, 'p', { melee: 1, head: zh.head, kb: { x: l.x * kb, z: l.z * kb } });
    if (d.stun && chance(.35)) zh.e.flinch = 1.2;
    if (zh.legs && ism && chance(.08) && !zh.e.dead && !zh.e.T.quad) zh.e.legless = true;
    blood(e.x + l.x * zh.d, e.y + l.y * zh.d, e.z + l.z * zh.d, 10);
    G.sfx && G.sfx('hitflesh'); G.hitMark && G.hitMark(zh.head, zh.e.dead);
    wear(h, 1); noise(P.x, P.y, P.z, 8);
    return;
  }
  if (bh) {
    const b = BL[bh.id];
    // 金槌: 直す・強化
    if (d.repair && b.built) { hammer(h, bh); return; }
    if (d.repair && !b.built && !b.nat) { /* 町の物も直せる */ }
    const tm = TOOLMUL[d.tool || 'melee'] || TOOLMUL.melee; let mul = tm[b.mat] || .3;
    if (d.tool2) mul = Math.max(mul, (TOOLMUL[d.tool2][b.mat] || 0) * .8);
    const isTool = d.k === 'tool' || d.id === 'fist';
    const bd = (d.bdmg || 8) * mul * q * wk * (isTool && d.id !== 'fist' ? 1 + perk('mine') * .2 : 1);
    G.sfx && G.sfx('hitblock', null, { mat: b.mat });
    burst(e.x + l.x * bh.d, e.y + l.y * bh.d, e.z + l.z * bh.d, 5, blockColor(bh.id), 2.2, .5, .05);
    dmgBlock(bh.x, bh.y, bh.z, bd, 'p');
    wear(h, 1); noise(P.x, P.y, P.z, 6);
    if (d.id === 'fist' && (b.mat === 'stone' || b.mat === 'metal')) G.hurt && G.hurt(1, 'fist');
  }
}
// 金槌: 傷んでいれば直す、無傷なら強化
const REPAIR = { frame: 'wood', woodblk: 'wood', cobble: 'stone', concp: 'cement', steel: 'iron', door: 'wood', irondoor: 'iron', spikes: 'wood', ispikes: 'iron', ladder: 'wood', sandbag: 'sand', barbed: 'scrap', stoneblk: 'stone', bench: 'wood', forge: 'stone', chest: 'wood', campfire: 'stone', dirtblk: 'dirt', torch: 'wood', bedroll: 'fiber' };
function hammer(h, bh) {
  const b = BL[bh.id]; const i = idx(bh.x, bh.y, bh.z); const dm = WD.dmg.get(i) || 0;
  const hp = blockHp(bh.id);
  if (dm > 0) {
    const mat = REPAIR[b.key] || 'wood'; const per = Math.max(1, Math.round(hp / 500));
    if (count(mat) < 1) { G.toast && G.toast(IT[mat].n + ' が足りない (直すのに必要)', '#ff9a7a'); return; }
    take(mat, Math.min(per, count(mat))); const amt = Math.max(150, hp * .25); const nd = dm - amt; if (nd <= 0) WD.dmg.delete(i); else WD.dmg.set(i, nd);
    G.crackDirty = true; G.sfx && G.sfx('repair'); burst(bh.x + .5, bh.y + .5, bh.z + .5, 6, 0xd8c890, 2, .4, .05); G.addXp && G.addXp(2); wear(h, 1); PATHDIRTY(); return;
  }
  if (!b.up) { G.toast && G.toast('これ以上は強化できない', '#cfc6b0'); return; }
  if (b.upPerk && perk(b.upPerk[0]) < b.upPerk[1]) { G.toast && G.toast('建築 ' + b.upPerk[1] + ' が必要', '#ff9a7a'); return; }
  for (const [it, n] of b.upCost) if (count(it) < n) { G.toast && G.toast(IT[it].n + ' ×' + n + ' が必要 (' + BL[B[b.up]].n + 'へ)', '#ff9a7a'); return; }
  // 3回叩くと強化
  const key = i; if (!ACT.upg || ACT.upg.i !== key) ACT.upg = { i: key, n: 0 };
  ACT.upg.n++; G.sfx && G.sfx('hammer'); burst(bh.x + .5, bh.y + .5, bh.z + .5, 6, 0xc8b080, 2, .4, .05);
  G.upgProg = ACT.upg.n / 3;
  if (ACT.upg.n >= 3) { for (const [it, n] of b.upCost) take(it, n); set(bh.x, bh.y, bh.z, B[b.up], meta(bh.x, bh.y, bh.z)); ACT.upg = null; G.upgProg = 0; G.sfx && G.sfx('upgrade'); G.addXp && G.addXp(8); G.stats.built++; PATHDIRTY(); }
  wear(h, 1);
}
// ---- 銃 ----
function startReload() {
  const h = held(); const d = IT[h.id]; if (!d.mag || h.a >= d.mag || ACT.reload > 0) return;
  if (count(d.ammo) <= 0) { G.toast && G.toast(IT[d.ammo].n + ' が無い', '#ff9a7a'); G.sfx && G.sfx('dry'); return; }
  ACT.reload = d.rel * (1 - perk('gun') * .08); ACT.relMax = ACT.reload; ACT.relId = h; G.sfx && G.sfx('reload');
}
function finishReload() { const h = ACT.relId; if (!h || held() !== h) return; const d = IT[h.id]; const need = d.mag - h.a; const have = count(d.ammo); const k = Math.min(need, have); take(d.ammo, k); h.a += k; }
function gun(h, d, dt) {
  G.aim = IN.rmb; if (G.aim) G.aimZoom = d.scope ? 1 / d.scope : .7;
  if (ACT.reload > 0) return;
  const trig = d.auto ? IN.lmb : IN.lmbP;
  if (!trig || ACT.cd > 0) return;
  if (h.a <= 0) { if (IN.lmbP) { G.sfx && G.sfx('dry'); startReload(); } return; }
  ACT.cd = d.rate; h.a--; wear(h, 1);
  const e = eye(), l = lookDir();
  const moving = Math.hypot(P.vx, P.vz) > 1; let spread = d.spread * (G.aim ? .35 : 1) * (moving ? 1.8 : 1) * (P.crouch ? .7 : 1) * (1 + (G.heatSpread || 0));
  G.heatSpread = Math.min(2, (G.heatSpread || 0) + (d.auto ? .25 : .5));
  const pel = d.pel || 1; const q = qmul(h);
  for (let k = 0; k < pel; k++) {
    const dx = l.x + rnd(-spread, spread), dy = l.y + rnd(-spread, spread), dz = l.z + rnd(-spread, spread); const dl = Math.hypot(dx, dy, dz);
    shoot(e.x, e.y - .05, e.z, dx / dl, dy / dl, dz / dl, d.dmg * q * (1 + perk('gun') * .1), d, h);
  }
  G.recoilV = (G.recoilV || 0) + d.recoil * (G.aim ? .6 : 1);
  P.yaw += rnd(-d.recoil, d.recoil) * .25;
  flash(e.x + l.x, e.y + l.y, e.z + l.z, 12, 1.6, 1.2, .7, .06);
  G.sfx && G.sfx('gun', null, { id: d.id });
  noise(P.x, P.y, P.z, d.noise); G.muzzle = .05;
}
export function shoot(ox, oy, oz, dx, dy, dz, dmg, d, h) {
  const maxD = 160;
  const bh = ray(ox, oy, oz, dx, dy, dz, maxD, 'shot');
  const zh = rayZ(ox, oy, oz, dx, dy, dz, bh ? bh.d : maxD);
  let end = zh ? zh.d : bh ? bh.d : maxD;
  tracer(ox + dx * 1.2, oy - .1 + dy * 1.2, oz + dz * 1.2, ox + dx * end, oy + dy * end, oz + dz * end);
  if (zh) { const m = zh.head ? 2.6 : zh.legs ? .8 : 1; const kb = .6; hurtZ(zh.e, dmg * m, 'p', { head: zh.head, kb: { x: dx * kb, z: dz * kb } }); blood(ox + dx * end, oy + dy * end, oz + dz * end, zh.head ? 14 : 8); if (zh.legs && chance(.05) && !zh.e.T.quad && !zh.e.dead) zh.e.legless = true; G.hitMark && G.hitMark(zh.head, zh.e.dead); G.sfx && G.sfx('hitflesh', null, { quiet: 1 }); return; }
  if (bh) { const b = BL[bh.id]; burst(ox + dx * end, oy + dy * end, oz + dz * end, 4, b.mat === 'metal' ? 0xffd080 : blockColor(bh.id), 2.5, .4, .04); dmgBlock(bh.x, bh.y, bh.z, dmg * (TOOLMUL.gun[b.mat] || .1), 'p'); }
}
// ---- 弓 ----
function bow(h, d, dt) {
  G.aim = IN.rmb; if (G.aim) G.aimZoom = .8;
  if (d.mag) { // 弩
    if (ACT.reload > 0) return;
    if (IN.lmbP && ACT.cd <= 0) { if (h.a <= 0) { startReload(); return; } h.a--; ACT.cd = .3; fireArrow(d, h, 1); wear(h, 1); }
    return;
  }
  if (IN.lmb) { if (ACT.draw === 0 && count(d.ammo) <= 0) { if (IN.lmbP) G.toast && G.toast(IT[d.ammo].n + ' が無い', '#ff9a7a'); return; } if (ACT.draw === 0) G.sfx && G.sfx('bowdraw'); ACT.draw = Math.min(1, ACT.draw + dt / d.draw); }
  else if (ACT.draw > 0) { if (ACT.draw > .25 && take(d.ammo, 1)) { fireArrow(d, h, ACT.draw); wear(h, 1); } ACT.draw = 0; }
}
export const PROJ = [];
function fireArrow(d, h, pw) {
  const e = eye(), l = lookDir(); const sp = d.spd * (.4 + .6 * pw);
  PROJ.push({ k: 'arrow', x: e.x, y: e.y - .05, z: e.z, vx: l.x * sp, vy: l.y * sp, vz: l.z * sp, dmg: d.dmg * pw * qmul(h) * (1 + perk('gun') * .1), t: 0, g: 9 });
  G.sfx && G.sfx('bow'); noise(P.x, P.y, P.z, d.noise);
}
function throwIt(h, d) {
  const e = eye(), l = lookDir(); take(h.id, 1);
  PROJ.push({ k: h.id, x: e.x, y: e.y, z: e.z, vx: l.x * 16, vy: l.y * 16 + 3, vz: l.z * 16, t: 0, g: 18, fuse: h.id === 'pipebomb' ? 3 : 0 });
  G.sfx && G.sfx('throw');
}
export function updateProj(dt) {
  for (let i = PROJ.length - 1; i >= 0; i--) {
    const p = PROJ[i]; p.t += dt; p.vy -= p.g * dt;
    const sp = Math.hypot(p.vx, p.vy, p.vz); const dx = p.vx / sp, dy = p.vy / sp, dz = p.vz / sp; const step = sp * dt;
    const bh = ray(p.x, p.y, p.z, dx, dy, dz, step, 'shot');
    if (p.k === 'spit') {
      if (Math.hypot(P.x - p.x, P.y + 1 - p.y, P.z - p.z) < .7) { G.hurt && G.hurt(p.dmg, 'spit'); burst(p.x, p.y, p.z, 10, 0x9ab040, 2, .5, .08); PROJ.splice(i, 1); continue; }
      if (bh || p.t > 3) { burst(p.x + dx * (bh ? bh.d : 0), p.y + dy * (bh ? bh.d : 0), p.z + dz * (bh ? bh.d : 0), 10, 0x9ab040, 2, .5, .08); if (bh) dmgBlock(bh.x, bh.y, bh.z, 40, 'z'); PROJ.splice(i, 1); continue; }
      part(p.x, p.y, p.z, 0, 0, 0, .25, 0xaac050, .12, 0); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; continue;
    }
    if (p.k === 'arrow') { const zh = rayZ(p.x, p.y, p.z, dx, dy, dz, bh ? bh.d : step); if (zh) { hurtZ(zh.e, p.dmg * (zh.head ? 2.4 : 1), 'p', { head: zh.head }); blood(p.x + dx * zh.d, p.y + dy * zh.d, p.z + dz * zh.d, 8); G.hitMark && G.hitMark(zh.head, zh.e.dead); G.sfx && G.sfx('hitflesh', null, { quiet: 1 }); PROJ.splice(i, 1); continue; } }
    if (bh) {
      if (p.k === 'arrow') { burst(p.x + dx * bh.d, p.y + dy * bh.d, p.z + dz * bh.d, 3, blockColor(bh.id), 1.5, .3, .04); if (chance(.5)) { add('arrow', 1); } PROJ.splice(i, 1); continue; }
      if (p.k === 'molotov') { fireZone(p.x + dx * bh.d, p.y + dy * bh.d, p.z + dz * bh.d); PROJ.splice(i, 1); continue; }
      if (p.k === 'pipebomb') { // 跳ね返る
        if (bh.nx) p.vx *= -.4; if (bh.ny) p.vy *= -.35; if (bh.nz) p.vz *= -.4; p.vx *= .7; p.vz *= .7;
      }
    } else { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    if (p.k === 'molotov') { part(p.x, p.y, p.z, 0, 0, 0, .2, 0xffa040, .08, 0, 1); const zh = rayZ(p.x, p.y, p.z, dx, dy, dz, step); if (zh) { fireZone(p.x, p.y, p.z); PROJ.splice(i, 1); continue; } }
    if (p.k === 'pipebomb') { part(p.x, p.y, p.z, rnd(-.3, .3), 1, rnd(-.3, .3), .3, 0xcccccc, .06, 0); if (p.t >= p.fuse) { explode(p.x, p.y, p.z, 4.2, 230 * (1 + perk('boom') * .2), 'p'); PROJ.splice(i, 1); continue; } }
    if (p.t > 8) PROJ.splice(i, 1);
  }
  for (let i = ZONES.length - 1; i >= 0; i--) { const f = ZONES[i]; f.t -= dt; if (f.t <= 0) { ZONES.splice(i, 1); continue; } if (rnd() < dt * 30) part(f.x + rnd(-f.r, f.r) * .7, f.y + .1, f.z + rnd(-f.r, f.r) * .7, 0, rnd(1, 3), 0, .5, rnd() < .5 ? 0xff8a30 : 0xffc050, .14, -1, 1); for (const e of Z) if (!e.dead && Math.hypot(e.x - f.x, e.z - f.z) < f.r && Math.abs(e.y - f.y) < 2) e.burn = 4; if (Math.hypot(P.x - f.x, P.z - f.z) < f.r && Math.abs(P.y - f.y) < 2) G.hurt && G.hurt(14 * dt, 'fire'); }
}
export const ZONES = [];
function fireZone(x, y, z) { ZONES.push({ x, y, z, r: 2.8 * (1 + perk('boom') * .1), t: 7 }); G.sfx && G.sfx('molotov', { x, y, z }); flash(x, y + 1, z, 14, 1.4, .7, .2, 7); noise(x, y, z, 25); }
export function explode(x, y, z, r, dmg, src) {
  G.sfx && G.sfx('boom', { x, y, z }); flash(x, y, z, r * 5, 2.5, 1.6, .8, .5); burst(x, y, z, 40, 0xffb040, 8, .6, .12, 2); burst(x, y, z, 30, 0x3a3a3a, 4, 1.6, .25, -1);
  const R = Math.ceil(r);
  for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const d = Math.hypot(dx, dy, dz); if (d > r) continue; const bx = Math.floor(x + dx), by = Math.floor(y + dy), bz = Math.floor(z + dz); const id = get(bx, by, bz); if (!id || id === B.water) continue; dmgBlock(bx, by, bz, dmg * 2.2 * (1 - d / r), src === 'p' ? 'x' : 'z'); }
  for (const e of Z) { if (e.dead) continue; const d = Math.hypot(e.x - x, e.y + 1 - y, e.z - z); if (d < r * 1.3) hurtZ(e, dmg * (1 - d / (r * 1.3)), src === 'p' ? 'p' : 'x', { pierce: 1, kb: { x: (e.x - x) * 2, z: (e.z - z) * 2 } }); }
  const pd = Math.hypot(P.x - x, P.y + 1 - y, P.z - z); if (pd < r * 1.3) G.hurt && G.hurt(dmg * .55 * (1 - pd / (r * 1.3)), 'boom');
  noise(x, y, z, 60); G.shake = Math.max(G.shake || 0, clamp(1 - pd / 30, 0, 1) * .6);
}
export function spitAt(e) { const ox = e.x, oy = e.y + 1.5, oz = e.z; const dx = P.x - ox, dy = P.y + 1.2 - oy, dz = P.z - oz; const d = Math.hypot(dx, dz); const t = d / 14; PROJ.push({ k: 'spit', x: ox, y: oy, z: oz, vx: dx / t, vy: dy / t + 9 * t / 2, vz: dz / t, t: 0, g: 9, dmg: 14 * (G.diffD ? G.diffD.zdmg : 1) }); G.sfx && G.sfx('spit', e); }
// ---- 置く ----
function place(h, d) {
  const e = eye(), l = lookDir();
  const bh = ray(e.x, e.y, e.z, l.x, l.y, l.z, 5, 'any'); if (!bh) return;
  let x = bh.x + bh.nx, y = bh.y + bh.ny, z = bh.z + bh.nz;
  // 草は置き換える
  const hid = bh.id; if (BL[hid].shape === 'cross' && hid !== B.trash) { x = bh.x; y = bh.y; z = bh.z; }
  const cur = get(x, y, z); if (cur && cur !== B.water && BL[cur].shape !== 'cross') return;
  const bid = B[d.place]; const b = BL[bid];
  const isDoor = b.shape === 'door';
  if (isDoor) { const up = get(x, y + 1, z); if (up && BL[up].shape !== 'cross') { G.toast && G.toast('扉には2段の空きが要る', '#ff9a7a'); return; } }
  // 体と重ならない
  if (b.solid || isDoor) { const hit = (bx, by, bz) => P.x + PR > bx && P.x - PR < bx + 1 && P.z + PR > bz && P.z - PR < bz + 1 && P.y < by + 1 && P.y + 1.75 > by; if (hit(x, y, z) || (isDoor && hit(x, y + 1, z))) return; for (const zz of Z) if (!zz.dead && Math.floor(zz.x) === x && Math.floor(zz.z) === z && Math.abs(zz.y - y) < 1.8) return; }
  // 支え: 何かに接していること
  let m = 0;
  if (isDoor) { const yaw = P.yaw; const ax = Math.abs(Math.sin(yaw)) > Math.abs(Math.cos(yaw)) ? 1 : 0; m = ax; }
  if (b.shape === 'ladder') { if (bh.ny) { G.toast && G.toast('梯子は壁に付ける', '#ff9a7a'); return; } m = bh.nx === -1 ? 0 : bh.nx === 1 ? 1 : bh.nz === -1 ? 2 : 3; }
  if (b.shape === 'torch' || b.shape === 'campfire' || b.station || bid === B.bedroll || bid === B.chest) { if (!solidAt(x, y - 1, z) && b.shape !== 'torch') { G.toast && G.toast('床の上に置く', '#ff9a7a'); return; } }
  if (!take(h.id, 1)) return;
  set(x, y, z, bid, m); if (isDoor) set(x, y + 1, z, bid, m | 4);
  if (bid === B.bedroll) { P.spawn = { x: x + .5, y, z: z + .5 }; G.toast && G.toast('寝袋を置いた: ここで目覚める', '#ffd870'); G.onBedroll && G.onBedroll(); }
  if (b.light) G.lightsDirty = true;
  ACT.cd = .18; G.sfx && G.sfx('place', null, { mat: b.mat }); G.stats.built++; G.addXp && G.addXp(1); PATHDIRTY();
  G.onPlace && G.onPlace(d.place);
}
// ---- 調べる (E) ----
export function lookTarget() {
  const e = eye(), l = lookDir();
  const bh = ray(e.x, e.y, e.z, l.x, l.y, l.z, 3.6, 'any');
  const zh = rayZ(e.x, e.y, e.z, l.x, l.y, l.z, bh ? bh.d : 3.6, false);
  if (zh && zh.e.dead && zh.e.loot) return { kind: 'corpse', e: zh.e, d: zh.d };
  const bag = G.bagAt && G.bagAt(e, l, bh ? bh.d : 3.6); if (bag) return { kind: 'bag', bag };
  if (!bh) return null;
  const b = BL[bh.id];
  return { kind: 'block', ...bh, b };
}
export function toggleDoor(x, y, z) {
  const m = meta(x, y, z); const oy = (m & 4) ? y - 1 : y + 1; const id = get(x, y, z);
  const open = !(m & 2);
  if (!open) { for (const e of Z) if (!e.dead && Math.floor(e.x) === x && Math.floor(e.z) === z) return; if (Math.floor(P.x) === x && Math.floor(P.z) === z) return; }
  setMeta(x, y, z, open ? m | 2 : m & ~2); if (get(x, oy, z) === id) { const m2 = meta(x, oy, z); setMeta(x, oy, z, open ? m2 | 2 : m2 & ~2); }
  G.sfx && G.sfx(open ? 'dooropen' : 'doorclose', { x, y, z }); PATHDIRTY();
}
