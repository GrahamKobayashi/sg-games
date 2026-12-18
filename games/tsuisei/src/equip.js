// 装置(Q)の効果
import { G } from './state.js';
import { EQUIP } from './items.js';
import { hurt, heal, buff, blast, missile, nearest, inRadius, strike, spawnProj, dot } from './combat.js';
import { AIM, muzzle, aimDir, CAM } from './player.js';
import { sfx } from './audio.js';
import { ring, burst, part, tracer, explosion } from './fx.js';
import { rnd, TAU } from './util.js';

export function EQUIP_CD(P) {
  if (!P.equip) return 0;
  const d = EQUIP[P.equip]; if (!d.cd) return 0;
  let c = d.cd * Math.pow(.85, P.items.fuelcell || 0);
  if (P.items.gesture) c *= .5 * Math.pow(.85, P.items.gesture - 1);
  return c;
}
export function useEquip(P, id, W) {
  const m = muzzle(P);
  switch (id) {
    case 'missiles': {
      const tg = (AIM.enemy && AIM.enemy.alive) ? AIM.enemy : nearest(AIM.x, AIM.y, AIM.z, 'e', 40) || nearest(P.x, P.y, P.z, 'e', 80);
      for (let i = 0; i < 12; i++) G.later(i * .08, () => { if (!P.alive) return; const t = tg && tg.alive ? tg : nearest(P.x, P.y, P.z, 'e', 80); missile(P, P.x, P.y + 2, P.z, t, P.dmg * 3, 0); });
      return; }
    case 'fruit': heal(P, P.maxHp * .5); ring(P.x, P.y + .2, P.z, 3, 0x80ff80, .6); return;
    case 'hud': buff(P, 'hud', 8); P.dirty = true; return;
    case 'radar': if (G.revealAll) G.revealAll(); ring(P.x, P.y + .3, P.z, 60, 0x80ffd0, 1.2); sfx('shrine'); return;
    case 'capacitor': {
      const tg = (AIM.enemy && AIM.enemy.alive) ? AIM.enemy : nearest(AIM.x, AIM.y, AIM.z, 'e', 20);
      if (!tg) return false;
      strike(tg.x, tg.y, tg.z, P.dmg * 30, P, 0); CAM.shake = .4; return; }
    case 'jet': buff(P, 'fly', 15); return;
    case 'preon': {
      const d = aimDir(m); sfx('laser');
      spawnProj({ x: m.x, y: m.y, z: m.z, vx: d.x * 14, vy: d.y * 14, vz: d.z * 14, team: 'p', src: P, dmg: P.dmg * 40, life: 3, kind: 'preon', col: 0x80d0ff, size: 1.6, r: 1.6, explode: 18, proc: 1, pierce: 0,
        tick: .2, onTick(p) { for (const e of inRadius(p.x, p.y, p.z, 12, 'e')) { tracer(p.x, p.y, p.z, e.x, e.y + 1, e.z, 0x80d0ff, .15, 2); hurt(e, { dmg: P.dmg * 6, src: P, proc: .1, flat: 1, kind: 'proc' }); } } });
      return; }
    case 'well': {
      const x = AIM.x, y = AIM.y, z = AIM.z;
      G.zones.push({ x, y, z, r: 26, t: 10, tick: 0, dps: 0, team: 'p', kind: 'well', col: 0x9060ff, src: P });
      return; }
    case 'backup': for (let i = 0; i < 4; i++) G.spawnDrone(P.x + rnd(-2, 2), P.y + 3, P.z + rnd(-2, 2), 'backup', 25); return;
    case 'saw': {
      const d = aimDir(m);
      for (let i = -1; i <= 1; i++) {
        const a = i * .25, cx = Math.cos(a), sx = Math.sin(a), vx = d.x * cx - d.z * sx, vz = d.x * sx + d.z * cx;
        const p = spawnProj({ x: m.x, y: m.y, z: m.z, vx: vx * 30, vy: d.y * 30, vz: vz * 30, team: 'p', src: P, dmg: P.dmg * 4, life: 2.4, kind: 'saw', col: 0xd0d0d0, size: .6, r: 1, pierce: 99, proc: 1 });
        p.onHit = (pp, e) => dot(e, 'bleed', P.dmg * 1.2, 3, P);
        p.boomer = 1;
      }
      sfx('slash'); return; }
  }
  return false;
}
