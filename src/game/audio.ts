import type { SoundName } from './types';

// Authentic Nepali folk Bhupali/Pahadi pentatonic frequencies (D major pentatonic)
const NOTE_HZ: Record<string, number> = {
  D3: 146.83,
  A3: 220.0,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  A4: 440.0,
  B4: 493.88,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  A5: 880.0,
  REST: 0,
};

// 2-phrase joyful Nepali bansuri melody loop (32 eighth-note steps)
const MELODY_PATTERN: (keyof typeof NOTE_HZ)[] = [
  'D5', 'E5', 'Fs5', 'E5', 'D5', 'REST', 'B4', 'A4',
  'B4', 'D5', 'E5', 'D5', 'B4', 'REST', 'A4', 'Fs4',
  'A4', 'B4', 'D5', 'Fs5', 'E5', 'D5', 'B4', 'REST',
  'D5', 'B4', 'A4', 'Fs4', 'E4', 'Fs4', 'D4', 'REST',
];

// Gentle madal rhythm (L = Dhin low thump, H = Tang slap, . = rest)
const MADAL_PATTERN: ('L' | 'H' | 'B' | '.')[] = [
  'L', '.', 'H', 'L', '.', 'H', 'L', '.',
  'L', '.', 'H', '.', 'B', 'H', 'L', '.',
  'L', '.', 'H', 'L', '.', 'H', 'L', '.',
  'L', 'H', 'L', '.', 'B', '.', 'H', '.',
];

