// 弾薬庫(格子)・補給帯・銃座カード・行動ボタン
import { G, rl, wepUnlocked } from './state.js';
import { CAL, LVCOL, MAXLV, SPEC, WEP, WEP_ORDER, SUPPORTS, WEP_MAXLV, dmgMul, wepDmgLv, EN } from './defs.js';
import { loadCrate, needsAmmo, ammoLeft, build, upgradeCost, queueMax } from './weapons.js';
import { sfx } from './audio.js';
import { R, clamp } from './util.js';

const $ = (s) => document.querySelector(s);
const gridEl = $('#grid'), beltEl = $('#belt'), wepsEl = $('#weps'), actsEl = $('#acts'), popEl = $('#pop');
let cells = [], cardEls = [], uid = 1, dirty = true, beltT = 0, loaderT = 0, sorterT = 0;
export const T = { cols: 5, popW: null };
export const gridSize = () => 10 + 5 * rl('depot');
export const beltInterval = () => 2.0 * Math.pow(.9, rl('belt')) / (G.feverT > 0 ? 3 : 1);
const BELT_MAX = 5, BELT_SPEED = .8;

export function initTray() {
  G.crates = Array(gridSize()).fill(null); G.belt = []; G.buys = 0; beltT = .3; loaderT = 0; sorterT = 0;
  const n = gridSize(), rows = Math.ceil(n / T.cols);
  gridEl.style.gridTemplateColumns = `repeat(${T.cols},1fr)`; gridEl.style.gridTemplateRows = `repeat(${rows},1fr)`;
  gridEl.innerHTML = ''; cells = []; T.rows = rows;
  for (let i = 0; i < n; i++) { const c = document.createElement('div'); c.className = 'cell'; c.dataset.i = i; gridEl.appendChild(c); cells.push(c); }
  buildCards(); buildActs(); dirty = true; requestAnimationFrame(layoutGrid);
  // 開始時の箱
  for (let k = 0; k < 4; k++) addCrate({ lv: G.baseLv, spec: null });
}
export function layoutGrid() {
  if (!T.rows) return; const w = gridEl.clientWidth, cw = (w - 5 * (T.cols - 1)) / T.cols;
  const tray = document.getElementById('tray'), intel = document.getElementById('intel');
  const used = wepsEl.offsetHeight + document.getElementById('beltWrap').offsetHeight + actsEl.offsetHeight + 4 * 6 + 14 + (intel.offsetParent ? 130 : 0);
  const avail = tray.clientHeight - used;
  const ch = Math.max(26, Math.min(cw * .82, (avail - 5 * (T.rows - 1)) / T.rows));
  gridEl.style.gridTemplateRows = `repeat(${T.rows},${ch | 0}px)`;
}
addEventListener('resize', () => setTimeout(layoutGrid, 30));
export function newCrate(lv, spec) { return { lv, spec: spec || null, id: uid++ }; }
export function addCrate(c, at = -1) {
  const i = at >= 0 && !G.crates[at] ? at : G.crates.indexOf(null);
  if (i < 0) return -1;
  G.crates[i] = c.id ? c : newCrate(c.lv, c.spec); G.crates[i].fresh = 1; dirty = true; G.bestLv = Math.max(G.bestLv, c.lv); return i;
}
function canMerge(a, b) { return a && b && a !== b && a.lv === b.lv && a.lv < MAXLV && (!a.spec || !b.spec || a.spec === b.spec); }
export function merge(i, j) {
  const a = G.crates[i], b = G.crates[j]; if (!canMerge(a, b)) return false;
  G.crates[i] = null; G.crates[j] = newCrate(a.lv + 1, a.spec || b.spec); G.crates[j].merged = 1;
  G.merges++; G.bestLv = Math.max(G.bestLv, a.lv + 1); G.addFever(1.2 + a.lv * .3);
  sfx('merge', .9, a.lv + 1); dirty = true; return true;
}
function move(i, j) { if (G.crates[j]) { const t = G.crates[j]; G.crates[j] = G.crates[i]; G.crates[i] = t; } else { G.crates[j] = G.crates[i]; G.crates[i] = null; } dirty = true; }
export function feedTo(i, w) {
  const c = G.crates[i]; if (!c || !w || !w.type) return false;
  if (!loadCrate(w, c)) { sfx('deny'); toastCard(w, '満杯'); return false; }
  G.crates[i] = null; dirty = true; flashCard(w.slot); return true;
}
export function bestWeaponFor() {
  let best = null, bs = -1e9;
  for (const w of G.weps) {
    if (!w.type || needsAmmo(w) === 0) continue;
    const s = (w.ammo ? 0 : 100) - ammoLeft(w) * 10 + (w.slot === 0 ? 5 : 0);
    if (s > bs) { bs = s; best = w; }
  }
  return best;
}
export function autoFeed(i) { const w = bestWeaponFor(); if (!w) { sfx('deny'); toast('どの銃座も満杯'); return false; } return feedTo(i, w); }
export function buyCost() { return Math.round((24 + 6 * G.buys) * (1 + .06 * (G.mission ? G.mission.g : 0))); }
export function buyCrate() {
  const c = buyCost(); if (G.cash < c) { sfx('deny'); return false; }
  if (G.crates.indexOf(null) < 0) { sfx('deny'); toast('弾薬庫が満杯'); return false; }
  G.cash -= c; G.buys++; addCrate(rollCrate()); sfx('crate'); return true;
}
function rollCrate() {
  let lv = G.baseLv + (R() < .1 ? 1 : 0), spec = null;
  const sp = ['ap', 'inc', 'he'].filter(s => rl(s)); if (sp.length && R() < .07 * sp.length) spec = sp[Math.floor(R() * sp.length)];
  return newCrate(lv, spec);
}
// ---- 毎フレーム ----
export function updateTray(dt) {
  // 補給帯
  beltT -= dt;
  if (beltT <= 0 && G.belt.length < BELT_MAX) { beltT = beltInterval(); const c = rollCrate(); c.x = 0; G.belt.push(c); }
  for (let k = 0; k < G.belt.length; k++) {
    const c = G.belt[k], lim = k === 0 ? 1 : G.belt[k - 1].x - .17;
    c.x = Math.min(lim, c.x + BELT_SPEED * dt * (G.feverT > 0 ? 2 : 1));
  }
  if (G.belt.length && G.belt[0].x >= 1) { const c = G.belt[0]; if (addCrate(c) >= 0) { G.belt.shift(); sfx('crate', .5); } }
  // 給弾手
  if (rl('loader')) { loaderT -= dt; if (loaderT <= 0) { loaderT = 2.2; const w = G.weps.find(w => w.type && !w.ammo && !w.queue.length); if (w) { let bi = -1; for (let i = 0; i < G.crates.length; i++) if (G.crates[i] && (bi < 0 || G.crates[i].lv > G.crates[bi].lv)) bi = i; if (bi >= 0) feedTo(bi, w); } } }
  // 整理兵
  if (rl('sorter')) { sorterT -= dt; if (sorterT <= 0) { sorterT = 3.5; outer: for (let lv = 1; lv < MAXLV; lv++) for (let i = 0; i < G.crates.length; i++) { if (!G.crates[i] || G.crates[i].lv !== lv) continue; for (let j = i + 1; j < G.crates.length; j++) if (canMerge(G.crates[i], G.crates[j])) { merge(i, j); break outer; } } } }
  if (dirty) renderGrid();
  renderBelt();
  updateCards(); updateActs(); updateIntel(dt);
}
let intelT = 0;
const intelEl = document.getElementById('intel');
function updateIntel(dt) {
  intelT -= dt; if (intelT > 0 || !intelEl.offsetParent) return; intelT = .5;
  const cnt = {}, arm = {};
  for (const e of G.enemies) if (e.alive) { cnt[e.type] = (cnt[e.type] || 0) + 1; arm[e.type] = Math.round(e.arm); }
  let q = 0; for (const s of G.spawnQ) { cnt[s.type] = (cnt[s.type] || 0) + 1; q++; }
  const keys = Object.keys(cnt).sort((a, b) => EN[b].hp - EN[a].hp);
  let h = `<h4><span>敵情</span><span>${G.inter > 0 ? '波の合間' : '接近中 ' + (keys.reduce((s, k) => s + cnt[k], 0))}</span></h4>`;
  for (const k of keys.slice(0, 9)) h += `<div class="er ${EN[k].boss ? 'boss' : ''}"><span>${EN[k].n}</span><span>${arm[k] ? `<span class="a">装甲${arm[k]}</span> ` : ''}<b>×${cnt[k]}</b></span></div>`;
  if (!keys.length) h += '<div style="color:#6a6e60">敵影なし</div>';
  h += `<div class="keys">1発の威力が装甲より小さいと弾かれる（1割しか通らない）。箱をタップで自動給弾、ドラッグで銃座を選ぶ。Space 熱狂 / B 補給 / F 速度 / Esc 停止</div>`;
  intelEl.innerHTML = h;
}
// ---- 箱の見た目 ----
function crateHTML(c) {
  const sp = c.spec ? `<div class="s" style="background:repeating-linear-gradient(45deg,${SPEC[c.spec].c} 0 5px,#111 5px 9px)"></div><div class="t">${SPEC[c.spec].n}</div>` : '';
  return `<div class="k">${CAL[c.lv - 1]}</div><div class="u">mm</div>${sp}`;
}
function styleCrate(el, c) {
  const col = LVCOL[c.lv - 1];
  el.style.background = `linear-gradient(${col},${shade(col, -.28)})`;
  el.style.color = c.lv >= 9 && c.lv <= 11 ? '#20180a' : '#fff';
  el.style.textShadow = c.lv >= 9 && c.lv <= 11 ? 'none' : '';
}
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = clamp(r + r * f, 0, 255) | 0; g = clamp(g + g * f, 0, 255) | 0; b = clamp(b + b * f, 0, 255) | 0; return `rgb(${r},${g},${b})`; }
function renderGrid() {
  dirty = false;
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i], c = G.crates[i];
    const cur = cell.firstChild;
    if (!c) { if (cur) cell.removeChild(cur); continue; }
    if (cur && +cur.dataset.id === c.id) continue;
    if (cur) cell.removeChild(cur);
    const el = document.createElement('div'); el.className = 'crate'; el.dataset.id = c.id; el.style.inset = '2px';
    el.innerHTML = crateHTML(c); styleCrate(el, c);
    if (c.merged) { el.classList.add('pop'); c.merged = 0; } else if (c.fresh) { el.classList.add('newc'); }
    c.fresh = 0;
    cell.appendChild(el);
  }
}
const beltEls = new Map();
function renderBelt() {
  const W = beltEl.clientWidth, H = beltEl.clientHeight, sz = H - 8;
  const seen = new Set();
  for (const c of G.belt) {
    let el = beltEls.get(c.id);
    if (!el) { el = document.createElement('div'); el.className = 'crate'; el.style.width = el.style.height = sz + 'px'; el.style.top = '4px'; el.innerHTML = crateHTML(c); styleCrate(el, c); el.dataset.belt = c.id; beltEl.appendChild(el); beltEls.set(c.id, el); }
    el.style.left = (4 + c.x * (W - sz - 8)) + 'px'; seen.add(c.id);
  }
  for (const [id, el] of beltEls) if (!seen.has(id)) { el.remove(); beltEls.delete(id); }
  $('#beltWrap').classList.toggle('run', !(G.belt.length >= BELT_MAX && G.belt[0].x >= 1));
  $('#beltBar').style.width = (100 - clamp(beltT / beltInterval(), 0, 1) * 100) + '%';
}
// ---- 銃座カード ----
export function buildCards() {
  wepsEl.innerHTML = ''; cardEls = [];
  for (let i = 0; i < 5; i++) {
    const el = document.createElement('div'); el.className = 'wc'; el.dataset.slot = i;
    wepsEl.appendChild(el); cardEls.push(el);
    el.addEventListener('click', () => openPop(i));
  }
  refreshCards();
}
export function refreshCards() {
  for (let i = 0; i < 5; i++) {
    const el = cardEls[i], w = G.weps[i];
    el.className = 'wc' + (i === 0 ? ' main' : '');
    if (!w) { el.classList.add('empty', 'locked'); el.innerHTML = '<div style="font-size:10px">研究で増設</div>'; continue; }
    if (!w.type) { el.classList.add('empty'); el.innerHTML = '<div class="plus">＋</div><div>建てる</div>'; continue; }
    el.innerHTML = `<div class="nm">${i === 0 ? '主・' : ''}${WEP[w.type].s}</div><div class="lv">Lv${w.lv}</div><div class="cal">—</div><div class="bar"><i></i></div><div class="q"></div>`;
    w._els = { cal: el.querySelector('.cal'), bar: el.querySelector('.bar i'), q: el.querySelector('.q'), lv: el.querySelector('.lv') };
    w._qk = '';
  }
}
function updateCards() {
  for (const w of G.weps) {
    if (!w.type || !w._els) continue;
    const el = cardEls[w.slot], E = w._els, a = w.ammo;
    const fever = G.feverT > 0;
    E.cal.innerHTML = a ? `${CAL[a.lv - 1]}<small>mm${a.spec ? ' ' + SPEC[a.spec].n : ''}</small>` : fever ? '<small>熱狂中</small>' : '<small style="color:#ff6a5a">弾切れ</small>';
    E.bar.style.width = (a ? a.n / a.max * 100 : 0) + '%'; E.bar.style.background = a ? LVCOL[a.lv - 1] : '#333';
    const qk = w.queue.map(c => c.lv + (c.spec || '')).join(',') + '|' + queueMax();
    if (qk !== w._qk) { w._qk = qk; let h = ''; for (let k = 0; k < queueMax(); k++) { const c = w.queue[k]; h += c ? `<b style="background:${LVCOL[c.lv - 1]};border:0">${CAL[c.lv - 1]}</b>` : '<b></b>'; } E.q.innerHTML = h; }
    E.lv.textContent = 'Lv' + w.lv;
    el.classList.toggle('dry', !a && !w.queue.length && !fever && G.state === 'play');
  }
}
export function flashCard(slot) { const el = cardEls[slot]; if (!el) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
function toastCard(w, s) { toast(s); }
// ---- 銃座の建設・強化 ----
export function openPop(slot) {
  const w = G.weps[slot]; if (!w || G.state !== 'play') return;
  sfx('ui');
  let h = '';
  if (!w.type) {
    h = `<h3>銃座を建てる</h3><div class="d">資金で建てる。建てた銃座には箱を運んで給弾する。</div><div class="opts">`;
    for (const id of WEP_ORDER) {
      if (id === 'hmg' && slot !== 0) { /* 重機も建てられる */ }
      const W = WEP[id], ok = wepUnlocked(id), cost = id === 'hmg' ? 90 : W.cost;
      h += `<button data-b="${id}" ${!ok || G.cash < cost ? 'disabled' : ''}><span>${W.n}<small>${ok ? W.d : '研究で解放'}</small></span><b>${ok ? cost : '—'}</b></button>`;
    }
    h += '</div>';
  } else {
    const W = WEP[w.type], c = upgradeCost(w), mx = w.lv >= WEP_MAXLV;
    const dmg = Math.round(W.dmg * wepDmgLv(w.lv) * (w.slot === 0 ? 1 + .15 * rl('main') : 1));
    h = `<h3>${slot === 0 ? '主銃座・' : ''}${W.n} Lv${w.lv}</h3><div class="d">${W.d}<br>威力 ${dmg}×口径倍率　毎秒 ${(W.rof * (1 + .05 * (w.lv - 1))).toFixed(1)}発　射程 ${W.rng}m　1箱 ${W.rpc}発</div><div class="opts">`;
    h += `<button data-u="1" ${mx || G.cash < c ? 'disabled' : ''}><span>強化 → Lv${w.lv + 1}<small>威力 +28%・連射 +5%</small></span><b>${mx ? '最大' : c}</b></button>`;
    if (slot > 0) h += `<button data-x="1"><span>取り壊す<small>建て直せる（費用の半分が戻る）</small></span><b>+${Math.round((w.type === 'hmg' ? 90 : W.cost) * .5)}</b></button>`;
    h += '</div>';
  }
  h += '<div class="tip">外をタップで閉じる</div>';
  popEl.innerHTML = h; popEl.classList.remove('hide');
  const r = cardEls[slot].getBoundingClientRect(), pw = popEl.offsetWidth, ph = popEl.offsetHeight;
  let x = clamp(r.left + r.width / 2 - pw / 2, 6, innerWidth - pw - 6), y = r.top - ph - 6; if (y < 6) y = Math.min(innerHeight - ph - 6, r.bottom + 6);
  popEl.style.left = x + 'px'; popEl.style.top = y + 'px';
  popEl.onclick = (ev) => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.b) { const id = b.dataset.b, cost = id === 'hmg' ? 90 : WEP[id].cost; if (G.cash < cost) return; G.cash -= cost; build(w, id); refreshCards(); closePop(); }
    else if (b.dataset.u) { const c = upgradeCost(w); if (G.cash < c) return; G.cash -= c; w.lv++; sfx('up'); openPop(slot); }
    else if (b.dataset.x) { G.cash += Math.round((w.type === 'hmg' ? 90 : WEP[w.type].cost) * .5); G.scene.remove?.(w.model.root); w.model.root.parent.remove(w.model.root); w.model = null; w.type = null; w.ammo = null; w.queue = []; w.empty.visible = true; refreshCards(); closePop(); }
  };
  T.popW = slot;
}
export function closePop() { popEl.classList.add('hide'); T.popW = null; }
// ---- 行動ボタン ----
function buildActs() {
  let h = `<button id="bBuy">補給<b id="buyC">0</b></button>`;
  for (const id in SUPPORTS) if (rl(id)) h += `<button data-sup="${id}">${SUPPORTS[id].n}<b>${SUPPORTS[id].ic}</b><span class="cd"></span></button>`;
  h += `<button id="bFever">熱狂<b id="fvN">0%</b></button><button id="bSpd">速度<b>×1</b></button><button id="bPause">止める<b>II</b></button>`;
  actsEl.innerHTML = h;
  $('#bBuy').onclick = () => buyCrate();
  $('#bFever').onclick = () => G.startFever();
  $('#bSpd').onclick = () => { G.speedX = G.speedX === 1 ? 2 : 1; $('#bSpd b').textContent = '×' + G.speedX; $('#bSpd').classList.toggle('on', G.speedX > 1); sfx('ui'); };
  $('#bPause').onclick = () => G.pause();
  for (const b of actsEl.querySelectorAll('[data-sup]')) b.onclick = () => G.useSupport(b.dataset.sup);
}
function updateActs() {
  const bc = buyCost(); const bb = $('#bBuy'); if (!bb) return;
  $('#buyC').textContent = bc; bb.disabled = G.cash < bc;
  for (const b of actsEl.querySelectorAll('[data-sup]')) { const id = b.dataset.sup, cd = G.supCd[id] || 0; b.querySelector('.cd').style.height = (cd / SUPPORTS[id].cd * 100) + '%'; b.disabled = cd > 0; b.classList.toggle('on', G.aimMode === id); }
  const fb = $('#bFever'); fb.classList.toggle('ready', G.fever >= 100 && G.feverT <= 0); $('#fvN').textContent = G.feverT > 0 ? Math.ceil(G.feverT) + '秒' : Math.floor(G.fever) + '%';
}
// ---- 引きずり ----
let drag = null;
function cellAt(x, y) { const el = document.elementFromPoint(x, y); if (!el) return null; const cell = el.closest('.cell'); if (cell) return { cell: +cell.dataset.i, el: cell }; const card = el.closest('.wc'); if (card) return { card: +card.dataset.slot, el: card }; return null; }
let hoverEl = null;
function setHover(h) { if (hoverEl) hoverEl.classList.remove('drop'); hoverEl = h ? h.el : null; if (hoverEl) hoverEl.classList.add('drop'); }
export function initDrag() {
  const tray = $('#tray');
  tray.addEventListener('pointerdown', (ev) => {
    if (G.state !== 'play') return;
    const ce = ev.target.closest('.crate'); if (!ce) return;
    ev.preventDefault();
    let src = null;
    if (ce.dataset.belt) { const k = G.belt.findIndex(c => c.id === +ce.dataset.belt); if (k < 0) return; src = { belt: k, crate: G.belt[k] }; }
    else { const i = +ce.parentNode.dataset.i; src = { cell: i, crate: G.crates[i] }; }
    if (!src.crate) return;
    drag = { src, x0: ev.clientX, y0: ev.clientY, el: ce, ghost: null, id: ev.pointerId, moved: false };
    try { tray.setPointerCapture(ev.pointerId); } catch (e) { }
  });
  tray.addEventListener('pointermove', (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
    if (!drag.moved && dx * dx + dy * dy > 49) {
      drag.moved = true; const r = drag.el.getBoundingClientRect();
      const g = drag.el.cloneNode(true); g.classList.add('ghost'); g.classList.remove('pop', 'newc'); g.style.width = r.width + 'px'; g.style.height = r.height + 'px'; g.style.inset = 'auto'; document.body.appendChild(g); drag.ghost = g; drag.gw = r.width; drag.gh = r.height;
      drag.el.style.opacity = .25; sfx('pick');
      // 合わせられる箱を示す
      for (let i = 0; i < G.crates.length; i++) if (canMerge(drag.src.crate, G.crates[i])) cells[i].firstChild?.classList.add('can');
    }
    if (drag.moved) { drag.ghost.style.left = (ev.clientX - drag.gw / 2) + 'px'; drag.ghost.style.top = (ev.clientY - drag.gh / 2) + 'px'; setHover(cellAt(ev.clientX, ev.clientY)); }
  });
  const end = (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag; drag = null; setHover(null);
    for (const c of cells) c.firstChild?.classList.remove('can');
    if (d.ghost) d.ghost.remove(); d.el.style.opacity = '';
    let si = d.src.cell;
    // 補給帯からなら、まず格子に置く
    const takeBelt = (at = -1) => { const k = G.belt.indexOf(d.src.crate); if (k < 0) return -1; const i = addCrate(d.src.crate, at); if (i >= 0) G.belt.splice(k, 1); return i; };
    if (!d.moved) { // タップ = 自動給弾
      if (d.src.belt !== undefined) { si = takeBelt(); if (si < 0) return; }
      autoFeed(si); return;
    }
    const tgt = cellAt(ev.clientX, ev.clientY); if (!tgt) return;
    if (tgt.card !== undefined) {
      const w = G.weps[tgt.card]; if (!w || !w.type) { sfx('deny'); return; }
      if (d.src.belt !== undefined) { si = takeBelt(); if (si < 0) { sfx('deny'); return; } }
      feedTo(si, w); return;
    }
    if (tgt.cell !== undefined) {
      const j = tgt.cell;
      if (d.src.belt !== undefined) {
        const tc = G.crates[j];
        if (tc && canMerge(d.src.crate, tc)) { si = takeBelt(); if (si >= 0) merge(si, j); return; }
        if (!tc) { takeBelt(j); return; }
        sfx('deny'); return;
      }
      if (j === si) return;
      if (canMerge(G.crates[si], G.crates[j])) merge(si, j); else { move(si, j); sfx('pick'); }
    }
  };
  tray.addEventListener('pointerup', end); tray.addEventListener('pointercancel', (ev) => { if (drag) { drag.ghost?.remove(); drag.el.style.opacity = ''; drag = null; setHover(null); } });
  document.addEventListener('pointerdown', (ev) => { if (!popEl.classList.contains('hide') && !ev.target.closest('#pop') && !ev.target.closest('.wc')) closePop(); }, true);
}
let toastT = 0;
export function toast(s) { const t = $('#toast'); t.textContent = s; t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, 1200); }
export function markDirty() { dirty = true; }
