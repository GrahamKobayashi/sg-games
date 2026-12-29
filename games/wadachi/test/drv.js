// 経路どおりに運転する試験用の運転手
import { at, laneLat, NODES } from '../src/geo.js';
import { turnPath, armOf, turnType, signal } from '../src/traffic.js';
import { clamp, wrap } from '../src/util.js';
import { headOf } from '../src/geo.js';
export function makePath(legs) { const P = []; legs.forEach((l, i) => { const { r, dir } = l; let a = l.s0, b = l.s1; if (i > 0) a = dir > 0 ? r.trimA : r.len - r.trimB; if (i < legs.length - 1) b = dir > 0 ? r.len - r.trimB : r.trimA; for (let s = a; dir > 0 ? s <= b : s >= b; s += dir * 4) { const p = at(r, s), q = laneLat(r, dir, 0); P.push({ x: p.x - p.tz * q, z: p.z + p.tx * q, k: Math.abs(p.k), lim: r.lim }); }
  if (i < legs.length - 1) { const o = legs[i + 1], n = NODES[dir > 0 ? r.b : r.a], arm = armOf(n, r, dir > 0 ? 1 : 0), out = armOf(n, o.r, o.dir > 0 ? 0 : 1); const t = turnType(arm, out); P[P.length - 1].stop = { n, arm }; for (const q of turnPath(n, arm, 0, out, 0).pts.slice(1, -1)) P.push({ x: q[0], z: q[1], k: t === 0 ? .002 : .075, lim: r.lim }); } }); return P; }
export class Driver { constructor(legs) { this.P = makePath(legs); this.i = 0; this.done = false; }
  drive(T, gapFn) { const P = this.P; const fx = T.x + Math.sin(T.h) * 3.8, fz = T.z - Math.cos(T.h) * 3.8; let bi = this.i, bd = 1e9; for (let k = this.i; k < Math.min(P.length, this.i + 14); k++) { const d = Math.hypot(P[k].x - fx, P[k].z - fz); if (d < bd) { bd = d; bi = k; } } this.i = bi; this.err = bd; const la = 4 + Math.abs(T.v) * .75; let j = bi, acc = 0; while (j < P.length - 1 && acc < la) { acc += Math.hypot(P[j + 1].x - P[j].x, P[j + 1].z - P[j].z); j++; }
    const g = P[j], dx = g.x - T.x, dz = g.z - T.z, a = wrap(headOf(dx, dz) - T.h), D = Math.hypot(dx, dz); const steer = clamp(Math.atan2(2 * 3.8 * Math.sin(a), D) * (1 + T.v * T.v * .0006) / .82, -1, 1);
    let vt = 90 / 3.6; for (let k = bi, s = 0; k < P.length - 1 && s < 160; k++) { const p = P[k]; const vk = Math.min(p.lim / 3.6 * .97, p.k > .003 ? Math.sqrt(2.1 / p.k) : 99); vt = Math.min(vt, Math.sqrt(vk * vk + 2 * .9 * Math.max(0, s - 3))); if (p.stop && s > 1 && signal(p.stop.n, p.stop.arm) !== 'g' && !(signal(p.stop.n, p.stop.arm) === 'y' && s < 12)) vt = Math.min(vt, Math.sqrt(2 * 1.3 * Math.max(0, s - 5))); s += Math.hypot(P[k + 1].x - p.x, P[k + 1].z - p.z); }
    const rem = (P.length - 1 - bi) * 4; vt = Math.min(vt, Math.sqrt(2 * 1 * Math.max(0, rem - 4))); if (rem < 6) this.done = true; if (gapFn) vt = Math.min(vt, gapFn());
    const e = vt - T.v; return { steer, thr: clamp(e * .5, 0, 1), brk: e < -.4 ? clamp(-e * .22, 0, 1) : (vt < .3 ? .4 : 0), clutch: 0 }; } }
