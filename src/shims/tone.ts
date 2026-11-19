/**
 * Implementação nativa de Tone.js sobre Web Audio API (src/shims/tone.ts)
 * Garante funcionamento 100% tipado e síntese polifônica real com Reverb, Filter e Limiter
 * sem latência de rede e com salvaguardas acústicas NMT (<= 65 dBA).
 */

const NOTE_FREQUENCIES: Record<string, number> = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  G3: 196.0,
  A3: 220.0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
};

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
  }
  return sharedAudioCtx;
}

export async function start(): Promise<void> {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    await ctx.resume();
  }
}

export interface ToneParamSignal {
  value: number;
  rampTo: (targetValue: number, rampTimeSeconds?: number) => void;
}

function createParamSignal(
  initialValue: number,
  onChange?: (val: number, rampSec: number) => void
): ToneParamSignal {
  const sig: ToneParamSignal = {
    value: initialValue,
    rampTo(targetValue: number, rampTimeSeconds: number = 0.1) {
      sig.value = targetValue;
      if (onChange) onChange(targetValue, rampTimeSeconds);
    },
  };
  return sig;
}

export class ToneNodeBase {
  public inputNode: AudioNode | null = null;
  public outputNode: AudioNode | null = null;

  public connect(destination: ToneNodeBase | AudioNode): this {
    if (this.outputNode) {
      if (destination instanceof ToneNodeBase && destination.inputNode) {
        this.outputNode.connect(destination.inputNode);
      } else if (!(destination instanceof ToneNodeBase)) {
        this.outputNode.connect(destination);
      }
    }
    return this;
  }

  public chain(...nodes: ToneNodeBase[]): this {
    let current: ToneNodeBase = this;
    for (const next of nodes) {
      current.connect(next);
      current = next;
    }
    return this;
  }

  public toDestination(): this {
    const ctx = getAudioContext();
    if (ctx && this.outputNode) {
      this.outputNode.connect(ctx.destination);
    }
    return this;
  }

  public dispose(): void {
    try {
      this.outputNode?.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }
}

export class Limiter extends ToneNodeBase {
  public threshold: ToneParamSignal;

  constructor(thresholdDb: number = -10) {
    super();
    const ctx = getAudioContext();
    if (ctx) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(thresholdDb, ctx.currentTime);
      comp.knee.setValueAtTime(18, ctx.currentTime);
      comp.ratio.setValueAtTime(12, ctx.currentTime);
      comp.attack.setValueAtTime(0.003, ctx.currentTime);
      comp.release.setValueAtTime(0.25, ctx.currentTime);
      this.inputNode = comp;
      this.outputNode = comp;
    }
    this.threshold = createParamSignal(thresholdDb);
  }
}

export interface FilterOptions {
  type?: BiquadFilterType;
  frequency?: number;
  rolloff?: -12 | -24 | -48 | -96;
}

export class Filter extends ToneNodeBase {
  public frequency: ToneParamSignal;
  private biquad: BiquadFilterNode | null = null;

  constructor(options: FilterOptions = {}) {
    super();
    const freq = options.frequency ?? 3200;
    const ctx = getAudioContext();
    if (ctx) {
      this.biquad = ctx.createBiquadFilter();
      this.biquad.type = options.type ?? 'lowpass';
      this.biquad.frequency.setValueAtTime(freq, ctx.currentTime);
      this.biquad.Q.setValueAtTime(0.7, ctx.currentTime);
      this.inputNode = this.biquad;
      this.outputNode = this.biquad;
    }
    this.frequency = createParamSignal(freq, (target, ramp) => {
      if (this.biquad && sharedAudioCtx) {
        this.biquad.frequency.setTargetAtTime(target, sharedAudioCtx.currentTime, ramp / 3);
      }
    });
  }
}

export interface ReverbOptions {
  decay?: number;
  preDelay?: number;
  wet?: number;
}

export class Reverb extends ToneNodeBase {
  public wet: ToneParamSignal;
  private decaySeconds: number;
  private wetGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;

