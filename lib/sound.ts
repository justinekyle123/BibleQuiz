'use client';

const SOUND_STORAGE_KEY = 'selahquest_sound_v1';
const HAPTICS_STORAGE_KEY = 'selahquest_haptics_v1';

let audioCtx: AudioContext | null = null;
let masterBus: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

function readBoolPref(key: string, fallback: boolean): boolean {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = window.localStorage.getItem(key);
    if (val === '0') return false;
    if (val === '1') return true;
    return fallback;
  } catch {
    return fallback;
  }
}

export function getSoundEnabled(): boolean {
  return readBoolPref(SOUND_STORAGE_KEY, true);
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function getHapticsEnabled(): boolean {
  return readBoolPref(HAPTICS_STORAGE_KEY, true);
}

export function setHapticsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HAPTICS_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function triggerHaptic(pattern: number | number[], force = false): void {
  if (!force && !getHapticsEnabled()) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // ignore unsupported vibration errors
  }
}

function getBus(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined') return null;
  if (!getSoundEnabled()) return null;

  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.14, audioCtx.currentTime);

    masterBus = audioCtx.createGain();
    masterBus.gain.setValueAtTime(0.85, audioCtx.currentTime);
    masterBus.connect(compressor);
    compressor.connect(audioCtx.destination);
  }

  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }

  if (!masterBus) return null;
  return { ctx: audioCtx, out: masterBus };
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.4);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.14,
  delay = 0,
  options?: { freqEnd?: number; filterHz?: number; attack?: number },
) {
  const bus = getBus();
  if (!bus) return;
  const { ctx, out } = bus;

  const start = ctx.currentTime + delay;
  const attack = options?.attack ?? 0.012;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (options?.freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, options.freqEnd), start + duration);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  if (options?.filterHz) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(options.filterHz, start);
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }

  gain.connect(out);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function playNoiseBurst(
  duration: number,
  gainPeak: number,
  delay = 0,
  filterType: BiquadFilterType = 'bandpass',
  filterHz = 1800,
) {
  const bus = getBus();
  if (!bus) return;
  const { ctx, out } = bus;

  const start = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterHz, start);
  filter.Q.setValueAtTime(1.4, start);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(out);

  src.start(start);
  src.stop(start + duration + 0.02);
}

// Soft tactile UI click + subtle micro-tap vibration
export function playClickSound() {
  playTone(540, 0.065, 'sine', 0.085, 0, { freqEnd: 420 });
  triggerHaptic(10);
}

// Sparkly ascending shimmer when activating 50/50 or Double Points
export function playPowerUpSound() {
  const notes = [587.33, 783.99, 1046.5, 1318.5];
  notes.forEach((f, idx) => {
    playTone(f, 0.16, 'sine', 0.1, idx * 0.045);
  });
  playNoiseBurst(0.18, 0.035, 0.04, 'highpass', 3800);
  triggerHaptic([18, 24, 30]);
}

// Warm neutral lock-in chime for multiplayer (never spoils right/wrong before reveal)
export function playLockInSound() {
  playTone(392, 0.11, 'sine', 0.12, 0, { freqEnd: 410 });
  playTone(523.25, 0.16, 'triangle', 0.12, 0.055, { filterHz: 2400 });
  triggerHaptic([22, 28, 16]);
}

// Escalating woody clockwork countdown tick (5 → 4 → 3 → 2 → 1)
export function playTickSound(secondsLeft = 5) {
  const clamped = Math.max(1, Math.min(5, Math.round(secondsLeft)));
  const urgency = 5 - clamped; // 0 at 5s -> 4 at 1s
  const baseFreq = 640 + urgency * 105;
  const vol = 0.065 + urgency * 0.015;
  playTone(baseFreq, 0.055, 'triangle', vol, 0, { freqEnd: baseFreq * 0.72, filterHz: 2600 });
  playNoiseBurst(0.025, 0.03 + urgency * 0.008, 0, 'bandpass', 2200 + urgency * 350);
  if (clamped <= 2) {
    triggerHaptic([20, 22, 28]);
  } else {
    triggerHaptic(14);
  }
}

