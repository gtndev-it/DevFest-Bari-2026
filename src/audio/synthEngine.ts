import { DEMO_TRACKS, type MusicTrack, type TrackId } from './tracks';

const NOTE_FREQ: Record<string, number> = {
  C1: 32.7, D1: 36.71, E1: 41.2, F1: 43.65, 'F#1': 46.25, G1: 49.0, A1: 55.0, Bb1: 58.27, B1: 61.74,
  C2: 65.41, 'C#2': 69.3, D2: 73.42, E2: 82.41, F2: 87.31, 'F#2': 92.5, G2: 98.0, 'G#2': 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, 'C#3': 138.59, D3: 146.83, E3: 164.81, F3: 174.61, 'F#3': 185.0, G3: 196.0, 'G#3': 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, 'C#4': 277.18, D4: 293.66, E4: 329.63, F4: 349.23, 'F#4': 369.99, G4: 392.0, 'G#4': 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, 'C#5': 554.37, D5: 587.33, E5: 659.25, F5: 698.46, 'F#5': 739.99, G5: 783.99, 'G#5': 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5,
};

interface TrackPattern {
  bass: (string | null)[];
  arp: (string | null)[];
  lead: (string | null)[];
  chords: string[][];
  kickSteps: number[];
  snareSteps: number[];
  hatSteps: number[];
  bassWave: OscillatorType;
  arpWave: OscillatorType;
  leadWave: OscillatorType;
  filterBaseHz: number;
}

