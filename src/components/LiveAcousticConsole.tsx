import React, { useState, useEffect, useRef } from 'react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { ScaleType, TimbreFamily, NMTProgramPhase, GIMIntentOption } from '../types/clinical.ts';
import {
  Sliders,
  Sparkles,
  Volume2,
  VolumeX,
  Clock,
  Music,
  CheckCircle2,
  Play,
  RotateCcw,
  Zap,
  Radio,
  Layers,
  ShieldCheck,
  Headphones,
  AlertTriangle,
  ArrowRight,
  Pause,
  Timer,
  BookOpen,
  Heart,
  Compass,
  Check,
  Disc,
  Activity,
  Award,
} from 'lucide-react';
import { DEFAULT_NMT_PHASES, DEFAULT_GIM_INTENTS } from '../data/sensoryProfilesData.ts';
import { THERAPEUTIC_TONES_CATALOG, TherapeuticToneItem } from '../data/therapeuticTonesData.ts';
import { soundEngine } from '../audio/soundEngine.ts';

interface LiveAcousticConsoleProps {
  onClose?: () => void;
  standalone?: boolean;
}

export const LiveAcousticConsole: React.FC<LiveAcousticConsoleProps> = ({
  onClose,
  standalone = false,
}) => {
  const {
    prescription,
    updatePrescription,
    isMetronomePulsing,
    emergencyMute,
    toggleEmergencyMute,
    auditionPad,
    activePatient,
    addSessionLog,
    addNotification,
    setActiveView,
  } = useClinical();

  const [activeTab, setActiveTab] = useState<'manual' | 'estilos' | 'biofeedback' | 'sequenciamento' | 'gim'>('manual');
  const [lastAuditionedPad, setLastAuditionedPad] = useState<number | null>(null);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [selectedToneCategory, setSelectedToneCategory] = useState<string>('todos');
  const [auditioningToneId, setAuditioningToneId] = useState<string | null>(null);

  const triggerSyncFeedback = (message: string) => {
    setSyncFeedback(message);
    setTimeout(() => setSyncFeedback(null), 2800);
  };


  const handleBpmChange = (newBpm: number) => {
    const clamped = Math.max(40, Math.min(120, newBpm));
    updatePrescription({ bpm: clamped });
    triggerSyncFeedback(`Cadência ajustada para ${clamped} BPM`);
  };

  const handleScaleChange = (scale: ScaleType) => {
    const numNotas = scale === 'Pentatônica Simplificada (3 Notas)' || scale === 'Tríade Fundamental' ? 3 : 5;
    updatePrescription({
      escala: scale,
      numero_notas: numNotas,
    });
    triggerSyncFeedback(`Escala alterada: ${scale} (${numNotas} notas)`);
  };

  const handleTimbreChange = (timbre: TimbreFamily) => {
    updatePrescription({
      timbre_global: timbre,
    });
    triggerSyncFeedback(`Timbre alterado para: ${timbre}`);
    auditionPad(0, timbre);
  };

  const handleAudition = (padIndex: number) => {
    setLastAuditionedPad(padIndex);
    auditionPad(padIndex);
    setTimeout(() => setLastAuditionedPad(null), 250);
  };

  // ===========================================================================
  // 1.3 A) BIOFEEDBACK EM LOOP FECHADO
  // ===========================================================================
  const [isSimulatingOverload, setIsSimulatingOverload] = useState<boolean>(false);
  const [biofeedbackAccepted, setBiofeedbackAccepted] = useState<boolean>(false);

  const handleApplyClosedLoopAdaptation = () => {
    updatePrescription({
      bpm: 58,
      escala: 'Dórico Suave',
      timbre_global: 'Madeira Macia',
      filtro_corte_khz: 3.8,
      envelope_ataque_ms: 95,
      limiter_65dba: true,
    });

    addSessionLog({
      categoria: 'salvaguarda',
      tipo: 'seguranca',
      titulo: 'Biofeedback em Loop Fechado Aplicado',
      detalhes: 'IA rebaixou andamento para 58 BPM, ativou Modo Dórico e corte em 3.8 kHz após sinal de inquietação do cuidador.',
      severidade: 'sucesso',
    });

    addNotification({
      tipo: 'alerta_clinico',
      titulo: 'Loop Fechado: Adaptação Acústica Aplicada',
      mensagem: `Parâmetros de ${activePatient.nome} reajustados para 58 BPM (Dórico Suave) para contenção de sobrecarga.`,
      pacienteNome: activePatient.nome,
      prontuario: activePatient.prontuario,
      prioridade: 'alta',
    });

    setBiofeedbackAccepted(true);
    triggerSyncFeedback('✓ Adaptação de Loop Fechado sincronizada no Tablet!');
    setTimeout(() => setBiofeedbackAccepted(false), 5000);
  };

  // ===========================================================================
  // 1.3 B) SEQUENCIAMENTO DE SESSÃO PROGRAMADO (WARM-UP -> PEAK -> COOL-DOWN)
  // ===========================================================================
  const [phases] = useState<NMTProgramPhase[]>(DEFAULT_NMT_PHASES);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState<number>(0);
  const [isSequenceRunning, setIsSequenceRunning] = useState<boolean>(false);
  const [sequenceSecondsElapsed, setSequenceSecondsElapsed] = useState<number>(0);
  const sequenceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentPhase = phases[currentPhaseIndex];

  useEffect(() => {
    if (isSequenceRunning) {
      sequenceTimerRef.current = setInterval(() => {
        setSequenceSecondsElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      if (sequenceTimerRef.current) clearInterval(sequenceTimerRef.current);
    }
    return () => {
      if (sequenceTimerRef.current) clearInterval(sequenceTimerRef.current);
    };
  }, [isSequenceRunning]);

  const handleApplyPhase = (phaseIdx: number) => {
    const p = phases[phaseIdx];
    setCurrentPhaseIndex(phaseIdx);
    updatePrescription({
      bpm: p.bpm,
      escala: p.escala,
      numero_notas: p.numeroNotas,
      timbre_global: p.timbre,
    });

    addSessionLog({
      categoria: 'parametro',
      tipo: 'bpm',
      titulo: `Sequenciamento NMT: Fase ${p.faseNumero} (${p.nome}) Iniciada`,
      detalhes: `Andamento em ${p.bpm} BPM com ${p.escala} (${p.timbre}). Meta: ${p.objetivoTerapeutico}`,
      severidade: 'info',
    });

    triggerSyncFeedback(`Fase ${p.faseNumero}: ${p.nome} sincronizada (${p.bpm} BPM)`);
  };

  const formatSequenceTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ===========================================================================
  // 1.3 C) MODO DE IMPROVISAÇÃO GUIADA (GIM)
  // ===========================================================================
  const [gimIntents] = useState<GIMIntentOption[]>(DEFAULT_GIM_INTENTS);
  const [selectedIntentId, setSelectedIntentId] = useState<string>('gim-1');
  const [lastPlayedChord, setLastPlayedChord] = useState<string | null>(null);
  const [gimChordHistory, setGimChordHistory] = useState<string[]>([]);

  const selectedIntent = gimIntents.find((i) => i.id === selectedIntentId) || gimIntents[0];

  const handlePlayChord = (cifra: string, frequencias: number[]) => {
    setLastPlayedChord(cifra);
    setGimChordHistory((prev) => [cifra, ...prev.slice(0, 7)]);

    // Executa as frequências do acorde em arpejo suave
    frequencias.forEach((freq, idx) => {
      setTimeout(() => {
        soundEngine.playTone(freq, 1.4, 0.28);
      }, idx * 65);
    });

    addSessionLog({
      categoria: 'parametro',
      tipo: 'escala',
      titulo: `GIM Acorde Tocado: ${cifra}`,
      detalhes: `Progressão: ${selectedIntent.progressaoSugerida.nome}. Paciente explorou acorde ${cifra}.`,
      severidade: 'info',
    });
  };

  return (
    <div
      className={`bg-[#FAF5EE] rounded-[2.25rem] p-5 sm:p-7 border border-[#E8E1DA] tactile-card flex flex-col gap-5 font-atkinson ${
        standalone ? 'max-w-5xl mx-auto my-4 shadow-xl' : ''
      }`}
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-[#E8E1DA]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#3E674B] text-white flex items-center justify-center shadow-md">
            <Sliders className="w-6 h-6 text-[#A5D1AF]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-lexend font-bold text-lg sm:text-xl text-[#1E1B17]">
                Console de Modulação Acústica Expandido
              </h2>
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] text-[11px] font-lexend font-semibold border border-[#7CA787]/30">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Ao Vivo no Tablet
              </span>
            </div>
            <p className="text-xs text-[#635F59]">
              Paciente: <strong className="text-[#1E1B17]">{activePatient.nome}</strong> • Cadência Atual:{' '}
              <strong className="text-[#3E674B]">{prescription.bpm} BPM</strong> ({prescription.escala})
            </p>
          </div>
        </div>

        {/* Live Metronome & Emergency Switch */}
        <div className="flex items-center gap-2">
          {standalone && (
            <button
              onClick={() => setActiveView('clinical')}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#FAF3EB]"
            >
              ← Painel Clínico
            </button>
          )}

          <button
            onClick={() =>
              updatePrescription({
                metronomo_sonoro_ativo: !prescription.metronomo_sonoro_ativo,
              })
            }
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-lexend font-medium transition-all ${
              prescription.metronomo_sonoro_ativo
                ? 'bg-[#126397] text-white shadow-xs'
                : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
            }`}
            title="Ouvir pulso rítmico suave de fone"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>{prescription.metronomo_sonoro_ativo ? 'Pulso Ativo' : 'Ouvir Pulso'}</span>
          </button>

          <button
            onClick={toggleEmergencyMute}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all ${
              emergencyMute
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-[#FFDAD6] text-[#93000A] hover:bg-[#FFC9C4]'
            }`}
          >
            {emergencyMute ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{emergencyMute ? 'Silenciado' : 'Pausa Imediata'}</span>
          </button>
        </div>
      </div>

      {/* Floating feedback toast */}
      {syncFeedback && (
        <div className="bg-[#2D5A38] text-white text-xs font-lexend px-4 py-2 rounded-xl flex items-center gap-2 animate-fade-in shadow-md">
          <Zap className="w-4 h-4 text-[#A5D1AF]" />
          <span>{syncFeedback}</span>
        </div>
      )}

      {/* Navegação entre Módulos de Modulação */}
      <div className="flex items-center gap-2 p-2 bg-[#EFE9DF] rounded-2xl border border-[#E0D9D1] overflow-x-auto">
        <button
          onClick={() => setActiveTab('manual')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-lexend font-bold transition-all whitespace-nowrap ${
            activeTab === 'manual'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:bg-white/60'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Ajuste Direto</span>
        </button>

        <button
          onClick={() => setActiveTab('estilos')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-lexend font-bold transition-all whitespace-nowrap ${
            activeTab === 'estilos'
              ? 'bg-[#126397] text-white shadow-sm'
              : 'text-[#126397] bg-[#E4F1FA] hover:bg-[#D4E8F6]'
          }`}
        >
          <Music className="w-3.5 h-3.5" />
          <span>{THERAPEUTIC_TONES_CATALOG.length} Tons &amp; Estilos</span>
          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-amber-400 text-amber-950 shadow-2xs">
            {THERAPEUTIC_TONES_CATALOG.length} Tons
          </span>
        </button>

        <button
          onClick={() => setActiveTab('biofeedback')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-lexend font-bold transition-all whitespace-nowrap ${
            activeTab === 'biofeedback'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:bg-white/60'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Biofeedback</span>
        </button>

        <button
          onClick={() => setActiveTab('sequenciamento')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-lexend font-bold transition-all whitespace-nowrap ${
            activeTab === 'sequenciamento'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:bg-white/60'
          }`}
        >
          <Timer className="w-3.5 h-3.5" />
          <span>Sequenciamento NMT</span>
        </button>

        <button
          onClick={() => setActiveTab('gim')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-lexend font-bold transition-all whitespace-nowrap ${
            activeTab === 'gim'
              ? 'bg-[#665493] text-white shadow-sm'
              : 'text-[#665493] bg-[#EEE8F9] hover:bg-[#E3DAF4]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Improvisação (GIM)</span>
        </button>
      </div>

      {/* =======================================================================
          TAB 1: AJUSTE DIRETO (BPM, ESCALAS, TIMBRES, PADS)
      ======================================================================= */}
      {activeTab === 'manual' && (
        <div className="space-y-5">
          {/* Controle de BPM */}
          <div className="bg-[#F4EDE5] rounded-[1.75rem] p-5 border border-[#D8CEBF]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div
                  className={`w-3.5 h-3.5 rounded-full bg-[#3E674B] transition-transform ${
                    isMetronomePulsing ? 'scale-150 animate-ping' : 'scale-100'
                  }`}
                />
                <span className="font-lexend font-bold text-sm text-[#1E1B17]">
                  Andamento Musical &bull; BPM (Batidas por Minuto)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#727971]">Cadência Ativa:</span>
                <span className="font-lexend font-bold text-2xl text-[#3E674B]">
                  {prescription.bpm} <span className="text-sm font-normal text-[#635F59]">BPM</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={() => handleBpmChange(prescription.bpm - 5)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#414942] hover:bg-white active:scale-95 transition-all"
              >
                -5
              </button>
              <button
                onClick={() => handleBpmChange(prescription.bpm - 1)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#414942] hover:bg-white active:scale-95 transition-all"
              >
                -1
              </button>

              <input
                type="range"
                min={45}
                max={105}
                step={1}
                value={prescription.bpm}
                onChange={(e) => handleBpmChange(parseInt(e.target.value))}
                className="flex-1 accent-[#3E674B] h-3 bg-[#E0D9D1] rounded-lg cursor-pointer"
              />

              <button
                onClick={() => handleBpmChange(prescription.bpm + 1)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#414942] hover:bg-white active:scale-95 transition-all"
              >
                +1
              </button>
              <button
                onClick={() => handleBpmChange(prescription.bpm + 5)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#414942] hover:bg-white active:scale-95 transition-all"
              >
                +5
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { bpm: 52, label: '52 BPM', sub: 'Sedação Vagal' },
                { bpm: 60, label: '60 BPM', sub: 'Repouso Respiratório' },
                { bpm: 64, label: '64 BPM', sub: 'Lucas (Ideal NMT)' },
                { bpm: 72, label: '72 BPM', sub: 'Transição Atencional' },
                { bpm: 82, label: '82 BPM', sub: 'Ativação Motora' },
              ].map((item) => (
                <button
                  key={item.bpm}
                  onClick={() => handleBpmChange(item.bpm)}
                  className={`p-2.5 rounded-xl text-left border transition-all ${
                    prescription.bpm === item.bpm
                      ? 'bg-[#3E674B] text-white border-[#2A4833] shadow-sm font-semibold'
                      : 'bg-[#FAF5EE] border-[#D8CEBF] text-[#2E2820] hover:bg-white'
                  }`}
                >
                  <strong className="font-lexend text-xs block">{item.label}</strong>
                  <span className={`text-[10px] block ${prescription.bpm === item.bpm ? 'text-white/80' : 'text-[#727971]'}`}>
                    {item.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Seleção de Escala & Timbres */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Escalas */}
            <div className="bg-[#F4EDE5] rounded-[1.75rem] p-5 border border-[#D8CEBF] space-y-3">
              <span className="font-lexend font-bold text-xs text-[#1E1B17] block">
                Escala Musical &amp; Densidade Tonal
              </span>
              <div className="flex flex-col gap-2">
                {[
                  'Pentatônica Simplificada (3 Notas)',
                  'Pentatônica Maior',
                  'Dórico Suave',
                  'Lídio Calmo',
                  'Tríade Fundamental',
                ].map((scale) => (
                  <button
                    key={scale}
                    onClick={() => handleScaleChange(scale as ScaleType)}
                    className={`p-2.5 rounded-xl text-xs font-lexend font-semibold text-left border transition-all ${
                      prescription.escala === scale
                        ? 'bg-[#3E674B] text-white border-[#2A4833] shadow-xs'
                        : 'bg-[#FAF5EE] border-[#D8CEBF] text-[#2E2820] hover:bg-white'
                    }`}
                  >
                    {scale}
                  </button>
                ))}
              </div>
            </div>

            {/* Timbres Expandidos com Novos Tons */}
            <div className="bg-[#F4EDE5] rounded-[1.75rem] p-5 border border-[#D8CEBF] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-lexend font-bold text-xs text-[#1E1B17] block">
                  Família de Timbre Global
                </span>
                <button
                  onClick={() => setActiveTab('estilos')}
                  className="text-[11px] font-lexend font-bold text-[#126397] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Ver Todos os {THERAPEUTIC_TONES_CATALOG.length} Estilos</span>
                </button>
              </div>

              <div className="flex flex-col gap-1.5 max-h-72 overflow-y-auto pr-1">
                {[
                  'Madeira Macia',
                  'Flauta Doce',
                  'Percussão Suave',
                  'Gotas de Água',
                  'Sinos Tibetanos',
                  ...THERAPEUTIC_TONES_CATALOG.map((t) => t.timbreAlias),
                ].map((timbre) => (
                  <button
                    key={timbre}
                    onClick={() => handleTimbreChange(timbre as TimbreFamily)}
                    className={`p-2.5 rounded-xl text-xs font-lexend font-semibold text-left border transition-all flex items-center justify-between ${
                      prescription.timbre_global === timbre
                        ? 'bg-[#126397] text-white border-[#0E4C74] shadow-xs'
                        : 'bg-[#FAF5EE] border-[#D8CEBF] text-[#2E2820] hover:bg-white'
                    }`}
                  >
                    <span>{timbre}</span>
                    {prescription.timbre_global === timbre && (
                      <Check className="w-3.5 h-3.5 text-sky-200" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          TAB 1.5: 10 NOVOS TONS MUSICAIS DE DIFERENTES ESTILOS (ESTÍMULO NMT)
      ======================================================================= */}
      {activeTab === 'estilos' && (
        <div className="space-y-6">
          {/* Header dos Estilos Musicais */}
          <div className="bg-linear-to-br from-[#FAF5EE] to-[#E4F1FA] rounded-4xl p-6 border-2 border-[#6CACE4]/40 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#126397] text-white text-xs font-lexend font-bold shadow-xs">
                <Music className="w-3.5 h-3.5 text-sky-200" />
                <span>{THERAPEUTIC_TONES_CATALOG.length} Estilos Sonoros &bull; Síntese Web Audio Anti-Sobressalto</span>
              </div>
              <h3 className="font-lexend font-bold text-xl text-[#1E1B17] tracking-tight">
                Biblioteca de {THERAPEUTIC_TONES_CATALOG.length} Tons Musicais para Estímulo de Pacientes
              </h3>
              <p className="text-xs text-[#554E45] max-w-2xl leading-relaxed">
                Cada tom musical possui propriedades psicoacústicas projetadas para diferentes respostas clínicas
                (foco cognitivo, sincronização motora RAS, relaxamento vagal parassimpático e engajamento afetivo).
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-white/90 border border-[#D8CEBF] flex items-center gap-3 shrink-0 shadow-xs">
              <Volume2 className="w-5 h-5 text-[#126397]" />
              <div className="text-left text-xs">
                <span className="text-[#727971] block text-[10px]">Timbre Ativo no Paciente:</span>
                <strong className="font-lexend text-[#126397]">{prescription.timbre_global}</strong>
              </div>
            </div>
          </div>

          {/* Filtros de Categoria */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'todos', label: `Todos os ${THERAPEUTIC_TONES_CATALOG.length} Tons` },
              { id: 'foco_cognitivo', label: '🎯 Foco Cognitivo' },
              { id: 'ritmo_motor', label: '⚡ Coordenação Motora' },
              { id: 'acolhimento_afetivo', label: '💖 Acolhimento Afetivo' },
              { id: 'relaxamento_vagal', label: '🌿 Relaxamento Vagal' },
              { id: 'estimulacao_ludica', label: '🧸 Engajamento Lúdico' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedToneCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-lexend font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedToneCategory === cat.id
                    ? 'bg-[#126397] text-white shadow-xs'
                    : 'bg-[#FAF5EE] text-[#554E45] border border-[#D8CEBF] hover:bg-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid dos 10 Cards dos Tons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {THERAPEUTIC_TONES_CATALOG.filter(
              (item) => selectedToneCategory === 'todos' || item.categoria === selectedToneCategory
            ).map((tone) => {
              const isActiveInSession = prescription.timbre_global === tone.timbreAlias;
              const isPlaying = auditioningToneId === tone.id;

              return (
                <div
                  key={tone.id}
                  className={`rounded-4xl p-5 border-2 transition-all flex flex-col justify-between shadow-xs hover:shadow-md ${
                    isActiveInSession
                      ? 'bg-linear-to-br from-[#FAF5EE] to-[#E4F1FA] border-[#126397] ring-2 ring-[#126397]/20'
                      : 'bg-[#FAF5EE] border-[#E8E1DA] hover:border-[#6CACE4]'
                  }`}
                >
                  <div>
                    {/* Header do Card */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-3xl p-2 rounded-2xl bg-white border border-[#E8E1DA] shadow-2xs">
                          {tone.emoji}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-lexend font-bold text-base text-[#1E1B17]">
                              {tone.nome}
                            </h4>
                          </div>
                          <span className="text-[11px] font-lexend font-semibold text-[#126397]">
                            Estilo: {tone.estilo}
                          </span>
                        </div>
                      </div>

                      <span className="text-[10px] font-lexend font-bold px-2.5 py-1 rounded-full bg-white border border-[#E8E1DA] text-[#414942]">
                        {tone.tagDestaque}
                      </span>
                    </div>

                    {/* Descrição Sonora e Clínica */}
                    <p className="text-xs text-[#554E45] leading-relaxed mb-3">
                      {tone.descricaoAuditiva}
                    </p>

                    <div className="p-3 rounded-2xl bg-white/80 border border-[#E8E1DA] space-y-1.5 mb-4 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#3E674B] block">
                          Benefício Clínico NMT:
                        </span>
                        <span className="text-[#1E1B17] leading-snug">{tone.beneficioClinicoNMT}</span>
                      </div>
                      <div className="pt-1.5 border-t border-[#F0ECE4] flex items-center justify-between text-[11px] text-[#727971]">
                        <span>BPM Recomendado: <strong className="text-[#1E1B17]">{tone.bpmIdeal} BPM</strong></span>
                        <span>Escala: <strong className="text-[#1E1B17]">{tone.escalaSugerida}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Ações: Ouvir Amostra & Aplicar na Sessão */}
                  <div className="flex items-center gap-2 pt-2 border-t border-[#E8E1DA]">
                    <button
                      onClick={() => {
                        setAuditioningToneId(tone.id);
                        soundEngine.playPad(0, tone.timbreAlias);
                        setTimeout(() => setAuditioningToneId(null), 1400);
                      }}
                      className={`flex-1 py-2.5 px-3 rounded-xl font-lexend text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
                        isPlaying
                          ? 'bg-[#126397] text-white animate-pulse'
                          : 'bg-white border border-[#D8CEBF] text-[#2E2820] hover:bg-[#FAF5EE]'
                      }`}
                      title={`Tocar amostra de ${tone.nome}`}
                    >
                      <Play className="w-3.5 h-3.5 text-[#126397]" />
                      <span>{isPlaying ? 'Tocando Som...' : 'Ouvir Amostra'}</span>
                    </button>

                    <button
                      onClick={() => {
                        updatePrescription({
                          timbre_global: tone.timbreAlias as TimbreFamily,
                          bpm: tone.bpmIdeal,
                          escala: tone.escalaSugerida as ScaleType,
                        });
                        addSessionLog({
                          categoria: 'parametro',
                          tipo: 'timbre',
                          titulo: `Tom Ativado: ${tone.nome}`,
                          detalhes: `Estilo ${tone.estilo} (${tone.bpmIdeal} BPM, ${tone.escalaSugerida}). Alvo: ${tone.beneficioClinicoNMT}`,
                          severidade: 'info',
                        });
                        triggerSyncFeedback(`✓ ${tone.nome} (${tone.bpmIdeal} BPM) ativado no paciente!`);
                        soundEngine.playPad(0, tone.timbreAlias);
                      }}
                      className={`py-2.5 px-4 rounded-xl font-lexend text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                        isActiveInSession
                          ? 'bg-[#21432D] text-white shadow-xs'
                          : 'bg-[#126397] text-white hover:bg-[#0D4D77]'
                      }`}
                      title={`Aplicar ${tone.nome} com ${tone.bpmIdeal} BPM na sessão ativa`}
                    >
                      {isActiveInSession ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#A5D1AF]" />
                          <span>Ativo na Sessão</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 text-sky-200" />
                          <span>Aplicar no Paciente</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}


      {/* =======================================================================
          TAB 2: BIOFEEDBACK EM LOOP FECHADO (CLOSED-LOOP)
      ======================================================================= */}
      {activeTab === 'biofeedback' && (
        <div className="space-y-5">
          <div className="bg-linear-to-br from-[#FAF5EE] to-[#F5ECE1] rounded-4xl p-6 border-2 border-[#D8CEBF] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                  <Radio className="w-5 h-5 text-[#3E674B]" />
                  Adaptação Acústica em Loop Fechado
                </h3>
                <p className="text-xs text-[#727971] mt-0.5">
                  Pipeline inteligente de detecção de sobrecarga sensorial e intervenção com 1 toque
                </p>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]">
                Pipeline Ativo
              </span>
            </div>

            {/* Simulador de Sinal de Inquietação / Alerta */}
            <div className="p-4 bg-white/80 rounded-2xl border border-[#E8E1DA] space-y-3">
              <span className="font-lexend font-bold text-xs text-[#1E1B17] block">
                Simulação de Gatilho Clínico / Telemetria
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIsSimulatingOverload(true)}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 text-amber-900 border border-amber-300 font-lexend text-xs font-semibold hover:bg-amber-100 transition-all flex items-center gap-1.5"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Cuidador marcou &quot;Disperso / Agitado&quot;</span>
                </button>

                <button
                  onClick={() => setIsSimulatingOverload(false)}
                  className="px-3 py-2 rounded-xl bg-white border border-[#D8CEBF] text-[#727971] font-lexend text-xs hover:bg-[#FAF5EE] transition-all"
                >
                  Restaurar Linha Basal Estável
                </button>
              </div>
            </div>

            {/* Alerta Proativo da IA com Intervenção Sugerida */}
            {isSimulatingOverload ? (
              <div className="p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-3 animate-fade-in shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-lexend font-bold text-xs text-amber-950 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Sinal de Sobrecarga Auditiva Detectado aos 4m30s
                  </span>
                  <span className="text-[10px] font-bold uppercase bg-amber-200 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                    Ação Recomendada
                  </span>
                </div>

                <p className="text-xs text-amber-900 leading-relaxed">
                  Os parâmetros acústicos atuais (<strong>{prescription.bpm} BPM</strong>, {prescription.escala}) correlacionam com elevação do tônus autonômico e dispersão de foco em Lucas.
                </p>

                <div className="p-3 bg-white/90 rounded-xl border border-amber-200 text-xs text-amber-950">
                  <strong className="block font-lexend mb-1 text-[#3E674B]">Proposta do Gemini Clinical NMT:</strong>
                  Reduzir andamento para <strong>58 BPM</strong>, aplicar <strong>Modo Dórico Suave</strong>, diminuir o teto digital de referência para <strong>60 dBA</strong> (o volume real depende do aparelho e do fone) e aumentar o envelope de ataque para <strong>95ms</strong> (atenuação de transientes).
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    onClick={handleApplyClosedLoopAdaptation}
                    className="flex-1 py-2.5 rounded-xl bg-[#3E674B] text-white font-lexend text-xs font-bold hover:bg-[#34573F] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#A5D1AF]" />
                    <span>✓ Aceitar e Aplicar Redução Imediata no Tablet</span>
                  </button>

                  <button
                    onClick={() => setIsSimulatingOverload(false)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend text-[#635F59] hover:bg-[#FAF3EB]"
                  >
                    Ignorar
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-[#EAF3EC] rounded-2xl border border-[#7CA787] text-xs text-[#21432D] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#3E674B]" />
                <span>Nenhum sinal de sobrecarga sensorial detectado. Parâmetros acústicos em estabilidade homeostática.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =======================================================================
          TAB 3: SEQUENCIAMENTO NMT PROGRAMADO (4 FASES)
      ======================================================================= */}
      {activeTab === 'sequenciamento' && (
        <div className="space-y-5">
          <div className="bg-[#F4EDE5] rounded-4xl p-6 border border-[#D8CEBF] space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                  <Timer className="w-5 h-5 text-[#3E674B]" />
                  Sequenciamento Programado NMT (Thaut Protocol)
                </h3>
                <p className="text-xs text-[#727971]">
                  Warm-up (Acolhimento) &rarr; Activation (Engajamento) &rarr; Peak (Pico Motor) &rarr; Cool-down (Desaceleração)
                </p>
              </div>

              {/* Timer de Sessão */}
              <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-[#D8CEBF] shadow-xs">
                <div>
                  <span className="text-[10px] text-[#727971] block font-lexend">Tempo Decorrido</span>
                  <span className="font-mono text-base font-bold text-[#1E1B17]">
                    {formatSequenceTime(sequenceSecondsElapsed)} / 25:00
                  </span>
                </div>
                <button
                  onClick={() => setIsSequenceRunning(!isSequenceRunning)}
                  className={`p-2 rounded-xl text-white font-bold transition-all ${
                    isSequenceRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#3E674B] hover:bg-[#34573F]'
                  }`}
                >
                  {isSequenceRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* As 4 Fases em Cards Visuais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {phases.map((p, idx) => {
                const isCurrent = idx === currentPhaseIndex;
                return (
                  <div
                    key={p.faseNumero}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-[#EAF3EC] border-[#7CA787] shadow-sm ring-2 ring-[#7CA787]'
                        : 'bg-white/80 border-[#E8E1DA]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-lexend font-bold uppercase text-[#727971]">
                          Fase {p.faseNumero} • {p.protocoloReferencia}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EAE6E0] font-semibold text-[#414942]">
                          {p.duracaoMinutos} min
                        </span>
                      </div>
                      <h4 className="font-lexend font-bold text-sm text-[#1E1B17]">
                        {p.nome}
                      </h4>
                      <div className="my-2 space-y-0.5 text-xs text-[#3E674B] font-semibold">
                        <div>{p.bpm} BPM &bull; {p.timbre}</div>
                        <div className="text-[11px] text-[#727971]">{p.escala}</div>
                      </div>
                      <p className="text-[11px] text-[#554E45] leading-relaxed mt-2">
                        {p.objetivoTerapeutico}
                      </p>
                    </div>

                    <button
                      onClick={() => handleApplyPhase(idx)}
                      className={`w-full mt-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
                        isCurrent
                          ? 'bg-[#3E674B] text-white shadow-xs'
                          : 'bg-[#F2EFEB] text-[#414942] hover:bg-white border border-[#D8CEBF]'
                      }`}
                    >
                      {isCurrent ? 'Fase Ativa no Tablet' : 'Ativar Esta Fase'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          TAB 4: MODO DE IMPROVISAÇÃO GUIADA (GIM)
      ======================================================================= */}
      {activeTab === 'gim' && (
        <div className="space-y-5">
          <div className="bg-[#FAF5EE] rounded-4xl p-6 border-2 border-[#B4A0E5]/40 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#665493]" />
                  Improvisação Guiada (GIM — Guided Imagery &amp; Music)
                </h3>
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#EEE8F9] text-[#665493] border border-[#B4A0E5]/40">
                  Helen Bonny Method Adaptado
                </span>
              </div>
              <p className="text-xs text-[#727971]">
                Defina a intenção clínica para gerar progressões harmônicas estruturadas. O paciente explora e o sistema registra preferências afetivas.
              </p>
            </div>

            {/* Seletor de Intenção Clínica */}
            <div>
              <label className="text-xs font-lexend font-bold text-[#1E1B17] block mb-2">
                1. Selecione a Intenção Clínica Terapêutica:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {gimIntents.map((intent) => (
                  <button
                    key={intent.id}
                    onClick={() => setSelectedIntentId(intent.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      selectedIntentId === intent.id
                        ? 'bg-[#665493] text-white border-[#483570] shadow-sm'
                        : 'bg-white border-[#E8E1DA] text-[#2E2820] hover:bg-[#EEE8F9]/50'
                    }`}
                  >
                    <strong className="font-lexend text-xs block mb-1">
                      {intent.titulo}
                    </strong>
                    <span className={`text-[10px] block leading-tight ${selectedIntentId === intent.id ? 'text-white/80' : 'text-[#727971]'}`}>
                      Foco: {intent.focoCerebral}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Progressão Harmônica Interativa com Áudio Real */}
            <div className="p-5 bg-white/90 rounded-2xl border border-[#B4A0E5]/30 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-lexend font-bold text-[#665493] block">
                    Progressão Harmônica Sugerida: {selectedIntent.progressaoSugerida.nome}
                  </span>
                  <span className="text-xs text-[#727971]">
                    {selectedIntent.progressaoSugerida.descricaoEmocional}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#3E674B] bg-[#EAF3EC] px-3 py-1 rounded-xl border border-[#7CA787]/30">
                  Escala: {selectedIntent.progressaoSugerida.escala}
                </span>
              </div>

              {/* Botões dos Acordes Executáveis */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {selectedIntent.progressaoSugerida.acordes.map((acorde) => (
                  <button
                    key={acorde.cifra}
                    onClick={() => handlePlayChord(acorde.cifra, acorde.frequenciasHz)}
                    className="p-4 rounded-2xl bg-linear-to-br from-[#FAF5EE] to-[#EEE8F9] border-2 border-[#B4A0E5]/40 hover:border-[#665493] text-center transition-all active:scale-95 shadow-sm group cursor-pointer"
                  >
                    <span className="text-2xl font-lexend font-bold text-[#483570] group-hover:text-[#665493] block">
                      {acorde.cifra}
                    </span>
                    <span className="text-[10px] text-[#727971] block font-mono mt-0.5">
                      {acorde.grau}
                    </span>
                    <span className="text-[10px] text-[#665493] font-semibold mt-1 block">
                      Toque para Ouvir
                    </span>
                  </button>
                ))}
              </div>

              {/* Histórico Recente de Escolhas do Paciente */}
              {gimChordHistory.length > 0 && (
                <div className="pt-3 border-t border-[#E8E1DA] flex items-center gap-2 text-xs">
                  <span className="text-[#727971] font-lexend">Últimos acordes explorados:</span>
                  <div className="flex items-center gap-1.5 font-mono font-bold text-[#483570]">
                    {gimChordHistory.map((c, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-[#EEE8F9] border border-[#B4A0E5]/30">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
