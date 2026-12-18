// 起動・ゲームの流れ・描画
import * as THREE from 'three';
import { G, DIFFS, LEVELS, RAR } from './state.js';
import { rnd, clamp, lerp, TAU, mulberry, fmtTime, pick, R } from './util.js';
import { THEMES, buildStage, clearStage, groundAt, rayWorld } from './terrain.js';
import { initFx, updateFx, clearFx, setFxScale, burst, ring, explosion, part, tracer, setSmokeTint } from './fx.js';
import { initAudio, sfx, musicStart, musicStop, musicIntensity, setVol, AU } from './audio.js';
import { IN, initInput, endFrame, press, lock, unlock } from './input.js';
import { createPlayer, updatePlayer, updatePlayerModel, CAM, updateAim, AIM, calcStats, giveItem, addXp, itemCount, camBasis } from './player.js';
import { SURV, SURV_ORDER } from './survivors.js';
import { spawnEnemy, updateEnemy, updateEnemyModel, removeEnemy, updateDirector, resetDirector, populateMonsters, setEnemyScene, spawnBoss, ETYPES, BOSS_BY_STAGE, DIR, enemyLevel } from './enemies.js';
import { updateProjs, updateZones, spawnProj, missile, bolt, hurt, kill, buff, hasBuff, inRadius } from './combat.js';
import { setWorldScene, populate, buildTeleporter, interact, interPrompt, costText, updatePickups, updateAllies, dropItem, spawnOrb, spawnAmmo, spawnGoldBag, spawnLunar, addGold, spawnDrone, spawnTurret, spawnGuard, rollItem, itemIcon, addInter } from './world.js';
import { ITEMS, EQUIP } from './items.js';
import { initTouch, showTouch } from './touch.js';
import { initHud, updateHud, showPickup, toast, announce, hitMark, buildBook, renderTab, endScreen, buildSelect, hurtFlash } from './hud.js';

// ---- 描画の準備 ----
const canvas = document.getElementById('c');
const soft = (() => { try { const gl = document.createElement('canvas').getContext('webgl2'); const d = gl && gl.getExtension('WEBGL_debug_renderer_info'); const r = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; return /swiftshader|llvmpipe|software/i.test(r); } catch (e) { return false; } })();
const isTouch = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 500;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !soft, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, 1, .1, 900);
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.4); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; scene.add(sun); scene.add(sun.target);
sun.shadow.camera.left = -45; sun.shadow.camera.right = 45; sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45; sun.shadow.camera.near = 1; sun.shadow.camera.far = 260; sun.shadow.bias = -.0008; sun.shadow.normalBias = .4;
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, t: { value: 0 } },
  vertexShader: 'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
  fragmentShader: `uniform vec3 top,bot,sunCol,sunDir;uniform float t;varying vec3 vp;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  void main(){float y=vp.y;vec3 c=mix(bot,top,smoothstep(-.05,.6,y));float s=max(0.,dot(vp,sunDir));c+=sunCol*(pow(s,350.)*2.+pow(s,8.)*.25);
  // 遠い星の破片(墜ちた星の名残)
  vec2 q=vec2(atan(vp.x,vp.z)*6.,y*14.);vec2 id=floor(q);float st=step(.985,h(id))*smoothstep(.1,.5,y);c+=st*.5*vec3(1.,.9,.8)*smoothstep(.4,.0,length(fract(q)-.5));
  gl_FragColor=vec4(c,1.);}`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat); sky.renderOrder = -1; scene.add(sky);
// 遠景の墜ちた星(空に浮かぶ巨大な残骸)
const wreck = new THREE.Group(); scene.add(wreck);
const wreckMat = new THREE.MeshBasicMaterial({ color: 0x302838, fog: false }), wreckEm = new THREE.MeshBasicMaterial({ color: 0xff9a50, fog: false });
{ const m = wreckMat, em = wreckEm;
  // 空に浮かぶ墜ちた星: 割れた球と、ひびから漏れる光
  const a = new THREE.Mesh(new THREE.IcosahedronGeometry(70, 1), m); wreck.add(a);
  const glow = new THREE.Mesh(new THREE.IcosahedronGeometry(66, 1), em); glow.scale.set(1.02, .2, 1.02); glow.rotation.z = .4; wreck.add(glow);
  for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(6 + (i % 4) * 4, 0), i % 4 ? m : em); s.position.set(Math.cos(i * 1.3) * (110 + i * 8), Math.sin(i * 2.1) * 50, Math.sin(i * 1.3) * (110 + i * 8)); s.rotation.set(i, i * 2, 0); wreck.add(s); }
  wreck.rotation.z = .3; }
