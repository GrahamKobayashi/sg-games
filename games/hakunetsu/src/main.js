// 起動・入力・機体の旋回・作戦の流れ・群れの指揮・描画ループ
import * as THREE from 'three';
import { G, SV, save, facLv, cleared } from './state.js';
import { REGIONS, AIR, WEP, ZT, SUP, MT_N, squadSize, BD, BG, BCELL, FAC } from './defs.js';
import { renderer, scene, camera, soft, buildMap, W as WM, S, CELL, N, cellOf, cx, cz, findPath, resizeView, updateDyn, raycast, U } from './world.js';
import { renderThermal, resizeThermal, PP } from './thermal.js';
import { updateFx, clearFx, lineBegin, lineEnd, line, setPointScale, setFxScale, dust, puff, point } from './fx.js';
import * as FX from './fx.js';
import { ST, addStruct, Z, H, T, NE, FI, U2, clearUnits, spawnZ, addHuman, addTruck, addNest, addBags, addHeli, updateUnits, renderUnits, squadCenter, countZ, nearestZ, TYI, blast, flowDist } from './units.js';
import { makeLoadout, updateWeps, fire, updateShells, drawShells, clearShells, reload, canFire, useSupport, updateDrops, DROPS, SH, wstat } from './weapons.js';
import { initAudio, sfx, engineStart, engineStop, AU, setVol } from './audio.js';
import { drawHud, resizeHud, radio, clearRadio, proj } from './hud.js';
import { initUI, showTitle, showBase, showResult, showPause, hideAll, toast } from './ui.js';
import { rnd, rndi, clamp, mulberry, setRand, R, dist2, pick, gauss } from './util.js';

const $ = (s) => document.querySelector(s);
const cvs = renderer.domElement; cvs.id = 'c'; $('#c').replaceWith(cvs);
const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('touch');
G.touch = isTouch;
G.tracers = [];
const timers = [];
G.later = (t, f) => timers.push({ t: G.t + t, f });

// ---- 画質 ----
let quality = SV.opt.q >= 0 ? SV.opt.q : soft ? 0 : isTouch ? 1 : 2;
G.setQuality = (q) => { quality = q; onResize(); };
function onResize() {
  const w = innerWidth, h = innerHeight;
  const pr = soft ? .5 : Math.min(devicePixelRatio || 1, quality === 0 ? .7 : quality === 1 ? 1 : 1.5);
  resizeView(w, h, pr); resizeThermal(Math.round(w * pr), Math.round(h * pr)); resizeHud(w, h, Math.min(devicePixelRatio || 1, 2));
  setPointScale(h * pr / (2 * Math.tan(camera.fov * Math.PI / 360)));
  setFxScale(quality === 0 ? .55 : quality === 1 ? .8 : 1);
  G.vh = h;
}
addEventListener('resize', onResize);
G.quality = () => quality;

// ---- 機体・照準 ----
const P = new THREE.Vector3();
G.aim = { x: 0, z: 0 }; G.orbit = { x: 0, z: 0, a: 0 }; G.fov = 34; G.zi = 0; G.hdg = 0; G.alt = 230; G.shake = 0;
function air() { return AIR.find(a => a.id === SV.cur) || AIR[0]; }
function slew(dx, dy) {
  const D = camera.position.distanceTo(new THREE.Vector3(G.aim.x, 0, G.aim.z));
  const wpp = 2 * D * Math.tan(camera.fov * Math.PI / 360) / (G.vh || 700) * (SV.opt.sens || 1);
  const rgt = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0); rgt.y = 0; rgt.normalize();
  const fw = new THREE.Vector3(G.aim.x - camera.position.x, 0, G.aim.z - camera.position.z); const hd = fw.length(); fw.normalize();
  const dep = Math.atan2(camera.position.y, hd), k = 1 / Math.max(.35, Math.sin(dep));
  G.aim.x += rgt.x * dx * wpp - fw.x * dy * wpp * k * (SV.opt.inv ? -1 : 1);
  G.aim.z += rgt.z * dx * wpp - fw.z * dy * wpp * k * (SV.opt.inv ? -1 : 1);
  clampAim();
}
function clampAim() {
  const a = air(), o = G.orbit, dx = G.aim.x - o.x, dz = G.aim.z - o.z, L = Math.hypot(dx, dz), m = a.radius * .8;
  if (L > m) { G.aim.x = o.x + dx / L * m; G.aim.z = o.z + dz / L * m; }
  G.aim.x = clamp(G.aim.x, -S / 2 - 30, S / 2 + 30); G.aim.z = clamp(G.aim.z, -S / 2 - 30, S / 2 + 30);
}
function updateCamera(dt) {
  const a = air();
  G.orbit.a += a.w * dt * (G.state === 'play' ? 1 : .6);
  // 旋回の中心は作戦の中心へゆっくり寄る
  const tgt = G.orbitTarget || G.sqC;
  if (tgt) { const dx = tgt.x - G.orbit.x, dz = tgt.z - G.orbit.z, L = Math.hypot(dx, dz); if (L > 1) { const v = Math.min(L, 9 * dt); G.orbit.x += dx / L * v; G.orbit.z += dz / L * v; } }
  const R = a.radius; G.alt = a.alt;
  P.set(G.orbit.x + Math.cos(G.orbit.a) * R, a.alt, G.orbit.z + Math.sin(G.orbit.a) * R);
  G.plane = { x: P.x, y: P.y, z: P.z };
  clampAim();
  // 倍率
  const zs = a.zoom; G.zi = Math.min(G.zi, zs.length - 1); const tf = zs[G.zi];
  G.fov += (tf - G.fov) * Math.min(1, dt * 8);
  if (Math.abs(camera.fov - G.fov) > .01) { camera.fov = G.fov; camera.updateProjectionMatrix(); setPointScale(renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360))); }
  camera.position.copy(P);
  const sh = G.shake * G.fov / 34; G.shake = Math.max(0, G.shake - dt * 2.2);
  camera.lookAt(G.aim.x + (Math.random() - .5) * sh * 4, 0, G.aim.z + (Math.random() - .5) * sh * 4);
  camera.updateMatrixWorld();
  U.uCam.value.copy(P);
  const dir = new THREE.Vector3(G.aim.x - P.x, -P.y, G.aim.z - P.z).normalize();
  const t = raycast(P, dir);
  G.hit = { x: P.x + dir.x * t, y: Math.max(0, P.y + dir.y * t), z: P.z + dir.z * t };
  G.slant = t;
  G.hdg = Math.atan2(dir.x, -dir.z);
  AU.aim.x = G.aim.x; AU.aim.z = G.aim.z;
  PP.noise = a.noise;
}

