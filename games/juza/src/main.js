// 起動・作戦の流れ・HUD・描画ループ
import * as THREE from 'three';
import { G, SV, save, rl, slotCount, starsOf, NTH } from './state.js';
import { THEATERS, missionInfo, MISSIONS_PER, EN, SUPPORTS, WALL_Z, CAL } from './defs.js';
import { flareLight } from './world.js';
import { scene, camera, renderer, soft, buildTheater, groundAt, resizeView, VIEW, setWallLook, setShadowQuality, world, FIELD_W } from './world.js';
import { initFx, updateFx, clearFx, setFxScale, setScale, explosion, snow, ember, smoke, sparks, flash, tracer, part, fire } from './fx.js';
import { initAudio, sfx, musicStart, musicStop, musicIntensity, setVol, AU } from './audio.js';
import { initEnemies, clearEnemies, spawnEnemy, buildWave, updateEnemies, renderEnemies, hurt, eshots } from './enemies.js';
import { initSlots, updateWeps, updateProjs, projs, screenToWorld } from './weapons.js';
import { initTray, updateTray, initDrag, addCrate, newCrate, toast, closePop, refreshCards, merge, autoFeed, buyCrate, feedTo } from './tray.js';
import { build, upgradeCost } from './weapons.js';
import { wepUnlocked } from './state.js';
import { WEP } from './defs.js';
import { Builder, WMAT } from './models.js';
import { rnd, clamp, mulberry, setRand, R, fmtTime } from './util.js';
import { showTitle, showResult, showPause, hideMenu, initUI } from './ui.js';

const $ = (s) => document.querySelector(s);
initFx(scene, camera); initEnemies(scene);
G.scene = scene;
const timers = [];
G.later = (t, f) => timers.push({ t: G.t + t, f });

// ---- 画質 ----
const isTouch = matchMedia('(pointer:coarse)').matches;
let quality = SV.opt.q >= 0 ? SV.opt.q : soft ? 0 : 2;
function applyQuality() {
  setShadowQuality(quality); setFxScale(quality === 0 ? .5 : quality === 1 ? .8 : 1); onResize();
}
function onResize() {
  const v = $('#view'), w = v.clientWidth, h = v.clientHeight;
  const pr = Math.min(devicePixelRatio || 1, quality === 0 ? (soft ? .6 : 1) : quality === 1 ? 1.25 : 2);
  resizeView(w, h, pr); setScale(h * pr, camera.fov);
  T_.portrait = w < h;
}
const T_ = { portrait: false };
addEventListener('resize', onResize);