scene.fog = new THREE.FogExp2(0xffffff, .008);
initFx(scene, camera);
setEnemyScene(scene); setWorldScene(scene);

// ---- 共有の関数 ----
const timers = [];
G.later = (t, f) => timers.push({ t: G.t + t, f });
G.spawnProj = spawnProj; G.missile = missile; G.bolt = bolt; G.sfx = sfx;
G.spawnOrb = spawnOrb; G.spawnAmmo = spawnAmmo; G.spawnGoldBag = spawnGoldBag; G.spawnLunar = spawnLunar;
G.addGold = addGold; G.interact = interact; G.spawnDrone = spawnDrone; G.spawnTurret = spawnTurret;
G.toast = toast; G.announce = announce;
G.shake = (v) => { CAM.shake = Math.max(CAM.shake, v); };
G.dmgTakenMul = 1;
G.onHitMark = hitMark;
G.onHurt = (d, info) => { hurtFlash(d / G.P.maxHp, info); CAM.shake = Math.max(CAM.shake, Math.min(.3, d / G.P.maxHp)); };
G.onGland = () => { const want = G.P.items.gland || 0; const have = G.allies.filter(a => a.guard && a.alive).length; for (let i = have; i < want; i++) spawnGuard(); };
G.onPickup = (id, eq) => { showPickup(id, eq); if (!eq) { G.meta.seen[id] = 1; G.saveMeta(); } };
G.onLevel = (lv) => { toast('昇格 Lv ' + lv, '#ffd870'); };
G.dropBanner = (x, y, z) => { const r = 16 + 8 * ((G.P.items.banner || 1) - 1); G.zones.push({ x, y, z, r, t: 30, tick: 0, dps: 0, team: 'p', kind: 'banner', col: 0xffd060 }); spawnBannerMesh(x, y, z, r); };
G.spawnDome = (x, y, z, r, t) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ color: 0x60ffa0, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, y, z); scene.add(m); G.later(t, () => scene.remove(m)); };
G.revealAll = () => { G.reveal = G.t + 12; };
const projPool = {};
G.makeProjMesh = (p) => {
  const k = p.kind + p.col;
  const list = projPool[k] || (projPool[k] = []);
  let m = list.pop();
  if (!m) {
    let geo;
    if (p.kind === 'missile' || p.kind === 'dagger') { geo = new THREE.ConeGeometry(p.size * .6, p.size * 3, 5); geo.rotateX(Math.PI / 2); }
    else if (p.kind === 'saw') { geo = new THREE.CylinderGeometry(p.size, p.size, .08, 12); }
    else if (p.kind === 'gren' || p.kind === 'mine') geo = new THREE.IcosahedronGeometry(p.size, 0);
    else geo = new THREE.IcosahedronGeometry(p.size, 1);
    m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: p.col }));
    if (p.kind === 'orb' || p.kind === 'preon') { const halo = new THREE.Mesh(new THREE.IcosahedronGeometry(p.size * 1.8, 1), new THREE.MeshBasicMaterial({ color: p.col, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false })); m.add(halo); }
    m.userData.k = k;
  }
  m.visible = true; m.position.set(p.x, p.y, p.z); scene.add(m); p.mesh = m;
};
G.freeProjMesh = (p) => { scene.remove(p.mesh); projPool[p.mesh.userData.k].push(p.mesh); p.mesh = null; };
function spawnBannerMesh(x, y, z, r) {
  if (G.sim) return;
  const g = new THREE.Group(); g.position.set(x, y, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4, 6), new THREE.MeshLambertMaterial({ color: 0x5a4a3a })); pole.position.y = 2; g.add(pole);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), new THREE.MeshLambertMaterial({ color: 0xd8a020, side: THREE.DoubleSide })); fl.position.set(.8, 3.4, 0); g.add(fl);
  const rg = new THREE.Mesh(new THREE.RingGeometry(r - .2, r, 64), new THREE.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: .5, side: THREE.DoubleSide })); rg.rotation.x = -Math.PI / 2; rg.position.y = .3; g.add(rg);
  scene.add(g); G.later(30, () => scene.remove(g));
}

