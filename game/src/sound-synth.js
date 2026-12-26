// sound-synth.js — own WebAudio synth only, no external files, mute-safe.
// The bell toll deepens as the counter climbs; at 9/9 it cracks.
let ac = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ctxAudio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const a = ctxAudio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  swing: () => tone(620, 0.12, 'sawtooth', 0.03, 180),
  frost: () => tone(1400, 0.22, 'sine', 0.05, 2400),
  hit: () => tone(160, 0.1, 'square', 0.05, 70),
  pickup: () => { tone(880, 0.1, 'sine', 0.05); setTimeout(() => tone(1320, 0.14, 'sine', 0.05), 70); },
  door: () => tone(220, 0.3, 'triangle', 0.06, 110),
  bell: (n) => { const base = 392 - n * 18; tone(base, 1.1, 'sine', 0.11); tone(base * 2.76, 0.7, 'sine', 0.04); tone(base * 5.4, 0.35, 'sine', 0.02); },
  warden: () => { tone(98, 1.6, 'sawtooth', 0.09, 55); tone(147, 1.2, 'triangle', 0.07, 73); },
  hurt: () => tone(300, 0.16, 'square', 0.05, 140),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.06), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.06), i * 160)),
};