// ---- 作戦 ----
let M = null, rs = R;
export function startMission(ti, mi, mode = 'campaign') {
  initAudio(); G.mode = mode;
  if (mode === 'endless') { M = { ...missionInfo(ti, 2), waves: 9999, name: '無限防衛', endless: 1 }; }
  else if (mode === 'daily') {
    const day = dayNo(); rs = mulberry(day * 7919 + 17); setRand(rs);
    const t = day % NTH; M = { ...missionInfo(t, Math.floor(rs() * 4) + 1), name: '今日の作戦', daily: day };
    M.mod = DAILY_MODS[day % DAILY_MODS.length]; M.hpMul *= 1.6;
  } else { setRand(Math.random); M = missionInfo(ti, mi); }
  G.mission = M; G.wave = 0; G.inter = 4.5; G.spawnQ = []; G.waveT = 0; G.boss = null;
  G.wallMax = Math.round(1000 * (1 + .2 * rl('wall')) * (M.mod?.wall || 1)); G.wall = G.wallMax; G.wallShow = G.wallMax;
  G.cash = M.cash + 80 * rl('cash') + (M.mod?.cash || 0); G.lootMul = 1 + .12 * rl('loot'); G.wireSlow = rl('wire') > 0;
  G.baseLv = 1 + rl('base') + (M.mod?.base || 0); G.fever = 0; G.feverT = 0; G.kills = 0; G.dmgDealt = 0; G.bestLv = G.baseLv; G.merges = 0; G.t = 0;
  G.supCd = {}; for (const id in SUPPORTS) G.supCd[id] = rl(id) ? 10 : 0; G.aimMode = null; G.manual = null; G.speedX = 1; G.shake = 0;
  timers.length = 0; clearEnemies(); clearFx(); projs.length = 0;
  buildTheater(M.th, (M.g + 1) * 13 + (M.daily || 0));
  initSlots(slotCount()); initTray();
  G.state = 'play'; hideMenu(); closePop();
  $('#hud').classList.remove('hide'); $('#tray').classList.remove('hide');
  $('#mName').textContent = mode === 'campaign' ? `${M.th.sub}・${M.th.n}　作戦${M.mi + 1}「${M.name}」` : `${M.th.n}　${M.name}${M.mod ? '・' + M.mod.n : ''}`;
  $('#bSpd b') && ($('#bSpd b').textContent = '×1');
  onResize(); musicStart(M.ti); musicIntensity(.15);
  banner(mode === 'campaign' ? `作戦「${M.name}」` : M.name, M.mod ? M.mod.d : `${M.th.n}。${M.waves < 999 ? M.waves + '波を凌げ。' : 'どこまで耐えられるか。'}`, 3);
  sfx('horn');
  if (!SV.seenHelp) { SV.seenHelp = 1; save(); G.later(1.2, () => toast('箱をタップで給弾、同じ口径に重ねて合体')); }
}
const DAILY_MODS = [
  { n: '豊富な補給', d: '箱の口径が1段上。ただし敵も硬い。', base: 1 },
  { n: '脆い防壁', d: '防壁が7割。資金は多め。', wall: .7, cash: 250 },
  { n: '潤沢な軍資金', d: '開始資金 +400。', cash: 400 },
  { n: '鉄の嵐', d: '装甲車両が多い。対戦車の出番。', heavy: 1 },
  { n: '空襲', d: '空の敵が多い。', air: 1 },
];
function dayNo() { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
G.dayNo = dayNo;
function startWave() {
  G.wave++; G.waveT = 0;
  G.spawnQ = buildWave(M, G.wave, R);
  if (M.mod?.heavy) for (let k = 0; k < 2 + G.wave / 3; k++) G.spawnQ.push({ t: rnd(5, 20), type: G.wave > 4 ? 'tank' : 'apc', x: rnd(-25, 25) });
  if (M.mod?.air) for (let k = 0; k < 2 + G.wave / 2; k++) G.spawnQ.push({ t: rnd(3, 25), type: G.wave > 3 && k % 3 === 0 ? 'heli' : 'drone', x: rnd(-25, 25) });
  G.spawnQ.sort((a, b) => a.t - b.t);
  const last = G.wave === M.waves, bossW = M.boss && last;
  if (bossW) { banner('大物、接近', EN[M.th.boss].n, 3.2); sfx('boss'); }
  else banner(last ? '最終波' : `第${G.wave}波`, waveNote(), 2.2);
  sfx('alarm', .6);
  musicIntensity(clamp(.3 + G.wave / (M.waves < 99 ? M.waves : 20) * .6, 0, 1));
}
function waveNote() {
  const types = new Set(G.spawnQ.map(q => q.type));
  if (types.has('tank') && G.wave > 1) return '戦車が来る。細い弾は弾かれる。大きな口径を';
  if (types.has('heli')) return '攻撃ヘリ。空を撃てる銃座で';
  if (types.has('drone')) return '自爆ドローンの群れ';
  if (types.has('apc')) return '装甲兵員車。歩兵を降ろす前に';
  if (types.has('spg')) return '自走砲が遠くから撃ってくる';
  if (types.has('bike')) return 'バイク兵は速い。爆薬を積んでいる';
  return '';
}
function waveCleared() {
  if (G.wave >= M.waves) { return endMission(true); }
  G.inter = 9; banner(`第${G.wave}波 撃退`, '次の波に備えよ', 1.8); sfx('up', .5);
  // 波の合間の補給: 箱2つ
  for (let k = 0; k < 2; k++) addCrate({ lv: G.baseLv, spec: null });
  if (M.endless && G.wave % 5 === 0) { G.cash += 100 + G.wave * 10; toast('増援の資金 +' + (100 + G.wave * 10)); }
}
function endMission(win) {
  if (G.state !== 'play') return;
  G.state = 'end'; musicStop(); closePop();
  const frac = G.wall / G.wallMax;
  const r = { win, M, wave: G.wave, kills: G.kills, dmg: G.dmgDealt, bestLv: G.bestLv, merges: G.merges, time: G.t, frac, stars: 0, medals: 0 };
  SV.stats.kills += G.kills; SV.stats.merges += G.merges; SV.stats.bestLv = Math.max(SV.stats.bestLv, G.bestLv);
  if (M.endless) {
    const best = SV.endless || 0; r.best = best;
    if (G.wave - 1 > best) { r.medals = Math.floor((G.wave - 1) / 5) - Math.floor(best / 5); SV.endless = G.wave - 1; r.newBest = 1; }
  } else if (M.daily) {
    if (win && !SV.daily[M.daily]) { SV.daily[M.daily] = 1; r.medals = 4; }
  } else if (win) {
    r.stars = 1 + (frac >= .5 ? 1 : 0) + (frac >= .85 ? 1 : 0);
    const key = M.ti + '-' + M.mi, old = SV.stars[key] || 0;
    if (r.stars > old) { r.medals = (r.stars - old) * (1 + M.ti); SV.stars[key] = r.stars; }
    SV.stats.missions++;
  }
  SV.medals += r.medals; save();
  sfx(win ? 'win' : 'lose');
  if (!win) { for (let k = 0; k < 8; k++) G.later(k * .2, () => explosion(rnd(-30, 30), 1, WALL_Z + rnd(-1, 1), 4)); }
  setTimeout(() => { $('#hud').classList.add('hide'); $('#tray').classList.add('hide'); showResult(r); G.state = 'title'; }, win ? 1800 : 2600);
  G.endT = G.t;
}
G.endMission = endMission;
G.quit = () => { G.state = 'title'; musicStop(); $('#hud').classList.add('hide'); $('#tray').classList.add('hide'); clearEnemies(); projs.length = 0; showTitle(); };
G.pause = () => { if (G.state !== 'play') return; G.state = 'pause'; showPause(); sfx('ui'); };
G.resume = () => { if (G.state !== 'pause') return; hideMenu(); G.state = 'play'; last = performance.now(); };
G.startMission = startMission;

// ---- 共有の関数 ----
G.hurtWall = (dmg, x) => {
  if (G.state !== 'play') return;
  G.wall -= dmg; G.wallHit = .3; if (dmg > 6) { sfx('wall', Math.min(1, dmg / 30)); G.shake = Math.max(G.shake, Math.min(.5, dmg / 80)); }
  if (G.wall <= 0) { G.wall = 0; endMission(false); }
};
G.addCash = (n, x, y, z) => { G.cash += n; if (n >= 6 || R() < .35) floatText('+' + n, x, y, z, n >= 60 ? 'big' : ''); if (n >= 10) sfx('cash', .4); };
G.addFever = (n) => { if (G.feverT > 0) return; const was = G.fever; G.fever = Math.min(100, G.fever + n); if (was < 100 && G.fever >= 100) { sfx('ui'); toast('熱狂射撃の準備よし'); } };
G.startFever = () => {
  if (G.fever < 100 || G.feverT > 0 || G.state !== 'play') { sfx('deny'); return; }
  G.fever = 0; G.feverT = 8 + 2 * rl('fever'); sfx('fever'); banner('熱狂射撃', '弾を減らさず、全銃座の連射1.5倍', 1.5);
};
let lastDefl = 0;
G.onDeflect = (e, x, y, z) => { if (G.t - lastDefl < .35) return; lastDefl = G.t; floatText('弾かれた', x, y + 1, z, 'df'); };
G.useSupport = (id) => {
  if (G.state !== 'play' || (G.supCd[id] || 0) > 0) { sfx('deny'); return; }
  if (SUPPORTS[id].aim) { G.aimMode = G.aimMode === id ? null : id; $('#aimTip').textContent = id === 's_arty' ? '砲撃する地点をタップ' : '攻撃機が焼き払う線をタップ'; $('#aimTip').classList.toggle('hide', !G.aimMode); sfx('ui'); return; }
  doSupport(id);
};
function doSupport(id, p) {
  G.supCd[id] = SUPPORTS[id].cd; G.aimMode = null; $('#aimTip').classList.add('hide');
  const hpm = M.hpMul;
  if (id === 's_repair') { G.wall = Math.min(G.wallMax, G.wall + G.wallMax * .25); sfx('build'); banner('応急修理', '防壁 +25%', 1.2); for (let k = 0; k < 12; k++) sparks(rnd(-34, 34), 2, WALL_Z, 4, [1, .9, .5], 4); }
  else if (id === 's_drop') { for (let k = 0; k < 3; k++) addCrate({ lv: G.baseLv + 2, spec: null }); sfx('crate'); sfx('jet', .4); banner('補給投下', `${CAL[G.baseLv + 1]}mm の箱 ×3`, 1.2); }
  else if (id === 's_arty') {
    sfx('whistle'); banner('砲撃支援', '着弾まで2秒', 1);
    for (let k = 0; k < 10; k++) G.later(1.8 + k * .22, () => { const x = p.x + rnd(-9, 9), z = p.z + rnd(-9, 9), y = groundAt(x, z); explosion(x, y, z, 5); sfx('boom', .9); G.shake = Math.max(G.shake, .3); for (const e of G.enemies) if (e.alive && e.d.kind !== 'air' && Math.hypot(e.x - x, e.z - z) < 7) hurt(e, 300 * hpm, { splash: 1, ap: .5, x, z }); });
  } else if (id === 's_air') {
    sfx('jet'); banner('航空攻撃', '伏せろ', 1);
    jetRun(p.z, hpm);
  }
}
// 攻撃機
const jetGeo = (() => { const b = Builder(); b.box(1.2, .9, 9, 0, 0, 0, 0x5a6470); b.box(10, .15, 2.4, 0, 0, .8, 0x4a5460); b.box(4, .12, 1.2, 0, .1, 4, 0x4a5460); b.box(.12, 2, 1.4, 0, 1, 4, 0x4a5460); b.box(.7, .5, 1.6, 0, .55, -2, 0x203040); b.cone(.6, 1.6, 0, 0, -5.2, 0x5a6470, 6, -Math.PI / 2); return b.build(); })();
const jet = new THREE.Mesh(jetGeo, WMAT); jet.visible = false; scene.add(jet);
let jetS = null;
function jetRun(z, hpm) { jetS = { t: 0, z, hpm, drop: 0 }; jet.visible = true; }
function updateJet(dt) {
  if (!jetS) return; jetS.t += dt; const T = jetS.t;
  const x = -120 + T * 110; jet.position.set(x, 26 - Math.sin(clamp(T / 2.2, 0, 1) * Math.PI) * 8, jetS.z); jet.rotation.set(0, -Math.PI / 2, Math.sin(T * 2) * .2);
  if (Math.random() < .8) part(false, x - 5, jet.position.y, jetS.z, 0, 0, 0, 1.2, 1, .8, .8, .8, .3, { s1: 3 });
  if (x > -FIELD_W - 4 && jetS.drop < 12 && x > -FIELD_W + jetS.drop * 5.6) {
    jetS.drop++; const bx = x, bz = jetS.z + rnd(-2, 2);
    G.later(.5, () => { const y = groundAt(bx, bz); explosion(bx, y, bz, 6); sfx('boom', 1); G.shake = Math.max(G.shake, .45); for (const e of G.enemies) if (e.alive && Math.hypot(e.x - bx, e.z - bz) < 8) hurt(e, 520 * jetS.hpm, { splash: 1, ap: .6, burn: 80 * jetS.hpm, x: bx, z: bz }); });
  }
  if (x > 140) { jet.visible = false; jetS = null; }
}

// ---- 浮かぶ文字 ----
const flEl = $('#fl'), floats = [];
const _v = new THREE.Vector3();
function floatText(s, x, y, z, cls = '') {
  if (floats.length > 30) { const f = floats.shift(); f.el.remove(); }
  const el = document.createElement('div'); el.className = 'fn ' + cls; el.textContent = s; flEl.appendChild(el);
  floats.push({ el, x, y, z, t: 0 });
}
function updateFloats(dt) {
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i]; f.t += dt; if (f.t > 1.1) { f.el.remove(); floats.splice(i, 1); continue; }
    _v.set(f.x, f.y + f.t * 2, f.z).project(camera);
    if (_v.z > 1) { f.el.style.opacity = 0; continue; }
    const sx = (_v.x * .5 + .5) * VIEW.w, sy = (-_v.y * .5 + .5) * VIEW.h;
    f.el.style.transform = `translate(${sx | 0}px,${sy | 0}px) translate(-50%,-50%)`; f.el.style.opacity = f.t > .7 ? (1.1 - f.t) / .4 : 1;
  }
}
// ---- 掲示 ----
let banT = 0;
function banner(a, b, t = 2) { const el = $('#banner'); el.querySelector('.a').textContent = a; el.querySelector('.b').textContent = b || ''; el.style.opacity = 1; banT = t; }
G.banner = banner;