// ---- 入力 ----
const keys = {}; let firing = false, locked = false, drag = null;
addEventListener('keydown', (e) => {
  if (e.repeat) return; keys[e.code] = 1; initAudio();
  if (G.state !== 'play') { if (e.code === 'Escape' && G.state === 'pause') resume(); return; }
  const k = e.code;
  if (k.startsWith('Digit')) { const i = +k.slice(5) - 1; if (i >= 0 && i < G.weps.length) selWep(i); }
  if (k === 'KeyQ') selWep((G.wi + G.weps.length - 1) % G.weps.length);
  if (k === 'KeyE') selWep((G.wi + 1) % G.weps.length);
  if (k === 'KeyZ') zoom();
  if (k === 'KeyR') reload(G.weps[G.wi]);
  if (k === 'KeyF') support('drop');
  if (k === 'KeyG') support('strike');
  if (k === 'KeyC') snapSquad();
  if (k === 'KeyT') { PP.pal = (PP.pal + 1) % 3; SV.opt.pal = PP.pal; save(); }
  if (k === 'KeyM') G.showMap = G.showMap === false;
  if (k === 'Space') toggleHold();
  if (k === 'Escape') pause();
  if (['Space', 'Tab'].includes(k)) e.preventDefault();
});
addEventListener('keyup', (e) => { keys[e.code] = 0; });
cvs.addEventListener('contextmenu', (e) => e.preventDefault());
cvs.addEventListener('mousedown', (e) => {
  if (G.state !== 'play' || isTouch) return; initAudio();
  if (!locked && !G.noLock) { cvs.requestPointerLock?.(); }
  if (e.button === 0) firing = true; if (e.button === 2) zoom();
});
addEventListener('mouseup', (e) => { if (e.button === 0) firing = false; });
addEventListener('mousemove', (e) => { if (G.state === 'play' && locked) slew(e.movementX, e.movementY); });
cvs.addEventListener('wheel', (e) => { if (G.state !== 'play') return; const a = air(); G.zi = clamp(G.zi + (e.deltaY > 0 ? -1 : 1), 0, a.zoom.length - 1); e.preventDefault(); }, { passive: false });
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cvs; if (!locked && G.state === 'play' && !G.noPause && !isTouch) pause(); $('#hint').classList.toggle('hide', locked || G.state !== 'play' || isTouch); });
// タッチ: 画面を引きずって旋回センサー
cvs.addEventListener('touchstart', (e) => { if (G.state !== 'play') return; initAudio(); for (const t of e.changedTouches) if (!drag) drag = { id: t.identifier, x: t.clientX, y: t.clientY }; e.preventDefault(); }, { passive: false });
cvs.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) if (drag && t.identifier === drag.id) { slew((t.clientX - drag.x) * 1.15, (t.clientY - drag.y) * 1.15); drag.x = t.clientX; drag.y = t.clientY; } e.preventDefault(); }, { passive: false });
cvs.addEventListener('touchend', (e) => { for (const t of e.changedTouches) if (drag && t.identifier === drag.id) drag = null; });
const bFire = $('#bFire');
bFire.addEventListener('touchstart', (e) => { firing = true; bFire.classList.add('on'); e.preventDefault(); }, { passive: false });
bFire.addEventListener('touchend', (e) => { firing = false; bFire.classList.remove('on'); e.preventDefault(); });
$('#bZoom').addEventListener('click', zoom);
$('#bPause').addEventListener('click', () => pause());
$('#bHold').addEventListener('click', toggleHold);
function zoom() { const a = air(); G.zi = (G.zi + 1) % a.zoom.length; sfx('click'); }
function selWep(i) { if (i === G.wi) return; G.wi = i; sfx('click'); refreshPad(); }
function snapSquad() { const c = G.sqC || G.orbitTarget; if (c) { G.aim.x = c.x; G.aim.z = c.z; clampAim(); } }
function toggleHold() { if (!G.canHold) return; G.hold = !G.hold; radio('地上班', G.hold ? '了解、ここで止まる。' : '前進する。'); sfx('radio'); refreshPad(); }
function support(id) {
  if (!G.sups.includes(id)) return; if (G.supCd[id] > 0) { sfx('beep'); return; }
  G.supCd[id] = SUP[id].cd * (facLv('radio') >= 4 ? .75 : 1);
  useSupport(id, { x: G.hit.x, z: G.hit.z }, G.orbit.a + Math.PI / 2);
  radio('管制', id === 'drop' ? '補給を投下する。' : '爆撃機が向かう。三秒後に着弾。', true);
  refreshPad();
}
function refreshPad() {
  const wb = $('#wBtns'); wb.innerHTML = '';
  G.weps.forEach((w, i) => { const b = document.createElement('button'); b.textContent = w.s.s; if (i === G.wi) b.classList.add('on'); b.addEventListener('click', () => selWep(i)); wb.appendChild(b); });
  const sb = $('#sBtns'); sb.innerHTML = '';
  const mk = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.addEventListener('click', f); sb.appendChild(b); return b; };
  mk('班', snapSquad);
  for (const id of G.sups) { const b = mk(id === 'drop' ? '補給' : '空爆', () => support(id)); b.dataset.sup = id; }
  $('#bHold').classList.toggle('hide', !G.canHold); $('#bHold').textContent = G.hold ? '進' : '止'; $('#bHold').classList.toggle('on', !!G.hold);
}

