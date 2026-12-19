'use strict';
// Leafbound music and ambience, synthesized with WebAudio: there are no audio files. sfx() in game.js shares the AudioContext (AC).

const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10] };
// A tune loops 8 bars of 8 steps. key: Hz of scale degree 0. chords: one root degree per bar (bass and arpeggio follow it).
// mel: one token per step: a scale degree (7 is an octave up), '-' holds the note, '.' rests. drum: 0 none, 1 soft, 2 driving. echo: 0..1.
const TUNES = {
  town: { bpm: 104, key: 261.63, scale: 'major', lead: 'triangle', drum: 1, chords: [0, 4, 5, 3, 0, 4, 3, 0],
    mel: '4 - 2 4 7 - 6 5|4 - 1 - 4 - . .|5 - 2 5 7 - 6 5|3 - 5 - 7 - - .|7 - 9 7 8 - 7 6|6 - 4 6 8 - 6 -|5 - 7 5 3 - 5 -|4 - 2 1 0 - - .' },
  meadow: { bpm: 126, key: 196, scale: 'major', lead: 'square', drum: 1, chords: [0, 3, 0, 4, 5, 3, 4, 0],
    mel: '7 9 11 9 14 - 11 -|12 - 14 12 10 - 12 .|11 9 11 14 16 - 14 -|15 - 13 11 15 - - .|16 - 14 12 16 14 12 -|14 - 12 10 14 12 10 -|11 13 15 13 11 13 15 -|14 - 11 9 7 - - .' },
  wood: { bpm: 84, key: 293.66, scale: 'dorian', lead: 'triangle', drum: 0, echo: 0.25, chords: [0, 3, 0, 6, 0, 3, 4, 0],
    mel: '4 - - 2 4 - 7 -|5 - - 3 5 - 7 -|9 - 7 - 4 - - .|8 - 6 - 3 - - .|4 - 7 - 9 - 7 -|5 - 7 - 10 - 7 -|8 - 6 - 4 - 6 -|7 - - - 4 - - .' },
  squall: { bpm: 122, key: 220, scale: 'minor', lead: 'triangle', drum: 2, echo: .23, chords: [0, 0, 5, 3, 0, 6, 4, 4],
    mel: '0 4 7 - 6 - 4 2|0 - . 4 7 8 9 -|10 - 9 7 5 - . 2|3 - 5 6 7 - - .|0 4 7 - 9 7 6 4|6 - 8 7 6 - 4 2|4 - . 7 8 7 6 5|4 - - 2 1 - . .' },
  bilge: { bpm: 74, key: 196, scale: 'dorian', lead: 'sine', drum: 0, echo: .52, chords: [0, 3, 6, 0, 2, 3, 4, 0],
    mel: '7 - - . 4 - 2 .|3 - 5 - 9 - - .|6 - . 2 4 - 3 2|0 - - . . 2 4 -|9 - 7 6 4 - - .|5 - 3 - . 7 9 -|8 - 6 4 1 - 4 6|7 - - - . . . .' },
  lens: { bpm: 106, key: 246.94, scale: 'minor', lead: 'triangle', drum: 1, echo: .36, chords: [0, 4, 5, 2, 3, 0, 4, 0],
    mel: '0 2 4 7 9 - 7 4|1 4 6 8 11 - 8 6|2 5 7 9 12 - 9 7|2 4 6 9 11 - 9 6|3 5 7 10 12 - 10 7|4 7 9 11 14 - 11 9|8 - 6 - 4 6 8 11|7 - 4 - 2 - 0 -' },
  kelp: { bpm: 80, key: 246.94, scale: 'dorian', lead: 'sine', drum: 0, echo: .43, chords: [0, 2, 3, 6, 0, 4, 3, 0],
    mel: '4 - . 7 8 - 9 -|11 - 9 - 7 - - .|5 - . 8 9 - 12 -|11 - 8 - 6 - . .|7 - 4 - . 2 4 -|8 - 11 - 9 - 8 -|5 - 7 9 12 - 11 -|9 - 8 - 7 - - .' },
  cave: { bpm: 72, key: 220, scale: 'minor', lead: 'sine', drum: 0, echo: 0.5, chords: [0, 5, 0, 4, 0, 5, 6, 0],
    mel: '7 - . . 11 - . .|12 - . . 9 - 7 -|11 - 9 - 7 - . .|8 - . . 11 - 13 -|14 - . . 11 - 9 -|12 - 14 - 16 - - .|15 - 13 - 10 - - .|11 - - - 7 - - .' },
  ridge: { bpm: 132, key: 164.81, scale: 'minor', lead: 'square', drum: 2, chords: [0, 5, 2, 6, 0, 5, 6, 0],
    mel: '11 - 11 14 16 - 14 -|16 - 14 12 14 - 11 -|16 - 13 16 18 - 16 -|15 - 13 15 17 - 15 -|14 - 16 18 16 - 14 -|16 - 14 12 14 16 19 -|17 - 15 17 20 - 17 15|18 - 16 14 14 - - .' },
  boss: { bpm: 152, key: 146.83, scale: 'minor', lead: 'square', drum: 2, chords: [0, 0, 5, 6, 0, 0, 5, 4],
    mel: '7 7 14 7 13 7 12 7|11 7 12 7 11 7 9 -|12 12 14 12 16 12 14 12|13 13 15 13 17 13 15 -|14 - 16 14 18 - 16 14|16 - 14 16 18 - - .|19 - 18 16 14 - 16 -|15 - 13 11 15 - 18 -' },
};
const MAP_TUNE = { bell: 'town', amber: 'wood', moon: 'cave', town: 'town', meadow: 'meadow', wood: 'wood', cave: 'cave', depths: 'boss', ridge: 'ridge', peak: 'boss' };
// Ambience per map theme. air: [filter Hz, volume] of a steady noise bed (breeze, wind, rain). ev: [sound, mean seconds between].
const AMBIENT = {
  bell: { air: [450, 0.018], ev: ['cricket', 4] }, amber: { air: [520, 0.04], ev: ['bird', 4] }, moon: { air: [350, 0.03], ev: ['drip', 2.5] },
  town: { air: [500, 0.02], ev: ['bird', 5] }, meadow: { air: [600, 0.025], ev: ['bird', 3.5] }, wood: { air: [400, 0.02], ev: ['cricket', 2.5] },
  grove: { air: [420, 0.02], ev: ['bird', 3] }, belfry: { air: [180, 0.035], ev: ['drip', 1.8] }, glass: { air: [900, 0.07], ev: ['gust', 7] }, pass: { air: [700, 0.06], ev: ['gust', 9] },
  cave: { air: [160, 0.03], ev: ['drip', 3] }, depths: { air: [140, 0.04], ev: ['drip', 2] }, ridge: { air: [520, 0.09], ev: ['gust', 6] }, peak: { air: [2400, 0.07], ev: ['thunder', 11] },
};
AMBIENT.coast = { air: [480, 0.04], ev: ['gust', 8] };
AMBIENT.hearth = AMBIENT.pass;
AMBIENT.watch = AMBIENT.meadow;
AMBIENT.vein = AMBIENT.depths;
AMBIENT.tidewell = { air: [130, 0.045], ev: ['drip', 1.6] };
AMBIENT.foundryWarm = { air: [210, 0.045], ev: ['gust', 8] };
AMBIENT.foundryCold = { air: [680, 0.05], ev: ['drip', 2.4] };
AMBIENT.foundryHall = { air: [260, 0.05], ev: ['gust', 7] };
const MU = { id: null, step: 0, next: 0, evAt: 0, bus: null };

