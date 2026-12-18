// 画面: 題字・作戦地図・研究・結果・一時停止・遊び方・設定
import { G, SV, save, rl, resCost, starsOf, unlocked, totalStars, NTH } from './state.js';
import { THEATERS, MISSIONS_PER, missionInfo, RES, RES_BR, EN, CAL, WEP, LVCOL } from './defs.js';
import { initAudio, sfx, setVol, AU } from './audio.js';
import { fmtTime } from './util.js';

const $ = (s) => document.querySelector(s);
const menu = $('#menu'), body = $('#mbody');
function show(html) { body.innerHTML = html; menu.classList.remove('hide'); menu.scrollTop = 0; }
export function hideMenu() { menu.classList.add('hide'); }
let selT = 0, selM = 0, resBr = 0;
export function initUI() {
  menu.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
    initAudio(); sfx('ui');
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'title') showTitle();
    else if (a === 'map') showMap();
    else if (a === 'theater') { selT = +v; selM = firstOpen(selT); showMap(); }
    else if (a === 'mis') { selM = +v; showMap(); }
    else if (a === 'go') G.startMission(selT, selM);
    else if (a === 'endless') G.startMission(selT, 0, 'endless');
    else if (a === 'daily') G.startMission(0, 0, 'daily');
    else if (a === 'res') { showRes(); }
    else if (a === 'rbr') { resBr = +v; showRes(); }
    else if (a === 'buy') { const r = RES.find(x => x.id === v), c = resCost(r); if (c && SV.medals >= c) { SV.medals -= c; SV.spent += c; SV.res[v] = rl(v) + 1; save(); sfx('up'); } else sfx('deny'); showRes(); }
    else if (a === 'help') showHelp();
    else if (a === 'opt') showOpt(v);
    else if (a === 'resume') G.resume();
    else if (a === 'retry') { const m = G.mission; G.startMission(m.ti, m.mi, G.mode); }
    else if (a === 'quit') G.quit();
    else if (a === 'next') { const m = G.mission; let t = m.ti, i = m.mi + 1; if (i >= MISSIONS_PER) { t++; i = 0; } if (t < NTH) { selT = t; selM = i; } showMap(); }
    else if (a === 'q') { G.setQuality(+v); showOpt(G.state === 'pause' ? 'pause' : 'title'); }
    else if (a === 'reset') { if (b.dataset.sure) { localStorage.removeItem('juza_v1'); location.reload(); } else { b.dataset.sure = 1; b.textContent = 'もう一度押すと消える'; } }
  });
  menu.addEventListener('input', (ev) => {
    if (ev.target.id === 'vV') { SV.opt.vol = +ev.target.value; setVol(SV.opt.vol, SV.opt.mus); save(); }
    if (ev.target.id === 'vM') { SV.opt.mus = +ev.target.value; setVol(SV.opt.vol, SV.opt.mus); save(); }
  });
}
function firstOpen(t) { let m = 0; for (let i = 0; i < MISSIONS_PER; i++) if (unlocked(t, i)) m = i; for (let i = 0; i < MISSIONS_PER; i++) if (unlocked(t, i) && !starsOf(t, i)) return i; return m; }
const stars = (n) => '★'.repeat(n) + `<i>${'★'.repeat(3 - n)}</i>`;
export function showTitle() {
  G.state = 'title';
  const endOk = starsOf(0, MISSIONS_PER - 1) > 0, day = G.dayNo(), dd = SV.daily[day];
  // 最初に開く戦域
  for (let t = NTH - 1; t >= 0; t--) if (unlocked(t, 0)) { selT = t; break; }
  selM = firstOpen(selT);
  show(`<div class="ttl"><h1>銃座</h1><div class="en">JUZA</div><p>弾を重ね、口径を上げ、線を守れ。</p></div>
  <div class="btns">
    <button class="btn pri" data-a="map">出撃 <small>${totalStars()} / ${NTH * MISSIONS_PER * 3} ★</small></button>
    <button class="btn" data-a="res">研究 <small>勲章 ${SV.medals}</small></button>
    <button class="btn" data-a="daily">今日の作戦 <small>${dd ? '突破済み' : '勲章4'}</small></button>
    <button class="btn" data-a="endless" ${endOk ? '' : 'disabled'}>無限防衛 <small>${endOk ? '最高 ' + (SV.endless || 0) + '波' : '第一戦域の大物を倒すと'}</small></button>
    <div class="row"><button class="btn" style="flex:1" data-a="help">遊び方</button><button class="btn" style="flex:1" data-a="opt" data-v="title">設定</button></div>
  </div>
  <div class="tip">撃破 ${SV.stats.kills.toLocaleString()}・合体 ${SV.stats.merges.toLocaleString()}・最大口径 ${CAL[SV.stats.bestLv - 1]}mm</div>`);
}
function enemyChips(M) {
  const lvl = M.mi * 1.7 + M.waves * .75 + M.ti * 3.5;
  const TIER = { rifle: 0, sprint: 0, shield: 1.5, rpg: 2, bike: 3, jeep: 3.5, apc: 6, tank: 8, heli: 4, drone: 3.5, spg: 9 };
  const list = M.th.types.filter(t => TIER[t] <= lvl).map(t => `<span class="chip">${EN[t].n}</span>`).join('');
  return list + (M.boss ? `<span class="chip r">${EN[M.th.boss].n}</span>` : '');
}
function showMap() {
  let tabs = '<div class="tabs">';
  for (let t = 0; t < NTH; t++) tabs += `<button data-a="theater" data-v="${t}" class="${t === selT ? 'on' : ''}" ${unlocked(t, 0) ? '' : 'disabled'}>${THEATERS[t].sub}・${THEATERS[t].n}</button>`;
  tabs += '</div>';
  let ms = '<div class="ms">';
  for (let i = 0; i < MISSIONS_PER; i++) {
    const M = missionInfo(selT, i), ok = unlocked(selT, i), s = starsOf(selT, i);
    ms += `<button class="mi ${M.boss ? 'boss' : ''} ${ok ? '' : 'lock'} ${i === selM ? 'sel' : ''}" data-a="mis" data-v="${i}" ${ok ? '' : 'disabled'}><div class="no">作戦 ${selT + 1}-${i + 1}${M.boss ? '・大物' : ''}</div><div class="nm">${M.name}</div><div class="st">${stars(s)}</div></button>`;
  }
  ms += '</div>';
  const M = missionInfo(selT, selM);
  const brief = `<div class="brief"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2>「${M.name}」</h2><span class="med">${M.waves}波</span></div>
    <div class="sub" style="margin:0">${M.th.n}。敵の硬さ ×${M.hpMul.toFixed(1)}　開始資金 ${M.cash + 80 * rl('cash')}</div>
    <div class="chips">${enemyChips(M)}</div>
    <div class="sub" style="margin:4px 0 10px">★1 突破　★2 防壁50%以上　★3 防壁85%以上。新しい★ひとつにつき勲章 ${1 + selT}。</div>
    <button class="btn pri" style="width:100%" data-a="go">出撃</button></div>`;
  show(`<h2>作戦地図</h2><div class="sub">勲章 ${SV.medals}　・　研究で銃座や補給を強くできる</div>${tabs}${ms}${brief}
  <div class="row" style="margin-top:12px"><button class="btn" data-a="title">戻る</button><button class="btn" data-a="res">研究 <small>&nbsp;勲章 ${SV.medals}</small></button></div>`);
}
function showRes() {
  let tabs = '<div class="tabs">'; RES_BR.forEach((n, i) => tabs += `<button data-a="rbr" data-v="${i}" class="${i === resBr ? 'on' : ''}">${n}</button>`); tabs += '</div>';
  let h = '<div class="res">';
  for (const r of RES.filter(r => r.br === resBr)) {
    const lv = rl(r.id), c = resCost(r), mx = lv >= r.max;
    let pip = ''; for (let k = 0; k < r.max; k++) pip += `<i class="${k < lv ? 'on' : ''}"></i>`;
    h += `<button class="rs ${mx ? 'max' : ''}" data-a="buy" data-v="${r.id}" ${mx || SV.medals < c ? 'disabled' : ''}><div class="h"><span>${r.n}</span><b>${mx ? '完了' : '勲章 ' + c}</b></div><div class="d">${r.d}</div><div class="pip">${pip}</div></button>`;
  }
  h += '</div>';
  show(`<h2>研究</h2><div class="sub">勲章 <span class="med">${SV.medals}</span>　作戦で新しい★を取ると増える。無限防衛は5波ごと、今日の作戦は突破で4つ。</div>${tabs}${h}
  <div class="row" style="margin-top:12px"><button class="btn" data-a="title">戻る</button><button class="btn pri" data-a="map">作戦地図へ</button></div>`);
}
export function showResult(r) {
  const M = r.M;
  let head = r.win ? (M.endless ? '' : '作戦成功') : '陣地陥落';
  if (M.endless) head = `第${r.wave}波で陥落`;
  const st = !M.endless && !M.daily ? `<div class="big3">${stars(r.stars)}</div>` : '';
  const nextOk = r.win && !M.endless && !M.daily;
  show(`<div style="text-align:center"><div class="sub" style="margin:0">${M.th.n}　${M.endless || M.daily ? M.name : '作戦「' + M.name + '」'}</div><h2 style="font-size:34px">${head}</h2>${st}
  ${r.medals ? `<div class="med" style="margin:6px 0">勲章 +${r.medals}</div>` : ''}${r.newBest ? '<div class="med">最高記録</div>' : ''}</div>
  <div class="stats"><span>到達した波 <b>${r.wave}${M.endless ? '' : ' / ' + M.waves}</b></span><span>防壁 <b>${Math.round(r.frac * 100)}%</b></span>
  <span>撃破 <b>${r.kills}</b></span><span>与えた傷 <b>${Math.round(r.dmg).toLocaleString()}</b></span>
  <span>合体 <b>${r.merges}</b></span><span>最大口径 <b>${CAL[r.bestLv - 1]}mm</b></span><span>時間 <b>${fmtTime(r.time)}</b></span><span>勲章 <b>${SV.medals}</b></span></div>
  ${!r.win && !M.endless ? `<div class="tip" style="margin-bottom:10px">${hint(r)}</div>` : ''}
  <div class="btns">${nextOk ? '<button class="btn pri" data-a="next">次の作戦へ</button>' : ''}<button class="btn ${nextOk ? '' : 'pri'}" data-a="retry">もう一度</button><button class="btn" data-a="res">研究 <small>勲章 ${SV.medals}</small></button><button class="btn" data-a="map">作戦地図</button></div>`);
}
function hint(r) {
  const tips = ['同じ口径の箱を重ねると威力2倍。戦車には細い弾が効かない', '銃座カードを押すと強化できる。資金は使い切ろう', '空き座に銃座を建てると火力が一気に増える', '弾切れの銃座は赤く点滅する。タップで自動給弾', '研究の「基準口径」は流れてくる箱そのものを強くする', '熱狂射撃は弾を減らさない。大物が来たら使おう'];
  return 'ヒント: ' + tips[(r.wave + r.kills) % tips.length];
}
export function showPause() {
  show(`<div class="ttl"><h2 style="font-size:32px">一時停止</h2></div><div class="btns"><button class="btn pri" data-a="resume">再開</button><button class="btn" data-a="retry">やり直す</button><button class="btn" data-a="help">遊び方</button><button class="btn" data-a="opt" data-v="pause">設定</button><button class="btn" data-a="quit">撤退して題字へ</button></div>`);
}
function showHelp() {
  const back = G.state === 'pause' ? 'resume' : 'title';
  show(`<h2>遊び方</h2><div id="help">
  <p><b>補給帯</b>から弾薬箱が流れてきて<b>弾薬庫</b>に並ぶ。</p>
  <p><b>同じ口径の箱を重ねる</b>と合体して口径が1段上がり、1発の威力が<b>2倍</b>になる。7.62mm から 120mm まで12段。</p>
  <p>箱を<b>銃座カードへ運ぶ</b>と給弾。<b>箱をタップ</b>すると、いちばん弾に困っている銃座へ自動で運ぶ。</p>
  <p>敵の<b>装甲</b>は1発の威力から引かれる。細い弾は戦車に「弾かれる」。大きな口径を戦車に当てよう。</p>
  <p>撃破で<b>資金</b>。空いた銃座カードで<b>建設</b>、建てた銃座カードで<b>強化</b>。<b>補給</b>ボタンで箱を買える。</p>
  <p>撃破と合体で<b>熱狂</b>が溜まる。満タンで<b>熱狂射撃</b>（弾を減らさず連射1.5倍）。</p>
  <p>視界を<b>押さえている間</b>は、主銃座がその場所を撃つ（手動照準）。</p>
  <p>作戦の★で<b>勲章</b>。研究で補給・火器・防御・支援を強くする。</p>
  <p style="color:var(--dim)">キー: Space 熱狂射撃 / B 補給 / F 速度 / N 次の波 / Esc 一時停止</p></div>
  <div class="btns"><button class="btn pri" data-a="${back}">${back === 'resume' ? '戻る' : '題字へ'}</button></div>`);
}
function showOpt(from) {
  const q = SV.opt.q;
  show(`<h2>設定</h2>
  <p>効果音 <input id="vV" type="range" min="0" max="1" step=".05" value="${SV.opt.vol}"></p>
  <p>音楽 <input id="vM" type="range" min="0" max="1" step=".05" value="${SV.opt.mus}"></p>
  <p>画質</p><div class="tabs">${[['自動', -1], ['軽い', 0], ['標準', 1], ['高い', 2]].map(([n, v]) => `<button data-a="q" data-v="${v}" class="${q === v ? 'on' : ''}">${n}</button>`).join('')}</div>
  <div class="btns" style="margin-top:14px"><button class="btn pri" data-a="${from === 'pause' ? 'resume' : 'title'}">戻る</button><button class="btn" data-a="reset">記録を消す</button></div>`);
}