// ---- 入力(視界) ----
const view = $('#view'), xh = $('#xh');
let aimPtr = null;
function ndc(ev) { const r = view.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * 2 - 1, y: -((ev.clientY - r.top) / r.height * 2 - 1), px: ev.clientX - r.left, py: ev.clientY - r.top }; }
view.addEventListener('pointerdown', (ev) => {
  if (G.state !== 'play') return; initAudio();
  if (ev.target.closest('#inter')) return;
  const n = ndc(ev);
  if (G.aimMode) { const p = screenToWorld(n.x, n.y, camera); if (Math.abs(p.x) < 60 && p.z < WALL_Z - 8) doSupport(G.aimMode, p); else toast('戦場の中を選んで'); return; }
  aimPtr = ev.pointerId; try { view.setPointerCapture(ev.pointerId); } catch (e) { }
  setManual(n);
});
view.addEventListener('pointermove', (ev) => { if (aimPtr === ev.pointerId) setManual(ndc(ev)); });
const endAim = (ev) => { if (aimPtr === ev.pointerId) { aimPtr = null; G.manual = null; xh.style.display = 'none'; } };
view.addEventListener('pointerup', endAim); view.addEventListener('pointercancel', endAim);
let manN = null;
function setManual(n) { manN = n; xh.style.display = 'block'; xh.style.left = n.px + 'px'; xh.style.top = n.py + 'px'; }
addEventListener('keydown', (ev) => {
  if (ev.code === 'Escape' || ev.code === 'KeyP') { if (G.state === 'play') G.pause(); else if (G.state === 'pause') G.resume(); }
  if (G.state !== 'play') return;
  if (ev.code === 'Space') { ev.preventDefault(); G.startFever(); }
  if (ev.code === 'KeyB') document.querySelector('#bBuy')?.click();
  if (ev.code === 'KeyF') document.querySelector('#bSpd')?.click();
  if (ev.code === 'KeyN' && G.inter > 0) G.inter = .01;
});
$('#bNext').onclick = () => { if (G.inter > 0) G.inter = .01; };
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play' && !G.noPause) G.pause(); });