function audioOn() { // browsers only allow sound after a key press or a click
  if (typeof AudioContext === 'undefined') return;
  try { AC = AC || new AudioContext(); if (AC.state === 'suspended') AC.resume(); } catch { /* audio is optional */ }
}
function audioBus() { // music and ambience share one output: master volume, a soft low-pass, and an echo send
  if (MU.bus) return;
  const lp = AC.createBiquadFilter(), dl = AC.createDelay(1), fb = AC.createGain(), n = AC.sampleRate * 2, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  MU.bus = AC.createGain(); MU.wet = AC.createGain(); MU.wet.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 3200; dl.delayTime.value = 0.34; fb.gain.value = 0.35;
  MU.bus.connect(lp); lp.connect(AC.destination); MU.bus.connect(MU.wet); MU.wet.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(lp);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  MU.noise = buf;
  const air = AC.createBufferSource(); MU.airF = AC.createBiquadFilter(); MU.airG = AC.createGain(); MU.airG.gain.value = 0; MU.airF.type = 'bandpass'; MU.airF.Q.value = 0.7;
  air.buffer = buf; air.loop = true; air.connect(MU.airF); MU.airF.connect(MU.airG); MU.airG.connect(MU.bus); air.start();
}
function voice(type, f, t, dur, vol, slide) { // one note with a soft attack and release
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(vol * 0.45, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(MU.bus); o.start(t); o.stop(t + dur + 0.02);
}
function hiss(kind, f, t, dur, vol) { // a burst of filtered noise: drums, thunder, gusts
  const s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = MU.noise; q.type = kind; q.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(q); q.connect(g); g.connect(MU.bus); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
function playStep(T, mel, i, t, sp) { // sp: seconds per step
  const sc = SCALES[T.scale], hz = d => T.key * 2 ** ((sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)) / 12), fold = (f, hi) => { while (f > hi) f /= 2; return f; };
  const beat = i % 8, root = T.chords[(i >> 3) % T.chords.length], tok = mel[i];
  if (tok !== '-' && tok !== '.') { let n = 1; while (n < 8 && mel[(i + n) % mel.length] === '-') n++; voice(T.lead, hz(+tok), t, sp * n * 0.96, T.lead === 'square' ? 0.028 : 0.07); }
  if (beat % 4 === 0) voice('triangle', fold(hz(root + (beat ? 4 : 0)), 125), t, sp * (T.drum > 1 ? 1.6 : 3.2), 0.1);
  else if (T.drum > 1 && beat % 2 === 0) voice('triangle', fold(hz(root), 125), t, sp * 1.2, 0.07);
  voice('sine', fold(hz(root + [0, 4, 2, 4][beat % 4]), 420), t, sp * 0.9, 0.022); // arpeggio over the bar's chord
  if (T.drum) {
    if (beat % 4 === 0) voice('sine', 130, t, 0.13, 0.03 + 0.04 * T.drum, 45);
    if (beat % 4 === 2) hiss(T.drum > 1 ? 'bandpass' : 'highpass', T.drum > 1 ? 1900 : 6500, t, T.drum > 1 ? 0.12 : 0.04, T.drum > 1 ? 0.06 : 0.02);
    if (T.drum > 1 && beat % 2) hiss('highpass', 7000, t, 0.03, 0.018);
  }
}
const AMB_SOUND = {
  bird(t) { const n = 2 + Math.floor(Math.random() * 3), f = 2300 + Math.random() * 900; for (let k = 0; k < n; k++) voice('sine', f, t + k * 0.1, 0.07, 0.018, f * 1.3); },
  cricket(t) { for (let k = 0; k < 5; k++) voice('square', 4300, t + k * 0.055, 0.03, 0.004); },
  drip(t) { const f = 1300 + Math.random() * 600; voice('sine', f, t, 0.14, 0.035, f * 0.6); },
  gust(t) { hiss('bandpass', 700, t, 2.2, 0.07); },
  thunder(t) { hiss('lowpass', 130, t, 2.4, 0.3); },
};
// music(): call once per frame. It schedules the next notes a little ahead of the audio clock and steers the ambience.
function music() {
  if (!AC || AC.state !== 'running') return;
  audioBus();
  const now = AC.currentTime, id = MAP_TUNE[G.mapId] || G.map.tune, T = TUNES[id], amb = AMBIENT[G.map.theme], off = G.muted || G.noMusic;
  MU.bus.gain.setTargetAtTime(G.muted ? 0 : 0.6, now, 0.05);
  if (MU.id !== id) { MU.id = id; MU.step = 0; MU.next = now + 0.15; MU.mel = T.mel.split(/[ |]+/); MU.wet.gain.setTargetAtTime(T.echo || 0, now, 0.3); }
  if (MU.next < now) MU.next = now + 0.05; // the page was in the background
  for (const sp = 30 / T.bpm; MU.next < now + 0.2; MU.next += sp) { if (!off) playStep(T, MU.mel, MU.step, MU.next, sp); MU.step = (MU.step + 1) % MU.mel.length; }
  MU.airF.frequency.setTargetAtTime(amb.air[0], now, 0.5); MU.airG.gain.setTargetAtTime(amb.air[1] * (1 + 0.5 * Math.sin(now * 0.6)), now, 0.4);
  if (now > MU.evAt) { if (MU.evAt && !G.muted) AMB_SOUND[amb.ev[0]](now + 0.05); MU.evAt = now + amb.ev[1] * (0.5 + Math.random()); }
}