// ---- 保存 ----
const SAVE = 'tsuisei_v1';
G.meta = { seen: {}, foes: {}, unlocked: {}, runs: 0, wins: 0, best: { stage: 0, time: 0, kills: 0 }, lunar: 0, opt: { sens: 1, fov: 78, vol: .7, mus: .45, q: soft ? 0 : 2, auto: true, inv: false } };
try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s) { Object.assign(G.meta, s); G.meta.opt = Object.assign({ sens: 1, fov: 78, vol: .7, mus: .45, q: soft ? 0 : 2, auto: true, inv: false }, s.opt || {}); } } catch (e) { }
G.saveMeta = () => { try { localStorage.setItem(SAVE, JSON.stringify(G.meta)); } catch (e) { } };
function applyOpt() {
  const o = G.meta.opt;
  CAM.sens = o.sens; CAM.fov = o.fov; IN.autoSprint = o.auto; IN.invert = o.inv; setVol(o.vol, o.mus);
  G.quality = o.q === 0 ? .6 : o.q === 1 ? .85 : 1;
  renderer.shadowMap.enabled = o.q > 0;
  const sz = o.q === 2 ? 2048 : 1024; if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  resize();
}
G.applyOpt = applyOpt;

// ---- 大きさ ----
let pr = 1;
function resize() {
  const q = G.meta.opt.q;
  const base = Math.min(devicePixelRatio || 1, q === 2 ? 1.5 : q === 1 ? 1 : .75);
  pr = clamp(base * autoScale, .5, 2);
  renderer.setPixelRatio(pr);
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  setFxScale(innerHeight * pr);
}
let autoScale = 1;
addEventListener('resize', resize);

