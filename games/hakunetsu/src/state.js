// 実行時の状態 G と保存データ SV
import { WEP_UNLOCK } from './defs.js';
export const G = { state: 'title', t: 0, dt: 0, fps: 60, turbo: 1, noPause: false };
const KEY = 'hakunetsu_v1';
function fresh() {
  return {
    sup: 200, surv: 6, fac: { barracks: 0, armory: 0, infirmary: 0, hangar: 0, radio: 0, depot: 0 },
    wl: { g25: 1, c40: 1 }, air: { karasu: 1 }, cur: 'karasu', load: { karasu: ['g25', 'c40'] },
    prog: [[], [], []], // prog[r][m] = 星数
    best: { endless: 0 }, daily: { day: 0, best: 0 },
    lay: [], bd: { lv: 1, best: 0 },
    opt: { pal: 0, vol: .8, sens: 1, q: -1, inv: 0 }, seenHelp: 0, stats: { kills: 0, ff: 0, missions: 0 },
  };
}
export let SV = fresh();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.fac) SV = Object.assign(fresh(), s); } catch (e) { }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) { } }
export function resetSave() { SV = fresh(); save(); location.reload(); }
export const cleared = (r, m) => (SV.prog[r] && SV.prog[r][m] > 0);
export function regionOpen(r) { return r === 0 || cleared(r - 1, 5); }
export function missionOpen(r, m) { return regionOpen(r) && (m === 0 || cleared(r, m - 1)); }
export function wepAvail(id) { const u = WEP_UNLOCK[id]; return !u || cleared(u.r, u.m); }
export const wepOwned = (id) => SV.wl[id] > 0;
export const facLv = (k) => SV.fac[k] || 0;
export function totalStars() { let s = 0; for (const r of SV.prog) for (const v of r) s += v || 0; return s; }