const TRACK_PATTERNS: Record<TrackId, TrackPattern> = {
  // 118 BPM D minor driving synthwave (64 steps = 4 bars of 16th notes)
  'midnight-overdrive': {
    bass: [
      'D2', null, 'D2', 'D3', 'D2', null, 'D2', 'A2', 'D2', null, 'D2', 'D3', 'D2', 'C2', 'D2', null,
      'Bb1', null, 'Bb1', 'Bb2', 'Bb1', null, 'Bb1', 'F2', 'Bb1', null, 'Bb1', 'Bb2', 'Bb1', 'A1', 'Bb1', null,
      'F1', null, 'F1', 'F2', 'F1', null, 'F1', 'C2', 'F1', null, 'F1', 'F2', 'F1', 'G1', 'A1', null,
      'C2', null, 'C2', 'C3', 'C2', null, 'C2', 'G2', 'C2', null, 'C2', 'G2', 'A2', 'G2', 'E2', null,
    ],
    arp: [
      'D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'D4', 'F4', 'A4', 'D5', 'F5', 'D5', 'A4', 'F4', 'E4', 'F4',
      'Bb3', 'D4', 'F4', 'Bb4', 'F4', 'D4', 'Bb3', 'D4', 'F4', 'Bb4', 'D5', 'Bb4', 'F4', 'D4', 'C4', 'D4',
      'F4', 'A4', 'C5', 'F5', 'C5', 'A4', 'F4', 'A4', 'C5', 'F5', 'A5', 'F5', 'C5', 'A4', 'G4', 'A4',
      'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5', 'E5', 'C5', 'G4', 'E4', 'D4', 'E4',
    ],
    lead: [
      'A4', null, null, null, 'F4', null, 'G4', null, 'A4', null, null, 'D5', 'C5', null, 'A4', null,
      'Bb4', null, null, null, 'A4', null, 'G4', null, 'F4', null, null, null, 'D4', null, null, null,
      'C5', null, null, null, 'A4', null, 'Bb4', null, 'C5', null, null, 'F5', 'E5', null, 'C5', null,
      'D5', null, null, 'C5', 'Bb4', null, 'A4', null, 'G4', null, null, 'E4', 'G4', null, null, null,
    ],
    chords: [
      ['D3', 'F3', 'A3'],
      ['Bb2', 'D3', 'F3'],
      ['F3', 'A3', 'C4'],
      ['C3', 'E3', 'G3'],
    ],
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    hatSteps: [0, 2, 4, 6, 8, 10, 12, 14, 15],
    bassWave: 'sawtooth',
    arpWave: 'triangle',
    leadWave: 'sawtooth',
    filterBaseHz: 1100,
  },

  // 96 BPM F# minor lush ambient electro
  'chrome-lotus': {
    bass: [
      'F#1', null, null, null, null, null, 'F#2', null, 'F#1', null, null, 'C#2', null, null, 'E2', null,
      'D1', null, null, null, null, null, 'D2', null, 'D1', null, null, 'A1', null, null, 'C#2', null,
      'A1', null, null, null, null, null, 'A2', null, 'A1', null, null, 'E2', null, null, 'G#2', null,
      'E1', null, null, null, null, null, 'E2', null, 'E1', null, null, 'B1', null, 'C#2', 'E2', null,
    ],
    arp: [
      'F#4', null, 'A4', null, 'C#5', null, 'E5', null, 'C#5', null, 'A4', 'B4', 'C#5', null, 'A4', null,
      'D4', null, 'F#4', null, 'A4', null, 'C#5', null, 'A4', null, 'F#4', 'A4', 'B4', null, 'A4', null,
      'A4', null, 'C#5', null, 'E5', null, 'G#5', null, 'E5', null, 'C#5', 'E5', 'F#5', null, 'E5', null,
      'E4', null, 'G#4', null, 'B4', null, 'E5', null, 'B4', null, 'G#4', 'B4', 'C#5', null, 'B4', null,
    ],
    lead: [
      null, null, null, null, 'C#5', null, null, 'B4', 'A4', null, null, null, null, null, 'F#4', null,
      null, null, null, null, 'A4', null, null, 'G#4', 'F#4', null, null, null, 'E4', null, null, null,
      null, null, null, null, 'E5', null, null, 'C#5', 'B4', null, null, null, 'A4', null, null, null,
      null, null, 'G#4', null, 'B4', null, null, 'C#5', 'B4', null, null, null, null, null, null, null,
    ],
    chords: [
      ['F#3', 'A3', 'C#4', 'E4'],
      ['D3', 'F#3', 'A3', 'C#4'],
      ['A2', 'C#3', 'E3', 'G#3'],
      ['E3', 'G#3', 'B3', 'E4'],
    ],
    kickSteps: [0, 6, 10],
    snareSteps: [8],
    hatSteps: [2, 4, 7, 10, 12, 14],
    bassWave: 'triangle',
    arpWave: 'sine',
    leadWave: 'sine',
    filterBaseHz: 900,
  },

  // 132 BPM A minor energetic chiptune acid
  'hyperion-pulse': {
    bass: [
      'A1', 'A2', 'A1', 'A2', 'A1', 'A2', 'C2', 'E2', 'A1', 'A2', 'A1', 'A2', 'G2', 'E2', 'D2', 'C2',
      'F1', 'F2', 'F1', 'F2', 'F1', 'F2', 'A1', 'C2', 'F1', 'F2', 'F1', 'F2', 'E2', 'C2', 'A1', 'G1',
      'C2', 'C3', 'C2', 'C3', 'C2', 'C3', 'E2', 'G2', 'C2', 'C3', 'C2', 'C3', 'B2', 'G2', 'E2', 'D2',
      'G1', 'G2', 'G1', 'G2', 'G1', 'G2', 'B1', 'D2', 'E1', 'E2', 'G#1', 'B1', 'E2', 'D2', 'B1', 'G#1',
    ],
    arp: [
      'A4', 'C5', 'E5', 'A5', 'E5', 'C5', 'A4', 'E5', 'A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'C5', 'B4',
      'F4', 'A4', 'C5', 'F5', 'C5', 'A4', 'F4', 'C5', 'F4', 'A4', 'C5', 'F5', 'E5', 'C5', 'A4', 'G4',
      'C5', 'E5', 'G5', 'C6', 'G5', 'E5', 'C5', 'G5', 'C5', 'E5', 'G5', 'C6', 'B5', 'G5', 'E5', 'D5',
      'G4', 'B4', 'D5', 'G5', 'D5', 'B4', 'G4', 'D5', 'E4', 'G#4', 'B4', 'E5', 'D5', 'B4', 'G#4', 'E4',
    ],
    lead: [
      'E5', null, 'A5', null, 'G5', 'E5', 'C5', null, 'D5', null, 'E5', null, 'C5', null, 'A4', null,
      'C5', null, 'F5', null, 'E5', 'C5', 'A4', null, 'G4', null, 'A4', null, 'C5', null, null, null,
      'G5', null, 'E5', null, 'C5', 'D5', 'E5', null, 'G5', null, 'A5', null, 'G5', null, 'E5', null,
      'D5', null, 'B4', null, 'G4', null, 'B4', 'D5', 'E5', null, 'G#5', null, 'E5', null, null, null,
    ],
    chords: [
      ['A3', 'C4', 'E4'],
      ['F3', 'A3', 'C4'],
      ['C3', 'E3', 'G3'],
      ['G3', 'B3', 'D4'],
    ],
    kickSteps: [0, 4, 8, 12, 14],
    snareSteps: [4, 12],
    hatSteps: [0, 2, 3, 6, 8, 10, 11, 14, 15],
    bassWave: 'square',
    arpWave: 'square',
    leadWave: 'square',
    filterBaseHz: 1700,
  },
};