// ---- 旅の流れ ----
G.surv = 'ranger';
function setTheme(T) {
  skyMat.uniforms.top.value.set(T.sky[0]); skyMat.uniforms.bot.value.set(T.sky[1]); skyMat.uniforms.sunCol.value.set(T.sun);
  scene.fog.color.set(T.fog); scene.fog.density = T.fogD;
  hemi.color.set(T.sky[1]); hemi.groundColor.set(T.amb); hemi.intensity = T.ambI;
  sun.color.set(T.sun); sun.intensity = T.sunI;
  const sd = new THREE.Vector3(.5, .8, .3).normalize(); skyMat.uniforms.sunDir.value.copy(sd); G.sunDir = sd;
  wreck.visible = true;
  const wc = new THREE.Color(T.sky[0]).lerp(new THREE.Color(T.fog), .3).multiplyScalar(.7);
  wreckMat.color.copy(wc); wreckEm.color.set(T.arena ? 0xd0a0ff : 0xffc080);
  setSmokeTint(new THREE.Color(T.g[1]).lerp(new THREE.Color(0xcccccc), .4).getHex());
}
function clearEntities() {
  for (const e of G.enemies) removeEnemy(e);
  G.enemies.length = 0;
  for (const p of G.projs) if (p.mesh) G.freeProjMesh(p);
  G.projs.length = 0;
  for (const o of G.inter) if (o.mesh) scene.remove(o.mesh);
  G.inter.length = 0;
  for (const p of G.pickups) if (p.mesh) scene.remove(p.mesh);
  G.pickups.length = 0;
  G.zones.length = 0;
  if (G.tp && G.tp.mesh) scene.remove(G.tp.mesh);
  timers.length = 0;
  clearFx();
}
function loadStage(final = false) {
  clearEntities();
  if (G.W) clearStage(G.W, scene);
  const themeIdx = final ? 5 : G.stage % 5;
  const seed = (G.seed * 31 + G.stage * 977 + (final ? 5555 : 0)) >>> 0;
  G.W = buildStage(themeIdx, seed, G.sim ? null : scene);
  if (!G.sim) setTheme(G.W.T);
  // 跳躍台の見た目
  if (!G.sim) for (const pd of G.W.pads) {
    const g = new THREE.Group(); g.position.set(pd.x, pd.y, pd.z);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, .4, 12), new THREE.MeshLambertMaterial({ color: 0x4a5058 })); b.position.y = .1; g.add(b);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .1, 16), new THREE.MeshBasicMaterial({ color: 0x60ffd0 })); t.position.y = .35; g.add(t);
    scene.add(g); G.W.objs.push(g); pd.mesh = t;
  }
  const P = G.P;
  P.x = G.W.start.x; P.z = G.W.start.z; P.y = G.W.start.y + 60; P.vx = P.vz = 0; P.vy = -30; P.grounded = false; P.lastSafe = { ...G.W.start };
  P.dots.length = 0;
  CAM.yaw = Math.atan2(G.W.tpPos.x - P.x, G.W.tpPos.z - P.z) + rnd(-1.2, 1.2);
  G.final = final;
  if (final) {
    G.tp = null;
    G.later(4, () => { const b = spawnEnemy('core', 0, 0, { level: enemyLevel() }); b.y = groundAt(G.W, 0, 0) + 14; G.bossList = [b]; announce('星喰いの核', '墜ちた星の心臓'); sfx('boss'); });
  } else {
    G.tp = buildTeleporter(G.W);
    populate(G.W);
    populateMonsters(G.W, 90 * G.coeff);
  }
  G.mountain = 0;
  G.stageT = 0;
  G.bossList = [];
  resetDirector(0);
  if (final) DIR.rate = .6; else DIR.rate = 1;
  // 味方を連れてくる
  for (const a of G.allies) { a.x = P.x + rnd(-3, 3); a.z = P.z + rnd(-3, 3); a.y = groundAt(G.W, a.x, a.z) + (a.kind === 'drone' ? 3 : 0); }
  G.allies = G.allies.filter(a => a.kind !== 'turret' || a.eng);
  for (const a of G.allies) if (a.kind === 'turret' && a.mesh) a.mesh.position.set(a.x, a.y, a.z);
  // 落下の演出
  G.landing = true;
  if (!G.sim) { const T = G.W.T; announce(final ? '星核' : T.name, final ? 'THE CORE' : (G.loop ? '第' + (G.loop + 1) + '巡 ・ ' : '') + '第' + (G.stage % 5 + 1) + 'の地 ・ ' + T.en); musicStart(final ? 5 : G.stage % 5); musicIntensity(0); }
}
G.newRun = (sid, diff, seed) => {
  G.surv = sid; G.diff = diff; G.seed = seed ?? (Math.random() * 1e9) >>> 0;
  G.stage = 0; G.loop = 0; G.runT = 0; G.t = 0; G.gold = 0; G.lunar = G.meta.lunar || 0; G.kills = 0;
  G.stats = { dmg: 0, taken: 0, items: 0, gold: 0, chests: 0, kills: 0, elites: 0, bosses: 0, maxHit: 0 };
  for (const a of G.allies) { if (a.mesh) scene.remove(a.mesh); if (a.M) scene.remove(a.M.root); }
  G.allies = [];
  if (G.P && G.P.model) scene.remove(G.P.model.root);
  G.P = createPlayer(sid, G.sim ? null : scene);
  G.dmgTakenMul = DIFFS[diff].dmgTaken;
  G.coeff = 1;
  G.state = 'play';
  G.meta.runs++; G.saveMeta();
  loadStage();
};
function updateCoeff() {
  const scale = DIFFS[G.diff].scale;
  G.coeff = (1 + .0506 * scale * G.runT / 60) * Math.pow(1.15, G.stage);
}
G.diffLevel = () => Math.min(LEVELS.length - 1, Math.floor((G.coeff - 1) / .75));
// 転送門
G.useTeleporter = () => {
  const tp = G.tp; if (!tp) return;
  if (tp.state === 'idle') {
    tp.state = 'charging'; tp.charge = 0;
    tp.r = G.P.items.converge ? 15 / G.P.items.converge : 30;
    sfx('tp'); announce('転送門 起動', '主が来る'); G.shake(.3);
    const opts = BOSS_BY_STAGE[G.stage % 5];
    const kind = pick(opts);
    G.bossList = spawnBoss(G.W, kind);
    for (let i = 0; i < (G.mountain || 0); i++) G.bossList.push(...spawnBoss(G.W, kind, { single: true }));
    for (const b of G.bossList) { b.tpBoss = true; G.meta.foes[b.kind] = 1; }
    G.saveMeta();
    if (G.P.items.banner) G.dropBanner(tp.x, tp.y, tp.z);
    musicIntensity(.8);
    if (tp.dome) { tp.dome.visible = true; tp.edge.visible = true; }
    return;
  }
  if (tp.state === 'done') nextStage();
};
G.enterFinal = () => { fadeTo(() => { G.stage++; loadStage(true); }); };
function nextStage() {
  fadeTo(() => {
    G.stage++;
    G.loop = Math.floor(G.stage / 5);
    if (G.stage === 2) unlock_('marks');
    if (G.stage === 5) unlock_('vang');
    G.P.hp = Math.max(G.P.hp, G.P.maxHp * .5);
    loadStage();
  });
}
function unlock_(sid) { if (!G.meta.unlocked[sid]) { G.meta.unlocked[sid] = 1; G.saveMeta(); G.later(6, () => toast('隊員解放: ' + SURV[sid].name, '#ffd870')); } }
let fading = false;
function fadeTo(fn) {
  if (fading) return; fading = true;
  const f = document.getElementById('fade');
  if (G.sim) { fn(); fading = false; return; }
  f.style.opacity = 1; G.state = 'trans';
  setTimeout(() => { fn(); G.state = 'play'; f.style.opacity = 0; fading = false; }, 700);
}
function updateTeleporter(dt) {
  const tp = G.tp; if (!tp) return;
  const P = G.P;
  if (tp.state === 'charging') {
    const inside = Math.hypot(P.x - tp.x, P.z - tp.z) < tp.r && Math.abs(P.y - tp.y) < 25;
    if (inside && P.alive) tp.charge = Math.min(1, tp.charge + dt / 90 * (G.P.items.converge ? 1.3 : 1));
    tp.inside = inside;
    const alive = G.bossList.filter(b => b.alive);
    if (tp.charge >= 1 && !alive.length) {
      tp.state = 'done'; sfx('tpdone'); announce('転送門 充填完了', '次の地へ進める'); musicIntensity(.15);
      // 残りの敵は消える
      for (const e of G.enemies) if (e.alive) { e.noReward = true; G.later(rnd(.2, 1.2), () => { if (e.alive) { burst(e.x, e.y + 1, e.z, 12, 4, 0xff7050, .5, .3); e.alive = false; } }); }
      // 戦利品
      const n = 1 + (G.mountain || 0);
      const bossKind = G.bossList.length ? G.bossList[0].kind : 'brood';
      for (let i = 0; i < n; i++) {
        const D = ETYPES[bossKind]; const id = (D.drop && R() < .2) ? D.drop : rollItem(R() < .1 ? 'r' : 'g');
        const a = Math.atan2(P.x - tp.x, P.z - tp.z) + (i - (n - 1) / 2) * .4;
        dropItem(tp.x, tp.y + 3, tp.z, id, { vx: Math.sin(a) * 5, vz: Math.cos(a) * 5, vy: 14 });
      }
      if (tp.dome) { tp.dome.visible = false; tp.edge.visible = false; }
      if (G.stage % 5 === 4) { // 星核への裂け目
        const a = rnd(TAU); addInter('portal', tp.x + Math.cos(a) * 9, tp.z + Math.sin(a) * 9);
        toast('星核への裂け目が開いた', '#c090ff');
      }
    }
  }
  if (tp.mesh) {
    tp.core.rotation.y += dt * (tp.state === 'charging' ? 4 : 1);
    const col = tp.state === 'done' ? 0x60d0ff : tp.state === 'charging' ? 0xff4030 : 0xff8060;
    tp.core.material.color.setHex(col); tp.ringM.material.color.setHex(col);
    tp.ringM.rotation.z += dt * 2; tp.ringM.scale.setScalar(1 + (tp.state === 'charging' ? tp.charge * .8 : 0));
    if (tp.dome && tp.dome.visible) { tp.dome.scale.setScalar(tp.r); tp.edge.scale.setScalar(tp.r); tp.dome.material.opacity = tp.inside ? .05 : .11; }
    if (tp.state === 'charging' && R() < .5) part(tp.x + rnd(-3, 3), tp.y + 1, tp.z + rnd(-3, 3), 0, rnd(4, 9), 0, .8, .4, 0xff6040);
  }
}
// ---- 死亡 ----
G.onPlayerDeath = (info) => {
  const P = G.P;
  if (P.items.dio) {
    giveItem(P, 'dio', -1); P.items.dioUsed = (P.items.dioUsed || 0) + 1;
    P.hp = P.maxHp; P.invuln = 3; P.dots.length = 0; sfx('rare'); announce('予備の心臓が動いた', 'REVIVED'); ring(P.x, P.y + .5, P.z, 8, 0xff6060, 1);
    for (const e of inRadius(P.x, P.y, P.z, 10, 'e')) hurt(e, { dmg: P.dmg * 5, src: P, proc: 0 });
    return;
  }
  P.alive = false; P.hp = 0; sfx('death');
  if (P.model) { explosion(P.x, P.y + 1, P.z, 3, 0xff6040); P.model.root.visible = false; }
  G.state = 'dying'; G.deathT = 0; G.deathBy = info && info.src && info.src.D ? (info.src.elite ? ({ fire: '灼', ice: '凍', bolt: '雷', venom: '蝕', void: '虚' })[info.src.elite] + 'の' : '') + info.src.D.name : (info && info.src === null ? '星の地形' : '何か');
  unlock();
  musicStop();
};
function finishRun(win) {
  const m = G.meta;
  if (win) m.wins++;
  const stg = G.stage + 1;
  if (stg > (m.best.stage || 0)) m.best.stage = stg;
  if (G.kills > (m.best.kills || 0)) m.best.kills = G.kills;
  if (win && (!m.best.time || G.runT < m.best.time)) m.best.time = G.runT;
  if (itemCount(G.P) >= 30) unlock_('eng');
  G.saveMeta();
  G.state = win ? 'win' : 'dead';
  showTouch(false);
  endScreen(win);
}
G.onEnemyKilled = (e, src, info) => {
  G.meta.foes[e.kind] = 1;
  if (e.D.final) { G.later(2.5, () => finishRun(true)); announce('星喰いの核 撃破', 'THE STAR IS SILENT'); sfx('tpdone'); for (const o of G.enemies) if (o !== e) o.alive = false; G.P.invuln = 99; }
  if (e.noReward) return;
  const v = e.cost * Math.pow(G.coeff, .6);
  addGold(v * .17 * (e.bonus || 1), true);
  addXp(G.P, e.cost * G.coeff * .18);
  if (!G.sim) { burst(e.x, e.y + e.h * .5, e.z, 10 + e.r * 6, 5 + e.r * 2, e.elite ? 0xffffff : 0xffd870, .5, .25); sfx('kill', .6, e.isBoss ? .5 : 1); if (src === G.P) hitMark(false, false, true); }
  // エリートの相(稀に)
  if (e.elite && ['fire', 'ice', 'bolt'].includes(e.elite) && R() < .015) dropItem(e.x, e.y + 1, e.z, 'asp' + e.elite, { equip: true });
};
G.onBlast = (x, y, z, r) => { const P = G.P; if (!P) return; const d = Math.hypot(P.x - x, P.z - z); if (d < 30) CAM.shake = Math.max(CAM.shake, Math.min(.3, r * .02 * (1 - d / 30))); };

