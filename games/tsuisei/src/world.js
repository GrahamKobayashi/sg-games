// 調べる物・落ちている物・味方・転送門
import * as THREE from 'three';
import { G, RAR } from './state.js';
import { ITEMS, EQUIP, byRar } from './items.js';
import { rnd, rint, pick, wpick, R, TAU, clamp } from './util.js';
import { groundAt, isAbyss, addObs } from './terrain.js';
import { part as mpart, mat, buildEnemy } from './models.js';
import { giveItem, itemCount, addXp, calcStats } from './player.js';
import { hurt, heal, nearest, inRadius, buff, hasBuff, units, spawnProj, tickStatus, cnt, ELITES } from './combat.js';
import { spawnEnemy, spawnBoss, ETYPES, BOSS_BY_STAGE, DIR } from './enemies.js';
import { sfx } from './audio.js';
import { burst, part, ring, tracer, flashBall, explosion } from './fx.js';

let scene;
export function setWorldScene(s) { scene = s; }
const piv = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const costOf = (base) => Math.round(base * Math.pow(G.coeff, 1.25));

// ---- 品目アイコン(キャンバス) ----
const iconCache = {};
export function itemIcon(id, size = 64, equip = false) {
  const key = id + size + equip;
  if (iconCache[key]) return iconCache[key];
  const d = equip ? EQUIP[id] : ITEMS[id], r = equip ? RAR.o : RAR[d.r];
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), s = size;
  const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, r.dark); g.addColorStop(1, '#101014');
  x.fillStyle = g; rr(x, 2, 2, s - 4, s - 4, s * .16); x.fill();
  x.lineWidth = Math.max(2, s * .05); x.strokeStyle = r.col; rr(x, 2, 2, s - 4, s - 4, s * .16); x.stroke();
  // 形の飾り: タグで違う
  x.globalAlpha = .25; x.fillStyle = r.col;
  const tag = equip ? 'eq' : d.tag;
  if (tag === 'dmg') { x.beginPath(); x.moveTo(s * .5, s * .12); x.lineTo(s * .88, s * .5); x.lineTo(s * .5, s * .88); x.lineTo(s * .12, s * .5); x.fill(); }
  else if (tag === 'heal') { x.fillRect(s * .4, s * .15, s * .2, s * .7); x.fillRect(s * .15, s * .4, s * .7, s * .2); }
  else if (tag === 'util') { x.beginPath(); x.arc(s * .5, s * .5, s * .34, 0, TAU); x.fill(); }
  else { x.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; x.lineTo(s * .5 + Math.cos(a) * s * .36, s * .5 + Math.sin(a) * s * .36); } x.fill(); }
  x.globalAlpha = 1;
  x.font = `800 ${Math.round(s * .56)}px "Shippori Mincho B1", serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#000'; x.fillText(d.g, s * .5 + 1, s * .53 + 2);
  x.fillStyle = r.col === '#e8e8e8' ? '#ffffff' : r.col; x.fillText(d.g, s * .5, s * .53);
  return iconCache[key] = c;
  function rr(x, a, b, w, h, q) { x.beginPath(); x.moveTo(a + q, b); x.arcTo(a + w, b, a + w, b + h, q); x.arcTo(a + w, b + h, a, b + h, q); x.arcTo(a, b + h, a, b, q); x.arcTo(a, b, a + w, b, q); x.closePath(); }
}
export function clearIconCache() { for (const k in iconCache) delete iconCache[k]; }
const texCache = {};
function iconTex(id, equip) { const k = id + equip; if (!texCache[k]) { texCache[k] = new THREE.CanvasTexture(itemIcon(id, 128, equip)); texCache[k].colorSpace = THREE.SRGBColorSpace; } return texCache[k]; }

// ---- 品目の抽選 ----
export function rollRarity(w = { w: 79, g: 20, r: 1 }) { const ks = Object.keys(w); return wpick(ks, k => w[k]); }
export function rollItem(r) { const l = byRar(r).filter(k => !ITEMS[k].boss); return pick(l); }
export function rollEquip() { return pick(Object.keys(EQUIP).filter(k => !EQUIP[k].asp)); }

// ---- 落ちている物 ----
export function dropItem(x, y, z, id, o = {}) {
  const equip = !!o.equip;
  const col = new THREE.Color(equip ? RAR.o.col : RAR[ITEMS[id].r].col);
  const p = { kind: 'item', id, equip, x, y, z, vx: o.vx ?? rnd(-3, 3), vy: o.vy ?? 12, vz: o.vz ?? rnd(-3, 3), t: 0, landed: false, col };
  if (!G.sim && scene) {
    const g = new THREE.Group();
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(.35, 0), new THREE.MeshBasicMaterial({ color: col }));
    g.add(orb);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(id, equip), depthTest: true, transparent: true }));
    sp.scale.setScalar(.9); sp.position.y = .95; g.add(sp);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.12, .3, 8, 8, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false }));
    beam.position.y = 4; g.add(beam);
    p.mesh = g; p.orb = orb; scene.add(g);
  }
  G.pickups.push(p);
  return p;
}
function addPickup(kind, x, y, z, v, col) {
  const p = { kind, v, x, y, z, vx: rnd(-2, 2), vy: 6, vz: rnd(-2, 2), t: 0, landed: false };
  if (!G.sim && scene) {
    const m = new THREE.Mesh(kind === 'lunar' ? new THREE.OctahedronGeometry(.22, 0) : new THREE.SphereGeometry(kind === 'gold' ? .3 : .28, 10, 6), new THREE.MeshBasicMaterial({ color: col }));
    p.mesh = m; scene.add(m);
  }
  G.pickups.push(p);
}
export function spawnOrb(x, y, z, amt) { addPickup('heal', x, y, z, amt, 0x60ff80); }
export function spawnAmmo(x, y, z) { addPickup('ammo', x, y, z, 0, 0xffe060); }
export function spawnGoldBag(x, y, z, v) { addPickup('gold', x, y, z, v, 0xffd040); }
export function spawnLunar(x, y, z) { addPickup('lunar', x, y, z, 1, 0x6ab4ff); }
export function updatePickups(dt, P, W) {
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const p = G.pickups[i];
    p.t += dt;
    if (!p.landed) {
      p.vy -= 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const g = (p.kind === 'item' ? W.h(p.x, p.z) : groundAt(W, p.x, p.z, p.y + 1)) + (p.kind === 'item' ? .9 : .4);
      if (p.y <= g && p.vy < 0) { p.y = g; p.landed = true; if (p.kind === 'item') sfx('land', .5);
        // 届かない所(奈落・溶岩・水の底)に落ちたら隊員の近くへ
        if (p.kind === 'item' && (isAbyss(W, p.x, p.z) || g - .9 < W.waterY - .5 || (W.lava && g - .9 < W.waterY + .3))) { p.x = P.x + rnd(-1.5, 1.5); p.z = P.z + rnd(-1.5, 1.5); p.y = P.y + 4; p.vy = 4; p.vx = p.vz = 0; p.landed = false; }
      }
    }
    if (p.y < -40) { const s = W.start; p.x = P.x; p.z = P.z; p.y = P.y + 3; p.vy = 0; p.landed = false; }
    const d = Math.hypot(P.x - p.x, P.y + 1 - p.y, P.z - p.z);
    // 小さい物は吸い寄せる
    if (p.kind !== 'item' && d < 6 && P.alive && p.t > .4) { const k = Math.min(1, dt * 8); p.x += (P.x - p.x) * k; p.y += (P.y + 1 - p.y) * k; p.z += (P.z - p.z) * k; }
    let take = P.alive && d < (p.kind === 'item' ? 1.7 : 1.2) && p.t > (p.kind === 'item' ? .5 : .3);
    if (take) {
      if (p.kind === 'item') {
        if (p.equip) { const old = P.equip; P.equip = p.id; P.equipStock = 1 + cnt(P, 'fuelcell'); P.equipCd = 0; if (old) { dropItem(p.x, p.y, p.z, old, { equip: true, vy: 8 }); G.pickups[G.pickups.length - 1].t = -1.2; } G.onPickup && G.onPickup(p.id, true); sfx('equip'); }
        else { giveItem(P, p.id); G.stats.items++; G.onPickup && G.onPickup(p.id, false); sfx(ITEMS[p.id].r === 'r' || ITEMS[p.id].r === 'y' ? 'rare' : 'item'); }
        burst(p.x, p.y, p.z, 16, 5, p.col.getHex(), .5, .3);
      } else if (p.kind === 'heal') heal(P, p.v);
      else if (p.kind === 'ammo') { for (const s of P.skills) { s.stock = s.max; s.cd = 0; } sfx('item', .6, 1.4); }
      else if (p.kind === 'gold') addGold(p.v);
      else if (p.kind === 'lunar') { G.lunar++; G.meta.lunar = (G.meta.lunar || 0) + 1; G.saveMeta(); sfx('rare', .6); G.toast('月貨 +1', '#6ab4ff'); }
      if (p.mesh) scene.remove(p.mesh);
      G.pickups.splice(i, 1);
      continue;
    }
    if (p.mesh) {
      p.mesh.position.set(p.x, p.y + (p.landed ? Math.sin(p.t * 2.5) * .15 : 0), p.z);
      if (p.orb) { p.orb.rotation.y = p.t * 2; }
    }
  }
}
export function addGold(v, silent) {
  v = Math.round(v); if (!v) return;
  G.gold = Math.max(0, G.gold + v);
  if (v > 0) { G.stats.gold += v; if (!silent) sfx('gold', .5, 1 + Math.min(.6, v / 200)); }
  if (G.onGold) G.onGold(v);
}

// ---- 調べる物 ----
const DEF = {
  chest: { name: '小箱', verb: '開ける', base: 25 },
  big: { name: '大箱', verb: '開ける', base: 50 },
  legend: { name: '金庫', verb: '開ける', base: 400 },
  eqbox: { name: '装置箱', verb: '開ける', base: 25 },
  shop: { name: '三択台', verb: '買う', base: 25 },
  print: { name: '鋳造機', verb: '鋳造する', base: 0 },
  drone: { name: '壊れた無人機', verb: '修理する', base: 40 },
  turret: { name: '壊れた砲台', verb: '修理する', base: 35 },
  chance: { name: '運試しの祠', verb: '祈る', base: 17 },
  combat: { name: '戦の祠', verb: '祈る', base: 0 },
  blood: { name: '血の祠', verb: '血を捧げる', base: 0 },
  mountain: { name: '山の祠', verb: '挑む', base: 0 },
  lunar: { name: '月の殻', verb: '開ける', base: 0 },
  barrel: { name: '樽', verb: '開ける', base: 0 },
  tp: { name: '転送門', verb: '起動する', base: 0 },
  portal: { name: '星核への裂け目', verb: '入る', base: 0 },
};
export function costText(o) {
  if (o.type === 'blood') return '体力50%';
  if (o.type === 'lunar') return '月貨1';
  if (o.type === 'print') return ITEMS[o.item].r === 'w' ? '常1つ' : ITEMS[o.item].r === 'g' ? '良1つ' : '稀1つ';
  if (o.cost > 0) return '$' + o.cost;
  return '';
}
export function interPrompt(o) {
  const D = DEF[o.type];
  if (o.type === 'tp') return o.tp.state === 'idle' ? '転送門を起動する' : o.tp.state === 'done' ? (G.stage % 5 === 4 ? '転送門で次の巡りへ' : '転送門で次の地へ') : '';
  if (o.type === 'shop') return D.verb + ': ' + ITEMS[o.item].name;
  if (o.type === 'print') return D.verb + ': ' + ITEMS[o.item].name;
  return D.name + 'を' + D.verb;
}
function mkGroup(x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); return g; }
function buildInter(o) {
  if (G.sim || !scene) return;
  const g = mkGroup(o.x, o.y, o.z); o.mesh = g; g.rotation.y = o.yaw || 0;
  const P = (k, a, c, p, r, e) => mpart(g, k, a, c, p, r, e);
  switch (o.type) {
    case 'chest': P('box', [1.3, .7, .9], 0x8a6a3a, [0, .35, 0]); o.lid = piv(g, 0, .7, -.45); mpart(o.lid, 'box', [1.36, .26, .96], 0xa88040, [0, .1, .45]); P('box', [.18, .22, .05], 0xffd060, [0, .6, .46], 0, 1); break;
    case 'big': P('box', [2, 1.1, 1.3], 0x4a6a3a, [0, .55, 0]); o.lid = piv(g, 0, 1.1, -.65); mpart(o.lid, 'box', [2.06, .36, 1.36], 0x5a8a40, [0, .14, .65]); P('box', [.3, .3, .05], 0x80ff60, [0, .9, .66], 0, 1); break;
    case 'legend': P('box', [2.2, 1.6, 1.6], 0x5a2a2a, [0, .8, 0]); o.lid = piv(g, 0, 1.6, -.8); mpart(o.lid, 'box', [2.26, .5, 1.66], 0x8a3030, [0, .2, .8]); P('tor', [.4, .08, 16], 0xff5050, [0, .9, .82], [0, 0, 0], 1); break;
    case 'eqbox': P('cyl', [.6, .6, 1.4, 10], 0xd87a2a, [0, .7, 0]); P('tor', [.62, .06, 16], 0x202020, [0, .4, 0], [Math.PI / 2, 0, 0]); P('tor', [.62, .06, 16], 0x202020, [0, 1, 0], [Math.PI / 2, 0, 0]); P('box', [.5, .1, .05], 0xffa040, [0, .7, .6], 0, 1); break;
    case 'shop': { P('box', [.8, 1.2, .6], 0x3a4a5a, [0, .6, 0]); P('box', [.7, .5, .05], 0x80d0ff, [0, 1.25, .2], [-.3, 0, 0], 1);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(o.item, false) })); sp.scale.setScalar(.9); sp.position.y = 2.1; g.add(sp); o.sprite = sp; break; }
    case 'print': { P('box', [1.8, 1.8, 1.4], 0x5a5a62, [0, .9, 0]); P('box', [1.2, .8, .05], 0x101014, [0, 1.1, .71]); P('cyl', [.3, .3, .5, 8], 0x8a8a92, [0, 2, 0]);
      const col = RAR[ITEMS[o.item].r].col; P('box', [1.9, .08, 1.5], new THREE.Color(col).getHex(), [0, 1.82, 0], 0, 1);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(o.item, false) })); sp.scale.setScalar(.8); sp.position.set(0, 1.1, .75); g.add(sp); break; }
    case 'drone': P('box', [.9, .3, .9], 0x6a6a70, [0, .2, 0], [.2, 0, .3]); P('cyl', [.08, .08, .6, 5], 0x303030, [.3, .3, .3], [0, 0, 1.3]); P('box', [.2, .1, .05], 0x404040, [0, .3, .46]); break;
    case 'turret': P('cyl', [.5, .6, .5, 8], 0x5a5a5a, [0, .25, 0]); P('box', [.5, .5, .8], 0x6a6a6a, [0, .7, 0], [.4, 0, 0]); P('cyl', [.07, .07, .8, 5], 0x303030, [0, .7, .5], [Math.PI / 2 + .4, 0, 0]); break;
    case 'chance': P('box', [1.4, .5, 1.4], 0x8a8a7a, [0, .25, 0]); P('box', [.4, 2, .4], 0x9a9a8a, [0, 1.4, 0]); P('oct', [.4], 0x60ff90, [0, 2.7, 0], [0, 0, 0], 1); break;
    case 'combat': P('box', [1.4, .5, 1.4], 0x7a6a6a, [0, .25, 0]); P('cone', [.6, 2.4, 4], 0x8a6a6a, [0, 1.7, 0]); P('oct', [.35], 0xff6040, [0, 3.1, 0], [0, 0, 0], 1); break;
    case 'blood': P('box', [1.4, .5, 1.4], 0x6a5a5a, [0, .25, 0]); P('box', [.5, 1.6, .5], 0x7a4a4a, [0, 1.3, 0]); P('sph', [.35, 1], 0xff2030, [0, 2.4, 0], [0, 0, 0], 1); break;
    case 'mountain': P('cone', [1.4, 2.6, 5], 0x6a7a8a, [0, 1.3, 0]); P('oct', [.4], 0x80c0ff, [0, 2.9, 0], [0, 0, 0], 1); break;
    case 'lunar': P('sph', [.8, 1], 0x2a3a6a, [0, .8, 0]); P('tor', [.9, .06, 16], 0x6ab4ff, [0, .8, 0], [Math.PI / 2, 0, 0], 1); break;
    case 'barrel': P('cyl', [.45, .5, 1.1, 8], 0x6a5a3a, [0, .55, 0]); P('tor', [.47, .04, 12], 0xffd040, [0, .55, 0], [Math.PI / 2, 0, 0], 1); break;
    case 'portal': P('tor', [3, .3, 32], 0xb080ff, [0, 3.4, 0], [0, 0, 0], 1); { const m = P('cyl', [2.8, 2.8, .1, 32], 0x6030a0, [0, 3.4, 0], [Math.PI / 2, 0, 0], 1); m.material = new THREE.MeshBasicMaterial({ color: 0x6030a0, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); o.swirl = m; } break;
  }
  if (o.cost > 0 || o.type === 'blood' || o.type === 'print') o.label = true;
}
export function addInter(type, x, z, o = {}) {
  const W = G.W;
  const y = groundAt(W, x, z);
  const it = Object.assign({ type, x, y, z, yaw: rnd(TAU), used: false, cost: DEF[type].base ? costOf(DEF[type].base) : 0, uses: 0 }, o);
  if (type === 'chance') it.cost = costOf(17);
  // 体や弾が抜けないよう当たりを置く(上に乗れる)
  const OB = { chest: [.75, .75], big: [1.15, 1.15], legend: [1.3, 1.6], eqbox: [.65, 1.4], shop: [.5, 1.3], print: [1.1, 1.85], chance: [.8, 2.9], combat: [.8, 3.2], blood: [.8, 2.6], mountain: [1.1, 2.4], lunar: [.85, 1.6], barrel: [.5, 1.1] };
  const ob = OB[type]; if (ob) addObs(W, { x, z, r: ob[0], bot: y - 2, top: y + ob[1], inter: 1 });
  buildInter(it);
  G.inter.push(it);
  return it;
}
export function populate(W, rnd2) {
  const T = W.T;
  if (T.arena) return;
  const spots = [];
  const take = (minFromStart = 15) => { for (let k = 0; k < 60; k++) { const s = W.randSpot(); if (!s) return null; if (Math.hypot(s.x - W.start.x, s.z - W.start.z) < minFromStart) continue; if (Math.hypot(s.x - W.tpPos.x, s.z - W.tpPos.z) < 16) continue; if (spots.some(q => Math.hypot(q.x - s.x, q.z - s.z) < 7)) continue; if (groundAt(W, s.x, s.z) > W.h(s.x, s.z) + .2 || groundAt(W, s.x + 1.5, s.z) > W.h(s.x + 1.5, s.z) + .2 || groundAt(W, s.x - 1.5, s.z) > W.h(s.x - 1.5, s.z) + .2) continue; spots.push(s); return s; } return null; };
  const add = (type, n, o) => { for (let i = 0; i < n; i++) { const s = take(); if (s) addInter(type, s.x, s.z, typeof o === 'function' ? o() : o); } };
  const st = G.stage;
  add('chest', 10 + Math.min(3, st));
  add('big', 2 + (R() < .5 ? 1 : 0));
  if (R() < .2 + st * .04) add('legend', 1);
  add('eqbox', 2);
  add('barrel', 7);
  add('drone', 2); add('turret', 1);
  add('chance', 2); add('combat', 1); add('blood', R() < .6 ? 1 : 0); add('mountain', 1);
  if (R() < .35) add('lunar', 1);
  // 三択台(3つ並び)
  for (let k = 0; k < 2; k++) { const s = take(); if (!s) continue; const r = R() < .25 ? 'g' : 'w'; const grp = { done: false }; for (let i = 0; i < 3; i++) { const x = s.x + (i - 1) * 2.4, z = s.z; addInter('shop', x, z, { item: rollItem(r), grp, yaw: 0, cost: costOf(r === 'g' ? 50 : 25) }); } }
  // 鋳造機
  for (let k = 0; k < (st > 0 ? 2 : 1); k++) { const s = take(25); if (s) addInter('print', s.x, s.z, { item: rollItem(R() < .2 + st * .05 ? 'g' : R() < .03 ? 'r' : 'w') }); }
}
// ---- 調べた ----
export function interact(o) {
  const P = G.P;
  if (o.used) return;
  const pay = (c) => { if (G.gold < c) { sfx('deny'); G.toast('お金が足りない', '#ff7070'); return false; } addGold(-c, true); return true; };
  const pop = (id, eq) => { const a = R() * TAU; dropItem(o.x, o.y + 1.2, o.z, id, { equip: eq, vx: Math.cos(a) * 2.5, vz: Math.sin(a) * 2.5, vy: 11 }); };
  const openLid = () => { if (o.lid) o.lid.rotation.x = -1.9; burst(o.x, o.y + 1, o.z, 20, 6, 0xffe090, .6, .3, { up: 2 }); sfx('chest'); G.stats.chests++; if (P.items.fireworks) fireworks(o, 4 + 4 * P.items.fireworks); };
  switch (o.type) {
    case 'chest': if (!pay(o.cost)) return; o.used = true; openLid(); pop(rollItem(rollRarity({ w: 79, g: 20, r: 1 }))); break;
    case 'big': if (!pay(o.cost)) return; o.used = true; openLid(); pop(rollItem(rollRarity({ g: 80, r: 20 }))); break;
    case 'legend': if (!pay(o.cost)) return; o.used = true; openLid(); pop(rollItem('r')); break;
    case 'eqbox': if (!pay(o.cost)) return; o.used = true; openLid(); pop(rollEquip(), true); break;
    case 'barrel': o.used = true; addGold(costOf(8) * rnd(.8, 1.3)); addXp(P, 4 * G.coeff); burst(o.x, o.y + 1, o.z, 14, 5, 0xffd040, .5, .25); sfx('gold'); if (o.mesh) o.mesh.scale.set(1.2, .4, 1.2); break;
    case 'shop': if (o.grp.done) return; if (!pay(o.cost)) return; o.grp.done = true; o.used = true; sfx('chest'); pop(o.item); for (const q of G.inter) if (q.grp === o.grp) { q.used = true; if (q.sprite) q.sprite.visible = false; } break;
    case 'print': {
      const r = ITEMS[o.item].r; const have = P.itemOrder.filter(k => ITEMS[k] && ITEMS[k].r === r && k !== o.item && P.items[k] > 0);
      if (!have.length) { sfx('deny'); G.toast('差し出せる' + RAR[r].name + 'の品目がない', '#ff7070'); return; }
      const give = pick(have); giveItem(P, give, -1); G.toast(ITEMS[give].name + ' を溶かした', '#c8c8d0'); sfx('chest'); pop(o.item);
      o.uses++; break; }
    case 'drone': if (!pay(o.cost)) return; o.used = true; if (o.mesh) scene.remove(o.mesh); spawnDrone(o.x, o.y + 2, o.z, pick(['gun', 'gun', 'heal', 'missile'])); sfx('drone'); break;
    case 'turret': if (!pay(o.cost)) return; o.used = true; if (o.mesh) scene.remove(o.mesh); spawnTurret(o.x, o.y, o.z, false); sfx('drone'); break;
    case 'chance': {
      if (!pay(o.cost)) return; o.uses++;
      const win = R() < .45 + (P.luck > 0 ? .1 : 0);
      if (win) { o.wins = (o.wins || 0) + 1; sfx('shrine'); const r = rollRarity({ w: 36, g: 9, r: 1, eq: 4 }); if (r === 'eq') pop(rollEquip(), true); else pop(rollItem(r)); if (o.wins >= 2) o.used = true; }
      else { sfx('deny'); G.toast('何も起きなかった', '#c8c8d0'); burst(o.x, o.y + 2.7, o.z, 8, 3, 0x888888, .5, .3); }
      o.cost = Math.round(o.cost * 1.5); break; }
    case 'combat': {
      o.used = true; sfx('shrine'); G.toast('戦の祠: 敵が来る', '#ff8060');
      const credits = 100 * G.coeff; const kind = pick(['golem', 'beetle', 'spitter', 'crawler']); const D = ETYPES[kind]; const n = clamp(Math.floor(credits / D.cost), 1, 8);
      for (let i = 0; i < n; i++) { const a = rnd(TAU); spawnEnemy(kind, o.x + Math.cos(a) * 10, o.z + Math.sin(a) * 10, { bonus: 2 }).bonus = 2; }
      break; }
    case 'blood': {
      if (P.hp < P.maxHp * .55) { sfx('deny'); G.toast('体力が足りない', '#ff7070'); return; }
      P.hp -= P.maxHp * .5; P.lastHurt = G.t; addGold(costOf(25) * (1 + o.uses * .5)); sfx('shrine'); burst(o.x, o.y + 2.4, o.z, 20, 5, 0xff2030, .6, .3); o.uses++; if (o.uses >= 3) o.used = true; break; }
    case 'mountain': o.used = true; G.mountain = (G.mountain || 0) + 1; sfx('shrine'); G.toast('山の祠: 主が強くなり 戦利品が増える', '#80c0ff'); break;
    case 'lunar': if (G.lunar < 1) { sfx('deny'); G.toast('月貨が足りない', '#ff7070'); return; } G.lunar--; G.meta.lunar = Math.max(0, (G.meta.lunar || 0) - 1); G.saveMeta(); o.used = true; pop(rollItem('b')); sfx('rare'); break;
    case 'tp': G.useTeleporter(); return;
    case 'portal': G.enterFinal(); return;
  }
  if (o.used && o.mesh && o.type !== 'barrel' && !o.lid) { o.mesh.traverse(m => { if (m.isMesh && m.material && m.material.isMeshBasicMaterial) m.visible = false; }); }
}
function fireworks(o, n) {
  for (let i = 0; i < n; i++) G.later(i * .07, () => { const P = G.P; const tg = nearest(o.x, o.y, o.z, 'e', 60); G.spawnProj({ x: o.x, y: o.y + 1.5, z: o.z, vx: rnd(-3, 3), vy: 20, vz: rnd(-3, 3), speed: 30, homing: 3, target: tg, seek: 1, team: 'p', src: P, dmg: P.dmg * 3, life: 3, kind: 'missile', col: [0xff60a0, 0x60ffa0, 0x60a0ff, 0xffe060][i % 4], size: .2, trail: [0xff60a0, 0x60ffa0, 0x60a0ff, 0xffe060][i % 4], explode: 2.5, proc: .2 }); });
}
// ---- 味方 ----
export function spawnDrone(x, y, z, type = 'gun', life = 0) {
  const P = G.P;
  const a = { ally: 1, kind: 'drone', dtype: type, team: 'p', alive: true, x, y, z, vx: 0, vy: 0, vz: 0, r: .5, h: .6, hp: 150 * (1 + .3 * (P.level - 1)), maxHp: 150 * (1 + .3 * (P.level - 1)), dmg: P.dmg, armor: 0, buffs: {}, dots: [], cd: 0, t: rnd(10), life, targetable: true, crit: 1 };
  if (!G.sim && scene) {
    const g = new THREE.Group(); const c = type === 'heal' ? 0x60ff90 : type === 'missile' ? 0xffa040 : 0xd0d0d8;
    mpart(g, 'box', [.8, .25, .8], 0x6a6a70, [0, 0, 0]); mpart(g, 'box', [.3, .12, .05], c, [0, .05, .41], 0, 1);
    for (const [dx, dz] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) mpart(g, 'cyl', [.22, .22, .03, 10], 0x303030, [dx, .18, dz]);
    if (type !== 'heal') mpart(g, 'cyl', [.05, .05, .5, 5], 0x202020, [0, -.15, .3], [Math.PI / 2, 0, 0]);
    a.mesh = g; scene.add(g);
  }
  G.allies.push(a); return a;
}
export function spawnTurret(x, y, z, eng = true) {
  const P = G.P;
  const hp = (eng ? 130 : 200) * (1 + .3 * (P.level - 1));
  const a = { ally: 1, kind: 'turret', eng, team: 'p', alive: true, x, y, z, vx: 0, vy: 0, vz: 0, r: .6, h: 1.2, hp, maxHp: hp, dmg: P.dmg, armor: 20, buffs: {}, dots: [], cd: 0, t: 0, items: eng ? P.items : null, crit: eng ? P.crit : 1, yaw: 0, targetable: true, luck: eng ? P.luck : 0 };
  if (eng) { const mine = G.allies.filter(q => q.alive && q.kind === 'turret' && q.eng); if (mine.length >= 2) { mine[0].alive = false; } }
  if (!G.sim && scene) {
    const g = new THREE.Group(); mpart(g, 'cyl', [.5, .6, .4, 8], eng ? 0xf0c030 : 0x7a7a7a, [0, .2, 0]); const head = new THREE.Group(); head.position.y = .8; g.add(head);
    mpart(head, 'box', [.6, .45, .7], eng ? 0xd8a820 : 0x6a6a6a, [0, 0, 0]); mpart(head, 'cyl', [.07, .07, .9, 6], 0x202020, [.12, 0, .5], [Math.PI / 2, 0, 0]); mpart(head, 'cyl', [.07, .07, .9, 6], 0x202020, [-.12, 0, .5], [Math.PI / 2, 0, 0]); mpart(head, 'box', [.3, .08, .05], 0x40ff80, [0, .12, .36], 0, 1);
    a.mesh = g; a.head = head; g.position.set(x, y, z); scene.add(g);
  }
  G.allies.push(a); return a;
}
export function spawnGuard() {
  const P = G.P;
  const a = { ally: 1, kind: 'guard', team: 'p', alive: true, x: P.x + rnd(-3, 3), y: P.y, z: P.z + rnd(-3, 3), vx: 0, vy: 0, vz: 0, r: .85, h: 1.5, hp: 480 * (1 + .3 * (P.level - 1)), maxHp: 480 * (1 + .3 * (P.level - 1)), dmg: P.dmg * 1.5, armor: 30, buffs: {}, dots: [], cd: 0, t: 0, yaw: 0, targetable: true, crit: 1, guard: 1 };
  if (!G.sim && scene) { const M = buildEnemy('beetle', 0x60ffa0, 0xd8c060); a.M = M; scene.add(M.root); }
  G.allies.push(a); return a;
}
export function updateAllies(dt, P, W) {
  for (let i = G.allies.length - 1; i >= 0; i--) {
    const a = G.allies[i];
    a.t += dt;
    if (a.alive) tickStatus(a, dt);
    if (a.life) { a.life -= dt; if (a.life <= 0) a.alive = false; }
    if (!a.alive) { if (a.mesh) scene.remove(a.mesh); if (a.M) scene.remove(a.M.root); explosion(a.x, a.y + .5, a.z, 2, 0xffa040); G.allies.splice(i, 1); if (a.guard) G.guardLost = true; continue; }
    a.hp = Math.min(a.maxHp, a.hp + a.maxHp * .01 * dt);
    a.dmg = P.dmg; if (a.eng) { a.crit = P.crit; a.luck = P.luck; }
    a.cd -= dt;
    if (a.kind === 'drone') {
      const idx = G.allies.filter(q => q.kind === 'drone').indexOf(a);
      const ang = a.t * .6 + idx * 1.7, tx = P.x + Math.cos(ang) * 3, tz = P.z + Math.sin(ang) * 3, ty = P.y + 3 + Math.sin(a.t * 2 + idx) * .4;
      a.vx += ((tx - a.x) * 3 - a.vx) * Math.min(1, dt * 3); a.vy += ((ty - a.y) * 3 - a.vy) * Math.min(1, dt * 3); a.vz += ((tz - a.z) * 3 - a.vz) * Math.min(1, dt * 3);
      a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt;
      if (a.dtype === 'heal') { if (a.cd <= 0 && P.hp < P.maxHp) { a.cd = 1; heal(P, P.maxHp * .02 + 3, true); tracer(a.x, a.y, a.z, P.x, P.y + 1, P.z, 0x60ff90, .2); } }
      else if (a.cd <= 0) {
        const tg = nearest(a.x, a.y, a.z, 'e', 45);
        if (tg) {
          if (a.dtype === 'missile') { a.cd = 3.5; for (let k = 0; k < 4; k++) G.later(k * .1, () => G.missile(a, a.x, a.y, a.z, tg, a.dmg * 1.5, 0)); }
          else { a.cd = .35; tracer(a.x, a.y, a.z, tg.x, tg.y + tg.h * .5, tg.z, 0xffe0a0, .06); hurt(tg, { dmg: a.dmg * .6, src: a, proc: .5, crit: false, silent: true }); sfx('rifle', .15, 1.3); }
        }
      }
      if (a.mesh) { a.mesh.position.set(a.x, a.y, a.z); const tg = nearest(a.x, a.y, a.z, 'e', 45); a.mesh.rotation.y = tg ? Math.atan2(tg.x - a.x, tg.z - a.z) : a.t; a.mesh.rotation.z = Math.sin(a.t * 3) * .1; }
    } else if (a.kind === 'turret') {
      a.y = groundAt(W, a.x, a.z);
      const tg = nearest(a.x, a.y + 1, a.z, 'e', a.eng ? 60 : 45);
      if (tg) { a.yaw = Math.atan2(tg.x - a.x, tg.z - a.z); if (a.cd <= 0) { a.cd = a.eng ? .3 / (P.atkSpd || 1) : .4; const ox = a.x, oy = a.y + .8, oz = a.z; tracer(ox, oy, oz, tg.x, tg.y + tg.h * .5, tg.z, a.eng ? 0xa0ffb0 : 0xffe0a0, .06); hurt(tg, { dmg: a.dmg * (a.eng ? 1 : .8), src: a, proc: a.eng ? 1 : .3, crit: a.eng ? undefined : false, silent: true, x: tg.x, y: tg.y + tg.h * .5, z: tg.z }); sfx('rifle', .2, 1.2); } }
      if (a.mesh) { a.mesh.position.set(a.x, a.y, a.z); a.head.rotation.y = a.yaw; }
    } else if (a.kind === 'guard') {
      const tg = nearest(a.x, a.y, a.z, 'e', 30);
      let tx = P.x, tz = P.z; if (tg) { tx = tg.x; tz = tg.z; }
      const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
      const sp = d > (tg ? 2 : 5) ? 7 : 0;
      if (d > 60) { a.x = P.x; a.z = P.z; }
      a.vx += ((d ? dx / d * sp : 0) - a.vx) * Math.min(1, dt * 6); a.vz += ((d ? dz / d * sp : 0) - a.vz) * Math.min(1, dt * 6);
      a.x += a.vx * dt; a.z += a.vz * dt; a.y = groundAt(W, a.x, a.z, a.y + 1.5);
      a.yaw = Math.atan2(dx, dz);
      if (tg && d < 3 && a.cd <= 0) { a.cd = 1.2; hurt(tg, { dmg: a.dmg * 2.5, src: a, proc: .3, crit: false }); sfx('slash', .4, .5); }
      if (a.M) { a.M.root.position.set(a.x, a.y, a.z); a.M.root.rotation.y = a.yaw; if (a.M.legs) a.M.legs.forEach((L, k) => L.rotation.y = Math.sin(a.t * 10 + k) * .4 * Math.min(1, Math.hypot(a.vx, a.vz) / 2)); }
    }
  }
}

// ---- 転送門 ----
export function buildTeleporter(W) {
  const p = W.tpPos;
  const tp = { x: p.x, y: p.y, z: p.z, state: 'idle', charge: 0, r: 30, bosses: [], mesh: null };
  if (!G.sim && scene) {
    const g = mkGroup(p.x, p.y, p.z);
    mpart(g, 'cyl', [5, 5.6, .8, 16], 0x4a4a54, [0, .3, 0]);
    mpart(g, 'cyl', [3.4, 3.6, .3, 16], 0x2a2a34, [0, .85, 0]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mpart(g, 'box', [.6, 3 + (i % 2) * 1.5, .6], 0x5a5a66, [Math.cos(a) * 4.4, 1.6 + (i % 2) * .7, Math.sin(a) * 4.4], [0, -a, (i % 2 ? .15 : -.15)]); }
    tp.core = mpart(g, 'oct', [1], 0xff4030, [0, 2.6, 0], [0, 0, 0], 1);
    tp.ringM = mpart(g, 'tor', [2, .12, 30], 0xff6040, [0, 2.6, 0], [Math.PI / 2, 0, 0], 1);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    dome.visible = false; g.add(dome); tp.dome = dome;
    const edge = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 80), new THREE.MeshBasicMaterial({ color: 0xff5030, transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false }));
    edge.rotation.x = -Math.PI / 2; edge.position.y = .5; edge.visible = false; g.add(edge); tp.edge = edge;
    tp.mesh = g;
  }
  const it = { type: 'tp', x: tp.x, y: tp.y, z: tp.z, tp, cost: 0, used: false, big: true };
  addObs(W, { x: tp.x, z: tp.z, r: 5.4, bot: tp.y - 2, top: tp.y + .42, inter: 1 }); addObs(W, { x: tp.x, z: tp.z, r: 3.5, bot: tp.y - 2, top: tp.y + .85, inter: 1 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; addObs(W, { x: tp.x + Math.cos(a) * 4.4, z: tp.z + Math.sin(a) * 4.4, r: .45, bot: tp.y - 2, top: tp.y + 4 + (i % 2) * 1.5 }); }
  G.inter.push(it);
  return tp;
}