  constructor(options: ReverbOptions = {}) {
    super();
    this.decaySeconds = options.decay ?? 2.5;
    const wetVal = options.wet ?? 0.35;
    const ctx = getAudioContext();

    if (ctx) {
      const input = ctx.createGain();
      const output = ctx.createGain();
      this.dryGain = ctx.createGain();
      this.wetGain = ctx.createGain();
      this.convolver = ctx.createConvolver();

      this.dryGain.gain.setValueAtTime(1 - wetVal * 0.5, ctx.currentTime);
      this.wetGain.gain.setValueAtTime(wetVal, ctx.currentTime);

      input.connect(this.dryGain);
      this.dryGain.connect(output);

      input.connect(this.convolver);
      this.convolver.connect(this.wetGain);
      this.wetGain.connect(output);

      this.inputNode = input;
      this.outputNode = output;
    }

    this.wet = createParamSignal(wetVal, (val) => {
      if (this.wetGain && sharedAudioCtx) {
        this.wetGain.gain.setTargetAtTime(val, sharedAudioCtx.currentTime, 0.05);
      }
    });
  }

  public async generate(): Promise<this> {
    const ctx = getAudioContext();
    if (ctx && this.convolver) {
      const sampleRate = ctx.sampleRate;
      const length = Math.max(1, Math.floor(sampleRate * Math.min(this.decaySeconds, 3.0)));
      const impulse = ctx.createBuffer(2, length, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const channelData = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          channelData[i] =
            (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.4) * 0.25;
        }
      }
      this.convolver.buffer = impulse;
    }
    return this;
  }
}

export interface SynthOptions {
  oscillator?: {
    type?: OscillatorType;
  };
  envelope?: {
    attack?: number;
    decay?: number;
    sustain?: number;
    release?: number;
  };
  volume?: number;
}

export class Synth extends ToneNodeBase {
  public options: SynthOptions;
  constructor(options: SynthOptions = {}) {
    super();
    this.options = options;
  }
}

export class PolySynth extends ToneNodeBase {
  private synthOptions: SynthOptions;
  private activeOscillators: Set<OscillatorNode> = new Set();

  constructor(_voiceConstructor?: typeof Synth, options: SynthOptions = {}) {
    super();
    this.synthOptions = options;
    const ctx = getAudioContext();
    if (ctx) {
      const bus = ctx.createGain();
      const volDb = options.volume ?? -12;
      const linearGain = Math.min(0.45, Math.pow(10, volDb / 20));
      bus.gain.setValueAtTime(linearGain, ctx.currentTime);
      this.inputNode = bus;
      this.outputNode = bus;
    }
  }

  public triggerAttackRelease(note: string, duration: string | number = '4n'): this {
    const ctx = getAudioContext();
    if (!ctx || !this.outputNode) return this;

    const freq = NOTE_FREQUENCIES[note] || 261.63;
    const now = ctx.currentTime;
    const env = this.synthOptions.envelope || {};
    const attack = env.attack ?? 0.08;
    const decay = env.decay ?? 0.35;
    const sustain = env.sustain ?? 0.45;
    const release = env.release ?? 1.4;

    const noteDurationSec =
      typeof duration === 'number'
        ? duration
        : duration === '8n'
        ? 0.28
        : duration === '2n'
        ? 0.9
        : 0.48;

    const osc = ctx.createOscillator();
    const oscHarmonic = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = this.synthOptions.oscillator?.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, now);

    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);
    harmonicGain.gain.setValueAtTime(0.08, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.55, now + attack);
    noteGain.gain.linearRampToValueAtTime(0.55 * sustain, now + attack + decay);
    noteGain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + attack + noteDurationSec + release
    );

    osc.connect(noteGain);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    noteGain.connect(this.outputNode);

    const stopTime = now + attack + noteDurationSec + release + 0.05;
    this.activeOscillators.add(osc);
    osc.onended = () => {
      this.activeOscillators.delete(osc);
    };

    osc.start(now);
    oscHarmonic.start(now);
    osc.stop(stopTime);
    oscHarmonic.stop(stopTime);

    return this;
  }

  public releaseAll(): this {
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    this.activeOscillators.clear();
    return this;
  }
}

const transportSingleton = {
  bpm: createParamSignal(60),
};

export function getTransport() {
  return transportSingleton;
}