export class NeonSynthEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private currentTrack: MusicTrack = DEMO_TRACKS[0];
  private volume = 0.65;
  private isMuted = false;
  private sfxEnabled = true;

  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private elapsedSeconds = 0;
  private lastTickPerfTime = 0;

  private onTrackComplete: (() => void) | null = null;
  private freqCache = new Uint8Array(64);

  public setOnTrackComplete(cb: () => void) {
    this.onTrackComplete = cb;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.16;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqCache = new Uint8Array(this.analyser.frequencyBinCount);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.isMuted ? 0 : this.volume;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.42 : 0;

      this.musicGain.connect(compressor);
      compressor.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.sfxGain.connect(this.ctx.destination);

      // Pre-build short white noise buffer for crisp snare/hi-hat hits
      const length = this.ctx.sampleRate * 0.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public setTrack(track: MusicTrack, autoPlay?: boolean) {
    this.currentTrack = track;
    this.elapsedSeconds = 0;
    this.currentStep = 0;

    if (autoPlay !== undefined) {
      if (autoPlay) {
        this.play();
      } else {
        this.pause();
      }
    } else if (this.isPlaying && this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
      this.lastTickPerfTime = performance.now();
    }
  }

  public play() {
    const ctx = this.ensureContext();
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.lastTickPerfTime = performance.now();

    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
    }

    this.schedulerTimer = window.setInterval(() => {
      this.schedulerTick();
    }, 25);
  }

  public pause() {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  public seek(seconds: number) {
    const clamped = Math.max(0, Math.min(seconds, this.currentTrack.durationSec));
    this.elapsedSeconds = clamped;
    const stepDuration = 60 / this.currentTrack.bpm / 4;
    this.currentStep = Math.floor(clamped / stepDuration) % 64;
    this.lastTickPerfTime = performance.now();
    if (this.ctx && this.isPlaying) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }
  }

  public getCurrentTime(): number {
    if (!this.isPlaying) return this.elapsedSeconds;
    const now = performance.now();
    const delta = (now - this.lastTickPerfTime) / 1000;
    return Math.min(this.currentTrack.durationSec, this.elapsedSeconds + delta);
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.42 : 0, this.ctx.currentTime, 0.02);
    }
  }

  public getFrequencyData(): Uint8Array {
    if (!this.analyser || !this.isPlaying) {
      this.freqCache.fill(0);
      return this.freqCache;
    }
    this.analyser.getByteFrequencyData(this.freqCache);
    return this.freqCache;
  }

  public getBassEnergy(): number {
    const data = this.getFrequencyData();
    if (!this.isPlaying) return 0;
    let sum = 0;
    const bins = Math.min(8, data.length);
    for (let i = 0; i < bins; i++) {
      sum += data[i];
    }
    return sum / (bins * 255);
  }

  // Subtle synthesized arcade SFX
  public playFoodSfx(isBonus = false) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = isBonus ? [587.33, 880, 1174.66] : [523.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);

      gain.gain.setValueAtTime(0.001, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.24, now + idx * 0.045 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.14);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.15);
    });
  }

  public playGameOverSfx() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.42);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.42);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  private schedulerTick() {
    if (!this.isPlaying || !this.ctx) return;

    const nowPerf = performance.now();
    const delta = (nowPerf - this.lastTickPerfTime) / 1000;
    this.elapsedSeconds += delta;
    this.lastTickPerfTime = nowPerf;

    if (this.elapsedSeconds >= this.currentTrack.durationSec) {
      this.elapsedSeconds = 0;
      this.currentStep = 0;
      if (this.onTrackComplete) {
        this.onTrackComplete();
        return;
      }
    }

    const lookaheadSec = 0.11;
    const stepDuration = 60 / this.currentTrack.bpm / 4;

    while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
      this.scheduleStep(this.currentStep, this.nextNoteTime, stepDuration);
      this.nextNoteTime += stepDuration;
      this.currentStep = (this.currentStep + 1) % 64;
    }
  }

  private scheduleStep(step: number, time: number, stepDur: number) {
    if (!this.ctx || !this.musicGain) return;
    const pattern = TRACK_PATTERNS[this.currentTrack.id];
    const barStep = step % 16;
    const barIndex = Math.floor(step / 16) % pattern.chords.length;

    // 1. Drums
    if (pattern.kickSteps.includes(barStep)) {
      this.triggerKick(time);
    }
    if (pattern.snareSteps.includes(barStep)) {
      this.triggerSnare(time);
    }
    if (pattern.hatSteps.includes(barStep)) {
      this.triggerHat(time, barStep % 2 === 0 ? 0.075 : 0.045);
    }

    // 2. Pad Chord on beat 0 of each bar
    if (barStep === 0) {
      const chord = pattern.chords[barIndex];
      this.triggerPad(chord, time, stepDur * 15.5);
    }

    // 3. Bassline
    const bassNote = pattern.bass[step];
    if (bassNote && NOTE_FREQ[bassNote]) {
      this.triggerSynthVoice(
        NOTE_FREQ[bassNote],
        time,
        stepDur * 0.9,
        pattern.bassWave,
        0.24,
        pattern.filterBaseHz * 0.72,
        4.2
      );
    }

    // 4. Arpeggio
    const arpNote = pattern.arp[step];
    if (arpNote && NOTE_FREQ[arpNote]) {
      // Gentle filter sweep over the 64-step phrase
      const sweep = 0.75 + 0.45 * Math.sin((step / 64) * Math.PI * 2);
      this.triggerSynthVoice(
        NOTE_FREQ[arpNote],
        time,
        stepDur * 0.72,
        pattern.arpWave,
        0.11,
        pattern.filterBaseHz * sweep * 1.45,
        2.0
      );
    }

    // 5. Lead melody
    const leadNote = pattern.lead[step];
    if (leadNote && NOTE_FREQ[leadNote]) {
      this.triggerSynthVoice(
        NOTE_FREQ[leadNote],
        time,
        stepDur * 1.85,
        pattern.leadWave,
        0.125,
        pattern.filterBaseHz * 1.9,
        1.4
      );
    }
  }

  private triggerKick(time: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    gain.gain.setValueAtTime(0.52, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.23);
  }

  private triggerSnare(time: number) {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, time);
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + 0.17);

    // Subtle body tone
    const tone = this.ctx.createOscillator();
    const toneGain = this.ctx.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(195, time);
    tone.frequency.exponentialRampToValueAtTime(105, time + 0.08);
    toneGain.gain.setValueAtTime(0.14, time);
    toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    tone.connect(toneGain);
    toneGain.connect(this.musicGain);
    tone.start(time);
    tone.stop(time + 0.1);
  }

  private triggerHat(time: number, level: number) {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7200, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + 0.05);
  }

  private triggerPad(notes: string[], time: number, duration: number) {
    if (!this.ctx || !this.musicGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, time);
    filter.frequency.linearRampToValueAtTime(1150, time + duration * 0.5);
    filter.frequency.linearRampToValueAtTime(600, time + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.075, time + 0.25);
    gain.gain.setValueAtTime(0.07, time + Math.max(0.26, duration - 0.35));
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    filter.connect(gain);
    gain.connect(this.musicGain);

    for (const note of notes) {
      const freq = NOTE_FREQ[note];
      if (!freq) continue;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.02);
    }
  }

  private triggerSynthVoice(
    freq: number,
    time: number,
    duration: number,
    wave: OscillatorType,
    peakGain: number,
    cutoffHz: number,
    q: number
  ) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(cutoffHz * 1.4, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, cutoffHz * 0.5), time + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  public dispose() {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const synthEngine = new NeonSynthEngine();
