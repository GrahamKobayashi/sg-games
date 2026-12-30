// 仕事・お金・会社・保存
import { rng, clamp, lerp, pick, hash2 } from './util.js';
import { PADS, NODES, ROADS, route, townById, padPt, headOf } from './geo.js';
import { TOWNS, COMPANIES, CARGO, SCALE } from './mapdata.js';
import { TRUCKS } from './truck.js';
const KEY = 'wadachi_v1';
export const SKILLS = { frag: ['壊れ物', '割れやすい荷を任される。1段ごとに荷傷み −15%、壊れ物の運賃 +5%', 3], heavy: ['重量物', '建機や長物を運べる。1段ごとに重い荷の運賃 +6%', 3], haz: ['危険物', '燃料や薬品を運べる。1段ごとに運賃 +6%', 3], urg: ['急ぎ便', '急ぎの荷を受けられる。1段ごとに急ぎ便の運賃 +8%', 3], dist: ['長距離', '1段ごとに長い道のりの運賃 +6%、眠気がたまりにくい', 3], eco: ['省燃費', '1段ごとに燃料の減り −8%', 3] };
export const DEF = { limiter: true, traffic: 26, police: true, fatigue: true, dmg: 1, units: 1, trans: 'auto', stall: false, q: 1, mirror: 1, fov: 60, shake: 1, voice: true, hudMini: true, mirOv: true, weather: 'auto', scale: 1 };
export const SV = { v: 1, co: '', money: 180000, loan: 0, xp: 0, lv: 1, sp: 0, sk: {}, trucks: [], cur: -1, tod: 6.6, day: 1, town: 'shiomi', drivers: [], garages: ['shiomi'], st: { km: 0, jobs: 0, perfect: 0, fines: 0, earn: 0, best: 0 }, seen: {}, fat: 0, mid: null, opt: { ...DEF }, titles: {}, log: [] };
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { Object.assign(SV, s); SV.opt = { ...DEF, ...s.opt }; return true; } } catch (e) { } return false; }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) { } }
export function wipe() { const o = SV.opt; Object.assign(SV, { co: '', money: 180000, loan: 0, xp: 0, lv: 1, sp: 0, sk: {}, trucks: [], cur: -1, tod: 6.6, day: 1, town: 'shiomi', drivers: [], garages: ['shiomi'], st: { km: 0, jobs: 0, perfect: 0, fines: 0, earn: 0, best: 0 }, seen: {}, fat: 0, mid: null, titles: {}, log: [] }); SV.opt = o; save(); }
export const xpNeed = lv => 900 + (lv - 1) * 420; export const sk = k => SV.sk[k] || 0;
export const RANK = ['見習い', '駆け出し', '一人前', '街道乗り', '峠越え', '島巡り', '古強者', '轍の主']; export const rank = lv => RANK[Math.min(RANK.length - 1, Math.floor((lv - 1) / 3))];
export const depots = t => PADS.filter(p => p.kind === 'depot' && p.town === t);
export const padOf = (t, k) => PADS.find(p => p.town === t && p.kind === k);
export const needText = n => n ? `${SKILLS[n[0]][0]}${n[1]}` : ''; export const canTake = c => !c.need || sk(c.need[0]) >= c.need[1];
const cache = {}; function dist(a, b) { const k = a.id + '>' + b.id; return cache[k] || (cache[k] = route({ r: a.road, s: a.s }, { r: b.road, s: b.s })); }
let seedN = 1; export function jobs(town) { // 半日ごとに入れ替わる
  const slot = SV.day * 2 + (SV.tod > 13 ? 1 : 0) + SV.st.jobs * 7; const R = rng(slot * 7919 + town.length * 131 + town.charCodeAt(1) * 977); const out = []; const from = depots(town); let g = 0; const seen = new Set();
  while (out.length < 9 && g++ < 200) { const a = pick(R, from), c = pick(R, COMPANIES[a.co].ship), C = CARGO[c]; if (!canTake(C) && out.filter(j => !j.ok).length >= 2) continue; const dst = PADS.filter(p => p.kind === 'depot' && p.town !== town && COMPANIES[p.co].recv.includes(c)); if (!dst.length) continue; const b = pick(R, dst), k = a.id + c + b.id; if (seen.has(k)) continue; seen.add(k); const rt = dist(a, b); if (!rt) continue; const km = rt.len * SCALE / 1000, urg = C.urgent && sk('urg') > 0 && R() < .5 || (sk('urg') > 0 && R() < .15); const t = C.t * (.82 + R() * .22);
    let rate = 2350 * C.rate * (.9 + R() * .22) * (1 + (SV.lv - 1) * .025); if (C.frag >= 1.2) rate *= 1 + sk('frag') * .05; if (C.need && C.need[0] === 'heavy') rate *= 1 + sk('heavy') * .06; if (C.need && C.need[0] === 'haz') rate *= 1 + sk('haz') * .06; if (urg) rate *= 1.25 + sk('urg') * .08; if (km > 130) rate *= 1 + sk('dist') * .06; const hrs = rt.time * SCALE / 3600 * (urg ? 1.5 : 2.3) + (urg ? .8 : 2); out.push({ from: a.id, to: b.id, cargo: c, t: Math.round(t * 10) / 10, km: Math.round(km), pay: Math.round(km * rate / 100) * 100, hrs, urg, ok: canTake(C), seed: (R() * 1e6) | 0 }); } return out.sort((x, y) => (y.ok - x.ok) || x.km - y.km);
}
export const HIRE = .55;
export function startJob(j, own) { return { ...j, own, pay: own ? j.pay : Math.round(j.pay * HIRE / 100) * 100, left: j.hrs, dmg: 0, fines: 0, km0: 0, coupled: !own }; }
export function finish(job, bay, dmg) {
  const bon = { dock: .12, back: .07, pull: 0 }[bay], C = CARGO[job.cargo], late = job.left < 0 ? Math.min(.5, -job.left * .06) : 0, d = clamp(dmg * 1.0, 0, 1); const base = job.pay, B = Math.round(base * bon), Lt = -Math.round(base * late), Dm = d < .01 ? 0 : -Math.round(base * Math.min(.8, d * 1.6)); const tot = Math.max(0, base + B + Lt + Dm); const perfect = d < .01 && !late && job.fines === 0; const xp = Math.round(job.km * 2.6 * (1 + (bay === 'dock' ? .35 : bay === 'back' ? .18 : 0)) * (perfect ? 1.2 : 1) * (1 - d * .6)); const pf = perfect ? Math.round(base * .05) : 0;
  SV.money += tot + pf; SV.xp += xp; SV.st.jobs++; SV.st.earn += tot + pf; SV.st.best = Math.max(SV.st.best, tot + pf); if (perfect) SV.st.perfect++; let ups = 0; while (SV.xp >= xpNeed(SV.lv)) { SV.xp -= xpNeed(SV.lv); SV.lv++; SV.sp++; ups++; } SV.log.unshift({ d: SV.day, c: job.cargo, f: job.from, to: job.to, p: tot + pf }); SV.log.length = Math.min(SV.log.length, 12); return { base, B, Lt, Dm, tot: tot + pf, pf, perfect, xp, ups, bay, dmg: d };
}
export function newOwn(id) { const S = TRUCKS[id]; return { id, fuel: S.tank * .8, dmg: { eng: 0, body: 0, tire: 0 }, col: S.col, up: { eng: 0, ret: 0, tank: 0, air: 0 }, odo: 0 }; }
export const cur = () => SV.trucks[SV.cur] || null; export const tankOf = o => TRUCKS[o.id].tank * (1 + o.up.tank * .3);
export const UPG = { eng: ['過給機と噴射', '力 +7% / 段', 780000], ret: ['補助ブレーキ', '下り坂の制動 +20% / 段', 460000], tank: ['大型燃料槽', '容量 +30% / 段', 320000], air: ['空気抵抗と足まわり', '燃費 +5%・横揺れ減 / 段', 540000] };
export const repairCost = o => Math.round((o.dmg.eng * 900000 + o.dmg.body * 500000 + o.dmg.tire * 260000) * (TRUCKS[o.id].price / 9800000 * .6 + .4) / 100) * 100;
export const maxLoan = () => 3000000 + SV.lv * 800000; export const FUEL = 152;
const FAM = '佐久間 三輪 鵜飼 木更津 早瀬 大庭 榊 沖田 鳴海 久世 日向 黒部 葛西 真鍋 相良 氷室'.split(' ');
export function cands() { const R = rng(SV.day * 31 + 5); return [0, 1, 2].map(i => ({ name: pick(R, FAM), skill: 1 + Math.floor(R() * Math.min(5, 1 + SV.lv / 4)), id: SV.day * 10 + i })).filter(c => !SV.drivers.some(d => d.id === c.id)).map(c => ({ ...c, fee: 200000 + c.skill * 150000 })); }
export const slots = () => SV.garages.length * 2;
export function newDay() { let s = 0; for (const d of SV.drivers) { if (d.truck === undefined || !SV.trucks[d.truck]) continue; const T = TRUCKS[SV.trucks[d.truck].id], g = Math.round((70000 + d.skill * 26000) * (.7 + Math.random() * .6) * (1 + T.ps / 2200) / 100) * 100 - 32000; d.last = g; d.sum = (d.sum || 0) + g; s += g; if (Math.random() < .12 && d.skill < 7) d.skill++; } const i = Math.round(SV.loan * .004); SV.money += s - i; return { s, i }; }
export const TITLES = [['first', '初荷', '最初の配送を終える', () => SV.st.jobs >= 1], ['own', '自分の一台', '車を手に入れる', () => SV.trucks.length > 0], ['ten', '十の轍', '配送を10回終える', () => SV.st.jobs >= 10], ['dock', '白線の内側', '無傷・定刻・違反なしの配送を10回', () => SV.st.perfect >= 10], ['towns', '島めぐり', '八つの町すべてを訪れる', () => TOWNS.every(t => SV.seen[t.id])], ['roads', '全街道走破', '十三の街道すべてを走る', () => ROADS.filter(r => r.trunk).every(r => SV.seen[r.id])], ['km', '一万キロ', '通算 10,000 km を走る', () => SV.st.km >= 10000], ['boss', '親方', '運転手を4人雇う', () => SV.drivers.length >= 4], ['rai', '雷鳥を継ぐ者', '雷鳥 660 を手に入れる', () => SV.trucks.some(t => t.id === 'raicho')], ['rich', '億の轍', '所持金が一億円に届く', () => SV.money >= 1e8]];
export function checkTitles() { const n = []; for (const [k, t, , f] of TITLES) if (!SV.titles[k] && f()) { SV.titles[k] = SV.day; n.push(t); } return n; }
export const clock = t => { const h = Math.floor(t), m = Math.floor((t - h) * 60); return `${h}:${String(m).padStart(2, '0')}`; };
