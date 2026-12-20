// 自動プレイ: 地上班の近くの屍の塊を狙う。SKILL 0..2
window.__bot = function (skill) {
  const J = __hk, G = J.G, Z = J.Z, H = J.H;
  const react = [1.2, .7, .35][skill] ?? .7, slewSpd = [90, 160, 260][skill] ?? 160;
  let tgt = null, tT = 0, wantW = 0, maskT = 0, skipBoss = 0;
  G.bot = (dt) => {
    tT -= dt; skipBoss -= dt;
    if (tgt && tgt.ty === 7 && G.hit && G.hit.y > 2.5) { maskT += dt; if (maskT > 1.5) { skipBoss = 4; maskT = 0; tT = 0; } } else maskT = 0;
    const hs = H.filter(h => !h.dead && !h.hidden);
    const refs = hs.length ? hs : J.T.filter(t => !t.gone && t.hp > 0);
    if (tT <= 0) {
      tT = react;
      // 候補: 人間に近い屍ほど価値が高い。味方を巻き込まない所
      let best = null, bs = 0;
      for (let i = 0; i < Z.n; i++) {
        if (!Z.on[i]) continue;
        let md = 1e9; for (const h of refs) md = Math.min(md, Math.hypot(Z.x[i] - h.x, Z.z[i] - h.z));
        if (md > 70 && Z.ty[i] !== 7) continue;
        let near = 0; for (let j = 0; j < Z.n; j += 1) if (Z.on[j] && Math.abs(Z.x[j] - Z.x[i]) < 7 && Math.abs(Z.z[j] - Z.z[i]) < 7) near++;
        const ty = Z.ty[i];
        const big = ty >= 4; // armor brute scream mother
        const sc = Z.ty[i] === 7 && skipBoss <= 0 ? (md < 110 ? 99 : .45) : (near + (big ? 6 : 0)) / (8 + md);
        if (sc > bs) { bs = sc; best = { i, md, near, big, ty }; }
      }
      for (const n of J.NE) if (!n.dead) { const sc = .5; if (sc > bs) { bs = sc; best = { nest: n, md: 99, near: 5, big: true }; } }
      tgt = best;
      if (tgt) {
        // 武器選び: 距離が近いと小さい弾、群れには大きい弾
        const ids = G.weps.map(w => w.id), has = (id) => ids.indexOf(id);
        let pickId = 'g25';
        if (tgt.nest || tgt.ty === 7) pickId = has('msl') >= 0 && J.G.weps[has('msl')].ammo ? 'msl' : has('h105') >= 0 ? 'h105' : 'c40';
        else if (tgt.big) pickId = has('c30') >= 0 ? 'c30' : 'c40';
        else if (tgt.md > 22 && tgt.near >= 8 && has('h105') >= 0) pickId = 'h105';
        else if (tgt.md > 12 && tgt.near >= 3) pickId = has('rkt') >= 0 && tgt.md > 18 ? 'rkt' : 'c40';
        let wi = has(pickId); if (wi < 0) wi = has('c40') >= 0 ? has('c40') : 0;
        const w = G.weps[wi]; if (!w || w.rl > 0 || w.over) { const alt = G.weps.findIndex(x => x.rl <= 0 && !x.over); if (alt >= 0) wi = alt; }
        const ws = G.weps[wi]; if (ws && ws.id !== 'c30' && tgt.md < ws.s.r + 6) { const c = has('c30'); wi = c >= 0 ? c : has('g25') >= 0 && tgt.md > 4.5 ? has('g25') : wi; }
        G.wi = wi;
      }
    }
    if (G.supCd && G.sups) { if (G.sups.includes('drop') && G.supCd.drop <= 0 && hs.some(h => h.down || h.hp < h.max * .4)) { const h = hs.find(h => h.down) || hs[0]; G.aim.x = h.x; G.aim.z = h.z; } }
    let tx, tz;
    if (tgt && tgt.nest) { tx = tgt.nest.x; tz = tgt.nest.z; }
    else if (tgt && Z.on[tgt.i]) { const lead = .9; tx = Z.x[tgt.i] + Z.vx[tgt.i] * lead; tz = Z.z[tgt.i] + Z.vz[tgt.i] * lead; }
    else { G.botFire = false; return; }
    const dx = tx - G.aim.x, dz = tz - G.aim.z, L = Math.hypot(dx, dz), v = Math.min(L, slewSpd * dt);
    if (L > .01) { G.aim.x += dx / L * v; G.aim.z += dz / L * v; }
    G.botFire = L < 3 && !G.danger && (!G.hit || G.hit.y < 2.5 || !!(tgt && tgt.nest && tgt.nest.bld));
  };
};
