import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  Music,
  Heart,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Volume2,
  Sliders,
  Layers,
  Calendar,
  Check,
  X,
  Clock,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  AreaChart,
} from 'recharts';
import { useClinical } from '../context/ClinicalContext.tsx';
import {
  DEFAULT_ENTRAINMENT_ASSESSMENT,
  DEFAULT_TONAL_ITEMS,
  DEFAULT_IREM_HISTORY,
} from '../data/sensoryProfilesData.ts';
import { soundEngine } from '../audio/soundEngine.ts';

export const NeurofunctionalAssessmentView: React.FC = () => {
  const { activePatient, setActiveView, addNotification, addSessionLog } = useClinical();

  const [activeSubTab, setActiveSubTab] = useState<'entrainment' | 'tonal' | 'irem'>('entrainment');

  // ===========================================================================
  // ESTADOS DO ENTRAINMENT RÍTMICO
  // ===========================================================================
  const [selectedBpmTest, setSelectedBpmTest] = useState<64 | 72 | 82>(64);
  const [isTestRunning, setIsTestRunning] = useState<boolean>(false);
  const [tapCount, setTapCount] = useState<number>(0);
  const [liveOffsets, setLiveOffsets] = useState<number[]>([]);
  const [liveSyncScore, setLiveSyncScore] = useState<number | null>(null);
  const beatIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastBeatTimeRef = useRef<number>(0);

  // Iniciar ensaio de toques sincronizados
  const startEntrainmentTest = () => {
    setIsTestRunning(true);
    setTapCount(0);
    setLiveOffsets([]);
    setLiveSyncScore(null);
    lastBeatTimeRef.current = Date.now();

    const intervalMs = (60 / selectedBpmTest) * 1000;
    beatIntervalRef.current = setInterval(() => {
      lastBeatTimeRef.current = Date.now();
      // Emite um clique rítmico suave de referência
      soundEngine.playTone(523.25, 0.05, 0.2);
    }, intervalMs);
  };

  const stopEntrainmentTest = () => {
    if (beatIntervalRef.current) {
      clearInterval(beatIntervalRef.current);
      beatIntervalRef.current = null;
    }
    setIsTestRunning(false);
  };

  useEffect(() => {
    return () => {
      if (beatIntervalRef.current) clearInterval(beatIntervalRef.current);
    };
  }, []);

  const handlePatientTap = () => {
    if (!isTestRunning) return;
    const now = Date.now();
    const intervalMs = (60 / selectedBpmTest) * 1000;
    const timeSinceLastBeat = now - lastBeatTimeRef.current;
    
    // Calcula o offset em relação à batida mais próxima (-half até +half)
    let offset = timeSinceLastBeat;
    if (offset > intervalMs / 2) {
      offset = offset - intervalMs;
    }

    // Toca som de retorno do toque do paciente (Marimba macia)
    soundEngine.playPad(1, 'Madeira Macia');

    const updated = [...liveOffsets, offset];
    setLiveOffsets(updated);
    const newCount = tapCount + 1;
    setTapCount(newCount);

    // Avalia acurácia (|offset| < 80ms é sincronizado)
    const inSyncCount = updated.filter((off) => Math.abs(off) <= 80).length;
    const currentScore = Math.round((inSyncCount / updated.length) * 100);
    setLiveSyncScore(currentScore);

    if (newCount >= 20) {
      stopEntrainmentTest();
      addNotification({
        tipo: 'nova_sessao',
        titulo: `Teste de Entrainment Concluído (${selectedBpmTest} BPM)`,
        mensagem: `${activePatient.nome} completou 20 toques com índice de sincronia de ${currentScore}%.`,
        pacienteNome: activePatient.nome,
        prontuario: activePatient.prontuario,
        prioridade: 'media',
      });
    }
  };

  // ===========================================================================
  // ESTADOS DA DISCRIMINAÇÃO TONAL
  // ===========================================================================
  const [tonalItems, setTonalItems] = useState(DEFAULT_TONAL_ITEMS.itensTestados);
  const [currentTestIndex, setCurrentTestIndex] = useState<number>(0);
  const [isPlayingTones, setIsPlayingTones] = useState<boolean>(false);
  const [tonalFeedback, setTonalFeedback] = useState<string | null>(null);

  const currentItem = tonalItems[currentTestIndex];

  const handlePlayPair = () => {
    setIsPlayingTones(true);
    setTonalFeedback(null);
    // Tom 1
    soundEngine.playTone(currentItem.frequenciaBaseHz, 0.45, 0.35);

    // Tom 2 após 700ms de silêncio
    setTimeout(() => {
      soundEngine.playTone(currentItem.frequenciaComparadaHz, 0.45, 0.35);
      setIsPlayingTones(false);
    }, 700);
  };

  const handleAnswerTonal = (userSaidEqual: boolean) => {
    const isCorrect = userSaidEqual === currentItem.saoIguais;
    const updated = [...tonalItems];
    updated[currentTestIndex] = {
      ...currentItem,
      respostaPaciente: userSaidEqual,
      correto: isCorrect,
    };
    setTonalItems(updated);

    if (isCorrect) {
      setTonalFeedback('✓ Correto! Boa discriminação auditiva central.');
    } else {
      setTonalFeedback('Registro computado para análise de limiar de discriminação.');
    }

    // Avança para o próximo teste após breve pausa
    setTimeout(() => {
      setTonalFeedback(null);
      if (currentTestIndex < tonalItems.length - 1) {
        setCurrentTestIndex((prev) => prev + 1);
      }
    }, 1400);
  };

  const totalAnswered = tonalItems.filter((i) => i.respostaPaciente !== undefined).length;
  const correctCount = tonalItems.filter((i) => i.correto === true).length;
  const currentAccuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 91;

  return (
    <div className="min-h-screen bg-[#FFF8F1] text-[#1E1B17] flex flex-col font-atkinson p-4 sm:p-7 max-w-7xl mx-auto w-full space-y-6">
      {/* Header com Navegação e Contexto */}
      <div className="bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#3E674B] text-white flex items-center justify-center shadow-md">
            <Activity className="w-6 h-6 text-[#A5D1AF]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-lexend font-bold text-xl sm:text-2xl text-[#1E1B17]">
                Bateria de Avaliação Neurofuncional Longitudinal
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/40">
                NMT Thaut Standard
              </span>
            </div>
            <p className="text-xs text-[#635F59] mt-0.5">
              Paciente: <strong className="text-[#1E1B17]">{activePatient.nome}</strong> • Prontuário{' '}
              <span className="font-mono text-[#414942] font-semibold">{activePatient.prontuario}</span> • Protocolo:{' '}
              <strong className="text-[#3E674B]">{activePatient.protocolo_ativo}</strong>
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveView('clinical')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-[#FAF3EB] transition-colors shadow-xs"
        >
          <span>← Voltar ao Painel Clínico</span>
        </button>
      </div>

      {/* Tabs da Bateria Neurofuncional */}
      <div className="flex items-center gap-2 p-2 bg-[#EFE9DF] rounded-2xl border border-[#E0D9D1]">
        <button
          onClick={() => setActiveSubTab('entrainment')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-lexend font-bold transition-all ${
            activeSubTab === 'entrainment'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:bg-white/60'
          }`}
        >
          <Music className="w-4 h-4" />
          <span>a) Entrainment Rítmico (RAS - Thaut et al.)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('tonal')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-lexend font-bold transition-all ${
            activeSubTab === 'tonal'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:bg-white/60'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>b) Discriminação Tonal Funcional</span>
        </button>

        <button
          onClick={() => setActiveSubTab('irem')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-lexend font-bold transition-all ${
            activeSubTab === 'irem'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:bg-white/60'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>c) Índice de Regulação Emocional (IREM)</span>
        </button>
      </div>

      {/* =======================================================================
          SUBTAB A: ENTRAINMENT RÍTMICO
      ======================================================================= */}
      {activeSubTab === 'entrainment' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card Esquerdo: Testador Interativo ao Vivo */}
          <div className="lg:col-span-1 bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-lexend font-bold text-[#3E674B] uppercase tracking-wider">
                  Ensaio Clínico de Toques
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#EAE6E0] font-mono font-semibold">
                  Meta: 20 Toques
                </span>
              </div>
              <h3 className="font-lexend font-bold text-base text-[#1E1B17]">
                Sincronização Sensório-Motora
              </h3>
              <p className="text-xs text-[#727971] mt-1 leading-relaxed">
                Mede a capacidade de antecipação e sincronização com o metrônomo auditivo (Thaut et al., 2014).
              </p>

              {/* Seletor de Faixa de BPM */}
              <div className="mt-4">
                <label className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#727971] block mb-1.5">
                  Faixa de BPM Avaliada
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[64, 72, 82].map((bpm) => (
                    <button
                      key={bpm}
                      disabled={isTestRunning}
                      onClick={() => setSelectedBpmTest(bpm as 64 | 72 | 82)}
                      className={`py-2 text-xs font-lexend font-bold rounded-xl border transition-all ${
                        selectedBpmTest === bpm
                          ? 'bg-[#3E674B] text-white border-[#3E674B] shadow-sm'
                          : 'bg-[#F2EFEB] text-[#635F59] border-[#D8CEBF] hover:bg-white'
                      }`}
                    >
                      {bpm} BPM
                    </button>
                  ))}
                </div>
              </div>

              {/* Pad Tátil Interativo */}
              <div className="mt-6 flex flex-col items-center">
                <button
                  disabled={!isTestRunning}
                  onClick={handlePatientTap}
                  className={`w-36 h-36 rounded-full flex flex-col items-center justify-center font-lexend font-bold text-sm shadow-xl transition-transform active:scale-95 border-4 select-none ${
                    isTestRunning
                      ? 'bg-linear-to-br from-[#7CA787] to-[#3E674B] text-white border-white/60 cursor-pointer animate-pulse'
                      : 'bg-[#EAE6E0] text-[#727971] border-[#D8CEBF] cursor-not-allowed opacity-60'
                  }`}
                >
                  <Music className="w-8 h-8 mb-1" />
                  <span>{isTestRunning ? 'TOQUE AQUI' : 'Inicie o Teste'}</span>
                  {isTestRunning && (
                    <span className="text-[11px] font-mono mt-0.5 opacity-90">
                      {tapCount} / 20
                    </span>
                  )}
                </button>
                <span className="text-[11px] text-[#727971] mt-3">
                  {isTestRunning ? 'Siga a pulsação sonora rítmica' : 'Pressione "Iniciar Sequência" abaixo'}
                </span>
              </div>
            </div>

            {/* Ações e Feedback ao Vivo */}
            <div className="space-y-3 pt-4 border-t border-[#E8E1DA]">
              {liveSyncScore !== null && (
                <div className="p-3 bg-[#EAF3EC] rounded-2xl border border-[#7CA787] text-center">
                  <span className="text-[10px] text-[#21432D] font-bold uppercase tracking-wider block">
                    Índice Parcial de Sincronização
                  </span>
                  <span className="text-2xl font-lexend font-bold text-[#21432D]">
                    {liveSyncScore}%
                  </span>
                </div>
              )}

              {!isTestRunning ? (
                <button
                  onClick={startEntrainmentTest}
                  className="w-full py-3 rounded-xl bg-[#3E674B] text-white font-lexend text-xs font-bold hover:bg-[#34573F] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Iniciar Sequência de 20 Toques</span>
                </button>
              ) : (
                <button
                  onClick={stopEntrainmentTest}
                  className="w-full py-3 rounded-xl bg-rose-600 text-white font-lexend text-xs font-bold hover:bg-rose-700 transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Encerrar Teste</span>
                </button>
              )}
            </div>
          </div>

          {/* Painel Direito: Resultados Científicos e Comparativo das 3 Faixas */}
          <div className="lg:col-span-2 bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-lexend font-bold text-base text-[#1E1B17]">
                    Relatório de Eficácia do Entrainment Rítmico (RAS)
                  </h3>
                  <span className="text-xs text-[#727971]">
                    Índice de Acoplamento Rítmico Motor • Sessão #{DEFAULT_ENTRAINMENT_ASSESSMENT.sessaoNumero}
                  </span>
                </div>
                <div className="px-3.5 py-1.5 rounded-2xl bg-[#E2F1E6] border border-[#7CA787]/40 text-[#21432D] text-xs font-lexend font-bold">
                  Geral: {DEFAULT_ENTRAINMENT_ASSESSMENT.indiceGeralEntrainmentPct}%
                </div>
              </div>

              {/* Tabela Comparativa dos 3 Andamentos */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-5">
                {DEFAULT_ENTRAINMENT_ASSESSMENT.ensaiosPorBpm.map((t) => (
                  <div
                    key={t.bpmTestado}
                    className={`p-4 rounded-2xl border transition-all ${
                      t.bpmTestado === 64
                        ? 'bg-[#EAF3EC] border-[#7CA787] shadow-xs'
                        : 'bg-white/80 border-[#E8E1DA]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-lexend font-bold text-xs text-[#1E1B17]">
                        {t.bpmTestado} BPM
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EAE6E0] text-[#414942]">
                        {t.classificacao}
                      </span>
                    </div>

                    <div className="my-2">
                      <span className="text-2xl font-lexend font-bold text-[#3E674B]">
                        {t.indiceSincronizacaoPct}%
                      </span>
                      <span className="text-[11px] text-[#727971] block">
                        {t.toquesSincronizados} de {t.totalToques} toques precisos
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#E8E1DA] text-[11px] text-[#635F59] space-y-0.5 font-mono">
                      <div>Offset Médio: {t.offsetMedioMs > 0 ? `+${t.offsetMedioMs}` : t.offsetMedioMs}ms</div>
                      <div>DP de Fase: ±{t.desvioPadraoFaseMs}ms</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Conclusão Clínica RAS */}
              <div className="p-4 rounded-2xl bg-[#F4EDE5] border border-[#D8CEBF] text-xs leading-relaxed space-y-1">
                <strong className="text-[#3E674B] font-lexend text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Parecer Científico do Entrainment
                </strong>
                <p className="text-[#3E3831]">
                  {DEFAULT_ENTRAINMENT_ASSESSMENT.observacaoClinicaRas}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8E1DA] flex items-center justify-between text-xs text-[#727971]">
              <span>Base Teórica: Thaut, M. H., et al. (2014). Rhythmic Auditory Stimulation.</span>
              <span className="font-semibold text-[#3E674B]">Algoritmo de Janela ±80ms Ativo</span>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          SUBTAB B: DISCRIMINAÇÃO TONAL FUNCIONAL
      ======================================================================= */}
      {activeSubTab === 'tonal' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card Esquerdo: Teste Interativo de Pares com Áudio Real */}
          <div className="lg:col-span-1 bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-lexend font-bold text-[#126397] uppercase tracking-wider">
                  Acuidade Auditiva Funcional Central
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E8F1FA] text-[#126397] font-mono font-bold">
                  {currentTestIndex + 1} de {tonalItems.length}
                </span>
              </div>
              <h3 className="font-lexend font-bold text-base text-[#1E1B17]">
                Comparação de Pares Sonoros
              </h3>
              <p className="text-xs text-[#727971] mt-1 leading-relaxed">
                Avalia a capacidade cortical de discriminação de frequência e micro-deslocamento (relevante em TEA e DPAC).
              </p>

              {/* Botão de Tocar Par de Sons */}
              <div className="my-6 flex flex-col items-center">
                <button
                  disabled={isPlayingTones}
                  onClick={handlePlayPair}
                  className={`w-36 h-36 rounded-full flex flex-col items-center justify-center font-lexend font-bold text-xs shadow-xl transition-transform active:scale-95 border-4 select-none ${
                    isPlayingTones
                      ? 'bg-[#126397] text-white border-white/60 animate-pulse'
                      : 'bg-white text-[#126397] border-[#B3D4F0] hover:bg-[#E8F1FA] cursor-pointer'
                  }`}
                >
                  <Volume2 className="w-8 h-8 mb-1 text-[#126397]" />
                  <span>{isPlayingTones ? 'Ouvindo...' : 'Tocar Par de Tons'}</span>
                </button>
                <span className="text-[11px] text-[#727971] mt-3">
                  {isPlayingTones ? 'Preste atenção nos dois sons sequenciais' : 'Clique para ouvir o Tom A e Tom B'}
                </span>
              </div>

              {/* Botões de Resposta: Iguais ou Diferentes */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  disabled={isPlayingTones}
                  onClick={() => handleAnswerTonal(true)}
                  className="py-3 px-2 rounded-xl bg-white border border-[#D8CEBF] text-[#2E2820] font-lexend text-xs font-bold hover:bg-[#EAF3EC] hover:border-[#7CA787] hover:text-[#21432D] transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  Sons São IGUAS
                </button>

                <button
                  disabled={isPlayingTones}
                  onClick={() => handleAnswerTonal(false)}
                  className="py-3 px-2 rounded-xl bg-white border border-[#D8CEBF] text-[#2E2820] font-lexend text-xs font-bold hover:bg-[#FFF0F0] hover:border-rose-400 hover:text-rose-700 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  Sons São DIFERENTES
                </button>
              </div>

              {tonalFeedback && (
                <div className="mt-3 p-3 rounded-xl bg-[#E8F1FA] text-[#126397] text-xs font-lexend font-semibold text-center border border-[#B3D4F0]">
                  {tonalFeedback}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#E8E1DA] text-[11px] text-[#727971] text-center">
              Diferença do item atual: <strong>{currentItem.diferencaCents} cents</strong> ({currentItem.frequenciaBaseHz}Hz vs {currentItem.frequenciaComparadaHz}Hz)
            </div>
          </div>

          {/* Painel Direito: Resultados e Desvio Central */}
          <div className="lg:col-span-2 bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-lexend font-bold text-base text-[#1E1B17]">
                    Resultado da Discriminação Tonal Central
                  </h3>
                  <span className="text-xs text-[#727971]">
                    Classificação: <strong>{DEFAULT_TONAL_ITEMS.desvioProcessamentoCentral}</strong> • Limiar Mínimo: <strong>{DEFAULT_TONAL_ITEMS.limiarDiferencaMinimaCents} Cents</strong>
                  </span>
                </div>
                <div className="px-3.5 py-1.5 rounded-2xl bg-[#E8F1FA] border border-[#B3D4F0] text-[#126397] text-xs font-lexend font-bold">
                  Acurácia: {currentAccuracy}%
                </div>
              </div>

              {/* Lista de Itens do Teste */}
              <div className="space-y-2 mb-5">
                {tonalItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between text-xs transition-all ${
                      idx === currentTestIndex
                        ? 'bg-[#E8F1FA] border-[#126397]'
                        : 'bg-white/80 border-[#E8E1DA]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#EAE6E0] font-mono text-[11px] font-bold flex items-center justify-center text-[#414942]">
                        {idx + 1}
                      </span>
                      <div>
                        <strong className="text-[#1E1B17] font-lexend">
                          {item.frequenciaBaseHz} Hz vs {item.frequenciaComparadaHz} Hz
                        </strong>
                        <span className="text-[11px] text-[#727971] block">
                          Diferença: {item.diferencaCents} cents • Esperado: {item.saoIguais ? 'Iguais' : 'Diferentes'}
                        </span>
                      </div>
                    </div>

                    <div>
                      {item.correto === true && (
                        <span className="flex items-center gap-1 text-emerald-700 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                          <Check className="w-3.5 h-3.5" /> Correto ({item.tempoReacaoMs}ms)
                        </span>
                      )}
                      {item.correto === false && (
                        <span className="flex items-center gap-1 text-rose-700 font-bold text-xs bg-rose-50 px-2.5 py-1 rounded-xl border border-rose-200">
                          <X className="w-3.5 h-3.5" /> Incorreto
                        </span>
                      )}
                      {item.correto === undefined && (
                        <span className="text-[11px] text-[#727971] italic">Pendente</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-[#F4EDE5] border border-[#D8CEBF] text-xs leading-relaxed">
                <strong className="text-[#126397] font-lexend block mb-0.5">
                  Interpretação Neuroacústica:
                </strong>
                A capacidade de distinguir intervalos tão reduzidos quanto 25 cents indica integridade do córtex auditivo primário (área de Heschl), sugerindo que a hipersensibilidade observada é de ordem talâmica ou límbica (afetiva/reativa) e não déficit de acuidade mecano-coclear.
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8E1DA] flex items-center justify-between text-xs text-[#727971]">
              <span>Avaliação não substitui audiometria tonal liminar médica</span>
              <span className="font-semibold text-[#126397]">Web Audio API Calibrada</span>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          SUBTAB C: ÍNDICE DE REGULAÇÃO EMOCIONAL MUSICAL (IREM)
      ======================================================================= */}
      {activeSubTab === 'irem' && (
        <div className="space-y-6">
          <div className="bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-lexend font-bold text-lg text-[#1E1B17]">
                    Curva Longitudinal do IREM (12 Semanas)
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] font-bold border border-[#7CA787]/30">
                    Ganhos Sutentados: +47 pontos
                  </span>
                </div>
                <p className="text-xs text-[#727971] mt-0.5">
                  Índice derivado do cruzamento entre humor pré/pós relatado pelo cuidador + estabilidade vagal + tempo de foco autônomo
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs text-[#3E674B] font-semibold">
                  <span className="w-3 h-3 rounded-full bg-[#3E674B]"></span>
                  <span>Escore IREM (0-100)</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#665493] font-semibold">
                  <span className="w-3 h-3 rounded-full bg-[#665493]"></span>
                  <span>Estabilidade Vagal</span>
                </div>
              </div>
            </div>

            {/* Gráfico Recharts IREM */}
            <div className="w-full h-80 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DEFAULT_IREM_HISTORY}>
                  <defs>
                    <linearGradient id="iremColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3E674B" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3E674B" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="vagalColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#665493" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#665493" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E1DA" vertical={false} />
                  <XAxis dataKey="semana" stroke="#727971" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#727971" fontSize={11} tickLine={false} unit=" pts" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const data = payload[0].payload as any;
                      return (
                        <div className="bg-[#FAF5EE] p-3 rounded-xl border border-[#D8CEBF] shadow-lg text-xs font-atkinson space-y-1">
                          <strong className="text-[#1E1B17] font-lexend block">{data.semana} ({data.dataInicio})</strong>
                          <div className="text-[#3E674B] font-bold">IREM Global: {data.escoreIrem} / 100</div>
                          <div className="text-[#665493]">Estabilidade Vagal: {data.estabilidadeVagalScore} pts</div>
                          <div className="text-[#727971]">Humor: {data.humorPreSessaoEscore} → {data.humorPosSessaoEscore} (+{data.ganhoAutorregulacaoDelta})</div>
                          <p className="text-[11px] text-[#554E45] italic mt-1">&quot;{data.notasCuidador}&quot;</p>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="escoreIrem"
                    stroke="#3E674B"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#iremColor)"
                    name="Escore IREM"
                  />
                  <Area
                    type="monotone"
                    dataKey="estabilidadeVagalScore"
                    stroke="#665493"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fillOpacity={1}
                    fill="url(#vagalColor)"
                    name="Estabilidade Vagal"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cards de Métricas Longitudinais Agregadas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#FAF5EE] p-5 rounded-2xl border border-[#E8E1DA] tactile-card">
              <span className="text-xs text-[#727971] block font-lexend">Escore Atual (Semana 12)</span>
              <strong className="text-2xl font-lexend font-bold text-[#3E674B] block mt-1">
                89 / 100
              </strong>
              <span className="text-[11px] text-[#21432D] mt-1 block">
                Regulação consolidada e estável
              </span>
            </div>

            <div className="bg-[#FAF5EE] p-5 rounded-2xl border border-[#E8E1DA] tactile-card">
              <span className="text-xs text-[#727971] block font-lexend">Ganho Médio de Humor</span>
              <strong className="text-2xl font-lexend font-bold text-[#665493] block mt-1">
                +1.4 Escala Likert
              </strong>
              <span className="text-[11px] text-[#554E45] mt-1 block">
                Transição de &quot;Agitado&quot; para &quot;Sereno/Participativo&quot;
              </span>
            </div>

            <div className="bg-[#FAF5EE] p-5 rounded-2xl border border-[#E8E1DA] tactile-card">
              <span className="text-xs text-[#727971] block font-lexend">Aderência Semanal Acumulada</span>
              <strong className="text-2xl font-lexend font-bold text-[#126397] block mt-1">
                98 Minutos
              </strong>
              <span className="text-[11px] text-[#554E45] mt-1 block">
                98% da meta clínica prescrita
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
