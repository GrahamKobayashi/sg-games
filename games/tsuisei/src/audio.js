// 音: Web Audio で全て合成
let ac = null, master, sfxG, musG, noiseBuf, verb;
export const AU = { vol: .7, mus: .45, muted: false, last: {} };
export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = AU.muted ? 0 : AU.vol; master.connect(ac.destination);
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(master);
  sfxG = ac.createGain(); sfxG.gain.value = .8; sfxG.connect(comp);
  musG = ac.createGain(); musG.gain.value = AU.mus; musG.connect(comp);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // 簡易残響
  verb = ac.createConvolver(); const L = ac.sampleRate * 1.6, ir = ac.createBuffer(2, L, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < L; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3); }
  verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = .22; verb.connect(vg); vg.connect(comp);
}
export function setVol(v, m) { AU.vol = v; AU.mus = m; if (master) { master.gain.value = AU.muted ? 0 : v; musG.gain.value = m; } }
export function setMuted(b) { AU.muted = b; if (master) master.gain.value = b ? 0 : AU.vol; }
const T = () => ac.currentTime;
function env(g, t, a, peak, dec, sus = 0) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(.0001, sus), t + a + dec); }
function noise(t, dur, f, q, peak, type = 'bandpass', dest = sfxG, rev = 0) {
  const s = ac.createBufferSource(); s.buffer = noiseBuf; s.playbackRate.value = .8 + Math.random() * .4;
  const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = ac.createGain(); env(g, t, .002, peak, dur);
  s.connect(fl); fl.connect(g); g.connect(dest); if (rev) { const r = ac.createGain(); r.gain.value = rev; g.connect(r); r.connect(verb); }
  s.start(t, Math.random()); s.stop(t + dur + .05); return fl;
}
function tone(t, f0, f1, dur, type, peak, dest = sfxG, rev = 0) {
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ac.createGain(); env(g, t, .004, peak, dur);
  o.connect(g); g.connect(dest); if (rev) { const r = ac.createGain(); r.gain.value = rev; g.connect(r); r.connect(verb); }
  o.start(t); o.stop(t + dur + .05); return o;
}
// 同じ音の連打を間引く
function gate(id, gap) { const n = performance.now(); if (AU.last[id] && n - AU.last[id] < gap) return false; AU.last[id] = n; return true; }
export function sfx(id, vol = 1, pitch = 1) {
  if (!ac || AU.muted) return;
  const t = T() + .005;
  switch (id) {
    case 'rifle': if (!gate(id, 35)) return; noise(t, .09, 1800 * pitch, .7, .5 * vol); noise(t, .16, 300, 1, .55 * vol, 'lowpass', sfxG, .3); tone(t, 160 * pitch, 50, .1, 'square', .12 * vol); break;
    case 'heavy': noise(t, .25, 900 * pitch, .8, .7 * vol, 'bandpass', sfxG, .5); tone(t, 110 * pitch, 32, .3, 'sawtooth', .3 * vol); break;
    case 'snipe': noise(t, .4, 2400, .6, .7 * vol, 'bandpass', sfxG, .7); tone(t, 220, 40, .45, 'sawtooth', .35 * vol); tone(t + .02, 1900, 600, .25, 'sine', .08 * vol, sfxG, .6); break;
    case 'gl': noise(t, .1, 600, 1, .4 * vol); tone(t, 220, 90, .12, 'triangle', .3 * vol); break;
    case 'boom': if (!gate(id, 45)) return; noise(t, .7 * pitch, 260, .6, .85 * vol, 'lowpass', sfxG, .7); tone(t, 90, 28, .6, 'sine', .7 * vol); noise(t, .25, 2200, .5, .25 * vol); break;
    case 'smallboom': if (!gate(id, 40)) return; noise(t, .35, 500, .7, .5 * vol, 'lowpass', sfxG, .4); tone(t, 140, 40, .3, 'sine', .4 * vol); break;
    case 'slash': if (!gate(id, 40)) return; noise(t, .14, 3500 * pitch, 2, .45 * vol, 'highpass'); tone(t, 900 * pitch, 300, .12, 'sawtooth', .06 * vol); break;
    case 'hit': if (!gate(id, 28)) return; noise(t, .05, 3000 * pitch, 1.5, .22 * vol); tone(t, 700 * pitch, 300, .05, 'square', .05 * vol); break;
    case 'crit': if (!gate(id, 40)) return; tone(t, 1600, 2400, .08, 'square', .09 * vol); noise(t, .08, 5000, 2, .3 * vol, 'highpass'); break;
    case 'kill': if (!gate(id, 50)) return; tone(t, 520 * pitch, 260, .12, 'triangle', .18 * vol); noise(t, .12, 900, 1, .2 * vol); break;
    case 'hurt': if (!gate(id, 120)) return; noise(t, .16, 500, 1, .45 * vol); tone(t, 200, 90, .18, 'sawtooth', .18 * vol); break;
    case 'shield': if (!gate(id, 120)) return; tone(t, 1200, 500, .15, 'sine', .15 * vol); break;
    case 'jump': if (!gate(id, 60)) return; noise(t, .1, 900, 1, .12 * vol); break;
    case 'land': if (!gate(id, 120)) return; noise(t, .08, 300, 1, .2 * vol, 'lowpass'); break;
    case 'step': noise(t, .04, 600 + Math.random() * 200, 2, .05 * vol); break;
    case 'gold': if (!gate(id, 40)) return; tone(t, 1800 * pitch, 1800 * pitch, .06, 'square', .04 * vol); tone(t + .05, 2400 * pitch, 2400 * pitch, .08, 'square', .035 * vol); break;
    case 'chest': tone(t, 300, 300, .1, 'square', .1 * vol); noise(t, .25, 1200, 1, .25 * vol); tone(t + .1, 600, 900, .3, 'triangle', .2 * vol, sfxG, .5); break;
    case 'item': [660, 880, 1320].forEach((f, i) => tone(t + i * .06, f * pitch, f * pitch, .25, 'triangle', .14 * vol, sfxG, .5)); break;
    case 'rare': [523, 659, 784, 1046, 1318].forEach((f, i) => tone(t + i * .07, f, f, .5, 'triangle', .16 * vol, sfxG, .8)); break;
    case 'level': [440, 554, 659, 880].forEach((f, i) => tone(t + i * .08, f, f, .4, 'sine', .18 * vol, sfxG, .7)); break;
    case 'deny': tone(t, 180, 140, .15, 'square', .1 * vol); break;
    case 'ui': tone(t, 900, 900, .04, 'square', .05 * vol); break;
    case 'tp': tone(t, 80, 160, 2.5, 'sawtooth', .25 * vol, sfxG, .9); tone(t, 120, 240, 2.5, 'sine', .3 * vol, sfxG, .9); noise(t, 2.5, 400, 3, .2 * vol, 'bandpass', sfxG, .8); break;
    case 'tpdone': [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(t + i * .09, f, f, 1.2, 'triangle', .14 * vol, sfxG, .9)); break;
    case 'boss': tone(t, 70, 40, 1.8, 'sawtooth', .45 * vol, sfxG, .9); noise(t, 1.6, 200, .8, .5 * vol, 'lowpass', sfxG, .8); break;
    case 'roar': if (!gate(id, 400)) return; tone(t, 140 * pitch, 60, .7, 'sawtooth', .25 * vol, sfxG, .6); noise(t, .6, 500 * pitch, 1, .3 * vol, 'bandpass', sfxG, .5); break;
    case 'eshot': if (!gate(id, 60)) return; tone(t, 700 * pitch, 300, .15, 'sine', .1 * vol); noise(t, .1, 1500, 2, .08 * vol); break;
    case 'laser': tone(t, 300, 1200, .6, 'sawtooth', .18 * vol, sfxG, .6); break;
    case 'charge': tone(t, 200, 900, .8 * pitch, 'sine', .12 * vol); break;
    case 'zap': if (!gate(id, 50)) return; noise(t, .15, 4000, 4, .3 * vol, 'bandpass', sfxG, .3); tone(t, 1800, 400, .12, 'square', .06 * vol); break;
    case 'fire': if (!gate(id, 90)) return; noise(t, .3, 700, .5, .2 * vol, 'lowpass'); break;
    case 'ice': if (!gate(id, 90)) return; tone(t, 2400, 1200, .25, 'sine', .12 * vol, sfxG, .6); noise(t, .2, 6000, 3, .15 * vol, 'highpass'); break;
    case 'heal': if (!gate(id, 200)) return; tone(t, 520, 780, .3, 'sine', .12 * vol, sfxG, .5); break;
    case 'missile': if (!gate(id, 40)) return; noise(t, .3, 1400, .6, .2 * vol, 'bandpass', sfxG, .2); break;
    case 'shrine': [392, 494, 587, 784].forEach((f, i) => tone(t + i * .1, f, f, .8, 'sine', .15 * vol, sfxG, 1)); break;
    case 'death': tone(t, 300, 60, 1.6, 'sawtooth', .3 * vol, sfxG, .9); noise(t, 1.4, 300, 1, .4 * vol, 'lowpass', sfxG, .8); break;
    case 'dash': noise(t, .2, 1200, .6, .3 * vol, 'bandpass', sfxG, .2); break;
    case 'equip': tone(t, 400, 1200, .25, 'square', .1 * vol, sfxG, .4); break;
    case 'drone': tone(t, 600, 900, .2, 'square', .06 * vol); break;
  }
}
// ---- 音楽: ステージ毎の和音進行 + 転送門で太鼓 ----
const SCALES = [
  [0, 3, 5, 7, 10], [0, 2, 3, 7, 8], [0, 2, 5, 7, 9], [0, 1, 5, 7, 8], [0, 2, 4, 7, 9], [0, 1, 3, 6, 8],
];
const ROOTS = [45, 43, 47, 40, 48, 38];
let mus = { on: false, next: 0, step: 0, theme: 0, intense: 0, timer: null };
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
export function musicStart(theme) { if (!ac) return; mus.theme = theme; mus.step = 0; mus.next = T() + .1; if (!mus.on) { mus.on = true; mus.timer = setInterval(musTick, 60); } }
export function musicStop() { mus.on = false; clearInterval(mus.timer); }
export function musicIntensity(v) { mus.intense = v; }
function musTick() {
  if (!ac || !mus.on) return;
  const bpm = 92 + mus.intense * 24, beat = 60 / bpm / 2;
  while (mus.next < T() + .25) {
    const t = mus.next, s = mus.step, sc = SCALES[mus.theme % 6], root = ROOTS[mus.theme % 6];
    const bar = Math.floor(s / 16), chordShift = [0, 5, 3, 7][bar % 4] % 12;
    if (s % 16 === 0) { // パッド
      for (const k of [0, 2, 4]) { const m = root + 12 + sc[(k + (bar % 4)) % 5] + (k === 4 ? 12 : 0); padNote(t, mtof(m), beat * 16); }
      padNote(t, mtof(root - 12 + chordShift), beat * 16, 'triangle', .1);
    }
    // アルペジオ
    if (s % 2 === 0 && Math.random() < .55 + mus.intense * .3) {
      const deg = sc[(s * 3 + bar) % 5], oct = (s % 8 < 4) ? 24 : 36;
      pluck(t, mtof(root + oct + deg), .07 + mus.intense * .03);
    }
    if (mus.intense > .2) {
      if (s % 4 === 0) kick(t, .5 * mus.intense + .2);
      if (s % 8 === 4) snare(t, .25 * mus.intense);
      if (s % 2 === 1 && mus.intense > .6) hat(t, .06);
    } else if (s % 16 === 0) kick(t, .15);
    mus.step++; mus.next += beat;
  }
}
function padNote(t, f, dur, type = 'sawtooth', pk = .05) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(); o.type = type; o2.type = type; o.frequency.value = f; o2.frequency.value = f * 1.006;
  const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 700 + mus.intense * 900; fl.Q.value = .5;
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + dur * .3); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(musG); const r = ac.createGain(); r.gain.value = .5; g.connect(r); r.connect(verb);
  o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1);
}
function pluck(t, f, pk) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f; const g = ac.createGain(); env(g, t, .003, pk, .5); o.connect(g); g.connect(musG); const r = ac.createGain(); r.gain.value = .6; g.connect(r); r.connect(verb); o.start(t); o.stop(t + .6); }
function kick(t, pk) { const o = ac.createOscillator(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + .15); const g = ac.createGain(); env(g, t, .002, pk, .25); o.connect(g); g.connect(musG); o.start(t); o.stop(t + .3); }
function snare(t, pk) { const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500; const g = ac.createGain(); env(g, t, .002, pk, .18); s.connect(f); f.connect(g); g.connect(musG); s.start(t, Math.random()); s.stop(t + .25); }
function hat(t, pk) { const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = ac.createGain(); env(g, t, .001, pk, .05); s.connect(f); f.connect(g); g.connect(musG); s.start(t, Math.random()); s.stop(t + .08); }
