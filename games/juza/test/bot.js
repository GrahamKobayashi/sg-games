// 自動プレイ: 合体・給弾・建設・強化・熱狂・支援
window.__bot = function (skill = 1) {
  const J = __jz, G = J.G;
  const react = skill >= 1 ? .35 : .8;
  let t = 0;
  const step = () => {
    if (G.state !== 'play') return;
    const C = G.crates;
    // 合体: 同じ口径の組
    let did = false;
    for (let rep = 0; rep < (skill >= 2 ? 3 : 1); rep++) { did = false;
    for (let lv = 1; lv < 12 && !did; lv++) {
      const idx = []; for (let i = 0; i < C.length; i++) if (C[i] && C[i].lv === lv) idx.push(i);
      for (let a = 0; a < idx.length && !did; a++) for (let b = a + 1; b < idx.length && !did; b++) {
        const x = C[idx[a]], y = C[idx[b]];
        if (!x.spec || !y.spec || x.spec === y.spec) { J.merge(idx[a], idx[b]); did = true; }
      }
    }}
    // 給弾: 弾切れか、弾薬庫が埋まってきたら一番大きい箱を
    const full = C.filter(Boolean).length;
    const need = G.weps.filter(w => w.type && !w.queue.length && (!w.ammo || (skill >= 2 && w.ammo.n < w.ammo.max * .35)));
    if (need.length || full >= C.length - (skill >= 2 ? 2 : 1)) {
      let bi = -1; for (let i = 0; i < C.length; i++) if (C[i] && (bi < 0 || C[i].lv > C[bi].lv)) bi = i;
      if (bi >= 0) { if (need.length) J.feedTo(bi, need[0]); else J.autoFeed(bi); }
      if (skill >= 2) for (const w of need.slice(1)) { let bj = -1; for (let i = 0; i < C.length; i++) if (C[i] && (bj < 0 || C[i].lv > C[bj].lv)) bj = i; if (bj >= 0) J.feedTo(bj, w); }
    }
    const heavy = G.enemies.some(e => e.alive && (e.d.boss || e.type === 'tank'));
    if (skill >= 2 && heavy) { const at = G.weps.find(w => w.type === 'at' && w.queue.length < 1); let bi = -1; for (let i = 0; i < C.length; i++) if (C[i] && (bi < 0 || C[i].lv > C[bi].lv)) bi = i; if (at && bi >= 0 && C[bi].lv >= G.baseLv + 2) J.feedTo(bi, at); }
    // 建設と強化
    const order = ['cannon', 'at', 'mortar', 'aa', 'rocket', 'flame'];
    for (const w of G.weps) {
      if (!w.type) { for (const id of order) { if (J.wepUnlocked(id) && G.cash >= J.WEP[id].cost + 40) { G.cash -= J.WEP[id].cost; J.build(w, id); J.refreshCards(); break; } } }
    }
    if (G.weps.every(w => w.type)) { let best = null; for (const w of G.weps) if (w.lv < 10 && (!best || J.upgradeCost(w) < J.upgradeCost(best))) best = w; if (best && G.cash >= J.upgradeCost(best) + 30) { G.cash -= J.upgradeCost(best); best.lv++; } }
    // 補給を買う
    if (skill >= 1 && G.cash > 400 && C.filter(Boolean).length < C.length - 3) J.buyCrate();
    // 熱狂・支援
    if (G.fever >= 100 && (G.boss || G.enemies.filter(e => e.alive).length > 12)) G.startFever();
    if (G.supCd.s_repair === 0 && J.rl('s_repair') && G.wall < G.wallMax * .7) G.useSupport('s_repair');
    if (G.supCd.s_drop === 0 && J.rl('s_drop')) G.useSupport('s_drop');
  };
  clearInterval(window.__botI); window.__botI = setInterval(step, react * 1000 / (G.speedX || 1));
};
