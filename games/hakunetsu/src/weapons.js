// 機上の武器・砲弾の飛行・着弾・支援
import { WEP, SUP } from './defs.js';
import { G, SV, facLv } from './state.js';
import { blast, hitNests, Z, NE, H, hurtHuman, addFire, TYI } from './units.js';
import { ZT, ZKEYS } from './defs.js';
import { scorch, raycast } from './world.js';
import * as FX from './fx.js';
import { sfx } from './audio.js';
import { PP } from './thermal.js';
import { gauss, rnd, dist2 } from './util.js';

export const SH = []; // 飛翔中の弾
export function wstat(id, lv = SV.wl[id] || 1) {
  const b = WEP[id], k = lv - 1;
  return { ...b, dmg: b.dmg * (1 + .16 * k), rl: (b.rl || 0) * (1 - .08 * k), spread: b.spread * (1 - .1 * k), heat: (b.heat || 0) * (1 - .1 * k), r: b.r * (1 + .04 * k), rof: b.rof * (1 + (id === 'g25' || id === 'c30' ? .05 * k : 0)) };
}
export function makeLoadout(ids) {
  return ids.map(id => { const s = wstat(id); return { id, s, ammo: s.mag || 0, rl: 0, heat: 0, over: false, cd: 0 }; });
}
export function updateWeps(dt) {
  for (const w of G.weps) {
    w.cd -= dt;
    if (w.s.heat) { w.heat = Math.max(0, w.heat - w.s.cool * dt * (w.over ? 1.25 : 1)); if (w.over && w.heat < .35) w.over = false; }
    if (w.rl > 0) { w.rl -= dt; if (w.rl <= 0) { w.ammo = w.s.mag; if (w === G.weps[G.wi]) sfx('reload'); } }
  }
}
export function canFire(w) { return w.cd <= 0 && !w.over && w.rl <= 0 && (w.s.heat || w.ammo > 0); }
export function reload(w) { if (w.s.mag && w.ammo < w.s.mag && w.rl <= 0) { w.rl = w.s.rl; } }
// 発射: from = 機体位置, hit = 照準点(x,y,z), lockI = 誘導対象
export function fire(w, from, hit, lock) {
  if (!canFire(w)) return false;
  const s = w.s;
  w.cd = 1 / s.rof;
  G.shots = (G.shots || 0) + 1;
  if (s.heat) { w.heat += s.heat; if (w.heat >= 1) { w.heat = 1; w.over = true; sfx('heat'); G.onOverheat && G.onOverheat(); } }
  else { w.ammo--; if (w.ammo <= 0) w.rl = s.rl; }
  const sx = from.x + rnd(-2, 2), sy = from.y - 3, sz = from.z + rnd(-2, 2);
  if (s.rocket) {
    for (let k = 0; k < 1; k++) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * s.spread;
      shell(w.id, s, sx, sy, sz, hit.x + Math.cos(a) * r, hit.y, hit.z + Math.sin(a) * r);
    }
    sfx('rkt');
    return true;
  }
  if (s.guided) {
    const o = shell(w.id, s, sx, sy, sz, hit.x, hit.y, hit.z); o.lock = lock; o.v = 60; sfx('msl'); return true;
  }
  const tx = hit.x + gauss() * s.spread * .55, tz = hit.z + gauss() * s.spread * .55;
  shell(w.id, s, sx, sy, sz, tx, hit.y, tz);
  sfx(w.id, undefined, undefined, 1);
  if (s.big) { G.shake = Math.max(G.shake, .6); PP.dim = Math.max(PP.dim, .1); }
  else if (w.id === 'c40') G.shake = Math.max(G.shake, .18);
  else G.shake = Math.max(G.shake, .05);
  return true;
}
function shell(id, s, x0, y0, z0, x1, y1, z1) {
  // 着弾点は射線上で建物に当たるか確認
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.hypot(dx, dy, dz);
  const t = raycast({ x: x0, y: y0, z: z0 }, { x: dx / L, y: dy / L, z: dz / L }, L + 30);
  const ex = x0 + dx / L * t, ey = Math.max(0, y0 + dy / L * t), ez = z0 + dz / L * t;
  const o = { id, s, x0, y0, z0, x1: ex, y1: ey, z1: ez, t: 0, T: Math.min(L, t) / s.spd, x: x0, y: y0, z: z0, dx: dx / L, dy: dy / L, dz: dz / L };
  SH.push(o); return o;
}
export function updateShells(dt) {
  for (let i = SH.length - 1; i >= 0; i--) {
    const o = SH[i];
    if (o.s.guided) {
      // 誘導: 目標を追う
      let tx = o.x1, ty = o.y1, tz = o.z1;
      if (o.lock) { if (o.lock.zi !== undefined) { if (Z.on[o.lock.zi]) { tx = Z.x[o.lock.zi]; tz = Z.z[o.lock.zi]; ty = 1; } } else if (o.lock.nest && !o.lock.nest.dead) { tx = o.lock.nest.x; tz = o.lock.nest.z; ty = 1; } }
      o.v = Math.min(o.s.spd * 1.6, o.v + 160 * dt);
      const dx = tx - o.x, dy = ty - o.y, dz = tz - o.z, L = Math.hypot(dx, dy, dz);
      const k = Math.min(1, dt * 3.5); o.dx += (dx / L - o.dx) * k; o.dy += (dy / L - o.dy) * k; o.dz += (dz / L - o.dz) * k; const n = Math.hypot(o.dx, o.dy, o.dz); o.dx /= n; o.dy /= n; o.dz /= n;
      o.x += o.dx * o.v * dt; o.y += o.dy * o.v * dt; o.z += o.dz * o.v * dt;
      if (Math.random() < .8) FX.puff(o.x, o.y, o.z, .5, .7);
      FX.point(o.x, o.y, o.z, 1.6, 2);
      if (L < 3 || o.y <= .3) { impact(o, o.x, Math.max(0, o.y), o.z); SH.splice(i, 1); }
      continue;
    }
    o.t += dt; const f = Math.min(1, o.t / o.T);
    o.x = o.x0 + (o.x1 - o.x0) * f; o.y = o.y0 + (o.y1 - o.y0) * f; o.z = o.z0 + (o.z1 - o.z0) * f;
    if (o.s.rocket) { if (Math.random() < .7) FX.puff(o.x, o.y, o.z, .35, .6); FX.point(o.x, o.y, o.z, 1.3, 1.8); }
    if (f >= 1) { impact(o, o.x1, o.y1, o.z1); SH.splice(i, 1); }
  }
}
// 曳光の線(毎フレーム描く)
export function drawShells() {
  for (const o of SH) {
    if (o.s.guided || o.s.rocket) continue;
    const len = o.id === 'h105' ? 0 : o.s.tracer ? Math.min(30, o.s.spd * .05) : 0;
    if (len > 0) FX.line(o.x - o.dx * len, o.y - o.dy * len, o.z - o.dz * len, o.x, o.y, o.z, .15, o.id === 'g25' ? 1.4 : 1.8);
    else FX.point(o.x, o.y, o.z, 1.2, 1.5);
  }
}
function impact(o, x, y, z) {
  const s = o.s, onGround = y < 2.5;
  const scale = onGround ? 1 : .35;
  G.hits = (G.hits || 0) + 1;
  if (onGround) blast(x, y, z, s.r, s.dmg, s.ap, 'player', o.id);
  else { // 屋根に当たった: 屋上の周りだけ
    G.roofHits = (G.roofHits || 0) + 1;
    if (NE.length) hitNests(x, z, s.r, s.dmg, s.ap, true); // 巣窟の家は屋根越しに巣へ効く
  }
  switch (o.id) {
    case 'g25': FX.hit25(x, y, z); if (Math.random() < .5) scorch(x, z, 1.5, .25); sfx('hit', x, z, .6); break;
    case 'c30': FX.spark(x, y + .3, z, 5, 7, 1.5); FX.point(x, y + .5, z, 2.5, 1.8, .08); scorch(x, z, 1, .25); sfx('hit', x, z, .8); break;
    case 'c40': FX.explosion(x, y, z, 3.2); scorch(x, z, 4.5, .55); sfx('boom', x, z, .35); break;
    case 'rkt': FX.explosion(x, y, z, 4); scorch(x, z, 5.5, .6); sfx('boom', x, z, .5); break;
    case 'inc': FX.explosion(x, y, z, 3); if (onGround) addFire(x, z, 9 * (1 + .05 * ((SV.wl.inc || 1) - 1)), 12); scorch(x, z, 8, .5); sfx('boom', x, z, .4); break;
    case 'msl': FX.explosion(x, y, z, 7); FX.ring(x, z, 8); scorch(x, z, 9, .9); sfx('boom', x, z, .9); PP.flash = Math.max(PP.flash, .25); G.shake = Math.max(G.shake, .3); break;
    case 'h105': FX.explosion(x, y, z, 9 * scale + 2); FX.ring(x, z, 12 * scale); scorch(x, z, 14 * scale, 1); sfx('boom', x, z, 1); PP.flash = Math.max(PP.flash, .55); PP.dim = Math.max(PP.dim, .55); G.shake = Math.max(G.shake, .45); break;
  }
}
export function clearShells() { SH.length = 0; }

