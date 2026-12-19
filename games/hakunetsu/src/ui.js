// メニュー: 題字・拠点(作戦/施設/機体と武器/設定)・作戦説明・結果・一時停止
import { G, SV, save, facLv, cleared, missionOpen, regionOpen, wepAvail, totalStars, resetSave } from './state.js';
import { REGIONS, MT_N, FAC, FAC_ORDER, facCost, facReq, AIR, WEP, WEP_ORDER, WEP_UNLOCK, wepUpCost, ZT, SUP, BD, BD_ORDER, BG } from './defs.js';
import { PP } from './thermal.js';
import { sfx, initAudio, setVol } from './audio.js';
import { fmtTime } from './util.js';
const $ = (s) => document.querySelector(s);
let API = null, tab = 'ops';
const SCR = ['#title', '#base', '#brief', '#result', '#pause', '#help'];
export function hideAll() { for (const s of SCR) $(s).classList.add('hide'); }
function only(s) { hideAll(); $(s).classList.remove('hide'); }
export function toast(t, ms = 2600) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), ms); }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function initUI(api) {
  API = api;
  $('#tStart').addEventListener('click', () => { initAudio(); sfx('ui'); showBase(); });
  $('#tHelp').addEventListener('click', () => { sfx('ui'); showHelp(); });
  $('#bBack').addEventListener('click', () => { sfx('ui'); showTitle(); });
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; sfx('click'); renderBase(); }));
}
export function showTitle() { G.state = 'title'; only('#title'); $('#pad').classList.add('hide'); if (G.M?.mode !== 'attract') API.attract(); }
export function showBase() { G.state = 'base'; only('#base'); $('#pad').classList.add('hide'); if (G.M?.mode !== 'attract') API.attract(); renderBase(); }
function stars(n, max = 3) { let s = ''; for (let i = 0; i < max; i++) s += i < n ? '★' : '<span class="off">★</span>'; return s; }
function renderBase() {
  $('#rSup').textContent = SV.sup; $('#rSurv').textContent = SV.surv; $('#rStar').textContent = totalStars();
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  const p = $('#pane');
  if (tab === 'ops') {
    let h = '';
    REGIONS.forEach((reg, r) => {
      h += `<div class="region"><h3>${reg.sub}<b>${reg.n}</b></h3><div class="ms">`;
      reg.ms.forEach((m, i) => {
        const open = missionOpen(r, i), st = SV.prog[r][i] || 0;
        h += `<button class="mc ${m.type === 'boss' ? 'boss' : ''}" data-r="${r}" data-m="${i}" ${open ? '' : 'disabled'}><span class="k">${String(i + 1).padStart(2, '0')} ・ ${MT_N[m.type]}</span><span class="n">${esc(m.n)}</span><span class="st">${open ? stars(st) : '未開放'}</span></button>`;
      });
      h += `</div></div>`;
    });
    const today = SV.daily.day === G.dayNo() ? SV.daily.best : 0;
    h += `<div class="region"><h3>特別<b>終わらない夜</b></h3><div class="ms">
      <button class="mc" data-x="daily"><span class="k">DAILY ・ 日替わり</span><span class="n">今日の作戦</span><span class="st">${stars(today)}</span></button>
      ${[0, 1, 2].map(r => `<button class="mc" data-x="endless" data-r="${r}" ${regionOpen(r) && cleared(r, 2) ? '' : 'disabled'}><span class="k">ENDLESS ・ ${REGIONS[r].n}</span><span class="n">自由作戦</span><span class="st">${regionOpen(r) && cleared(r, 2) ? '最長 ' + fmtTime(SV.best.endless || 0) : '地域の作戦3で開放'}</span></button>`).join('')}
    </div></div>`;
    p.innerHTML = h;
    p.querySelectorAll('.mc').forEach(b => b.addEventListener('click', () => { sfx('ui'); const x = b.dataset.x; if (x === 'daily') brief(0, 0, 'daily'); else if (x === 'endless') brief(+b.dataset.r, 0, 'endless'); else brief(+b.dataset.r, +b.dataset.m, 'campaign'); }));
  } else if (tab === 'fac') {
    let h = `<p style="color:var(--dim);margin:0 0 12px">施設は物資で建て増しする。大きくするほど、多くの生存者が要る。生存者は救出作戦と主の撃破で増える。</p><div class="grid2">`;
    for (const k of FAC_ORDER) {
      const f = FAC[k], lv = facLv(k), max = lv >= f.max, cost = facCost(lv), req = facReq(lv);
      const ok = !max && SV.sup >= cost && SV.surv >= req;
      h += `<div class="card"><h4>${f.n}<small>Lv${lv}</small></h4><div class="pips">${Array.from({ length: f.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div><div class="d">いま: ${esc(f.d(lv))}${max ? '' : `<br>次: ${esc(f.d(lv + 1))}`}</div>
        <div class="b"><span class="num" style="font-size:12px;color:var(--dim)">${max ? '最大' : `物資 ${cost} ・ 生存者 ${req}人`}</span><button class="btn ${ok ? 'amb' : ''}" data-f="${k}" ${ok ? '' : 'disabled'} style="min-height:38px;padding:6px 14px">${max ? '完成' : '拡張'}</button></div></div>`;
    }
    p.innerHTML = h + '</div>';
    p.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.f, lv = facLv(k); SV.sup -= facCost(lv); SV.fac[k] = lv + 1; save(); sfx('win'); toast(`${FAC[k].n} を Lv${lv + 1} に`); renderBase(); }));
  } else if (tab === 'def') {
    renderDef(p);
  } else if (tab === 'air') {
    const cur = AIR.find(a => a.id === SV.cur) || AIR[0];
    const load = (SV.load[cur.id] = (SV.load[cur.id] || ['g25', 'c40']).filter(id => SV.wl[id]).slice(0, cur.slots));
    let h = `<div class="region"><h3>機体</h3><div class="grid2">`;
    for (const a of AIR) {
      const own = SV.air[a.id], reqOk = !a.req || (cleared(a.req.r, 5) && facLv('hangar') >= a.req.hangar);
      h += `<div class="card" style="${SV.cur === a.id ? 'border-color:var(--amb)' : ''}"><h4>${a.n}<small>枠${a.slots}</small></h4><div class="d">${esc(a.desc)}<br><span class="num" style="font-size:12px">高度 ${Math.round(a.alt * 3.28)}FT ・ 旋回半径 ${a.radius}M ・ 倍率 ${a.zoom.length}段</span></div>
        <div class="b">${own ? (SV.cur === a.id ? '<span class="tag on">搭乗中</span>' : `<button class="btn" data-sel="${a.id}" style="min-height:38px;padding:6px 14px">乗り換え</button>`) : `<span class="num" style="font-size:12px;color:var(--dim)">${reqOk ? `物資 ${a.cost}` : `${REGIONS[a.req.r].n}を突破・整備場Lv${a.req.hangar}`}</span><button class="btn ${reqOk && SV.sup >= a.cost ? 'amb' : ''}" data-buy="${a.id}" ${reqOk && SV.sup >= a.cost ? '' : 'disabled'} style="min-height:38px;padding:6px 14px">購入</button>`}</div></div>`;
    }
    h += `</div></div><div class="region"><h3>武装（${esc(cur.n)}）</h3><div class="slots">`;
    for (let i = 0; i < cur.slots; i++) h += `<div class="slot ${load[i] ? 'f' : ''}">${i + 1}: ${load[i] ? esc(WEP[load[i]].n) : '空き'}</div>`;
    h += `</div><div class="grid2">`;
    const cap = Math.min(5, 1 + facLv('hangar'));
    for (const id of WEP_ORDER) {
      const w = WEP[id], lv = SV.wl[id] || 0, av = wepAvail(id), u = WEP_UNLOCK[id];
      const on = load.includes(id);
      let act = '';
      if (!lv) { act = av ? `<span class="num" style="font-size:12px;color:var(--dim)">物資 ${u.cost}</span><button class="btn ${SV.sup >= u.cost ? 'amb' : ''}" data-wbuy="${id}" ${SV.sup >= u.cost ? '' : 'disabled'} style="min-height:38px;padding:6px 14px">入手</button>` : `<span class="num" style="font-size:12px;color:var(--dim)">${REGIONS[u.r].n} 作戦${u.m + 1}で開放</span>`; }
      else {
        const c = wepUpCost(lv), can = lv < cap && SV.sup >= c;
        act = `<button class="btn ${on ? 'amb' : ''}" data-eq="${id}" style="min-height:38px;padding:6px 12px">${on ? '外す' : '積む'}</button><button class="btn" data-up="${id}" ${can ? '' : 'disabled'} style="min-height:38px;padding:6px 12px">${lv >= 5 ? '最大' : lv >= cap ? `整備場Lv${lv}が要る` : `改良 ${c}`}</button>`;
      }
      h += `<div class="card" style="${lv ? '' : 'opacity:.75'}"><h4>${esc(w.n)}<small>${lv ? 'Lv' + lv : '未入手'}</small></h4>${lv ? `<div class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</div>` : ''}<div class="d">${esc(w.desc)}<br><span class="num" style="font-size:12px">威力 ${w.dmg} ・ 爆風 ${w.r}M ・ 貫通 ${w.ap}${w.mag ? ` ・ 弾倉 ${w.mag}` : ''}</span></div><div class="b">${act}</div></div>`;
    }
    p.innerHTML = h + '</div></div>';
    p.querySelectorAll('[data-sel]').forEach(b => b.addEventListener('click', () => { SV.cur = b.dataset.sel; save(); sfx('ui'); renderBase(); }));
    p.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => { const a = AIR.find(x => x.id === b.dataset.buy); SV.sup -= a.cost; SV.air[a.id] = 1; SV.cur = a.id; SV.load[a.id] = [...(SV.load[cur.id] || [])].slice(0, a.slots); save(); sfx('win'); toast(`${a.n} を手に入れた`); renderBase(); }));
    p.querySelectorAll('[data-wbuy]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.wbuy; SV.sup -= WEP_UNLOCK[id].cost; SV.wl[id] = 1; if (load.length < cur.slots) load.push(id); save(); sfx('win'); toast(`${WEP[id].n} を入手`); renderBase(); }));
    p.querySelectorAll('[data-up]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.up; SV.sup -= wepUpCost(SV.wl[id]); SV.wl[id]++; save(); sfx('win'); renderBase(); }));
    p.querySelectorAll('[data-eq]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.eq; const i = load.indexOf(id); if (i >= 0) { if (load.length > 1) load.splice(i, 1); else toast('一つは積んでおく'); } else { if (load.length >= cur.slots) load.pop(); load.push(id); } SV.load[cur.id] = load; save(); sfx('click'); renderBase(); }));
  } else if (tab === 'opt') {
    p.innerHTML = optionsHtml() + `<div class="card" style="margin-top:16px"><h4>記録</h4><div class="kv"><span>撃破した屍</span><span>${SV.stats.kills}</span><span>出撃</span><span>${SV.stats.missions}</span><span>誤射</span><span>${SV.stats.ff}</span><span>自由作戦の最長</span><span>${fmtTime(SV.best.endless || 0)}</span></div><div class="b"><span></span><button class="btn" id="oReset" style="min-height:36px;padding:4px 12px">記録を消す</button></div></div>`;
    bindOptions(p);
    $('#oReset').addEventListener('click', () => { if ($('#oReset').dataset.sure) resetSave(); else { $('#oReset').dataset.sure = 1; $('#oReset').textContent = 'もう一度押すと消える'; } });
  }
}
function optionsHtml() {
  const o = SV.opt;
  return `<div class="card"><div class="opt"><span>映像</span><div class="seg" data-o="pal">${['白熱', '黒熱', '鉄虹'].map((n, i) => `<button data-v="${i}" class="${PP.pal === i ? 'on' : ''}">${n}</button>`).join('')}</div></div>
  <div class="opt"><span>細部強調(屍の輪郭)</span><div class="seg" data-o="dde">${['切', '入'].map((n, i) => `<button data-v="${i}" class="${(o.dde || 0) === i ? 'on' : ''}">${n}</button>`).join('')}</div></div>
  <div class="opt"><span>画質</span><div class="seg" data-o="q">${['軽い', '標準', '高い'].map((n, i) => `<button data-v="${i}" class="${G.quality() === i ? 'on' : ''}">${n}</button>`).join('')}</div></div>
  <div class="opt"><span>センサー感度</span><input type="range" min="0.3" max="2.5" step="0.05" value="${o.sens || 1}" data-r="sens"></div>
  <div class="opt"><span>音量</span><input type="range" min="0" max="1" step="0.05" value="${o.vol ?? .8}" data-r="vol"></div>
  <div class="opt"><span>上下反転</span><div class="seg" data-o="inv">${['通常', '反転'].map((n, i) => `<button data-v="${i}" class="${(o.inv || 0) === i ? 'on' : ''}">${n}</button>`).join('')}</div></div></div>`;
}
function bindOptions(root) {
  root.querySelectorAll('.seg').forEach(s => s.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const k = s.dataset.o, v = +b.dataset.v; sfx('click');
    if (k === 'pal') { PP.pal = v; SV.opt.pal = v; } if (k === 'q') { SV.opt.q = v; G.setQuality(v); } if (k === 'inv') SV.opt.inv = v; if (k === 'dde') { SV.opt.dde = v; PP.dde = v; }
    save(); s.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  })));
  root.querySelectorAll('input[type=range]').forEach(r => r.addEventListener('input', () => { const v = +r.value; SV.opt[r.dataset.r] = v; if (r.dataset.r === 'vol') setVol(v); save(); }));
}
let tool = 'wall';
function occ() {
  const g = Array.from({ length: BG * BG }, () => null);
  for (let y = 5; y <= 7; y++) for (let x = 5; x <= 7; x++) g[y * BG + x] = { t: 'hq' };
  for (const it of SV.lay) { const sz = it.t === 'fac' ? 2 : 1; for (let y = it.y; y < it.y + sz; y++) for (let x = it.x; x < it.x + sz; x++) if (x < BG && y < BG) g[y * BG + x] = it; }
  return g;
}
function renderDef(p) {
  const g = occ(), cnt = (t) => SV.lay.filter(i => i.t === t).length;
  const facs = FAC_ORDER.filter(k => (SV.fac[k] || 0) > 0);
  let h = `<div class="bwrap"><div><div class="bgrid" id="bgrid">`;
  for (let i = 0; i < BG * BG; i++) {
    const it = g[i];
    const cls = it ? (it.t === 'fac' ? 'fac' : it.t) : '';
    const ch = !it ? '' : it.t === 'hq' ? '司' : it.t === 'fac' ? FAC[it.k].n[0] : BD[it.t].s;
    h += `<button data-i="${i}" class="${cls}" aria-label="${i % BG},${Math.floor(i / BG)}">${ch}</button>`;
  }
  h += `</div><div class="tools">`;
  for (const t of BD_ORDER) { const b = BD[t], mx = b.max(SV.fac); h += `<button data-tool="${t}" class="${tool === t ? 'on' : ''}" ${mx ? '' : 'disabled'}>${b.n} ${cnt(t)}/${mx} ・ ${b.cost}</button>`; }
  for (const k of facs) { const placed = SV.lay.some(i => i.t === 'fac' && i.k === k); h += `<button data-tool="fac:${k}" class="${tool === 'fac:' + k ? 'on' : ''}">${FAC[k].n}${placed ? '(移動)' : '(未配置)'}</button>`; }
  h += `<button data-tool="del" class="${tool === 'del' ? 'on' : ''}">撤去</button></div></div>`;
  const lv = SV.bd.lv || 1;
  h += `<div class="card"><h4>拠点防衛<small>Lv${lv}</small></h4><div class="d">ここが我々の拠点。中央の「司」が司令部で、壊されたら負け。格子に防壁・監視塔・機関銃座・地雷と施設を置いてから、群れの波を上空から凌ぐ。勝つたびに Lv が上がり、波が増え、大物も来る。<br><br>${BD_ORDER.map(t => `・${BD[t].n}: ${BD[t].d}`).join('<br>')}<br>・施設は壊されると報酬が減る。配置は戦いの後に元通り。</div>
    <div class="kv"><span>波の数</span><span>${Math.min(10, 5 + Math.floor((lv - 1) / 2))}</span><span>最高突破</span><span>Lv${SV.bd.best || 0}</span></div>
    <div class="b"><span class="num" style="font-size:12px;color:var(--dim)">物資 ${SV.sup}</span><button class="btn pri" id="bdGo">防衛戦へ</button></div></div></div>`;
  p.innerHTML = h;
  p.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => { tool = b.dataset.tool; sfx('click'); renderBase(); }));
  p.querySelectorAll('#bgrid button').forEach(b => b.addEventListener('click', () => placeAt(+b.dataset.i)));
  $('#bdGo').addEventListener('click', () => { sfx('ui'); brief(0, 0, 'basedef'); });
}
function placeAt(i) {
  const x = i % BG, y = Math.floor(i / BG), g = occ(), it = g[i];
  if (tool === 'del') { if (it && it.t !== 'hq') { SV.lay.splice(SV.lay.indexOf(it), 1); if (BD[it.t]) SV.sup += BD[it.t].cost; sfx('click'); save(); renderBase(); } return; }
  if (tool.startsWith('fac:')) {
    const k = tool.slice(4); if (x > BG - 2 || y > BG - 2) { toast('端には置けない'); return; }
    const old = SV.lay.find(j => j.t === 'fac' && j.k === k);
    for (let yy = y; yy < y + 2; yy++) for (let xx = x; xx < x + 2; xx++) { const o = g[yy * BG + xx]; if (o && o !== old) { toast('空いている2×2の場所に'); return; } }
    if (old) { old.x = x; old.y = y; } else SV.lay.push({ t: 'fac', k, x, y });
    sfx('click'); save(); renderBase(); return;
  }
  const b = BD[tool]; if (!b) return;
  if (it) { toast('そこは埋まっている'); return; }
  if (SV.lay.filter(j => j.t === tool).length >= b.max(SV.fac)) { toast(`${b.n}はこれ以上置けない`); return; }
  if (SV.sup < b.cost) { toast('物資が足りない'); return; }
  SV.sup -= b.cost; SV.lay.push({ t: tool, x, y }); sfx('click'); save(); renderBase();
}
const THREATS = { walk: '歩き屍', run: '走り屍', crawl: '這い屍', bloat: '膨れ', armor: '装甲屍', brute: '巨躯', scream: '叫び', mother: '母体' };
function brief(r, m, mode) {
  const M = API.missionDef(r, m, mode), D = M.def;
  const pool = Object.keys(D.pool || M.reg.pool);
  if (D.boss) pool.push('mother');
  if (mode === 'basedef') pool.push('armor', 'bloat', 'brute');
  const goal = { basedef: `${D.waves}つの波を凌ぎ、司令部を守る。`, escort: '地上班を回収地点まで連れていき、ヘリに乗せる。', rescue: '建物まで援護し、捜索の間入口を守り、民間人とヘリへ。', defend: D.dur > 1e8 ? '倒れるまで陣地を守る。' : `陣地を${D.dur}秒守る。`, nest: `巣を${D.nests}つ破壊する。`, convoy: `車列${D.trucks}台のうち半数以上を町の外へ。`, boss: `母体${D.bosses || 1}体を倒す。` }[D.type];
  $('#briefBox').innerHTML = `<div class="k">${mode === 'basedef' ? '我々の拠点' : mode === 'campaign' ? `${M.reg.sub} ${esc(M.reg.n)} ・ 作戦${m + 1}` : mode === 'daily' ? `今日の作戦 ・ ${esc(M.reg.n)}` : `自由作戦 ・ ${esc(M.reg.n)}`} ・ ${MT_N[D.type]}</div>
    <h2>${esc(D.n)}</h2><p>${esc(D.d)}</p>
    <div class="kv"><span>目的</span><span style="font-family:inherit;text-align:right">${goal}</span><span>★</span><span style="font-family:inherit;text-align:right">${mode === 'basedef' ? '成功 ・ 司令部が半分以上残る ・ 誤射なし' : '成功 ・ 誰も失わない ・ 誤射なし'}</span></div>
    <div class="k">確認された熱源</div><div class="threat">${pool.map(k => `<span class="tag">${THREATS[k]}</span>`).join('')}</div>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="bbBack">戻る</button><button class="btn pri" id="bbGo">出撃</button></div>`;
  only('#brief');
  $('#bbBack').addEventListener('click', () => { sfx('click'); showBase(); });
  $('#bbGo').addEventListener('click', () => { sfx('ui'); API.startMission(r, m, mode); });
  G.lastPick = { r, m, mode };
}
export function showResult(o) {
  const D = o.M.def;
  const nextOk = o.win && o.M.mode === 'campaign' && o.M.m < 5;
  const kt = Object.entries(o.killsT || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${THREATS[k] || k} ${v}`).join(' ・ ');
  $('#resBox').innerHTML = `<div class="k">${esc(D.n)} ・ ${MT_N[D.type]}</div><h2 style="color:${o.win ? '#fff' : 'var(--red)'}">${o.win ? '作戦成功' : '作戦失敗'}</h2>
    ${o.win ? `<div class="stars">${stars(o.stars)}</div>` : `<p>${esc(o.why || '')}</p>`}
    <div class="kv"><span>時間</span><span>${fmtTime(o.t)}</span><span>撃破</span><span>${o.kills}</span><span>${kt ? '内訳' : ''}</span><span style="font-family:inherit;font-size:12px;color:var(--dim)">${esc(kt)}</span><span>失った兵</span><span>${o.lost}</span>${o.civLost ? `<span>失った民間人</span><span>${o.civLost}</span>` : ''}<span>誤射</span><span>${o.ff}</span><span>物資</span><span style="color:var(--amb)">+${o.sup}</span><span>生存者</span><span style="color:var(--amb)">+${o.surv}</span></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="rBase">拠点へ</button><button class="btn" id="rRetry">もう一度</button>${nextOk ? '<button class="btn pri" id="rNext">次の作戦</button>' : ''}</div>`;
  only('#result');
  $('#rBase').addEventListener('click', () => { sfx('ui'); showBase(); });
  $('#rRetry').addEventListener('click', () => { sfx('ui'); API.startMission(o.M.r, Math.max(0, o.M.m), o.M.mode); });
  if (nextOk) $('#rNext').addEventListener('click', () => { sfx('ui'); brief(o.M.r, o.M.m + 1, 'campaign'); });
}
export function showPause() {
  $('#pauseBox').innerHTML = `<h2>一時停止</h2>${optionsHtml()}<div class="row" style="justify-content:flex-end"><button class="btn" id="pAbort">撤退する</button><button class="btn" id="pHelp">操作</button><button class="btn pri" id="pGo">続ける</button></div>`;
  only('#pause'); bindOptions($('#pauseBox'));
  $('#pGo').addEventListener('click', () => G.resume());
  $('#pHelp').addEventListener('click', () => showHelp(true));
  $('#pAbort').addEventListener('click', () => G.abort());
}
function showHelp(fromPause) {
  $('#helpBox').innerHTML = `<h2>操作と心得</h2>
  <div class="kv" style="grid-template-columns:auto 1fr"><span>PC</span><span style="font-family:inherit;text-align:left">画面をクリックで照準を握る。マウスでセンサーを動かす(WASDでも)。左クリックで射撃、右クリック・ホイール・Zで倍率。1〜4・Q/Eで武器、Rで装填。F 補給投下、G 空爆。C 地上班へ照準を戻す。Space 地上班の前進/停止。T 映像の切替。Esc 一時停止。</span>
  <span>スマホ</span><span style="font-family:inherit;text-align:left">画面を引きずってセンサーを動かす。右下の FIRE で射撃、ZOOM で倍率、右の四角で武器。左下の「班」で地上班へ照準を戻す。</span></div>
  <p>・点滅する白い光は味方の赤外線ストロボ。民間人は熱いが光らない。屍は少し冷たい灰色。</p>
  <p>・弾は着くまで時間がかかる。走る屍には少し先を撃つ。</p>
  <p>・照準の先がビルの屋上だと「MASKED」。機体が回り込むのを待つか、別の角度から。</p>
  <p>・爆風は味方にも当たる。円が赤い時は撃つな。30mm だけは味方の傍でも安全。</p>
  <p>・巨躯と装甲屍は細い弾を弾く。40mm 以上か 30mm の貫通弾で。</p>
  <div class="row" style="justify-content:flex-end"><button class="btn pri" id="hOk">わかった</button></div>`;
  only('#help');
  $('#hOk').addEventListener('click', () => { sfx('click'); if (fromPause) showPause(); else showTitle(); });
}