// ---- HUD ----
const H = { wave: $('#mWave'), wallI: $('#wallBar i'), wallU: $('#wallBar u'), wallN: $('#wallN'), cash: $('#cash'), boss: $('#bossBox'), bossI: $('#bossBar i'), bossN: $('#bossN'), fever: $('#feverBox i'), inter: $('#inter'), interT: $('#interT'), vign: $('#vign'), fglow: $('#feverGlow') };
let hudT = 0;
function updateHud(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = .08;
  H.wave.textContent = M.endless ? `第${Math.max(1, G.wave)}波` : `第${Math.max(1, G.wave)}波 / ${M.waves}`;
  const f = G.wall / G.wallMax; G.wallShow += (G.wall - G.wallShow) * .15;
  H.wallI.style.width = (f * 100) + '%'; H.wallU.style.width = (G.wallShow / G.wallMax * 100) + '%'; H.wallN.textContent = Math.ceil(G.wall) + ' / ' + G.wallMax;
  H.cash.innerHTML = Math.floor(G.cash).toLocaleString() + '<small>資金</small>';
  const b = G.boss && G.boss.alive ? G.boss : null; H.boss.classList.toggle('hide', !b);
  if (b) { H.bossN.textContent = b.d.n; H.bossI.style.width = (b.hp / b.max * 100) + '%'; }
  H.fever.style.width = (G.feverT > 0 ? G.feverT / (8 + 2 * rl('fever')) * 100 : G.fever) + '%';
  H.inter.classList.toggle('hide', !(G.inter > 0 && G.wave > 0)); H.interT.textContent = `次の波まで ${Math.ceil(G.inter)}`;
  H.vign.style.boxShadow = `inset 0 0 ${80 + (G.wallHit > 0 ? 60 : 0)}px rgba(255,40,20,${(G.wallHit > 0 ? .35 : 0) + (f < .3 ? .25 : 0)})`;
  H.fglow.style.opacity = G.feverT > 0 ? 1 : 0;
}

