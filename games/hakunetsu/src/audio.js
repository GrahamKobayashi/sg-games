// 合成音: 機体の唸り・砲声・地上の爆発・無線
export const AU = { ctx: null, vol: .8, master: null, eng: null, aim: { x: 0, z: 0 } };
let noise = null;
export function initAudio() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const c = AU.ctx; AU.master = c.createGain(); AU.master.gain.value = AU.vol;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; AU.master.connect(comp); comp.connect(c.destination);
  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = w * .5 + b * 3; }
}
export function setVol(v) { AU.vol = v; if (AU.master) AU.master.gain.value = v; }
function nz(t0, dur, f, q, g, type = 'bandpass', f1) {
  const c = AU.ctx, s = c.createBufferSource(); s.buffer = noise; s.playbackRate.value = .6 + Math.random() * .8;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t0 + dur); fl.Q.value = q;
  const ga = c.createGain(); ga.gain.setValueAtTime(g, t0); ga.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  s.connect(fl); fl.connect(ga); ga.connect(AU.master); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
}
function osc(t0, dur, f, f1, g, type = 'sine') {
  const c = AU.ctx, o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const ga = c.createGain(); ga.gain.setValueAtTime(g, t0); ga.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  o.connect(ga); ga.connect(AU.master); o.start(t0); o.stop(t0 + dur + .05);
}
let last = {};
export function sfx(name, x, z, v = 1) {
  const c = AU.ctx; if (!c || c.state !== 'running') return;
  const now = c.currentTime;
  let att = 1, delay = 0;
  if (x !== undefined) { const d = Math.hypot(x - AU.aim.x, z - AU.aim.z); att = 1 / (1 + d / 60); delay = .25 + d / 900; }
  const g = v * att; if (g < .02) return;
  const lim = { rifle: .03, boom: .04, g25: .035, pop: .05 }[name] || 0;
  if (lim && now - (last[name] || 0) < lim) return; last[name] = now;
  const t = now + delay;
  switch (name) {
    case 'g25': nz(now, .07, 700, 1.2, .32 * v, 'bandpass'); osc(now, .05, 120, 60, .2 * v, 'square'); break;
    case 'c40': osc(now, .25, 110, 45, .7 * v); nz(now, .18, 400, .8, .5 * v, 'lowpass'); break;
    case 'h105': osc(now, .7, 70, 28, 1 * v); nz(now, .9, 300, .6, .9 * v, 'lowpass', 80); nz(now, .12, 2200, .7, .3 * v); break;
    case 'c30': nz(now, .06, 1300, 1.5, .3 * v); osc(now, .08, 200, 90, .25 * v, 'square'); break;
    case 'rkt': nz(now, .6, 900, .7, .35 * v, 'bandpass', 2500); break;
    case 'msl': nz(now, 1.2, 500, .5, .35 * v, 'bandpass', 1800); osc(now, .4, 600, 900, .05 * v, 'square'); break;
    case 'reload': osc(now, .05, 900, 700, .08 * v, 'square'); osc(now + .18, .06, 600, 500, .08 * v, 'square'); break;
    case 'boom': nz(t, .5 + v * .8, 200 + 300 * (1 - v), .5, .7 * g, 'lowpass', 50); osc(t, .3 + v * .4, 60, 30, .5 * g); break;
    case 'thump': nz(t, .25, 500, .6, .4 * g, 'lowpass', 90); break;
    case 'hit': nz(t, .05, 1600, 1, .12 * g); break;
    case 'rifle': nz(t, .04, 1800, 2, .07 * g); break;
    case 'radio': osc(now, .05, 1400, 0, .05, 'square'); nz(now + .02, .15, 2500, 2, .06); break;
    case 'beep': osc(now, .09, 1050, 0, .09 * v, 'square'); break;
    case 'warn': osc(now, .12, 900, 0, .08, 'square'); osc(now + .16, .12, 900, 0, .08, 'square'); break;
    case 'scream': osc(t, 1.2, 700, 1500, .08 * g, 'sawtooth'); nz(t, 1.1, 1800, 3, .1 * g); break;
    case 'heat': nz(now, .5, 3000, 2, .1, 'highpass'); break;
    case 'click': osc(now, .03, 2000, 0, .06, 'square'); break;
    case 'ui': osc(now, .06, 700, 900, .07, 'triangle'); break;
    case 'win': [523, 659, 784].forEach((f, i) => osc(now + i * .12, .35, f, 0, .1, 'triangle')); break;
    case 'lose': [330, 262, 196].forEach((f, i) => osc(now + i * .18, .5, f, 0, .1, 'triangle')); break;
    case 'chop': nz(t, .06, 300, 1, .3 * g, 'lowpass'); break;
  }
}
// 機体の唸り(常時)
export function engineStart() {
  const c = AU.ctx; if (!c || AU.eng) return;
  const g = c.createGain(); g.gain.value = 0; g.connect(AU.master);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.connect(g);
  const am = c.createGain(); am.gain.value = .6; am.connect(lp);
  const lfo = c.createOscillator(); lfo.frequency.value = 17; const lg = c.createGain(); lg.gain.value = .35; lfo.connect(lg); lg.connect(am.gain); lfo.start();
  const os = [62, 62.7, 124.5].map((f, i) => { const o = c.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; const og = c.createGain(); og.gain.value = i === 2 ? .1 : .18; o.connect(og); og.connect(am); o.start(); return o; });
  const s = c.createBufferSource(); s.buffer = noise; s.loop = true; const nf = c.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 220; const ng = c.createGain(); ng.gain.value = .5; s.connect(nf); nf.connect(ng); ng.connect(lp); s.start();
  AU.eng = { g, os, lfo, s };
  g.gain.linearRampToValueAtTime(.16, c.currentTime + 2);
}
export function engineStop() { const e = AU.eng; if (!e) return; const c = AU.ctx; e.g.gain.linearRampToValueAtTime(0, c.currentTime + .8); setTimeout(() => { try { e.os.forEach(o => o.stop()); e.lfo.stop(); e.s.stop(); } catch (x) { } }, 1000); AU.eng = null; }
