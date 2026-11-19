import * as Tone from 'tone';
import { soundEngine as legacySoundEngine } from '../../audio/soundEngine.ts';

export type PentatonicNote = 'C4' | 'D4' | 'E4' | 'G4' | 'A4';

export interface ResonareAudioConfig {
  bpm: number;
  filterCutoffHz: number;
  reverbWet: number;
  safeLimitDba: number;
}

/**
 * Engine de Áudio Central do Resonare (src/lib/audio/soundEngine.ts)
 * - Síntese sonora local (zero latência de rede) com Tone.js PolySynth + Reverb
 * - Conforto sensorial: ataque suave >= 80ms, filtro passa-baixa protetivo e limiter <= 65 dBA
 */
export class ResonareToneEngine {
  private synth: Tone.PolySynth | null = null;
  private reverb: Tone.Reverb | null = null;
  private filter: Tone.Filter | null = null;
  private limiter: Tone.Limiter | null = null;
  private ready = false;
  private muted = false;

  private config: ResonareAudioConfig = {
    bpm: 60,
    filterCutoffHz: 3200,
    reverbWet: 0.35,
    safeLimitDba: 65,
  };

  public async init(): Promise<void> {
    if (this.ready && this.synth) return;

    await Tone.start();

    this.limiter = new Tone.Limiter(-10).toDestination();
    this.reverb = new Tone.Reverb({
      decay: 2.8,
      preDelay: 0.04,
      wet: this.config.reverbWet,
    });
    await this.reverb.generate();

    this.filter = new Tone.Filter({
      type: 'lowpass',
      frequency: this.config.filterCutoffHz,
      rolloff: -12,
    });

    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.08,
        decay: 0.35,
        sustain: 0.45,
        release: 1.4,
      },
      volume: -12,
    });

    this.synth.chain(this.filter, this.reverb, this.limiter);
    Tone.getTransport().bpm.value = this.config.bpm;
    this.ready = true;
  }

  public async playPentatonicNote(
    note: PentatonicNote,
    duration: string = '4n',
    padIndex: number = 0
  ): Promise<void> {
    if (this.muted) return;

    try {
      await this.init();
      if (this.synth) {
        this.synth.triggerAttackRelease(note, duration);
        return;
      }
    } catch {
      // Fallback imediato para Web Audio API nativa em navegadores com bloqueio de autoplay
    }
    legacySoundEngine.playPad(padIndex, 'Madeira Macia');
  }

  public updateConfig(partial: Partial<ResonareAudioConfig>): void {
    this.config = { ...this.config, ...partial };
    if (partial.bpm) {
      try {
        Tone.getTransport().bpm.rampTo(partial.bpm, 0.2);
      } catch {
        // Ignore if transport is not yet started
      }
      legacySoundEngine.setBpm(partial.bpm);
    }
    if (partial.filterCutoffHz && this.filter) {
      const safeHz = Math.min(4200, Math.max(400, partial.filterCutoffHz));
      this.filter.frequency.rampTo(safeHz, 0.1);
      legacySoundEngine.setFilterCutoff(safeHz);
    }
    if (typeof partial.reverbWet === 'number' && this.reverb) {
      this.reverb.wet.value = Math.min(0.7, Math.max(0, partial.reverbWet));
    }
  }

  public setSensoryPause(paused: boolean): void {
    this.muted = paused;
    if (paused) {
      this.synth?.releaseAll();
      legacySoundEngine.emergencyMute();
    } else {
      legacySoundEngine.unmute();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public dispose(): void {
    this.synth?.dispose();
    this.reverb?.dispose();
    this.filter?.dispose();
    this.limiter?.dispose();
    this.ready = false;
  }
}

export const resonareAudioEngine = new ResonareToneEngine();
export { legacySoundEngine as soundEngine };

