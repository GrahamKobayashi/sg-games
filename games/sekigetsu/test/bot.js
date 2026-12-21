// 撃つだけのボット: 見えている一番近い屍の頭を狙う
window.__bot = function (skill = 1) {
  const S = __sg, G = S.G, P = S.P, IN = S.IN; let t = 0, tgt = null;
  G.bot = (dt) => {
    t -= dt; IN.lmbP = false;
    const h = S.held(); if (!h) return; const d = S.IT[h.id];
    if (d.mag && h.a === 0 && S.ACT.reload <= 0) { IN.pressed.KeyR = true; return; }
    if (P.hp < P.maxHp * .5 && S.count('medkit') + S.count('bandage') > 0 && !G._healing) { }
    if (t <= 0) {
      t = .12 / skill; tgt = null; let bd = 1e9; const ex = P.x, ey = P.y + 1.6, ez = P.z;
      for (const e of S.Z) { if (e.dead || e.T.animal) continue; const hy = e.y + (e.T.crawl || e.T.quad ? .4 : e.T.h * .9); const dx = e.x - ex, dy = hy - ey, dz = e.z - ez, dd = Math.hypot(dx, dy, dz); if (dd > 60 || dd > bd) continue; const r = S.rayB(ex, ey, ez, dx / dd, dy / dd, dz / dd, dd, 'shot'); if (r) continue; bd = dd; tgt = [e, hy]; }
    }
    if (tgt && !tgt[0].dead) { const [e, hy] = tgt; const lead = .08; const x = e.x + e.vx * lead, z = e.z + e.vz * lead; const dx = x - P.x, dy = hy - (P.y + 1.6), dz = z - P.z; const err = (1.4 - skill) * .05; P.yaw = Math.atan2(-dx, -dz) + (Math.random() - .5) * err; P.pitch = Math.atan2(dy, Math.hypot(dx, dz)) + (Math.random() - .5) * err; IN.lmb = true; IN.lmbP = true; }
    else IN.lmb = false;
  };
};