// ---- 作戦 ----
let M = null;
function dayNo() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
G.dayNo = dayNo;
export function missionDef(r, m, mode) {
  if (mode === 'basedef') { const lv = SV.bd.lv || 1, reg = REGIONS[0]; return { r: 0, m: -1, mode, reg, lv, def: { type: 'basedef', n: `拠点防衛 Lv${lv}`, d: '群れが拠点に押し寄せる。並べた防壁と塔、そして上空の火力で司令部を守れ。', waves: Math.min(10, 5 + Math.floor((lv - 1) / 2)), pool: { walk: 1, run: .3 } }, diff: 1 + (lv - 1) * .16, seed: 777 }; }
  if (mode === 'endless') { const reg = REGIONS[r]; return { r, m: -1, mode, reg, def: { type: 'defend', n: '自由作戦', d: '終わりのない夜。どこまで地上班を守れるか。', dur: 1e9, pool: reg.pool }, diff: reg.diff, seed: 99 + r * 31 }; }
  if (mode === 'daily') { const day = dayNo(), rs = mulberry(day * 7919 + 3); const rr = Math.floor(rs() * 3), mm = Math.floor(rs() * 5); const reg = REGIONS[rr]; const d = { ...reg.ms[mm] }; d.n = '今日の作戦'; return { r: rr, m: mm, mode, reg, def: d, diff: reg.diff * 1.2, seed: day, daily: day }; }
  const reg = REGIONS[r]; return { r, m, mode: 'campaign', reg, def: reg.ms[m], diff: reg.diff, seed: 1000 + r * 97 + m * 13 };
}
export function startMission(r, m, mode = 'campaign') {
  initAudio(); engineStart();
  M = missionDef(r, m, mode); G.M = M;
  const D = M.def; M.type = D.type;
  setRand(Math.random);
  clearUnits(); clearFx(); clearShells(); DROPS.length = 0; timers.length = 0; clearRadio(); G.tracers.length = 0;
  buildMap(M.reg.theme, M.seed, D.type);
  G.t = 0; G.kills = 0; G.killsT = {}; G.shots = 0; G.hits = 0; G.dmgDealt = 0; G.solShots = 0; G.ph = ''; G.hold = false; G.canHold = false; G.obj = null; G.objText = ''; G.objSub = ''; G.bossBar = null; G.hordeT = rnd(35, 50); G.spawnAcc = 0; G.done = false; G.strikeLine = null; G.lock = null; G.hordeDir = null;
  G.hpMul = 1 + (M.diff - 1) * .3; G.zSpd = 1; G.nestRate = 1;
  U2.hmMul = 1 + .12 * facLv('barracks'); G.solDmg = 1 + .14 * facLv('armory'); G.infLv = facLv('infirmary');
  // 武器
  const a = air(); const lo = (SV.load[a.id] || ['g25', 'c40']).filter(id => SV.wl[id]).slice(0, a.slots);
  if (!lo.length) lo.push('g25');
  G.weps = makeLoadout(lo); G.wi = 0;
  G.sups = Object.keys(SUP).filter(id => facLv(SUP[id].key) >= SUP[id].lv); G.supCd = {}; for (const id of G.sups) G.supCd[id] = 8;
  G.zi = 0; G.fov = a.zoom[0]; PP.pal = SV.opt.pal || 0; PP.flash = PP.dim = 0;
  G.orbitTarget = null; G.sqC = null; G.atk = null; G.hq = null;
  setupPlaces();
  G.orbit.a = rnd(0, 6.28); const c0 = G.orbitTarget || G.sqC || { x: 0, z: 0 }; G.orbit.x = c0.x; G.orbit.z = c0.z; G.aim.x = c0.x; G.aim.z = c0.z;
  // 最初の屍
  const n0 = Math.round((D.type === 'convoy' ? 80 : 70) * M.diff);
  for (let i = 0; i < n0; i++) { const p = spawnPoint(45, 999); if (p) spawnZ(pickType(), p.x, p.z, G.hpMul); }
  G.state = 'play'; hideAll(); $('#pad').classList.remove('hide'); refreshPad();
  $('#hint').classList.toggle('hide', isTouch || locked);
  onResize();
  radio('管制', `${MT_N[D.type]}作戦「${D.n}」開始。${D.d}`, true); sfx('radio');
  if (M.mode === 'campaign' && M.r === 0 && M.m === 0) {
    G.later(7, () => radio('管制', '点滅している白い光が地上班だ。灰色の影が屍。', true));
    G.later(19, () => radio('管制', '弾は着くまで一秒近くかかる。走る奴は少し先を撃て。', true));
    G.later(33, () => radio('管制', '照準の円が赤い時は味方が近い。撃つな。', true));
    G.later(50, () => radio('管制', 'ビルの屋上に当たる時は「MASKED」。機体が回り込むのを待て。', true));
  }
  if (!SV.seenHelp) { SV.seenHelp = 1; save(); G.later(4, () => toast(isTouch ? '画面を引きずって照準、右下の FIRE で射撃' : '画面をクリックして照準を握る。マウスで動かし、左クリックで射撃')); }
}
G.startMission = startMission;
function setupPlaces() {
  const D = M.def, type = D.type, inter = WM.inter.slice();
  const nS = squadSize(facLv('barracks'));
  const roles = []; for (let i = 0; i < nS; i++) roles.push('rifle');
  if (facLv('armory') >= 2) roles[1] = 'mg'; if (facLv('armory') >= 4) roles[2] = 'gren'; if (facLv('infirmary') >= 1) roles[nS - 1] = 'med';
  const byDist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
  const centerI = inter.slice().sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  const mkSquad = (x, z, ring) => roles.forEach((r, i) => { const a = i / roles.length * 6.283; const h = addHuman('sol', r, x + Math.cos(a) * (ring || 2), z + Math.sin(a) * (ring || 2)); h.tx = h.x; h.tz = h.z; if (ring) h.inBags = true; });
  if (type === 'basedef') {
    const hp = 1 + .1 * facLv('barracks');
    G.hq = addStruct('hq', 0, 0, { label: '司令部' });
    const wc = (g, sz) => (g + sz / 2 - BG / 2) * BCELL;
    for (const it of layout()) {
      if (it.t === 'fac') addStruct('fac', wc(it.x, 2), wc(it.y, 2), { label: FAC[it.k].n, key: it.k, h: 3.5 + (SV.fac[it.k] || 1) * .8 });
      else { const st = addStruct(it.t, wc(it.x, 1), wc(it.y, 1), { hpMul: hp }); if (it.t === 'tower' || it.t === 'mg') { const h = addHuman('sol', it.t === 'mg' ? 'mg' : 'rifle', st.x, st.z); h.ride = st; h.off = { x: 0, z: 0 }; if (it.t === 'tower') h.rangeBonus = 8; } }
    }
    // 守備隊: 司令部の周りの空き地
    let k = 0; for (let a = 0; a < 6.283 && k < roles.length; a += .35) { const x = Math.cos(a) * 12.5, z = Math.sin(a) * 12.5; if (WM.blk[cellOf(x, z)]) continue; const h = addHuman('sol', roles[k++], x, z); h.tx = x; h.tz = z; }
    G.ph = 'bd'; M.wave = 0; M.waveT = 10; M.wSpawned = 0; G.orbitTarget = { x: 0, z: 0 };
    G.objText = `拠点を守れ 第0/${D.waves}波`;
    G.sqC = { x: 0, z: 0 };
    return;
  }
  if (type === 'escort' || type === 'rescue') {
    const side = R() < .5 ? 'x' : 'z';
    const sorted = inter.slice().sort((a, b) => (a[side] - b[side]));
    const start = sorted[rndi(0, Math.min(2, sorted.length - 1))];
    let lz, door = null, bld = null;
    if (type === 'rescue') {
      const cands = WM.bld.filter(b => { const c = { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 }; const d = byDist(c, start); return d > 90 && d < 190 && Math.abs(c.x) < S / 2 - 30 && Math.abs(c.z) < S / 2 - 30; });
      bld = cands.length ? pick(cands) : WM.bld[0];
      // 扉: 建物の縁で一番近い道
      let best = null, bd = 1e9; const bc = { x: (bld.x0 + bld.x1) / 2, z: (bld.z0 + bld.z1) / 2 };
      for (let i = 0; i < N * N; i++) { if (!WM.road[i] || WM.blk[i]) continue; const d = Math.hypot(cx(i) - bc.x, cz(i) - bc.z); if (d < bd) { bd = d; best = i; } }
      door = { x: cx(best), z: cz(best) }; M.bld = bld; M.door = door;
      lz = inter.filter(p => byDist(p, door) > 90 && byDist(p, start) > 70).sort((a, b) => byDist(b, door) - byDist(a, door))[0] || sorted[sorted.length - 1];
      M.path = findPath(start.x, start.z, door.x, door.z); M.path2 = findPath(door.x, door.z, lz.x, lz.z);
    } else {
      const want = 230 * (D.len || 1);
      lz = inter.slice().sort((a, b) => Math.abs(byDist(a, start) - want) - Math.abs(byDist(b, start) - want))[0];
      M.path = findPath(start.x, start.z, lz.x, lz.z);
    }
    M.lz = lz; M.prog = 0; M.pl = pathLens(M.path);
    mkSquad(start.x, start.z); G.canHold = true;
    G.ph = 'move';
    G.obj = type === 'rescue' ? { x: door.x, z: door.z, label: '救出' } : { x: lz.x, z: lz.z, label: 'LZ' };
    G.objText = type === 'rescue' ? '地上班を建物まで援護' : '地上班を回収地点まで援護';
  } else if (type === 'convoy') {
    const zs = WM.roadsZ.slice().sort((a, b) => Math.abs(a) - Math.abs(b)); const rz = zs[0] ?? 0;
    const dir = R() < .5 ? 1 : -1, x0 = -dir * (S / 2 + 6), x1 = dir * (S / 2 + 24);
    const path = [{ x: x0, z: rz + 2 }, { x: x1, z: rz + 2 }];
    const nT = D.trucks || 3; M.trucks = nT; M.need = Math.ceil(nT / 2 + .1);
    const solsPer = Math.max(1, Math.floor(roles.length / nT)); let ri = 0;
    for (let i = 0; i < nT; i++) {
      const t = addTruck(x0 - dir * i * 15, rz + 2, path.map(p => ({ ...p }))); t.ry = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      for (let k = 0; k < solsPer + (i < roles.length % nT ? 1 : 0) && ri < roles.length; k++) { const h = addHuman('sol', roles[ri++], t.x, t.z); h.ride = t; h.off = { x: k % 2 ? .7 : -.7, z: -1.5 - k }; }
    }
    G.ph = 'convoy'; G.objText = `車列を町の外へ（${M.need}台以上）`;
    G.orbitTarget = { x: 0, z: rz };
    M.convoyStart = 6; G.convoyGo = false;
    G.later(6, () => { G.convoyGo = true; radio('車列', '出発する。'); sfx('radio'); });
  } else {
    // 防衛・巣・主: 中央の交差点に陣地
    const pos = centerI[rndi(0, Math.min(2, centerI.length - 1))] || { x: 0, z: 0 };
    M.pos = pos; addBags(pos.x, pos.z, 5.5); mkSquad(pos.x, pos.z, 3.2);
    G.orbitTarget = { x: pos.x, z: pos.z };
    if (type === 'defend') { G.ph = 'hold'; M.left = D.dur; G.objText = D.dur > 1e8 ? '陣地を守れ' : '陣地を守れ'; }
    if (type === 'nest') {
      G.ph = 'nest';
      // 空き地の巣は建物の当たり箱から離れた所に置く(区画の中心だと家の箱に埋まり、砲弾が屋根で止まって壊せなかった)
      const boxGap = (x, z) => { let m = 99; for (const b of WM.boxes) { const dx = Math.max(b[0] - x, 0, x - b[1]), dz = Math.max(b[2] - z, 0, z - b[3]); m = Math.min(m, Math.hypot(dx, dz)); } return m; };
      const cand = [];
      for (let z = -S / 2 + 16; z < S / 2 - 16; z += 4) for (let x = -S / 2 + 16; x < S / 2 - 16; x += 4) {
        const d = Math.hypot(x - pos.x, z - pos.z); if (d < 55 || d > 150) continue;
        const i = cellOf(x, z); if (i < 0 || WM.blk[i] === 2) continue;
        const gap = boxGap(x, z); if (gap > 5) cand.push({ x, z, gap });
      }
      // 半分ほどは「巣窟の家」(小さめの家に巣が巣食う。屋根への着弾も巣に効く)
      const houses = [];
      for (const bd of WM.bld) {
        const x = (bd.x0 + bd.x1) / 2, z = (bd.z0 + bd.z1) / 2, d = Math.hypot(x - pos.x, z - pos.z);
        if (d < 55 || d > 150 || Math.abs(x) > S / 2 - 15 || Math.abs(z) > S / 2 - 15) continue;
        if (bd.h > 8 || (bd.x1 - bd.x0) * (bd.z1 - bd.z0) > 140) continue;
        houses.push({ x, z, gap: 5, bld: bd });
      }
      const houseN = houses.length ? Math.ceil(D.nests / 2) : 0;
      const placed = [];
      for (let k = 0; k < D.nests; k++) {
        const nh = placed.filter(p => p.bld).length, pool = nh < houseN && houses.length ? houses : cand.length ? cand : houses;
        if (!pool.length) break;
        let best = null, bs = -1;
        for (const c of pool) { const s = Math.min(999, ...placed.map(p => byDist(p, c))) + Math.min(c.gap, 10) * 2 + (!c.bld && WM.road[cellOf(c.x, c.z)] ? -6 : 0); if (s > bs) { bs = s; best = c; } }
        placed.push(best); addNest(best.x, best.z, 4600 * (1 + (M.diff - 1) * .5), best.bld);
      }
      G.objText = `巣を破壊 ${NE.length}/${NE.length}`;
    }
    if (type === 'boss') { G.ph = 'boss'; M.bossLeft = D.bosses || 1; M.bossSpawned = 0; G.objText = '母体を倒せ'; G.later(10, spawnBoss); }
  }
  G.sqC = squadCenter();
}
function pathLens(p) { const a = [0]; for (let i = 1; i < p.length; i++) a.push(a[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z)); return a; }
function pathAt(p, L, s) { s = clamp(s, 0, L[L.length - 1]); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1); const a = p[i - 1], b = p[i]; const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; return { x: a.x + dx * f, z: a.z + dz * f, hx: dx / l, hz: dz / l }; }
function spawnBoss() {
  if (G.state !== 'play') return;
  const p = spawnPoint(110, 999, true) || { x: S / 2 - 10, z: 0 };
  const i = spawnZ('mother', p.x, p.z, 1 + (M.diff - 1) * .45); M.bossSpawned++;
  radio('管制', M.bossSpawned > 1 ? `${M.bossSpawned}体目の母体。` : '巨大な熱源が接近中。母体だ。', true); sfx('warn');
  G.bossTick = bossTick;
  if (M.def.bosses && M.bossSpawned < M.def.bosses) G.later(70, spawnBoss);
}
function bossTick(i, dt) {
  Z.cd2 = Z.cd2 || new Float32Array(Z.x.length);
  Z.cd2[i] -= dt; if (Z.cd2[i] <= 0) { Z.cd2[i] = 7; for (let k = 0; k < 5; k++) spawnZ('crawl', Z.x[i] + rnd(-4, 4), Z.z[i] + rnd(-4, 4), G.hpMul); FX.ring(Z.x[i], Z.z[i], 6, .9); }
  if (Math.random() < dt * 3) FX.smokeCol(Z.x[i], 6, Z.z[i], 1, .7);
}
G.onBossDown = () => { if (!M) return; M.bossLeft--; radio('管制', M.bossLeft > 0 ? '母体を一体撃破！' : '母体撃破！よくやった。', true); sfx('win'); PP.flash = .6; };
function pickType() {
  const pool = M.def.pool || M.reg.pool; let tot = 0; for (const k in pool) tot += pool[k];
  let r = R() * tot; for (const k in pool) { r -= pool[k]; if (r <= 0) return k; } return 'walk';
}
G.pickType = () => pickType();
function spawnPoint(minD, maxD, edge) {
  const hs = H.filter(h => !h.dead && !h.hidden);
  const ref = [...hs.map(h => ({ x: h.x, z: h.z })), ...T.filter(t => !t.gone).map(t => ({ x: t.x, z: t.z }))];
  for (let tr = 0; tr < 60; tr++) {
    let x, z;
    if (edge || tr % 3 === 0) { const s = rndi(0, 3), u = rnd(-S / 2 + 6, S / 2 - 6); x = s === 0 ? -S / 2 + 4 : s === 1 ? S / 2 - 4 : u; z = s === 2 ? -S / 2 + 4 : s === 3 ? S / 2 - 4 : u; if (s < 2) z = u; }
    else { x = rnd(-S / 2 + 4, S / 2 - 4); z = rnd(-S / 2 + 4, S / 2 - 4); }
    const i = cellOf(x, z); if (i < 0 || WM.blk[i]) continue;
    let md = 1e9; for (const p of ref) md = Math.min(md, Math.hypot(p.x - x, p.z - z));
    if (md >= minD && md <= maxD) return { x, z };
  }
  return null;
}
function director(dt) {
  const D = M.def, t = G.t;
  if (D.type === 'basedef') return;
  const tm = { escort: .85, rescue: .95, defend: 1.1, nest: .55, convoy: .9, boss: .7 }[D.type] || 1;
  const endless = M.mode === 'endless';
  const rate = (1.6 + t / 60) * M.diff * tm * (endless ? 1 + t / 240 : 1);
  const cap = (80 + 60 * M.diff) * (endless ? 1 + t / 300 : 1) * (G.quality() === 0 ? .8 : 1);
  G.hpMul = (1 + (M.diff - 1) * .3) * (1 + t / (endless ? 300 : 700));
  if (Z.alive < cap) {
    G.spawnAcc += rate * dt;
    if (G.spawnAcc >= 4) { const k = Math.floor(G.spawnAcc); G.spawnAcc -= k; let p = spawnPoint(55, 160);
      if (D.type === 'convoy' && R() < .6) { const lead = T.filter(t => !t.gone && t.hp > 0).sort((a, b) => Math.abs(b.x) - Math.abs(a.x))[0]; if (lead) { const dir = Math.sign(lead.path[lead.path.length - 1].x - lead.x) || 1; const q = { x: lead.x + dir * rnd(60, 110), z: lead.z + rnd(-14, 14) }; if (Math.abs(q.x) < S / 2 - 4 && !WM.blk[cellOf(q.x, q.z)]) p = q; } } if (p) for (let j = 0; j < k; j++) spawnZ(pickType(), p.x + rnd(-3, 3), p.z + rnd(-3, 3), G.hpMul); }
  }
  G.hordeT -= dt;
  if (G.hordeT <= 0) {
    G.hordeT = rnd(38, 55) * (endless ? Math.max(.5, 1 - t / 900) : 1);
    const p = spawnPoint(70, 150);
    if (p) {
      const n = Math.round((16 + t / 7) * M.diff * tm);
      for (let j = 0; j < n; j++) G.later(j * .05, () => spawnZ(j % 7 === 0 ? 'run' : pickType(), p.x + rnd(-6, 6), p.z + rnd(-6, 6), G.hpMul));
      const sc = G.sqC || { x: 0, z: 0 }; const ang = Math.atan2(p.x - sc.x, -(p.z - sc.z)); const dirs = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
      radio('地上班', `${dirs[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8]}から大群が来る！`, true); sfx('radio');
      G.hordeDir = { x: p.x, z: p.z, t: 10 };
    }
  }
  if (G.hordeDir) G.hordeDir.t -= dt;
}
// 地上班の動き
function squadMove(dt) {
  const sols = H.filter(h => h.kind === 'sol' && !h.dead && !h.hidden);
  const civs = H.filter(h => h.kind === 'civ' && !h.dead && !h.hidden);
  const anyDown = sols.some(h => h.down);
  const path = G.ph === 'move2' ? M.path2 : M.path, L = G.ph === 'move2' ? M.pl2 : M.pl;
  const here = pathAt(path, L, M.prog);
  const contact = countZ(here.x, here.z, 13);
  let lag = 0; sols.forEach((h) => { if (!h.down) lag = Math.max(lag, Math.hypot(h.x - here.x, h.z - here.z)); });
  for (const c of civs) lag = Math.max(lag, Math.hypot(c.x - here.x, c.z - here.z) - 7);
  const go = !G.hold && !anyDown && contact < 12 && lag < 11;
  if (go) M.prog += (contact >= 5 ? 1 : 2.5) * dt;
  G.objSub = G.hold ? '' : anyDown ? '仲間が倒れた。蘇生中' : contact >= 12 ? '囲まれた。前方を掃除しろ' : contact >= 5 ? '接敵しながら前進中' : '';
  const F = [[-1.6, 0], [1.6, 0], [-1.6, -3], [1.6, -3], [0, -5.5], [0, 2.5]];
  sols.forEach((h, i) => { const f = F[i % F.length]; const p = pathAt(path, L, M.prog + f[1]); h.tx = p.x + p.hz * f[0]; h.tz = p.z - p.hx * f[0]; if (WM.blk[cellOf(h.tx, h.tz)]) { h.tx = p.x; h.tz = p.z; } });
  civs.forEach((h, i) => { const p = pathAt(path, L, M.prog - 7 - (i >> 1) * 1.8); const s = i % 2 ? 1 : -1; h.tx = p.x + p.hz * s * .9; h.tz = p.z - p.hx * s * .9; });
  return M.prog >= L[L.length - 1] - .5;
}
function missionTick(dt) {
  const D = M.def;
  G.sqC = squadCenter();
  const sols = H.filter(h => h.kind === 'sol');
  const standing = sols.filter(h => !h.dead && !h.down && !h.hidden);
  if (G.ph === 'move' || G.ph === 'move2') {
    if (squadMove(dt)) {
      if (D.type === 'rescue' && G.ph === 'move') {
        G.ph = 'search'; M.searchT = 10; radio('地上班', '建物に入る。十秒くれ。'); sfx('radio'); G.obj = { x: M.door.x, z: M.door.z, label: '救出' }; G.objText = '捜索中。入口を守れ';
      } else { arriveLZ(); }
    }
  }
  if (G.ph === 'search') {
    M.searchT -= dt; G.objSub = `残り ${Math.ceil(M.searchT)} 秒`;
    if (M.searchT <= 0) {
      for (let i = 0; i < (D.civ || 3); i++) { const c = addHuman('civ', 'civ', M.door.x + rnd(-1, 1), M.door.z + rnd(-1, 1)); c.tx = c.x; c.tz = c.z; c.civUp = i === 0; }
      radio('地上班', `${D.civ}人確保。回収地点へ向かう！`); sfx('radio');
      G.ph = 'move2'; M.prog = 0; M.pl2 = pathLens(M.path2); G.obj = { x: M.lz.x, z: M.lz.z, label: 'LZ' }; G.objText = '民間人を回収地点へ';
    }
  }
  if (G.ph === 'lz') {
    M.lzT -= dt; G.objSub = M.lzT > 0 ? `ヘリ到着まで ${Math.ceil(M.lzT)} 秒` : 'ヘリ着陸。乗り込め';
    const anyDown = sols.some(h => h.down && !h.dead);
    // 円陣
    const all = H.filter(h => !h.dead && !h.hidden && !h.down);
    all.forEach((h, i) => { const a = i / all.length * 6.283; const r = h.kind === 'civ' ? 1.5 : 4; if (!anyDown || h.kind === 'civ') { h.tx = M.lz.x + Math.cos(a) * r; h.tz = M.lz.z + Math.sin(a) * r; } });
    if (M.lzT <= 8 && !U2.heli) { addHeli(M.lz.x + 9, M.lz.z); radio('ヘリ', '回収に向かう。LZを掃除しておいてくれ。'); sfx('radio'); }
    if (U2.heli && U2.heli.state === 'land') {
      G.ph = 'board'; radio('ヘリ', '着陸した。急げ！'); sfx('radio');
    }
  }
  if (G.ph === 'board') {
    const hz = U2.heli; const anyDown = sols.some(h => h.down && !h.dead);
    G.objSub = anyDown ? '倒れた仲間を起こせ' : '乗り込み中';
    for (const h of H) { if (h.dead || h.hidden || h.down) continue; if (anyDown && h.kind === 'sol') continue; h.tx = hz.x; h.tz = hz.z; if (Math.hypot(h.x - hz.x, h.z - hz.z) < 3) h.hidden = true; }
    if (!H.some(h => !h.dead && !h.hidden)) { hz.state = 'out'; G.ph = 'out'; G.later(4, () => endMission(true)); radio('ヘリ', '全員乗った。離脱する！'); }
  }
  if (G.ph === 'hold') {
    if (D.dur < 1e8) { M.left -= dt; G.objSub = `救援まで ${Math.ceil(M.left)} 秒`; if (M.left <= 0) { G.ph = 'done'; radio('管制', '救援が到着。よく持ちこたえた。', true); G.later(2, () => endMission(true)); } }
    else G.objSub = `生存 ${Math.floor(G.t)} 秒 ・ 撃破 ${G.kills}`;
  }
  if (G.ph === 'nest') {
    const left = NE.filter(n => !n.dead).length; G.objText = `巣を破壊 残り${left}`;
    G.objSub = '耐久 ' + NE.map(n => n.dead ? '×' : Math.max(1, Math.ceil(n.hp / n.max * 100)) + '%').join(' / ');
    for (const n of NE) if (!n.seen) { const p = proj(n.x, 1, n.z); if (p && !p.off && Math.abs(p.nx) < .7 && Math.abs(p.ny) < .7 && G.fov < 30) { n.seen = true; radio('管制', '巣を確認。'); } }
    if (!left) { G.ph = 'done'; radio('管制', '巣は全て焼けた。撤収する。', true); G.later(3, () => endMission(true)); }
  }
  if (G.ph === 'boss') {
    let tot = 0, hp = 0; for (let i = 0; i < Z.n; i++) if (Z.on[i] && Z.ty[i] === TYI.mother) { tot += Z.hpm[i]; hp += Z.hp[i]; }
    G.bossBar = tot ? { f: hp / tot, label: `母体 ${M.def.bosses ? `(${M.bossSpawned}/${M.def.bosses})` : ''}` } : null;
    G.objSub = M.bossSpawned ? `残り ${M.bossLeft} 体` : '熱源を探している…';
    if (M.bossSpawned >= (M.def.bosses || 1) && M.bossLeft <= 0) { G.ph = 'done'; G.later(3, () => endMission(true)); }
  }
  if (G.ph === 'bd') {
    const hq = G.hq; G.bossBar = { f: hq.hp / hq.max, label: '司令部' };
    if (hq.dead) { fail('司令部が落ちた。'); return; }
    if (M.waveT > 0) { M.waveT -= dt; G.objSub = `次の波まで ${Math.ceil(M.waveT)} 秒`; if (M.waveT <= 0) startWave(); }
    else {
      G.objSub = `残り ${Z.alive} 体`;
      M.wT = (M.wT || 0) + dt;
      if (M.wDone && (Z.alive <= Math.max(4, M.wN * .12) || M.wT > 80)) { M.wT = 0;
        if (M.wave >= D.waves) { G.ph = 'done'; radio('管制', '最後の波を退けた。拠点は無事だ。', true); G.later(2.5, () => endMission(true)); }
        else { M.waveT = 12; radio('地上班', `第${M.wave}波を退けた。補修急げ。`); sfx('radio'); }
      }
    }
    G.objText = `拠点を守れ 第${M.wave}/${D.waves}波`;
  }
  if (G.ph === 'convoy') {
    const alive = T.filter(t => t.hp > 0 && !t.gone).length, out = T.filter(t => t.gone && t.hp > 0).length, dead = T.filter(t => t.hp <= 0).length;
    G.objSub = `脱出 ${out} ・ 走行 ${alive} ・ 喪失 ${dead}`;
    const lead = T.filter(t => t.hp > 0 && !t.gone);
    if (lead.length) { let x = 0, z = 0; lead.forEach(t => { x += t.x; z += t.z; }); G.orbitTarget = { x: clamp(x / lead.length, -S / 2 + 40, S / 2 - 40), z: z / lead.length }; }
    if (T.length - dead < M.need) { fail('車列の被害が大きすぎる。'); return; }
    if (!alive) { G.ph = 'done'; radio('車列', '町を抜けた！', true); G.later(2, () => endMission(true)); }
  }
  // 失敗
  if (G.ph !== 'out' && G.ph !== 'done' && D.type !== 'convoy') {
    if (!standing.length && !H.some(h => h.hidden && h.kind === 'sol')) fail('地上班が全滅した。');
    const civs = H.filter(h => h.kind === 'civ'); if (civs.length && civs.every(c => c.dead)) fail('民間人を守れなかった。');
  }
  // ヘリ
  const hz = U2.heli;
  if (hz) {
    hz.t += dt;
    if (hz.state === 'in') { const k = Math.min(1, hz.t / 8); hz.y = 120 * (1 - k) * (1 - k); hz.cz = hz.z - 200 * (1 - k); if (k >= 1) { hz.state = 'land'; } if (k > .7) FX.dust(hz.x + rnd(-6, 6), hz.z + rnd(-6, 6), 2); }
    else if (hz.state === 'out') { hz.y += dt * 14; hz.cz = (hz.cz ?? hz.z) + dt * 25; }
    else hz.cz = hz.z;
    hz.mesh.position.set(hz.x, hz.y + .9, hz.cz ?? hz.z); hz.mesh.rotation.y = hz.ry; hz.rm.rotation.y += dt * 30;
    if (Math.random() < dt * 12) sfx('chop', hz.x, hz.z, .5);
  }
}
function layout() {
  const L = (SV.lay || []).filter(it => it.t === 'fac' ? (SV.fac[it.k] || 0) > 0 : BD[it.t]);
  return L;
}
G.layout = layout;
function startWave() {
  const D = M.def, w = ++M.wave, lv = M.lv; M.wDone = false; M.wT = 0;
  const n = Math.round((34 + w * 16) * M.diff); M.wN = n;
  const dirs = 1 + (w > 2 ? 1 : 0) + (w > 5 ? 1 : 0);
  const pool = { walk: 1, run: .2 + w * .04, crawl: w > 1 ? .2 : 0, bloat: w > 1 ? .12 : 0, armor: w > 1 ? .12 + lv * .02 : 0, scream: w > 2 ? .04 : 0, brute: w > 2 ? .025 + lv * .006 : 0 };
  const pk = () => { let tot = 0; for (const k in pool) tot += pool[k]; let r = R() * tot; for (const k in pool) { r -= pool[k]; if (r <= 0) return k; } return 'walk'; };
  const pts = []; for (let d = 0; d < dirs; d++) { const a = R() * 6.283; pts.push({ x: clamp(Math.cos(a) * 200, -S / 2 + 6, S / 2 - 6), z: clamp(Math.sin(a) * 200, -S / 2 + 6, S / 2 - 6) }); }
  const hpm = M.diff * (1 + w * .04);
  for (let j = 0; j < n; j++) { const p = pts[j % dirs]; G.later(j * .05, () => { let q = { x: p.x + rnd(-8, 8), z: p.z + rnd(-8, 8) }; if (WM.blk[cellOf(q.x, q.z)]) q = spawnPoint(120, 999, true) || q; spawnZ(pk(), q.x, q.z, hpm); }); }
  if (w === D.waves && lv >= 2) G.later(3, () => { const p = pts[0]; spawnZ('mother', p.x, p.z, .6 + lv * .1); radio('管制', '大物が来る。母体だ！', true); sfx('warn'); G.bossTick = bossTick; });
  G.later(n * .05 + 1, () => { M.wDone = true; });
  const sc = { x: 0, z: 0 }; const ang = Math.atan2(pts[0].x, -pts[0].z); const dn = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
  radio('地上班', `第${w}波、${dn[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8]}から${dirs > 1 ? `ほか${dirs - 1}方向` : ''}来る！`, true); sfx('warn');
  G.hordeDir = { x: pts[0].x, z: pts[0].z, t: 10 };
}
G.onStructDead = (st) => { if (st.t === 'hq') return; radio('地上班', st.t === 'fac' ? `${st.label}がやられた！` : st.t === 'wall' ? '防壁が破られた！' : st.t === 'tower' ? '監視塔が倒れた！' : st.t === 'mg' ? '銃座が潰された！' : '', true); };
function arriveLZ() { G.ph = 'lz'; M.lzT = 22; radio('地上班', '回収地点に着いた。ヘリを待つ。'); sfx('radio'); G.canHold = false; G.hold = false; refreshPad(); G.objText = '回収地点を守れ'; G.obj = { x: M.lz.x, z: M.lz.z, label: 'LZ' }; }
function fail(why) { if (G.done) return; G.ph = 'out'; radio('管制', why, true); G.later(2.5, () => endMission(false, why)); G.done = true; }
G.onDown = (h, why) => { radio('地上班', why === 'ff' ? '誤射だ！味方がやられた！' : pick(['一人倒れた！', '負傷者！援護を！', 'やられた、起こしてくれ！']), true); sfx('warn'); };
G.onHumanDead = (h, why) => { if (h.kind === 'civ') radio('地上班', why === 'ff' ? '民間人に当たった…！' : '民間人がやられた！', true); else radio('地上班', '一人失った。', true); };
let ffT = 0; G.onFF = () => { if (G.t - ffT > 4) { ffT = G.t; radio('地上班', pick(['こっちを撃つな！', '近すぎる！', '味方に当たってる！']), true); sfx('warn'); } };
G.onScream = (i) => { radio('地上班', '叫ぶ奴がいる！群れが速くなるぞ！', true); sfx('scream', Z.x[i], Z.z[i], 1); };
G.onTruckDead = () => radio('車列', '一台やられた！', true);
G.onTruckOut = () => { radio('車列', '一台、町を抜けた。'); };
G.onNestDead = () => { radio('管制', '巣を一つ破壊。'); };
G.onRevive = () => radio('地上班', '立てる。まだ戦える。');
G.onOverheat = () => { };
let lastT = 0;
function endMission(win, why) {
  if (G.state !== 'play' && G.state !== 'pause') return;
  G.state = 'result'; firing = false; document.exitPointerLock?.(); engineStop();
  sfx(win ? 'win' : 'lose');
  const sols = H.filter(h => h.kind === 'sol');
  let stars = 0; const D = M.def;
  if (win) { stars = 1; if (U2.solLost === 0 && U2.civLost === 0 && (D.type !== 'convoy' || T.every(t => t.hp > 0))) stars++; if (U2.ff === 0) stars++; }
  const depot = 1 + .12 * facLv('depot');
  let sup = 0, surv = 0;
  if (M.mode === 'basedef') {
    const hq = G.hq; if (win) { stars = 1; if (hq.hp >= hq.max * .5) stars++; if (U2.ff === 0) stars++; }
    const facLost = ST.filter(st => st.t === 'fac' && st.dead).length;
    sup = Math.round(((win ? 180 + 70 * M.lv : 40 + 15 * M.wave) + G.kills * .6 + (win ? stars * 40 : 0)) * depot * (1 - facLost * .1));
    surv = win ? 3 : 0;
    if (win) { SV.bd.best = Math.max(SV.bd.best || 0, M.lv); SV.bd.lv = M.lv + 1; }
  } else if (M.mode === 'campaign') {
    sup = Math.round(((win ? 140 + 70 * M.r + 22 * M.m : 50) + G.kills * .6 + (win ? stars * 40 : 0)) * depot);
    surv = win ? (D.type === 'rescue' ? H.filter(h => h.kind === 'civ' && !h.dead).length : D.type === 'boss' ? 5 : 2) : 0;
    const prev = SV.prog[M.r][M.m] || 0; if (win) SV.prog[M.r][M.m] = Math.max(prev, stars);
    if (win && !prev) { sup += 100; }
  } else {
    sup = Math.round((60 + G.kills * .5 + G.t * .6) * depot); surv = Math.floor(G.t / 120);
    if (M.mode === 'endless') SV.best.endless = Math.max(SV.best.endless || 0, Math.floor(G.t));
    if (M.mode === 'daily') { if (SV.daily.day !== M.daily) SV.daily = { day: M.daily, best: 0 }; if (win) SV.daily.best = Math.max(SV.daily.best, stars); if (win) sup += 300; }
  }
  SV.sup += sup; SV.surv += surv; SV.stats.kills += G.kills; SV.stats.ff += U2.ff; SV.stats.missions++;
  save();
  const acc = G.shots ? Math.round(100 * Math.min(1, G.kills / Math.max(1, G.shots))) : 0;
  showResult({ win, why, stars, sup, surv, kills: G.kills, t: G.t, ff: U2.ff, lost: U2.solLost, civLost: U2.civLost, M, nSol: sols.length, killsT: G.killsT, shots: G.shots });
  $('#pad').classList.add('hide'); $('#hint').classList.add('hide');
}
G.endMission = endMission;
function pause() { if (G.state !== 'play') return; G.state = 'pause'; firing = false; showPause(); $('#hint').classList.add('hide'); }
function resume() { if (G.state !== 'pause') return; G.state = 'play'; hideAll(); if (!isTouch && !G.noLock) cvs.requestPointerLock?.(); }
G.resume = resume; G.pause = pause;
G.abort = () => { G.state = 'play'; endMission(false, '撤退した。'); };

