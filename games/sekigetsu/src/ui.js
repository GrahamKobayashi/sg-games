// 画面: HUD・鞄・作成・漁り・技能・地図
import { IT, BL, B, RECIPES, PERKS, PERK_MAX, STATION_N, isWeapon, STACK } from './defs.js';
import { G, P, BAGN, BELTN, perk, xpNeed } from './state.js';
import { icon } from './icons.js';
import { count, take, add, held, perkOK, canAfford, maxCraft, QCOL, QN, mk } from './inv.js';
import { WD, W, H, get } from './world.js';
import { fmtTime, clamp } from './util.js';
const $ = (s) => document.querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
export const UI = { tab: 'bag', hand: null, handFrom: null, recSel: null, cat: 'すべて', tipEl: null, dirty: true };
// ---- 帯 ----
export function slotEl(s, i, opts = {}) {
  const el = h('div', 'slot' + (opts.cls ? ' ' + opts.cls : ''));
  if (s) {
    const d = IT[s.id]; const c = document.createElement('canvas'); c.width = c.height = 48; c.getContext('2d').drawImage(icon(s.id), 0, 0); el.appendChild(c);
    if (s.q) { const q = h('i', 'qq'); q.style.background = QCOL[s.q]; el.appendChild(q); }
    if (s.n > 1 || d.st > 1) el.appendChild(h('span', 'n', s.n));
    else if (d.mag) el.appendChild(h('span', 'n', s.a));
    if (s.d !== undefined && s.md) { const du = h('div', 'du'); const bar = h('i'); const k = s.d / s.md; bar.style.width = (k * 100) + '%'; bar.style.background = k > .5 ? '#8fa070' : k > .2 ? '#e0b050' : '#d0302a'; du.appendChild(bar); el.appendChild(du); }
  }
  if (opts.key) el.appendChild(h('span', 'k', opts.key));
  return el;
}
let beltSig = '';
export function drawBelt() {
  const sig = P.belt.map((s) => s ? s.id + ':' + s.n + ':' + (s.a || 0) + ':' + (s.d || 0) : '-').join(',') + '|' + P.sel;
  if (sig === beltSig) return; beltSig = sig;
  const el = $('#belt'); el.innerHTML = '';
  P.belt.forEach((s, i) => { const e = slotEl(s, i, { key: String(i + 1), cls: i === P.sel ? 'sel' : '' }); e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); P.sel = i; beltSig = ''; drawBelt(); }); el.appendChild(e); });
  const hs = held(); $('#heldName').textContent = hs ? IT[hs.id].n + (hs.q ? ' (' + QN[hs.q] + ')' : '') : '素手';
}
export function forceBelt() { beltSig = ''; drawBelt(); }
// ---- HUD ----
const bar = (sel, v, m, txt) => { const b = $(sel); b.querySelector('i').style.width = clamp(v / m * 100, 0, 100) + '%'; b.querySelector('span').textContent = txt; };
let lastHud = 0;
export function updateHud() {
  const now = performance.now(); if (now - lastHud < 90) return; lastHud = now;
  bar('#bars .hp', P.hp, P.maxHp, Math.ceil(P.hp) + ' / ' + P.maxHp); bar('#bars .st', P.st, P.maxSt, Math.ceil(P.st));
  bar('#bars .fd', P.food, 100, '食 ' + Math.round(P.food)); bar('#bars .dk', P.drink, 100, '水 ' + Math.round(P.drink));
  const st = []; if (P.food < 15) st.push('<span class="bad">飢え</span>'); if (P.drink < 15) st.push('<span class="bad">渇き</span>'); if (P.sick > 0) st.push('<span class="bad">腹痛</span>'); if (P.infect > 0) st.push('<span class="bad">感染 ' + Math.round(P.infect) + '%</span>'); if (G.overload) st.push('<span class="bad">荷が重い</span>'); if (P.crouch) st.push('しゃがみ'); if (P.flash) st.push('灯り');
  $('#stat').innerHTML = st.join(' · ');
  const hr = Math.floor(G.tod), mn = Math.floor((G.tod - hr) * 60);
  $('#clock .d').textContent = '第' + G.day + '日'; $('#clock .t').textContent = String(hr).padStart(2, '0') + ':' + String(mn).padStart(2, '0');
  const bd = G.nextBlood - G.day; const bm = $('#clock .bm');
  if (G.blood) { bm.textContent = '赤い月の夜'; bm.classList.add('on'); } else if (bd === 0) { bm.textContent = '今夜、赤い月が昇る'; bm.classList.add('on'); } else { bm.textContent = '赤い月まで ' + bd + '日'; bm.classList.remove('on'); }
  $('#lv b').textContent = P.lv; $('#pts').textContent = P.pts ? '技能点 ' + P.pts + ' [K]' : '';
  $('#xpbar i').style.width = (P.xp / xpNeed(P.lv) * 100) + '%';
  const hs = held(); const d = hs ? IT[hs.id] : null;
  if (d && d.mag) { $('#ammo .a').textContent = hs.a; $('#ammo .r').textContent = '/ ' + count(d.ammo); } else if (d && d.k === 'bow') { $('#ammo .a').textContent = count(d.ammo); $('#ammo .r').textContent = IT[d.ammo].n; } else if (d && d.k === 'throw') { $('#ammo .a').textContent = count(hs.id); $('#ammo .r').textContent = ''; } else { $('#ammo .a').textContent = ''; $('#ammo .r').textContent = ''; }
  const hd = $('#horde'); if (G.blood) { hd.classList.remove('hide'); hd.textContent = '群れ 残り ' + Math.max(0, G.hordeLeft + G.hordeAlive) + ' · 夜明けまで ' + fmtTime(G.dawnIn); } else hd.classList.add('hide');
  drawBelt();
}
export function compass() {
  const el = $('#compass'); const w = el.clientWidth; let html = '';
  const head = P.yaw + Math.PI; // 向いている方角 (atan2(x,z))
  const marks = [['北', Math.PI], ['東', Math.PI / 2], ['南', 0], ['西', -Math.PI / 2], ['北東', Math.PI * .75], ['南東', Math.PI * .25], ['南西', -Math.PI * .25], ['北西', -Math.PI * .75]];
  const add = (lab, ang, cls) => { let d = head - ang; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 1.3) return; html += `<span class="${cls || ''}" style="left:${w / 2 + d / 1.3 * w / 2}px">${lab}</span>`; };
  for (const [l, a] of marks) add(l, a, l.length > 1 ? 'dim' : '');
  const tgt = (x, z, lab) => { const a = Math.atan2(x - P.x, z - P.z); add(lab + ' ' + Math.round(Math.hypot(x - P.x, z - P.z)) + 'm', a, 'mk'); };
  if (P.spawn) tgt(P.spawn.x, P.spawn.z, '寝袋');
  if (G.deathBag && G.deathBag.items.some(Boolean)) tgt(G.deathBag.x, G.deathBag.z, '荷物');
  if (G.guideTarget) tgt(G.guideTarget.x, G.guideTarget.z, G.guideTarget.n);
  el.innerHTML = html;
}
export function toast(t, col) { const el = h('div', 'toast', t); if (col) el.style.borderRightColor = col; const box = $('#toasts'); box.appendChild(el); while (box.children.length > 6) box.firstChild.remove(); setTimeout(() => el.remove(), 3200); }
let annT = 0;
export function announce(a, s, ms = 3500) { const el = $('#announce'); el.querySelector('.h').textContent = a; el.querySelector('.s').textContent = s || ''; el.style.opacity = 1; clearTimeout(annT); annT = setTimeout(() => el.style.opacity = 0, ms); }
export function hitMark(head, kill) { const el = $('#hit'); el.className = head ? 'head' : ''; el.style.opacity = 1; el.style.transform = kill ? 'scale(1.4)' : ''; setTimeout(() => el.style.opacity = 0, 120); }
export function setPrompt(t, sub) { $('#prompt').innerHTML = t ? t + (sub ? '<small>' + sub + '</small>' : '') : ''; }
export function setProg(v) { const p = $('#prog'); if (v <= 0) p.classList.add('hide'); else { p.classList.remove('hide'); p.querySelector('i').style.width = (v * 100) + '%'; } }
// ---- 鞄 ----
const CATS = ['すべて', '道具', '武器', '弾', '建築', '設備', '医療', '料理', '素材'];
export function openInv(tab) { UI.tab = tab || UI.tab || 'bag'; G.uiOpen = true; $('#inv').classList.remove('hide'); renderInv(); }
export function closeInv() {
  if (UI.hand) { if (add(UI.hand.id, UI.hand.q ? 0 : UI.hand.n) || UI.hand.q) { const left = UI.hand.q ? placeAny(UI.hand) : 0; if (left) G.dropBag && G.dropBag(P.x, P.y, P.z, [UI.hand]); } UI.hand = null; $('#hand').classList.add('hide'); }
  $('#inv').classList.add('hide'); G.uiOpen = false; G.open = null; G.station = ''; hideTip(); forceBelt();
}
function placeAny(o) { for (const L of [P.belt, P.bag]) for (let i = 0; i < L.length; i++) if (!L[i]) { L[i] = o; return 0; } return 1; }
function listOf(area) { if (area === 'bag') return P.bag; if (area === 'belt') return P.belt; if (area === 'box' && G.open) return G.open.items; return null; }
function slotClick(area, i, btn, shift) {
  const L = listOf(area); if (!L) return; const s = L[i];
  G.sfx && G.sfx('click');
  if (shift && s && !UI.hand) { quickMove(area, i); renderInv(); return; }
  if (!UI.hand) { if (!s) return; if (btn === 2 && s.n > 1) { const k = Math.ceil(s.n / 2); UI.hand = { id: s.id, n: k }; s.n -= k; } else { UI.hand = s; L[i] = null; } }
  else {
    const hd = UI.hand;
    if (!s) { if (btn === 2 && hd.n > 1 && !hd.q) { L[i] = { id: hd.id, n: 1 }; hd.n--; } else { L[i] = hd; UI.hand = null; } }
    else if (s.id === hd.id && !s.q && !hd.q && STACK(s.id) > 1) { const room = STACK(s.id) - s.n; const k = btn === 2 ? Math.min(1, room) : Math.min(room, hd.n); s.n += k; hd.n -= k; if (hd.n <= 0) UI.hand = null; }
    else { L[i] = hd; UI.hand = s; }
  }
  if (area === 'box' && G.open) G.open.touched = true;
  renderInv();
}
function quickMove(area, i) {
  const L = listOf(area); const s = L[i]; if (!s) return;
  let targets;
  if (area === 'box') targets = [P.bag, P.belt];
  else if (G.open && G.open.items) targets = [G.open.items];
  else targets = area === 'bag' ? [P.belt] : [P.bag];
  let left = s.n;
  if (!s.q && STACK(s.id) > 1) for (const T of targets) for (const t of T) if (t && t.id === s.id && t.n < STACK(s.id)) { const k = Math.min(left, STACK(s.id) - t.n); t.n += k; left -= k; if (!left) break; }
  if (left) for (const T of targets) { const j = T.indexOf(null); if (j >= 0) { T[j] = s.q ? s : { id: s.id, n: left }; left = 0; break; } }
  if (!left) L[i] = null; else s.n = left;
  if (G.open) G.open.touched = true;
}
export function takeAll() { if (!G.open) return; const L = G.open.items; for (let i = 0; i < L.length; i++) { const s = L[i]; if (!s) continue; if (s.q) { if (!placeAny(s)) L[i] = null; } else { const left = add(s.id, s.n); G.onGain && G.onGain(s.id, s.n - left); if (left) s.n = left; else L[i] = null; } } G.open.touched = true; G.sfx && G.sfx('loot'); renderInv(); }
function showTip(s, ev) {
  hideTip(); if (!s) return; const d = IT[s.id]; const t = h('div', 'tip');
  let x = '<b>' + d.n + (s.q ? ' <span style="color:' + QCOL[s.q] + '">' + QN[s.q] + '</span>' : '') + '</b>';
  if (d.dmg) x += '威力 ' + Math.round(d.dmg * (s.q ? 1 + (s.q - 1) * .1 : 1)) + (d.pel ? '×' + d.pel : '') + (d.bdmg ? ' · 採掘 ' + d.bdmg : '') + '<br>';
  if (d.mag) x += '装弾 ' + s.a + '/' + d.mag + ' · ' + IT[d.ammo].n + '<br>';
  if (d.ammo && !d.mag) x += '弾: ' + IT[d.ammo].n + '<br>';
  if (s.d !== undefined) x += '耐久 ' + Math.round(s.d) + ' / ' + s.md + '<br>';
  if (d.f) x += '満腹 +' + d.f + ' '; if (d.w) x += '潤い +' + d.w + ' '; if (d.h) x += '体力 +' + d.h + ' '; if (d.cure) x += '感染を抑える '; if (d.sick) x += '<span style="color:#ff8a6a">腹を壊すかも</span>';
  if (d.place) x += '<br>右クリックで置く'; if (d.k === 'book') x += '左クリックで読む: 技能点 +1';
  t.innerHTML = x; document.body.appendChild(t); UI.tipEl = t; t.style.left = Math.min(innerWidth - 250, ev.clientX + 14) + 'px'; t.style.top = Math.min(innerHeight - 120, ev.clientY + 10) + 'px';
}
function hideTip() { if (UI.tipEl) { UI.tipEl.remove(); UI.tipEl = null; } }
function gridEl(area, L, cls) {
  const g = h('div', 'grid ' + (cls || ''));
  L.forEach((s, i) => {
    const el = slotEl(s, i, { cls: 'can' + (area === 'belt' && i === P.sel ? ' sel' : ''), key: area === 'belt' ? String(i + 1) : '' });
    el.addEventListener('mousedown', (e) => { e.preventDefault(); slotClick(area, i, e.button, e.shiftKey); });
    let lp = 0; el.addEventListener('touchstart', (e) => { e.preventDefault(); lp = setTimeout(() => { lp = -1; quickMove(area, i); renderInv(); }, 420); }, { passive: false });
    el.addEventListener('touchend', (e) => { e.preventDefault(); if (lp !== -1) { clearTimeout(lp); slotClick(area, i, 0, false); } });
    el.addEventListener('mouseenter', (e) => showTip(s, e)); el.addEventListener('mouseleave', hideTip);
    g.appendChild(el);
  });
  return g;
}
export function renderInv() {
  const root = $('#inv'); root.innerHTML = ''; hideTip();
  const tabs = h('div', 'tabs');
  for (const [k, n] of [['bag', '鞄 [Tab]'], ['perk', '技能 [K]' + (P.pts ? ' ●' + P.pts : '')], ['map', '地図 [M]'], ['log', '記録']]) { const b = h('button', UI.tab === k ? 'on' : '', n); b.onclick = () => { UI.tab = k; renderInv(); }; tabs.appendChild(b); }
  const x = h('button', 'x btn', '閉じる'); x.style.padding = '6px 14px'; x.onclick = () => G.closeInv(); tabs.appendChild(x);
  root.appendChild(tabs);
  if (UI.tab === 'perk') { root.appendChild(perkPanel()); return; }
  if (UI.tab === 'map') { root.appendChild(mapPanel()); return; }
  if (UI.tab === 'log') { root.appendChild(logPanel()); return; }
  const cols = h('div', 'cols');
  cols.appendChild(craftPanel());
  const mid = h('div', 'col');
  let used = 0; for (const s of P.bag) if (s) used++;
  mid.appendChild(h('h3', '', '鞄 <small>' + used + ' / ' + BAGN + '</small>'));
  mid.appendChild(gridEl('bag', P.bag));
  mid.appendChild(h('h3', '', '<span style="margin-top:8px">持ち手の帯</span> <small>1〜9で持ち替え</small>'));
  mid.appendChild(gridEl('belt', P.belt, 'belt'));
  const sb = h('div', 'row'); sb.style.marginTop = '8px';
  const sortB = h('button', 'btn', '並べる'); sortB.style.padding = '6px 12px'; sortB.onclick = () => { sortBag(); renderInv(); }; sb.appendChild(sortB);
  mid.appendChild(sb);
  cols.appendChild(mid);
  const right = h('div', 'col');
  if (G.open) {
    right.appendChild(h('h3', '', G.open.title + ' <small>' + (G.open.sub || '') + '</small>'));
    right.appendChild(gridEl('box', G.open.items, ''));
    const r = h('div', 'row'); r.style.marginTop = '8px';
    const tb = h('button', 'btn main', '全部取る [R]'); tb.style.padding = '8px 14px'; tb.onclick = takeAll; r.appendChild(tb);
    if (G.open.pickup) { const pb = h('button', 'btn', '片付ける'); pb.style.padding = '8px 14px'; pb.onclick = () => { G.open.pickup(); }; r.appendChild(pb); }
    right.appendChild(r);
  } else {
    right.appendChild(h('h3', '', '状態'));
    right.appendChild(h('div', '', `<div class="keys"><b>体力</b><span>${Math.ceil(P.hp)} / ${P.maxHp}</span><b>持久</b><span>${Math.ceil(P.st)} / ${P.maxSt}</span><b>満腹</b><span>${Math.round(P.food)}</span><b>潤い</b><span>${Math.round(P.drink)}</span><b>感染</b><span>${Math.round(P.infect)}%</span><b>レベル</b><span>${P.lv} (${P.xp} / ${xpNeed(P.lv)})</span><b>倒した屍</b><span>${G.stats.kills}</span><b>越えた赤い月</b><span>${G.stats.bloods}</span></div>`));
    right.appendChild(h('div', '', '<p style="color:var(--dim);font-size:12px;margin-top:12px">左クリック: 持つ/置く · 右クリック: 半分/1つ · Shift+クリック: 移す<br>スマホ: 長押しで移す</p>'));
  }
  cols.appendChild(right);
  root.appendChild(cols);
}
function sortBag() { const all = P.bag.filter(Boolean); const merged = []; for (const s of all) { if (!s.q) { const e = merged.find((m) => m.id === s.id && !m.q && m.n < STACK(s.id)); if (e) { const k = Math.min(s.n, STACK(s.id) - e.n); e.n += k; s.n -= k; if (!s.n) continue; } } merged.push(s); } const ord = { tool: 0, melee: 1, gun: 2, bow: 3, ammo: 4, throw: 5, med: 6, food: 7, drink: 8, block: 9, book: 10, res: 11 }; merged.sort((a, b) => (ord[IT[a.id].k] - ord[IT[b.id].k]) || (a.id < b.id ? -1 : 1)); P.bag = new Array(BAGN).fill(null); merged.forEach((s, i) => { if (i < BAGN) P.bag[i] = s; }); }
// ---- 作成 ----
function craftPanel() {
  const st = G.station || '';
  const col = h('div', 'col');
  col.appendChild(h('h3', '', '作る <small>' + (st ? STATION_N[st] + 'で' : '手元 (焚き火・作業台・炉は近づいて [E])') + '</small>'));
  const cats = h('div', 'cats'); for (const c of CATS) { const b = h('button', UI.cat === c ? 'on' : '', c); b.onclick = () => { UI.cat = c; renderInv(); }; cats.appendChild(b); } col.appendChild(cats);
  const list = h('div', 'rlist');
  const vis = RECIPES.filter((r) => (r.st === '' || r.st === st) && (UI.cat === 'すべて' || r.cat === UI.cat));
  vis.sort((a, b) => (perkOK(b) - perkOK(a)) || (canAfford(b) - canAfford(a)));
  for (const r of vis) {
    const ok = perkOK(r), af = canAfford(r);
    const el = h('div', 'rec' + (UI.recSel === r ? ' on' : '') + (!ok ? ' lock' : !af ? ' no' : ''));
    const c = document.createElement('canvas'); c.width = c.height = 48; c.getContext('2d').drawImage(icon(r.o), 0, 0); el.appendChild(c);
    el.appendChild(h('div', 'nm', IT[r.o].n + (r.n > 1 ? ' ×' + r.n : '') + '<small>' + (r.st ? STATION_N[r.st] + ' · ' : '') + (ok ? r.i.map(([id, n]) => IT[id].n + n).join(' ') : PERKS.find((p) => p.id === r.perk[0]).n + ' ' + r.perk[1] + ' が必要') + '</small>'));
    el.onclick = () => { UI.recSel = r; renderInv(); };
    el.ondblclick = () => { UI.recSel = r; craft(r, 1); };
    list.appendChild(el);
  }
  col.appendChild(list);
  const r = UI.recSel && vis.includes(UI.recSel) ? UI.recSel : null;
  const det = h('div', 'rdet');
  if (r) {
    let x = '<b>' + IT[r.o].n + (r.n > 1 ? ' ×' + r.n : '') + '</b> <span style="color:var(--dim)">' + r.t + '秒</span>';
    for (const [id, n] of r.i) x += `<div class="ing ${count(id) < n ? 'short' : ''}"><span>${IT[id].n}</span><span class="num">${count(id)} / ${n}</span></div>`;
    if (r.perk && !perkOK(r)) x += '<div style="color:#ff8a6a">' + PERKS.find((p) => p.id === r.perk[0]).n + ' ' + r.perk[1] + ' が必要</div>';
    det.innerHTML = x;
    const row = h('div', 'row'); row.style.marginTop = '6px';
    for (const k of [1, 5]) { const b = h('button', 'btn' + (k === 1 ? ' main' : ''), '作る ×' + k); b.style.padding = '6px 12px'; b.disabled = !perkOK(r) || maxCraft(r) < 1; b.onclick = () => craft(r, k); row.appendChild(b); }
    const mb = h('button', 'btn', '最大'); mb.style.padding = '6px 12px'; mb.disabled = !perkOK(r) || maxCraft(r) < 1; mb.onclick = () => craft(r, Math.min(maxCraft(r), 50)); row.appendChild(mb);
    det.appendChild(row);
  } else det.innerHTML = '<span style="color:var(--dim)">作る物を選ぶ (ダブルクリックで1つ作る)</span>';
  col.appendChild(det);
  const q = h('div', 'queue'); q.id = 'queue'; col.appendChild(q); drawQueue(q);
  return col;
}
export function craft(r, k) {
  k = Math.min(k, maxCraft(r)); if (k < 1 || !perkOK(r)) return;
  if (G.queue.length >= 8) { toast('作業の列がいっぱい', '#ff9a7a'); return; }
  for (const [id, n] of r.i) take(id, n * k);
  G.queue.push({ r, n: k, t: r.t, st: G.station });
  G.sfx && G.sfx('click'); renderInv();
}
export function drawQueue(q) {
  q = q || document.getElementById('queue'); if (!q) return; q.innerHTML = '';
  G.queue.forEach((e, i) => { const el = slotEl({ id: e.r.o, n: e.n * (e.r.n || 1) }, i); const pr = h('div', 'pr'); pr.style.width = (i === 0 ? (1 - e.t / e.r.t) * 100 : 0) + '%'; el.appendChild(pr); el.title = 'クリックで取り消し'; el.style.cursor = 'pointer'; el.onclick = () => { for (const [id, n] of e.r.i) add(id, n * e.n); G.queue.splice(i, 1); renderInv(); }; q.appendChild(el); });
}
// ---- 技能 ----
function perkPanel() {
  const col = h('div', 'col'); col.style.flex = '1';
  col.appendChild(h('h3', '', '技能 <small>レベルが上がるごとに1点 · 手引書でも1点 · 残り ' + P.pts + '点</small>'));
  for (const p of PERKS) {
    const lv = perk(p.id); const el = h('div', 'perk');
    const pips = '<div class="pips">' + Array.from({ length: PERK_MAX }, (_, i) => '<i class="' + (i < lv ? 'on' : '') + '"></i>').join('') + '</div>';
    el.appendChild(h('div', 'nm', '<b>' + p.n + '</b> ' + pips + '<small>' + p.d + '</small>'));
    const b = h('button', '', '+'); b.disabled = !P.pts || lv >= PERK_MAX; b.onclick = () => { if (!P.pts || lv >= PERK_MAX) return; P.pts--; P.perks[p.id] = lv + 1; G.onPerk && G.onPerk(p.id); G.sfx && G.sfx('levelup'); renderInv(); };
    el.appendChild(b); col.appendChild(el);
  }
  return col;
}
// ---- 地図 ----
export const MAP = { img: null, seen: new Uint8Array(32 * 32) };
const MC = { 1: [80, 116, 50], 2: [110, 80, 60], 3: [120, 120, 118], 4: [196, 178, 140], 5: [236, 240, 246], 6: [60, 55, 50], 7: [80, 56, 36], 8: [42, 86, 32], 9: [86, 130, 58], 10: [86, 130, 58], 15: [40, 40, 44], 16: [150, 150, 146], 17: [146, 70, 50], 18: [206, 196, 176], 19: [146, 108, 70], 20: [70, 70, 90], 45: [40, 86, 118], 47: [110, 112, 118], 50: [30, 60, 40], 49: [40, 30, 25], 42: [140, 50, 40], 58: [160, 150, 110], 48: [236, 240, 246] };
export function buildMap() {
  const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); const im = g.createImageData(W, W);
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { let y = H - 1; while (y > 0 && !get(x, y, z)) y--; const id = get(x, y, z); const col = MC[id] || [110, 100, 90]; const k = .65 + y / H * .7; const i = (z * W + x) * 4; im.data[i] = col[0] * k; im.data[i + 1] = col[1] * k; im.data[i + 2] = col[2] * k; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); MAP.img = c;
}
export function markSeen() { const cx = Math.floor(P.x / 8), cz = Math.floor(P.z / 8); for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) { const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= 32 || z >= 32 || dx * dx + dz * dz > 36) continue; MAP.seen[x + z * 32] = 1; } }
function mapPanel() {
  const col = h('div', 'col'); col.style.flex = '1'; col.style.alignItems = 'center';
  const c = document.createElement('canvas'); c.id = 'mapc'; c.width = c.height = 768; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (MAP.img) g.drawImage(MAP.img, 0, 0, 768, 768);
  g.fillStyle = '#0c0b0a'; for (let z = 0; z < 32; z++) for (let x = 0; x < 32; x++) if (!MAP.seen[x + z * 32]) g.fillRect(x * 24, z * 24, 24.5, 24.5);
  g.font = '700 16px "Zen Kaku Gothic New",sans-serif'; g.textAlign = 'center';
  for (const p of WD.pois) { const sx = Math.floor(p.x / 8), sz = Math.floor(p.z / 8); if (!MAP.seen[sx + sz * 32] || p.k === 'park' || p.k === 'lot') continue; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(p.n, p.x * 3 + 1, p.z * 3 - 7); g.fillStyle = p.done ? '#8a857c' : '#e9e2d4'; g.fillText(p.n, p.x * 3, p.z * 3 - 8); }
  const mark = (x, z, col, lab) => { g.fillStyle = col; g.beginPath(); g.arc(x * 3, z * 3, 6, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke(); if (lab) { g.fillStyle = col; g.fillText(lab, x * 3, z * 3 + 22); } };
  if (P.spawn) mark(P.spawn.x, P.spawn.z, '#e0b050', '寝袋');
  if (G.deathBag && G.deathBag.items.some(Boolean)) mark(G.deathBag.x, G.deathBag.z, '#d0302a', '荷物');
  g.save(); g.translate(P.x * 3, P.z * 3); g.rotate(-P.yaw + Math.PI); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 12); g.lineTo(7, -8); g.lineTo(-7, -8); g.fill(); g.restore();
  col.appendChild(c);
  return col;
}
function logPanel() {
  const col = h('div', 'col'); col.style.flex = '1';
  col.appendChild(h('h3', '', '記録と操作'));
  col.appendChild(h('div', '', `<div class="keys"><b>日</b><span>第${G.day}日 (赤い月 ${G.stats.bloods}回越えた)</span><b>倒した屍</b><span>${G.stats.kills}</span><b>漁った箱</b><span>${G.stats.loot}</span><b>建てた</b><span>${G.stats.built}</span><b>作った</b><span>${G.stats.crafted}</span><b>倒れた</b><span>${G.stats.deaths}</span></div>
  <h3 style="margin-top:14px">操作</h3><div class="keys"><b>WASD</b><span>移動 · Shift 走る · Space 跳ぶ/泳ぐ/梯子 · C しゃがむ</span><b>左クリック</b><span>叩く・掘る・撃つ・食べる (長押し)</span><b>右クリック</b><span>置く・構える</span><b>E</b><span>調べる・漁る・扉・作業台・炉</span><b>R</b><span>装填 / 扉と梯子の向き</span><b>F</b><span>懐中電灯</span><b>Tab / I</b><span>鞄と作成</span><b>K / M</b><span>技能 / 地図</span><b>1〜9・ホイール</b><span>持ち替え</span><b>Esc</b><span>一時停止</span></div>
  <h3 style="margin-top:14px">手引き</h3><p style="font-size:13px;color:#cfc6b6">草を刈って繊維、石を拾い、石斧を作る。木を切り倒せば木材。木の枠を並べて金槌で叩けば壁になる。家々を漁って食料と道具を集め、作業台と炉で鉄の道具と弾を作る。<br>夜は屍が走る。七日目の夜には赤い月が昇り、群れがあなたの居場所めがけて押し寄せる。屍は道があれば通り、無ければ壊して通る。地面とつながらない建物は崩れる。</p>`));
  return col;
}
// 掴んでいる物の表示
addEventListener('mousemove', (e) => { const hd = $('#hand'); if (!UI.hand) { hd.classList.add('hide'); return; } hd.classList.remove('hide'); hd.style.left = e.clientX + 'px'; hd.style.top = e.clientY + 'px'; if (hd.dataset.id !== UI.hand.id + UI.hand.n) { hd.dataset.id = UI.hand.id + UI.hand.n; hd.innerHTML = ''; hd.appendChild(slotEl(UI.hand, 0)); } });
