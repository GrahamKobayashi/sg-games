// 持ち物
import { IT, STACK, isWeapon, RECIPES, LOOT, LOOT_N } from './defs.js';
import { P, BAGN, BELTN, perk } from './state.js';
import { rnd, irnd } from './util.js';
export function initInv() { P.bag = new Array(BAGN).fill(null); P.belt = new Array(BELTN).fill(null); P.sel = 0; }
export function mk(id, n = 1, q) {
  const d = IT[id]; const o = { id, n };
  if (isWeapon(d) || d.k === 'throw' && false) { o.q = q || 1; o.d = Math.round(d.dur * (1 + (o.q - 1) * .2)); o.md = o.d; if (d.mag) o.a = 0; o.n = 1; }
  return o;
}
const lists = () => [P.belt, P.bag];
export function count(id) { let c = 0; for (const L of lists()) for (const s of L) if (s && s.id === id) c += s.n; return c; }
// 入りきらなかった数を返す
export function add(id, n = 1, q, into) {
  if (!IT[id]) return n;
  const st = STACK(id);
  const order = into ? [into] : [P.belt, P.bag];
  if (st > 1) for (const L of order) for (const s of L) if (s && s.id === id && s.n < st) { const k = Math.min(n, st - s.n); s.n += k; n -= k; if (!n) return 0; }
  for (const L of order) for (let i = 0; i < L.length; i++) if (!L[i]) {
    // 帯には道具と武器・置く物を優先
    if (L === P.belt && !into) { const d = IT[id]; if (!(isWeapon(d) || d.k === 'block' || d.k === 'throw' || d.k === 'med' || d.k === 'food' || d.k === 'drink')) continue; }
    if (st > 1) { const k = Math.min(n, st); L[i] = { id, n: k }; n -= k; } else { L[i] = mk(id, 1, q); n -= 1; }
    if (!n) return 0;
  }
  if (!into && n) { for (let i = 0; i < P.belt.length && n; i++) if (!P.belt[i]) { const k = Math.min(n, st); P.belt[i] = st > 1 ? { id, n: k } : mk(id, 1, q); n -= k; } }
  return n;
}
export function addItem(o) { // 品質つきの物をそのまま
  if (o.q || o.d !== undefined) { for (const L of [P.belt, P.bag]) for (let i = 0; i < L.length; i++) if (!L[i]) { L[i] = o; return 0; } return 1; }
  return add(o.id, o.n);
}
export function take(id, n) { for (const L of [P.bag, P.belt]) for (let i = 0; i < L.length; i++) { const s = L[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (s.n <= 0) L[i] = null; if (!n) return true; } } return n === 0; }
export function held() { return P.belt[P.sel]; }
export function freeSlots() { let n = 0; for (const L of lists()) for (const s of L) if (!s) n++; return n; }
// 作成
export function recipeOK(r, station) { if (r.st && r.st !== station) return false; return true; }
export function perkOK(r) { return !r.perk || perk(r.perk[0]) >= r.perk[1]; }
export function canAfford(r, mul = 1) { return r.i.every(([id, n]) => count(id) >= n * mul); }
export function maxCraft(r) { let m = 999; for (const [id, n] of r.i) m = Math.min(m, Math.floor(count(id) / n)); return m; }
// 漁り
export function rollLoot(tab, bonus = 0) {
  const T = LOOT[tab]; if (!T) return []; const [a, b] = LOOT_N[tab]; const n = irnd(a, b) + (Math.random() < perk('loot') * .12 + bonus ? 1 : 0);
  const out = []; const tot = T.reduce((s, e) => s + e[3], 0);
  for (let k = 0; k < n; k++) { let r = Math.random() * tot; for (const e of T) { r -= e[3]; if (r <= 0) { const d = IT[e[0]]; if (isWeapon(d)) { const q = Math.min(6, 1 + Math.floor(Math.random() * 2.2 + Math.random() * perk('loot') * .6 + bonus * 3)); const o = mk(e[0], 1, q); if (d.mag) o.a = irnd(0, d.mag); out.push(o); } else { const ex = out.find((o) => o.id === e[0] && !o.q); const c = irnd(e[1], e[2]); if (ex) ex.n += c; else out.push({ id: e[0], n: c }); } break; } } }
  return out;
}
export const QCOL = ['#8a8a8a', '#a89a7a', '#c88a3a', '#d8c040', '#4ac040', '#3a8ae0', '#a050e0'];
export const QN = ['', '粗悪', '並', '良', '上', '優', '極'];