// ---- 更新 ----
function update(dt) {
  G.t += dt;
  for (let i = timers.length - 1; i >= 0; i--) if (G.t >= timers[i].t) { const f = timers[i].f; timers.splice(i, 1); f(); }
  if (G.state === 'play') {
    if (G.inter > 0) { G.inter -= dt; if (G.inter <= 0) { G.inter = 0; startWave(); } }
    else if (G.wave > 0) {
      G.waveT += dt;
      while (G.spawnQ.length && G.spawnQ[0].t <= G.waveT) { const q = G.spawnQ.shift(); spawnEnemy(q.type, q.x, q.type === 'b_ship' ? -214 : -172 - rnd(0, 10)); if (EN[q.type].boss) { sfx('boss'); G.shake = .5; } }
      if (!G.spawnQ.length && !G.enemies.some(e => e.alive)) waveCleared();
    }
    if (G.feverT > 0) G.feverT = Math.max(0, G.feverT - dt);
    for (const id in G.supCd) G.supCd[id] = Math.max(0, G.supCd[id] - dt);
    if (G.wallHit > 0) G.wallHit -= dt;
    G.manual = aimPtr !== null && manN ? screenToWorld(manN.x, manN.y, camera) : null;
  }
  updateEnemies(dt); updateWeps(dt); updateProjs(dt); updateJet(dt);
  if (G.state === 'play') updateTray(dt);
  // 天候
  const th = M.th;
  if (th.id === 'snow') for (let k = 0; k < 2; k++) snow(0, -40);
  if (th.id === 'ruin' && Math.random() < .5) ember(0, 0);
  if (th.id === 'desert' && Math.random() < .15) part(false, rnd(-60, 60), rnd(0, 3), rnd(-150, -10), rnd(3, 6), rnd(-.2, .4), 0, 3, 1.5, .8, .65, .5, .12, { s1: 4 });
  setWallLook(G.wall / G.wallMax);
  // 照明弾
  if (th.night) {
    flareT -= dt;
    if (flareT <= 0) { flareT = 11; flare = { x: rnd(-25, 25), y: 55, z: rnd(-130, -70), t: 0 }; sfx('pop', .4); }
    if (flare) { flare.t += dt; flare.y -= dt * 3.2; flare.x += dt * .8; const f = clamp(flare.t / .6, 0, 1) * clamp((13 - flare.t) / 2, 0, 1); flareLight.position.set(flare.x, flare.y, flare.z); flareLight.intensity = f * 700 * (.9 + Math.random() * .2); part(true, flare.x, flare.y, flare.z, 0, 0, 0, .1, 5, 1, .95, .8, 1); if (Math.random() < .5) part(false, flare.x, flare.y + .5, flare.z, rnd(-.3, .3), .5, 0, 4, 1, .6, .6, .6, .25, { s1: 4 }); if (flare.t > 13) { flare = null; flareLight.intensity = 0; } }
  } else flareLight.intensity = 0;
}
let flareT = 2, flare = null;
// ---- カメラ ----
const camBase = new THREE.Vector3(), camLook = new THREE.Vector3();
function updateCam(dt) {
  const p = T_.portrait;
  camBase.set(0, p ? 9.5 : 8.4, p ? 11.5 : 10.5); camLook.set(0, p ? -2 : -1, p ? -46 : -55);
  const s = G.shake; G.shake = Math.max(0, G.shake - dt * 2.5);
  camera.position.set(camBase.x + rnd(-1, 1) * s * .5, camBase.y + rnd(-1, 1) * s * .4 + Math.sin(G.t * .6) * .05, camBase.z + rnd(-1, 1) * s * .3);
  camera.lookAt(camLook.x + rnd(-1, 1) * s * .3, camLook.y + rnd(-1, 1) * s * .3, camLook.z);
}
// ---- ループ ----
let last = performance.now(), fpsAcc = 0, fpsN = 0, fpsT = 0, lowT = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let rdt = Math.min(.05, (now - last) / 1000); last = now;
  fpsAcc += rdt; fpsN++; fpsT += rdt;
  if (fpsT > 1) { G.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; fpsT = 0; if (SV.opt.q < 0 && G.state === 'play') { if (G.fps < 28 && quality > 0) { lowT++; if (lowT > 2) { quality--; applyQuality(); lowT = 0; } } else lowT = 0; } }
  if (M && (G.state === 'play' || G.state === 'end')) {
    const sub = G.turbo || (G.speedX > 1 ? 2 : 1);
    for (let k = 0; k < sub; k++) update(rdt);
    updateHud(rdt); updateFloats(rdt);
    banT -= rdt; if (banT <= 0) $('#banner').style.opacity = 0;
  } else if (M && G.state === 'title') { G.t += rdt; }
  if (M) { renderEnemies(G.t); updateFx(G.state === 'pause' ? 0 : rdt, groundAt); }
  updateCam(rdt);
  const flag = world.getObjectByName('flag'); if (flag) { const pa = flag.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, Math.sin(G.t * 5 + x * 2) * .15 * (x + 1.2)); } pa.needsUpdate = true; }
  renderer.render(scene, camera);
}
// ---- 起動 ----
// 題字の背景として戦域を一つ組んでおく
M = missionInfo(0, 0); G.mission = M; buildTheater(THEATERS[0], 3); initSlots(2);
initDrag(); initUI(); applyQuality(); setVol(SV.opt.vol, SV.opt.mus);
showTitle();
requestAnimationFrame(loop);
G.setQuality = (q) => { SV.opt.q = q; save(); quality = q < 0 ? (soft ? 0 : 2) : q; applyQuality(); };

// テスト用
window.__jz = { G, SV, save, rl, merge, autoFeed, feedTo, buyCrate, build, upgradeCost, wepUnlocked, WEP, startMission, spawnEnemy, EN, addCrate, newCrate, soft, get quality() { return quality; }, camera, screenToWorld, refreshCards, renderer };
