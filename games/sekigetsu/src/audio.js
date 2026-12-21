// 音: すべて合成
import { P } from './state.js';
export const AU = { ctx: null, vol: .8, master: null, nb: null, amb: null };
export function initAudio() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const c = AU.ctx; AU.master = c.createGain(); AU.master.gain.value = AU.vol; AU.master.connect(c.destination);
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; AU.master.disconnect(); AU.master.connect(comp); comp.connect(c.destination);
  const n = c.sampleRate * 2; AU.nb = c.createBuffer(1, n, c.sampleRate); const d = AU.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  // 環境音 (風・虫・赤い月の唸り)
  const src = c.createBufferSource(); src.buffer = AU.nb; src.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; const g = c.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(AU.master); src.start();
  const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 41; const of = c.createBiquadFilter(); of.type = 'lowpass'; of.frequency.value = 160; const og = c.createGain(); og.gain.value = 0; o.connect(of); of.connect(og); og.connect(AU.master); o.start();
  const cr = c.createBufferSource(); cr.buffer = AU.nb; cr.loop = true; const cf = c.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 4800; cf.Q.value = 18; const cg = c.createGain(); cg.gain.value = 0; const lfo = c.createOscillator(); lfo.frequency.value = 7; const lg = c.createGain(); lg.gain.value = 0; lfo.connect(lg); lg.connect(cg.gain); cr.connect(cf); cf.connect(cg); cg.connect(AU.master); cr.start(); lfo.start();
  AU.amb = { g, f, og, cg, lg };
}
export function setVol(v) { AU.vol = v; if (AU.master) AU.master.gain.value = v; }
export function ambience(wind, night, blood) { if (!AU.amb) return; const t = AU.ctx.currentTime; AU.amb.g.gain.setTargetAtTime(.05 + wind * .08, t, .5); AU.amb.f.frequency.setTargetAtTime(300 + wind * 500, t, .5); AU.amb.og.gain.setTargetAtTime(blood ? .07 : 0, t, 2); AU.amb.cg.gain.setTargetAtTime(night && !blood ? .012 : 0, t, 2); AU.amb.lg.gain.setTargetAtTime(night && !blood ? .012 : 0, t, 2); }
function out(pos, vol) {
  const c = AU.ctx; const g = c.createGain(); g.gain.value = vol;
  if (pos) { const dx = pos.x - P.x, dz = pos.z - P.z, d = Math.hypot(dx, dz, (pos.y || P.y) - P.y); const att = 1 / (1 + d * d * .01); g.gain.value = vol * att; if (c.createStereoPanner) { const p = c.createStereoPanner(); const ang = Math.atan2(dx, -dz) + P.yaw; p.pan.value = Math.max(-1, Math.min(1, Math.sin(ang) * Math.min(1, d / 4))); g.connect(p); p.connect(AU.master); if (att < .01) return null; return g; } }
  g.connect(AU.master); return g;
}
function noise(dst, t0, dur, f0, f1, type = 'lowpass', q = 1, v0 = 1, curve = 'exp') {
  const c = AU.ctx; const s = c.createBufferSource(); s.buffer = AU.nb; s.playbackRate.value = 1; const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); const g = c.createGain(); g.gain.setValueAtTime(v0, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur); s.connect(f); f.connect(g); g.connect(dst); s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + .05);
}
function tone(dst, t0, dur, f0, f1, type = 'sine', v0 = 1) { const c = AU.ctx; const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); const g = c.createGain(); g.gain.setValueAtTime(v0, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur); o.connect(g); g.connect(dst); o.start(t0); o.stop(t0 + dur + .05); }
const last = {};
export function sfx(k, pos, o = {}) {
  if (!AU.ctx || AU.ctx.state !== 'running') return; const c = AU.ctx, t = c.currentTime;
  // 同じ音の重なりを抑える
  const lim = { step: .08, groan: .25, zhitblock: .07, zhitmetal: .07, hitflesh: .03, gun: .02, dog: .3 }[k] || 0; if (lim) { if (last[k] && t - last[k] < lim) return; last[k] = t; }
  let d;
  switch (k) {
    case 'step': d = out(null, o.soft ? .05 : .12); noise(d, t, .09, o.mat === 'stone' || o.mat === 'metal' ? 1800 : 700, 200, 'lowpass', 1, 1); break;
    case 'jump': d = out(null, .08); noise(d, t, .12, 500, 200); break;
    case 'swing': d = out(null, .12); noise(d, t, .16, 900, 3000, 'bandpass', 2); break;
    case 'hitblock': d = out(null, .35); if (o.mat === 'wood') { tone(d, t, .12, 180, 90, 'triangle'); noise(d, t, .1, 1400, 400, 'bandpass', 3); } else if (o.mat === 'stone' || o.mat === 'metal') { noise(d, t, .12, 3000, 800, 'highpass', 1); tone(d, t, .06, o.mat === 'metal' ? 1300 : 600, 300, 'square', .3); } else noise(d, t, .14, 600, 150); break;
    case 'zhitblock': d = out(pos, .5); if (!d) break; tone(d, t, .14, 140, 70, 'triangle'); noise(d, t, .12, 1000, 200, 'lowpass', 1); break;
    case 'zhitmetal': d = out(pos, .5); if (!d) break; tone(d, t, .3, 700, 650, 'square', .2); noise(d, t, .1, 4000, 1000, 'highpass'); break;
    case 'break': d = out(pos, .6); if (!d) break; noise(d, t, .35, o.mat === 'wood' ? 900 : 1600, 120, 'lowpass', 1, 1); tone(d, t, .2, o.mat === 'wood' ? 120 : 200, 50, 'triangle', .5); break;
    case 'collapse': d = out(pos, Math.min(1.2, .5 + (o.n || 1) * .02)); if (!d) break; noise(d, t, 1.4, 600, 40, 'lowpass', 1, 1); tone(d, t, .9, 60, 25, 'sawtooth', .5); break;
    case 'place': d = out(null, .25); tone(d, t, .08, 220, 110, 'triangle'); noise(d, t, .06, 1200, 300); break;
    case 'hammer': d = out(null, .3); tone(d, t, .08, 900, 600, 'square', .3); noise(d, t, .05, 3000, 1000, 'highpass'); break;
    case 'repair': case 'upgrade': d = out(null, .3); tone(d, t, .1, 600, 900, 'triangle'); tone(d, t + .08, .14, 900, 1300, 'triangle', .6); break;
    case 'hitflesh': d = out(null, o.quiet ? .2 : .35); noise(d, t, .12, 500, 100, 'lowpass', 1); tone(d, t, .08, 90, 50, 'sine', .7); break;
    case 'gun': { d = out(null, .8); const big = /rifle|sniper|lmg|hunting/.test(o.id), sg = /shotgun|pump/.test(o.id); noise(d, t, big ? .5 : sg ? .55 : .3, big ? 5000 : 3000, 80, 'lowpass', 1, 1.2); tone(d, t, .12, sg ? 90 : 140, 40, 'square', .6); noise(d, t + .05, big ? 1.2 : .8, 900, 60, 'lowpass', .5, .25); break; }
    case 'dry': d = out(null, .3); tone(d, t, .03, 2000, 1500, 'square', .3); break;
    case 'reload': d = out(null, .25); noise(d, t, .06, 3000, 2000, 'highpass'); noise(d, t + .35, .06, 2500, 1500, 'highpass'); tone(d, t + .7, .05, 800, 500, 'square', .3); break;
    case 'bowdraw': d = out(null, .12); noise(d, t, .4, 300, 900, 'bandpass', 4); break;
    case 'bow': d = out(null, .3); tone(d, t, .12, 180, 90, 'triangle'); noise(d, t, .15, 2500, 600, 'bandpass', 2); break;
    case 'throw': d = out(null, .2); noise(d, t, .2, 800, 2400, 'bandpass', 2); break;
    case 'boom': d = out(pos, 1.4); if (!d) break; noise(d, t, 1.6, 1800, 30, 'lowpass', 1, 1.4); tone(d, t, .7, 70, 25, 'sine', 1); break;
    case 'molotov': d = out(pos, .8); if (!d) break; noise(d, t, .2, 4000, 2000, 'highpass'); noise(d, t + .05, 1.2, 600, 200, 'lowpass', 1, .8); break;
    case 'groan': { d = out(pos, .55); if (!d) break; const f = 70 + Math.random() * 60; const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.setValueAtTime(f, t); o1.frequency.linearRampToValueAtTime(f * (.7 + Math.random() * .3), t + .9); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500 + Math.random() * 300; bp.Q.value = 4; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.6, t + .15); g.gain.exponentialRampToValueAtTime(.001, t + 1); o1.connect(bp); bp.connect(g); g.connect(d); o1.start(t); o1.stop(t + 1.05); break; }
    case 'zwake': d = out(pos, .7); if (!d) break; tone(d, t, .5, 220, 120, 'sawtooth', .5); break;
    case 'scream': d = out(pos, 1.2); if (!d) break; for (let i = 0; i < 3; i++) tone(d, t + i * .05, 1.4, 900 + i * 140, 600, 'sawtooth', .25); noise(d, t, 1.2, 2500, 1200, 'bandpass', 3, .4); break;
    case 'dog': d = out(pos, .6); if (!d) break; tone(d, t, .12, 420, 250, 'sawtooth', .6); tone(d, t + .18, .12, 400, 240, 'sawtooth', .5); break;
    case 'zdie': d = out(pos, .5); if (!d) break; tone(d, t, .6, 110, 50, 'sawtooth', .4); noise(d, t, .3, 600, 100); break;
    case 'animaldie': d = out(pos, .4); if (!d) break; tone(d, t, .3, 500, 200, 'triangle', .5); break;
    case 'spit': d = out(pos, .5); if (!d) break; noise(d, t, .25, 1500, 400, 'bandpass', 2); break;
    case 'hurt': d = out(null, .5); tone(d, t, .2, 160, 80, 'sawtooth', .5); noise(d, t, .15, 900, 200); break;
    case 'eat': d = out(null, .25); for (let i = 0; i < 3; i++) noise(d, t + i * .18, .08, 1500, 500, 'bandpass', 2); break;
    case 'drink': d = out(null, .25); for (let i = 0; i < 4; i++) tone(d, t + i * .14, .08, 300, 200, 'sine', .6); break;
    case 'bandage': d = out(null, .25); noise(d, t, .5, 4000, 2000, 'highpass', 1, .5); break;
    case 'dooropen': case 'doorclose': d = out(pos, .4); if (!d) break; tone(d, t, .25, k === 'dooropen' ? 300 : 180, 120, 'triangle', .5); noise(d, t, .12, 800, 200); break;
    case 'loot': d = out(null, .2); noise(d, t, .25, 1200, 600, 'bandpass', 2); break;
    case 'pickup': d = out(null, .2); tone(d, t, .06, 700, 900, 'triangle', .5); break;
    case 'craft': d = out(null, .25); tone(d, t, .08, 500, 700, 'triangle'); tone(d, t + .1, .1, 700, 1000, 'triangle', .6); break;
    case 'levelup': d = out(null, .35); [523, 659, 784, 1046].forEach((f, i) => tone(d, t + i * .09, .3, f, f, 'triangle', .6)); break;
    case 'click': d = out(null, .12); tone(d, t, .03, 1200, 900, 'square', .2); break;
    case 'brokentool': d = out(null, .4); noise(d, t, .3, 3000, 400, 'bandpass', 2); break;
    case 'siren': d = out(null, .5); for (let i = 0; i < 3; i++) { tone(d, t + i * 2.2, 2, 200, 520, 'sawtooth', .25); } break;
    case 'dawn': d = out(null, .3); [392, 523, 659].forEach((f, i) => tone(d, t + i * .25, 1.2, f, f, 'sine', .5)); break;
    case 'heart': d = out(null, .5); tone(d, t, .12, 60, 40, 'sine', 1); tone(d, t + .2, .12, 55, 40, 'sine', .8); break;
  }
}