class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicMood: 'title' | 'play' = 'title';
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private musicPlaying = false;

  setMuted(muted: boolean) {
    this.muted = muted;
    this.syncMusicPlayback();
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    this.syncMusicPlayback();
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  setMusicMood(mood: 'title' | 'play') {
    if (this.musicMood === mood) return;
    this.musicMood = mood;
    if (this.musicPlaying) {
      this.stopMusicLoop();
      this.startMusicLoop();
    }
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted && !this.musicEnabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  unlock() {
    this.ensureCtx();
    this.syncMusicPlayback();
  }

  private syncMusicPlayback() {
    if (this.muted || !this.musicEnabled) {
      this.stopMusicLoop();
    } else if (this.ctx && !this.musicPlaying) {
      this.startMusicLoop();
    }
  }

  startMusic() {
    if (this.muted || !this.musicEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (!this.musicPlaying) {
      this.startMusicLoop();
    }
  }

  private startMusicLoop() {
    const ctx = this.ctx;
    if (!ctx || this.muted || !this.musicEnabled) return;
    this.stopMusicLoop();
    this.musicPlaying = true;

    // Soft breathing tanpura/drone underneath (D3 + A3)
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.014, ctx.currentTime);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, ctx.currentTime);
    droneGain.connect(filter);
    filter.connect(ctx.destination);
    this.droneGain = droneGain;

    this.droneOscs = [NOTE_HZ.D3, NOTE_HZ.A3].map((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.connect(droneGain);
      osc.start();
      return osc;
    });

    const stepMs = this.musicMood === 'play' ? 215 : 275;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const step = this.musicStep % MELODY_PATTERN.length;
      this.musicStep += 1;

      const noteName = MELODY_PATTERN[step];
      const freq = NOTE_HZ[noteName];
      if (freq > 0) {
        this.playBansuriNote(freq, (stepMs / 1000) * 1.45);
      }

      const beat = MADAL_PATTERN[step];
      if (beat === 'L') this.playMadalLow();
      else if (beat === 'H') this.playMadalHigh();
      else if (beat === 'B') {
        this.playMadalLow();
        this.playMadalHigh(0.015);
      }
    }, stepMs);
  }

  private stopMusicLoop() {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    for (const osc of this.droneOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    this.droneOscs = [];
    if (this.droneGain) {
      try {
        this.droneGain.disconnect();
      } catch {
        // ignore
      }
      this.droneGain = null;
    }
  }

  private playBansuriNote(freq: number, duration: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Warm bamboo flute tone + subtle octave breath shimmer
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.992, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.045);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq, now);

    // Gentle bansuri vibrato
    lfo.frequency.setValueAtTime(5.4, now);
    lfoGain.gain.setValueAtTime(freq * 0.009, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(osc2.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);

    const vol = this.musicMood === 'play' ? 0.04 : 0.032;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.03);
    osc2.stop(now + duration + 0.03);
    lfo.stop(now + duration + 0.03);
  }

  private playMadalLow() {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(148, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(this.musicMood === 'play' ? 0.068 : 0.046, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  private playMadalHigh(delay = 0) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.06);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(this.musicMood === 'play' ? 0.032 : 0.022, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.09,
    delay = 0,
    endFreq?: number
  ) {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  play(name: SoundName, strength = 1) {
    if (this.muted) return;
    switch (name) {
      case 'click':
        this.tone(520, 0.07, 'triangle', 0.06, 0, 680);
        break;
      case 'fixLight':
        this.tone(523, 0.12, 'triangle', 0.09, 0);
        this.tone(659, 0.14, 'triangle', 0.09, 0.09);
        this.tone(784, 0.22, 'triangle', 0.1, 0.18);
        break;
      case 'cableSnap':
        this.tone(240, 0.08, 'square', 0.05, 0, 520);
        this.tone(680, 0.09, 'triangle', 0.07, 0.05);
        break;
      case 'radarPing': {
        const f = 320 + Math.min(1, Math.max(0, strength)) * 580;
        this.tone(f, 0.09, 'sine', 0.055, 0);
        break;
      }
      case 'typeKey':
        this.tone(420 + Math.random() * 140, 0.045, 'triangle', 0.045);
        break;
      case 'typeError':
        this.tone(190, 0.16, 'sawtooth', 0.06, 0, 140);
        break;
      case 'grandmaWarn':
        this.tone(520, 0.12, 'sine', 0.08, 0, 620);
        this.tone(620, 0.16, 'sine', 0.08, 0.12, 480);
        break;
      case 'unplug':
        this.tone(460, 0.14, 'sawtooth', 0.07, 0, 170);
        this.tone(210, 0.22, 'triangle', 0.08, 0.1, 95);
        break;
      case 'snackAccept':
        this.tone(360, 0.09, 'sine', 0.09, 0, 560);
        this.tone(520, 0.15, 'triangle', 0.09, 0.09, 680);
        break;
      case 'snackRefuse':
        this.tone(320, 0.11, 'sawtooth', 0.06, 0, 210);
        this.tone(240, 0.18, 'sawtooth', 0.06, 0.1, 155);
        break;
      case 'tvOn':
        this.tone(392, 0.11, 'triangle', 0.08, 0);
        this.tone(494, 0.11, 'triangle', 0.08, 0.09);
        this.tone(587, 0.2, 'triangle', 0.09, 0.18);
        break;
      case 'glassesHide':
        this.tone(660, 0.09, 'sine', 0.07, 0, 440);
        this.tone(440, 0.12, 'sine', 0.07, 0.08, 300);
        break;
      case 'catMeow':
        this.tone(640, 0.14, 'sine', 0.08, 0, 920);
        this.tone(900, 0.22, 'triangle', 0.07, 0.11, 510);
        break;
      case 'neighborShoo':
        this.tone(500, 0.08, 'square', 0.05, 0, 760);
        this.tone(320, 0.12, 'triangle', 0.07, 0.07, 190);
        break;
      case 'victory':
        this.tone(523, 0.14, 'triangle', 0.1, 0);
        this.tone(587, 0.14, 'triangle', 0.1, 0.11);
        this.tone(659, 0.16, 'triangle', 0.1, 0.22);
        this.tone(784, 0.18, 'triangle', 0.1, 0.34);
        this.tone(1046, 0.42, 'triangle', 0.11, 0.48);
        break;
      case 'gameOverTime':
        this.tone(392, 0.24, 'triangle', 0.09, 0, 349);
        this.tone(330, 0.24, 'triangle', 0.09, 0.22, 294);
        this.tone(262, 0.45, 'sawtooth', 0.06, 0.44, 196);
        break;
      case 'gameOverAnger':
        this.tone(260, 0.16, 'sawtooth', 0.08, 0, 220);
        this.tone(220, 0.16, 'sawtooth', 0.08, 0.15, 175);
        this.tone(160, 0.42, 'sawtooth', 0.08, 0.3, 95);
        break;
      case 'gameOverSleep':
        this.tone(240, 0.3, 'sine', 0.09, 0, 170);
        this.tone(190, 0.45, 'sine', 0.09, 0.36, 120);
        break;
    }
  }
}

export const gameAudio = new GameAudio();
