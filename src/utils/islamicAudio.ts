// Serene Islamic instrumental audio engine (Maqam Nahawand / Hijaz Oud & Ney)
// Works 100% self-contained without external network dependencies, with optional custom audio URL support.

const NOTE_FREQ: Record<string, number> = {
  D2: 73.42,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
};

interface MelodyEvent {
  step: number; // 16-beat bar cycle (each step = 0.625s -> ~48 BPM eighth notes)
  oud?: (keyof typeof NOTE_FREQ)[];
  ney?: keyof typeof NOTE_FREQ;
  neyDur?: number;
  pad?: (keyof typeof NOTE_FREQ)[];
}

// 32-step (20-second) contemplative Islamic phrase in D Nahawand / subtle Hijaz cadence
const PHRASE_EVENTS: MelodyEvent[] = [
  // Bar 1: Dm (D - A - F)
  { step: 0, pad: ['D2', 'A2', 'D3'], oud: ['D3', 'A3', 'D4'], ney: 'A4', neyDur: 2.4 },
  { step: 1, oud: ['F3'] },
  { step: 2, oud: ['A3'] },
  { step: 3, oud: ['D4'] },
  { step: 4, oud: ['F4'], ney: 'Bb4', neyDur: 1.5 },
  { step: 5, oud: ['E4'] },
  { step: 6, oud: ['D4'], ney: 'A4', neyDur: 1.8 },
  { step: 7, oud: ['A3'] },

  // Bar 2: Gm / Bb (G - D - Bb)
  { step: 8, pad: ['Bb2', 'D3', 'G3'], oud: ['G3', 'D4'], ney: 'G4', neyDur: 2.0 },
  { step: 9, oud: ['Bb3'] },
  { step: 10, oud: ['D4'] },
  { step: 11, oud: ['G4'], ney: 'F4', neyDur: 1.4 },
  { step: 12, oud: ['F4'] },
  { step: 13, oud: ['E4'], ney: 'E4', neyDur: 1.4 },
  { step: 14, oud: ['D4'], ney: 'D4', neyDur: 2.2 },
  { step: 15, oud: ['A3'] },

  // Bar 3: Bbmaj7 -> C / A (gentle Hijaz lift)
  { step: 16, pad: ['Bb2', 'F3', 'D3'], oud: ['Bb3', 'F4'], ney: 'F4', neyDur: 1.8 },
  { step: 17, oud: ['D4'] },
  { step: 18, oud: ['F4'] },
  { step: 19, oud: ['E4'], ney: 'G4', neyDur: 1.4 },
  { step: 20, oud: ['C3', 'G3', 'E4'], ney: 'A4', neyDur: 1.8 },
  { step: 21, oud: ['E4'] },
  { step: 22, oud: ['G4'] },
  { step: 23, oud: ['E4'], ney: 'F4', neyDur: 1.3 },

  // Bar 4: A7sus4 -> A(Hijaz C#) -> Dm resolution
  { step: 24, pad: ['A2', 'E3', 'A3'], oud: ['A3', 'E4'], ney: 'E4', neyDur: 1.9 },
  { step: 25, oud: ['Cs4'] },
  { step: 26, oud: ['E4'] },
  { step: 27, oud: ['G4'], ney: 'Cs4', neyDur: 1.3 },
  { step: 28, pad: ['D2', 'A2', 'D3'], oud: ['D3', 'A3', 'D4'], ney: 'D4', neyDur: 3.1 },
  { step: 29, oud: ['F3'] },
  { step: 30, oud: ['A3'] },
  { step: 31, oud: ['D4'] },
];

const STEP_SECONDS = 0.625;
const TOTAL_STEPS = 32;

function createSoftHallImpulse(ctx: AudioContext, duration = 2.4, decay = 2.6): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, decay);
      // Smooth warm early fade-in to avoid metallic clicks
      const attack = Math.min(1, i / (sampleRate * 0.03));
      channelData[i] = (Math.random() * 2 - 1) * env * attack;
    }
  }
  return impulse;
}

class IslamicInstrumentalEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private timerId: number | null = null;
  private currentStep = 0;
  private nextStepTime = 0;
  private isPlayingState = false;
  private customAudio: HTMLAudioElement | null = null;
  private customUrl = '';
  private usingCustomAudio = false;

  private ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(2100, ctx.currentTime);
    warmthFilter.Q.setValueAtTime(0.6, ctx.currentTime);

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(0.72, ctx.currentTime);

    const convolver = ctx.createConvolver();
    convolver.buffer = createSoftHallImpulse(ctx);

    const wetBus = ctx.createGain();
    wetBus.gain.setValueAtTime(0.42, ctx.currentTime);

    dryBus.connect(warmthFilter);
    wetBus.connect(convolver);
    convolver.connect(warmthFilter);
    warmthFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.dryBus = dryBus;
    this.wetBus = wetBus;
    return ctx;
  }

  private playOudPluck(freq: number, time: number, velocity = 0.14) {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    const ctx = this.ctx;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);
    osc1.detune.setValueAtTime(-3, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2200, freq * 5.2), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(280, freq * 1.3), time + 0.9);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.015);
    env.gain.exponentialRampToValueAtTime(velocity * 0.35, time + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 2.1);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, time);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);

    env.connect(this.dryBus);
    env.connect(this.wetBus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 2.2);
    osc2.stop(time + 2.2);
  }

  private playNeyNote(freq: number, time: number, duration = 2.0) {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    // Subtle harmonic warmth (octave overtone very quiet)
    const harmonic = ctx.createOscillator();
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, time);
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.08, time);

    // Gentle breathy vibrato
    const vibrato = ctx.createOscillator();
    const vibratoDepth = ctx.createGain();
    vibrato.frequency.setValueAtTime(4.6, time);
    vibratoDepth.gain.setValueAtTime(0.0, time);
    vibratoDepth.gain.linearRampToValueAtTime(3.2, time + 0.45);
    vibrato.connect(vibratoDepth);
    vibratoDepth.connect(osc.frequency);

    const env = ctx.createGain();
    const peak = 0.095;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.24);
    env.gain.setValueAtTime(peak * 0.88, time + Math.max(0.3, duration - 0.55));
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(env);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(env);

    env.connect(this.dryBus);
    env.connect(this.wetBus);

    osc.start(time);
    harmonic.start(time);
    vibrato.start(time);
    osc.stop(time + duration + 0.05);
    harmonic.stop(time + duration + 0.05);
    vibrato.stop(time + duration + 0.05);
  }

  private playAmbientPad(notes: (keyof typeof NOTE_FREQ)[], time: number) {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(390, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.055, time + 1.1);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 5.2);

    filter.connect(env);
    env.connect(this.dryBus);
    env.connect(this.wetBus);

    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(NOTE_FREQ[n], time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + 5.3);
    });
  }

  private scheduleStep(step: number, time: number) {
    const evt = PHRASE_EVENTS[step % TOTAL_STEPS];
    if (!evt) return;

    if (evt.pad) {
      this.playAmbientPad(evt.pad, time);
    }

    if (evt.oud) {
      evt.oud.forEach((noteKey, idx) => {
        // Gentle strum spread across strings
        this.playOudPluck(NOTE_FREQ[noteKey], time + idx * 0.035, idx === 0 ? 0.13 : 0.09);
      });
    }

    if (evt.ney) {
      this.playNeyNote(NOTE_FREQ[evt.ney], time + 0.04, evt.neyDur ?? 1.8);
    }
  }

  private startScheduler() {
    if (this.timerId !== null || !this.ctx) return;
    this.nextStepTime = this.ctx.currentTime + 0.08;

    this.timerId = window.setInterval(() => {
      if (!this.ctx || !this.isPlayingState) return;
      const lookahead = 0.25;
      while (this.nextStepTime < this.ctx.currentTime + lookahead) {
        this.scheduleStep(this.currentStep, this.nextStepTime);
        this.nextStepTime += STEP_SECONDS;
        this.currentStep = (this.currentStep + 1) % TOTAL_STEPS;
      }
    }, 80);
  }

  private stopScheduler() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public async play(customAudioUrl?: string): Promise<boolean> {
    const trimmedCustom = customAudioUrl?.trim() || '';

    if (trimmedCustom) {
      try {
        if (!this.customAudio || this.customUrl !== trimmedCustom) {
          this.customAudio?.pause();
          this.customAudio = new Audio(trimmedCustom);
          this.customAudio.loop = true;
          this.customAudio.volume = 0.65;
          this.customUrl = trimmedCustom;
        }
        await this.customAudio.play();
        this.usingCustomAudio = true;
        this.isPlayingState = true;
        return true;
      } catch {
        // Fall back to built-in Islamic instrumental engine if custom file cannot play
        this.usingCustomAudio = false;
      }
    }

    try {
      this.customAudio?.pause();
      this.usingCustomAudio = false;
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      this.isPlayingState = true;
      if (this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(0.75, now + 0.85);
      }
      this.startScheduler();
      return true;
    } catch {
      this.isPlayingState = false;
      return false;
    }
  }

  public pause(): void {
    this.isPlayingState = false;
    this.stopScheduler();

    if (this.usingCustomAudio && this.customAudio) {
      this.customAudio.pause();
      return;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
      const ctxRef = this.ctx;
      window.setTimeout(() => {
        if (!this.isPlayingState && ctxRef.state === 'running') {
          void ctxRef.suspend();
        }
      }, 280);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlayingState;
  }
}

export const islamicAudioEngine = new IslamicInstrumentalEngine();