// Distinct gentle alert when timer expires with no answer
export function playTimeUpSound() {
  playTone(440, 0.22, 'triangle', 0.12, 0, { freqEnd: 330, filterHz: 1500 });
  playTone(311.13, 0.34, 'triangle', 0.13, 0.12, { freqEnd: 220, filterHz: 1100 });
  triggerHaptic([95, 45, 130]);
}

// Short rising snare drumroll + harmonic tension swell when all players lock in
export function playRevealDrumrollSound() {
  const steps = [220, 261.63, 311.13, 369.99, 440, 523.25];
  steps.forEach((freq, idx) => {
    const t = idx * 0.09;
    playTone(freq, 0.13, 'triangle', 0.06 + idx * 0.014, t, { filterHz: 2000 + idx * 350 });
    playNoiseBurst(0.055, 0.035 + idx * 0.008, t, 'bandpass', 1800 + idx * 250);
  });
  playNoiseBurst(0.06, 0.05, 0.52, 'highpass', 3200);
  triggerHaptic([16, 40, 20, 35, 26]);
}

// Sparkling major-9th glockenspiel burst as the answer card reveals
export function playRevealStingSound() {
  playTone(523.25, 0.28, 'triangle', 0.1, 0, { filterHz: 3200 });
  playTone(659.25, 0.3, 'triangle', 0.1, 0.035, { filterHz: 3600 });
  playTone(783.99, 0.34, 'sine', 0.11, 0.07);
  playTone(1046.5, 0.42, 'sine', 0.085, 0.11);
  playTone(1174.66, 0.46, 'sine', 0.06, 0.14);
}

// Joyful ascending chime + bell overtone (scales up with streak!)
export function playCorrectSound(streak = 1) {
  const boost = Math.min(Math.max(streak - 1, 0), 6) * 38;
  playTone(523.25 + boost, 0.14, 'triangle', 0.14, 0, { filterHz: 3400 });
  playTone(659.25 + boost, 0.18, 'triangle', 0.15, 0.075, { filterHz: 3800 });
  playTone(783.99 + boost, 0.26, 'sine', 0.14, 0.145);
  playTone(1046.5 + boost * 1.4, 0.36, 'sine', 0.11, 0.21);

  if (streak >= 3) {
    playNoiseBurst(0.14, 0.03, 0.2, 'highpass', 4600);
    triggerHaptic([32, 30, 42, 30, 68]);
  } else {
    triggerHaptic([32, 32, 52]);
  }
}

// Soft, encouraging descending muted tone for incorrect answers (never harsh)
export function playWrongSound() {
  playTone(293.66, 0.2, 'sawtooth', 0.075, 0, { freqEnd: 261.63, filterHz: 680 });
  playTone(233.08, 0.34, 'sawtooth', 0.08, 0.12, { freqEnd: 196, filterHz: 520 });
  playTone(146.83, 0.28, 'sine', 0.08, 0.12, { freqEnd: 120 });
  triggerHaptic([80, 45, 115]);
}

// Triumphant celebration fanfare for podium victories, saves & streaks
export function playVictorySound(isChampion = true) {
  const fanfare: [number, number, number][] = isChampion
    ? [
        [523.25, 0, 0.16],
        [659.25, 0.09, 0.16],
        [783.99, 0.18, 0.18],
        [1046.5, 0.29, 0.56],
        [783.99, 0.42, 0.14],
        [1046.5, 0.52, 0.62],
        [1318.5, 0.54, 0.65],
        [1567.98, 0.58, 0.7],
      ]
    : [
        [523.25, 0, 0.16],
        [659.25, 0.1, 0.18],
        [783.99, 0.2, 0.22],
        [1046.5, 0.31, 0.52],
      ];

  fanfare.forEach(([freq, delay, dur]) => {
    playTone(freq, dur, 'triangle', 0.125, delay, { filterHz: 4200 });
    playTone(freq * 2, dur * 0.8, 'sine', 0.035, delay + 0.01);
  });
  playNoiseBurst(0.24, 0.045, 0.28, 'highpass', 4200);
  if (isChampion) {
    playNoiseBurst(0.28, 0.045, 0.56, 'highpass', 4800);
    triggerHaptic([40, 35, 55, 35, 85, 45, 140]);
  } else {
    triggerHaptic([35, 35, 70]);
  }
}

export function playFanfareSound() {
  playVictorySound(false);
}
