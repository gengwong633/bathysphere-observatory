// audio.js — synthesized sound: sonar pings, thuds, fanfares and a soft
// bathysphere hum. No audio files; everything is WebAudio oscillators.
// Starts on the first user gesture, as browsers require.

let ctx = null;
let master = null;
let muted = false;
let ambienceStarted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
}

export function isMuted() {
  return muted;
}

// Call from any click/key handler; safe to call repeatedly.
export function wakeAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startAmbience();
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start();
}

function startAmbience() {
  if (ambienceStarted || !ctx) return;
  ambienceStarted = true;
  // Hull hum: two detuned low sines through a slow-breathing gain.
  const g = ctx.createGain();
  g.gain.value = 0.035;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.016;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  for (const freq of [52, 78.5]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(g);
    osc.start();
  }
  g.connect(master);
  lfo.start();
  // Distant sonar, every ~9 seconds.
  const schedulePing = () => {
    tone(880, 1.6, 'sine', 0.028, 660);
    setTimeout(schedulePing, 8000 + Math.random() * 5000);
  };
  setTimeout(schedulePing, 3500);
}

export const sfx = {
  ping(multiplier) {
    const base = 740 + (multiplier - 1) * 180;
    tone(base, 0.9, 'sine', 0.16, base * 0.94);
    tone(base * 2, 0.5, 'sine', 0.05);
    if (multiplier >= 2) tone(base * 1.5, 0.8, 'sine', 0.1, null, 0.09);
    if (multiplier >= 3) tone(base * 2.25, 0.9, 'sine', 0.1, null, 0.18);
  },
  thud() {
    tone(96, 0.32, 'sine', 0.30, 52);
    noiseBurst(0.18, 0.10, 420);
  },
  sonar() {
    tone(520, 1.8, 'sine', 0.14, 390);
    tone(1040, 1.2, 'sine', 0.04, 780, 0.05);
  },
  tick() {
    tone(1250, 0.07, 'square', 0.045);
  },
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.85, 'triangle', 0.14, null, i * 0.13));
    tone(1568, 1.3, 'sine', 0.07, null, 0.55);
  },
  alarm() {
    [392, 330, 262].forEach((f, i) => tone(f, 0.7, 'triangle', 0.16, null, i * 0.24));
    noiseBurst(0.6, 0.05, 300);
  },
  click() {
    tone(660, 0.08, 'triangle', 0.07);
  },
};