// ---- 毎フレーム ----
const camPos = new THREE.Vector3(), camTarget = new THREE.Vector3();
function simStep(dt) {
  const P = G.P, W = G.W;
  G.t += dt;
  if (!G.landing && G.state === 'play') G.runT += dt;
  G.stageT += dt;
  updateCoeff();
  for (let i = timers.length - 1; i >= 0; i--) if (timers[i].t <= G.t) { const f = timers[i].f; timers.splice(i, 1); f(); }
  // 降下中は無敵
  if (G.landing) { P.invuln = .5; if (P.grounded) { G.landing = false; ring(P.x, P.y + .3, P.z, 6, 0xffb060, .6); burst(P.x, P.y + .5, P.z, 24, 8, 0xffc080, .5, .3); sfx('boom', .6); G.shake(.4); } }
  updatePlayer(P, dt, W);
  if (!G.landing) updateDirector(dt, P, W);
  for (const e of G.enemies) if (e.alive) updateEnemy(e, dt, W);
  // 死んだ敵を消す
  for (let i = G.enemies.length - 1; i >= 0; i--) { const e = G.enemies[i]; if (!e.alive) { if (!e.deadT) { e.deadT = G.t; if (e.despawn) { DIR.credit += e.cost * .8; } } if (G.t - e.deadT > (G.sim ? 0 : .15)) { removeEnemy(e); G.enemies.splice(i, 1); if (!e.despawn && !G.sim && e.M) { burst(e.x, e.y + e.h * .5, e.z, 16 + e.r * 8, 4 + e.r * 2, 0x302830, .8, .4 + e.r * .1, { add: false, grav: 9 }); } } } }
  updateProjs(dt, W);
  updateZones(dt);
  // 軍旗
  for (const z of G.zones) if (z.kind === 'banner' && Math.hypot(P.x - z.x, P.z - z.z) < z.r) buff(P, 'banner', .3);
  updateAllies(dt, P, W);
  updatePickups(dt, P, W);
  updateTeleporter(dt);
  // 一番近い調べる物
  G.focusInter = null;
  if (P.alive) {
    let best = null, bd = 1e9; const B = camBasis();
    for (const o of G.inter) {
      if (o.used && o.type !== 'tp') continue;
      if (o.type === 'tp' && o.tp.state === 'charging') continue;
      const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz), lim = o.big ? 6 : o.type === 'portal' ? 5 : 3;
      if (d > lim || Math.abs(o.y - P.y) > 3) continue;
      const facing = (dx * B.hx + dz * B.hz) / (d || 1);
      const score = d - facing * 1.5;
      if (score < bd) { bd = score; best = o; }
    }
    G.focusInter = best;
  }
}
let last = performance.now(), fpsAcc = 0, fpsN = 0, fpsT = 0, lowT = 0, highT = 0;
G.fps = 60;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now;
  if (dt > .1) dt = .1;
  fpsAcc += dt; fpsN++; if (fpsAcc > .5) { G.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; autoQuality(); }
  if (G.botFrame) G.botFrame(dt);
  if (G.state === 'play' || G.state === 'dying') {
    if (press('Escape') || (IN.wasLocked && !IN.locked && G.state === 'play' && !IN.touch && !IN.bot && !G.noPause)) { IN.wasLocked = false; pause(); }
    const sdt = G.state === 'dying' ? dt * .3 : dt;
    // 長いフレームは分けて進める
    const n = Math.ceil(sdt / (1 / 45));
    for (let i = 0; i < n; i++) simStep(sdt / n);
    if (G.state === 'dying') { G.deathT += dt; if (G.deathT > 2.2) finishRun(false); }
    if (press('Tab')) { G.tabOpen = !G.tabOpen; renderTab(G.tabOpen); }
  }
  if (IN.locked) IN.wasLocked = true;
  if (G.state === 'play' || G.state === 'dying' || G.state === 'pause' || G.state === 'trans') renderGame(dt);
  else if (G.state === 'select' || G.state === 'title' || G.state === 'menu') renderShowcase(dt);
  else renderer.render(scene, camera);
  endFrame();
}
function autoQuality() {
  if (G.state !== 'play') return;
  if (G.fps < 42) { lowT++; highT = 0; } else if (G.fps > 57) { highT++; lowT = 0; } else { lowT = 0; highT = 0; }
  if (lowT >= 4 && autoScale > .55) { autoScale = Math.max(.55, autoScale - .12); lowT = 0; resize(); }
  if (highT >= 10 && autoScale < 1) { autoScale = Math.min(1, autoScale + .1); highT = 0; resize(); }
}
const _v = new THREE.Vector3();
function renderGame(dt) {
  const P = G.P, W = G.W;
  if (!P || !W) return;
  updatePlayerModel(P, dt);
  for (const e of G.enemies) updateEnemyModel(e, dt);
  // カメラ
  CAM.zoom += ((CAM.zoomT || 0) - CAM.zoom) * Math.min(1, dt * 10);
  const B = camBasis();
  const pivot = camTarget.set(P.x, P.y + 1.7, P.z);
  const dist = lerp(5.2, 2.4, CAM.zoom), side = lerp(1.0, .7, CAM.zoom);
  let cx = pivot.x - B.fx * dist + B.rx * side, cy = pivot.y - B.fy * dist + .55, cz = pivot.z - B.fz * dist + B.rz * side;
  // 地形と壁で寄せる
  const dx = cx - pivot.x, dy = cy - pivot.y, dz = cz - pivot.z, L = Math.hypot(dx, dy, dz);
  const hit = rayWorld(W, pivot.x, pivot.y, pivot.z, dx / L, dy / L, dz / L, L + .4);
  const k = Math.max(.15, (hit - .4) / L);
  cx = pivot.x + dx * Math.min(1, k); cy = pivot.y + dy * Math.min(1, k); cz = pivot.z + dz * Math.min(1, k);
  cy = Math.max(cy, W.h(cx, cz) + .4);
  CAM.dist = L * Math.min(1, k);
  camPos.set(cx, cy, cz);
  // 揺れ
  CAM.shake = Math.max(0, CAM.shake - dt * 1.6);
  const s = CAM.shake * CAM.shake * 1.2;
  camera.position.set(cx + rnd(-s, s), cy + rnd(-s, s), cz + rnd(-s, s));
  const lookX = cx + B.fx, lookY = cy + B.fy + CAM.recoil, lookZ = cz + B.fz;
  camera.lookAt(lookX, lookY, lookZ);
  let baseFov = CAM.fov; const asp = innerWidth / innerHeight; if (asp < 1.3) { const h = baseFov * Math.PI / 180 * 1.3; baseFov = Math.min(100, 2 * Math.atan(Math.tan(h / 2) / asp) * 180 / Math.PI); }
  const fovT = baseFov * (P.sprinting ? 1.08 : 1) * lerp(1, .38, CAM.zoom);
  camera.fov += (fovT - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix();
  updateAim(P, W, camPos);
  // 光と影は隊員の周り
  const sd = G.sunDir || new THREE.Vector3(.5, .8, .3);
  sun.position.set(P.x + sd.x * 120, P.y + sd.y * 120, P.z + sd.z * 120); sun.target.position.set(P.x, P.y, P.z);
  sky.position.copy(camera.position);
  wreck.position.set(camera.position.x - 380, camera.position.y + 300, camera.position.z - 560); wreck.rotation.y += dt * .01;
  skyMat.uniforms.t.value += dt;
  if (W.lavaMesh) { W.lavaMesh.material.color.setHSL(.04, 1, .45 + Math.sin(G.t * 2) * .05); }
  if (W.pads) for (const pd of W.pads) if (pd.mesh) pd.mesh.material.color.setHSL(.45, 1, .5 + Math.sin(G.t * 4) * .15);
  for (const o of G.inter) if (o.swirl) o.swirl.rotation.z += dt;
  updateFx(dt, W);
  updateHud(dt, camera);
  renderer.render(scene, camera);
}
// ---- 選択画面の飾り ----
let show = null;
function renderShowcase(dt) {
  if (!show) {
    show = { t: 0 };
    G.stage = 0; G.sim = false;
    G.W = buildStage(0, 4242, scene); setTheme(G.W.T);
  }
  show.t += dt;
  const W = G.W, sx = W.start.x, sz = W.start.z, sy = W.h(sx, sz);
  if (G.state === 'select' && G.P && G.P.model) {
    const M = G.P.model; M.root.position.set(sx, sy, sz); M.root.rotation.y = show.t * .5 + Math.PI;
    M.root.visible = true;
    camera.position.set(sx + 0, sy + 1.6, sz + 4.4); camera.lookAt(sx - 1.4, sy + 1.1, sz);
    const animP = M; const sp = 0; G.P.t += dt;
    M.torso.rotation.x = 0; M.armR.rotation.x = -.3 + Math.sin(show.t) * .05; M.armL.rotation.x = -.2; M.head.rotation.y = Math.sin(show.t * .7) * .3;
  } else {
    const a = show.t * .03;
    camera.position.set(sx + Math.cos(a) * 60, sy + 26, sz + Math.sin(a) * 60); camera.lookAt(sx, sy + 4, sz);
  }
  sky.position.copy(camera.position);
  wreck.position.set(camera.position.x - 380, camera.position.y + 300, camera.position.z - 560); wreck.rotation.y += dt * .01;
  camera.fov = 60; camera.updateProjectionMatrix();
  sun.position.set(sx + 60, sy + 100, sz + 40); sun.target.position.set(sx, sy, sz);
  updateFx(dt, W);
  renderer.render(scene, camera);
}
G.showSurvivor = (sid) => {
  if (G.P && G.P.model) scene.remove(G.P.model.root);
  G.P = createPlayer(sid, scene);
};
// ---- 一時停止 ----
function pause() { if (G.state !== 'play') return; G.state = 'pause'; unlock(); document.getElementById('sPause').classList.add('on'); G.renderPause && G.renderPause(); }
G.resume = () => { document.getElementById('sPause').classList.remove('on'); G.state = 'play'; if (!IN.touch) lock(canvas); last = performance.now(); };
G.quitRun = () => { document.getElementById('sPause').classList.remove('on'); finishRun(false); };
G.toTitle = () => {
  G.state = 'title'; clearEntities(); for (const a of G.allies) { if (a.mesh) scene.remove(a.mesh); if (a.M) scene.remove(a.M.root); } G.allies = [];
  if (G.P && G.P.model) scene.remove(G.P.model.root); G.P = null;
  if (G.W) clearStage(G.W, scene); G.W = null; show = null; musicStop();
};
G.startRun = (sid, diff) => {
  initAudio();
  clearEntities(); if (G.W) clearStage(G.W, scene); G.W = null; show = null;
  G.newRun(sid, diff);
  document.querySelectorAll('.scr').forEach(x => x.classList.remove('on'));
  document.getElementById('hud').classList.remove('hide');
  showTouch(IN.touch);
  if (!IN.touch) lock(canvas);
  last = performance.now();
};
initInput(canvas, (locked) => { const cg = document.getElementById('clickgo'); cg.classList.toggle('hide', locked || G.state !== 'play' || IN.touch); });
document.getElementById('clickgo').onclick = () => lock(canvas);
IN.touch = isTouch; if (isTouch) document.body.classList.add('touch');
// テスト用
window.__ts = { G, hurt, CAM, IN, AIM, SURV, ITEMS, EQUIP, ETYPES, spawnEnemy, giveItem, dropItem, addGold, simStep, spawnBoss, renderer, scene, camera, soft, interact, calcStats, addInter, THEMES, nextStage: () => nextStage(), loadStage };
applyOpt();
initHud();
if (isTouch) initTouch();
requestAnimationFrame(frame);
