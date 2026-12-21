// 起動・一日の流れ・描画
import * as THREE from 'three';
import { B, BL, IT, ZT, DIFFS, DAYLENS, isWeapon, RECIPES } from './defs.js';
import { G, P, BAGN, BELTN, perk, xpNeed } from './state.js';
import { WD, W, H, SEA, generate, get, set, idx, surface, solidAt, applyDiff, townCenter, meta, inside, TOWN } from './world.js';
import { buildTiles, buildFaceLayers, LAYER, TS } from './tex.js';
import { makeMaterials, MATS, initChunks, updateChunks, clearChunks, CH } from './mesher.js';
import { LU } from './shade.js';
import { initInput, IN, press, down, endFrame, lock, unlock, initTouch } from './input.js';
import { updatePlayer, moveCamera, lookDir, eye, eyeH } from './player.js';
import { initInv, add, take, count, held, rollLoot, mk, addItem } from './inv.js';
import { Z, initZombies, spawnZ, updateZombies, drawZombies, noise, aliveCount, clearZ, hurtZ, TYPE } from './zombies.js';
import { computeField, PF } from './path.js';
import { ACT, updateAct, updateProj, dmgBlock, explode, spitAt, lookTarget, toggleDoor, ray, PROJ, ZONES, breakBlock } from './act.js';
import { initFx, updateFx, pushLights, burst, part, clearFx, flash } from './fx.js';
import { initAudio, sfx, ambience, setVol, AU } from './audio.js';
import { setTileData, icon } from './icons.js';
import { UI, updateHud, compass, toast, announce, hitMark, setPrompt, setProg, openInv, closeInv, renderInv, drawQueue, forceBelt, buildMap, markSeen, MAP, takeAll } from './ui.js';
import { rnd, irnd, pick, clamp, lerp, TAU, chance, fmtTime } from './util.js';
const $ = (s) => document.querySelector(s);
THREE.ColorManagement.enabled = false;
// ---- 描画の準備 ----
const canvas = $('#c');
G.soft = (() => { try { const gl = document.createElement('canvas').getContext('webgl2'); const d = gl && gl.getExtension('WEBGL_debug_renderer_info'); const r = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; return /swiftshader|llvmpipe|software/i.test(r); } catch (e) { return false; } })();
G.touch = matchMedia('(pointer:coarse)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !G.soft && !G.touch, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.autoClear = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 1, .05, 400);
const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
const OPT = Object.assign({ fov: 75, sens: 1, vol: .8, dist: G.soft ? 5 : 7, scale: G.soft ? .6 : 1, invY: false, guide: true }, (() => { try { return JSON.parse(LS.get('sekigetsu_opt') || '{}'); } catch (e) { return {}; } })());
G.sens = OPT.sens; G.invY = OPT.invY;
function saveOpt() { LS.set('sekigetsu_opt', JSON.stringify(OPT)); }
// 空
const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: LU.uSunDir, uMoon: { value: new THREE.Vector3() }, uNight: { value: 0 }, uRed: LU.uRed, uTime: LU.uTime };
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `uniform vec3 uTop,uHor,uSun,uMoon;uniform float uNight,uRed,uTime;varying vec3 vP;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  void main(){float y=vP.y;vec3 c=mix(uHor,uTop,smoothstep(-.02,.45,y));
  float s=max(dot(vP,uSun),0.);c+=vec3(1.,.85,.6)*(pow(s,600.)*3.+pow(s,12.)*.18)*(1.-uNight);
  float m=max(dot(vP,uMoon),0.);vec3 mc=mix(vec3(.85,.88,.95),vec3(1.,.22,.12),uRed);c+=mc*(smoothstep(.9994,.9997,m)*1.4+pow(m,60.)*.25*(1.+uRed*2.))*uNight;
  vec2 q=vec2(atan(vP.x,vP.z)*160.,y*240.);vec2 id=floor(q);float st=step(.985,h(id))*smoothstep(.35,.1,length(fract(q)-.5))*smoothstep(.0,.3,y)*uNight*(1.-uRed*.6);c+=st*vec3(.9,.9,1.)*(.6+.4*sin(uTime*3.+h(id)*30.));
  c*=1.-smoothstep(-.02,-.3,y)*.6;
  gl_FragColor=vec4(c,1.);}`,
}));
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
// 遠い山並み(霧に沈む縁)
initChunks(scene); initZombies(scene); initFx(scene);
// 割れ目の重ね
const crackMesh = new THREE.Mesh(new THREE.BufferGeometry(), null); crackMesh.frustumCulled = false; crackMesh.renderOrder = 3; scene.add(crackMesh);
// 落ちた荷物
const bagGeo = new THREE.BoxGeometry(.5, .35, .4), bagMat = new THREE.MeshBasicMaterial({ color: 0x6a5a3a });
const bagMeshes = [];
// ---- 手元(視点の前の道具) ----
const vmScene = new THREE.Scene(), vmCam = new THREE.PerspectiveCamera(60, 1, .01, 10);
const vmAmb = new THREE.AmbientLight(0xffffff, .5), vmDir = new THREE.DirectionalLight(0xffffff, .8); vmDir.position.set(.5, 1, .6); vmScene.add(vmAmb, vmDir);
const vmRoot = new THREE.Group(); vmScene.add(vmRoot); let vmId = null; const vmFlash = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd080 })); vmFlash.visible = false;
const LM = (c) => new THREE.MeshLambertMaterial({ color: c });
const bx = (w, h, d, c, x, y, z, p = vmRoot) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), LM(c)); m.position.set(x, y, z); p.add(m); return m; };
function buildVM(id) {
  vmRoot.clear(); vmId = id; const d = id ? IT[id] : null; const skin = 0xc09878, sleeve = 0x4a4a3a;
  const hand = new THREE.Group(); vmRoot.add(hand); vmRoot.userData.hand = hand;
  bx(.055, .055, .22, sleeve, .01, -.02, .14, hand); bx(.06, .05, .08, skin, 0, 0, 0, hand);
  const it = new THREE.Group(); vmRoot.add(it); vmRoot.userData.it = it;
  if (!d) { hand.position.set(.24, -.24, -.42); return; }
  hand.position.set(.24, -.27, -.42);
  if (d.k === 'gun') {
    const L = /rifle|sniper|hunting|lmg|shotgun|pump/.test(id) ? .62 : id === 'smg' ? .42 : .26;
    const col = /sniper|pump|smg|lmg/.test(id) ? 0x2a2c30 : 0x3a3c40;
    bx(.06, .08, L * .55, col, 0, 0, -L * .2, it); bx(.03, .03, L * .5, 0x1a1a1a, 0, .015, -L * .6, it);
    if (L > .3) bx(.05, .08, L * .35, /rifle|hunting|shotgun/.test(id) ? 0x6a4a2c : col, 0, -.02, L * .25, it);
    bx(.04, .1, .05, 0x3a2a20, 0, -.08, 0, it); if (d.mag > 6) bx(.035, .12, .05, 0x222222, 0, -.1, -.1, it);
    if (d.scope) bx(.035, .035, .16, 0x111111, 0, .07, -.08, it);
    if (id === 'revolver') bx(.07, .07, .07, 0x5a5e64, 0, .0, -.05, it);
    it.position.set(.17, -.19, -.52); it.scale.setScalar(.6); vmFlash.position.set(0, .015, -L * .85 - .05); it.add(vmFlash);
    hand.position.set(.15, -.24, -.4);
  } else if (d.k === 'bow') { if (id === 'xbow') { bx(.04, .05, .5, 0x6a4a2c, 0, 0, -.1, it); bx(.5, .03, .03, 0x4a4e54, 0, .02, -.3, it); } else { const g = new THREE.Mesh(new THREE.TorusGeometry(.32, .015, 4, 16, 2.2), LM(0x8a6038)); g.rotation.set(0, Math.PI / 2, Math.PI - 1.1); it.add(g); } it.position.set(.12, -.15, -.45); }
  else if (d.k === 'tool' || d.k === 'melee') {
    const hc = /steel|machete|knife/.test(id) ? 0xc0c8d0 : /pipe|sledge|hammer|axe|pick|shovel/.test(id) ? 0x8a9098 : 0x8a8a86;
    const handle = id === 'pipe' ? 0x6a6e74 : id === 'knife' ? 0xe0d8c0 : 0x7a5634;
    const len = id === 'knife' ? .2 : id === 'sledge' ? .7 : .55;
    bx(.035, len, .035, handle, 0, len / 2, 0, it);
    if (/axe/.test(id)) bx(.03, .12, .16, hc, 0, len - .06, -.07, it);
    else if (/pick/.test(id)) { const p = bx(.03, .05, .4, hc, 0, len - .03, 0, it); p.rotation.x = .2; }
    else if (id === 'shovel') bx(.14, .18, .02, hc, 0, len + .08, 0, it);
    else if (id === 'hammer') bx(.05, .06, .14, hc, 0, len - .04, 0, it);
    else if (id === 'sledge') bx(.12, .12, .24, 0x4a4e54, 0, len, 0, it);
    else if (id === 'club' || id === 'nailclub') { bx(.07, .3, .07, 0x8a6a44, 0, len - .1, 0, it); if (id === 'nailclub') for (let i = 0; i < 5; i++) bx(.12, .01, .01, 0xcccccc, 0, len - .2 + i * .05, 0, it); }
    else if (id === 'machete' || id === 'knife') bx(.01, len * 1.4, .05, hc, 0, len * 1.2, -.01, it);
    it.position.set(.24, -.3, -.46); it.scale.setScalar(.75); it.rotation.set(-.5, 0, -.2);
  } else {
    let c = 0x8a8a86; if (d.place && B[d.place]) c = { wood: 0x8a6a44, stone: 0x8a8a86, metal: 0x6a7078, earth: 0x6a4a30, soft: 0xc0b8a0, plant: 0x6a8a38 }[BL[B[d.place]].mat] || c;
    if (d.k === 'food') c = 0xa86a3a; if (d.k === 'drink') c = 0x5a9ac8; if (d.k === 'med') c = 0xe0dcd0; if (d.k === 'res') c = 0x9a8a6a;
    const s = d.place && BL[B[d.place]].shape === 'cube' ? .1 : .055; bx(s, s, s, c, 0, 0, 0, it); it.position.set(.22, -.22, -.5);
  }
}
// ---- 一日の色 ----
const C1 = new THREE.Color(), C2 = new THREE.Color();
function dayColors() {
  const t = G.tod; // 0..24
  // 5時に昇り21時に沈む (昼16時間・夜8時間)
  let sy, sx;
  if (t >= 5 && t <= 21) { const k = (t - 5) / 16; sy = Math.sin(k * Math.PI) * .95; sx = Math.cos(k * Math.PI); }
  else { const k = ((t - 21 + 24) % 24) / 8; sy = -Math.sin(k * Math.PI) * .7; sx = -Math.cos(k * Math.PI); }
  LU.uSunDir.value.set(sx * .8, sy, .35).normalize();
  skyU.uMoon.value.set(-sx * .8, -sy, -.3).normalize();
  const day = clamp(sy * 3.2 + .25, 0, 1); // 0 夜 1 昼
  const dusk = clamp(1 - Math.abs(sy) * 4, 0, 1) * (sy > -.25 ? 1 : 0);
  G.night = t >= 22 || t < 4; G.dark = day < .3;
  const red = G.blood ? 1 : G.bloodDusk || 0;
  LU.uRed.value = lerp(LU.uRed.value, red * (1 - day * .7), .02);
  skyU.uNight.value = 1 - day;
  C1.setRGB(.33, .52, .78).lerp(C2.setRGB(.9, .5, .3), dusk * .6).lerp(C2.setRGB(.02, .025, .045), 1 - day); skyU.uTop.value.copy(C1);
  C1.setRGB(.72, .8, .86).lerp(C2.setRGB(1, .6, .35), dusk * .8).lerp(C2.setRGB(.04, .045, .06), 1 - day);
  if (red) C1.lerp(C2.setRGB(.3, .04, .03), LU.uRed.value * .9);
  skyU.uHor.value.copy(C1); LU.uFogCol.value.copy(C1);
  LU.uSunCol.value.setRGB(1, .92, .8).lerp(C2.setRGB(1, .55, .3), dusk).multiplyScalar(day * .85);
  const moon = (1 - day) * .1;
  LU.uAmbSky.value.setRGB(.42, .46, .52).lerp(C2.setRGB(.5, .4, .35), dusk * .5).multiplyScalar(day * .9 + .05).add(C2.setRGB(moon * .6, moon * .7, moon));
  if (red) LU.uAmbSky.value.lerp(C2.setRGB(.22, .03, .02), LU.uRed.value * (1 - day));
  LU.uAmbIn.value.setRGB(.06, .058, .056).multiplyScalar(.35 + day * 1.5);
  LU.uFogD.value = (G.dark ? .028 : .013) * (P.water && get(Math.floor(P.x), Math.floor(P.y + eyeH()), Math.floor(P.z)) === B.water ? 6 : 1) * (red ? 1.25 : 1);
  if (get(Math.floor(P.x), Math.floor(P.y + eyeH()), Math.floor(P.z)) === B.water) LU.uFogCol.value.setRGB(.05, .15, .2);
  // 手元の光
  const ex = Math.floor(P.x), ez = Math.floor(P.z); const out = P.y + 1.6 >= WD.top[clamp(ex, 0, W - 1) + clamp(ez, 0, W - 1) * W] ? 1 : .15;
  const amb = (day * .85 + .07) * out + .05; vmAmb.intensity = amb * 1.2 + (P.flash ? .45 : 0); vmDir.intensity = day * out * .9;
  vmAmb.color.setRGB(1, red ? .5 : 1, red ? .45 : 1); if (P.flash && day < .5) vmAmb.intensity += .35;
  return day;
}
// ---- 光源の一覧 (松明・焚き火・炉) ----
let fixedLights = [], lightScanT = 0;
function scanLights() {
  fixedLights = []; const R = 40, px = Math.floor(P.x), pz = Math.floor(P.z), py = Math.floor(P.y);
  for (let y = Math.max(1, py - 16); y < Math.min(H, py + 20); y++) for (let z = pz - R; z <= pz + R; z++) for (let x = px - R; x <= px + R; x++) { if (!inside(x, y, z)) continue; const id = WD.b[x + z * W + y * W * W]; if (id && BL[id].light) { const l = BL[id].light; fixedLights.push({ x: x + .5, y: y + .8, z: z + .5, r: l[3], c: [l[0] * 1.3, l[1] * 1.3, l[2] * 1.3] }); } }
}
// ---- 割れ目 ----
function buildCracks() {
  G.crackDirty = false; const p = [], n = [], t = [], ii = []; let v = 0;
  const FN = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [i, d] of WD.dmg) {
    const x = i % W, z = ((i / W) | 0) % W, y = (i / (W * W)) | 0; if (Math.abs(x - P.x) > 24 || Math.abs(z - P.z) > 24) continue;
    const id = WD.b[i]; if (!id || BL[id].shape !== 'cube' && BL[id].shape !== 'frame' && BL[id].shape !== 'door') continue;
    const k = d / (BL[id].hp * (BL[id].built && WD.hpMul ? WD.hpMul : 1)); const L = LAYER[k > .66 ? 'crack3' : k > .33 ? 'crack2' : 'crack1'];
    const e = .003;
    const corners = [[[1 + e, -e, 1 + e], [1 + e, -e, -e], [1 + e, 1 + e, -e], [1 + e, 1 + e, 1 + e]], [[-e, -e, -e], [-e, -e, 1 + e], [-e, 1 + e, 1 + e], [-e, 1 + e, -e]], [[-e, 1 + e, 1 + e], [1 + e, 1 + e, 1 + e], [1 + e, 1 + e, -e], [-e, 1 + e, -e]], [[-e, -e, -e], [1 + e, -e, -e], [1 + e, -e, 1 + e], [-e, -e, 1 + e]], [[-e, -e, 1 + e], [1 + e, -e, 1 + e], [1 + e, 1 + e, 1 + e], [-e, 1 + e, 1 + e]], [[1 + e, -e, -e], [-e, -e, -e], [-e, 1 + e, -e], [1 + e, 1 + e, -e]]];
    for (let f = 0; f < 6; f++) { const nb = get(x + FN[f][0], y + FN[f][1], z + FN[f][2]); if (nb && BL[nb].opaque) continue; const sky = y + 1 >= WD.top[x + z * W] ? 15 : 3; for (let q = 0; q < 4; q++) { const c = corners[f][q]; p.push(Math.round((x + c[0]) * 16), Math.round((y + c[1]) * 16), Math.round((z + c[2]) * 16)); n.push(...FN[f]); t.push([0, 16, 16, 0][q], [16, 16, 0, 0][q], L, 3 | (sky << 2)); } ii.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Int16BufferAttribute(new Int16Array(p), 3)); g.setAttribute('aN', new THREE.Int8BufferAttribute(new Int8Array(n), 3)); g.setAttribute('aT', new THREE.Uint8BufferAttribute(new Uint8Array(t), 4)); g.setIndex(ii);
  crackMesh.geometry.dispose(); crackMesh.geometry = g; crackMesh.material = MATS.cut;
}
// ---- 荷物袋 ----
G.bags = [];
G.dropBag = (x, y, z, items, death) => { const b = { x, y: Math.floor(y) + .2, z, items: items.slice(), t: 0, death }; while (b.items.length < 16) b.items.push(null); G.bags.push(b); if (death) G.deathBag = b; return b; };
G.bagAt = (e, l, maxD) => { let best = null, bd = maxD; for (const b of G.bags) { const ox = b.x - e.x, oy = b.y + .15 - e.y, oz = b.z - e.z; const t = ox * l.x + oy * l.y + oz * l.z; if (t < 0 || t > bd) continue; const dx = e.x + l.x * t - b.x, dy = e.y + l.y * t - b.y - .15, dz = e.z + l.z * t - b.z; if (dx * dx + dy * dy + dz * dz < .16) { bd = t; best = b; } } return best; };
function updateBags(dt) {
  for (let i = G.bags.length - 1; i >= 0; i--) { const b = G.bags[i]; if (!b.items.some(Boolean) && G.open !== b) { G.bags.splice(i, 1); continue; } if (!solidAt(Math.floor(b.x), Math.floor(b.y - .25), Math.floor(b.z)) && b.y > 1) b.y = Math.max(b.y - dt * 6, Math.floor(b.y - .25) + .2 > 0 ? b.y - dt * 6 : 1); }
  while (bagMeshes.length < G.bags.length) { const m = new THREE.Mesh(bagGeo, bagMat); scene.add(m); bagMeshes.push(m); }
  bagMeshes.forEach((m, i) => { const b = G.bags[i]; m.visible = !!b; if (b) { m.position.set(b.x, b.y + .17, b.z); m.rotation.y = i; m.material = b.death ? bagMatD : bagMat; } });
}
const bagMatD = new THREE.MeshBasicMaterial({ color: 0xa83a24 });
// ---- 経験 ----
G.addXp = (n) => { P.xp += Math.round(n); while (P.xp >= xpNeed(P.lv)) { P.xp -= xpNeed(P.lv); P.lv++; P.pts++; toast('レベル ' + P.lv + ' · 技能点 +1 [K]', '#e0b050'); sfx('levelup'); } };
G.onGain = (id, n) => { if (n > 0) toast('+' + n + ' ' + IT[id].n); };
G.sfx = sfx; G.toast = toast; G.hitMark = hitMark; G.dmgBlock = dmgBlock; G.explode = explode; G.spit = spitAt;
G.callHorde = (x, z, n) => { for (let i = 0; i < n; i++) spawnNear(x, z, 12, 26, { aware: 1 }); };
G.hurt = (d, why) => {
  if (P.dead || G.god) return; d *= 1 - perk('tough') * .05; P.hp -= d; P.hurtT = .4; G.shake = Math.max(G.shake || 0, Math.min(.35, d / 40));
  $('#vig').style.opacity = clamp(.4 + d / 30, 0, .9); setTimeout(() => $('#vig').style.opacity = clamp(1 - P.hp / P.maxHp, 0, .5) * .6, 180);
  if (d > 3) sfx('hurt');
  if (P.hp <= 0) die(why);
};
G.hitPlayer = (d, e) => { G.hurt(d, 'zombie'); if (!e.T.animal && chance(.07 * (G.diffD ? G.diffD.zdmg : 1)) && P.infect <= 0) { P.infect = 3; toast('傷が膿んでいる: 感染', '#d0302a'); } else if (P.infect > 0) P.infect += 2; };
// ---- 新しい世界 ----
function resetPlayer() {
  P.hp = P.maxHp = 100; P.st = P.maxSt = 100; P.food = 80; P.drink = 80; P.sick = 0; P.infect = 0; P.dead = false; P.vx = P.vy = P.vz = 0; P.xp = 0; P.lv = 1; P.pts = 1; P.perks = {}; P.flash = false;
}
function newGame(seed, dayIdx, diffIdx) {
  G.seed = seed; G.daySec = DAYLENS[dayIdx].s; G.diff = diffIdx; G.diffD = DIFFS[diffIdx];
  loading('世界を生成しています…');
  setTimeout(() => {
    generate(seed); initInv(); resetPlayer();
    G.day = 1; G.tod = 7.5; G.blood = false; G.bloodN = 0; G.nextBlood = 7; G.queue = []; G.bags.length = 0; G.deathBag = null; G.stats = { kills: 0, loot: 0, built: 0, crafted: 0, bloods: 0, deaths: 0 }; G.kills = 0; G.guide = 0; G.heat = 0; G.wanderT = 1.5;
    MAP.seen.fill(0); clearZ(); PROJ.length = 0; ZONES.length = 0; clearFx();
    // 出発点: 町の西の森
    const tc = townCenter(); let sx = tc.e.x0 - 14, sz = tc.z + 6; P.x = sx + .5; P.z = sz + .5; P.y = surface(sx, sz); P.yaw = -Math.PI / 2; P.pitch = 0; P.spawn = null;
    for (const [id, n] of [['bandage', 2], ['water', 1], ['can', 1], ['torch', 2]]) add(id, n);
    afterWorld(); save(); start();
  }, 30);
}
function afterWorld() { buildMap(); clearChunks(); updateChunks(P.x, P.z, 0, true); scanLights(); WD.hpMul = 1 + perk('build') * .08; applyPerks(); }
function applyPerks() { P.maxHp = 100 + perk('tough') * 12; P.maxSt = 100 + perk('tough') * 10; WD.hpMul = 1 + perk('build') * .08; }
G.onPerk = applyPerks;
// ---- 保存 ----
const SK = 'sekigetsu_v1';
function packItems(L) { return L.map((s) => s ? [s.id, s.n, s.q || 0, s.d === undefined ? -1 : Math.round(s.d), s.a || 0, s.md || 0] : 0); }
function unpackItems(A) { return A.map((a) => { if (!a) return null; const o = { id: a[0], n: a[1] }; if (a[2]) o.q = a[2]; if (a[3] >= 0) { o.d = a[3]; o.md = a[5] || a[3]; } if (IT[a[0]] && IT[a[0]].mag !== undefined) o.a = a[4]; return o; }); }
export function save() {
  if (G.state !== 'play' && G.state !== 'pause' && G.state !== 'loading') return;
  try {
    const diff = []; for (const [i, v] of WD.diff) diff.push(i, v);
    const store = []; for (const [i, L] of WD.store) store.push([i, packItems(L)]);
    const dmg = []; for (const [i, v] of WD.dmg) dmg.push(i, Math.round(v));
    const s = { v: 1, seed: G.seed, daySec: G.daySec, diffI: G.diff, day: G.day, tod: G.tod, bloodN: G.bloodN, nextBlood: G.nextBlood, stats: G.stats, guide: G.guide,
      P: { x: P.x, y: P.y, z: P.z, yaw: P.yaw, hp: P.hp, st: P.st, food: P.food, drink: P.drink, infect: P.infect, xp: P.xp, lv: P.lv, pts: P.pts, perks: P.perks, spawn: P.spawn, sel: P.sel },
      bag: packItems(P.bag), belt: packItems(P.belt), queue: G.queue.map((q) => [RECIPES.indexOf(q.r), q.n, q.t]),
      bags: G.bags.map((b) => [b.x, b.y, b.z, packItems(b.items), b.death ? 1 : 0]),
      pois: WD.pois.map((p) => p.last || 0), seen: Array.from(MAP.seen).join(''), diff, store, dmg };
    if (!LS.set(SK, JSON.stringify(s))) throw new Error('storage'); G.savedAt = Date.now();
  } catch (e) { console.warn('save', e); toast('保存できなかった (容量)', '#ff7a5a'); }
}
function load() {
  let s = null; try { s = JSON.parse(LS.get(SK) || 'null'); } catch (e) { } if (!s) return false;
  loading('世界を読み込んでいます…');
  setTimeout(() => {
    G.seed = s.seed; G.daySec = s.daySec; G.diff = s.diffI; G.diffD = DIFFS[s.diffI];
    generate(s.seed); initInv(); resetPlayer();
    const ent = []; for (let i = 0; i < s.diff.length; i += 2) ent.push([s.diff[i], s.diff[i + 1]]); applyDiff(ent);
    for (const [i, L] of s.store) WD.store.set(i, unpackItems(L));
    for (let i = 0; i < (s.dmg || []).length; i += 2) WD.dmg.set(s.dmg[i], s.dmg[i + 1]);
    Object.assign(P, s.P); P.bag = unpackItems(s.bag); P.belt = unpackItems(s.belt);
    G.day = s.day; G.tod = s.tod; G.bloodN = s.bloodN; G.nextBlood = s.nextBlood; G.stats = s.stats; G.guide = s.guide || 0; G.blood = false; G.heat = 0; G.wanderT = 1;
    G.queue = (s.queue || []).filter((q) => RECIPES[q[0]]).map((q) => ({ r: RECIPES[q[0]], n: q[1], t: q[2] }));
    G.bags.length = 0; G.deathBag = null; for (const b of s.bags || []) G.dropBag(b[0], b[1], b[2], unpackItems(b[3]), b[4]);
    (s.pois || []).forEach((v, i) => { if (WD.pois[i]) WD.pois[i].last = v; });
    MAP.seen.fill(0); (s.seen || '').split('').forEach((c, i) => MAP.seen[i] = +c);
    clearZ(); PROJ.length = 0; ZONES.length = 0; clearFx();
    if (G.tod >= 22 && G.day === G.nextBlood) { G.tod = 21.5; }
    afterWorld(); start();
  }, 30);
  return true;
}
// ---- 画面の切り替え ----
function loading(t) { $('#title').classList.add('hide'); const m = $('#menu'); m.classList.remove('hide'); m.innerHTML = `<div class="panel" style="text-align:center"><h2>${t}</h2><p style="color:var(--dim)">ブロック 400万個を並べています</p></div>`; G.state = 'loading'; }
function start() { $('#menu').classList.add('hide'); $('#title').classList.add('hide'); $('#hud').classList.remove('hide'); if (G.touch) initTouchOnce(); G.state = 'play'; G.paused = false; forceBelt(); lock(); initAudio(); setVol(OPT.vol); if (G.day === 1 && G.tod < 8) announce('第1日', '生き延びろ。七日目の夜に、月が赤くなる。'); }
let touchInited = false; function initTouchOnce() { if (touchInited) return; touchInited = true; initTouch(); }
function titleScreen() {
  G.state = 'title'; $('#hud').classList.add('hide'); $('#menu').classList.add('hide'); $('#inv').classList.add('hide'); G.uiOpen = false;
  const t = $('#title'); t.classList.remove('hide'); const b = $('#tbtns'); b.innerHTML = '';
  const has = !!LS.get(SK); let info = '';
  if (has) { try { const s = JSON.parse(LS.get(SK)); info = '第' + s.day + '日 · Lv ' + s.P.lv + ' · ' + DIFFS[s.diffI].n; } catch (e) { } }
  const mk = (label, sub, cls, fn) => { const e = document.createElement('button'); e.className = 'btn ' + (cls || ''); e.innerHTML = label + (sub ? '<small>' + sub + '</small>' : ''); e.onclick = () => { initAudio(); sfx('click'); fn(); }; b.appendChild(e); return e; };
  if (has) mk('続きから', info, 'main', () => load());
  mk('新しく始める', '世界と難しさを選ぶ', has ? '' : 'main', newMenu);
  mk('操作と遊び方', '', '', helpMenu);
  mk('設定', '', '', () => settingsMenu(titleScreen));
  $('#tfoot').textContent = G.touch ? 'スマホ: 左で移動・右で視点・ボタンで操作' : 'マウスとキーボードで遊ぶ一人称サバイバル · WASD 移動 · 左クリック 叩く/撃つ · E 調べる · Tab 鞄';
}
function menuShell(html) { const m = $('#menu'); m.classList.remove('hide'); m.innerHTML = '<div class="panel">' + html + '</div>'; return m; }
function newMenu() {
  let dl = 1, df = 1, seed = (Math.random() * 99999) | 0;
  const m = menuShell(`<h2>新しく始める</h2>
  <div class="opt"><span>一日の長さ</span><div class="seg" id="nd">${DAYLENS.map((d, i) => `<button data-i="${i}">${d.n}</button>`).join('')}</div></div>
  <div class="opt"><span>難しさ</span><div class="seg" id="nf">${DIFFS.map((d, i) => `<button data-i="${i}">${d.n}</button>`).join('')}</div></div>
  <div class="opt"><span>世界の種</span><input id="ns" class="num" style="width:120px;background:#1c1916;color:var(--ink);border:1px solid var(--line);padding:6px" value="${seed}"></div>
  <p style="font-size:12px;color:var(--dim)">既定の長さでは、最初の赤い月まで約1時間20分。漂流者は屍が弱く、狂気は群れが厚い。保存は1枠 (新しく始めると上書き)。</p>
  <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" id="nb">戻る</button><button class="btn main" id="ng">始める</button></div>`);
  const seg = (id, get, setf) => { const el = m.querySelector(id); const upd = () => el.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.i === get())); el.onclick = (e) => { if (e.target.dataset.i !== undefined) { setf(+e.target.dataset.i); upd(); sfx('click'); } }; upd(); };
  seg('#nd', () => dl, (v) => dl = v); seg('#nf', () => df, (v) => df = v);
  m.querySelector('#nb').onclick = titleScreen;
  m.querySelector('#ng').onclick = () => { if (LS.get(SK) && !confirmOverwrite()) return; const sd = parseInt(m.querySelector('#ns').value) || 1; newGame(sd, dl, df); };
}
let overwriteOK = false; function confirmOverwrite() { if (overwriteOK) return true; overwriteOK = true; toast('もう一度押すと、前の世界を上書きします', '#ff9a7a'); return false; }
function helpMenu() {
  menuShell(`<h2>操作と遊び方</h2><div class="keys"><b>WASD</b><span>移動 · Shift 走る · Space 跳ぶ · C しゃがむ (忍び足)</span><b>左クリック</b><span>叩く・掘る・撃つ・使う (食べ物は長押し)</span><b>右クリック</b><span>置く・構える (狙う)</span><b>E</b><span>調べる・漁る・扉の開け閉め・作業台/焚き火/炉を使う・水を汲む</span><b>R</b><span>装填 · 扉と梯子の向き</span><b>F</b><span>懐中電灯</span><b>Tab / I</b><span>鞄と作成 · K 技能 · M 地図</span><b>1〜9 / ホイール</b><span>持ち替え</span></div>
  <p style="font-size:13px;line-height:1.7">草を刈り、小石と枝を拾い、石斧を作る。木を切り倒して木材を集める。町の家を漁って食べ物・水・道具を手に入れる。<br>木の枠を置いて金槌で叩けば木の壁、さらに石積み・打ちっ放し・鋼へ。屍は道を探して来て、無ければ壁を叩き壊す。支えを失った建物は崩れる。<br>七日目の夜 22時から朝4時まで、赤い月の群れがあなためがけて押し寄せる。十四日目、二十一日目と厚くなる。</p>
  <div class="row" style="justify-content:flex-end"><button class="btn main" id="hb">戻る</button></div>`).querySelector('#hb').onclick = () => G.state === 'pause' ? pauseMenu() : titleScreen();
}
function settingsMenu(back) {
  const m = menuShell(`<h2>設定</h2>
  <div class="opt"><span>視点の感度</span><input type="range" id="s1" min=".3" max="2.5" step=".05" value="${OPT.sens}"></div>
  <div class="opt"><span>視野角</span><input type="range" id="s2" min="60" max="100" step="1" value="${OPT.fov}"></div>
  <div class="opt"><span>音量</span><input type="range" id="s3" min="0" max="1" step=".05" value="${OPT.vol}"></div>
  <div class="opt"><span>描画距離</span><div class="seg" id="s4">${[4, 5, 6, 7, 9].map((v) => `<button data-i="${v}">${v * 16}m</button>`).join('')}</div></div>
  <div class="opt"><span>解像度</span><div class="seg" id="s5">${[.5, .75, 1].map((v) => `<button data-i="${v}">${v * 100}%</button>`).join('')}</div></div>
  <div class="opt"><span>上下の反転</span><div class="seg" id="s6"><button data-i="0">しない</button><button data-i="1">する</button></div></div>
  <div class="opt"><span>手引き</span><div class="seg" id="s7"><button data-i="1">出す</button><button data-i="0">消す</button></div></div>
  <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn main" id="sb">戻る</button></div>`);
  m.querySelector('#s1').oninput = (e) => { OPT.sens = +e.target.value; G.sens = OPT.sens; saveOpt(); };
  m.querySelector('#s2').oninput = (e) => { OPT.fov = +e.target.value; saveOpt(); };
  m.querySelector('#s3').oninput = (e) => { OPT.vol = +e.target.value; setVol(OPT.vol); saveOpt(); };
  const seg = (id, get, setf) => { const el = m.querySelector(id); const upd = () => el.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.i === get())); el.onclick = (e) => { if (e.target.dataset.i !== undefined) { setf(+e.target.dataset.i); upd(); saveOpt(); } }; upd(); };
  seg('#s4', () => OPT.dist, (v) => { OPT.dist = v; CH.radius = v; });
  seg('#s5', () => OPT.scale, (v) => { OPT.scale = v; resize(); });
  seg('#s6', () => OPT.invY ? 1 : 0, (v) => { OPT.invY = !!v; G.invY = OPT.invY; });
  seg('#s7', () => OPT.guide ? 1 : 0, (v) => { OPT.guide = !!v; });
  m.querySelector('#sb').onclick = back;
}
function pauseMenu() {
  G.state = 'pause'; unlock(); if (G.uiOpen) closeInv();
  const m = menuShell(`<h2>一時停止</h2><p style="color:var(--dim)">第${G.day}日 ${fmtTime(G.tod * 60).replace(':', '時')}分 · Lv ${P.lv} · 倒した屍 ${G.stats.kills}</p><div class="btns" style="width:100%">
  <button class="btn main" id="p1">続ける</button><button class="btn" id="p2">操作と遊び方</button><button class="btn" id="p3">設定</button><button class="btn" id="p4">保存してタイトルへ</button></div>`);
  m.querySelector('#p1').onclick = resume; m.querySelector('#p2').onclick = helpMenu; m.querySelector('#p3').onclick = () => settingsMenu(pauseMenu);
  m.querySelector('#p4').onclick = () => { G.state = 'play'; save(); titleScreen(); };
  save();
}
function resume() { $('#menu').classList.add('hide'); G.state = 'play'; lock(); }
G.onUnlock = () => { if (G.state === 'play' && !G.uiOpen && !G.noPause && !P.dead) pauseMenu(); };
G.closeInv = () => { closeInv(); lock(); };
canvas.addEventListener('click', () => { if (G.state === 'play' && !G.uiOpen && !IN.locked) lock(); });
// ---- 死 ----
function die(why) {
  P.dead = true; P.hp = 0; G.stats.deaths++; G.deaths++; if (G.uiOpen) closeInv(); unlock();
  const items = P.bag.filter(Boolean); P.bag = new Array(BAGN).fill(null);
  if (items.length) G.dropBag(P.x, P.y, P.z, items, true);
  const W_ = { zombie: '屍に食われた', fall: '落ちた', spike: '杭に刺さった', collapse: '崩れた建物の下敷きになった', boom: '爆発に巻き込まれた', fire: '焼けた', infect: '感染が回った', starve: '飢えた', thirst: '渇いた', spit: '酸を浴びた' }[why] || '倒れた';
  setTimeout(() => {
    const m = menuShell(`<h2 style="color:#ff6a50">${W_}</h2><p>第${G.day}日 · 倒した屍 ${G.stats.kills} · 越えた赤い月 ${G.stats.bloods}</p><p style="color:var(--dim);font-size:13px">鞄の中身は倒れた場所に残る (方位に「荷物」)。帯の物は手元に残る。</p><div class="btns" style="width:100%"><button class="btn main" id="r1">${P.spawn ? '寝袋で目覚める' : '近くで目覚める'}</button><button class="btn" id="r2">別の場所で目覚める</button></div>`);
    m.querySelector('#r1').onclick = () => respawn(!!P.spawn); m.querySelector('#r2').onclick = () => respawn(false);
  }, 900);
}
function respawn(bed) {
  let x, z, y;
  if (bed && P.spawn) { x = P.spawn.x; z = P.spawn.z; y = P.spawn.y; }
  else { const a = rnd(TAU), d = rnd(40, 70); x = clamp(P.x + Math.cos(a) * d, 8, W - 8); z = clamp(P.z + Math.sin(a) * d, 8, W - 8); y = surface(x, z); }
  P.x = x; P.z = z; P.y = y + .05; P.vx = P.vy = P.vz = 0; P.dead = false; P.hp = Math.round(P.maxHp * .6); P.st = P.maxSt; P.food = Math.max(P.food, 45); P.drink = Math.max(P.drink, 45); P.infect = 0; P.sick = 0;
  for (const e of Z) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 20) { e.aware = false; e.st = 'idle'; }
  updateChunks(P.x, P.z, 0, true); scanLights(); resume(); save();
}
// ---- 出現 ----
function pickType(horde) {
  const bi = WD.biome[clamp(Math.floor(P.x), 0, W - 1) + clamp(Math.floor(P.z), 0, W - 1) * W];
  const gs = G.day + P.lv * .5 + (bi === 1 ? 6 : 0);
  const pool = []; let tot = 0;
  for (const k in ZT) { const t = ZT[k]; if (t.min && gs < t.min * (horde ? .8 : 1)) continue; let w = t.w; if (k === 'feral' && (G.night || horde)) w *= 2; if (k === 'soldier' && bi === 1) w *= 3; if (k === 'dog' && horde) w *= 1.5; if (k === 'bomber' && horde && G.bloodN >= 3) w = 1.2; if (k === 'screamer') continue; if (!w) continue; pool.push([k, w]); tot += w; }
  let r = rnd(tot); for (const [k, w] of pool) { r -= w; if (r <= 0) return k; } return 'walker';
}
function spawnNear(cx, cz, r0, r1, o = {}) {
  for (let tries = 0; tries < 12; tries++) {
    const a = rnd(TAU), d = rnd(r0, r1); const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (x < 3 || z < 3 || x > W - 3 || z > W - 3) continue;
    // 見えている前方は避ける (群れ以外)
    if (!o.horde && !o.any) { const l = lookDir(); const dx = x - P.x, dz = z - P.z; if ((dx * l.x + dz * l.z) / Math.hypot(dx, dz) > .5 && d < 50) continue; }
    const y = surface(x, z); if (get(Math.floor(x), y - 1, Math.floor(z)) === B.water || get(Math.floor(x), y, Math.floor(z)) === B.water) continue;
    if (solidAt(Math.floor(x), y, Math.floor(z)) || solidAt(Math.floor(x), y + 1, Math.floor(z))) continue;
    // 建てた物の上には出さない
    const below = get(Math.floor(x), y - 1, Math.floor(z)); if (BL[below].built && !o.horde) continue;
    const e = spawnZ(o.type || pickType(o.horde), x, y, z, { horde: o.horde }); if (e && o.aware) { e.aware = true; e.st = 'chase'; } return e;
  }
  return null;
}
function director(dt) {
  if (P.dead) return;
  const bi = WD.biome[clamp(Math.floor(P.x), 0, W - 1) + clamp(Math.floor(P.z), 0, W - 1) * W];
  // 赤い月
  if (G.blood) {
    G.dawnIn = ((G.tod < 4 ? 4 - G.tod : 28 - G.tod) * G.daySec / 24) / .5;
    G.hordeAlive = aliveCount((e) => e.hz);
    const cap = Math.round((7 + G.bloodN * 3) * (G.diffD.horde));
    G.spawnT = (G.spawnT || 0) - dt;
    if (G.hordeLeft > 0 && G.hordeAlive < cap && G.spawnT <= 0) { G.spawnT = .7; const e = spawnNear(P.x, P.z, 30, 46, { horde: 1, aware: 1 }); if (e) { G.hordeLeft--; e.hz = 1; } }
    return;
  }
  G.spawnT = (G.spawnT || 0) - dt; if (G.spawnT > 0) return; G.spawnT = 2.5;
  const want = Math.round((G.night ? 8 : 4) + (bi === 3 ? 2 : bi === 1 ? 3 : 0) + Math.min(6, G.day * .35));
  const have = aliveCount((e) => !e.T.animal && !e.poi && Math.hypot(e.x - P.x, e.z - P.z) < 80);
  if (have < want) spawnNear(P.x, P.z, 34, 56);
  // 獣
  const an = aliveCount((e) => e.T.animal || e.T.wolf);
  if (an < 3 && bi !== 3 && chance(.3)) { const k = G.night ? (bi === 2 || bi === 0 ? (chance(.4) ? 'wolf' : 'rabbit') : 'rabbit') : (chance(.45) ? 'deer' : 'rabbit'); spawnNear(P.x, P.z, 30, 55, { type: k }); }
  // 寝ている屍 (建物に近づいたら)
  for (const p of WD.pois) {
    if (!p.sl.length) continue; const d = Math.hypot(p.x - P.x, p.z - P.z);
    if (d < 34 && (!p.last || G.day - p.last >= 3)) { p.last = G.day; for (const [x, y, z] of p.sl) { const t = p.soldier ? (chance(.6) ? 'soldier' : 'walker') : (chance(.12) && G.day >= 3 ? 'fat' : chance(.15) ? 'crawler' : pickType()); const e = spawnZ(t, x, y, z, { sleep: true, poi: p }); } }
  }
  // さまよう群れ
  G.wanderT -= dt * 24 / G.daySec;
  if (G.wanderT <= 0) { G.wanderT = rnd(1.2, 2.4) * 24; const n = 5 + Math.min(10, G.day); const a = rnd(TAU); const cx = P.x + Math.cos(a) * 60, cz = P.z + Math.sin(a) * 60; for (let i = 0; i < n; i++) { const e = spawnNear(cx, cz, 0, 8, { any: 1 }); if (e) { e.st = 'chase'; e.invest = 40; e.tx = P.x; e.tz = P.z; e.ty = P.y; e.wander = 1; } } toast('遠くで群れの気配がする', '#ff9a7a'); }
  // 熱 → 叫び女
  if (G.heat > 60) { G.heat = 0; const e = spawnNear(P.x, P.z, 40, 55, { type: 'screamer', any: 1 }); if (e) { e.st = 'chase'; e.invest = 60; e.tx = P.x; e.tz = P.z; e.ty = P.y; } }
  G.heat = Math.max(0, G.heat - .2);
}
// ---- 時の流れ ----
function startBlood() {
  G.blood = true; G.bloodN++; G.hordeLeft = Math.round((22 + G.bloodN * 16 + P.lv * 1.5) * G.diffD.horde); G.hordeTotal = G.hordeLeft; G.spawnT = 3;
  announce('赤い月', '群れが来る。朝の4時まで生き延びろ。', 5000); sfx('siren');
  for (const e of Z) if (!e.dead && !e.T.animal) { e.horde = true; e.aware = true; }
}
function endBlood() {
  G.blood = false; G.stats.bloods++; const bonus = 300 * G.bloodN; G.addXp(bonus);
  announce('夜明け', '赤い月を越えた。経験 +' + bonus, 5000); sfx('dawn');
  for (const e of Z) if (!e.dead) e.horde = false;
  G.nextBlood = G.day + 7 - ((G.day) % 7 === 0 ? 0 : 0); G.nextBlood = Math.ceil((G.day + 1) / 7) * 7;
  save();
}
function updateTime(dt) {
  const nightK = G.blood ? .5 : (G.tod >= 22 || G.tod < 4) ? .7 : 1; // 夜は少しゆっくり
  const hrs = dt * 24 / G.daySec * nightK; const prev = G.tod; G.tod += hrs;
  if (G.tod >= 24) { G.tod -= 24; G.day++; toast('第' + G.day + '日', '#e9e2d4'); if (G.day === G.nextBlood) announce('第' + G.day + '日', '今夜、赤い月が昇る。', 5000); else announce('第' + G.day + '日', '赤い月まで ' + (G.nextBlood - G.day) + '日', 2600); save(); }
  if (G.day === G.nextBlood && prev < 22 && G.tod >= 22) startBlood();
  if (G.blood && prev < 4 && G.tod >= 4) endBlood();
  if (G.day === G.nextBlood && prev < 18 && G.tod >= 18) { toast('空が赤く染まりはじめた', '#ff6a50'); }
  G.bloodDusk = G.day === G.nextBlood && G.tod >= 18 && G.tod < 22 ? (G.tod - 18) / 4 : 0;
}
// ---- 生きる ----
function vitals(dt) {
  if (P.dead) return;
  const gd = dt * 24 / G.daySec; // 経過(時間)
  const run = P.sprint ? 1.8 : 1;
  P.food -= gd * 100 / 40 * run; P.drink -= gd * 100 / 28 * run * (P.sick > 0 ? 2 : 1);
  P.food = Math.max(0, P.food); P.drink = Math.max(0, P.drink);
  if (P.sick > 0) P.sick -= dt;
  if (P.food <= 0) G.hurt(dt * .5, 'starve'); if (P.drink <= 0) G.hurt(dt * 1, 'thirst');
  if (P.infect > 0) { P.infect += dt * 100 / (G.daySec * 2.2); if (P.infect >= 100) G.hurt(dt * 2, 'infect'); }
  if (P.food > 40 && P.drink > 40 && P.infect < 50 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + dt * .18);
  // 重さ
  let used = 0; for (const s of P.bag) if (s) used++; G.overload = used >= BAGN;
}
// ---- 作業の列 ----
function updateQueue(dt) {
  if (!G.queue.length) return; const q = G.queue[0]; q.t -= dt;
  if (q.r.st === 'fire' || q.r.st === 'forge') G.heat += dt * (q.r.st === 'forge' ? .9 : .4);
  if (q.t <= 0) {
    const r = q.r; const d = IT[r.o]; let left;
    if (isWeapon(d)) { const ql = Math.min(6, 1 + perk('smith') + (chance(.3) ? 1 : 0)); left = addItem(mk(r.o, 1, ql)); if (left) G.dropBag(P.x, P.y, P.z, [mk(r.o, 1, ql)]); }
    else { left = add(r.o, r.n || 1); if (left) G.dropBag(P.x, P.y, P.z, [{ id: r.o, n: left }]); }
    G.onGain(r.o, (r.n || 1)); sfx('craft'); G.stats.crafted++; G.addXp(4 + r.t);
    q.n--; if (q.n <= 0) G.queue.shift(); else q.t = r.t;
    if (G.uiOpen) renderInv(); onGuide();
  }
  if (G.uiOpen) drawQueue();
}
// ---- 手引き ----
const GUIDE = [
  ['草を刈って繊維を集める', '草を叩くと繊維。8つ集めよう', () => count('fiber') >= 8],
  ['小石と枝を拾う', '地面の小石を叩けば石、枝は木材', () => count('stone') >= 6 && count('wood') >= 3],
  ['石斧を作る', 'Tab で鞄を開き「石斧」を作る', () => count('stoneaxe') > 0],
  ['木を切り倒す', '幹の根元を石斧で叩くと木が倒れる。木材 30', () => count('wood') >= 30],
  ['寝袋を作って置く', '布(繊維5)×2と繊維で寝袋。置いた所で目覚める', () => !!P.spawn],
  ['家を漁る', '町の家の戸棚や冷蔵庫を [E] で漁る', () => G.stats.loot >= 4],
  ['金槌を作る', '石と木と繊維で金槌。枠を叩けば壁に強化', () => count('hammer') > 0],
  ['木の枠を置いて強化する', '枠を置き、金槌で3回叩く (木材4)', () => G.stats.built >= 6],
  ['技能を取る', 'K で技能。建築1で作業台が作れる', () => Object.keys(P.perks).length > 0],
  ['赤い月に備える', '拠点を固め、弾と食べ物を貯める。屍は塞がれた壁を叩き壊す', () => G.stats.bloods > 0],
];
function onGuide() { while (G.guide < GUIDE.length && GUIDE[G.guide][2]()) { G.guide++; if (G.guide < GUIDE.length) { toast('手引き: ' + GUIDE[G.guide][0], '#e0b050'); sfx('click'); } G.addXp(20); } }
function drawGuide() { const el = $('#guide'); if (!OPT.guide || G.guide >= GUIDE.length) { el.classList.add('hide'); return; } el.classList.remove('hide'); const g = GUIDE[G.guide]; el.innerHTML = '<b>手引き ' + (G.guide + 1) + '/' + GUIDE.length + '</b>' + g[0] + '<div style="color:var(--dim);font-size:12px">' + g[1] + '</div>'; }
// ---- 調べる ----
const SEARCH = { t: 0, max: 0, tgt: null };
function lootKey(t) { return t.kind === 'block' ? 'b' + idx(t.x, t.y, t.z) : t.kind === 'corpse' ? 'z' + t.e.id : 'g'; }
function interact(dt) {
  if (G.uiOpen || P.dead) { setPrompt(''); return; }
  const t = lookTarget(); let txt = '', sub = '';
  if (SEARCH.tgt) { if (!t || lookKey(t) !== SEARCH.tgt) { SEARCH.tgt = null; setProg(0); } else { SEARCH.t += dt; setProg(SEARCH.t / SEARCH.max); if (SEARCH.t >= SEARCH.max) { SEARCH.tgt = null; setProg(0); openLoot(t); } return; } }
  if (t) {
    if (t.kind === 'corpse') { txt = '[E] ' + t.e.T.n + 'を' + (t.e.loot === 'butcher' ? '捌く' : '漁る'); }
    else if (t.kind === 'bag') { txt = '[E] ' + (t.bag.death ? '自分の荷物' : '袋') + 'を開ける'; }
    else { const b = t.b; if (b.loot) { txt = '[E] ' + b.n + 'を' + (WD.store.has(idx(t.x, t.y, t.z)) ? '開ける' : '漁る'); if (WD.store.has(idx(t.x, t.y, t.z)) && !WD.store.get(idx(t.x, t.y, t.z)).some(Boolean)) sub = '空っぽ'; } else if (b.shape === 'door') txt = '[E] ' + (meta(t.x, t.y, t.z) & 2 ? '閉める' : '開ける'); else if (b.station) txt = '[E] ' + b.n + 'を使う'; else if (b.store) txt = '[E] 収納箱を開ける'; else if (b.key === 'bedroll') txt = '[E] 寝袋 (ここで目覚める)'; else { txt = ''; sub = b.n; const i = idx(t.x, t.y, t.z); const dm = WD.dmg.get(i); if (dm) sub += ' ' + Math.round((1 - dm / (b.hp * (b.built ? WD.hpMul : 1))) * 100) + '%'; } }
  }
  // 水を汲む
  const hs = held(); if (!txt && count('glassjar') > 0) { const e = eye(), l = lookDir(); const wh = ray(e.x, e.y, e.z, l.x, l.y, l.z, 3, 'water'); if (wh && wh.id === B.water) { txt = '[E] 水を汲む (空き瓶)'; if (press('KeyE')) { const n = count('glassjar'); take('glassjar', n); add('dirtywater', n); toast('濁った水 ×' + n + ' (焚き火で煮沸)', '#5a9ac8'); sfx('drink'); } } }
  setPrompt(txt, sub);
  if (press('KeyE') && t) {
    if (t.kind === 'corpse' || t.kind === 'bag') { openLoot(t); return; }
    const b = t.b; const i = idx(t.x, t.y, t.z);
    if (b.shape === 'door') toggleDoor(t.x, t.y, t.z);
    else if (b.loot) { if (WD.store.has(i)) openLoot(t); else { SEARCH.tgt = lookKey(t); SEARCH.t = 0; SEARCH.max = 1.1 / (1 + perk('loot') * .2); sfx('loot'); } }
    else if (b.station) { G.station = b.station; G.open = null; if (b.station) G.open = null; unlock(); openInv('bag'); G.open = { items: stationBox(t), title: b.n, sub: '燃料なしで使える', pickup: () => pickupBlock(t) }; renderInv(); }
    else if (b.store) { if (!WD.store.has(i)) WD.store.set(i, new Array(24).fill(null)); G.open = { items: WD.store.get(i), title: '収納箱', sub: '24枠', pickup: () => pickupBlock(t) }; unlock(); openInv('bag'); }
    else if (b.key === 'bedroll') { P.spawn = { x: t.x + .5, y: t.y, z: t.z + .5 }; toast('ここで目覚める', '#e0b050'); }
  }
}
function lookKey(t) { return lootKey(t); }
function stationBox(t) { return []; }
function pickupBlock(t) {
  const i = idx(t.x, t.y, t.z); const b = BL[get(t.x, t.y, t.z)]; if (!b) return;
  if (WD.store.has(i) && WD.store.get(i).some(Boolean)) { toast('中身を出してから片付ける', '#ff9a7a'); return; }
  const it = b.key === 'campfire' ? 'campfire' : b.key; if (!IT[it]) return; WD.store.delete(i); set(t.x, t.y, t.z, 0); add(it, 1); toast('片付けた: ' + IT[it].n); G.lightsDirty = true; G.closeInv();
}
function openLoot(t) {
  let items, title;
  if (t.kind === 'corpse') {
    const e = t.e; if (!e.items) { if (e.loot === 'butcher') { e.items = []; for (const [id, a, b] of e.T.drop || []) { const n = irnd(a, b) + (held() && IT[held().id].butcher ? 1 : 0); if (n > 0) e.items.push({ id, n }); } } else e.items = rollLoot(e.loot); while (e.items.length < 8) e.items.push(null); G.stats.loot++; }
    items = e.items; title = e.T.n + (e.loot === 'butcher' ? 'を捌いた' : 'の持ち物');
  } else if (t.kind === 'bag') { items = t.bag.items; title = t.bag.death ? '自分の荷物' : '袋'; G.open = t.bag; }
  else { const i = idx(t.x, t.y, t.z); if (!WD.store.has(i)) { const L = rollLoot(t.b.loot); while (L.length < 8) L.push(null); WD.store.set(i, L); G.stats.loot++; G.addXp(3); onGuide(); } items = WD.store.get(i); title = t.b.n; }
  G.station = ''; unlock(); openInv('bag'); G.open = t.kind === 'bag' ? Object.assign(t.bag, { title }) : { items, title }; if (t.kind === 'bag') { G.open.items = t.bag.items; } renderInv(); sfx('loot');
}
// ---- 入力のまとめ ----
function keys() {
  if (press('Escape')) { if (G.uiOpen) G.closeInv(); else if (G.state === 'play') pauseMenu(); else if (G.state === 'pause') resume(); return; }
  if (G.state !== 'play' || P.dead) return;
  if (press('Tab') || press('KeyI')) { if (G.uiOpen) G.closeInv(); else { G.station = ''; G.open = null; unlock(); openInv('bag'); } }
  if (press('KeyK')) { if (G.uiOpen && UI.tab === 'perk') G.closeInv(); else { unlock(); openInv('perk'); } }
  if (press('KeyM')) { if (G.uiOpen && UI.tab === 'map') G.closeInv(); else { unlock(); openInv('map'); } }
  if (G.uiOpen) { if (press('KeyR') && G.open) takeAll(); return; }
  for (let i = 0; i < 9; i++) if (press('Digit' + (i + 1))) { P.sel = i; ACT.reload = 0; ACT.draw = 0; }
  if (IN.wheel) { P.sel = (P.sel + IN.wheel + 9) % 9; ACT.reload = 0; ACT.draw = 0; }
  if (press('KeyF')) { P.flash = !P.flash; sfx('click'); }
}
// ---- 大きさ ----
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * OPT.scale); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); vmCam.aspect = w / h; vmCam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
// ---- 主の輪 ----
let last = performance.now(), fpsA = 60, pathT = 0, saveT = 0, seenT = 0, lightT = 0;
const tex = (() => { const r = buildTiles(); buildFaceLayers(); setTileData(r.data); const t = new THREE.DataArrayTexture(r.data, TS, TS, r.count); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
makeMaterials(tex); crackMesh.material = MATS.cut;
CH.radius = OPT.dist;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.05, (now - last) / 1000); last = now; fpsA = lerp(fpsA, 1 / Math.max(dt, .001), .05); G.fps = fpsA;
  if (G.state === 'title' || G.state === 'loading') { renderTitle(dt); endFrame(); return; }
  keys();
  if (G.state === 'play') {
    const steps = G.turbo > 1 ? G.turbo : 1;
    for (let s = 0; s < steps; s++) step(dt);
  }
  render(dt);
  endFrame();
}
function step(dt) {
  G.t += dt; LU.uTime.value = G.t;
  if (G.bot) G.bot(dt);
  updateTime(dt); updatePlayer(dt); updateAct(dt); updateProj(dt); vitals(dt); updateQueue(dt);
  pathT -= dt; if (pathT <= 0 || (G.pathDirty && pathT < .45)) { pathT = G.blood || G.nearZ ? .7 : 1.2; G.pathDirty = false; computeField(P.x, P.y, P.z); }
  updateZombies(dt); director(dt); updateBags(dt); updateFx(dt);
  interact(dt);
  G.recoilV = (G.recoilV || 0) * Math.pow(.0005, dt); G.recoil = (G.recoil || 0) + (G.recoilV - (G.recoil || 0)) * Math.min(1, dt * 25); G.heatSpread = Math.max(0, (G.heatSpread || 0) - dt * 2.5);
  if (G.recoilV > .001) { P.pitch += G.recoilV * dt * 6; }
  saveT += dt; if (saveT > 45) { saveT = 0; save(); }
  seenT -= dt; if (seenT <= 0) { seenT = 1; markSeen(); onGuide(); }
  if (G.lightsDirty || (lightT -= dt) <= 0) { G.lightsDirty = false; lightT = 1.5; scanLights(); }
  if (G.crackDirty) buildCracks();
  if (G.muzzle > 0) G.muzzle -= dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 1.5);
}
function render(dt) {
  dayColors();
  moveCamera(camera);
  if (G.shake > 0) { camera.rotation.x += rnd(-1, 1) * G.shake * .03; camera.rotation.y += rnd(-1, 1) * G.shake * .03; }
  const fov = OPT.fov * (G.aimZoom || 1); if (Math.abs(camera.fov - fov) > .1) { camera.fov = lerp(camera.fov, fov, Math.min(1, dt * 14)); camera.updateProjectionMatrix(); }
  LU.uCam.value.copy(camera.position);
  const l = lookDir(); LU.uFDir.value.set(l.x, l.y, l.z); LU.uFOn.value = P.flash ? 1 : 0;
  pushLights(fixedLights, P.x, P.y, P.z, G.t);
  sky.position.copy(camera.position);
  updateChunks(P.x, P.z, G.soft ? 1 : 2);
  drawZombies(camera);
  renderer.clear(); renderer.render(scene, camera);
  // 手元
  const hs = held(); const id = hs ? hs.id : null; if (id !== vmId) buildVM(id);
  const it = vmRoot.userData.it, hand = vmRoot.userData.hand; const d = id ? IT[id] : null;
  const bob = P.ground ? Math.sin(P.bob * 2) * .012 : 0, bob2 = P.ground ? Math.cos(P.bob) * .01 : 0;
  vmRoot.position.set(bob2, bob - (P.sprint ? .04 : 0), 0); vmRoot.rotation.set(0, 0, 0);
  if (ACT.swingT > 0) { const k = Math.sin((1 - ACT.swingT / .28) * Math.PI); vmRoot.rotation.set(-k * .9, ACT.swing ? k * .3 : -k * .3, 0); vmRoot.position.z -= k * .08; }
  if (d && d.k === 'gun') { const a = G.aim ? 1 : 0; vmRoot.position.x -= a * .16; vmRoot.position.y += a * .07 + (G.recoil || 0) * .3; vmRoot.position.z += (G.recoil || 0) * 1.2; if (ACT.reload > 0) { const k = Math.sin((1 - ACT.reload / ACT.relMax) * Math.PI); vmRoot.rotation.x = -k * .6; vmRoot.position.y -= k * .1; } vmFlash.visible = G.muzzle > 0; if (d.scope && G.aim && G.aimZoom < .5) vmRoot.visible = false; else vmRoot.visible = true; }
  else { vmRoot.visible = true; vmFlash.visible = false; }
  if (d && d.k === 'bow') { vmRoot.position.z += ACT.draw * .06; }
  if (ACT.useT > 0) { const k = 1 - ACT.useT / ACT.useMax; vmRoot.position.y += .08 * Math.sin(k * Math.PI); vmRoot.rotation.x = .4 * Math.sin(k * Math.PI); }
  vmRoot.visible = vmRoot.visible && !P.dead;
  renderer.clearDepth(); renderer.render(vmScene, vmCam);
  $('#scope').style.opacity = d && d.scope && G.aim && G.aimZoom < .5 ? 1 : 0;
  $('#red').style.opacity = G.blood ? .8 : (G.bloodDusk || 0) * .5;
  // 照準の広がり
  const spr = d && d.k === 'gun' ? 6 + d.spread * 300 * (G.aim ? .35 : 1) * (1 + (G.heatSpread || 0)) * (Math.hypot(P.vx, P.vz) > 1 ? 1.8 : 1) : 6;
  const cr = $('#cross').children; cr[0].style.top = (-spr - 8) + 'px'; cr[1].style.top = spr + 'px'; cr[2].style.left = (-spr - 8) + 'px'; cr[3].style.left = spr + 'px';
  $('#cross').style.opacity = G.aim && d && d.scope ? 0 : 1;
  if (ACT.useT > 0) setProg(1 - ACT.useT / ACT.useMax); else if (ACT.reload > 0) setProg(1 - ACT.reload / ACT.relMax); else if (!SEARCH.tgt) setProg(0);
  if (G.upgProg && !(ACT.upg)) G.upgProg = 0;
  updateHud(); compass(); drawGuide();
  $('#clickme').classList.toggle('hide', !(G.state === 'play' && !IN.locked && !G.uiOpen && !G.touch && !G.noLock && !P.dead));
  ambience(clamp((P.y - 30) / 20, 0, 1), G.dark, G.blood);
  // 心音
  if (P.hp < P.maxHp * .25 && !P.dead) { G.heartT = (G.heartT || 0) - dt; if (G.heartT <= 0) { G.heartT = 1.1; sfx('heart'); } }
}
// タイトルの背景: 町の上空をゆっくり回る
let titleT = 0, titleWorld = false;
function renderTitle(dt) {
  if (!titleWorld) { titleWorld = true; generate(7); const tc = townCenter(); P.x = tc.x; P.z = tc.z; P.y = 40; G.tod = 20.2; G.day = 7; G.nextBlood = 7; G.blood = false; updateChunks(P.x, P.z, 0, true); scanLights(); for (let i = 0; i < 14; i++) { const a = rnd(TAU), d = rnd(6, 30); const x = tc.x + Math.cos(a) * d, z = tc.z + Math.sin(a) * d; const e = spawnZ(pick(['walker', 'woman', 'fat', 'walker']), x, surface(x, z), z); if (e) e.yaw = rnd(TAU); } }
  titleT += dt; const tc = townCenter();
  camera.position.set(tc.x + Math.cos(titleT * .04) * 50, 46, tc.z + Math.sin(titleT * .04) * 50); camera.lookAt(tc.x, 26, tc.z);
  G.bloodDusk = 1; P.x = camera.position.x; P.z = camera.position.z; P.y = 44;
  dayColors(); LU.uRed.value = .8; LU.uCam.value.copy(camera.position); LU.uFOn.value = 0; LU.uTime.value = titleT; LU.uFogD.value = .012;
  pushLights(fixedLights, tc.x, 30, tc.z, titleT);
  for (const e of Z) { e.walk += dt * 1.2; }
  drawZombies(camera); sky.position.copy(camera.position);
  renderer.clear(); renderer.render(scene, camera);
}
// ---- 起動 ----
initInput();
titleScreen();
requestAnimationFrame(frame);
// テスト用
window.__sg = { rayB: ray, SEARCH, lookTarget, IN, PROJ, applyPerks, G, P, WD, Z, B, BL, IT, add, take, count, spawnZ, set, get, surface, computeField, PF, newGame, save, load, startBlood, endBlood, updateChunks, CH, ACT, explode, openInv, closeInv: () => G.closeInv(), held, dmgBlock, breakBlock, townCenter, idx, interact, director, hurtZ, step, render, camera, renderer, perk, OPT, die, respawn, TOWN };
