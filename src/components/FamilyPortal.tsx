import React, { useState, useEffect, useRef } from 'react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Heart,
  Calendar,
  CheckCircle2,
  Volume2,
  Bell,
  Sparkles,
  Play,
  Pause,
  Mic,
  MessageSquare,
  ShieldCheck,
  Check,
  Music,
  BarChart3,
  Sliders,
  AlertTriangle,
  Clock,
  Sun,
  BookOpen,
  Moon,
  TrendingUp,
  FileText,
  Printer,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Zap,
} from 'lucide-react';
import {
  HOME_DAY_MODES,
  HomeDayMode,
  CRITICAL_MOMENT_PROTOCOLS,
  CriticalMomentProtocol,
  CAREGIVER_AI_PATTERNS,
  DEFAULT_MONTHLY_FAMILY_REPORT,
} from '../data/familyAndInstitutionalData.ts';
import { soundEngine } from '../audio/soundEngine.ts';

export const FamilyPortal: React.FC = () => {
  const { setActiveView, addCaregiverLog, caregiverLogs, prescription, updatePrescription } = useClinical();
  const { currentUser } = useAuth();
  const tutorName = currentUser?.nome ? currentUser.nome.split(' ')[0] : 'Marina';

  // Sub-abas do Ecossistema Familiar
  const [activeTab, setActiveTab] = useState<'rotina_modos' | 'sos_crise' | 'diario_ia' | 'relatorio_mensal'>('rotina_modos');

  // ===========================================================================
  // 1. ESTADO DOS MODOS POR HORA DO DIA (HOME EDITION)
  // ===========================================================================
  // Auto-detectar hora do dia
  const getCurrentDefaultModeId = (): 'manha' | 'tarde' | 'noite' => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) return 'manha';
    if (hour >= 12 && hour < 18) return 'tarde';
    return 'noite';
  };

  const [selectedDayMode, setSelectedDayMode] = useState<HomeDayMode>(() => {
    const defId = getCurrentDefaultModeId();
    return HOME_DAY_MODES.find((m) => m.id === defId) || HOME_DAY_MODES[1];
  });

  const [isPlayingHomeTrack, setIsPlayingHomeTrack] = useState<boolean>(false);
  const homeAudioTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Iniciar/Parar Trilha do Modo do Dia no tablet
  const togglePlayHomeTrack = () => {
    if (isPlayingHomeTrack) {
      if (homeAudioTimerRef.current) clearInterval(homeAudioTimerRef.current);
      homeAudioTimerRef.current = null;
      setIsPlayingHomeTrack(false);
    } else {
      setIsPlayingHomeTrack(true);
      // Aplicar parâmetros correspondentes na prescrição
      updatePrescription({
        bpm: selectedDayMode.bpm,
        escala: selectedDayMode.escala,
        timbre_global: selectedDayMode.timbre,
        numero_notas: selectedDayMode.notas,
        limiter_65dba: true,
      });

      // Tocar acorde inicial e arpejo contínuo relaxante
      soundEngine.playPad(0, selectedDayMode.timbre);
      const intervalMs = (60 / selectedDayMode.bpm) * 1000;
      let padIndex = 0;
      homeAudioTimerRef.current = setInterval(() => {
        padIndex = (padIndex + 1) % 4;
        soundEngine.playPad(padIndex, selectedDayMode.timbre);
      }, intervalMs);
    }
  };

  useEffect(() => {
    return () => {
      if (homeAudioTimerRef.current) clearInterval(homeAudioTimerRef.current);
    };
  }, []);

  // ===========================================================================
  // 2. ESTADO DOS MOMENTOS CRÍTICOS (SOS SENSORIAL)
  // ===========================================================================
  const [selectedProtocol, setSelectedProtocol] = useState<CriticalMomentProtocol>(CRITICAL_MOMENT_PROTOCOLS[0]);
  const [isSosTimerRunning, setIsSosTimerRunning] = useState<boolean>(false);
  const [sosElapsedSeconds, setSosElapsedSeconds] = useState<number>(0);
  const sosIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startSosProtocol = (proto: CriticalMomentProtocol) => {
    setSelectedProtocol(proto);
    setSosElapsedSeconds(0);
    setIsSosTimerRunning(true);

    // Ajustar prescrição de emergência calma
    updatePrescription({
      bpm: proto.bpm,
      escala: proto.escala,
      timbre_global: proto.timbre,
      numero_notas: 3,
      limiter_65dba: true,
      filtro_corte_khz: proto.corteKhz,
    });

    if (sosIntervalRef.current) clearInterval(sosIntervalRef.current);

    // Reproduzir pulso contínuo tranquilizador
    soundEngine.playPad(0, proto.timbre);
    const stepMs = (60 / proto.bpm) * 1000;
    let stepCount = 0;

    sosIntervalRef.current = setInterval(() => {
      setSosElapsedSeconds((prev) => {
        if (prev >= proto.duracaoSegundosTotal) {
          if (sosIntervalRef.current) clearInterval(sosIntervalRef.current);
          setIsSosTimerRunning(false);
          return proto.duracaoSegundosTotal;
        }
        return prev + 1;
      });

      stepCount++;
      if (stepCount % 2 === 0) {
        soundEngine.playPad(1, proto.timbre);
      }
    }, 1000);
  };

  const stopSosProtocol = () => {
    if (sosIntervalRef.current) {
      clearInterval(sosIntervalRef.current);
      sosIntervalRef.current = null;
    }
    setIsSosTimerRunning(false);
  };

  useEffect(() => {
    return () => {
      if (sosIntervalRef.current) clearInterval(sosIntervalRef.current);
    };
  }, []);

  // ===========================================================================
  // 3. ESTADO DO DIÁRIO SENSORIAL (REGISTRO RÁPIDO)
  // ===========================================================================
  const [selectedHumor, setSelectedHumor] = useState<'Calmo' | 'Participativo' | 'Disperso' | 'Agitado'>('Calmo');
  const [selectedApoio, setSelectedApoio] = useState<'Autônomo' | 'Ajuda Verbal' | 'Ajuda Física Leve'>('Autônomo');
  const [anotacao, setAnotacao] = useState<string>('');
  const [isRecordingMic, setIsRecordingMic] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const handleSaveCheckin = () => {
    addCaregiverLog({
      humor: selectedHumor,
      nivel_apoio: selectedApoio,
      anotacao: anotacao || 'Lucas participou com serenidade e tocou os sons suaves.',
      timestamp: 'Hoje, agora mesmo',
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
    setAnotacao('');
  };

  const handleMicSimulate = () => {
    setIsRecordingMic(true);
    setTimeout(() => {
      setIsRecordingMic(false);
      setAnotacao('Lucas sorriu no tom grave de madeira e explorou o sino acolhedor com tranquilidade.');
    }, 1200);
  };

  // Calcular progresso do protocolo SOS
  const sosProgressPercent = Math.min(
    100,
    Math.round((sosElapsedSeconds / selectedProtocol.duracaoSegundosTotal) * 100)
  );

  return (
    <div className="min-h-screen bg-[#FFF8F1] flex flex-col items-center p-3 sm:p-6 font-atkinson">
      <div className="w-full max-w-2xl flex flex-col gap-5">
        
        {/* ================= 1. CABEÇALHO DO PERFIL FAMILIAR ================= */}
        <div className="bg-[#FAF5EE] rounded-3xl p-4 sm:p-5 border border-[#E8E1DA] tactile-card flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#E2F1E6] flex items-center justify-center text-[#21432D] text-base font-bold font-lexend shadow-inner">
              LM
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-lexend font-bold text-lg text-[#1E1B17]">
                  Lucas Mendonça
                </h1>
                <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D]">
                  Home Edition
                </span>
              </div>
              <p className="text-xs text-[#727971]">
                Tutor: <strong className="text-[#1E1B17]">{tutorName} (Mãe)</strong> • Prontuário:{' '}
                <span className="font-mono text-[#3E674B]">NH-48291</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveView('prado')}
              className="px-3.5 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-bold hover:bg-[#34573F] transition-all flex items-center gap-1.5 shadow-sm"
              title="Abrir o Tablet Musical em tela inteira para o Lucas"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tablet do Lucas</span>
            </button>
          </div>
        </div>

        {/* ================= 2. NAVEGAÇÃO ENTRE AS 4 ÁREAS FAMILIARES ================= */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F2EFEB] p-1.5 rounded-2xl border border-[#E0D9D1]">
          {[
            { id: 'rotina_modos', label: 'Modos do Dia', icon: Sun, desc: 'Manhã / Tarde / Noite' },
            { id: 'sos_crise', label: 'SOS Sensorial', icon: AlertTriangle, desc: 'Momentos Críticos' },
            { id: 'diario_ia', label: 'Diário & IA', icon: Sparkles, desc: 'Padrões Detectados' },
            { id: 'relatorio_mensal', label: 'Relatório Mensal', icon: FileText, desc: 'Visão Familiar' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2.5 px-2 rounded-xl text-center transition-all flex flex-col items-center gap-1 ${
                  isActive
                    ? 'bg-white text-[#1E1B17] font-bold shadow-sm border border-[#D8CEBF]'
                    : 'text-[#635F59] hover:bg-white/60'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#3E674B]' : 'text-[#727971]'}`} />
                  <span className="font-lexend text-xs">{tab.label}</span>
                </div>
                <span className="text-[10px] text-[#727971] leading-none hidden sm:block">
                  {tab.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* ABA 1: PRADO SENSORIAL FAMILIAR & MODOS POR HORA DO DIA */}
        {/* =================================================================== */}
        {activeTab === 'rotina_modos' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            {/* Boas-vindas e recomendação do momento */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2F1E6] text-xs font-lexend font-semibold text-[#21432D]">
                  <span className="w-2 h-2 rounded-full bg-[#3E674B] animate-pulse"></span>
                  Sincronização com o Relógio Biológico
                </span>
                <span className="text-xs text-[#727971] font-mono">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <h2 className="font-lexend font-bold text-xl text-[#1E1B17] mb-1">
                Prado Sensorial Familiar (Home Edition)
              </h2>
              <p className="text-xs text-[#554E45] leading-relaxed mb-4">
                A modulação acústica se adapta automaticamente ao momento do dia do Lucas,
                facilitando o despertar, a concentração escolar ou o relaxamento para o sono.
              </p>

              {/* Seletor dos 3 Modos do Dia */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                {HOME_DAY_MODES.map((mode) => {
                  const isSelected = selectedDayMode.id === mode.id;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => {
                        setSelectedDayMode(mode);
                        if (isPlayingHomeTrack) {
                          // Se já estava tocando, para e reinicia com novos parâmetros
                          if (homeAudioTimerRef.current) clearInterval(homeAudioTimerRef.current);
                          setIsPlayingHomeTrack(false);
                        }
                      }}
                      className={`p-3.5 rounded-2xl text-left border-2 transition-all relative overflow-hidden flex flex-col justify-between ${
                        isSelected
                          ? `bg-linear-to-b ${mode.corBg} ${mode.corBorda} shadow-md`
                          : 'bg-[#FAF3EB] border-[#E8E1DA] hover:bg-white text-[#2E2820]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xl">{mode.emoji}</span>
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white/70 text-[#635F59]">
                            {mode.horarioFaixa}
                          </span>
                        </div>
                        <strong className="font-lexend text-xs font-bold text-[#1E1B17] block">
                          {mode.nome.split(':')[0]}
                        </strong>
                        <p className="text-[11px] text-[#554E45] mt-1 leading-tight line-clamp-2">
                          {mode.objetivo}
                        </p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-black/5 flex items-center justify-between text-[11px] font-mono font-semibold text-[#3E674B]">
                        <span>{mode.bpm} BPM</span>
                        <span>{mode.notas} notas</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Painel do Modo Selecionado com Player Interativo */}
              <div
                className={`p-4 rounded-2xl border bg-linear-to-r ${selectedDayMode.corBg} ${selectedDayMode.corBorda}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div>
                    <span className="text-xs font-lexend font-bold text-[#1E1B17] flex items-center gap-1.5">
                      {selectedDayMode.emoji} {selectedDayMode.nome}
                    </span>
                    <p className="text-xs text-[#554E45] mt-0.5">
                      {selectedDayMode.descricaoAcustica}
                    </p>
                  </div>

                  <button
                    onClick={togglePlayHomeTrack}
                    className={`px-5 py-3 rounded-2xl font-lexend font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all ${
                      isPlayingHomeTrack
                        ? 'bg-rose-600 text-white hover:bg-rose-700 animate-pulse'
                        : 'bg-[#3E674B] text-white hover:bg-[#34573F]'
                    }`}
                  >
                    {isPlayingHomeTrack ? (
                      <>
                        <Pause className="w-4 h-4 fill-white" />
                        <span>Pausar Trilha ({selectedDayMode.bpm} BPM)</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-white" />
                        <span>Tocar Trilha Agora</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Dicas práticas para o cuidador */}
                <div className="bg-white/80 rounded-xl p-3 border border-white/60">
                  <span className="text-[11px] font-lexend font-bold text-[#1E1B17] block mb-1">
                    💡 Dicas de Co-regulação para a Família:
                  </span>
                  <ul className="text-xs text-[#554E45] space-y-1 list-disc pl-4">
                    {selectedDayMode.dicasCuidador.map((dica, i) => (
                      <li key={i}>{dica}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Acesso rápido ao tablet em tela inteira */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E2F1E6] flex items-center justify-center text-[#21432D]">
                  <Sparkles className="w-6 h-6 text-[#3E674B]" />
                </div>
                <div>
                  <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                    Tablet Musical Sensorial (Modo Criança)
                  </h3>
                  <p className="text-xs text-[#635F59]">
                    Ambiente sem distrações com botões táteis grandes calibrados em ≤65 dBA.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveView('prado')}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-[#21432D] text-white font-lexend font-bold text-xs hover:bg-[#183322] transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Entrar no Tablet</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* ABA 2: BIBLIOTECA DE MOMENTOS CRÍTICOS (SOS SENSORIAL) */}
        {/* =================================================================== */}
        {activeTab === 'sos_crise' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-lexend font-bold border border-rose-200">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  Biblioteca de Momentos Críticos (SOS)
                </span>
                <span className="text-xs text-[#727971]">Protocolos de Apoio Imediato</span>
              </div>

              <h2 className="font-lexend font-bold text-lg text-[#1E1B17] mt-1 mb-1">
                Guia Rápido de Desescalada Sensorial
              </h2>
              <p className="text-xs text-[#554E45] leading-relaxed mb-4">
                Em momentos difíceis de sobrecarga ou transição, você não precisa pensar em
                músicas. Escolha a situação abaixo e siga o passo a passo com áudio acolhedor.
              </p>

              {/* Grid dos 4 Protocolos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {CRITICAL_MOMENT_PROTOCOLS.map((proto) => {
                  const isSelected = selectedProtocol.id === proto.id;
                  return (
                    <button
                      key={proto.id}
                      onClick={() => {
                        setSelectedProtocol(proto);
                        if (isSosTimerRunning) stopSosProtocol();
                      }}
                      className={`p-4 rounded-2xl text-left border-2 transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#FFF5F3] border-[#E05344] shadow-md ring-2 ring-[#E05344]/20'
                          : 'bg-[#FAF3EB] border-[#E8E1DA] hover:bg-white text-[#2E2820]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <strong className="font-lexend text-xs font-bold text-[#1E1B17]">
                            {proto.titulo}
                          </strong>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white text-[#C93B2B] border border-[#E05344]/30 font-bold">
                            {proto.duracaoMin} min
                          </span>
                        </div>
                        <p className="text-[11px] text-[#727971] leading-tight mb-2">
                          {proto.subtitulo}
                        </p>
                      </div>

                      <div className="text-[10px] text-[#554E45] bg-white/70 p-2 rounded-xl border border-black/5">
                        <strong className="text-[#1E1B17]">Gatilho:</strong> {proto.gatilhoComum}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Protocolo Ativo com Cronômetro Visual e Instruções Passo a Passo */}
              <div className="p-5 rounded-2xl bg-linear-to-b from-[#FFF5F3] to-[#FAF5EE] border-2 border-[#E05344]/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-lexend font-bold text-base text-[#93000A]">
                      {selectedProtocol.titulo}
                    </h3>
                    <p className="text-xs text-[#554E45] mt-0.5">
                      Trilha: {selectedProtocol.timbre} • {selectedProtocol.bpm} BPM • Teto:{' '}
                      {selectedProtocol.limiterDba} dBA
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSosTimerRunning ? (
                      <button
                        onClick={stopSosProtocol}
                        className="px-4 py-2.5 rounded-xl bg-slate-700 text-white font-lexend font-bold text-xs hover:bg-slate-800 transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <Pause className="w-3.5 h-3.5 fill-white" />
                        <span>Pausar</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => startSosProtocol(selectedProtocol)}
                        className="px-5 py-2.5 rounded-xl bg-[#C93B2B] text-white font-lexend font-bold text-xs hover:bg-[#A82A1C] transition-all flex items-center gap-1.5 shadow-md animate-pulse"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>Iniciar SOS ({selectedProtocol.duracaoMin} min)</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Barra de Progresso do Timer Visual */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#93000A] mb-1">
                    <span>
                      Tempo: {Math.floor(sosElapsedSeconds / 60)}:
                      {(sosElapsedSeconds % 60).toString().padStart(2, '0')} / {selectedProtocol.duracaoMin}:00
                    </span>
                    <span>{sosProgressPercent}% concluído</span>
                  </div>
                  <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-[#E05344]/30 shadow-inner">
                    <div
                      className="h-full bg-linear-to-r from-[#E05344] to-[#C93B2B] transition-all duration-1000"
                      style={{ width: `${sosProgressPercent}%` }}
                    />
                  </div>
                </div>

                {/* 3 Passos Orientativos */}
                <div className="space-y-2.5 mb-4">
                  {selectedProtocol.instrucoesPassoAPasso.map((step) => {
                    const isStepActive =
                      sosElapsedSeconds >= step.segundoInicio &&
                      (step.passo === 3 ||
                        sosElapsedSeconds < selectedProtocol.instrucoesPassoAPasso[step.passo]?.segundoInicio);

                    return (
                      <div
                        key={step.passo}
                        className={`p-3 rounded-xl border transition-all ${
                          isStepActive
                            ? 'bg-white border-[#E05344] shadow-sm ring-1 ring-[#E05344]/30'
                            : 'bg-white/50 border-[#E8E1DA] text-[#635F59]'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold font-lexend ${
                              isStepActive
                                ? 'bg-[#C93B2B] text-white'
                                : 'bg-[#EAE6E0] text-[#635F59]'
                            }`}
                          >
                            {step.passo}
                          </span>
                          <strong className="font-lexend text-xs text-[#1E1B17]">
                            {step.foco}
                          </strong>
                        </div>
                        <p className="text-xs text-[#554E45] pl-7 leading-relaxed">
                          {step.orientacao}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Conselho Afetuoso */}
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs italic">
                  &quot;{selectedProtocol.conselhoCuidador}&quot;
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* ABA 3: DIÁRIO DO CUIDADOR COM PADRÕES DE IA DETECTADOS */}
        {/* =================================================================== */}
        {activeTab === 'diario_ia' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            {/* Registro Rápido (3 passos) */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-lexend font-bold text-base text-[#1E1B17]">
                  Registro Rápido do Dia
                </h2>
                <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#EAE6E0] text-[#635F59]">
                  3 passos simples
                </span>
              </div>
              <p className="text-xs text-[#727971] mb-4">
                Como foi a interação musical com o Lucas hoje?
              </p>

              {/* 1. Humor */}
              <div className="mb-4">
                <label className="text-xs font-lexend font-bold text-[#1E1B17] block mb-2">
                  1. Humor e Disposição:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { nome: 'Calmo', desc: 'Tranquilo e focado' },
                    { nome: 'Participativo', desc: 'Interagiu e tocou' },
                    { nome: 'Disperso', desc: 'Pausa necessária' },
                    { nome: 'Agitado', desc: 'Sensibilidade alta' },
                  ].map((item) => (
                    <button
                      key={item.nome}
                      onClick={() => setSelectedHumor(item.nome as any)}
                      className={`p-3 rounded-2xl text-left border transition-all ${
                        selectedHumor === item.nome
                          ? 'bg-[#3E674B] text-white border-[#2E583A] shadow-sm'
                          : 'bg-[#FAF3EB] border-[#E8E1DA] text-[#2E2820] hover:bg-white'
                      }`}
                    >
                      <strong className="font-lexend text-xs block">{item.nome}</strong>
                      <span
                        className={`text-[10px] block mt-0.5 ${
                          selectedHumor === item.nome ? 'text-white/80' : 'text-[#727971]'
                        }`}
                      >
                        {item.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Nível de Apoio */}
              <div className="mb-4">
                <label className="text-xs font-lexend font-bold text-[#1E1B17] block mb-2">
                  2. Nível de Apoio Físico/Verbal:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {['Autônomo', 'Ajuda Verbal', 'Ajuda Física Leve'].map((ap) => (
                    <button
                      key={ap}
                      onClick={() => setSelectedApoio(ap as any)}
                      className={`py-2 px-2 text-[11px] font-lexend rounded-xl transition-all ${
                        selectedApoio === ap
                          ? 'bg-[#3E674B] text-white font-bold shadow-sm'
                          : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
                      }`}
                    >
                      {ap}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Anotação com Voz */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-lexend font-bold text-[#1E1B17]">
                    3. Observação do Cuidador:
                  </label>
                  <span className="text-[10px] text-[#727971]">Opcional</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={anotacao}
                    onChange={(e) => setAnotacao(e.target.value)}
                    placeholder="Ex: Lucas sorriu no tom grave de madeira..."
                    className="w-full bg-[#F2EFEB] border border-[#D8CEBF] rounded-2xl py-2.5 pl-3 pr-10 text-xs text-[#2E2820] focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
                  />
                  <button
                    onClick={handleMicSimulate}
                    className={`absolute right-2 top-2 p-1 rounded-full text-[#3E674B] transition-transform ${
                      isRecordingMic ? 'animate-bounce text-rose-600' : 'hover:scale-110'
                    }`}
                    title="Gravar por voz"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Botão Salvar */}
              <button
                onClick={handleSaveCheckin}
                className="w-full py-3 rounded-2xl bg-[#E2F1E6] hover:bg-[#D5EAD9] text-[#21432D] font-lexend text-xs font-bold transition-all flex items-center justify-center gap-2 border border-[#7CA787]/40 shadow-xs"
              >
                <Check className="w-4 h-4 text-[#3E674B]" />
                <span>{saveSuccess ? '✓ Registro Salvo no Prontuário!' : 'Salvar Registro com 1 Toque'}</span>
              </button>
            </div>

            {/* Padrões que a IA Detectou Automaticamente */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEE8F9] text-xs font-lexend font-bold text-[#665493] border border-[#B4A0E5]/30">
                  <Sparkles className="w-3.5 h-3.5 text-[#665493]" />
                  Padrões Detectados Automaticamente pela IA
                </span>
                <span className="text-[10px] text-[#727971]">Últimas 3 semanas</span>
              </div>

              <div className="space-y-3">
                {CAREGIVER_AI_PATTERNS.map((pat) => (
                  <div
                    key={pat.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#E8E1DA] shadow-xs flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="font-lexend text-xs font-bold text-[#1E1B17] flex items-center gap-2">
                        {pat.impactoClinico === 'positivo' && <span className="text-emerald-600">🟢</span>}
                        {pat.impactoClinico === 'alerta' && <span className="text-amber-500">🟡</span>}
                        {pat.impactoClinico === 'oportunidade' && <span className="text-indigo-600">🟣</span>}
                        {pat.titulo}
                      </strong>
                    </div>

                    <p className="text-xs text-[#554E45] leading-relaxed">
                      {pat.descricao}
                    </p>

                    <div className="p-2 rounded-xl bg-[#F2EFEB] text-[11px] text-[#635F59] mt-0.5">
                      <strong className="text-[#1E1B17]">Evidência:</strong> {pat.evidenciaDados}
                    </div>

                    <div className="text-[11px] text-[#21432D] font-semibold mt-0.5">
                      💡 Ação Sugerida: {pat.acaoRecomendada}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* ABA 4: RELATÓRIO MENSAL FAMILIAR (LINGUAGEM NÃO CLÍNICA) */}
        {/* =================================================================== */}
        {activeTab === 'relatorio_mensal' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="bg-[#FAF5EE] rounded-3xl p-5 sm:p-6 border border-[#E8E1DA] tactile-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#E8E1DA]">
                <div>
                  <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#3E674B] bg-[#E2F1E6] px-2.5 py-0.5 rounded-full">
                    Resonare Família • {DEFAULT_MONTHLY_FAMILY_REPORT.mesReferencia}
                  </span>
                  <h2 className="font-lexend font-bold text-xl text-[#1E1B17] mt-1.5">
                    Relatório Mensal do Lucas
                  </h2>
                  <p className="text-xs text-[#727971]">
                    Preparado com afeto pela Dra. Beatriz Santos (CRMT 0482)
                  </p>
                </div>

                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-white transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5 text-[#3E674B]" />
                  <span>Imprimir / Salvar PDF</span>
                </button>
              </div>

              {/* Cards de Métricas Acolhedoras */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                <div className="p-3.5 rounded-2xl bg-[#E2F1E6]/60 border border-[#7CA787]/30 text-center">
                  <span className="text-[11px] text-[#21432D] font-semibold block">Tempo Musical</span>
                  <strong className="font-lexend font-bold text-xl text-[#21432D]">
                    {DEFAULT_MONTHLY_FAMILY_REPORT.totalMinutosMusica} min
                  </strong>
                  <span className="text-[10px] text-[#3E674B] block mt-0.5">no mês inteiro</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#E4F1FA]/60 border border-[#6CACE4]/30 text-center">
                  <span className="text-[11px] text-[#126397] font-semibold block">Dias Praticados</span>
                  <strong className="font-lexend font-bold text-xl text-[#126397]">
                    {DEFAULT_MONTHLY_FAMILY_REPORT.diasAtivosNoMes} dias
                  </strong>
                  <span className="text-[10px] text-[#126397] block mt-0.5">
                    Meta: {DEFAULT_MONTHLY_FAMILY_REPORT.diasConstanciaMeta} dias
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#EEE8F9]/60 border border-[#B4A0E5]/30 text-center col-span-2 sm:col-span-1">
                  <span className="text-[11px] text-[#523E7E] font-semibold block">Humor Predominante</span>
                  <strong className="font-lexend font-bold text-xl text-[#523E7E]">
                    {DEFAULT_MONTHLY_FAMILY_REPORT.evolucaoHumor.calmo}%
                  </strong>
                  <span className="text-[10px] text-[#665493] block mt-0.5">Calmo & Focado</span>
                </div>
              </div>

              {/* Conquistas do Mês */}
              <div className="mb-5">
                <h3 className="font-lexend font-bold text-sm text-[#1E1B17] mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#3E674B]" />
                  <span>Grandes Conquistas do Mês:</span>
                </h3>
                <div className="space-y-2">
                  {DEFAULT_MONTHLY_FAMILY_REPORT.conquistasDoMes.map((conq, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-2xl bg-white border border-[#E8E1DA] text-xs text-[#554E45] flex items-start gap-2 shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#3E674B] shrink-0 mt-0.5" />
                      <span>{conq}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Momentos Especiais */}
              <div className="mb-5">
                <h3 className="font-lexend font-bold text-sm text-[#1E1B17] mb-2 flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-rose-600" />
                  <span>Momentos que Aqueceram o Coração:</span>
                </h3>
                <div className="space-y-2">
                  {DEFAULT_MONTHLY_FAMILY_REPORT.momentosEspeciais.map((mom, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-2xl bg-rose-50/60 border border-rose-200 text-xs text-[#554E45] italic"
                    >
                      &quot;{mom}&quot;
                    </div>
                  ))}
                </div>
              </div>

              {/* Mensagem da Terapeuta */}
              <div className="p-4 rounded-2xl bg-[#E2F1E6] border border-[#7CA787]/40 text-[#21432D]">
                <strong className="font-lexend text-xs font-bold block mb-1">
                  Mensagem da Dra. Beatriz Santos para a Família:
                </strong>
                <p className="text-xs leading-relaxed italic">
                  &quot;{DEFAULT_MONTHLY_FAMILY_REPORT.mensagemTerapeuta}&quot;
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
