// けん引車の挙動（描画に依存しない）
import { clamp, lerp, sat, wrap, vnoise, smooth } from './util.js';
import { ground, ROADS, nearest } from './geo.js';
export const TRUCKS = {
  higurashi: { name: 'ひぐらし 380', ps: 380, tq: 1850, price: 3600000, tank: 300, mass: 7400, lv: 1, cab: 0, col: '#d9d4c4', desc: '年季の入った中古車。よく走るが坂は苦手' },
  kazakiri: { name: '風切 460', ps: 460, tq: 2300, price: 9800000, tank: 400, mass: 7800, lv: 4, cab: 1, col: '#2e6fa8', desc: '街道の主力。力と燃費のつり合いがよい' },
  ootaka: { name: '大鷹 540', ps: 540, tq: 2700, price: 16500000, tank: 500, mass: 8200, lv: 9, cab: 2, col: '#a02c2c', desc: '重い荷でも山道を登り切る上位車' },
  raicho: { name: '雷鳥 660', ps: 660, tq: 3250, price: 27800000, tank: 600, mass: 8600, lv: 16, cab: 3, col: '#1c1f26', desc: '島に数台の旗艦。峠を平地のように越える' },
};
export const L = 3.8, KP = .55, TL = 7.9, TF = 1.35, TB = 11.05, WID = 2.5, R0 = .5;
export const FO = 1.42, RO = .95; // 前後の張り出し
const FINAL = 3.07, STEP = 1.278; export const NG = 12;
export const ratio = g => g > 0 ? Math.pow(STEP, NG - g) * FINAL : g < 0 ? -13.2 * FINAL * Math.pow(STEP, g + 1 < 0 ? -1 : 0) : 0;
export function newTruck(id = 'higurashi') {
  return {
    id, x: 0, z: 0, h: 0, v: 0, y: 0, pitch: 0, roll: 0, yawr: 0, steer: 0, delta: 0, trailer: null, hT: 0, yT: 0, pitchT: 0, rollT: 0,
    rpm: 0, w: 0, gear: 0, want: 0, shiftT: 0, engine: false, starter: 0, clutch: 1, air: 8.5, park: true, ret: 0, cruise: 0, thr: 0, brk: 0, ay: 0, ax: 0, slip: 0, bump: 0, ffb: 0, tip: 0, tipped: 0,
    fuel: 250, dmg: { eng: 0, body: 0, tire: 0 }, cargoDmg: 0, spin: 0, spinT: 0, on: 1, road: null, surf: 'road', sP: 0, sR: 0, vP: 0, vR: 0, trR: 0, trVR: 0, heave: 0, vH: 0, jolt: 0, mu: .85, stall: 0, mode: 'auto', tuneT: 1, tuneR: 1, load: 0, odo: 0, stuck: 0, D: 'N', manualClutch: false,
  };
}
export function massOf(T) { return TRUCKS[T.id].mass + (T.trailer ? 6200 + T.trailer.t * 1000 : 0); }
function torque(T, w) { // 全開トルク Nm
  const S = TRUCKS[T.id], rpm = w * 9.5493, tq = S.tq * T.tuneT; let k = rpm < 600 ? .55 + rpm / 600 * .15 : rpm < 1000 ? lerp(.7, 1, (rpm - 600) / 400) : 1;
  const pw = S.ps * 735.5 * T.tuneT / Math.max(w, 1); return Math.min(tq * k, pw) * (rpm > 1900 ? sat((2250 - rpm) / 350) : 1) * (1 - T.dmg.eng * .5);
}
export function place(T, x, z, h, trailer) { T.x = x; T.z = z; T.h = h; T.hT = h; T.v = 0; T.yawr = 0; T.trailer = trailer !== undefined ? trailer : T.trailer; const g = ground(x, z); T.y = g.y; T.yT = g.y; T.tip = 0; T.tipped = 0; T.sP = T.sR = T.vP = T.vR = T.trR = T.trVR = 0; }
export const hitch = (T, o = {}) => { o.x = T.x + Math.sin(T.h) * KP; o.z = T.z - Math.cos(T.h) * KP; return o; };
export function trailerPos(T, o = {}) { const x = T.x + Math.sin(T.h) * KP, z = T.z - Math.cos(T.h) * KP; o.kx = x; o.kz = z; o.x = x - Math.sin(T.hT) * TL; o.z = z + Math.cos(T.hT) * TL; return o; }
/** 操作 c: steer(-1..1) thr brk clutch(0=つなぐ 1=切る) */
export function shift(T, d) { // 手動(順送り)
  if (T.mode === 'h') return; let g = T.gear + d; if (T.gear === 0 && d < 0) g = Math.abs(T.v) < 1.2 ? -1 : 0; if (T.gear === -1 && d > 0) g = 0; g = clamp(g, -1, NG); if (g === -1 && T.v > 1.2) return; setGear(T, g); T.D = g > 0 ? 'M' : g < 0 ? 'R' : 'N';
}
export function setGear(T, g) { if (g === T.gear && !T.shiftT) return false; T.want = g; T.shiftT = T.mode === 'h' ? .12 : .42; T.gear = 0; T.shifted = 1; return true; }
export function step(T, c, dt, env) {
  const S = TRUCKS[T.id], M = massOf(T), sub = Math.max(1, Math.ceil(dt * 240)), h = dt / sub;
  T.thr = c.thr; T.brk = c.brk; T.steer = c.steer;
  const dmax = .82; T.delta = c.steer * dmax;
  // 路面
  const g0 = ground(T.x, T.z, T.y); T.on = g0.on; T.road = g0.r; T.roadS = g0.s; T.roadLat = g0.lat; T.roadF = g0.f; T.roadI = g0.i;
  const snow = env.snowAt ? env.snowAt(T.x, T.z, T.y) : 0, wet = env.wet || 0; const cover = T.roadF === 2 ? 0 : 1;
  T.surf = g0.on ? (snow > .5 && cover ? 'snow' : 'road') : 'dirt'; const major = g0.r && g0.r.type === 'exp' ? .55 : 1;
  T.mu = (g0.on ? lerp(lerp(.86, .62, wet * cover), .36, snow * cover * .8 * major) : lerp(.55, .3, Math.max(snow, wet * .6))) * (1 - T.dmg.tire * .3);
  const roll = g0.on ? .0065 : .055 + wet * .02;
  const sinP = Math.sin(T.pitchG || 0);
  if (T.engine && T.fuel <= 0) { T.engine = false; T.outFuel = 1; }
  // 自動変速
  const wk = Math.abs(T.v) / R0;
  if (T.mode === 'auto') {
    if (T.D === 'D' && T.gear <= 0 && !T.shiftT) setGear(T, T.v > 4 ? 6 : T.trailer && T.trailer.t > 15 ? 2 : 3); if (T.D === 'R' && T.gear >= 0 && !T.shiftT && T.v < .6) setGear(T, -1); if (T.D === 'N' && T.gear !== 0 && !T.shiftT) setGear(T, 0);
    if (T.gear > 0 && !T.shiftT && T.engine) {
      T.holdT = (T.holdT || 0) + dt; const rpm = wk * ratio(T.gear) * 9.5493, up = lerp(1250, 1750, c.thr) + Math.max(0, sinP) * 3000 + (T.ret ? 350 : 0), dn = lerp(870, 1060, c.thr) + (T.ret || c.brk > .1 ? 330 : 0);
      if (T.holdT > .9) { if (rpm > up && T.gear < NG) { const j = rpm > up * 1.05 && c.thr < .8 && T.gear < NG - 1 && rpm / STEP / STEP > dn + 40 ? 2 : 1; setGear(T, T.gear + j); T.holdT = 0; } else if (rpm < dn && T.gear > 1) { let g = T.gear; while (g > 1 && wk * ratio(g) * 9.5493 < dn + 60) g--; setGear(T, g); T.holdT = 0; } }
    }
  }
  if (T.shiftT > 0) { T.shiftT -= dt; if (T.shiftT <= 0) { T.shiftT = 0; T.gear = T.want; } }
  if (T.starter > 0) { T.starter -= dt; if (T.starter <= 0 && T.fuel > 0) { T.engine = true; T.w = Math.max(T.w, 65); } }
  const rt = ratio(T.gear), wIdle = 60; // 573rpm
  // 自動クラッチ
  let cl; if (T.manualClutch) cl = 1 - c.clutch; else { const ww = wk * Math.abs(rt); cl = T.gear === 0 || T.shiftT ? 0 : c.brk > .05 && ww < 62 ? 0 : ww > 70 ? 1 : c.thr > .02 ? lerp(.22, .75, c.thr) : (T.park ? 0 : .12); }
  if (!T.manualClutch) { if (!T.engine) cl = T.clutch = 0; else if (T.w < 58 && wk * Math.abs(rt) < 62) cl *= sat((T.w - 44) / 14); }
  T.clutch += (cl - T.clutch) * Math.min(1, dt * (T.manualClutch ? 40 : 9));
  let thr = c.thr; if (T.cruise && !c.brk) { const e = T.cruise - T.v; thr = Math.max(thr, clamp(e * .55 + (T.ci = clamp((T.ci || 0) + e * dt * .08, 0, .8)), 0, 1)); }
  const lim = env.limiter ? 90 / 3.6 : 200; if (T.v > lim - .6) thr *= sat((lim + .3 - T.v) / .9); if (T.shiftT) thr = 0; T.thrE = thr;
  const airOK = T.air > 4.2; const brk = c.brk > .01 ? Math.pow(c.brk, 1.35) : 0; const park = T.park || !airOK;
  T.air = clamp(T.air + (T.engine ? dt * (.10 + T.w * .0009) : 0) - (brk > .02 ? dt * brk * .16 + Math.max(0, brk - (T.lb || 0)) * .16 : 0), 0, 9.5); T.lb = brk;
  const grip = T.mu * M * 9.81 * .92; let F0 = 0;
  for (let k = 0; k < sub; k++) {
    // 機関
    let Te = 0; if (T.engine) { const idle = clamp((wIdle - T.w) * 60, 0, 900); Te = Math.max(idle, thr * torque(T, T.w)) - (45 + T.w * .55) * (thr > .05 ? .5 : 1) - (T.ret && thr < .05 && T.w > 80 ? 160 * T.ret : 0); } else Te = -Math.min(T.w * 12, 260);
    const ww = T.v / R0 * rt; let Tc = 0; if (rt && T.clutch > .02) Tc = T.clutch * T.clutch * S.tq * 2.1 * Math.tanh((T.w - ww) / 7);
    T.w = Math.max(0, T.w + (Te - Tc) / 3.4 * h);
    if (T.engine && T.w < 26) { T.engine = false; T.stall = 1; }
    let Fd = Tc * rt * .93 / R0; const Fdm = T.mu * (S.mass * .62 + (T.trailer ? T.trailer.t * 330 + 2000 : 0)) * 9.81 * .95; if (Math.abs(Fd) > Fdm) { T.slip = Math.min(1, T.slip + h * 4); Fd = Math.sign(Fd) * Fdm; } else T.slip = Math.max(0, T.slip - h * 3);
    const v = T.v, av = Math.abs(v); let Fr = (roll * M * 9.81 + (T.trailer ? 4.4 : 3) * v * v) + brk * M * 6.4 * (airOK ? 1 : .3) + (park ? M * 5.5 : 0) + (T.ret && thr < .05 ? T.ret * .28 * M * T.tuneR * sat(av / 6) * 26000 / Math.max(26000, M) : 0); if (Fr > grip) { Fr = grip; T.lock = 1; } else T.lock = 0;
    const Fg = -sinP * M * 9.81; let a = (Fd + Fg) / M; // 摩擦は止める向きだけ
    const nv = v + a * h, df = Fr / M * h; if (Math.abs(nv) <= df) T.v = 0; else T.v = nv - Math.sign(nv) * df; F0 += (T.v - v) / h;
    // 旋回
    const K = .0022, ideal = T.v * Math.tan(T.delta) / (L + K * T.v * T.v * (T.v > 0 ? 1 : 0)); const lat = T.mu * 9.81 * (T.lock ? .35 : .88), mx = lat / Math.max(av, .5); const tgt = clamp(ideal, -mx, mx); T.under = Math.abs(ideal) > mx * 1.02 ? Math.min(1, Math.abs(ideal) / mx - 1) : 0;
    T.yawr += (tgt - T.yawr) * Math.min(1, h * (av < 4 ? 40 : 60 / av));
    T.h += T.yawr * h; const sh = Math.sin(T.h), ch = -Math.cos(T.h); T.x += sh * T.v * h; T.z += ch * T.v * h;
    if (T.trailer) { // 連結点の速度を荷台の横向きに分解
      const vx = sh * T.v + (-ch) * T.yawr * KP, vz = ch * T.v + sh * T.yawr * KP; const rx = Math.cos(T.hT), rz = Math.sin(T.hT); let wT = (vx * rx + vz * rz) / TL; T.hT += wT * h; const ar = wrap(T.h - T.hT); if (Math.abs(ar) > 1.36) { T.hT = T.h - Math.sign(ar) * 1.36; if (av > .3 && (T.v < 0)) { T.v *= 1 - 6 * h; T.jack = 1; } } T.artic = ar;
    }
  }
  T.h = wrap(T.h); T.hT = wrap(T.hT); T.rpm = T.w * 9.5493; F0 /= sub; T.ax += (F0 - T.ax) * Math.min(1, dt * 6); T.ay = T.v * T.yawr;
  T.spin += T.v / R0 * dt; T.odo += Math.abs(T.v) * dt;
  // 燃料 L (表示距離20倍に合わせて重め)
  if (T.engine) T.fuel = Math.max(0, T.fuel - dt * (.006 + Math.max(0, thr) * torque(T, T.w) * T.w * 2.05e-7 * (env.eco || 1)) * (env.fuelK || 1));
  // 姿勢
  const s = Math.sin(T.h), q = Math.cos(T.h), yF = [0, 0], yR = [0, 0]; const smp = (f, r, y) => ground(T.x + s * f + q * r, T.z - q * f + s * r, y).y;
  const a = smp(L, -1, T.y), b = smp(L, 1, T.y), c1 = smp(0, -1, T.y), d = smp(0, 1, T.y); const rough = (T.on ? (T.road && T.road.type === 'exp' ? .004 : T.road && T.road.type === 'mt' ? .011 : .007) : .05) * Math.min(1, Math.abs(T.v) / 5);
  const bp = (vnoise(T.odo * .9, 3) + vnoise(T.odo * 2.7, 8) * .6) * rough; T.bump = bp;
  const ty = (a + b + c1 + d) / 4, tp = Math.atan2((a + b - c1 - d) / 2, L), tr = Math.atan2((a + c1 - b - d) / 2, 2); // roll 正=右下がり
  const kf = Math.min(1, dt * 14); T.y = Math.abs(ty - T.y) > 3 ? ty : lerp(T.y, ty, Math.min(1, dt * 22)); T.pitchG = lerp(T.pitchG || 0, tp, kf); T.rollG = lerp(T.rollG || 0, tr, kf);
  const spr = (x, vv, tg, k, dmp) => { const n = Math.ceil(dt / .01); for (let i = 0; i < n; i++) { vv += ((tg - x) * k - vv * dmp) * dt / n; x += vv * dt / n; } return [x, vv]; };
  [T.sP, T.vP] = spr(T.sP, T.vP, clamp(T.ax * .009, -.05, .05), 60, 9);[T.sR, T.vR] = spr(T.sR, T.vR, clamp(-T.ay * .012, -.09, .09), 45, 7);[T.heave, T.vH] = spr(T.heave, T.vH + bp * 1.6, 0, 170, 11);
  T.pitch = T.pitchG + T.sP; T.roll = T.rollG + T.sR;
  if (T.trailer) {
    const p = trailerPos(T), sT = Math.sin(T.hT), cT = Math.cos(T.hT); const l = ground(p.x - cT, p.z - sT, T.yT).y, r = ground(p.x + cT, p.z + sT, T.yT).y, m = (l + r) / 2; T.yT = Math.abs(m - T.yT) > 3 ? m : lerp(T.yT, m, Math.min(1, dt * 22)); const ky = T.y + Math.sin(T.pitchG) * KP; T.pitchT = Math.atan2(ky - T.yT, TL);
    const lf = .4 + T.trailer.t / 27 * .6; T.rollTG = lerp(T.rollTG || 0, Math.atan2(l - r, 2), kf);[T.trR, T.trVR] = spr(T.trR, T.trVR, clamp(-T.ay * .017 * lf, -.16, .16), 26, 4.2); T.rollT = T.rollTG + T.trR;
    const crit = lerp(6.6, 4.7, T.trailer.t / 27); const over = Math.abs(T.ay) - crit; T.tip = Math.max(0, T.tip + (over > 0 ? over * dt * .75 : -dt * 1.2)); if (T.tip > 1 && !T.tipped) T.tipped = Math.sign(T.ay) || 1;
  } else T.tip = 0;
  // 手応え(-1..1 正=右へ回す力): 復元力は舵の逆向き
  const sp = Math.abs(T.v); const al = clamp(T.ay / (T.mu * 9.81), -1, 1); T.jolt *= Math.exp(-dt * 7);
  T.ffb = clamp(-al * 1.15 * (1 - (T.under || 0) * .6) - c.steer * lerp(.05, .32, sat(sp / 14)) + bp * 22 * sat(sp / 6) + T.jolt * Math.sin(T.odo * 9 + sp), -1, 1); T.fric = lerp(.45, .12, sat(sp / 5));
}
/* 当たり */
const CG = 32, cells = new Map(); export const COL = [];
export function addCol(x, z, hx, hz, h, o = {}) { const c = Object.assign({ x, z, hx, hz, c: Math.cos(h), s: Math.sin(h), r: Math.hypot(hx, hz), y0: -1e9, y1: 1e9 }, o); COL.push(c); const R = c.r + 1; for (let a = Math.floor((x - R) / CG); a <= Math.floor((x + R) / CG); a++) for (let b = Math.floor((z - R) / CG); b <= Math.floor((z + R) / CG); b++) { const k = a * 4096 + b; let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(c); } return c; }
// 箱: 中心x,z 半幅hx(右) hz(前後) 向き c=cos h, s=sin h。右=(c,s) 前=(s,-c)
export function obb(A, B) { // Bを押し出すベクトル(Aに対し) または null
  const dx = B.x - A.x, dz = B.z - A.z; if (dx * dx + dz * dz > (A.r + B.r) ** 2) return null; let best = 1e9, bx = 0, bz = 0;
  for (const [ax, az] of [[A.c, A.s], [A.s, -A.c], [B.c, B.s], [B.s, -B.c]]) { const pa = A.hx * Math.abs(A.c * ax + A.s * az) + A.hz * Math.abs(A.s * ax - A.c * az), pb = B.hx * Math.abs(B.c * ax + B.s * az) + B.hz * Math.abs(B.s * ax - B.c * az), d = dx * ax + dz * az, o = pa + pb - Math.abs(d); if (o <= 0) return null; if (o < best) { best = o; const sg = d < 0 ? -1 : 1; bx = ax * sg; bz = az * sg; } }
  return [bx * best, bz * best, best];
}
const mk = (x, z, hx, hz, h) => ({ x, z, hx, hz, c: Math.cos(h), s: Math.sin(h), r: Math.hypot(hx, hz) });
export function boxes(T) { const f = (L + FO - RO) / 2, hz = (L + FO + RO) / 2; const a = mk(T.x + Math.sin(T.h) * f, T.z - Math.cos(T.h) * f, WID / 2, hz, T.h); if (!T.trailer) return [a]; const k = hitch(T), g = (TF - TB) / 2; return [a, mk(k.x + Math.sin(T.hT) * g, k.z - Math.cos(T.hT) * g, 1.25, (TF + TB) / 2, T.hT)]; }
/** 静止物と柵に当てる。戻り: 衝撃の強さ(m/s) */
export function collide(T, extra) {
  let imp = 0, who = null; const bs = boxes(T);
  const push = (b, i, px, pz, o) => {
    const l = Math.hypot(px, pz) || 1, nx = px / l, nz = pz / l, fx = Math.sin(i ? T.hT : T.h) * T.v, fz = -Math.cos(i ? T.hT : T.h) * T.v, vn = fx * nx + fz * nz;
    if (vn < 0) { const e = -vn; if (e > imp) { imp = e; who = o; } const f = 1 - Math.min(1, e / (Math.abs(T.v) + .01)); T.v *= o && o.soft ? .985 : Math.max(0, f * .92 + .06); if (Math.abs(T.v) < .15) T.v = 0; T.jolt = Math.min(1, T.jolt + e * .12); }
    if (i === 0) { T.x += px; T.z += pz; const s = (o.cx - T.x) * Math.cos(T.h) + (o.cz - T.z) * Math.sin(T.h); if (Math.abs(T.v) > 1) T.h += clamp(-s * .002, -.01, .01); }
    else { const r = px * Math.cos(T.hT) + pz * Math.sin(T.hT), along = px * Math.sin(T.hT) - pz * Math.cos(T.hT); T.hT -= r / TL * 1.1; T.x += Math.sin(T.h) * along; T.z -= Math.cos(T.h) * along; T.x += px * .25; T.z += pz * .25; }
  };
  bs.forEach((b, i) => {
    const seen = new Set(), R = b.r; for (let a = Math.floor((b.x - R) / CG); a <= Math.floor((b.x + R) / CG); a++) for (let q = Math.floor((b.z - R) / CG); q <= Math.floor((b.z + R) / CG); q++) { const l = cells.get(a * 4096 + q); if (l) for (const c of l) if (!seen.has(c) && !c.off) { seen.add(c); if (T.y > c.y1 || T.y < c.y0) continue; const m = obb(c, b); if (m) { push(b, i, m[0], m[1], { cx: c.x, cz: c.z, c }); b.x += m[0]; b.z += m[1]; } } }
    if (extra) for (const c of extra) { const m = obb(c, b); if (m) { push(b, i, m[0], m[1], { cx: c.x, cz: c.z, car: c.car }); b.x += m[0]; b.z += m[1]; } }
    // 柵
    for (const [u, w] of [[-1, 1], [1, 1], [-1, -1], [1, -1], [-1, 0], [1, 0]]) { const x = b.x + b.c * b.hx * u + b.s * b.hz * w, z = b.z + b.s * b.hx * u - b.c * b.hz * w; const n = nearest(x, z, T.y); if (!n || !n.r.RL) continue; const A = n.lat > 0 ? n.r.RR : n.r.RL; const lim = n.r.hw + .15, al = Math.abs(n.lat); if (A[n.i] && al > lim && al < lim + 2.6 && Math.abs(n.r.Y[n.i] - T.y) < 4) { const e = al - lim, sg = -Math.sign(n.lat), nx = -n.r.TZ[n.i] * sg, nz = n.r.TX[n.i] * sg; push(b, i, nx * e, nz * e, { cx: x, cz: z, soft: 1, rail: 1 }); b.x += nx * e; b.z += nz * e; } 
      if (n.r.md === undefined && n.r.rt.md) { const lim2 = .55, al2 = Math.abs(n.lat); const side = i === 0 ? Math.sign(n.lat) : Math.sign(n.lat); const cen = nearest(b.x, b.z, T.y); if (cen && cen.r === n.r && n.s > (NODES_TRIM(n.r, 0)) && n.s < n.r.len - NODES_TRIM(n.r, 1)) { const cs = Math.sign(cen.lat); const pen = lim2 - n.lat * cs; if (pen > 0 && pen < 2.2) { const nx = -n.r.TZ[n.i] * cs, nz = n.r.TX[n.i] * cs; push(b, i, nx * pen, nz * pen, { cx: x, cz: z, soft: 1, rail: 1 }); b.x += nx * pen; b.z += nz * pen; } } } }
  });
  return { imp, who };
}
const NODES_TRIM = (r, e) => (e ? r.trimB : r.trimA) + 6;
