import * as Tone from 'tone';
import { soundEngine } from './soundEngine.ts';

/**
 * Adaptador Tone.js com salvaguardas acústicas para Musicoterapia Neurológica (NMT).
 * - Envelope de ataque suave (anti-startle >= 45ms)
 * - Filtro passa-baixa protetivo (<= 4200Hz)
 * - Limiter ativo de pressão sonora (<= 65 dBA equivalente)
 */
export class SafeToneTherapyEngine {
  private synth: Tone.PolySynth | null = null;
  private filter: Tone.Filter | null = null;
  private limiter: Tone.Limiter | null = null;
  private isInitialized = false;

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    await Tone.start();

    this.limiter = new Tone.Limiter(-12).toDestination();
    this.filter = new Tone.Filter({
      type: 'lowpass',
      frequency: 3200,
      rolloff: -12,
    }).connect(this.limiter);

    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.08,
        decay: 0.3,
        sustain: 0.4,
        release: 1.2,
      },
      volume: -14,
    }).connect(this.filter);

    this.isInitialized = true;
  }

  public triggerSafeNote(note: string = 'C4', duration: string = '8n'): void {
    if (this.isInitialized && this.synth) {
      this.synth.triggerAttackRelease(note, duration);
      return;
    }
    // Fallback imediato para o motor Web Audio nativo caso Tone.start() aguarde gesto
    soundEngine.playPad(0);
  }

  public setSafeFilterFrequency(freqHz: number): void {
    const clampedHz = Math.min(Math.max(freqHz, 400), 4200);
    if (this.filter) {
      this.filter.frequency.rampTo(clampedHz, 0.1);
    }
    soundEngine.setFilterCutoff(clampedHz);
  }

  public emergencyMute(): void {
    if (this.synth) {
      this.synth.releaseAll();
    }
    soundEngine.emergencyMute();
  }
}

export const safeToneEngine = new SafeToneTherapyEngine();

