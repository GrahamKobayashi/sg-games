// 入力: ハンコン(複数機器可)・ゲームパッド・キーボード・マウス・タッチ
import { clamp, lerp, sat } from './util.js';
export const ACT = [ // id, 名前, 既定キー
  ['up', 'シフトアップ', 'KeyE'], ['down', 'シフトダウン', 'KeyQ'], ['park', '駐車ブレーキ', 'Space'], ['engine', 'エンジン始動・停止', 'KeyI'], ['blinkL', '左ウインカー', 'Comma'], ['blinkR', '右ウインカー', 'Period'], ['hazard', 'ハザード', 'Slash'],
  ['light', 'ヘッドライト', 'KeyL'], ['high', 'ハイビーム', 'KeyK'], ['wiper', 'ワイパー', 'KeyP'], ['horn', 'ホーン', 'KeyH'], ['ret', '補助ブレーキ（段）', 'KeyB'], ['cruise', '定速走行', 'KeyC'], ['use', '決定・連結・荷おろし', 'KeyF'],
  ['cam', '視点きりかえ', 'KeyV'], ['lookL', '左を見る', 'KeyZ'], ['lookR', '右を見る', 'KeyX'], ['map', '地図', 'KeyM'], ['radio', 'ラジオ', 'KeyR'], ['wipe', '視点を正面に戻す', 'KeyN'], ['pause', '一時停止', 'Escape'],
  ['g1', 'H型 1速', ''], ['g2', 'H型 2速', ''], ['g3', 'H型 3速', ''], ['g4', 'H型 4速', ''], ['g5', 'H型 5速', ''], ['g6', 'H型 6速', ''], ['gr', 'H型 後退', ''], ['range', '副変速（高/低）', 'KeyG'],
];
const KEY = 'wadachi_input';
export const IN = {
  cfg: { dev: null, axes: {}, btn: {}, deg: 900, lin: 0, dead: .005, spd: 0, smo: 0, steerSens: 1, ped: { thr: 1, brk: 1, clutch: 1 }, clutchOn: false, ffb: .6, ffbInv: false, mouse: false }, steer: 0, thr: 0, brk: 0, clutch: 0, src: 'key', keys: {}, held: {}, press: new Set(), look: { x: 0, y: 0 }, zoom: 1, touch: { on: false, steer: 0, thr: 0, brk: 0 }, pads: [], lastPad: null, wheelSeen: null, vib: 0, listen: null, awake: {}, lastKey: null,
};
/** 回転角に合わせた切れ方。回転の小さいハンコンほど、中央をゆるく・速いほど切れを抑え・信号のふらつきをならす */
export function presetFor(deg) { const c = IN.cfg, k = clamp((540 - deg) / 360, 0, 1); c.deg = deg; c.steerSens = 1; c.lin = Math.round(k * 5) / 10; c.spd = Math.round(k * 16) / 20; c.smo = Math.round(k * 8) / 20; c.dead = k > 0 ? .005 + Math.round(k * 5) * .005 : .005; saveInput(); }
export function loadInput() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) Object.assign(IN.cfg, s); } catch (e) { } }
export function saveInput() { try { localStorage.setItem(KEY, JSON.stringify(IN.cfg)); } catch (e) { } }
const typing = e => /INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
export function initInput(cv) {
  loadInput(); const keyAct = {}; for (const a of ACT) if (a[2]) keyAct[a[2]] = a[0]; Object.assign(keyAct, { Enter: 'use' });
  addEventListener('keydown', e => { if (typing(e)) return; if (IN.keys[e.code]) return; IN.keys[e.code] = 1; const a = keyAct[e.code]; if (a) { IN.press.add(a); IN.held[a] = 1; IN.lastKey = { a, c: e.code, t: performance.now() }; } if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Slash', 'Tab'].includes(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => { delete IN.keys[e.code]; const a = keyAct[e.code]; if (a) delete IN.held[a]; }); addEventListener('blur', () => { IN.keys = {}; IN.held = {}; });
  let drag = null; cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; }); addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) drag = null; }); addEventListener('pointercancel', () => drag = null);
  addEventListener('pointermove', e => { IN.mx = e.clientX / innerWidth * 2 - 1; if (drag && e.pointerId === drag.id) { IN.look.x -= (e.clientX - drag.x) * .0042; IN.look.y = clamp(IN.look.y - (e.clientY - drag.y) * .003, -.6, .5); IN.look.t = 0; drag.x = e.clientX; drag.y = e.clientY; } });
  cv.addEventListener('wheel', e => { IN.zoom = clamp(IN.zoom * (1 + Math.sign(e.deltaY) * .08), .5, 2.2); e.preventDefault(); }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());
}
/* --- 機器 --- */
export const isWheel = id => /wheel|racing|driving|g29|g920|g923|g27|g25|g pro|driving force|t150|t248|t300|t500|t128|t-gt|tmx|t818|ts-pc|thrustmaster|fanatec|csl|clubsport|podium|moza|simagic|simucube|cammus|hori.*(wheel|truck)|ハンドル|046d|044f|0eb7|346e/i.test(id);
export const shortName = id => (id || '').replace(/\(.*?\)/g, '').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').trim().slice(0, 40) || '名前のない機器';
export function pads() { try { return [...navigator.getGamepads()].filter(Boolean); } catch (e) { IN.blocked = true; return []; } }
const find = (list, b) => { if (!b) return null; const m = list.filter(p => p.id === b.id); return m[b.n || 0] || m[0] || null; };
const refOf = (p, list) => ({ id: p.id, n: list.filter(q => q.id === p.id).indexOf(p) });
export function snapshot() { return pads().map(p => ({ id: p.id, axes: [...p.axes], btn: p.buttons.map(b => b.value) })); }
/** 割り当て中: 一番大きく動いた軸を探す */
export function moved(base) { let best = null; const l = pads(); l.forEach((p, k) => { const b = base[k]; if (!b || b.id !== p.id) return; p.axes.forEach((v, i) => { const d = Math.abs(v - (b.axes[i] ?? 0)); if (!best || d > best.d) best = { ...refOf(p, l), i, v, d, kind: 'a' }; }); p.buttons.forEach((q, i) => { const d = Math.abs(q.value - (b.btn[i] || 0)); if (q.value > .02 && q.value < .98 && d > .05 && (!best || d > best.d)) best = { ...refOf(p, l), i, v: q.value, d, kind: 'b' }; }); }); return best; }
export function pressed(base) { const l = pads(); for (let k = 0; k < l.length; k++) { const p = l[k], b = base[k]; if (!b || b.id !== p.id) continue; for (let i = 0; i < p.buttons.length; i++) if (!isOn(p.buttons[i])) b.btn[i] = 0; else if (b.btn[i] <= .5) return { ...refOf(p, l), i, kind: 'b' }; for (let i = 0; i < p.axes.length; i++) { const v = p.axes[i], used = Object.values(IN.cfg.axes).some(a => a && a.id === p.id && a.i === i); if (!used && (b.axes[i] ?? 0) !== 0 && Math.abs(b.axes[i]) > 1.01 && Math.abs(v) <= 1.001 && Math.abs(v - b.axes[i]) > .2) return { ...refOf(p, l), i, kind: 'h', v }; } } return null; } // 十字キーは軸に出る機種がある
const rawAx = (list, a) => { const p = find(list, a); if (!p) return null; return a.kind === 'b' ? (p.buttons[a.i] ? p.buttons[a.i].value : null) : p.axes[a.i] ?? null; };
function axis(list, name) { // ペダル 0..1
  const a = IN.cfg.axes[name]; if (!a) return null; const v = rawAx(list, a); if (v === null) return null; const w = IN.awake; if (w[name] === undefined) w[name] = v; if (w[name] !== true) { if (Math.abs(v - w[name]) < .004 && Math.abs(v - a.rest) > .04) return 0; w[name] = true; } // 触るまで 0 を返す機種への対策
  const t = (v - a.rest) / ((a.full - a.rest) || 1); return clamp((t - .04) / .93, 0, 1);
}
const dig = {}, ped = (l, n, dt) => { const v = axis(l, n) || 0, a = IN.cfg.axes[n]; if (!a || !a.dig) return v; const p = dig[n] || 0; return dig[n] = v > p ? Math.min(v, p + dt * (n === 'brk' ? 1.5 : 2)) : Math.max(v, p - dt * 5); }; // オン・オフ式のペダルは踏み込みをなめらかにする
const btnState = {};
export const STD = { up: 5, down: 4, park: 1, use: 0, cam: 3, blinkL: 14, blinkR: 15, light: 12, ret: 13, horn: 10, map: 8, pause: 9, engine: 2, lookR: 11 };
/** ボタンが入っているか。半押しのまま休む機種があるので、値のあるボタンは半分を超えた時だけ入りとみなす */
export const isOn = b => !!b && (b.value > .5 || b.pressed && b.value === 0);
/** このボタンの信号がペダルに使われていれば、そのペダル名 */
export const pedalOf = b => { const a = IN.cfg.axes; return ['thr', 'brk', 'clutch'].find(k => sameBtn(a[k], b)) || null; };
/** 実際に効く割り当ての一覧（ここだけを正とし、運転と設定画面の両方が使う）。自分で決めたものを優先し、標準ゲームパッドの初期配置は、空いているボタンにだけ残す */
export function binds(l = pads()) {
  const c = IN.cfg, o = {}, mine = Object.values(c.btn).filter(Boolean); for (const k in c.btn) if (c.btn[k] && !pedalOf(c.btn[k])) o[k] = { ...c.btn[k] };
  const p = l.find(p => p.mapping === 'standard'), has = c.axes.steer && find(l, c.axes.steer); if (!p || has && (has !== p || mine.length)) return o;
  const n = refOf(p, l).n, busy = mine.concat(Object.values(c.axes)); for (const k in STD) if (!(k in c.btn) && !busy.some(q => q && q.id === p.id && (q.n || 0) === n && q.kind === 'b' && q.i === STD[k])) o[k] = { id: p.id, n, i: STD[k], kind: 'b', def: 1 }; return o;
}
export const sameBtn = (a, b) => a && b && a.id === b.id && (a.n || 0) === (b.n || 0) && a.kind === b.kind && a.i === b.i && (a.kind !== 'h' || Math.abs(a.v - b.v) < .08);
export const isDown = (l, b) => { const p = find(l, b); return !!p && (b.kind === 'h' ? Math.abs(p.axes[b.i] - b.v) < .08 : isOn(p.buttons[b.i])); };
/** いま物理的に押されているボタンと十字キーを全部返す（割り当ての有無は問わない） */
export function downNow(l = pads()) { const o = []; for (const p of l) { const f = refOf(p, l); p.buttons.forEach((b, i) => { if (isOn(b)) o.push({ ...f, i, kind: 'b' }); }); for (const q of Object.values(IN.cfg.btn)) if (q && q.kind === 'h' && q.id === p.id && (q.n || 0) === f.n && isDown(l, q)) o.push({ ...q }); } return o; }
export function pollInput(dt, st) {
  const c = IN.cfg, l = pads(); IN.pads = l; let steer = null, thr = 0, brk = 0, clu = 0; const now = {}; IN.wheelSeen = l.find(p => p.mapping !== 'standard' && (isWheel(p.id) || p.axes.length > 0)) || l.find(p => isWheel(p.id)) || null;
  const has = c.axes.steer && find(l, c.axes.steer);
  if (has) {
    let v = rawAx(l, c.axes.steer); const a = c.axes.steer; v = v >= a.mid ? (v - a.mid) / ((a.right - a.mid) || 1) : -(v - a.mid) / ((a.left - a.mid) || 1); if (a.right < a.left) { const w = rawAx(l, a); v = w <= a.mid ? (a.mid - w) / (a.mid - a.right) : -(w - a.mid) / (a.left - a.mid); }
    v = clamp(v, -1, 1); IN.raw = c.smo && IN.src === 'wheel' ? lerp(IN.raw || 0, v, 1 - Math.exp(-dt / (c.smo * .16))) : v; const av = Math.abs(IN.raw), s = av < c.dead ? 0 : (av - c.dead) / (1 - c.dead); const lim = lerp(1, lerp(1, .2, c.spd), Math.pow(sat(Math.abs(st.v) / 24), .75)); steer = clamp(Math.sign(IN.raw) * Math.pow(s, 1 + c.lin) * c.steerSens, -1, 1) * lim; IN.src = 'wheel';
    thr = ped(l, 'thr', dt); brk = ped(l, 'brk', dt); clu = ped(l, 'clutch', dt); IN.pedRaw = { thr, brk, clutch: clu }; thr = Math.pow(thr, c.ped.thr); brk = Math.pow(brk, c.ped.brk);
  }
  const bm = binds(l); for (const k in bm) if (isDown(l, bm[k])) now[k] = 1;
  if (!has) { // 標準ゲームパッド
    const p = l.find(p => p.mapping === 'standard'); if (p) { const x = p.axes[0], ax = Math.abs(x) < .1 ? 0 : (x - Math.sign(x) * .1) / .9; const g = Math.sign(ax) * Math.pow(Math.abs(ax), 1.8), t = p.buttons[7].value, b = p.buttons[6].value; if (ax || t > .02 || b > .02 || p.buttons.some(q => q.pressed)) IN.src = 'pad'; if (IN.src === 'pad') { const sp = Math.abs(st.v), mx = lerp(1, .16, sat(sp / 24)), tg = g * mx; steer = IN.steer + clamp(tg - IN.steer, -dt * 1.5, dt * 1.5); thr = t; brk = b; } if (Math.abs(p.axes[2]) > .15 || Math.abs(p.axes[3]) > .15) { IN.look.x = -p.axes[2] * 1.7; IN.look.y = -p.axes[3] * .5; IN.look.t = 0; IN.look.pad = 1; } else if (IN.look.pad) { IN.look.pad = 0; IN.look.x = IN.look.y = 0; } }
  }
  for (const k in now) if (!btnState[k]) { IN.press.add(k); IN.held[k] = 1; } for (const k in btnState) if (!now[k]) delete IN.held[k]; for (const k in btnState) delete btnState[k]; Object.assign(btnState, now);
  // キーボード・タッチ
  const K = IN.keys, kl = K.KeyA || K.ArrowLeft, kr = K.KeyD || K.ArrowRight, ku = K.KeyW || K.ArrowUp, kd = K.KeyS || K.ArrowDown; if ((kl || kr || ku || kd) && !has) IN.src = 'key';
  if (IN.touch.on && !has) { IN.src = 'touch'; }
  if (IN.src === 'touch' && !has) { const sp = Math.abs(st.v), tg = IN.touch.steer * lerp(1, .2, sat(sp / 24)); steer = IN.steer + clamp(tg - IN.steer, -dt * 1.7, dt * 1.7); thr = IN.touch.thr; brk = IN.touch.brk; }
  else if (IN.src === 'key' && !has) {
    const sp = Math.abs(st.v); if (c.mouse) { const m = IN.mx || 0; steer = Math.sign(m) * Math.pow(Math.abs(m), 1.6) * lerp(1, .3, sat(sp / 24)); } else { const mx = lerp(1, .13, sat(Math.pow(sp / 24, .7))), tg = ((kr ? 1 : 0) - (kl ? 1 : 0)) * mx, rate = lerp(1.0, .22, sat(sp / 22)) * (tg === 0 || Math.sign(tg) !== Math.sign(IN.steer) ? 2.2 : 1); steer = IN.steer + clamp(tg - IN.steer, -dt * rate, dt * rate); }
  }
  if (ku) IN.kt = Math.min(1, (IN.kt || 0) + dt * 2.2); else IN.kt = Math.max(0, (IN.kt || 0) - dt * 5); if (kd) IN.kb = Math.min(1, (IN.kb || 0) + dt * 1.6); else IN.kb = Math.max(0, (IN.kb || 0) - dt * 6);
  thr = Math.max(thr, IN.kt); brk = Math.max(brk, IN.kb); if (steer !== null) IN.steer = steer; IN.thr = thr; IN.brk = brk; IN.clutch = clu;
  // 視点: 手を離すとゆっくり戻る
  IN.look.t = (IN.look.t || 0) + dt; if (IN.look.t > 3 && Math.abs(st.v) > 3) { IN.look.x *= Math.exp(-dt * 3); IN.look.y *= Math.exp(-dt * 3); }
}
export const take = a => IN.press.delete(a);
/* --- 力覚(実験): ロジクール旧来方式を WebHID で --- */
export const FFB = { dev: null, state: 'off', msg: '', last: 0, lv: 0 };
const LOGI = { 0xc24f: 'G29', 0xc29b: 'G27', 0xc299: 'G25', 0xc29a: 'Driving Force GT', 0xc298: 'Driving Force Pro', 0xc294: 'Driving Force', 0xc266: 'G923 (PS)', 0xc267: 'G923 (PS)' };
export const ffbOK = () => { try { return !!navigator.hid && (!document.featurePolicy || !document.featurePolicy.allowsFeature || document.featurePolicy.allowsFeature('hid')); } catch (e) { return false; } };
const send = a => FFB.dev.sendReport(FFB.rid, new Uint8Array(a));
export async function connectFFB(quiet) {
  try {
    let l = await navigator.hid.getDevices(); if (!quiet && !l.some(d => LOGI[d.productId])) l = await navigator.hid.requestDevice({ filters: Object.keys(LOGI).map(p => ({ vendorId: 0x046d, productId: +p })) });
    const d = l.find(d => LOGI[d.productId] && d.collections.some(c => (c.outputReports || []).length)) || l.find(d => LOGI[d.productId]); if (!d) { FFB.state = 'off'; FFB.msg = '対応するハンコンが見つかりませんでした'; return false; }
    if (!d.opened) await d.open(); FFB.dev = d; FFB.rid = 0; for (const c of d.collections) for (const r of c.outputReports || []) { FFB.rid = r.reportId; break; }
    const range = IN.cfg.deg; await send([0xf8, 0x81, range & 255, range >> 8, 0, 0, 0]); await send([0xf5, 0, 0, 0, 0, 0, 0]); FFB.state = 'on'; FFB.msg = LOGI[d.productId] + ' に接続中'; return true;
  } catch (e) { FFB.state = 'err'; FFB.msg = '接続できませんでした（' + (e.message || e) + '）'; return false; }
}
export function setRange(deg) { if (FFB.state === 'on') send([0xf8, 0x81, deg & 255, deg >> 8, 0, 0, 0]).catch(() => { }); }
export function driveFFB(f, now) { // f: -1..1 正=右へ
  if (FFB.state !== 'on' || now - FFB.last < 14 || FFB.busy) return; FFB.last = now; const k = f * IN.cfg.ffb * (IN.cfg.ffbInv ? -1 : 1); const lv = clamp(Math.round(128 - k * 127), 0, 255); if (lv === FFB.lv) return; FFB.lv = lv; FFB.busy = true;
  send(Math.abs(lv - 128) < 2 ? [0x13, 0, 0, 0, 0, 0, 0] : [0x11, 0x08, lv, 0x80, 0, 0, 0]).then(() => FFB.busy = false, () => { FFB.busy = false; FFB.state = 'err'; FFB.msg = '通信が切れました'; });
}
export function stopFFB() { if (FFB.state === 'on') { FFB.lv = 128; send([0x13, 0, 0, 0, 0, 0, 0]).catch(() => { }); } }
addEventListener('pagehide', stopFFB);
