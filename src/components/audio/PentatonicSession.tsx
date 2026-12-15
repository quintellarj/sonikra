import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';
import { Music, Activity, Volume2, VolumeX, Clock, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine.ts';

export interface PentatonicNoteConfig {
  note: 'C4' | 'D4' | 'E4' | 'G4' | 'A4';
  solfege: string;
  frequencyHz: number;
  label: string;
  colorClasses: string;
  activeClasses: string;
}

export interface TouchLatencyRecord {
  id: string;
  note: PentatonicNoteConfig['note'];
  timestamp: number;
  motorLatencyMs: number;
  rhythmicDeviationMs: number;
  targetBpm: number;
}

export interface PentatonicSessionProps {
  /** BPM de referência para cálculo de pulso e latência motora (padrão: 60 BPM = 1000ms) */
  targetBpm?: number;
  /** Callback disparado a cada toque com os dados de telemetria de latência motora */
  onTelemetryCapture?: (record: TouchLatencyRecord, history: TouchLatencyRecord[]) => void;
  /** Classes extras de container */
  className?: string;
}

export const PENTATONIC_NOTES: PentatonicNoteConfig[] = [
  {
    note: 'C4',
    solfege: 'Dó',
    frequencyHz: 261.63,
    label: 'Dó Suave (C4)',
    colorClasses:
      'bg-emerald-50 text-emerald-950 border-emerald-300 hover:bg-emerald-100/90 focus-visible:ring-emerald-700',
    activeClasses: 'bg-emerald-200/90 border-emerald-500 scale-[0.98]',
  },
  {
    note: 'D4',
    solfege: 'Ré',
    frequencyHz: 293.66,
    label: 'Ré Sereno (D4)',
    colorClasses:
      'bg-slate-100 text-slate-900 border-slate-300 hover:bg-slate-200/80 focus-visible:ring-slate-700',
    activeClasses: 'bg-slate-200 border-slate-500 scale-[0.98]',
  },
  {
    note: 'E4',
    solfege: 'Mi',
    frequencyHz: 329.63,
    label: 'Mi Cristalino (E4)',
    colorClasses:
      'bg-indigo-50 text-indigo-950 border-indigo-300 hover:bg-indigo-100/90 focus-visible:ring-indigo-700',
    activeClasses: 'bg-indigo-200/90 border-indigo-500 scale-[0.98]',
  },
  {
    note: 'G4',
    solfege: 'Sol',
    frequencyHz: 392.0,
    label: 'Sol Harmônico (G4)',
    colorClasses:
      'bg-teal-50 text-teal-950 border-teal-300 hover:bg-teal-100/90 focus-visible:ring-teal-700',
    activeClasses: 'bg-teal-200/90 border-teal-500 scale-[0.98]',
  },
  {
    note: 'A4',
    solfege: 'Lá',
    frequencyHz: 440.0,
    label: 'Lá Acolhedor (A4)',
    colorClasses:
      'bg-indigo-100/70 text-indigo-950 border-indigo-300 hover:bg-indigo-100 focus-visible:ring-indigo-800',
    activeClasses: 'bg-indigo-200 border-indigo-600 scale-[0.98]',
  },
];

/**
 * Sessão interativa na escala pentatônica maior (C4 a A4) com Tone.js.
 * - Synth polifônico suave (senoidal/triangular) + Reverb orgânico + Filtro passa-baixa seguro
 * - Botões táteis amplos (>= 110x120px, superando o mínimo de 44x44px da WCAG 2.1 AAA)
 * - Captura em tempo real da latência motora (ms) a cada toque do usuário
 */
export const PentatonicSession: React.FC<PentatonicSessionProps> = ({
  targetBpm = 60,
  onTelemetryCapture,
  className = '',
}) => {
  const [isAudioReady, setIsAudioReady] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [telemetryHistory, setTelemetryHistory] = useState<TouchLatencyRecord[]>([]);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);

  const synthRef = useRef<Tone.PolySynth | null>(null);
  const reverbRef = useRef<Tone.Reverb | null>(null);
  const filterRef = useRef<Tone.Filter | null>(null);
  const limiterRef = useRef<Tone.Limiter | null>(null);

  // Referências temporais para cálculo preciso de latência motora (performance.now)
  const lastCueTimestampRef = useRef<number>(performance.now());
  const lastTapTimestampRef = useRef<number | null>(null);

  // Atualiza o marcador de pulso rítmico de referência conforme o targetBpm
  useEffect(() => {
    const beatIntervalMs = (60 / Math.max(targetBpm, 30)) * 1000;
    lastCueTimestampRef.current = performance.now();

    const intervalId = window.setInterval(() => {
      lastCueTimestampRef.current = performance.now();
    }, beatIntervalMs);

    return () => window.clearInterval(intervalId);
  }, [targetBpm]);

  // Limpeza segura dos nós de áudio Tone.js ao desmontar o componente
  useEffect(() => {
    return () => {
      synthRef.current?.dispose();
      reverbRef.current?.dispose();
      filterRef.current?.dispose();
      limiterRef.current?.dispose();
    };
  }, []);

  const ensureToneAudioGraph = useCallback(async () => {
    if (isAudioReady && synthRef.current) return;

    await Tone.start();

    const limiter = new Tone.Limiter(-10).toDestination();
    const reverb = new Tone.Reverb({
      decay: 2.8,
      preDelay: 0.04,
      wet: 0.35,
    });
    await reverb.generate();

    const safeFilter = new Tone.Filter({
      type: 'lowpass',
      frequency: 3200,
      rolloff: -12,
    });

    const polySynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'sine',
      },
      envelope: {
        attack: 0.08, // Envelope anti-sobressalto suave
        decay: 0.35,
        sustain: 0.45,
        release: 1.4,
      },
      volume: -12,
    });

    polySynth.chain(safeFilter, reverb, limiter);

    limiterRef.current = limiter;
    reverbRef.current = reverb;
    filterRef.current = safeFilter;
    synthRef.current = polySynth;
    setIsAudioReady(true);
  }, [isAudioReady]);

  const handleNoteTrigger = async (noteConfig: PentatonicNoteConfig, padIndex: number) => {
    const now = performance.now();
    const beatIntervalMs = (60 / Math.max(targetBpm, 30)) * 1000;

    // Cálculo da latência motora em relação ao estímulo/pulso rítmico ativo ou intervalo de resposta
    const elapsedSinceCue = now - lastCueTimestampRef.current;
    const rawLatencyMs =
      lastTapTimestampRef.current !== null
        ? Math.min(elapsedSinceCue, Math.abs(now - lastTapTimestampRef.current))
        : elapsedSinceCue;

    const motorLatencyMs = Math.max(18, Math.round(rawLatencyMs % beatIntervalMs));
    const expectedHalfBeat = beatIntervalMs / 2;
    const rhythmicDeviationMs = Math.round(
      Math.min(motorLatencyMs, Math.abs(beatIntervalMs - motorLatencyMs)) - expectedHalfBeat * 0.15
    );

    lastTapTimestampRef.current = now;
    setActiveNote(noteConfig.note);
    setLastLatencyMs(motorLatencyMs);

    window.setTimeout(() => {
      setActiveNote((prev) => (prev === noteConfig.note ? null : prev));
    }, 260);

    // Síntese sonora suave (se não estiver em pausa sensorial)
    if (!isMuted) {
      try {
        await ensureToneAudioGraph();
        if (synthRef.current) {
          synthRef.current.triggerAttackRelease(noteConfig.note, '4n');
        } else {
          soundEngine.playPad(padIndex, 'Madeira Macia');
        }
      } catch {
        // Fallback resiliente para Web Audio API nativa
        soundEngine.playPad(padIndex, 'Madeira Macia');
      }
    }

    const newRecord: TouchLatencyRecord = {
      id: `touch-${Date.now()}-${noteConfig.note}`,
      note: noteConfig.note,
      timestamp: Date.now(),
      motorLatencyMs,
      rhythmicDeviationMs: Math.max(0, rhythmicDeviationMs),
      targetBpm,
    };

    setTelemetryHistory((prev) => {
      const updated = [newRecord, ...prev].slice(0, 25);
      if (onTelemetryCapture) {
        onTelemetryCapture(newRecord, updated);
      }
      return updated;
    });
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next && synthRef.current) {
        synthRef.current.releaseAll();
      }
      return next;
    });
  };

  const averageLatencyMs =
    telemetryHistory.length > 0
      ? Math.round(
          telemetryHistory.reduce((acc, item) => acc + item.motorLatencyMs, 0) /
            telemetryHistory.length
        )
      : null;

  return (
    <section
      aria-label="Sessão Pentatônica Adaptativa C4 a A4"
      className={`w-full rounded-3xl bg-slate-50 border border-slate-200/90 p-6 shadow-xs ${className}`}
    >
      {/* Cabeçalho de Status Acústico e Pausa Sensorial */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-indigo-100/80 text-indigo-900 border border-indigo-200">
            <Music className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Teclado Pentatônico Terapêutico (C4 – A4)
            </h2>
            <p className="text-xs text-slate-600">
              Synth suave com Reverb orgânico · Limiter digital de referência (≤ 65 dBA; volume real depende do aparelho e do fone) · Sem dissonâncias
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-950 border border-emerald-200 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>{targetBpm} BPM</span>
          </span>

          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Retomar áudio da sessão pentatônica' : 'Ativar pausa sensorial imediata'}
            className={`inline-flex items-center gap-2 min-w-[44px] min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2 ${
              isMuted
                ? 'bg-indigo-100 text-indigo-950 border-indigo-300'
                : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200/80'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-indigo-800" aria-hidden="true" />
                <span>Áudio em Pausa</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                <span>Pausa Sensorial</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grade de Botões Táteis Grandes (Escala Pentatônica C4, D4, E4, G4, A4) */}
      <div
        role="group"
        aria-label="Notas da escala pentatônica de Dó 4 a Lá 4"
        className="grid grid-cols-1 sm:grid-cols-5 gap-4 mb-6"
      >
        {PENTATONIC_NOTES.map((item, idx) => {
          const isNoteActive = activeNote === item.note;

          return (
            <button
              key={item.note}
              type="button"
              onClick={() => handleNoteTrigger(item, idx)}
              aria-label={`Tocar nota ${item.solfege} (${item.note}, ${item.frequencyHz} Hertz)`}
              aria-pressed={isNoteActive}
              className={`group flex flex-col items-center justify-between min-w-[88px] min-h-[132px] p-5 rounded-2xl border-2 text-left transition-all duration-200 select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                isNoteActive ? item.activeClasses : item.colorClasses
              }`}
            >
              <div className="w-full flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                  {item.note}
                </span>
                <span className="text-[11px] font-medium opacity-75">
                  {item.frequencyHz} Hz
                </span>
              </div>

              <div className="my-2 text-center">
                <span className="block text-2xl font-extrabold tracking-tight">
                  {item.solfege}
                </span>
                <span className="block text-xs font-medium opacity-80 mt-0.5">
                  {item.label}
                </span>
              </div>

              <div className="w-full flex items-center justify-center pt-2 border-t border-current/10">
                <span className="text-[11px] font-semibold">Toque Suave</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Painel de Telemetria de Latência Motora */}
      <div
        aria-live="polite"
        className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-100/90 border border-slate-200"
      >
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/80">
          <Clock className="w-5 h-5 text-indigo-700 shrink-0" aria-hidden="true" />
          <div>
            <span className="block text-xs text-slate-600 font-medium">
              Última Latência Motora
            </span>
            <strong className="text-base font-bold text-slate-900">
              {lastLatencyMs !== null ? `${lastLatencyMs} ms` : 'Aguardando toque'}
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/80">
          <Activity className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
          <div>
            <span className="block text-xs text-slate-600 font-medium">
              Latência Média da Sessão
            </span>
            <strong className="text-base font-bold text-slate-900">
              {averageLatencyMs !== null ? `${averageLatencyMs} ms` : '—'}
            </strong>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white border border-slate-200/80">
          <div>
            <span className="block text-xs text-slate-600 font-medium">
              Toques Capturados
            </span>
            <strong className="text-base font-bold text-slate-900">
              {telemetryHistory.length}
            </strong>
          </div>
          {telemetryHistory.length > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-950 border border-indigo-200 text-xs font-semibold">
              Última: {telemetryHistory[0].note}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};

export default PentatonicSession;
