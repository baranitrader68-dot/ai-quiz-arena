let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(m: boolean) {
  muted = m;
}

export function isMuted() {
  return muted;
}

function getCtx(): AudioContext | null {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, startDelay: number, duration: number, type: OscillatorType = "sine", gain = 0.12) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + startDelay;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export const sfx = {
  click() {
    tone(660, 0, 0.08, "triangle", 0.06);
  },
  select() {
    tone(520, 0, 0.1, "sine", 0.08);
    tone(780, 0.06, 0.12, "sine", 0.08);
  },
  correct() {
    tone(523.25, 0, 0.14, "triangle", 0.12);
    tone(659.25, 0.09, 0.14, "triangle", 0.12);
    tone(783.99, 0.18, 0.22, "triangle", 0.12);
  },
  wrong() {
    tone(220, 0, 0.18, "sawtooth", 0.1);
    tone(164.81, 0.14, 0.28, "sawtooth", 0.1);
  },
  tick() {
    tone(880, 0, 0.05, "square", 0.04);
  },
  timeup() {
    tone(440, 0, 0.1, "square", 0.07);
    tone(330, 0.1, 0.16, "square", 0.07);
  },
  streak(mult: number) {
    const base = 600 + Math.min(mult, 10) * 40;
    tone(base, 0, 0.1, "triangle", 0.09);
    tone(base * 1.25, 0.08, 0.14, "triangle", 0.09);
    tone(base * 1.5, 0.16, 0.2, "triangle", 0.09);
  },
  coin() {
    tone(987.77, 0, 0.08, "square", 0.05);
    tone(1318.51, 0.06, 0.16, "square", 0.05);
  },
  hint() {
    tone(392, 0, 0.1, "sine", 0.08);
    tone(523.25, 0.08, 0.1, "sine", 0.08);
  },
  levelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => tone(n, i * 0.09, 0.2, "triangle", 0.1));
  },
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => tone(n, i * 0.11, 0.22, "triangle", 0.1));
  },
  achievement() {
    const notes = [783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((n, i) => tone(n, i * 0.07, 0.18, "sine", 0.08));
  },
  countdown() {
    tone(587.33, 0, 0.08, "square", 0.07);
  },
  go() {
    tone(587.33, 0, 0.08, "square", 0.07);
    tone(880, 0.09, 0.2, "square", 0.09);
  },
  tickTock() {
    tone(1200, 0, 0.04, "sine", 0.03);
  },
};
