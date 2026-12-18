// 自動プレイ: ページに注入して使う。window.__bot.install(skill) で G.botFrame を設定
(function () {
  const t = window.__ts, G = t.G, IN = t.IN, AIM = t.AIM, CAM = t.CAM;
  const B = { skill: 1, goal: null, stuck: 0, lastP: null, log: [], strafe: 1, strafeT: 0, chestBudgetT: 0 };
  function ang(dx, dz) { return Math.atan2(dx, dz); }
  function pickGoal(P) {
    const tp = G.tp;
    // 落ちている品目
    const items = G.pickups.filter(p => p.kind === 'item' && p.t > .3 && !(p.equip && P.equip && p.t < 0));
    B.badItems ||= new Set();
    for (const it of items.slice()) if (B.badItems.has(it)) items.splice(items.indexOf(it), 1);
    if (B.pickT && B.pickItem && G.t - B.pickT > 12) { B.badItems.add(B.pickItem); B.pickItem = null; }
    if (items.length) { items.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)); const it = items[0]; if (Math.hypot(it.x - P.x, it.z - P.z) < 60 && !(it.equip && P.equip)) { if (B.pickItem !== it) { B.pickItem = it; B.pickT = G.t; } return { x: it.x, z: it.z, kind: 'pick' }; } }
    if (G.final) return { x: 0, z: 0, kind: 'fight' };
    if (!tp) return null;
    if (tp.state === 'charging') return { x: tp.x, z: tp.z, kind: 'hold', r: tp.r * .55 };
    // 箱: 時間の許す限り
    const limit = B.skill >= 1 ? 330 : 220;
    if (G.stageT < limit || tp.state === 'done') {
      let best = null, bd = 1e9;
      for (const o of G.inter) {
        if (o.used) continue;
        let ok = false;
        if (['chest', 'big', 'eqbox', 'drone', 'turret', 'legend'].includes(o.type) && o.cost <= G.gold) ok = true;
        if (o.type === 'shop' && !o.grp.done && o.cost <= G.gold) ok = true;
        if (o.type === 'chance' && o.cost <= G.gold * .5 && (o.uses || 0) < 4) ok = true;
        if (o.type === 'barrel') ok = true;
        if (o.type === 'print') { const r = t.ITEMS[o.item].r; ok = (o.uses || 0) < 2 && P.itemOrder.some(k => P.items[k] > 0 && t.ITEMS[k].r === r && k !== o.item) && t.ITEMS[o.item].tag === 'dmg'; }
        if (['chest', 'big', 'shop'].includes(o.type) && tp.state === 'idle') ok = true; // 金が無くても向かう(道中で稼ぐ)
        if (!ok) continue;
        const d = Math.hypot(o.x - P.x, o.z - P.z) + (o.type === 'barrel' ? 30 : 0);
        if (d < bd) { bd = d; best = o; }
      }
      if (best && best.cost > G.gold && Math.hypot(best.x - P.x, best.z - P.z) < 5) return { x: P.x + Math.sin(G.t * .3) * 20, z: P.z + Math.cos(G.t * .3) * 20, kind: 'farm' };
      if (best && bd < (tp.state === 'done' ? 70 : 400)) return { x: best.x, z: best.z, kind: 'use', o: best };
    }
    return { x: tp.x, z: tp.z, kind: tp.state === 'done' ? 'leave' : 'tp', o: G.inter.find(o => o.type === 'tp') };
  }
  B.frame = function (dt) {
    if (G.state !== 'play') { IN.bot = null; return; }
    const P = G.P; if (!P || !P.alive) return;
    const bot = IN.bot || (IN.bot = {});
    // 目標
    B.goalT = (B.goalT || 0) - dt;
    if (!B.goal || B.goalT <= 0 || (B.goal.o && B.goal.o.used && B.goal.kind === 'use')) { B.goal = pickGoal(P); B.goalT = .5; }
    const g = B.goal;
    // 敵
    let tg = null, td = 1e9;
    const prefBoss = G.bossList.find(b => b.alive);
    for (const e of G.enemies) { if (!e.alive) continue; const d = Math.hypot(e.x - P.x, e.z - P.z) - (e.isBoss ? 25 : 0) - (e.kind === 'jelly' ? 10 : 0); if (d < td) { td = d; tg = e; } }
    if (prefBoss && Math.hypot(prefBoss.x - P.x, prefBoss.z - P.z) < 70 && (!tg || td > 10)) tg = prefBoss;
    const fightR = P.S.model === 'vang' ? 30 : 70;
    const fighting = tg && Math.hypot(tg.x - P.x, tg.z - P.z) < fightR;
    // 視点
    if (fighting) {
      const ty = tg.y + tg.h * .55, dx = tg.x - P.x, dz = tg.z - P.z, dy = ty - (P.y + 1.6), d = Math.hypot(dx, dz);
      const err = B.skill >= 2 ? .02 : B.skill >= 1 ? .06 : .16;
      bot.yaw = ang(dx, dz) + (Math.random() - .5) * err; bot.pitch = Math.atan2(dy, d) + (Math.random() - .5) * err;
      { AIM.x = tg.x + (Math.random() - .5) * err * d; AIM.y = ty + (Math.random() - .5) * err * d; AIM.z = tg.z + (Math.random() - .5) * err * d; AIM.enemy = tg; }
    } else if (g) { bot.yaw = ang(g.x - P.x, g.z - P.z); bot.pitch = -.1; if (G.sim) { AIM.x = P.x + Math.sin(bot.yaw) * 30; AIM.y = P.y; AIM.z = P.z + Math.cos(bot.yaw) * 30; AIM.enemy = null; } }
    // 移動方向(世界)
    let wx = 0, wz = 0;
    if (g) {
      const dx = g.x - P.x, dz = g.z - P.z, d = Math.hypot(dx, dz);
      if (g.kind === 'hold') { if (d > g.r) { wx = dx / d; wz = dz / d; } }
      else if (d > 1.2) { wx = dx / d; wz = dz / d; }
      if (g.kind === 'use' || g.kind === 'tp' || g.kind === 'leave') { if (d < 2.6 && G.focusInter) bot.use = !bot.use; else bot.use = false; }
      else bot.use = false;
    }
    if (fighting) {
      const dx = tg.x - P.x, dz = tg.z - P.z, d = Math.hypot(dx, dz) || 1;
      B.strafeT -= dt; if (B.strafeT <= 0) { B.strafeT = 1 + Math.random() * 2; B.strafe = -B.strafe; }
      const sx = -dz / d * B.strafe, sz = dx / d * B.strafe;
      const kite = P.S.model === 'vang' ? (d > 3 ? 1 : 0) : (d < 9 ? -1 : 0);
      const w = (!g || g.kind === 'hold' || g.kind === 'fight') ? 1 : .5;
      const sk = B.skill === 0 ? .35 : .8;
      wx = wx * (1 - w * .6) + (sx * sk + dx / d * kite) * w; wz = wz * (1 - w * .6) + (sz * sk + dz / d * kite) * w;
      if (B.skill >= 2) { // 弾をよける
        for (const p of G.projs) { if (p.team !== 'e' || !p.alive) continue; const px = p.x - P.x, pz = p.z - P.z, pd = Math.hypot(px, pz); if (pd < 8) { wx += -pz / pd * 1.5 * B.strafe; wz += px / pd * 1.5 * B.strafe; } }
      }
    }
    const l = Math.hypot(wx, wz); if (l > 1) { wx /= l; wz /= l; }
    // カメラ基準へ
    const cy = Math.cos(bot.yaw), sy = Math.sin(bot.yaw);
    bot.mz = wx * sy + wz * cy; bot.mx = wx * -cy + wz * sy;
    // 詰まり
    if (B.lastP && Math.hypot(P.x - B.lastP.x, P.z - B.lastP.z) < .05 && l > .3) B.stuck += dt; else B.stuck = Math.max(0, B.stuck - dt);
    B.lastP = { x: P.x, z: P.z };
    bot.jump = B.stuck > .4 ? !bot.jump : (Math.random() < .004);
    if (B.stuck > 2.5) { B.stuck = 0; bot.mx = Math.random() * 2 - 1; }
    // 技
    const los = fighting;
    if (B.skill === 0) { B.react = (B.react || 0) - dt; if (B.react <= 0) { B.react = .5; B.lazy = Math.random() < .35; } }
    bot.fire = los && !(B.skill === 0 && B.lazy); bot.alt = los && Math.random() < .9; bot.spec = los && (Math.random() < .5);
    if (P.S.model === 'marks') bot.alt = los && Math.random() < .5 && Math.hypot(tg.x - P.x, tg.z - P.z) > 15;
    bot.util = (P.hp < P.maxHp * .5 && Math.random() < .3) || (P.S.model === 'vang' && fighting && Math.random() < .1) || (!fighting && l > .5 && Math.random() < .01);
    bot.equip = fighting && Math.random() < .05;
    bot.sprint = false;
  };
  B.install = function (skill = 1) { B.skill = skill; B.goal = null; G.botFrame = B.frame; G.noPause = true; };
  window.__bot = B;
})();