// ---- 題字の裏で回る街 ----
function attract() {
  clearUnits(); clearFx(); clearShells(); timers.length = 0;
  M = { r: 0, m: 0, mode: 'attract', reg: REGIONS[0], def: { type: 'defend', pool: { walk: 1, run: .3, bloat: .1 } }, diff: 1 }; G.M = M;
  buildMap('suburb', 4242, 'defend');
  const p = WM.inter.slice().sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0];
  addBags(p.x, p.z, 5.5);
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28; const h = addHuman('sol', 'rifle', p.x + Math.cos(a) * 3, p.z + Math.sin(a) * 3); h.tx = h.x; h.tz = h.z; h.hp = h.max = 99999; }
  for (let i = 0; i < 160; i++) { const q = { x: rnd(-S / 2, S / 2), z: rnd(-S / 2, S / 2) }; if (Math.hypot(q.x - p.x, q.z - p.z) > 40 && !WM.blk[cellOf(q.x, q.z)]) spawnZ(R() < .2 ? 'run' : 'walk', q.x, q.z); }
  G.orbitTarget = { x: p.x, z: p.z }; G.orbit.x = p.x; G.orbit.z = p.z; G.aim.x = p.x + 30; G.aim.z = p.z; G.sqC = { x: p.x, z: p.z };
  G.weps = makeLoadout(['c40']); G.wi = 0; G.zi = 0; G.fov = 34;
  G.attractT = 0;
}
function attractTick(dt) {
  if (!M || M.mode !== 'attract') return;
  G.attractT += dt;
  // 群れの塊へ照準をゆっくり運び、たまに撃つ
  if (!G.atk || G.attractT > G.atk.t) {
    const i = nearestZ(G.sqC.x + rnd(-60, 60), G.sqC.z + rnd(-60, 60), 70, 14);
    if (i >= 0) G.atk = { x: Z.x[i], z: Z.z[i], t: G.attractT + 2.5 };
    else G.atk = { x: G.sqC.x + rnd(-40, 40), z: G.sqC.z + rnd(-40, 40), t: G.attractT + 2 };
  }
  G.aim.x += (G.atk.x - G.aim.x) * Math.min(1, dt * 1.5); G.aim.z += (G.atk.z - G.aim.z) * Math.min(1, dt * 1.5);
  if (G.plane && G.hit && Math.hypot(G.atk.x - G.aim.x, G.atk.z - G.aim.z) < 4 && Math.hypot(G.aim.x - G.sqC.x, G.aim.z - G.sqC.z) > 14) fire(G.weps[0], G.plane, G.hit, null);
  if (Z.alive < 120) { const q = spawnPoint(70, 999, true); if (q) for (let k = 0; k < 6; k++) spawnZ(R() < .2 ? 'run' : 'walk', q.x + rnd(-3, 3), q.z + rnd(-3, 3)); }
}
G.attract = attract;

