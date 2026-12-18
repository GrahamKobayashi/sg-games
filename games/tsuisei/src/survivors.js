// 隊員の定義と技
import { G } from './state.js';
import { shoot, lob, melee, muzzle, aimDir, AIM, CAM, camBasis } from './player.js';
import { hurt, blast, buff, hasBuff, inRadius, nearest, spawnProj, heal } from './combat.js';
import { sfx } from './audio.js';
import { burst, part, ring, tracer, flashBall, explosion, smoke } from './fx.js';
import { rnd, TAU, clamp } from './util.js';
import { groundAt } from './terrain.js';

const dashTo = (P, dx, dz, speed, t, vy) => { P.dashT = t; P.dvx = dx * speed; P.dvz = dz * speed; P.dvy = vy; };
function moveDir(P) {
  const B = camBasis(); let x = P.vx, z = P.vz; const l = Math.hypot(x, z);
  if (l < 1) return { x: B.hx, z: B.hz };
  return { x: x / l, z: z / l };
}

export const SURV = {
  ranger: {
    name: '突撃兵', en: 'RANGER', model: 'ranger', hp: 110, hpLv: 33, regen: 1, dmg: 12, armor: 0,
    blurb: '万能の小銃兵。速射と貫通弾で前に出て、手榴弾で群れを崩す。迷ったらこの人。',
    skills: [
      { slot: 0, name: '二連射', g: '射', d: '素早い二連射 (100%×2)', cd: 0, rate: .32, free: 1,
        use(P, s, W) { shoot(P, W, 1, { spread: .012 }); sfx('rifle'); G.later(.08 / P.atkSpd, () => { if (P.alive) { shoot(P, W, 1, { spread: .016 }); sfx('rifle', .9, 1.05); } }); } },
      { slot: 1, name: '貫通弾', g: '貫', d: '敵を貫く強装弾 (300%)。大きく反動', cd: 3, rate: .4,
        use(P, s, W) { shoot(P, W, 3, { pierce: 1, rad: .5, col: 0x9ae0ff, tw: 2.2, tl: .2, flash: .45, force: 8, recoil: .05, proc: 1 }); sfx('heavy'); CAM.shake = Math.max(CAM.shake, .15); } },
      { slot: 2, name: '滑り込み', g: '滑', d: '進む方向へ素早く滑る。一瞬 無敵', cd: 4, noFireT: 1,
        use(P, s) { const d = moveDir(P); dashTo(P, d.x, d.z, 24, .32); P.invuln = .35; sfx('dash'); burst(P.x, P.y + .3, P.z, 12, 4, 0xd8c8a8, .4, .4, { add: false }); } },
      { slot: 3, name: '破片手榴弾', g: '榴', d: '投げた先で爆発 (700%, 11m)', cd: 5,
        use(P, s) { sfx('gl'); lob(P, { speed: 30, up: 6, grav: 30, explode: 11, dmg: P.dmg * 7, proc: 1, kind: 'gren', col: 0x8a9a5a, size: .28, trail: 0xa0a080, flat: 0, force: 10 }); } },
    ],
  },
  gren: {
    name: '擲弾兵', en: 'GRENADIER', model: 'gren', hp: 130, hpLv: 39, regen: 1, dmg: 12, armor: 20,
    blurb: '爆発物の専門家。弧を描く榴弾、仕掛ける地雷、爆風で跳び、砲撃を呼ぶ。狙いは雑でいい。',
    skills: [
      { slot: 0, name: '榴弾', g: '榴', d: '弧を描く榴弾 (220%, 4.5m)', cd: 0, rate: .62, free: 1,
        use(P) { sfx('gl'); lob(P, { speed: 46, up: 3, grav: 22, explode: 4.5, dmg: P.dmg * 2.2, proc: 1, kind: 'gren', col: 0xffa040, size: .3, trail: 0xffc080, force: 5 }); CAM.recoil += .02; } },
      { slot: 1, name: '粘着地雷', g: '雷', d: '近づいた敵で爆発する地雷 (350%, 8m)。3個まで', cd: 6, stock: 3, press: 1, rate: .3,
        use(P, s, W) {
          sfx('gl', .8);
          const p = lob(P, { speed: 26, up: 4, grav: 30, dmg: 0, kind: 'mine', col: 0xff3030, size: .35, life: 60, team: 'p' });
          p.dmgMine = P.dmg * 3.5; p.stick = true;
        } },
      { slot: 2, name: '爆風跳躍', g: '跳', d: '足元を爆破して高く跳ぶ (250%)', cd: 6,
        use(P) { blast(P.x, P.y + .3, P.z, 7, P.dmg * 2.5, P, { col: 0xffa040, force: 10 }); const d = moveDir(P); P.vy = 19; P.vx = d.x * 14; P.vz = d.z * 14; P.grounded = false; P.dashT = 0; CAM.shake = .35; } },
      { slot: 3, name: '迫撃砲撃', g: '砲', d: '狙った場所に砲弾の雨 (300%×10)', cd: 14,
        use(P) { const tx = AIM.x, tz = AIM.z; sfx('charge'); ring(tx, groundAt(G.W, tx, tz) + .3, tz, 9, 0xff4020, 1.2);
          for (let i = 0; i < 10; i++) G.later(.6 + i * .16, () => { const x = tx + rnd(-6, 6), z = tz + rnd(-6, 6), y = groundAt(G.W, x, z); tracer(x, y + 40, z, x, y, z, 0xffd080, .15, 2); blast(x, y + .5, z, 6, P.dmg * 3, P, { col: 0xff8a30, force: 6 }); CAM.shake = Math.max(CAM.shake, .12); }); } },
    ],
    animHook(P, M) { },
  },
  marks: {
    name: '狙撃兵', en: 'MARKSMAN', model: 'marks', hp: 100, hpLv: 30, regen: 1, dmg: 12, armor: 0, unlock: 'stage3',
    blurb: '遠くから一撃で仕留める。頭を撃てば必ず会心。構えて溜めれば全てを貫く徹甲弾。',
    skills: [
      { slot: 0, name: '狙い撃ち', g: '狙', d: '強力な一発 (200%)。頭に当てると会心', cd: 0, rate: .55, free: 1,
        use(P, s, W) {
          if (P.railReady) { P.railReady = false; P.skills[1].cd = Math.max(P.skills[1].cd, .1); shoot(P, W, 12, { pierce: 1, weak: 1, rad: .35, col: 0x80d0ff, tw: 3, tl: .5, flash: .7, recoil: .09, force: 20 }); sfx('snipe', 1.2); CAM.shake = .3; return; }
          shoot(P, W, 2 * (CAM.zoom > .5 ? 1.3 : 1), { weak: 1, col: 0xffe8b0, tw: 1.4, tl: .12, recoil: .03 }); sfx('snipe', .7); } },
      { slot: 1, name: '徹甲の構え', g: '構', d: '右押し続けで構える(拡大)。1秒溜めると次弾が徹甲弾 (1200%, 貫通)', cd: 5, press: 1, noFireT: 1,
        use() { return false; },
        onHold(P, s, held, dt) {
          CAM.zoomT = held ? 1 : 0;
          if (held && s.stock > 0) { s.charge = (s.charge || 0) + dt; if (s.charge >= 1 && !P.railReady) { P.railReady = true; s.stock--; s.cd = 5; sfx('charge', .8, .5); } }
          else s.charge = 0;
          if (!held && P.railReady && !P.railKeep) { /* 構えを解いても1発は残す */ }
        } },
      { slot: 2, name: '迷彩', g: '迷', d: '4秒姿を消し速く動く。次の一撃は会心', cd: 12, noFireT: 1,
        use(P) { buff(P, 'cloak', 4); buff(P, 'cloakCrit', 4.5); sfx('dash'); smoke(P.x, P.y + 1, P.z, 8, 0x8a8a8a, 1.2, 1); for (const e of G.enemies) if (e.target === P) e.lostT = 2; } },
      { slot: 3, name: '標的指示', g: '標', d: '視界の敵6体に印。印の敵は +50% ダメージ (10秒)', cd: 14,
        use(P) { const B = camBasis(); let n = 0; const list = G.enemies.filter(e => e.alive).map(e => { const dx = e.x - P.x, dy = e.y + 1 - P.y - 1.5, dz = e.z - P.z, l = Math.hypot(dx, dy, dz); return { e, l, dot: (dx * B.fx + dy * B.fy + dz * B.fz) / l }; }).filter(o => o.dot > .8 && o.l < 120).sort((a, b) => b.e.maxHp - a.e.maxHp);
          for (const o of list.slice(0, 6)) { buff(o.e, 'mark', 10); tracer(P.x, P.y + 1.5, P.z, o.e.x, o.e.y + o.e.h, o.e.z, 0xff4040, .4); n++; } sfx('charge', 1, 2); if (!n) return false; } },
    ],
  },
  vang: {
    name: '斬り込み', en: 'VANGUARD', model: 'vang', hp: 110, hpLv: 33, regen: 1, dmg: 12, armor: 20, unlock: 'stage5',
    blurb: '光る刃で群れの中へ。突進は当てれば続けて出せる。千刃の間は無敵。上手いほど強い。',
    skills: [
      { slot: 0, name: '三段斬り', g: '斬', d: '三段の連撃 (130%, 130%, 260%)', cd: 0, rate: .36, free: 1,
        use(P, s) { s.combo = ((G.t - (s.lastT || 0)) < .9 ? (s.combo || 0) + 1 : 0) % 3; s.lastT = G.t; const c = s.combo; const coef = c === 2 ? 2.6 : 1.3;
          const d = { x: Math.sin(P.yaw), z: Math.cos(P.yaw) }; if (P.grounded) { P.vx += d.x * 4; P.vz += d.z * 4; }
          const n = melee(P, c === 2 ? 4.2 : 3.6, c === 2 ? 1.4 : 1.1, coef, { col: 0x60ffe0, force: c === 2 ? 9 : 3 }); sfx('slash', 1, 1 + c * .15);
          slashFx(P, c); if (n) CAM.shake = Math.max(CAM.shake, .05 + c * .04); } },
      { slot: 1, name: '斬り上げ', g: '昇', d: '敵ごと斬り上げる (550%)', cd: 3,
        use(P) { const n = melee(P, 4, 1.3, 5.5, { launch: 12, col: 0x60ffe0, up: .8 }); P.vy = 13; P.grounded = false; sfx('slash', 1, .8); slashFx(P, 3); if (n) CAM.shake = .2; } },
      { slot: 2, name: '迅雷', g: '迅', d: '前へ突進し通り道を斬る (300%)。当てると1秒以内にもう2回', cd: 5, noFireT: 1,
        use(P, s) { const B = camBasis(); dashTo(P, B.fx / Math.hypot(B.fx, B.fz), B.fz / Math.hypot(B.fx, B.fz), 42, .28, clamp(B.fy * 30, -6, 10)); P.invuln = .32; sfx('dash'); sfx('slash');
          const hitSet = new Set(); P.dashHit = hitSet;
          const t0 = G.t; const tick = () => { if (G.t - t0 > .3 || !P.alive) return; for (const e of inRadius(P.x, P.y + 1, P.z, 3, 'e')) if (!hitSet.has(e)) { hitSet.add(e); hurt(e, { dmg: P.dmg * 3, src: P, proc: 1, kind: 'melee' }); burst(e.x, e.y + 1, e.z, 10, 7, 0x60ffe0, .3, .25); } G.later(.03, tick); }; tick();
          if (s.bonus) s.bonus = 0;
          P.onDashEnd = () => { if (hitSet.size && (s.chain || 0) < 2) { s.chain = (s.chain || 0) + 1; s.stock++; s.bonus = 1; G.later(1, () => { if (s.bonus) { s.bonus = 0; s.stock = Math.max(0, s.stock - 1); } s.chain = 0; }); } else s.chain = 0; };
          for (let i = 0; i < 8; i++) part(P.x, P.y + 1, P.z, -B.fx * 10, 0, -B.fz * 10, .3, .5, 0x60ffe0); } },
      { slot: 3, name: '千刃', g: '千', d: '近くの敵の間を跳び回り斬り刻む (110%×8)。その間 無敵', cd: 7,
        use(P) {
          const first = nearest(AIM.x, AIM.y, AIM.z, 'e', 12) || nearest(P.x, P.y + 1, P.z, 'e', 22); if (!first) return false;
          const ox = P.x, oy = P.y, oz = P.z; P.invuln = 1.6; P.hidden = true; sfx('dash');
          for (let i = 0; i < 8; i++) G.later(i * .14, () => {
            const ts = inRadius(first.x, first.y, first.z, 14, 'e'); const e = ts.length ? ts[i % ts.length] : null; if (!e) return;
            tracer(P.x, P.y + 1, P.z, e.x, e.y + 1, e.z, 0x60ffe0, .25, 2); P.x = e.x + rnd(-1.5, 1.5); P.z = e.z + rnd(-1.5, 1.5); P.y = Math.max(P.y, e.y);
            hurt(e, { dmg: P.dmg * 1.1, src: P, proc: 1, kind: 'melee' }); burst(e.x, e.y + 1, e.z, 12, 8, 0x60ffe0, .3, .25); sfx('slash', .8, 1 + i * .05);
          });
          G.later(8 * .14 + .05, () => { P.hidden = false; P.vy = 4; });
        } },
    ],
  },
  eng: {
    name: '工兵', en: 'ENGINEER', model: 'eng', hp: 130, hpLv: 39, regen: 1, dmg: 12, armor: 0, unlock: 'items30',
    blurb: '砲台を据えて戦場を作る。砲台は品目を全て受け継ぐ。地雷と防護壁で守りを固める。',
    skills: [
      { slot: 0, name: '釘打ち銃', g: '釘', d: '速射の釘 (70%)', cd: 0, rate: .12, free: 1,
        use(P, s, W) { shoot(P, W, .7, { spread: .02, col: 0xa0ffb0, proc: .6, tl: .05 }); sfx('rifle', .5, 1.4); } },
      { slot: 1, name: '圧力地雷', g: '雷', d: '近づいた敵で爆発する地雷 (300%, 8m)。4個まで', cd: 8, stock: 4, press: 1, rate: .25,
        use(P) { sfx('gl', .7); const p = lob(P, { speed: 22, up: 4, grav: 30, dmg: 0, kind: 'mine', col: 0x40ff80, size: .35, life: 60 }); p.dmgMine = P.dmg * 3; p.stick = true; } },
      { slot: 2, name: '防護壁', g: '壁', d: '8秒間 中の味方の装甲 +100、敵弾を消す', cd: 15, noFireT: 1,
        use(P) { G.zones.push({ x: P.x, y: P.y, z: P.z, r: 8, t: 8, tick: 0, dps: 0, team: 'e', kind: 'dome', col: 0x60ffa0 }); G.spawnDome(P.x, P.y, P.z, 8, 8); sfx('shield'); } },
      { slot: 3, name: '自律砲台', g: '台', d: '品目を受け継ぐ砲台を置く (2基まで)', cd: 30, stock: 2,
        use(P) { const d = { x: Math.sin(P.yaw), z: Math.cos(P.yaw) }; const x = P.x + d.x * 2.5, z = P.z + d.z * 2.5; G.spawnTurret(x, groundAt(G.W, x, z), z); sfx('drone'); } },
    ],
  },
};
function slashFx(P, c) {
  const n = 10, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), rx = -fz, rz = fx;
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - .5) * 2.2 * (c % 2 ? -1 : 1), r = 2.6;
    const x = P.x + (fx * Math.cos(a) + rx * Math.sin(a)) * r, z = P.z + (fz * Math.cos(a) + rz * Math.sin(a)) * r;
    part(x, P.y + 1 + (c === 3 ? i * .2 : (i / n - .5) * .6), z, 0, 0, 0, .18, .55, 0x60ffe0);
  }
}
export const SURV_ORDER = ['ranger', 'gren', 'marks', 'vang', 'eng'];
export const UNLOCK_TEXT = { stage3: '第3の地に着く', stage5: '一巡(5つの地)を越える', items30: '1回の旅で品目を30個集める' };
