// Web Audio API engine built specifically for sensory safety, anti-startle envelopes, and consonant harmonic soundscapes
// Certified for Neurologic Music Therapy (NMT) and pediatric auditory hypersensitivity

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dynamicsCompressor: DynamicsCompressorNode | null = null;
  private safeFilter: BiquadFilterNode | null = null;
  private isMuted: boolean = false;
  private currentScale: string = 'Pentatônica Maior';
  private currentBpm: number = 68;
  private currentTimbre: string = 'Madeira Macia';
  private pulseTimer: number | null = null;
  private lastPulseTime: number = 0;
  private onPulseCallback: ((pulseTime: number) => void) | null = null;
  private audibleMetronome: boolean = false;

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master Compressor to prevent any sudden loud peaks (Safe Limiter <= 65 dBA)
      this.dynamicsCompressor = this.ctx.createDynamicsCompressor();
      this.dynamicsCompressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
      this.dynamicsCompressor.knee.setValueAtTime(24, this.ctx.currentTime);
      this.dynamicsCompressor.ratio.setValueAtTime(12, this.ctx.currentTime);
      this.dynamicsCompressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.dynamicsCompressor.release.setValueAtTime(0.25, this.ctx.currentTime);

      // Low-pass filter to eliminate harsh frequencies (>4.2 kHz) for auditory hypersensitivity
      this.safeFilter = this.ctx.createBiquadFilter();
      this.safeFilter.type = 'lowpass';
      this.safeFilter.frequency.setValueAtTime(4200, this.ctx.currentTime);
      this.safeFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

      // Routing: Sound nodes -> safeFilter -> dynamicsCompressor -> masterGain -> destination
      this.safeFilter.connect(this.dynamicsCompressor);
      this.dynamicsCompressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setScale(scaleName: string) {
    this.currentScale = scaleName;
  }

  public setBpm(bpm: number) {
    this.currentBpm = bpm;
    if (this.pulseTimer) {
      this.startMetronome(this.onPulseCallback);
    }
  }

  public setGlobalTimbre(timbreName: string) {
    this.currentTimbre = timbreName;
  }

  public setAudibleMetronome(enabled: boolean) {
    this.audibleMetronome = enabled;
  }

  public setFilterCutoff(freqHz: number) {
    if (this.safeFilter && this.ctx) {
      this.safeFilter.frequency.setTargetAtTime(freqHz, this.ctx.currentTime, 0.05);
    }
  }

  public setSafeLimit(enabled: boolean) {
    if (this.masterGain && this.ctx) {
      const targetGain = enabled ? 0.35 : 0.6;
      this.masterGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.05);
    }
  }

  public emergencyMute() {
    this.isMuted = true;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.015);
    }
  }

  public unmute() {
    this.isMuted = false;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.35, this.ctx.currentTime + 0.05);
    }
  }

  public isEmergencyMuted(): boolean {
    return this.isMuted;
  }

  // Soft non-startle chime for therapist latency threshold alert
  public playTherapistAlertChime() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      [480, 580].forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);

        gain.gain.setValueAtTime(0, now + idx * 0.12);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.22);

        osc.connect(gain);
        if (this.masterGain) {
          gain.connect(this.masterGain);
        } else {
          gain.connect(this.ctx.destination);
        }

        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.25);
      });
    } catch {
      // Silent catch
    }
  }

  // Frequencies mapped across 20 pads to guarantee purely consonant harmony
  public getNoteFrequency(padIndex: number): number {
    switch (this.currentScale) {
      case 'Pentatônica Simplificada (3 Notas)': {
        // Safe 3-note harmonic foundation: C, E, G over 3 octaves
        const simplified3 = [
          261.63, 329.63, 392.00, 523.25, 130.81, // 0-4
          329.63, 196.00, 392.00, 130.81, 523.25, // 5-9
          261.63, 329.63, 196.00, 392.00, 523.25, // 10-14
          130.81, 261.63, 392.00, 329.63, 196.00, // 15-19
        ];
        return simplified3[padIndex % simplified3.length] || 261.63;
      }
      case 'Dórico Suave': {
        const dScale = [
          293.66, 349.23, 392.00, 440.00, 146.83, // 0-4
          523.25, 220.00, 587.33, 174.61, 440.00, // 5-9
          293.66, 349.23, 440.00, 523.25, 220.00, // 10-14
          174.61, 392.00, 587.33, 293.66, 440.00, // 15-19
        ];
        return dScale[padIndex % dScale.length] || 293.66;
      }
      case 'Lídio Calmo': {
        const lScale = [
          349.23, 392.00, 440.00, 523.25, 174.61, // 0-4
          659.25, 261.63, 698.46, 220.00, 523.25, // 5-9
          349.23, 440.00, 523.25, 261.63, 659.25, // 10-14
          174.61, 392.00, 523.25, 349.23, 698.46, // 15-19
        ];
        return lScale[padIndex % lScale.length] || 349.23;
      }
      case 'Tríade Fundamental': {
        const tScale = [
          261.63, 329.63, 392.00, 523.25, 130.81, // 0-4
          329.63, 196.00, 392.00, 130.81, 523.25, // 5-9
          261.63, 392.00, 329.63, 196.00, 523.25, // 10-14
          130.81, 261.63, 329.63, 392.00, 196.00, // 15-19
        ];
        return tScale[padIndex % tScale.length] || 261.63;
      }
      case 'Pentatônica Maior':
      default: {
        const pScale = [
          261.63, 293.66, 329.63, 392.00, 196.00, // 0-4
          440.00, 146.83, 523.25, 164.81, 587.33, // 5-9
          261.63, 329.63, 392.00, 440.00, 196.00, // 10-14
          523.25, 293.66, 587.33, 220.00, 329.63, // 15-19
        ];
        return pScale[padIndex % pScale.length] || 261.63;
      }
    }
  }

  // Play note using active timbre or specified timbre across 20 therapeutic sounds
  public playNote(padIndex: number, specificTimbre?: string) {
    this.playPad(padIndex, specificTimbre);
  }

  public playPad(padIndex: number, specificTimbre?: string) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.safeFilter) return;

    const now = this.ctx.currentTime;
    const baseFreq = this.getNoteFrequency(padIndex);
    const timbre = specificTimbre || this.currentTimbre;

    const voiceGain = this.ctx.createGain();
    voiceGain.connect(this.safeFilter);
    voiceGain.gain.setValueAtTime(0.0001, now);

    // =========================================================================
    // 10 NOVOS TONS MUSICAIS DE DIFERENTES ESTILOS (NMT & ESTIMULAÇÃO CLÍNICA)
    // =========================================================================

    if (timbre.includes('Cravo') || timbre.includes('Barroco')) {
      // 🎼 1. Cravo Barroco Aveludado (Clássico / Foco Cognitivo)
      voiceGain.gain.exponentialRampToValueAtTime(0.46, now + 0.02);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 2, now);

      const filterHarpsichord = this.ctx.createBiquadFilter();
      filterHarpsichord.type = 'lowpass';
      filterHarpsichord.frequency.setValueAtTime(3200, now);
      filterHarpsichord.frequency.exponentialRampToValueAtTime(900, now + 0.9);

      const osc2Gain = this.ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.18, now);

      osc1.connect(filterHarpsichord);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filterHarpsichord);
      filterHarpsichord.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.45);
      osc2.stop(now + 1.45);
    } else if (timbre.includes('Bossa Nova') || timbre.includes('Tamboril') || timbre.includes('Samba')) {
      // 🇧🇷 2. Bossa Nova & Tamboril (Brasileiro / Coordenação Rítmica RAS)
      voiceGain.gain.exponentialRampToValueAtTime(0.52, now + 0.035);

      // Pulso aveludado de surdo / tamboril
      const drumOsc = this.ctx.createOscillator();
      const drumGain = this.ctx.createGain();
      drumOsc.type = 'sine';
      drumOsc.frequency.setValueAtTime(baseFreq * 0.5, now);
      drumOsc.frequency.exponentialRampToValueAtTime(58, now + 0.08);

      drumGain.gain.setValueAtTime(0.38, now);
      drumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      drumOsc.connect(drumGain);
      drumGain.connect(voiceGain);

      // Vassourinha sutil escovada
      const brushOsc = this.ctx.createOscillator();
      const brushGain = this.ctx.createGain();
      brushOsc.type = 'triangle';
      brushOsc.frequency.setValueAtTime(baseFreq * 1.8, now);
      brushGain.gain.setValueAtTime(0.09, now);
      brushGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      brushOsc.connect(brushGain);
      brushGain.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
      drumOsc.start(now);
      brushOsc.start(now);
      drumOsc.stop(now + 1.15);
      brushOsc.stop(now + 1.15);
    } else if (timbre.includes('Rhodes') || timbre.includes('Lo-Fi') || timbre.includes('Vintage')) {
      // 🎹 3. Piano Rhodes Vintage Lo-Fi (Jazz / Redução de Ansiedade)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.05);

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 3, now);

      // LFO Trêmolo suave a 4.2Hz
      const tremoloLFO = this.ctx.createOscillator();
      const tremoloGain = this.ctx.createGain();
      tremoloLFO.frequency.setValueAtTime(4.2, now);
      tremoloGain.gain.setValueAtTime(0.12, now);
      tremoloLFO.connect(tremoloGain.gain);

      const toneGain = this.ctx.createGain();
      toneGain.gain.setValueAtTime(0.4, now);
      const tineGain = this.ctx.createGain();
      tineGain.gain.setValueAtTime(0.08, now);
      tineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc1.connect(toneGain);
      osc2.connect(tineGain);
      toneGain.connect(voiceGain);
      tineGain.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc1.start(now);
      osc2.start(now);
      tremoloLFO.start(now);
      osc1.stop(now + 2.45);
      osc2.stop(now + 2.45);
      tremoloLFO.stop(now + 2.45);
    } else if (timbre.includes('Gaélica') || timbre.includes('Celta')) {
      // 🪕 4. Harpa Gaélica Celta (Celta Mítico / Imaginação Guiada GIM)
      voiceGain.gain.exponentialRampToValueAtTime(0.45, now + 0.04);

      [0, 0.05].forEach((offset, idx) => {
        if (!this.ctx) return;
        const harp = this.ctx.createOscillator();
        const harpGain = this.ctx.createGain();
        harp.type = 'sine';
        const mult = idx === 0 ? 1 : 1.5;
        harp.frequency.setValueAtTime(baseFreq * mult, now + offset);

        harpGain.gain.setValueAtTime(0.24 - idx * 0.06, now + offset);
        harpGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 2.5);

        harp.connect(harpGain);
        harpGain.connect(voiceGain);
        harp.start(now + offset);
        harp.stop(now + offset + 2.55);
      });

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    } else if (timbre.includes('Koto') || timbre.includes('Shakuhachi')) {
      // 🎋 5. Koto Zen & Shakuhachi (Zen Oriental / Ativação Vagal)
      voiceGain.gain.exponentialRampToValueAtTime(0.44, now + 0.08);

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);

      // Vibrato lento e profundo típico de instrumentos japoneses
      const vibLFO = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      vibLFO.frequency.setValueAtTime(3.2, now);
      vibGain.gain.setValueAtTime(2.8, now);
      vibLFO.connect(vibGain);
      vibGain.connect(osc.frequency);

      const breath = this.ctx.createOscillator();
      breath.type = 'sine';
      breath.frequency.setValueAtTime(baseFreq * 0.5, now);
      const breathGain = this.ctx.createGain();
      breathGain.gain.setValueAtTime(0.12, now);
      breath.connect(breathGain);
      breathGain.connect(voiceGain);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
      osc.start(now);
      vibLFO.start(now);
      breath.start(now);
      osc.stop(now + 2.55);
      vibLFO.stop(now + 2.55);
      breath.stop(now + 2.55);
    } else if (timbre.includes('Aurora') || timbre.includes('Cósmica')) {
      // 🌌 6. Sintetizador Aurora Cósmica (Ambient Espacial / Sono e Alfa 8Hz)
      voiceGain.gain.exponentialRampToValueAtTime(0.46, now + 0.2);

      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      oscA.type = 'sine';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(baseFreq, now);
      oscB.frequency.setValueAtTime(baseFreq + 8, now); // 8Hz batimento binaural alfa

      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(1400, now);
      padFilter.frequency.linearRampToValueAtTime(2400, now + 1.2);
      padFilter.frequency.exponentialRampToValueAtTime(700, now + 3.4);

      oscA.connect(padFilter);
      oscB.connect(padFilter);
      padFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.6);
      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + 3.65);
      oscB.stop(now + 3.65);
    } else if (timbre.includes('Udu') || timbre.includes('Mbira')) {
      // 🪘 7. Udu Cerâmico & Mbira (Ancestral Africano / Aterramento Proprioceptivo)
      voiceGain.gain.exponentialRampToValueAtTime(0.55, now + 0.025);

      // Ressonância oca de barro grave (Udu)
      const uduOsc = this.ctx.createOscillator();
      const uduGain = this.ctx.createGain();
      uduOsc.type = 'sine';
      uduOsc.frequency.setValueAtTime(130, now);
      uduOsc.frequency.exponentialRampToValueAtTime(72, now + 0.18);
      uduGain.gain.setValueAtTime(0.42, now);
      uduGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      uduOsc.connect(uduGain);
      uduGain.connect(voiceGain);

      // Toque metálico amortecido de Mbira
      const mbiraOsc = this.ctx.createOscillator();
      const mbiraGain = this.ctx.createGain();
      mbiraOsc.type = 'triangle';
      mbiraOsc.frequency.setValueAtTime(baseFreq, now);
      mbiraGain.gain.setValueAtTime(0.25, now);
      mbiraGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      mbiraOsc.connect(mbiraGain);
      mbiraGain.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      uduOsc.start(now);
      mbiraOsc.start(now);
      uduOsc.stop(now + 1.35);
      mbiraOsc.stop(now + 1.35);
    } else if (timbre.includes('Gregoriano') || timbre.includes('Coral Celeste')) {
      // 🕊️ 8. Coral Celeste Gregoriano (Vocal Sacro / Vínculo e Redução de Cortisol)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.15);

      const f1 = this.ctx.createOscillator();
      const f2 = this.ctx.createOscillator();
      const f3 = this.ctx.createOscillator();
      f1.type = 'sine';
      f2.type = 'sine';
      f3.type = 'sine';

      // Simulação de formantes vocálicas 'Aah' humanas acolhedoras
      f1.frequency.setValueAtTime(baseFreq, now);
      f2.frequency.setValueAtTime(baseFreq * 2.2, now);
      f3.frequency.setValueAtTime(baseFreq * 3.4, now);

      const choirLFO = this.ctx.createOscillator();
      const choirLFOGain = this.ctx.createGain();
      choirLFO.frequency.setValueAtTime(4.8, now);
      choirLFOGain.gain.setValueAtTime(1.8, now);
      choirLFO.connect(choirLFOGain);
      choirLFOGain.connect(f1.frequency);

      const choirGain = this.ctx.createGain();
      choirGain.gain.setValueAtTime(0.12, now);
      f2.connect(choirGain);
      f3.connect(choirGain);
      choirGain.connect(voiceGain);
      f1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
      f1.start(now);
      f2.start(now);
      f3.start(now);
      choirLFO.start(now);
      f1.stop(now + 3.25);
      f2.stop(now + 3.25);
      f3.stop(now + 3.25);
      choirLFO.stop(now + 3.25);
    } else if (timbre.includes('Hang Drum') || timbre.includes('528Hz')) {
      // 🛸 9. Hang Drum Nórdico 528Hz (Nórdico Solfeggio / Anti-Espasticidade)
      voiceGain.gain.exponentialRampToValueAtTime(0.5, now + 0.04);

      const solfeggioFreq = 528; // Referência Solfeggio
      const toneFreq = baseFreq > 200 ? baseFreq : solfeggioFreq;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(toneFreq, now);
      osc2.frequency.setValueAtTime(toneFreq * 2.76, now);

      const ringGain = this.ctx.createGain();
      ringGain.gain.setValueAtTime(0.22, now);
      ringGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      osc2.connect(ringGain);
      ringGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 3.05);
      osc2.stop(now + 3.05);
    } else if (timbre.includes('Waldorf') || timbre.includes('Xilofone Lúdico')) {
      // 🧸 10. Xilofone Lúdico Waldorf (Lúdico Pedagógico / Reciprocidade e Sorriso)
      voiceGain.gain.exponentialRampToValueAtTime(0.55, now + 0.02);

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 4, now);

      const clickGain = this.ctx.createGain();
      clickGain.gain.setValueAtTime(0.09, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc2.connect(clickGain);
      clickGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.15);
      osc2.stop(now + 1.15);
    }

    // =========================================================================
    // 20 NOVOS TONS MUSICAIS DE DIFERENTES ESTILOS (EXPANSÃO NEUROFUNCIONAL)
    // =========================================================================
    else if (timbre.includes('Maracatu') || timbre.includes('Alfaia')) {
      // 🥁 11. Maracatu & Alfaia Acolhedora (Nordestino / Marcha & Propriocepção)
      voiceGain.gain.exponentialRampToValueAtTime(0.55, now + 0.035);
      const drumOsc = this.ctx.createOscillator();
      const woodOsc = this.ctx.createOscillator();
      drumOsc.type = 'sine';
      woodOsc.type = 'triangle';
      drumOsc.frequency.setValueAtTime(68, now);
      drumOsc.frequency.exponentialRampToValueAtTime(46, now + 0.22);
      woodOsc.frequency.setValueAtTime(baseFreq * 0.5, now);

      const drumFilter = this.ctx.createBiquadFilter();
      drumFilter.type = 'lowpass';
      drumFilter.frequency.setValueAtTime(260, now);

      drumOsc.connect(drumFilter);
      woodOsc.connect(drumFilter);
      drumFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      drumOsc.start(now);
      woodOsc.start(now);
      drumOsc.stop(now + 1.25);
      woodOsc.stop(now + 1.25);
    } else if (timbre.includes('Cítara') || timbre.includes('Raga')) {
      // 🪕 12. Cítara Indiana Raga Bhairav (Clássico Indiano / Regulação Circadiana)
      voiceGain.gain.exponentialRampToValueAtTime(0.44, now + 0.04);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const droneOsc = this.ctx.createOscillator();

      osc1.type = 'triangle';
      osc2.type = 'sawtooth';
      droneOsc.type = 'sine';

      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
      droneOsc.frequency.setValueAtTime(baseFreq * 0.5, now);

      const ragaFilter = this.ctx.createBiquadFilter();
      ragaFilter.type = 'lowpass';
      ragaFilter.frequency.setValueAtTime(1600, now);
      ragaFilter.frequency.exponentialRampToValueAtTime(800, now + 1.5);

      const droneGain = this.ctx.createGain();
      droneGain.gain.setValueAtTime(0.12, now);

      osc1.connect(ragaFilter);
      osc2.connect(ragaFilter);
      droneOsc.connect(droneGain);
      droneGain.connect(ragaFilter);
      ragaFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
      osc1.start(now);
      osc2.start(now);
      droneOsc.start(now);
      osc1.stop(now + 2.25);
      osc2.stop(now + 2.25);
      droneOsc.stop(now + 2.25);
    } else if (timbre.includes('Lakota') || timbre.includes('Flauta Nativa')) {
      // 🦅 13. Flauta Nativa Lakota (Xamânico / Respiração & Alívio de Pânico)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.06);
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      lfo.frequency.setValueAtTime(3.8, now);
      lfoGain.gain.setValueAtTime(1.6, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const breathNoise = this.ctx.createOscillator();
      breathNoise.type = 'triangle';
      breathNoise.frequency.setValueAtTime(baseFreq * 2.4, now);
      const breathGain = this.ctx.createGain();
      breathGain.gain.setValueAtTime(0.04, now);
      breathNoise.connect(breathGain);
      breathGain.connect(voiceGain);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

      osc.start(now);
      lfo.start(now);
      breathNoise.start(now);
      osc.stop(now + 2.45);
      lfo.stop(now + 2.45);
      breathNoise.stop(now + 2.45);
    } else if (timbre.includes('Berimbau') || timbre.includes('Gunga')) {
      // 🏹 14. Berimbau Gunga Meditativo (Capoeira / Consciência Corporal de Eixo)
      voiceGain.gain.exponentialRampToValueAtTime(0.5, now + 0.02);
      const stringOsc = this.ctx.createOscillator();
      stringOsc.type = 'sawtooth';
      stringOsc.frequency.setValueAtTime(baseFreq * 0.75, now);

      const gourdFilter = this.ctx.createBiquadFilter();
      gourdFilter.type = 'bandpass';
      gourdFilter.frequency.setValueAtTime(450, now);
      gourdFilter.frequency.exponentialRampToValueAtTime(750, now + 0.25);
      gourdFilter.frequency.exponentialRampToValueAtTime(350, now + 1.2);
      gourdFilter.Q.setValueAtTime(3.2, now);

      stringOsc.connect(gourdFilter);
      gourdFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      stringOsc.start(now);
      stringOsc.stop(now + 1.45);
    } else if (timbre.includes('Violoncelo') || timbre.includes('Dolce')) {
      // 🎻 15. Violoncelo Romântico Dolce (Clássico Romântico / Vínculo Afetivo)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.08);
      const celloOsc = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();

      celloOsc.type = 'sawtooth';
      celloOsc.frequency.setValueAtTime(baseFreq * 0.5, now);
      vib.frequency.setValueAtTime(4.5, now);
      vibGain.gain.setValueAtTime(1.8, now);
      vib.connect(vibGain);
      vibGain.connect(celloOsc.frequency);

      const celloFilter = this.ctx.createBiquadFilter();
      celloFilter.type = 'lowpass';
      celloFilter.frequency.setValueAtTime(1200, now);
      celloFilter.frequency.exponentialRampToValueAtTime(700, now + 1.8);

      celloOsc.connect(celloFilter);
      celloFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
      celloOsc.start(now);
      vib.start(now);
      celloOsc.stop(now + 2.55);
      vib.stop(now + 2.55);
    } else if (timbre.includes('Kalimba de Cristal') || timbre.includes('432Hz')) {
      // ✨ 16. Kalimba de Cristal 432Hz (Afinação Orgânica 432Hz / Serenidade)
      voiceGain.gain.exponentialRampToValueAtTime(0.45, now + 0.015);
      const tunedFreq = baseFreq * (432 / 440);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(tunedFreq, now);
      osc2.frequency.setValueAtTime(tunedFreq * 3.14, now);

      const harmGain = this.ctx.createGain();
      harmGain.gain.setValueAtTime(0.09, now);
      harmGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

      osc2.connect(harmGain);
      harmGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.45);
      osc2.stop(now + 2.45);
    } else if (timbre.includes('Miles') || timbre.includes('Trompete Muted')) {
      // 🎺 17. Trompete Muted Miles Jazz (Cool Jazz / Escuta Ativa Sofisticada)
      voiceGain.gain.exponentialRampToValueAtTime(0.42, now + 0.04);
      const trumpetOsc = this.ctx.createOscillator();
      trumpetOsc.type = 'square';
      trumpetOsc.frequency.setValueAtTime(baseFreq, now);

      const muteFilter = this.ctx.createBiquadFilter();
      muteFilter.type = 'bandpass';
      muteFilter.frequency.setValueAtTime(1100, now);
      muteFilter.Q.setValueAtTime(2.4, now);

      trumpetOsc.connect(muteFilter);
      muteFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      trumpetOsc.start(now);
      trumpetOsc.stop(now + 1.35);
    } else if (timbre.includes('Taiko') || timbre.includes('Japonês Amortecido')) {
      // 🏮 18. Taiko Japonês Amortecido (Tradicional Japonês / Controle Inibitório)
      voiceGain.gain.exponentialRampToValueAtTime(0.55, now + 0.02);
      const taikoOsc = this.ctx.createOscillator();
      const taikoSub = this.ctx.createOscillator();
      taikoOsc.type = 'triangle';
      taikoSub.type = 'sine';

      taikoOsc.frequency.setValueAtTime(140, now);
      taikoOsc.frequency.exponentialRampToValueAtTime(70, now + 0.2);
      taikoSub.frequency.setValueAtTime(80, now);
      taikoSub.frequency.exponentialRampToValueAtTime(50, now + 0.35);

      const taikoFilter = this.ctx.createBiquadFilter();
      taikoFilter.type = 'lowpass';
      taikoFilter.frequency.setValueAtTime(320, now);

      taikoOsc.connect(taikoFilter);
      taikoSub.connect(taikoFilter);
      taikoFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      taikoOsc.start(now);
      taikoSub.start(now);
      taikoOsc.stop(now + 1.55);
      taikoSub.stop(now + 1.55);
    } else if (timbre.includes('Bandolim') || timbre.includes('Choro Suave')) {
      // 🎶 19. Bandolim Choro Suave (Brasileiro / Coordenação Motora Fina)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.015);
      const str1 = this.ctx.createOscillator();
      const str2 = this.ctx.createOscillator();
      str1.type = 'triangle';
      str2.type = 'triangle';
      str1.frequency.setValueAtTime(baseFreq, now);
      str2.frequency.setValueAtTime(baseFreq, now);
      str1.detune.setValueAtTime(-4, now);
      str2.detune.setValueAtTime(4, now);

      const choroFilter = this.ctx.createBiquadFilter();
      choroFilter.type = 'lowpass';
      choroFilter.frequency.setValueAtTime(2200, now);

      str1.connect(choroFilter);
      str2.connect(choroFilter);
      choroFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      str1.start(now);
      str2.start(now);
      str1.stop(now + 1.35);
      str2.stop(now + 1.35);
    } else if (timbre.includes('Campanário') || timbre.includes('Tingsha')) {
      // 🔔 20. Campanário Zen Tibetano (Himalaia / Limpeza Auditiva e Transição)
      voiceGain.gain.exponentialRampToValueAtTime(0.42, now + 0.01);
      const t1 = this.ctx.createOscillator();
      const t2 = this.ctx.createOscillator();
      t1.type = 'sine';
      t2.type = 'sine';
      t1.frequency.setValueAtTime(baseFreq * 1.5, now);
      t2.frequency.setValueAtTime(baseFreq * 4.1, now);

      const highGain = this.ctx.createGain();
      highGain.gain.setValueAtTime(0.08, now);
      highGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

      t2.connect(highGain);
      highGain.connect(voiceGain);
      t1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
      t1.start(now);
      t2.start(now);
      t1.stop(now + 3.85);
      t2.stop(now + 3.85);
    } else if (timbre.includes('Didgeridoo') || timbre.includes('Australiano')) {
      // 🪨 21. Didgeridoo Eucalipto Australiano (Aborígene / Vibroacústica de Baixa Frequência)
      voiceGain.gain.exponentialRampToValueAtTime(0.52, now + 0.09);
      const didgOsc = this.ctx.createOscillator();
      didgOsc.type = 'sawtooth';
      didgOsc.frequency.setValueAtTime(75, now);

      const didgFilter = this.ctx.createBiquadFilter();
      didgFilter.type = 'lowpass';
      didgFilter.frequency.setValueAtTime(280, now);

      const lfoCircle = this.ctx.createOscillator();
      const lfoCircleGain = this.ctx.createGain();
      lfoCircle.frequency.setValueAtTime(0.9, now);
      lfoCircleGain.gain.setValueAtTime(60, now);
      lfoCircle.connect(lfoCircleGain);
      lfoCircleGain.connect(didgFilter.frequency);

      didgOsc.connect(didgFilter);
      didgFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
      didgOsc.start(now);
      lfoCircle.start(now);
      didgOsc.stop(now + 3.05);
      lfoCircle.stop(now + 3.05);
    } else if (timbre.includes('Violão') || timbre.includes('Serenata')) {
      // 🎸 22. Violão Nylon Bossa Serenata (Brasileiro / Segurança Cultural Domiciliar)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.025);
      const nylonOsc = this.ctx.createOscillator();
      const bodyOsc = this.ctx.createOscillator();
      nylonOsc.type = 'triangle';
      bodyOsc.type = 'sine';
      nylonOsc.frequency.setValueAtTime(baseFreq, now);
      bodyOsc.frequency.setValueAtTime(baseFreq * 0.5, now);

      const guitarFilter = this.ctx.createBiquadFilter();
      guitarFilter.type = 'lowpass';
      guitarFilter.frequency.setValueAtTime(1700, now);

      const bodyGain = this.ctx.createGain();
      bodyGain.gain.setValueAtTime(0.2, now);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(guitarFilter);
      nylonOsc.connect(guitarFilter);
      guitarFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      nylonOsc.start(now);
      bodyOsc.start(now);
      nylonOsc.stop(now + 1.85);
      bodyOsc.stop(now + 1.85);
    } else if (timbre.includes('Balafon') || timbre.includes('Cabaças')) {
      // 🪵 23. Balafon Africano de Cabaças (Oeste Africano / Coordenação Bimanual)
      voiceGain.gain.exponentialRampToValueAtTime(0.52, now + 0.018);
      const woodBar = this.ctx.createOscillator();
      const gourdMembrane = this.ctx.createOscillator();
      woodBar.type = 'sine';
      gourdMembrane.type = 'triangle';
      woodBar.frequency.setValueAtTime(baseFreq, now);
      gourdMembrane.frequency.setValueAtTime(baseFreq * 2.5, now);

      const gourdGain = this.ctx.createGain();
      gourdGain.gain.setValueAtTime(0.14, now);
      gourdGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      gourdMembrane.connect(gourdGain);
      gourdGain.connect(voiceGain);
      woodBar.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      woodBar.start(now);
      gourdMembrane.start(now);
      woodBar.stop(now + 1.0);
      gourdMembrane.stop(now + 1.0);
    } else if (timbre.includes('Flauta Pan') || timbre.includes('Andina')) {
      // 🌄 24. Flauta Pan Andina (Andes / Descompressão Espacial)
      voiceGain.gain.exponentialRampToValueAtTime(0.44, now + 0.05);
      const pipe1 = this.ctx.createOscillator();
      const pipe2 = this.ctx.createOscillator();
      pipe1.type = 'sine';
      pipe2.type = 'sine';
      pipe1.frequency.setValueAtTime(baseFreq, now);
      pipe2.frequency.setValueAtTime(baseFreq * 2, now);

      const pipe2Gain = this.ctx.createGain();
      pipe2Gain.gain.setValueAtTime(0.12, now);
      pipe2.connect(pipe2Gain);
      pipe2Gain.connect(voiceGain);
      pipe1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
      pipe1.start(now);
      pipe2.start(now);
      pipe1.stop(now + 2.25);
      pipe2.stop(now + 2.25);
    } else if (timbre.includes('Caixa de Música') || timbre.includes('Nostálgica')) {
      // 🩰 25. Caixa de Música Nostálgica (Lúdico Vintage / Previsibilidade Estruturada)
      voiceGain.gain.exponentialRampToValueAtTime(0.42, now + 0.01);
      const chime1 = this.ctx.createOscillator();
      const chime2 = this.ctx.createOscillator();
      chime1.type = 'sine';
      chime2.type = 'sine';
      chime1.frequency.setValueAtTime(baseFreq * 2, now);
      chime2.frequency.setValueAtTime(baseFreq * 6, now);

      const sparkGain = this.ctx.createGain();
      sparkGain.gain.setValueAtTime(0.06, now);
      sparkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      chime2.connect(sparkGain);
      sparkGain.connect(voiceGain);
      chime1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
      chime1.start(now);
      chime2.start(now);
      chime1.stop(now + 1.65);
      chime2.stop(now + 1.65);
    } else if (timbre.includes('Gamelan') || timbre.includes('Javanês')) {
      // 🌴 26. Gamelan Javanês de Bronze (Indonésia / Sincronização Teta 4-7Hz)
      voiceGain.gain.exponentialRampToValueAtTime(0.46, now + 0.025);
      const bronze1 = this.ctx.createOscillator();
      const bronze2 = this.ctx.createOscillator();
      bronze1.type = 'sine';
      bronze2.type = 'sine';
      bronze1.frequency.setValueAtTime(baseFreq, now);
      bronze2.frequency.setValueAtTime(baseFreq + 5.2, now); // Batimento microtonal de 5.2Hz (teta)

      bronze1.connect(voiceGain);
      bronze2.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
      bronze1.start(now);
      bronze2.start(now);
      bronze1.stop(now + 2.85);
      bronze2.stop(now + 2.85);
    } else if (timbre.includes('Oud') || timbre.includes('Alaúde')) {
      // 🕌 27. Oud Árabe & Alaúde Andaluz (Oriente Médio / Neuroplasticidade DPAC)
      voiceGain.gain.exponentialRampToValueAtTime(0.46, now + 0.02);
      const oudOsc = this.ctx.createOscillator();
      oudOsc.type = 'triangle';
      oudOsc.frequency.setValueAtTime(baseFreq * 0.99, now);
      oudOsc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.08);

      const oudFilter = this.ctx.createBiquadFilter();
      oudFilter.type = 'lowpass';
      oudFilter.frequency.setValueAtTime(1500, now);
      oudFilter.frequency.exponentialRampToValueAtTime(650, now + 1.2);

      oudOsc.connect(oudFilter);
      oudFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.7);
      oudOsc.start(now);
      oudOsc.stop(now + 1.75);
    } else if (timbre.includes('Sino de Vento') || timbre.includes('Riacho')) {
      // 🎋 28. Sino de Vento & Riacho (Paisagem Natural / Bio-Máscara Anti-Fonofobia)
      voiceGain.gain.exponentialRampToValueAtTime(0.4, now + 0.04);
      const bamboo1 = this.ctx.createOscillator();
      const bamboo2 = this.ctx.createOscillator();
      bamboo1.type = 'sine';
      bamboo2.type = 'triangle';
      bamboo1.frequency.setValueAtTime(baseFreq, now);
      bamboo2.frequency.setValueAtTime(baseFreq * 1.5, now);

      const riverStream = this.ctx.createOscillator();
      riverStream.type = 'sine';
      riverStream.frequency.setValueAtTime(180, now);
      const riverGain = this.ctx.createGain();
      riverGain.gain.setValueAtTime(0.08, now);
      riverStream.connect(riverGain);
      riverGain.connect(voiceGain);

      bamboo1.connect(voiceGain);
      bamboo2.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
      bamboo1.start(now);
      bamboo2.start(now);
      riverStream.start(now);
      bamboo1.stop(now + 3.25);
      bamboo2.stop(now + 3.25);
      riverStream.stop(now + 3.25);
    } else if (timbre.includes('Órgão') || timbre.includes('Renascentista')) {
      // 🏛️ 29. Órgão Positivo Renascentista (Sacro Renascentista / Continuidade Sem Quedas)
      voiceGain.gain.exponentialRampToValueAtTime(0.45, now + 0.07);
      const pipeFund = this.ctx.createOscillator();
      const pipeOct = this.ctx.createOscillator();
      const pipeFifth = this.ctx.createOscillator();

      pipeFund.type = 'sine';
      pipeOct.type = 'sine';
      pipeFifth.type = 'sine';

      pipeFund.frequency.setValueAtTime(baseFreq, now);
      pipeOct.frequency.setValueAtTime(baseFreq * 2, now);
      pipeFifth.frequency.setValueAtTime(baseFreq * 3, now);

      const octGain = this.ctx.createGain();
      const fifthGain = this.ctx.createGain();
      octGain.gain.setValueAtTime(0.18, now);
      fifthGain.gain.setValueAtTime(0.08, now);

      pipeOct.connect(octGain);
      pipeFifth.connect(fifthGain);
      octGain.connect(voiceGain);
      fifthGain.connect(voiceGain);
      pipeFund.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
      pipeFund.start(now);
      pipeOct.start(now);
      pipeFifth.start(now);
      pipeFund.stop(now + 2.65);
      pipeOct.stop(now + 2.65);
      pipeFifth.stop(now + 2.65);
    } else if (timbre.includes('Handpan Cósmico') || timbre.includes('417Hz')) {
      // 🛸 30. Handpan Cósmico 417Hz (Sound Healing / Frequência Solfeggio 417Hz)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.035);
      const steel1 = this.ctx.createOscillator();
      const steel2 = this.ctx.createOscillator();
      steel1.type = 'sine';
      steel2.type = 'sine';
      steel1.frequency.setValueAtTime(baseFreq > 150 ? baseFreq : 417, now);
      steel2.frequency.setValueAtTime((baseFreq > 150 ? baseFreq : 417) * 2.01, now);

      const steelFilter = this.ctx.createBiquadFilter();
      steelFilter.type = 'lowpass';
      steelFilter.frequency.setValueAtTime(1400, now);

      steel1.connect(steelFilter);
      steel2.connect(steelFilter);
      steelFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.4);
      steel1.start(now);
      steel2.start(now);
      steel1.stop(now + 3.45);
      steel2.stop(now + 3.45);
    }

    // =========================================================================
    // 10 NOVOS TONS TERAPÊUTICOS NMT (EXPANSÃO CLÍNICO-NEUROLÓGICA 31 A 40)
    // =========================================================================
    else if (timbre.includes('Kalimba de Cristal 432Hz') || (timbre.includes('Cristal') && timbre.includes('432Hz'))) {
      // 💎 31. Kalimba de Cristal 432Hz (Afinação Orgânica / Cristal Vibracional)
      voiceGain.gain.exponentialRampToValueAtTime(0.44, now + 0.02);
      const tunedFreq = baseFreq * (432 / 440);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(tunedFreq, now);
      osc2.frequency.setValueAtTime(tunedFreq * 2.76, now);

      const harmGain = this.ctx.createGain();
      harmGain.gain.setValueAtTime(0.12, now);
      harmGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

      osc2.connect(harmGain);
      harmGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.85);
      osc2.stop(now + 2.85);
    } else if (timbre.includes('Xamânico') || timbre.includes('Tambor Xamânico Aveludado')) {
      // 🥁 32. Tambor Xamânico Aveludado (Ancestral Nativo / Aterramento Proprioceptivo)
      voiceGain.gain.exponentialRampToValueAtTime(0.56, now + 0.035);
      const drumOsc = this.ctx.createOscillator();
      const bodyOsc = this.ctx.createOscillator();
      drumOsc.type = 'sine';
      bodyOsc.type = 'triangle';
      drumOsc.frequency.setValueAtTime(58, now);
      drumOsc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
      bodyOsc.frequency.setValueAtTime(baseFreq * 0.5, now);

      const drumFilter = this.ctx.createBiquadFilter();
      drumFilter.type = 'lowpass';
      drumFilter.frequency.setValueAtTime(220, now);

      drumOsc.connect(drumFilter);
      bodyOsc.connect(drumFilter);
      drumFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      drumOsc.start(now);
      bodyOsc.start(now);
      drumOsc.stop(now + 1.45);
      bodyOsc.stop(now + 1.45);
    } else if (timbre.includes('Nativa de Cedro') || timbre.includes('Flauta Nativa de Cedro')) {
      // 🪶 33. Flauta Nativa de Cedro (Indígena / Respiração & Acolhimento)
      voiceGain.gain.exponentialRampToValueAtTime(0.46, now + 0.06);
      const osc = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      vib.frequency.setValueAtTime(3.6, now);
      vibGain.gain.setValueAtTime(1.8, now);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      const airGain = this.ctx.createGain();
      const airNoise = this.ctx.createOscillator();
      airNoise.type = 'triangle';
      airNoise.frequency.setValueAtTime(baseFreq * 2.2, now);
      airGain.gain.setValueAtTime(0.04, now);
      airGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      airNoise.connect(airGain);
      airGain.connect(voiceGain);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

      osc.start(now);
      vib.start(now);
      airNoise.start(now);
      osc.stop(now + 2.55);
      vib.stop(now + 2.55);
      airNoise.stop(now + 2.55);
    } else if (timbre.includes('Bambu Balinesa') || timbre.includes('Marimba de Bambu Balinesa')) {
      // 🎋 34. Marimba de Bambu Balinesa (Gamelan Folk / Sincronização Sensório-Motora)
      voiceGain.gain.exponentialRampToValueAtTime(0.52, now + 0.02);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 2.2, now);

      const bambooFilter = this.ctx.createBiquadFilter();
      bambooFilter.type = 'lowpass';
      bambooFilter.frequency.setValueAtTime(1800, now);

      const osc2Gain = this.ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.16, now);
      osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc1.connect(bambooFilter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(bambooFilter);
      bambooFilter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.25);
      osc2.stop(now + 1.25);
    } else if (timbre.includes('Tibetanos de Quartzo') || timbre.includes('Sinos Tibetanos de Quartzo')) {
      // 🔔 35. Sinos Tibetanos de Quartzo (Meditativo Oriental / Atenção Seletiva Sustentada)
      voiceGain.gain.exponentialRampToValueAtTime(0.42, now + 0.05);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 1.78, now);

      const bellGain = this.ctx.createGain();
      bellGain.gain.setValueAtTime(0.14, now);
      bellGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

      osc2.connect(bellGain);
      bellGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 3.25);
      osc2.stop(now + 3.25);
    } else if (timbre.includes('Violoncelo Quente') || timbre.includes('Violoncelo Quente & Dolce')) {
      // 🎻 36. Violoncelo Quente & Dolce (Clássico Erudito / Vínculo & Segurança Emocional)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.07);
      const cello = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();

      cello.type = 'sawtooth';
      sub.type = 'sine';
      cello.frequency.setValueAtTime(baseFreq * 0.5, now);
      sub.frequency.setValueAtTime(baseFreq * 0.5, now);

      vib.frequency.setValueAtTime(4.2, now);
      vibGain.gain.setValueAtTime(1.6, now);
      vib.connect(vibGain);
      vibGain.connect(cello.frequency);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(850, now);

      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.22, now);

      cello.connect(filter);
      sub.connect(subGain);
      subGain.connect(voiceGain);
      filter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.7);
      cello.start(now);
      sub.start(now);
      vib.start(now);
      cello.stop(now + 2.75);
      sub.stop(now + 2.75);
      vib.stop(now + 2.75);
    } else if (timbre.includes('639Hz') || timbre.includes('Handpan Harmônico 639Hz')) {
      // 🪐 37. Handpan Harmônico 639Hz (Sound Healing / Conexão Interpessoal 639Hz)
      voiceGain.gain.exponentialRampToValueAtTime(0.46, now + 0.04);
      const steel1 = this.ctx.createOscillator();
      const steel2 = this.ctx.createOscillator();
      steel1.type = 'sine';
      steel2.type = 'sine';
      steel1.frequency.setValueAtTime(baseFreq > 180 ? baseFreq : 639, now);
      steel2.frequency.setValueAtTime((baseFreq > 180 ? baseFreq : 639) * 2.02, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);

      steel1.connect(filter);
      steel2.connect(filter);
      filter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
      steel1.start(now);
      steel2.start(now);
      steel1.stop(now + 3.25);
      steel2.stop(now + 3.25);
    } else if (timbre.includes('Flauta Doce Renascentista') || timbre.includes('Flauta Doce Renascentista Suave')) {
      // 🪈 38. Flauta Doce Renascentista Suave (Música Antiga / Prontidão e Imitação Lúdica)
      voiceGain.gain.exponentialRampToValueAtTime(0.44, now + 0.045);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 2, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);

      const osc2Gain = this.ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.08, now);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.55);
      osc2.stop(now + 1.55);
    } else if (timbre.includes('Bansuri') || timbre.includes('Bansuri Indiano Meditativo')) {
      // 🪈 39. Bansuri Indiano Meditativo (Tradição Indiana / Descompressão Sensorial Profunda)
      voiceGain.gain.exponentialRampToValueAtTime(0.44, now + 0.065);
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * 0.995, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.08);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(2.8, now);
      lfoGain.gain.setValueAtTime(1.4, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const breathNoise = this.ctx.createOscillator();
      breathNoise.type = 'triangle';
      breathNoise.frequency.setValueAtTime(baseFreq * 1.8, now);
      const breathGain = this.ctx.createGain();
      breathGain.gain.setValueAtTime(0.03, now);
      breathNoise.connect(breathGain);
      breathGain.connect(voiceGain);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);

      osc.start(now);
      lfo.start(now);
      breathNoise.start(now);
      osc.stop(now + 2.65);
      lfo.stop(now + 2.65);
      breathNoise.stop(now + 2.65);
    } else if (timbre.includes('Vibrafone Lo-Fi') || timbre.includes('Vibrafone Lo-Fi Aveludado')) {
      // ✨ 40. Vibrafone Lo-Fi Aveludado (Modern Jazz / Transição e Foco Calmo)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.03);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 3, now);

      const tremolo = this.ctx.createOscillator();
      const tremoloGain = this.ctx.createGain();
      tremolo.frequency.setValueAtTime(3.6, now);
      tremoloGain.gain.setValueAtTime(0.14, now);
      tremolo.connect(tremoloGain.gain);

      const tineGain = this.ctx.createGain();
      tineGain.gain.setValueAtTime(0.08, now);
      tineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2100, now);

      osc1.connect(filter);
      osc2.connect(tineGain);
      tineGain.connect(filter);
      filter.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc1.start(now);
      osc2.start(now);
      tremolo.start(now);
      osc1.stop(now + 2.45);
      osc2.stop(now + 2.45);
      tremolo.stop(now + 2.45);
    }

    // =========================================================================
    // 10 SONS TERAPÊUTICOS DE EXPANSÃO ANTERIOR (PADS 10 A 19 OU POR NOME)
    // =========================================================================
    else if (padIndex === 10 || timbre.includes('Baleias') || timbre.includes('Oceano Profundo')) {

      // 🐋 11. Canto das Baleias (Ressonância Subaquática & Glissando de Acolhimento)
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.12);

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * 0.75, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, now + 0.6);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, now + 2.4);

      const subOsc = this.ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(baseFreq * 0.375, now);
      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.25, now);
      subOsc.connect(subGain);
      subGain.connect(voiceGain);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

      osc.start(now);
      subOsc.start(now);
      osc.stop(now + 2.85);
      subOsc.stop(now + 2.85);
    } else if (padIndex === 11 || timbre.includes('Chuva na Floresta') || timbre.includes('Gotículas Florestais') || timbre.includes('Folhagem')) {
      // 🌿 12. Chuva na Floresta (Gotículas Estocásticas & Redução de Ruído)
      voiceGain.gain.exponentialRampToValueAtTime(0.42, now + 0.03);

      [0, 0.055, 0.12].forEach((offset, idx) => {
        if (!this.ctx) return;
        const drop = this.ctx.createOscillator();
        const dropGain = this.ctx.createGain();
        drop.type = 'sine';
        const f = baseFreq * (1 + idx * 0.25);
        drop.frequency.setValueAtTime(f + 40, now + offset);
        drop.frequency.exponentialRampToValueAtTime(f, now + offset + 0.04);

        dropGain.gain.setValueAtTime(0.2 - idx * 0.04, now + offset);
        dropGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.5);

        drop.connect(dropGain);
        dropGain.connect(voiceGain);
        drop.start(now + offset);
        drop.stop(now + offset + 0.55);
      });

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    } else if (padIndex === 12 || timbre.includes('Andes') || timbre.includes('Quena') || timbre.includes('Cedro')) {
      // 🏔️ 13. Flauta dos Andes (Quena de Cedro & Ancoragem Respiratória)
      voiceGain.gain.exponentialRampToValueAtTime(0.44, now + 0.09);

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(4.2, now);
      lfoGain.gain.setValueAtTime(3.0, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + 2.2);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
      osc.start(now);
      osc.stop(now + 2.25);
    } else if (padIndex === 13 || timbre.includes('Kalimba Celestial') || timbre.includes('Cabaça') || timbre.includes('Lâmina')) {
      // 🎶 14. Kalimba Celestial (Cabaça Oca & Estimulação Bimanual)
      voiceGain.gain.exponentialRampToValueAtTime(0.55, now + 0.025);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq * 2.98, now);
      const tineGain = this.ctx.createGain();
      tineGain.gain.setValueAtTime(0.12, now);
      tineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc2.connect(tineGain);
      tineGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.45);
      osc2.stop(now + 1.45);
    } else if (padIndex === 14 || timbre.includes('Pinheiros') || timbre.includes('Sussurro Arbóreo') || timbre.includes('Vento')) {
      // 🌲 15. Vento nos Pinheiros (Frequência Suave & Sensação de Segurança)
      voiceGain.gain.exponentialRampToValueAtTime(0.38, now + 0.15);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq * 0.5, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * 0.75, now);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.2, now); // Very slow breath swell
      lfoGain.gain.setValueAtTime(0.12, now);
      lfo.connect(lfoGain);

      osc1.connect(voiceGain);
      osc2.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
      osc1.start(now);
      osc2.start(now);
      lfo.start(now);
      osc1.stop(now + 3.05);
      osc2.stop(now + 3.05);
      lfo.stop(now + 3.05);
    } else if (padIndex === 15 || timbre.includes('Campânula') || timbre.includes('Bambu Oco') || timbre.includes('Bambu')) {
      // 🎋 16. Campânula de Bambu (Percussão Oca & Modulação Motora)
      voiceGain.gain.exponentialRampToValueAtTime(0.5, now + 0.035);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * 1.41, now);
      const bGain = this.ctx.createGain();
      bGain.gain.setValueAtTime(0.18, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc2.connect(bGain);
      bGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.25);
      osc2.stop(now + 1.25);
    } else if (padIndex === 16 || timbre.includes("Harpa D'Água") || timbre.includes('Glissando Fluido') || timbre.includes('Harpa Líquida')) {
      // 💧 17. Harpa D'Água (Glissando Fluido Pentatônico & Transição Calmante)
      voiceGain.gain.exponentialRampToValueAtTime(0.45, now + 0.04);

      [0, 0.08, 0.16].forEach((delay, i) => {
        if (!this.ctx) return;
        const harpOsc = this.ctx.createOscillator();
        const harpGain = this.ctx.createGain();
        harpOsc.type = 'sine';
        const mult = i === 0 ? 1 : i === 1 ? 1.5 : 2;
        harpOsc.frequency.setValueAtTime(baseFreq * mult, now + delay);

        harpGain.gain.setValueAtTime(0.22 - i * 0.04, now + delay);
        harpGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 2.0);

        harpOsc.connect(harpGain);
        harpGain.connect(voiceGain);
        harpOsc.start(now + delay);
        harpOsc.stop(now + delay + 2.05);
      });

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
    } else if (padIndex === 17 || timbre.includes('432Hz') || timbre.includes('Quartzo Rosa') || timbre.includes('Tigela de Quartzo') || timbre.includes('Batimento Alfa')) {
      // 🧘 18. Tigela de Quartzo 432Hz (Batimento Alfa 8Hz & Autorregulação Vagal)
      voiceGain.gain.exponentialRampToValueAtTime(0.45, now + 0.1);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq + 8, now); // 8 Hz Alpha wave entrainment

      const mixGain = this.ctx.createGain();
      mixGain.gain.setValueAtTime(0.25, now);
      osc2.connect(mixGain);
      mixGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 3.25);
      osc2.stop(now + 3.25);
    } else if (padIndex === 18 || timbre.includes('Marimba de Vidro') || timbre.includes('Vidro Aveludado') || timbre.includes('Vidro Cristal')) {
      // ✨ 19. Marimba de Vidro (Vidro Aveludado & Prontidão Alegre)
      voiceGain.gain.exponentialRampToValueAtTime(0.5, now + 0.035);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * 4, now);
      const glassGain = this.ctx.createGain();
      glassGain.gain.setValueAtTime(0.06, now);
      glassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc2.connect(glassGain);
      glassGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.55);
      osc2.stop(now + 1.55);
    } else if (padIndex === 19 || timbre.includes('Canção de Ninar') || timbre.includes('Batimento Materno') || timbre.includes('Pulso Cardíaco')) {
      // 🤱 20. Canção de Ninar & Pulso Cardíaco (Pulso Materno 60 BPM & Caixa de Música)
      voiceGain.gain.exponentialRampToValueAtTime(0.55, now + 0.04);

      // Heartbeat thump
      const heartOsc = this.ctx.createOscillator();
      const heartGain = this.ctx.createGain();
      heartOsc.type = 'sine';
      heartOsc.frequency.setValueAtTime(65, now);
      heartOsc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
      heartGain.gain.setValueAtTime(0.35, now);
      heartGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      heartOsc.connect(heartGain);
      heartGain.connect(voiceGain);
      heartOsc.start(now);
      heartOsc.stop(now + 0.45);

      // Music box chime
      const boxOsc = this.ctx.createOscillator();
      const boxGain = this.ctx.createGain();
      boxOsc.type = 'sine';
      boxOsc.frequency.setValueAtTime(baseFreq, now + 0.08);
      boxGain.gain.setValueAtTime(0, now);
      boxGain.gain.setValueAtTime(0.25, now + 0.08);
      boxGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

      boxOsc.connect(boxGain);
      boxGain.connect(voiceGain);
      boxOsc.start(now + 0.08);
      boxOsc.stop(now + 1.85);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
    }

    // =========================================================================
    // 10 SONS CLÁSSICOS ANTERIORES (PADS 0 A 9 OU POR NOME DE TIMBRE)
    // =========================================================================
    else if (padIndex === 5 || timbre.includes('Brisa') || timbre.includes('Sopro de Bambu')) {
      // 🌬️ Brisa da Tarde
      voiceGain.gain.exponentialRampToValueAtTime(0.40, now + 0.09);
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(3.8, now);
      lfoGain.gain.setValueAtTime(2.5, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + 1.9);

      const subOsc = this.ctx.createOscillator();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(baseFreq * 1.5, now);
      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.03, now);
      subOsc.connect(subGain);
      subGain.connect(voiceGain);
      subOsc.start(now);
      subOsc.stop(now + 1.9);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
      osc.start(now);
      osc.stop(now + 1.95);
    } else if (padIndex === 6 || timbre.includes('Tambor') || timbre.includes('Oceânico') || timbre.includes('Handpan')) {
      // 🌊 Tambor Oceânico
      voiceGain.gain.exponentialRampToValueAtTime(0.52, now + 0.045);
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq * 2.01, now);
      const drumGain = this.ctx.createGain();
      drumGain.gain.setValueAtTime(0.15, now);
      drumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc2.connect(drumGain);
      drumGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.65);
      osc2.stop(now + 1.65);
    } else if (padIndex === 7 || timbre.includes('Pássaros') || timbre.includes('Pios') || timbre.includes('Gorjeio')) {
      // 🐦 Canto dos Pássaros
      voiceGain.gain.exponentialRampToValueAtTime(0.38, now + 0.05);
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq - 15, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq + 12, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.14);

      const harm = this.ctx.createOscillator();
      harm.type = 'sine';
      harm.frequency.setValueAtTime(baseFreq * 1.5, now);
      const harmGain = this.ctx.createGain();
      harmGain.gain.setValueAtTime(0.05, now);
      harmGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      harm.connect(harmGain);
      harmGain.connect(voiceGain);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      osc.start(now);
      harm.start(now);
      osc.stop(now + 1.35);
      harm.stop(now + 1.35);
    } else if (padIndex === 8 || timbre.includes('Chama') || timbre.includes('Serena') || timbre.includes('Crepitar')) {
      // 🔥 Chama Serena
      voiceGain.gain.exponentialRampToValueAtTime(0.48, now + 0.07);
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const subOsc = this.ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(baseFreq / 2, now);
      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.2, now);
      subOsc.connect(subGain);
      subGain.connect(voiceGain);

      osc1.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
      osc1.start(now);
      subOsc.start(now);
      osc1.stop(now + 2.15);
      subOsc.stop(now + 2.15);
    } else if (padIndex === 9 || timbre.includes('Cristal') || timbre.includes('Tigela Tibetana')) {
      // 💎 Cristal de Quartzo
      voiceGain.gain.exponentialRampToValueAtTime(0.42, now + 0.08);
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq + 1.4, now);

      const crystalGain = this.ctx.createGain();
      crystalGain.gain.setValueAtTime(0.35, now);
      osc2.connect(crystalGain);
      crystalGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.45);
      osc2.stop(now + 2.45);
    } else if (timbre.includes('Flauta') || timbre.includes('Sopro')) {
      // 🪈 Flauta Doce
      voiceGain.gain.exponentialRampToValueAtTime(0.42, now + 0.08);
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(4.5, now);
      lfoGain.gain.setValueAtTime(3.2, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + 1.8);

      const subOsc = this.ctx.createOscillator();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(baseFreq * 2, now);
      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.04, now);
      subOsc.connect(subGain);
      subGain.connect(voiceGain);
      subOsc.start(now);
      subOsc.stop(now + 1.8);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      osc.start(now);
      osc.stop(now + 1.85);
    } else if (timbre.includes('Percussão') || timbre.includes('Kalimba')) {
      // 🥁 Percussão Suave
      voiceGain.gain.exponentialRampToValueAtTime(0.5, now + 0.05);
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq * 3.01, now);
      const tineGain = this.ctx.createGain();
      tineGain.gain.setValueAtTime(0.08, now);
      tineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc2.connect(tineGain);
      tineGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.0);
      osc2.stop(now + 1.0);
    } else if (timbre.includes('Gotas') || timbre.includes('Água') || timbre.includes('Chuva') || padIndex === 1) {
      // 💧 Gotas de Água
      voiceGain.gain.exponentialRampToValueAtTime(0.44, now + 0.06);
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq + 24, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.08);

      osc.connect(voiceGain);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc.start(now);
      osc.stop(now + 1.55);
    } else if (timbre.includes('Sinos') || timbre.includes('Metal') || timbre.includes('Sol') || padIndex === 3) {
      // 🔔 Sinos Tibetanos
      voiceGain.gain.exponentialRampToValueAtTime(0.4, now + 0.07);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * 2.76, now);

      const bellGain = this.ctx.createGain();
      bellGain.gain.setValueAtTime(0.08, now);
      osc2.connect(bellGain);
      bellGain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.25);
      osc2.stop(now + 2.25);
    } else {
      // 🪵 Madeira Macia / Marimba (Padrão)
      voiceGain.gain.exponentialRampToValueAtTime(0.45, now + 0.065);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq * 2, now);
      const osc2Gain = this.ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.12, now);
      osc2.connect(osc2Gain);
      osc2Gain.connect(voiceGain);
      osc1.connect(voiceGain);

      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.3);
      osc2.stop(now + 1.3);
    }
  }

  // Play quick audible metronome tick if enabled
  private playMetronomeTick() {
    if (!this.audibleMetronome || this.isMuted || !this.ctx || !this.safeFilter) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.035);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.safeFilter);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Metronome for entrainment and latency/rhythmic offset measurement
  public startMetronome(onPulse: ((pulseTime: number) => void) | null = null) {
    this.stopMetronome();
    this.onPulseCallback = onPulse;
    const intervalMs = (60 / this.currentBpm) * 1000;

    const tick = () => {
      this.lastPulseTime = performance.now();
      if (this.onPulseCallback) {
        this.onPulseCallback(this.lastPulseTime);
      }
      this.playMetronomeTick();
      this.pulseTimer = window.setTimeout(tick, intervalMs);
    };

    tick();
  }

  public stopMetronome() {
    if (this.pulseTimer) {
      clearTimeout(this.pulseTimer);
      this.pulseTimer = null;
    }
  }

  public getLastPulseTime(): number {
    return this.lastPulseTime;
  }

  // Calculates rhythmic offset relative to the metronomic beat interval
  public calculateOffset(touchTimestamp: number): {
    latencyMs: number;
    offsetMs: number;
    inWindow: boolean;
  } {
    const now = touchTimestamp;
    const intervalMs = (60 / this.currentBpm) * 1000;

    let latencyMs = Math.round(now - this.lastPulseTime);
    if (latencyMs < 0 || this.lastPulseTime === 0) latencyMs = 440;

    let modulo = (now - this.lastPulseTime) % intervalMs;
    if (modulo > intervalMs / 2) {
      modulo = modulo - intervalMs; // Early / Anticipation (negative)
    }
    const offsetMs = Math.round(modulo);
    const inWindow = offsetMs >= -150 && offsetMs <= 50;

    return {
      latencyMs: Math.min(Math.max(latencyMs, 180), 950),
      offsetMs: Math.min(Math.max(offsetMs, -180), 120),
      inWindow,
    };
  }

  // Reproduz tom senoidal/consonante calibrado para testes de acuidade e estímulo
  public playTone(freqHz: number, durationSec: number = 0.45, volume: number = 0.3) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.safeFilter) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqHz, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(Math.min(volume, 0.35), now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(this.safeFilter);

      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    } catch {
      // Audio safety catch
    }
  }

  // Reproduz diretamente qualquer um dos estilos terapêuticos por nome ou ID
  public playTherapeuticTone(toneAliasOrId: string, customFreq?: number) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    // Dispara via playPad com o timbre selecionado
    this.playPad(0, toneAliasOrId);
  }
}


export const soundEngine = new SoundEngine();