// ---- 照準の状態(危険・誘導) ----
function aimState() {
  const w = G.weps[G.wi]; const r = (w.s.rocket ? w.s.spread + w.s.r : w.s.r) * 1.05 + .8;
  G.danger = false;
  if (G.hit.y < 2.5 && w.id !== 'c30') { for (const h of H) { if (h.dead || h.hidden || h.ride) continue; if (dist2(h.x, h.z, G.hit.x, G.hit.z) < r * r) { G.danger = true; break; } } for (const t of T) { if (t.gone || t.hp <= 0) continue; if (dist2(t.x, t.z, G.hit.x, G.hit.z) < (r + 3) * (r + 3)) { G.danger = true; break; } } }
  if (w.s.guided) {
    let best = null, bs = 0;
    for (let i = 0; i < Z.n; i++) { if (!Z.on[i]) continue; const d = dist2(Z.x[i], Z.z[i], G.hit.x, G.hit.z); if (d > 100) continue; const t = Z.ty[i]; const sc = (t === TYI.mother ? 50 : t === TYI.brute ? 10 : t === TYI.armor ? 3 : 1) / (1 + d * .05); if (sc > bs) { bs = sc; best = { zi: i }; } }
    for (const n of NE) if (!n.dead && dist2(n.x, n.z, G.hit.x, G.hit.z) < 144) best = { nest: n };
    G.lock = best;
  } else G.lock = null;
}

