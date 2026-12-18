// 共有の状態と保存
import { RES, THEATERS, MISSIONS_PER } from './defs.js';
export const G = {
  state: 'title', // title | play | pause | end
  t: 0, dt: 0, speed: 1, fps: 60,
  enemies: [], projs: [], weps: [], crates: [], belt: [],
  mission: null, wave: 0, waveT: 0, inter: 0, spawnQ: [],
  cash: 0, wall: 1000, wallMax: 1000, fever: 0, feverT: 0, kills: 0, dmgDealt: 0, bestLv: 1, merges: 0,
  supCd: {}, aimMode: null, manual: null, shake: 0, speedX: 1,
  mode: 'campaign', // campaign | endless | daily
};
export const SAVE_KEY = 'juza_v1';
export const SV = load();
function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { }
  s = s || {};
  s.res = s.res || {}; s.stars = s.stars || {}; s.medals = s.medals || 0; s.spent = s.spent || 0;
  s.endless = s.endless || 0; s.daily = s.daily || {}; s.opt = s.opt || { vol: .7, mus: .45, q: -1 };
  s.stats = s.stats || { kills: 0, missions: 0, bestLv: 1, merges: 0 };
  s.seenHelp = s.seenHelp || 0;
  return s;
}
export function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)); } catch (e) { } }
export const rl = (id) => SV.res[id] || 0;
export function resCost(r) { const lv = rl(r.id); return lv >= r.max ? 0 : r.cost[lv]; }
export function starsOf(ti, mi) { return SV.stars[ti + '-' + mi] || 0; }
export function unlocked(ti, mi) {
  if (ti === 0 && mi === 0) return true;
  if (mi > 0) return starsOf(ti, mi - 1) > 0;
  return starsOf(ti - 1, MISSIONS_PER - 1) > 0;
}
export function totalStars() { let n = 0; for (const k in SV.stars) n += SV.stars[k]; return n; }
export const NTH = THEATERS.length;
export function wepUnlocked(id) { return id === 'hmg' || id === 'cannon' || rl('w_' + id) > 0; }
export function slotCount() { return 2 + rl('slots'); }
