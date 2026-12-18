// 画面表示とメニュー
import * as THREE from 'three';
import { G, DIFFS, LEVELS, RAR } from './state.js';
import { ITEMS, EQUIP } from './items.js';
import { SURV, SURV_ORDER, UNLOCK_TEXT } from './survivors.js';
import { ETYPES } from './enemies.js';
import { itemIcon, interPrompt, costText } from './world.js';
import { fmtTime, clamp } from './util.js';
import { xpNeed, itemCount, skillCd, CAM } from './player.js';
import { EQUIP_CD } from './equip.js';
import { hasBuff } from './combat.js';
import { sfx, initAudio } from './audio.js';
import { IN } from './input.js';

const $ = (id) => document.getElementById(id);
const DCOL = ['#3a8a5a', '#6a9a3a', '#a89a2a', '#c8802a', '#c85a2a', '#c83a3a', '#a82a5a', '#7a2a8a', '#4a2a9a', '#1a1a3a'];
let els = {};
export function initHud() {
  els = { gold: $('gold'), items: $('items'), clock: $('clock').querySelector('b'), lvTxt: $('lvTxt'), strip: $('diffstrip'), stage: $('stagename'), obj: $('obj'), boss: $('boss'), lvN: $('lvN'), xp: $('xpb').firstElementChild, hp: $('hpb'), buffs: $('buffs'), skills: $('skills'), prompt: $('prompt'), pick: $('pick'), toast: $('toast'), ann: $('announce'), vig: $('vig'), low: $('lowhp'), scope: $('scope'), marks: $('marks'), hit: $('hit'), xh: $('xh'), survN: $('survN') };
  els.strip.innerHTML = LEVELS.map((n, i) => `<div style="background:${DCOL[i]}">${n}</div>`).join('');
  // 技の枠
  els.skills.innerHTML = `<div class="sk eq" id="skEq"><canvas width="100" height="100"></canvas><div class="cd"></div><div class="n"></div><div class="k">Q</div><div class="st"></div></div>` + ['左', '右', 'Shift', 'R'].map((k, i) => `<div class="sk" id="sk${i}"><div class="g"></div><div class="cd"></div><div class="n"></div><div class="k">${k}</div><div class="st"></div></div>`).join('');
  bindMenus();
}
let itemSig = '', lastHpW = 100;
const marks = new Map();
const _v = new THREE.Vector3();
export function updateHud(dt, camera) {
  const P = G.P; if (!P) return;
  // 金
  els.gold.innerHTML = '$' + Math.floor(G.gold) + (G.lunar ? `<small>月貨 ${G.lunar}</small>` : '');
  // 時計と危険度
  els.clock.textContent = fmtTime(G.runT);
  els.lvTxt.textContent = DIFFS[G.diff].name + ' ・ 敵Lv' + Math.floor(1 + (G.coeff - 1) / .33);
  const f = (G.coeff - 1) / .75; els.strip.style.transform = `translateX(${(125 - f * 90).toFixed(1)}px)`;
  const T = G.W.T;
  els.stage.textContent = (G.final ? 'THE CORE' : (G.loop ? 'LOOP ' + (G.loop + 1) + ' / ' : '') + 'STAGE ' + (G.stage % 5 + 1) + ' ・ ' + T.en);
  // 目的
  const tp = G.tp; let ob = '';
  if (G.final) ob = '<b>星喰いの核</b>を討て';
  else if (!tp || tp.state === 'idle') ob = '<b>転送門</b>を探して起動する';
  else if (tp.state === 'charging') { const alive = G.bossList.filter(b => b.alive).length; ob = (tp.inside ? '転送門を充填中' : '<b>輪の中に戻れ</b>') + ` ${Math.floor(tp.charge * 100)}%` + (tp.charge >= 1 && alive ? '<br><b>主を倒せ</b>' : '') + `<div class="bar"><i style="width:${tp.charge * 100}%"></i></div>`; }
  else if (tp.state === 'done') ob = G.stage % 5 === 4 ? '転送門で<b>次の巡り</b>へ、または<b>裂け目</b>から星核へ' : '転送門に入って<b>次の地</b>へ';
  if (els.obj._s !== ob) { els.obj.innerHTML = ob; els.obj._s = ob; }
  // 主の体力
  const bosses = G.bossList.filter(b => b.alive);
  let bh = '';
  if (bosses.length) {
    const tot = bosses.reduce((s, b) => s + b.maxHp, 0), cur = bosses.reduce((s, b) => s + Math.max(0, b.hp), 0), b0 = bosses[0];
    bh = `<div class="bn">${b0.elite ? ({ fire: '灼', ice: '凍', bolt: '雷', venom: '蝕', void: '虚' })[b0.elite] + 'の' : ''}${b0.D.name}${bosses.length > 1 ? ' ×' + bosses.length : ''}</div><div class="bt">${b0.D.title || ''}</div><div class="hb"><i style="width:${(cur / tot * 100).toFixed(1)}%"></i></div>`;
  }
  if (els.boss._s !== bh) { els.boss.innerHTML = bh; els.boss._s = bh; }
  // 体力
  const tot = P.maxHp + P.maxShield, hpW = Math.max(0, P.hp) / tot * 100, shW = P.shield / tot * 100;
  const hb = els.hp;
  hb.children[1].style.width = hpW + '%'; hb.children[0].style.width = hpW + '%';
  hb.children[2].style.left = hpW + '%'; hb.children[2].style.width = shW + '%';
  hb.children[3].style.width = Math.min(100, P.barrier / tot * 100) + '%';
  hb.children[4].textContent = Math.ceil(Math.max(0, P.hp) + P.shield) + ' / ' + Math.ceil(tot);
  els.low.style.opacity = P.hp / P.maxHp < .3 && P.alive ? (.5 + Math.sin(G.t * 6) * .2).toFixed(2) : 0;
  els.lvN.textContent = P.level; els.xp.style.width = (P.xp / xpNeed(P.level) * 100) + '%';
  els.survN.textContent = P.S.name;
  // バフ
  const bl = []; const BN = { frenzy: ['狂乱', '#ff8040'], banner: ['軍旗', '#ffd060'], cloak: ['迷彩', '#a0a0a0'], hud: ['眼鏡', '#ff9a30'], nocd: ['時止め', '#ffd060'], warhorn: ['号笛', '#ffa060'], harpoon: ['追跡', '#80ffb0'], predator: ['捕食', '#ff6060'], fly: ['飛行', '#ffa040'], slow: ['鈍足', '#8080ff'], noheal: ['回復不可', '#70ff60'], aspfire: ['灼の相', '#ff6a20'], aspice: ['凍の相', '#80e0ff'], aspbolt: ['雷の相', '#60a0ff'], armorUp: ['防護', '#60ffa0'] };
  for (const k in P.buffs) if (BN[k]) bl.push(`<span style="color:${BN[k][1]}">${BN[k][0]}${P.buffs[k].n > 1 ? '×' + P.buffs[k].n : ''}</span>`);
  if (P.dots.length) bl.push(`<span style="color:#ff6040">${P.dots.some(d => d.kind === 'fire') ? '炎上' : '出血'}</span>`);
  if (P.items.tesla) bl.push(`<span style="color:${P.teslaOn ? '#9ad0ff' : '#666'}">放電${P.teslaOn ? '中' : '休'}</span>`);
  const bs = bl.join(''); if (els.buffs._s !== bs) { els.buffs.innerHTML = bs; els.buffs._s = bs; }
  // 技
  for (let i = 0; i < 4; i++) {
    const s = P.skills[i], el = $('sk' + i);
    if (el._d !== s.d) { el._d = s.d; el.querySelector('.g').textContent = s.d.g; el.title = s.d.name; }
    const cdTot = skillCd(P, s); const empty = s.stock <= 0 && !s.d.free;
    const frac = s.stock < s.max && s.cd > 0 ? s.cd / cdTot : 0;
    el.querySelector('.cd').style.height = (empty ? frac * 100 : 0) + '%';
    el.querySelector('.n').textContent = empty && s.cd > 0 ? (s.cd < 1 ? s.cd.toFixed(1) : Math.ceil(s.cd)) : '';
    el.querySelector('.st').textContent = s.max > 1 ? s.stock : '';
    if (s.d.slot === 1 && P.railReady) el.style.borderColor = '#80d0ff'; else el.style.borderColor = '';
    const ready = !empty; if (ready && el._r === false) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } el._r = ready;
  }
  if (IN.touch) { // スマホのボタンに技の待ち時間を出す
    const tb = document.querySelectorAll('#touch .tb');
    const map = { vfire: 0, valt: 1, vutil: 2, vspec: 3 };
    tb.forEach(b => { const i = map[b.dataset.k]; if (i === undefined) { if (b.dataset.k === 'vuse') b.style.opacity = G.focusInter ? 1 : .35; if (b.dataset.k === 'vequip') b.style.opacity = P.equip ? (P.equipStock > 0 ? 1 : .45) : .2; return; }
      const s = P.skills[i], empty = s.stock <= 0 && !s.d.free; const t = empty && s.cd > 0 ? Math.ceil(s.cd) : s.d.g; if (b._t !== t) { b.textContent = t; b._t = t; } b.style.opacity = empty ? .5 : 1; });
  }
  const eq = $('skEq');
  if (P.equip) {
    eq.style.visibility = 'visible';
    if (eq._id !== P.equip) { eq._id = P.equip; const c = eq.querySelector('canvas'), x = c.getContext('2d'); x.clearRect(0, 0, 100, 100); x.drawImage(itemIcon(P.equip, 100, true), 0, 0); }
    const cd = EQUIP_CD(P); const empty = P.equipStock <= 0;
    eq.querySelector('.cd').style.height = (empty && cd ? P.equipCd / cd * 100 : 0) + '%';
    eq.querySelector('.n').textContent = empty && cd ? Math.ceil(P.equipCd) : '';
    eq.querySelector('.st').textContent = (1 + (P.items.fuelcell || 0)) > 1 ? P.equipStock : '';
  } else eq.style.visibility = 'hidden';
  // 品目の列
  const sig = P.itemOrder.map(k => k + P.items[k]).join(',');
  if (sig !== itemSig) {
    itemSig = sig; els.items.innerHTML = '';
    for (const k of P.itemOrder) { if (!P.items[k] || !ITEMS[k]) continue; const d = document.createElement('div'); d.className = 'it'; const c = document.createElement('canvas'); c.width = c.height = 68; c.getContext('2d').drawImage(itemIcon(k, 68), 0, 0); d.appendChild(c); if (P.items[k] > 1) { const b = document.createElement('b'); b.textContent = '×' + P.items[k]; d.appendChild(b); } els.items.appendChild(d); }
  }
  // 調べる
  const o = G.focusInter; let pr = '';
  if (o && G.state === 'play') {
    const ct = costText(o), cant = o.cost > 0 && G.gold < o.cost;
    const txt = interPrompt(o);
    if (txt) pr = `<kbd>${IN.touch ? '調' : 'E'}</kbd>${txt}${ct ? `<span class="cost${cant ? ' no' : ''}">${ct}</span>` : ''}`;
  }
  if (els.prompt._s !== pr) { els.prompt.innerHTML = pr; els.prompt._s = pr; }
  // 照準
  const zoom = CAM.zoom;
  els.scope.style.opacity = P.S.model === 'marks' ? (zoom * .95).toFixed(2) : 0;
  const spread = 6 + (G.t - P.fireT < .3 ? 6 : 0) + (P.sprinting ? 8 : 0);
  els.xh.children[1].style.left = (-spread - 9) + 'px'; els.xh.children[2].style.left = spread + 'px'; els.xh.children[3].style.top = (-spread - 9) + 'px'; els.xh.children[4].style.top = spread + 'px';
  els.xh.style.opacity = P.sprinting ? .35 : 1;
  // 痛みの赤
  vig = Math.max(0, vig - dt * 1.6); els.vig.style.opacity = vig.toFixed(2);
  updateMarks(camera);
  if (G.tabOpen) renderTab(true, true);
}
// 画面上の印: 転送門・近くの値段・走査器
function updateMarks(camera) {
  const want = [];
  const P = G.P, tp = G.tp;
  if (tp && (tp.state !== 'idle' || G.stageT > 150 || Math.hypot(P.x - tp.x, P.z - tp.z) < 90 || (G.reveal && G.t < G.reveal))) want.push({ key: 'tp', x: tp.x, y: tp.y + 5, z: tp.z, cls: 'tp', txt: Math.round(Math.hypot(P.x - tp.x, P.z - tp.z)) + 'm', edge: true });
  for (const o of G.inter) {
    if (o.used || o.type === 'tp') continue;
    const d = Math.hypot(P.x - o.x, P.z - o.z);
    if (o.type === 'portal') { want.push({ key: o, x: o.x, y: o.y + 7, z: o.z, cls: 'tp', txt: '裂け目', edge: true }); continue; }
    if (o.label && d < 22) { const c = costText(o); want.push({ key: o, x: o.x, y: o.y + (o.type === 'print' ? 2.6 : 1.9), z: o.z, cls: 'price' + (o.cost > G.gold ? ' no' : ''), txt: c, plain: true }); }
    else if (G.reveal && G.t < G.reveal && d < 160) want.push({ key: o, x: o.x, y: o.y + 2, z: o.z, cls: 'it', txt: '' });
  }
  const seen = new Set();
  const W = innerWidth, H = innerHeight;
  for (const m of want) {
    seen.add(m.key);
    let el = marks.get(m.key);
    if (!el) { el = document.createElement('div'); el.className = 'mk'; els.marks.appendChild(el); marks.set(m.key, el); }
    _v.set(m.x, m.y, m.z).project(camera);
    let sx = (_v.x * .5 + .5) * W, sy = (-_v.y * .5 + .5) * H; const behind = _v.z > 1;
    if (behind || sx < 0 || sx > W || sy < 0 || sy > H) {
      if (!m.edge) { el.style.display = 'none'; continue; }
      if (behind) { sx = W - sx; sy = H - sy; }
      const cx = W / 2, cy = H / 2, dx = sx - cx, dy = sy - cy, k = Math.min((W / 2 - 40) / Math.abs(dx || 1), (H / 2 - 40) / Math.abs(dy || 1));
      sx = cx + dx * k; sy = cy + dy * k;
    }
    el.style.display = 'block';
    const html = (m.plain ? '' : '<i></i>') + m.txt;
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
    el.className = 'mk ' + m.cls;
    el.style.transform = `translate(${sx | 0}px,${sy | 0}px) translate(-50%,-50%)`;
  }
  for (const [k, el] of marks) if (!seen.has(k)) { el.remove(); marks.delete(k); }
}
export function clearMarks() { for (const [k, el] of marks) el.remove(); marks.clear(); }
let vig = 0;
export function hurtFlash(frac) { vig = Math.min(.9, vig + .25 + frac * 2); }
let hitT = 0;
export function hitMark(crit, head, killed) {
  const h = els.hit; if (!h) return;
  h.className = killed ? 'kill' : crit ? 'crit' : '';
  h.style.opacity = 1; clearTimeout(hitT); hitT = setTimeout(() => h.style.opacity = 0, killed ? 220 : 90);
}
let pickT = 0;
export function showPickup(id, eq) {
  const d = eq ? EQUIP[id] : ITEMS[id], r = eq ? RAR.o : RAR[d.r];
  const p = els.pick; const c = p.querySelector('canvas'); const x = c.getContext('2d'); x.clearRect(0, 0, 104, 104); x.drawImage(itemIcon(id, 104, eq), 0, 0);
  p.querySelector('b').textContent = d.name; p.querySelector('b').style.color = r.col;
  p.querySelector('span').textContent = d.d;
  p.classList.add('on'); clearTimeout(pickT); pickT = setTimeout(() => p.classList.remove('on'), 3200);
}
let toastT = 0;
export function toast(t, col = '#fff') { if (!els.toast) return; els.toast.textContent = t; els.toast.style.color = col; els.toast.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => els.toast.style.opacity = 0, 2000); }
let annT = 0;
export function announce(a, b) { if (!els.ann) return; els.ann.querySelector('h2').textContent = a; els.ann.querySelector('p').textContent = b || ''; els.ann.style.opacity = 1; clearTimeout(annT); annT = setTimeout(() => els.ann.style.opacity = 0, 3000); }
// ---- Tab ----
let tabT = 0;
export function renderTab(on, live) {
  const el = $('tab'); el.classList.toggle('hide', !on); if (!on) return;
  if (live && G.t - tabT < .5) return; tabT = G.t;
  const P = G.P;
  const st = `<div class="stats"><div><b>${Math.round(P.dmg)}</b><span>基礎ダメージ</span></div><div><b>${Math.round(P.crit)}%</b><span>会心率</span></div><div><b>${P.atkSpd.toFixed(2)}</b><span>攻撃速度</span></div><div><b>${(P.spd).toFixed(1)}</b><span>移動 m/秒</span></div><div><b>${Math.round(P.maxHp)}</b><span>最大体力</span></div><div><b>${P.regen.toFixed(1)}</b><span>回復/秒</span></div><div><b>${Math.round(P.armor)}</b><span>装甲</span></div><div><b>${G.kills}</b><span>倒した数</span></div></div>`;
  const it = P.itemOrder.filter(k => P.items[k] > 0 && ITEMS[k]).map(k => `<div><canvas data-i="${k}" width="72" height="72"></canvas><span><b style="color:${RAR[ITEMS[k].r].col}">${ITEMS[k].name} ×${P.items[k]}</b><br>${ITEMS[k].d}<br><small style="color:#8a92a0">重ね: ${ITEMS[k].s}</small></span></div>`).join('');
  el.innerHTML = `<h3>${P.S.name} Lv${P.level}</h3>${st}<div class="grid">${it || '<span class="small">まだ品目がない。箱を開けよう。</span>'}</div>`;
  el.querySelectorAll('canvas').forEach(c => c.getContext('2d').drawImage(itemIcon(c.dataset.i, 72), 0, 0));
}
// ---- 終わり ----
export function endScreen(win) {
  $('hud').classList.add('hide'); clearMarks(); $('tab').classList.add('hide'); G.tabOpen = false;
  const P = G.P;
  $('endT').textContent = win ? '星は沈黙した' : '力尽きた';
  $('endS').innerHTML = win ? `${P.S.name}は星喰いの核を討ち、墜ちた星から帰還した。` : `${G.final ? '星核' : G.W.T.name}にて、<b>${G.deathBy || '何か'}</b>に倒された。`;
  const s = G.stats;
  $('endStats').innerHTML = [[fmtTime(G.runT), '時間'], [G.stage + 1 + (G.final ? '' : ''), '到達した地'], [G.kills, '倒した数'], [itemCount(P), '品目'], [Math.round(s.dmg).toLocaleString(), '与えた損害'], [Math.round(s.maxHit).toLocaleString(), '最大の一撃'], [s.chests, '開けた箱'], [DIFFS[G.diff].name, '難度']].map(a => `<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join('');
  const il = $('endItems'); il.innerHTML = '';
  for (const k of P.itemOrder) if (P.items[k] > 0 && ITEMS[k]) addIcon(il, k, P.items[k]);
  $('sEnd').classList.add('on');
}
function addIcon(parent, k, n, unk, equip) {
  const d = document.createElement('div'); d.className = 'it' + (unk ? ' unk' : '');
  const c = document.createElement('canvas'); c.width = c.height = 92; c.getContext('2d').drawImage(itemIcon(k, 92, equip), 0, 0); d.appendChild(c);
  if (n > 1) { const b = document.createElement('b'); b.textContent = '×' + n; d.appendChild(b); }
  const D = equip ? EQUIP[k] : ITEMS[k];
  d.onmouseenter = (e) => showTip(e, unk ? '？？？' : D.name, unk ? 'まだ見つけていない' : D.d + (D.s ? `<br><small style="color:#8a92a0">重ね: ${D.s}</small>` : ''), equip ? RAR.o.col : RAR[D.r].col);
  d.onmouseleave = hideTip;
  parent.appendChild(d);
}
function showTip(e, t, d, col) { const tp = $('tip'); tp.innerHTML = `<b style="color:${col}">${t}</b>${d}`; tp.style.display = 'block'; tp.style.left = Math.min(innerWidth - 310, e.clientX + 14) + 'px'; tp.style.top = (e.clientY + 14) + 'px'; }
function hideTip() { $('tip').style.display = 'none'; }
// ---- 記録書 ----
export function buildBook(tab = 'items') {
  const b = $('bookBody'); b.innerHTML = '';
  document.querySelectorAll('#bookTabs button').forEach(x => x.classList.toggle('on', x.dataset.t === tab));
  if (tab === 'items') {
    for (const r of ['w', 'g', 'r', 'y', 'b']) {
      const h = document.createElement('div'); h.className = 'small'; h.innerHTML = `<b style="color:${RAR[r].col}">${RAR[r].name}</b>`; b.appendChild(h);
      const l = document.createElement('div'); l.className = 'ilist'; b.appendChild(l);
      for (const k in ITEMS) if (ITEMS[k].r === r) addIcon(l, k, 0, !G.meta.seen[k]);
    }
    const h = document.createElement('div'); h.className = 'small'; h.innerHTML = `<b style="color:${RAR.o.col}">装置</b>`; b.appendChild(h);
    const l = document.createElement('div'); l.className = 'ilist'; b.appendChild(l);
    for (const k in EQUIP) addIcon(l, k, 0, false, true);
  } else if (tab === 'foes') {
    const l = document.createElement('div'); l.className = 'elist'; b.appendChild(l);
    for (const k in ETYPES) { const D = ETYPES[k], seen = G.meta.foes[k]; const d = document.createElement('div'); d.innerHTML = seen ? `<b>${D.name}${D.boss ? ' <small style="color:#ff8060">主</small>' : ''}</b>${D.desc}` : `<b>？？？</b>まだ出会っていない`; l.appendChild(d); }
  } else {
    const m = G.meta;
    b.innerHTML = `<div class="stats"><div><b>${m.runs}</b><span>旅の回数</span></div><div><b>${m.wins}</b><span>帰還</span></div><div><b>${m.best.stage || 0}</b><span>最も遠い地</span></div><div><b>${m.best.time ? fmtTime(m.best.time) : '-'}</b><span>最速の帰還</span></div><div><b>${m.best.kills || 0}</b><span>最多撃破</span></div><div><b>${Object.keys(m.seen).length}/${Object.keys(ITEMS).length}</b><span>見つけた品目</span></div><div><b>${m.lunar || 0}</b><span>月貨</span></div></div>`;
  }
}
// ---- 隊員選択 ----
let selS = 'ranger', selD = 1;
export function buildSelect() {
  const L = $('survList'); L.innerHTML = '';
  for (const k of SURV_ORDER) {
    const S = SURV[k]; const locked = S.unlock && !G.meta.unlocked[k];
    const d = document.createElement('div'); d.className = 'sv' + (k === selS ? ' on' : '') + (locked ? ' lock' : '');
    d.innerHTML = `<div class="ic" style="background:${['#5a6a48', '#d8742c', '#8a8670', '#b02030', '#f0c030'][SURV_ORDER.indexOf(k)]}">${S.skills[0].g}</div><div><b>${locked ? '？？？' : S.name}</b><span>${locked ? '解放: ' + UNLOCK_TEXT[S.unlock] : S.en}</span></div>`;
    d.onclick = () => { if (locked) { sfx('deny'); return; } selS = k; sfx('ui'); buildSelect(); };
    L.appendChild(d);
  }
  const S = SURV[selS];
  $('survInfo').innerHTML = `<h2>${S.name} <small style="font:700 14px var(--num);color:var(--dim);letter-spacing:.2em">${S.en}</small></h2><div class="small" style="margin:0">体力 ${S.hp} ・ 装甲 ${S.armor}</div><p style="margin:8px 0 0;color:#d8dce4">${S.blurb}</p><div class="skl">${S.skills.map((s, i) => `<div><i>${s.g}</i><span><b>${s.name}<em>${['左', '右', 'Shift', 'R'][i]}${s.cd ? ' ・ ' + s.cd + '秒' : ''}</em></b><small>${s.d}</small></span></div>`).join('')}</div>`;
  const D = $('diffs'); D.innerHTML = DIFFS.map((d, i) => `<button data-i="${i}" class="${i === selD ? 'on' : ''}" style="color:${d.col}"><b>${d.name}</b>${d.en}</button>`).join('');
  D.querySelectorAll('button').forEach(b => b.onclick = () => { selD = +b.dataset.i; sfx('ui'); buildSelect(); });
  $('diffDesc').textContent = DIFFS[selD].desc;
  G.showSurvivor(selS);
}
function show(id, on) { $(id).classList.toggle('on', on); }
function bindMenus() {
  const rec = G.meta;
  $('rec').textContent = rec.runs ? `旅 ${rec.runs}回 ・ 帰還 ${rec.wins}回 ・ 最も遠い地 ${rec.best.stage || 0}` : '';
  $('bStart').onclick = () => { initAudio(); sfx('ui'); show('sTitle', false); show('sSel', true); G.state = 'select'; buildSelect(); };
  $('bSelBack').onclick = () => { sfx('ui'); show('sSel', false); show('sTitle', true); G.state = 'title'; };
  $('bGo').onclick = () => { sfx('ui'); show('sSel', false); G.startRun(selS, selD); };
  $('bBook').onclick = () => { sfx('ui'); show('sTitle', false); show('sBook', true); buildBook('items'); };
  $('bBookBack').onclick = () => { sfx('ui'); show('sBook', false); show('sTitle', true); hideTip(); };
  document.querySelectorAll('#bookTabs button').forEach(b => b.onclick = () => buildBook(b.dataset.t));
  let optFrom = 'sTitle';
  const openOpt = (from) => { optFrom = from; show(from, false); show('sOpt', true); fillOpt(); };
  $('bOpt').onclick = () => openOpt('sTitle');
  $('bPOpt').onclick = () => openOpt('sPause');
  $('bOptBack').onclick = () => { show('sOpt', false); show(optFrom, true); G.saveMeta(); };
  $('bResume').onclick = () => G.resume();
  $('bQuit').onclick = () => G.quitRun();
  $('bAgain').onclick = () => { show('sEnd', false); G.state = 'select'; G.toTitle(); G.state = 'select'; show('sSel', true); buildSelect(); };
  $('bToTitle').onclick = () => { show('sEnd', false); G.toTitle(); show('sTitle', true); $('rec').textContent = `旅 ${G.meta.runs}回 ・ 帰還 ${G.meta.wins}回 ・ 最も遠い地 ${G.meta.best.stage || 0}`; };
  G.renderPause = () => { const P = G.P; $('pauseInfo').innerHTML = `<div class="small">${P.S.name} ・ ${DIFFS[G.diff].name} ・ ${fmtTime(G.runT)} ・ ${G.W.T.name}</div><div class="ilist" id="pItems"></div>`; for (const k of P.itemOrder) if (P.items[k] > 0 && ITEMS[k]) addIcon($('pItems'), k, P.items[k]); };
  addEventListener('keydown', e => { if (e.code === 'Escape' && G.state === 'pause' && !$('sOpt').classList.contains('on')) G.resume(); });
}
function fillOpt() {
  const o = G.meta.opt;
  const bind = (id, key, fmt) => { const el = $(id); const v = $('v' + id.slice(1)); if (el.type === 'checkbox') { el.checked = o[key]; el.onchange = () => { o[key] = el.checked; G.applyOpt(); }; } else { el.value = o[key]; if (v) v.textContent = fmt(o[key]); el.oninput = () => { o[key] = +el.value; if (v) v.textContent = fmt(o[key]); G.applyOpt(); }; } };
  bind('oSens', 'sens', v => (+v).toFixed(2)); bind('oFov', 'fov', v => v + '°'); bind('oVol', 'vol', v => Math.round(v * 100)); bind('oMus', 'mus', v => Math.round(v * 100)); bind('oQ', 'q', v => ['低', '中', '高'][v]);
  bind('oAuto', 'auto'); bind('oInv', 'inv');
}
