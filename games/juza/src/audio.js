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
    case 'hmg': if (!gate(id, 45)) return; noise(t, .1, 1300 * pitch, .7, .55 * vol, 'bandpass', sfxG, .25); noise(t, .18, 220, 1, .6 * vol, 'lowpass'); tone(t, 120 * pitch, 45, .1, 'square', .16 * vol); break;
    case 'aa': if (!gate(id, 40)) return; noise(t, .07, 2000 * pitch, .8, .4 * vol, 'bandpass', sfxG, .2); tone(t, 180, 60, .07, 'square', .1 * vol); break;
    case 'cannon': if (!gate(id, 60)) return; noise(t, .22, 700 * pitch, .7, .65 * vol, 'bandpass', sfxG, .4); tone(t, 90 * pitch, 35, .22, 'sawtooth', .28 * vol); break;
    case 'at': noise(t, .5, 500, .6, .9 * vol, 'lowpass', sfxG, .8); tone(t, 70, 25, .5, 'sawtooth', .5 * vol); noise(t, .12, 3500, .5, .4 * vol); break;
    case 'mortar': noise(t, .25, 400, .8, .5 * vol, 'lowpass', sfxG, .5); tone(t, 160, 60, .2, 'triangle', .35 * vol); tone(t + .05, 900, 500, .12, 'sine', .06 * vol); break;
    case 'rocket': if (!gate(id, 50)) return; noise(t, .45, 1500, .5, .35 * vol, 'bandpass', sfxG, .3); noise(t, .1, 300, 1, .3 * vol, 'lowpass'); break;
    case 'flame': if (!gate(id, 80)) return; noise(t, .3, 600, .4, .3 * vol, 'lowpass'); break;
    case 'tank': if (!gate(id, 80)) return; noise(t, .5, 380, .6, .7 * vol, 'lowpass', sfxG, .8); tone(t, 60, 25, .5, 'sawtooth', .35 * vol); break;
    case 'arty': if (!gate(id, 120)) return; noise(t, .8, 200, .7, .6 * vol, 'lowpass', sfxG, 1); tone(t + .3, 1400, 500, 1.6, 'sine', .05 * vol); break;
    case 'rpg': if (!gate(id, 70)) return; noise(t, .4, 1200, .6, .3 * vol, 'bandpass', sfxG, .3); break;
    case 'eshot': if (!gate(id, 70)) return; noise(t, .06, 2400 * pitch, 1, .18 * vol); tone(t, 300 * pitch, 120, .05, 'square', .04 * vol); break;
    case 'boom': if (!gate(id, 50)) return; noise(t, .8 * pitch, 260, .6, .85 * vol, 'lowpass', sfxG, .7); tone(t, 80, 28, .6, 'sine', .7 * vol); noise(t, .25, 2200, .5, .2 * vol); break;
    case 'bigboom': noise(t, 1.6, 160, .6, 1 * vol, 'lowpass', sfxG, 1); tone(t, 60, 20, 1.2, 'sine', .9 * vol); noise(t, .4, 1800, .5, .35 * vol); break;
    case 'smallboom': if (!gate(id, 45)) return; noise(t, .35, 500, .7, .5 * vol, 'lowpass', sfxG, .4); tone(t, 140, 40, .3, 'sine', .4 * vol); break;
    case 'pop': if (!gate(id, 45)) return; noise(t, .12, 900, .8, .3 * vol, 'lowpass'); break;
    case 'hit': if (!gate(id, 40)) return; noise(t, .04, 3200 * pitch, 1.5, .15 * vol); break;
    case 'ping': if (!gate(id, 70)) return; tone(t, 2600 * pitch, 1900, .18, 'sine', .14 * vol, sfxG, .4); tone(t, 3900, 3000, .1, 'sine', .05 * vol); break;
    case 'kill': if (!gate(id, 60)) return; noise(t, .1, 800 * pitch, 1, .15 * vol); break;
    case 'wall': if (!gate(id, 90)) return; noise(t, .25, 300, .8, .4 * vol, 'lowpass'); tone(t, 90, 50, .2, 'sine', .25 * vol); break;
    case 'load': tone(t, 220 * pitch, 160, .06, 'square', .12 * vol); noise(t + .05, .08, 1800, 2, .3 * vol); tone(t + .1, 500 * pitch, 400, .05, 'square', .08 * vol); break;
    case 'reload': noise(t, .06, 2500, 2, .2 * vol); tone(t + .06, 350, 300, .05, 'square', .06 * vol); break;
    case 'merge': { const f = 330 * Math.pow(2, (pitch - 1) / 5); noise(t, .1, 1500, 1.5, .3 * vol); tone(t, f, f, .12, 'square', .1 * vol); tone(t + .07, f * 1.5, f * 1.5, .2, 'triangle', .16 * vol, sfxG, .5); if (pitch >= 6) tone(t + .14, f * 2, f * 2, .35, 'triangle', .14 * vol, sfxG, .8); break; }
    case 'crate': if (!gate(id, 80)) return; noise(t, .07, 700, 1.2, .2 * vol, 'lowpass'); tone(t, 140, 90, .07, 'square', .06 * vol); break;
    case 'pick': tone(t, 700, 900, .04, 'square', .05 * vol); break;
    case 'build': noise(t, .3, 400, .7, .4 * vol, 'lowpass'); [220, 330, 440].forEach((f, i) => tone(t + .1 + i * .07, f, f, .2, 'square', .08 * vol)); break;
    case 'up': [440, 554, 659, 880].forEach((f, i) => tone(t + i * .06, f, f, .25, 'triangle', .14 * vol, sfxG, .5)); break;
    case 'cash': if (!gate(id, 60)) return; tone(t, 1600, 1600, .05, 'square', .03 * vol); tone(t + .04, 2200, 2200, .07, 'square', .03 * vol); break;
    case 'deny': tone(t, 180, 140, .15, 'square', .1 * vol); break;
    case 'ui': tone(t, 900, 900, .04, 'square', .05 * vol); break;
    case 'horn': tone(t, 233, 233, 1.1, 'sawtooth', .16 * vol, sfxG, .9); tone(t, 349, 349, 1.1, 'sawtooth', .1 * vol, sfxG, .9); break;
    case 'door': noise(t, .2, 500, 1, .3 * vol, 'lowpass'); break;
    case 'fever': [392, 523, 659, 784, 1046].forEach((f, i) => tone(t + i * .05, f, f, .5, 'sawtooth', .08 * vol, sfxG, .8)); noise(t, .6, 800, .5, .3 * vol, 'bandpass', sfxG, .6); break;
    case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(t + i * .12, f, f, .6, 'triangle', .15 * vol, sfxG, .8)); break;
    case 'lose': [392, 349, 311, 262, 196].forEach((f, i) => tone(t + i * .22, f, f * .98, .8, 'sawtooth', .1 * vol, sfxG, .9)); break;
    case 'whistle': tone(t, 1800, 500, 1.2, 'sine', .08 * vol, sfxG, .5); break;
    case 'jet': noise(t, 2.4, 900, .4, .5 * vol, 'bandpass', sfxG, .8); tone(t, 300, 120, 2.2, 'sawtooth', .08 * vol, sfxG, .8); break;
    case 'alarm': [0, .3, .6].forEach(k => tone(t + k, 880, 660, .25, 'square', .08 * vol)); break;
    case 'boss': tone(t, 70, 40, 1.8, 'sawtooth', .45 * vol, sfxG, .9); noise(t, 1.6, 200, .8, .5 * vol, 'lowpass', sfxG, .8); break;
  }
}
// ---- 音楽: ステージ毎の和音進行 + 転送門で太鼓 ----
const SCALES = [
  [0, 2, 3, 7, 8], [0, 3, 5, 7, 10], [0, 1, 5, 7, 8], [0, 2, 3, 7, 10],
];
const ROOTS = [43, 45, 40, 38];
let mus = { on: false, next: 0, step: 0, theme: 0, intense: 0, timer: null };
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
export function musicStart(theme) { if (!ac) return; mus.theme = theme; mus.step = 0; mus.next = T() + .1; if (!mus.on) { mus.on = true; mus.timer = setInterval(musTick, 60); } }
export function musicStop() { mus.on = false; clearInterval(mus.timer); }
export function musicIntensity(v) { mus.intense = v; }
function musTick() {
  if (!ac || !mus.on) return;
  const bpm = 92 + mus.intense * 24, beat = 60 / bpm / 2;
  while (mus.next < T() + .25) {
    const t = mus.next, s = mus.step, sc = SCALES[mus.theme % 4], root = ROOTS[mus.theme % 4];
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