// ---- ループ ----
let prev = performance.now(), fpsAcc = 0, fpsN = 0, fpsT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.05, (now - prev) / 1000); prev = now;
  fpsAcc += dt; fpsN++; if (fpsAcc > 1) { G.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  const steps = G.state === 'play' ? (G.turbo || 1) : 1;
  for (let s = 0; s < steps; s++) step(dt);
  render(dt);
}
function step(dt) {
  G.dt = dt;
  if (G.state === 'pause' || G.state === 'result' && !G.keepSim) { return; }
  if (G.state === 'play' || G.state === 'title' || G.state === 'base') {
    G.t += dt; U.uTime.value = G.t;
    for (let i = timers.length - 1; i >= 0; i--) if (timers[i].t <= G.t) { const f = timers[i].f; timers.splice(i, 1); f(); }
    if (G.state === 'play') {
      if (keys.KeyW || keys.ArrowUp) slew(0, -500 * dt); if (keys.KeyS || keys.ArrowDown) slew(0, 500 * dt);
      if (keys.KeyA || keys.ArrowLeft) slew(-500 * dt, 0); if (keys.KeyD || keys.ArrowRight) slew(500 * dt, 0);
      if (G.bot) G.bot(dt);
      updateWeps(dt);
      for (const id of G.sups) if (G.supCd[id] > 0) G.supCd[id] -= dt;
      aimState();
      if ((firing || G.botFire) && G.hit) fire(G.weps[G.wi], G.plane, G.hit, G.lock);
      director(dt); missionTick(dt);
    } else attractTick(dt);
    updateUnits(dt); updateShells(dt); updateDrops(dt); updateFx(dt); updateDyn(dt);
    if (G.strikeLine) G.strikeLine.t -= dt;
    PP.flash = Math.max(0, PP.flash - dt * 2.2); PP.dim = Math.max(0, PP.dim - dt * .7);
  }
  updateCamera(dt);
}
function render(dt) {
  PP.time = G.t;
  renderUnits(G.t);
  lineBegin(); drawShells();
  for (let i = G.tracers.length - 1; i >= 0; i--) { const t = G.tracers[i]; t.t -= dt; if (t.t <= 0) { G.tracers.splice(i, 1); continue; } line(t.ax, t.ay, t.az, t.bx, t.by, t.bz, .9, .4); }
  lineEnd();
  renderThermal();
  drawHud(dt);
}
// ---- 起動 ----
initUI({ startMission, attract, missionDef });
PP.pal = SV.opt.pal || 0; PP.dde = SV.opt.dde || 0; setVol(SV.opt.vol ?? .8);
onResize(); attract(); G.state = 'title'; showTitle();
requestAnimationFrame(frame);
window.__hk = { ST, G, SV, Z, H, T, NE, U2, WM, startMission, slew, save, REGIONS, AIR, WEP, fire, PP, SH };
