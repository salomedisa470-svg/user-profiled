// Sonidos de interfaz generados con Web Audio (sin archivos externos).
let ctx = null;
let enabled = true;

export function setSoundEnabled(v) {
  enabled = v;
}

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.08, type = 'sine', gain = 0.04, delay = 0) {
  if (!enabled) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  click: () => tone(880, 0.05, 'triangle', 0.03),
  hover: () => tone(1320, 0.03, 'sine', 0.012),
  ok: () => {
    tone(660, 0.09, 'triangle', 0.04);
    tone(990, 0.14, 'triangle', 0.04, 0.08);
  },
  error: () => {
    tone(220, 0.14, 'sawtooth', 0.025);
    tone(160, 0.2, 'sawtooth', 0.025, 0.1);
  },
  scan: () => {
    for (let i = 0; i < 6; i++) tone(500 + i * 120, 0.05, 'sine', 0.02, i * 0.09);
  },
  unlock: () => {
    tone(520, 0.08, 'square', 0.02);
    tone(780, 0.08, 'square', 0.02, 0.07);
    tone(1040, 0.16, 'square', 0.02, 0.14);
  },
  reveal: () => {
    [392, 523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.035, i * 0.12));
  },
};