// ---- 支援 ----
export const DROPS = [];
export function useSupport(id, at, heading) {
  if (id === 'drop') { DROPS.push({ x: at.x, z: at.z, y: 120, t: 0 }); sfx('radio'); }
  if (id === 'strike') {
    sfx('radio'); const hx = Math.cos(heading), hz = Math.sin(heading);
    for (let k = 0; k < 6; k++) { const d = (k - 2.5) * 10; const x = at.x + hx * d, z = at.z + hz * d; G.later(3 + k * .14, () => { blast(x, 0, z, 11, 800, 30, 'player', 'bomb'); FX.explosion(x, 0, z, 8); scorch(x, z, 11, 1); sfx('boom', x, z, 1); PP.flash = Math.max(PP.flash, .35); G.shake = Math.max(G.shake, .25); }); }
    G.strikeLine = { x: at.x, z: at.z, hx, hz, t: 3.6 };
  }
}
export function updateDrops(dt) {
  for (let i = DROPS.length - 1; i >= 0; i--) {
    const d = DROPS[i]; d.t += dt; d.y = Math.max(0, 120 - d.t * 30);
    FX.point(d.x, d.y + 1, d.z, 2.2, 1.4);
    if (d.y <= 0) {
      DROPS.splice(i, 1); FX.ring(d.x, d.z, 6, .9); FX.dust(d.x, d.z, 2);
      for (const h of H) { if (h.dead || h.hidden) continue; if (dist2(h.x, h.z, d.x, d.z) < 144) { if (h.down) { h.down = false; h.rev = 0; h.hp = h.max * .7; } else h.hp = Math.min(h.max, h.hp + h.max * .6); } }
      G.onDropLand && G.onDropLand(d);
    }
  }
}
