// HUD(2D canvas): 照準・計器・味方の印・無線字幕
import * as THREE from 'three';
import { camera, W as WM, S } from './world.js';
import { G, SV, facLv } from './state.js';
import { H, T, NE, Z, U2, countZ } from './units.js';
import { ZT, ZKEYS, WEP, SUP } from './defs.js';
import { fmtTime, clamp } from './util.js';
import { PP } from './thermal.js';
const cv = document.getElementById('h'), g = cv.getContext('2d');
let w = 1, h = 1, dpr = 1;
export function resizeHud(cw, ch, pr) { w = cw; h = ch; dpr = pr; cv.width = Math.round(cw * pr); cv.height = Math.round(ch * pr); }
const v3 = new THREE.Vector3();
export function proj(x, y, z) { v3.set(x, y, z).project(camera); if (v3.z > 1) return null; return { x: (v3.x * .5 + .5) * w, y: (-v3.y * .5 + .5) * h, off: Math.abs(v3.x) > 1 || Math.abs(v3.y) > 1, nx: v3.x, ny: v3.y }; }
const INK = 'rgba(232,239,230,', AMB = '#ffb02e', RED = '#ff4b3e';
const MSG = [];
export function radio(who, text, warn) { MSG.push({ who, text, t: 4.5, warn }); if (MSG.length > 3) MSG.shift(); }
export function clearRadio() { MSG.length = 0; }
function txt(s, x, y, size = 12, col = INK + '.9)', al = 'left', font = '"Chakra Petch",monospace') { g.font = `700 ${size}px ${font}`; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y); }
function shadowTxt(s, x, y, size, col, al, font) { g.save(); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 4; txt(s, x, y, size, col, al, font); g.restore(); }
export function drawHud(dt) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  if (G.state !== 'play') return;
  const inv = PP.pal === 1; // 黒熱では暗い線
  const ink = (a) => inv ? `rgba(20,24,20,${a})` : `rgba(232,239,230,${a})`;
  const cxp = w / 2, cyp = h / 2;
  const wp = G.weps[G.wi]; const ws = wp.s;
  const small = Math.min(w, h) < 520;
  // ---- 爆風の円(地面) ----
  if (G.hit) {
    const r = ws.rocket ? ws.spread + ws.r * .5 : ws.r;
    g.beginPath(); for (let k = 0; k <= 32; k++) { const a = k / 32 * 6.283; const p = proj(G.hit.x + Math.cos(a) * r, G.hit.y + .2, G.hit.z + Math.sin(a) * r); if (!p) continue; k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
    g.strokeStyle = G.danger ? 'rgba(255,75,62,.9)' : ink(.28); g.lineWidth = G.danger ? 2 : 1; g.setLineDash([4, 5]); g.stroke(); g.setLineDash([]);
  }
  // ---- 照準 ----
  g.strokeStyle = G.danger ? RED : ink(.92); g.fillStyle = g.strokeStyle; g.lineWidth = 1.5;
  const L = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const R = ws.ret;
  if (R === 'g') { const a = 7, b = 26; L(cxp - b, cyp, cxp - a, cyp); L(cxp + a, cyp, cxp + b, cyp); L(cxp, cyp - b, cxp, cyp - a); L(cxp, cyp + a, cxp, cyp + b); for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { L(cxp + sx * 60, cyp + sy * 44, cxp + sx * 60, cyp + sy * 30); L(cxp + sx * 60, cyp + sy * 44, cxp + sx * 46, cyp + sy * 44); } }
  else if (R === 'c') { const a = 34; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { L(cxp + sx * a, cyp + sy * a, cxp + sx * a, cyp + sy * (a - 12)); L(cxp + sx * a, cyp + sy * a, cxp + sx * (a - 12), cyp + sy * a); } L(cxp - 8, cyp, cxp + 8, cyp); L(cxp, cyp - 8, cxp, cyp + 8); }
  else if (R === 'h') { const a = 52; g.strokeRect(cxp - a, cyp - a, a * 2, a * 2); L(0, cyp, cxp - a, cyp); L(cxp + a, cyp, w, cyp); L(cxp, 0, cxp, cyp - a); L(cxp, cyp + a, cxp, h); L(cxp - 10, cyp, cxp + 10, cyp); L(cxp, cyp - 10, cxp, cyp + 10); }
  else if (R === 'p') { L(cxp - 40, cyp, cxp - 4, cyp); L(cxp + 4, cyp, cxp + 40, cyp); L(cxp, cyp - 40, cxp, cyp - 4); L(cxp, cyp + 4, cxp, cyp + 40); for (let k = 1; k <= 4; k++) { g.fillRect(cxp - 1 + k * 9, cyp - 4, 2, 2); g.fillRect(cxp - 1 - k * 9, cyp - 4, 2, 2); } }
  else if (R === 'r') { g.beginPath(); g.arc(cxp, cyp, 30, 0, 6.283); g.stroke(); L(cxp - 6, cyp, cxp + 6, cyp); L(cxp, cyp - 6, cxp, cyp + 6); }
  else if (R === 'm') { g.beginPath(); g.moveTo(cxp, cyp - 22); g.lineTo(cxp + 22, cyp); g.lineTo(cxp, cyp + 22); g.lineTo(cxp - 22, cyp); g.closePath(); g.stroke(); }
  else if (R === 'i') { g.beginPath(); g.arc(cxp, cyp, 22, 0, 6.283); g.stroke(); g.beginPath(); g.arc(cxp, cyp, 3, 0, 6.283); g.fill(); }
  if (G.lock) { const p = G.lock.zi !== undefined ? (Z.on[G.lock.zi] ? proj(Z.x[G.lock.zi], 1.5, Z.z[G.lock.zi]) : null) : G.lock.nest ? proj(G.lock.nest.x, 2, G.lock.nest.z) : null; if (p) { g.strokeStyle = AMB; g.lineWidth = 2; g.strokeRect(p.x - 14, p.y - 14, 28, 28); txt('LOCK', p.x + 18, p.y - 10, 11, AMB); } }
  // ---- 目標の印 ----
  const iff = facLv('radio') >= 2 || G.iffAlways;
  const mark = (x, y, z, label, col, shape) => {
    const p = proj(x, y, z); if (!p) return;
    if (p.off) { edgeArrow(p, label, col); return; }
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.5;
    if (shape === 'ring') { g.beginPath(); g.arc(p.x, p.y, 14, 0, 6.283); g.stroke(); }
    else if (shape === 'dia') { g.beginPath(); g.moveTo(p.x, p.y - 7); g.lineTo(p.x + 6, p.y); g.lineTo(p.x, p.y + 7); g.lineTo(p.x - 6, p.y); g.closePath(); g.stroke(); }
    else if (shape === 'tri') { g.beginPath(); g.moveTo(p.x, p.y - 4); g.lineTo(p.x + 8, p.y - 16); g.lineTo(p.x - 8, p.y - 16); g.closePath(); g.stroke(); }
    if (label) txt(label, p.x + 12, p.y - 10, 11, col);
  };
  const edgeArrow = (p, label, col) => {
    let nx = p.nx, ny = -p.ny; const m = Math.max(Math.abs(nx), Math.abs(ny)) || 1; nx /= m; ny /= m;
    const ex = cxp + nx * (w / 2 - 34), ey = cyp + ny * (h / 2 - 40), a = Math.atan2(ny, nx);
    g.save(); g.translate(ex, ey); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(12, 0); g.lineTo(-6, -8); g.lineTo(-6, 8); g.closePath(); g.fill(); g.restore();
    if (label) txt(label, ex, ey + (ny > 0 ? -14 : 22), 10, col, 'center');
  };
  const P = WM.places;
  if (G.obj && G.obj.x !== undefined) mark(G.obj.x, 1, G.obj.z, G.obj.label, AMB, 'ring');
  for (const t of T) if (!t.gone) mark(t.x, 4, t.z, t.hp <= 0 ? '' : '', t.hp <= 0 ? ink(.3) : t.hp < t.max * .35 ? RED : ink(.8), 'tri');
  if (iff) for (const hh of H) { if (hh.dead || hh.hidden || hh.ride) continue; const p = proj(hh.x, 2.6, hh.z); if (!p || p.off) continue; g.strokeStyle = hh.down ? RED : hh.kind === 'civ' ? AMB : ink(.75); g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.y - 9); g.lineTo(p.x + 4, p.y - 4); g.lineTo(p.x, p.y + 1); g.lineTo(p.x - 4, p.y - 4); g.closePath(); g.stroke(); }
  // 地上班が画面外
  const sc = G.sqC; if (sc) { const p = proj(sc.x, 1, sc.z); if (p && p.off) edgeArrow(p, '地上班', ink(.9)); }
  for (const hh of H) if (hh.down && !hh.dead && !hh.hidden) { const p = proj(hh.x, 1, hh.z); if (p && !p.off) { txt('倒', p.x + 8, p.y + 4, 12, RED, 'left', '"Zen Kaku Gothic New",sans-serif'); const f = hh.bleed / 30; g.fillStyle = RED; g.fillRect(p.x - 10, p.y + 8, 20 * clamp(f, 0, 1), 2); } }
  // 大物
  for (let i = 0; i < Z.n; i++) if (Z.on[i] && ZT[ZKEYS[Z.ty[i]]].boss) { const p = proj(Z.x[i], 10, Z.z[i]); if (p) { if (p.off) edgeArrow(p, '母体', RED); else { g.strokeStyle = RED; g.lineWidth = 1.5; g.strokeRect(p.x - 26, p.y - 26, 52, 52); } } }
  if (G.hordeDir && G.hordeDir.t > 0) { const p = proj(G.hordeDir.x, 1, G.hordeDir.z); if (p) { if (p.off) edgeArrow(p, '群れ', RED); else mark(G.hordeDir.x, 1, G.hordeDir.z, '群れ', RED, 'tri'); } }
  if (G.strikeLine && G.strikeLine.t > 0) { const s = G.strikeLine; const a = proj(s.x - s.hx * 30, .5, s.z - s.hz * 30), b = proj(s.x + s.hx * 30, .5, s.z + s.hz * 30); if (a && b) { g.strokeStyle = AMB; g.setLineDash([8, 6]); g.lineWidth = 2; L(a.x, a.y, b.x, b.y); g.setLineDash([]); } }
  // ---- 計器 ----
  const fs = small ? 11 : 12, pad = small ? 10 : 16;
  // 左上: 武器
  let y = pad + 14;
  G.weps.forEach((wq, i) => {
    const on = i === G.wi, s = wq.s;
    const col = on ? (inv ? '#111' : '#fff') : ink(.45);
    txt(`${i + 1} ${s.s}`, pad, y, on ? fs + 3 : fs, col);
    const bx = pad + (small ? 62 : 74), bw = small ? 70 : 96;
    g.fillStyle = ink(.15); g.fillRect(bx, y - 8, bw, 6);
    if (s.heat) { g.fillStyle = wq.over ? RED : wq.heat > .75 ? AMB : ink(.85); g.fillRect(bx, y - 8, bw * wq.heat, 6); if (wq.over) txt('過熱', bx + bw + 6, y, fs, RED, 'left', '"Zen Kaku Gothic New",sans-serif'); }
    else if (wq.rl > 0) { g.fillStyle = AMB; g.fillRect(bx, y - 8, bw * (1 - wq.rl / s.rl), 6); txt('装填', bx + bw + 6, y, fs, AMB, 'left', '"Zen Kaku Gothic New",sans-serif'); }
    else { g.fillStyle = ink(.85); g.fillRect(bx, y - 8, bw * wq.ammo / s.mag, 6); txt(String(wq.ammo), bx + bw + 6, y, fs, col); }
    y += on ? 22 : 18;
  });
  // 支援
  for (const id of G.sups) { const cd = G.supCd[id]; txt(`${id === 'drop' ? 'F' : 'G'} ${SUP[id].n}`, pad, y + 4, fs, cd > 0 ? ink(.35) : AMB, 'left', '"Zen Kaku Gothic New",sans-serif'); if (cd > 0) txt(String(Math.ceil(cd)), pad + 90, y + 4, fs, ink(.45)); y += 18; }
  // 右上: 目的
  const rx = w - pad - 50;
  shadowTxt(G.objText || '', rx, pad + 14, small ? 13 : 15, inv ? '#111' : '#fff', 'right', '"Zen Kaku Gothic New",sans-serif');
  if (G.objSub) shadowTxt(G.objSub, rx, pad + 34, small ? 12 : 13, AMB, 'right', '"Zen Kaku Gothic New",sans-serif');
  // 地上班の体力
  let sx = rx; const sy = pad + (G.objSub ? 52 : 34);
  const sols = H.filter(x => x.kind === 'sol');
  for (let i = sols.length - 1; i >= 0; i--) {
    const s = sols[i]; sx -= 16;
    g.fillStyle = s.dead ? 'rgba(120,120,120,.35)' : s.down ? RED : ink(.25); g.fillRect(sx, sy, 12, 18);
    if (!s.dead && !s.down) { g.fillStyle = s.hp < s.max * .35 ? AMB : ink(.9); const f = s.hp / s.max; g.fillRect(sx, sy + 18 * (1 - f), 12, 18 * f); }
  }
  const civs = H.filter(x => x.kind === 'civ'); if (civs.length) { txt(`民間人 ${civs.filter(c => !c.dead).length}/${civs.length}`, rx, sy + 36, fs, AMB, 'right', '"Zen Kaku Gothic New",sans-serif'); }
  // 大物の体力
  if (G.bossBar) { const b = G.bossBar; const bw = Math.min(420, w * .6); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(cxp - bw / 2, h - (small ? 120 : 92), bw, 8); g.fillStyle = RED; g.fillRect(cxp - bw / 2, h - (small ? 120 : 92), bw * b.f, 8); txt(b.label, cxp, h - (small ? 126 : 98), fs, RED, 'center', '"Zen Kaku Gothic New",sans-serif'); }
  // 下: 計器帯
  const by = h - pad - (G.touch ? (small ? 118 : 4) : 22);
  if (!G.touch || !small) {
    const hdg = ((G.hdg * 180 / Math.PI) % 360 + 360) % 360;
    txt(`ALT ${Math.round(G.alt * 3.28)}FT`, pad, by, fs, ink(.75));
    txt(`HDG ${String(Math.round(hdg)).padStart(3, '0')}`, pad, by + 16, fs, ink(.75));
    txt(`RNG ${Math.round(G.slant || 0)}M`, pad + 120, by, fs, ink(.75));
    txt(`FOV ${G.fov.toFixed(1)}°`, pad + 120, by + 16, fs, ink(.75));
    txt(['WHT', 'BLK', 'IRN'][PP.pal], pad + 230, by, fs, ink(.75));
    txt(fmtTime(G.t), pad + 230, by + 16, fs, ink(.75));
  }
  // 方位帯
  const hd = G.hdg; g.strokeStyle = ink(.5); g.lineWidth = 1;
  for (let k = -6; k <= 6; k++) { const ang = Math.round(hd * 180 / Math.PI / 10) * 10 + k * 10; const dx = (ang - hd * 180 / Math.PI) * 4; const x = cxp + dx; if (Math.abs(dx) > Math.min(120, w * .16)) continue; L(x, 8, x, ang % 30 === 0 ? 18 : 13); if (ang % 30 === 0) txt(String(((ang % 360) + 360) % 360 / 10 | 0).padStart(2, '0'), x, 30, 10, ink(.6), 'center'); }
  L(cxp, 4, cxp, 20);
  // 警告
  if (G.danger) { shadowTxt('DANGER CLOSE', cxp, cyp + 76, 15, RED, 'center'); }
  if (wp.over) shadowTxt('OVERHEAT', cxp, cyp - 66, 14, RED, 'center');
  if (G.hit && G.hit.y > 2.5) {
    // 巣窟の家の屋根は撃ってよい(巣に効く)
    const nb = NE.find(n => !n.dead && n.bld && G.hit.x > n.bld.x0 - 1 && G.hit.x < n.bld.x1 + 1 && G.hit.z > n.bld.z0 - 1 && G.hit.z < n.bld.z1 + 1);
    shadowTxt(nb ? '巣窟 ・ 屋根越しに有効' : 'MASKED', cxp, cyp + 58, 12, AMB, 'center');
  }
  if (G.hold) shadowTxt('地上班 停止中', cxp, cyp + 96, 13, AMB, 'center', '"Zen Kaku Gothic New",sans-serif');
  // 無線字幕
  let my = h - (G.touch ? (small ? 150 : 140) : 60);
  for (let i = MSG.length - 1; i >= 0; i--) {
    const m = MSG[i]; m.t -= dt; if (m.t <= 0) { MSG.splice(i, 1); continue; }
    g.globalAlpha = Math.min(1, m.t * 2);
    shadowTxt(`${m.who}「${m.text}」`, cxp, my, small ? 13 : 15, m.warn ? AMB : (inv ? '#111' : '#fff'), 'center', '"Zen Kaku Gothic New",sans-serif');
    g.globalAlpha = 1; my -= small ? 20 : 22;
  }
  // 地図(通信所Lv2)
  if (facLv('radio') >= 2 && G.showMap !== false && !small) drawMap(w - 150 - pad, h - 150 - pad - (G.touch ? 130 : 0), 150);
}
function drawMap(x0, y0, sz) {
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x0, y0, sz, sz); g.strokeStyle = INK + '.3)'; g.strokeRect(x0, y0, sz, sz);
  const k = sz / S, mx = (x) => x0 + (x + S / 2) * k, mz = (z) => y0 + (z + S / 2) * k;
  g.fillStyle = 'rgba(160,160,160,.55)';
  for (let i = 0; i < Z.n; i += 1) if (Z.on[i]) g.fillRect(mx(Z.x[i]), mz(Z.z[i]), 1.5, 1.5);
  g.fillStyle = '#fff'; for (const hh of H) if (!hh.dead && !hh.hidden) g.fillRect(mx(hh.x) - 1.5, mz(hh.z) - 1.5, 3, 3);
  g.fillStyle = '#ffb02e'; for (const t of T) if (!t.gone && t.hp > 0) g.fillRect(mx(t.x) - 2, mz(t.z) - 2, 4, 4);
  for (const n of NE) if (!n.dead && n.seen) { g.fillStyle = '#ff4b3e'; g.fillRect(mx(n.x) - 2.5, mz(n.z) - 2.5, 5, 5); }
  if (G.aim) { g.strokeStyle = '#ffb02e'; g.beginPath(); g.arc(mx(G.aim.x), mz(G.aim.z), 4, 0, 6.283); g.stroke(); }
  if (G.obj && G.obj.x !== undefined) { g.strokeStyle = '#ffb02e'; g.strokeRect(mx(G.obj.x) - 4, mz(G.obj.z) - 4, 8, 8); }
  if (G.plane) { g.fillStyle = '#fff'; g.beginPath(); g.arc(mx(clamp(G.plane.x, -S / 2, S / 2)), mz(clamp(G.plane.z, -S / 2, S / 2)), 2.5, 0, 6.283); g.fill(); }
}
