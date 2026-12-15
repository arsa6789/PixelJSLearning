let ctx = null;
let master = null;
let soundEnabled = true;
let musicEnabled = false;
let musicTimer = null;
let musicStep = 0;
let unlocked = false;

const NOTES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  C3: 130.81, E3: 164.81, G3: 196.0, A3: 220.0, D3: 146.83, F3: 174.61,
};

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 0.28;
    master.connect(ctx.destination);
    return ctx;
  } catch (err) {
    console.warn('[audio]', err);
    return null;
  }
}

export function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  ensureContext();
}

function tone({ freq = 440, type = 'sine', start = 0, duration = 0.14, gain = 0.2, slideTo = null, detune = 0 }) {
  if (!soundEnabled || !ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + duration);
  osc.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

const RECIPES = {
  click: () => tone({ freq: 520, type: 'triangle', duration: 0.06, gain: 0.12 }),
  hover: () => tone({ freq: 700, type: 'sine', duration: 0.04, gain: 0.05 }),
  open: () => {
    tone({ freq: NOTES.C5, type: 'triangle', duration: 0.1, gain: 0.12 });
    tone({ freq: NOTES.E5, type: 'triangle', start: 0.07, duration: 0.12, gain: 0.1 });
  },
  close: () => {
    tone({ freq: NOTES.E5, type: 'triangle', duration: 0.08, gain: 0.08 });
    tone({ freq: NOTES.C5, type: 'triangle', start: 0.055, duration: 0.1, gain: 0.07 });
  },
  success: () => {
    [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C5 * 2].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', start: i * 0.07, duration: 0.16, gain: 0.13 })
    );
  },
  error: () => {
    tone({ freq: 196, type: 'sawtooth', duration: 0.18, gain: 0.09, slideTo: 140 });
    tone({ freq: 150, type: 'square', start: 0.1, duration: 0.2, gain: 0.05 });
  },
  coin: () => {
    tone({ freq: NOTES.B4, type: 'square', duration: 0.07, gain: 0.06 });
    tone({ freq: NOTES.E5, type: 'square', start: 0.06, duration: 0.14, gain: 0.05 });
  },
  xp: () => {
    tone({ freq: 660, type: 'sine', duration: 0.12, gain: 0.09, slideTo: 990 });
  },
  shard: () => {
    tone({ freq: 880, type: 'sine', duration: 0.18, gain: 0.1, slideTo: 1320 });
    tone({ freq: 1174, type: 'triangle', start: 0.08, duration: 0.25, gain: 0.07 });
  },
  levelup: () => {
    [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C5 * 2, NOTES.G5 * 2].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', start: i * 0.1, duration: 0.28, gain: 0.14 })
    );
  },
  achievement: () => {
    [NOTES.G4, NOTES.C5, NOTES.E5, NOTES.G5].forEach((f, i) =>
      tone({ freq: f, type: 'sine', start: i * 0.09, duration: 0.3, gain: 0.12 })
    );
  },
  bell: () => {
    tone({ freq: 1046, type: 'sine', duration: 0.6, gain: 0.09 });
    tone({ freq: 1568, type: 'sine', duration: 0.5, gain: 0.05 });
    tone({ freq: 523, type: 'triangle', duration: 0.7, gain: 0.05 });
  },
  step: () => tone({ freq: 120, type: 'triangle', duration: 0.05, gain: 0.035 }),
  quest: () => {
    [NOTES.E5, NOTES.G5, NOTES.B4].forEach((f, i) => tone({ freq: f, type: 'triangle', start: i * 0.08, duration: 0.2, gain: 0.1 }));
  },
  swing: () => tone({ freq: 240, type: 'triangle', duration: 0.12, gain: 0.08, slideTo: 540 }),
  hit: () => {
    tone({ freq: 150, type: 'square', duration: 0.08, gain: 0.09, slideTo: 88 });
    tone({ freq: 62, type: 'sine', duration: 0.12, gain: 0.08 });
  },
  hurt: () => {
    tone({ freq: 96, type: 'sawtooth', duration: 0.2, gain: 0.1, slideTo: 54 });
    tone({ freq: 180, type: 'square', duration: 0.08, gain: 0.05 });
  },
  monsterDown: () => {
    [440, 330, 220].forEach((freq, index) => tone({ freq, type: 'triangle', start: index * 0.06, duration: 0.16, gain: 0.1 }));
  },
  gate: () => {
    tone({ freq: 220, type: 'sine', duration: 0.5, gain: 0.09 });
    tone({ freq: 330, type: 'sine', start: 0.12, duration: 0.6, gain: 0.07 });
    tone({ freq: 165, type: 'triangle', start: 0.05, duration: 0.7, gain: 0.05 });
  },
  chest: () => {
    [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C5 * 2].forEach((freq, index) =>
      tone({ freq, type: 'triangle', start: index * 0.08, duration: 0.24, gain: 0.12 })
    );
  },
};

export function playSound(name) {
  if (!soundEnabled) return;
  ensureContext();
  if (!ctx) return;
  try {
    RECIPES[name]?.();
  } catch (err) {
    console.warn('[audio]', err);
  }
}

export function setSoundEnabled(value) {
  soundEnabled = Boolean(value);
  if (master) master.gain.value = soundEnabled ? 0.28 : 0;
  if (soundEnabled) unlockAudio();
}

export function isSoundEnabled() {
  return soundEnabled;
}

/* ---------------------------------------------------------------- music */
const MUSIC_NOTES = [
  NOTES.C4, NOTES.E4, NOTES.G4, NOTES.B4, NOTES.C4, NOTES.G4, NOTES.E4, NOTES.D4,
  NOTES.A3, NOTES.C4, NOTES.E4, NOTES.G4, NOTES.F3, NOTES.A3, NOTES.C4, NOTES.E4,
];

function musicTick() {
  if (!musicEnabled || !ctx) return;
  const note = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
  const chord = musicStep % 8 < 4 ? NOTES.C3 : NOTES.F3;
  tone({ freq: note, type: 'sine', duration: 0.7, gain: 0.035 });
  tone({ freq: chord, type: 'triangle', duration: 1.2, gain: 0.022 });
  if (musicStep % 4 === 0) tone({ freq: note * 2, type: 'sine', duration: 0.5, gain: 0.015 });
  musicStep += 1;
}

export function setMusicEnabled(value) {
  musicEnabled = Boolean(value);
  if (musicEnabled) {
    ensureContext();
    if (!musicTimer) {
      musicTick();
      musicTimer = setInterval(musicTick, 820);
    }
  } else if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function isMusicEnabled() {
  return musicEnabled;
}
