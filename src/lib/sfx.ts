// src/lib/sfx.ts
// Lightweight Web Audio sound effects — no asset files.
// All sounds are synthesized on the fly.

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.12
) {
  const c = getCtx();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freqStart, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(
    Math.max(1, freqEnd),
    c.currentTime + duration
  );
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + duration + 0.02);
}

export function playCorrect() {
  // Rising two-note chirp
  tone(660, 990, 0.12, 'sine', 0.12);
  setTimeout(() => tone(990, 1320, 0.12, 'sine', 0.1), 70);
}

export function playWrong() {
  // Descending buzz
  tone(220, 110, 0.22, 'sawtooth', 0.1);
}

export function playTick() {
  // Short tick for the last seconds
  tone(880, 880, 0.04, 'square', 0.05);
}

export function playClick() {
  tone(520, 520, 0.03, 'square', 0.04);
}

export function playWin() {
  // Three-note fanfare
  tone(523, 523, 0.12, 'sine', 0.12);
  setTimeout(() => tone(659, 659, 0.12, 'sine', 0.12), 120);
  setTimeout(() => tone(784, 784, 0.22, 'sine', 0.12), 240);
}

export function playLose() {
  // Low descending
  tone(330, 165, 0.35, 'sawtooth', 0.1);
}

export function playMatch() {
  // Bright ping
  tone(880, 1320, 0.15, 'sine', 0.12);
}

export function playShoot() {
  // Quick "pew"
  tone(900, 400, 0.06, 'square', 0.08);
}