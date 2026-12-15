import React, { useState } from 'react';
import {
  X,
  Sparkles,
  TrendingUp,
  Brain,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Mic,
  MessageSquare,
  Volume2,
  Sliders,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  LUCAS_PROGRESSION_FORECAST,
  MULTIVARIATE_FACTORS_LUCAS,
  LUCAS_PLATEAU_STATUS,
  MOCK_WHISPER_VOICE_ANALYSES,
  WhisperVoiceAnalysisResult,
} from '../data/aiAndPricingData.ts';
import { patientHistoricalLatency } from '../data/patientHistory.ts';
import { soundEngine } from '../audio/soundEngine.ts';

interface AdvancedAiAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName?: string;
  patientId?: string;
}

export const AdvancedAiAnalysisModal: React.FC<AdvancedAiAnalysisModalProps> = ({
  isOpen,
  onClose,
  patientName = 'Lucas Mendonça',
  patientId = 'lucas-mendonca',
}) => {
  const [activeTab, setActiveTab] = useState<'predicao' | 'fatores_multivariados' | 'plateau' | 'whisper_voz'>('predicao');
  const [selectedVoiceSample, setSelectedVoiceSample] = useState<'lucas_padrao' | 'lucas_alerta'>('lucas_padrao');
  const [isSimulatingPlateau, setIsSimulatingPlateau] = useState<boolean>(false);

  if (!isOpen) return null;

  const forecast = LUCAS_PROGRESSION_FORECAST;
  const factors = MULTIVARIATE_FACTORS_LUCAS;
  const plateau = {
    ...LUCAS_PLATEAU_STATUS,
    detectado: isSimulatingPlateau,
    sessoesEstagnadas: isSimulatingPlateau ? 3 : 1,
    variacaoObservadaPercentual: isSimulatingPlateau ? 2.1 : 6.8,
  };
  const voiceAnalysis: WhisperVoiceAnalysisResult = MOCK_WHISPER_VOICE_ANALYSES[selectedVoiceSample];

  // Dados para projeção gráfica (sessões 1 a 14 históricas + sessões 15 a 22 projetadas)
  const historyRaw = patientHistoricalLatency[patientId] || [];
  const chartForecastData = [
    ...historyRaw.map((item) => ({
      sessao: `S${item.sessao_numero}`,
      latenciaReal: item.latencia_media_ms,
      latenciaProjetada: null as number | null,
    })),
    // Projeções futuras
    { sessao: 'S15', latenciaReal: null, latenciaProjetada: 370 },
    { sessao: 'S16', latenciaReal: null, latenciaProjetada: 358 },
    { sessao: 'S17', latenciaReal: null, latenciaProjetada: 346 },
    { sessao: 'S18', latenciaReal: null, latenciaProjetada: 334 },
    { sessao: 'S19', latenciaReal: null, latenciaProjetada: 322 },
    { sessao: 'S20', latenciaReal: null, latenciaProjetada: 310 },
    { sessao: 'S21', latenciaReal: null, latenciaProjetada: 300 },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in font-atkinson"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FFF8F1] w-full max-w-4xl max-h-[92vh] rounded-[2.5rem] border border-[#E8E1DA] shadow-2xl flex flex-col overflow-hidden">
        
        {/* ================= HEADER DO MODAL DE IA AVANÇADA ================= */}
        <div className="p-5 sm:p-6 bg-[#FAF5EE] border-b border-[#E8E1DA] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-[#3E674B] to-[#21432D] text-white flex items-center justify-center shadow-md">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-lexend font-bold text-lg sm:text-xl text-[#1E1B17]">
                  Gemini Clinical NMT — Inteligência Preditiva &amp; Voz
                </h2>
                <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30">
                  v2.4 Neural
                </span>
              </div>
              <p className="text-xs text-[#727971]">
                Paciente: <strong className="text-[#1E1B17]">{patientName}</strong> • Prontuário{' '}
                <span className="font-mono text-[#3E674B]">NH-48291</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#FAF3EB] border border-[#D8CEBF] flex items-center justify-center text-[#554E45] hover:bg-white transition-all shadow-xs"
            aria-label="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ================= NAVEGAÇÃO ENTRE AS 4 SUB-ABAS DE IA ================= */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-2 bg-[#F2EFEB] border-b border-[#E0D9D1]">
          {[
            { id: 'predicao', label: 'Projeção Preditiva', icon: TrendingUp, desc: 'Meta em 6-8 sessões' },
            { id: 'fatores_multivariados', label: 'Regressão de Fatores', icon: Sliders, desc: 'BPM vs Timbre vs Escala' },
            { id: 'plateau', label: 'Alerta de Plateau', icon: AlertTriangle, desc: 'Estagnação <5%' },
            { id: 'whisper_voz', label: 'Transcrição Whisper', icon: Mic, desc: 'Análise de Sentimento' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-2.5 rounded-xl text-center transition-all flex flex-col items-center gap-0.5 ${
                  isActive
                    ? 'bg-white text-[#1E1B17] font-bold shadow-xs border border-[#D8CEBF]'
                    : 'text-[#635F59] hover:bg-white/60'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#3E674B]' : 'text-[#727971]'}`} />
                  <span className="font-lexend text-xs">{tab.label}</span>
                </div>
                <span className="text-[10px] text-[#727971] hidden sm:block">
                  {tab.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* ================= CORPO SCROLLÁVEL ================= */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          
          {/* ================================================================= */}
          {/* 1. MODELO PREDITIVO DE PROGRESSÃO */}
          {/* ================================================================= */}
          {activeTab === 'predicao' && (
            <div className="space-y-4 animate-fade-in">
              {/* Card Destaque da Previsão */}
              <div className="p-5 rounded-3xl bg-linear-to-r from-[#E2F1E6] via-[#FAF5EE] to-[#E4F1FA] border-2 border-[#7CA787]/50 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#21432D] bg-white/80 px-2.5 py-0.5 rounded-full border border-[#7CA787]/30">
                    Projeção Algorítmica (Confiança {forecast.confiancaModeloPercentual}%)
                  </span>
                  <h3 className="font-lexend font-bold text-lg sm:text-xl text-[#1E1B17] mt-1.5">
                    Meta de 300ms estimada em aproximadamente 6 a 8 sessões
                  </h3>
                  <p className="text-xs text-[#554E45] mt-1">
                    Taxa média de ganho neuromotor: <strong>-{forecast.taxaMediaMelhoraPorSessaoMs} ms por sessão</strong>.
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] text-[#727971] block">Horizonte Estimado</span>
                  <strong className="text-2xl font-lexend font-bold text-[#3E674B]">
                    ~{forecast.horizonteSemanas} semanas
                  </strong>
                  <span className="text-[10px] text-[#3E674B] block mt-0.5">2 sessões semanais</span>
                </div>
              </div>

              {/* Gráfico de Projeção Histórico + Futuro */}
              <div className="p-5 rounded-3xl bg-[#FAF5EE] border border-[#E8E1DA] tactile-card">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-lexend font-bold text-xs text-[#1E1B17]">
                      Curva de Latência Motora: Histórico (S1–S14) vs. Projeção Neural (S15–S21)
                    </h4>
                    <p className="text-[11px] text-[#727971]">
                      Linha sólida verde: dados reais coletados • Linha pontilhada azul: modelo preditivo
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#126397] bg-[#E4F1FA] px-2.5 py-0.5 rounded-full border border-[#6CACE4]/30">
                    Meta: 300 ms
                  </span>
                </div>

                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartForecastData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F0ECE6" />
                      <XAxis dataKey="sessao" tick={{ fontSize: 10, fill: '#727971' }} />
                      <YAxis domain={[250, 520]} tick={{ fontSize: 10, fill: '#727971' }} unit="ms" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FAF5EE',
                          borderColor: '#E8E1DA',
                          borderRadius: '12px',
                          fontSize: '11px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="latenciaReal"
                        stroke="#3E674B"
                        strokeWidth={3}
                        dot={{ r: 3, fill: '#3E674B' }}
                        name="Histórico Real (ms)"
                        connectNulls={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="latenciaProjetada"
                        stroke="#126397"
                        strokeWidth={2.5}
                        strokeDasharray="4 4"
                        dot={{ r: 3, fill: '#126397' }}
                        name="Projeção IA Gemini (ms)"
                        connectNulls={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Orientações para Gestão de Expectativas e Alta */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] text-xs">
                  <strong className="font-lexend font-bold text-[#1E1B17] block mb-1">
                    Análise Fisiológica Narrativa:
                  </strong>
                  <p className="text-[#554E45] leading-relaxed">
                    {forecast.analiseNarrativa}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] text-xs">
                  <strong className="font-lexend font-bold text-[#3E674B] block mb-1">
                    Gestão de Expectativas com a Família:
                  </strong>
                  <p className="text-[#554E45] leading-relaxed">
                    {forecast.recomendacaoGestaoExpectativas}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 2. REGRESSÃO MULTIVARIADA DE FATORES SONOROS */}
          {/* ================================================================= */}
          {activeTab === 'fatores_multivariados' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-5 rounded-3xl bg-[#FAF5EE] border border-[#E8E1DA] tactile-card">
                <div className="mb-4">
                  <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#126397] bg-[#E4F1FA] px-2.5 py-0.5 rounded-full">
                    Regressão Linear Múltipla (Log de 14 Sessões)
                  </span>
                  <h3 className="font-lexend font-bold text-base text-[#1E1B17] mt-1.5">
                    Qual variável sonora exerce maior impacto na latência do Lucas?
                  </h3>
                  <p className="text-xs text-[#554E45]">
                    A IA calcula o peso relativo (R² = 0.81) de cada parâmetro acústico isolado na resposta motora.
                  </p>
                </div>

                {/* Gráfico de Barras com os Pesos dos Fatores */}
                <div className="w-full h-44 mb-5">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={factors} layout="vertical" margin={{ left: 20, right: 30 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F0ECE6" horizontal={false} />
                      <XAxis type="number" domain={[0, 50]} unit="%" tick={{ fontSize: 10, fill: '#727971' }} />
                      <YAxis dataKey="fator" type="category" width={180} tick={{ fontSize: 11, fill: '#1E1B17' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FAF5EE',
                          borderColor: '#E8E1DA',
                          borderRadius: '12px',
                          fontSize: '11px',
                        }}
                      />
                      <Bar dataKey="pesoPercentual" name="Peso de Impacto (%)" radius={[0, 8, 8, 0]}>
                        {factors.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.corGrafico} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Cards Detalhados dos 3 Fatores */}
                <div className="space-y-3">
                  {factors.map((fac, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-white border border-[#E8E1DA] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <strong className="font-lexend text-sm text-[#1E1B17]">
                            {fac.fator}
                          </strong>
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: `${fac.corGrafico}20`, color: fac.corGrafico }}
                          >
                            Impacto: {fac.pesoPercentual}% (β = {fac.coeficienteBeta})
                          </span>
                        </div>
                        <p className="text-xs text-[#554E45] mt-1 leading-relaxed">
                          {fac.interpretacaoClinica}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-xs font-lexend font-bold px-3 py-1 rounded-xl ${
                            fac.direcaoImpacto === 'reduz_latencia'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {fac.direcaoImpacto === 'reduz_latencia' ? '✓ Acelera Toque' : '⚠️ Aumenta Carga'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 3. ALERTA DE PLATEAU TERAPÊUTICO */}
          {/* ================================================================= */}
          {activeTab === 'plateau' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-5 rounded-3xl bg-[#FAF5EE] border border-[#E8E1DA] tactile-card">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                      Algoritmo de Detecção de Acomodação
                    </span>
                    <h3 className="font-lexend font-bold text-base text-[#1E1B17] mt-1">
                      Monitoramento de Plateau Terapêutico (Variação &lt;5% em 3 sessões)
                    </h3>
                  </div>

                  {/* Switch para Simular Detecção de Plateau */}
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-2xl border border-[#D8CEBF]">
                    <span className="text-xs text-[#727971]">Simular Alerta Ativo:</span>
                    <button
                      onClick={() => setIsSimulatingPlateau(!isSimulatingPlateau)}
                      className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                        isSimulatingPlateau ? 'bg-amber-500' : 'bg-gray-300'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          isSimulatingPlateau ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Banner de Status */}
                {plateau.detectado ? (
                  <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 mb-4 shadow-sm animate-pulse">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-lexend text-sm block">
                          Plateau Detectado: Lucas está há 3 sessões consecutivas sem redução de latência (variação: {plateau.variacaoObservadaPercentual}%).
                        </strong>
                        <p className="text-xs mt-1">
                          A acomodação sináptica pode estar limitando novos ganhos. Recomenda-se reciclagem do protocolo sonoro conforme condutas abaixo.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 mb-4 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div>
                      <strong className="font-lexend text-xs block">
                        Progresso Ativo e Saudável (Variação: {plateau.variacaoObservadaPercentual}%)
                      </strong>
                      <p className="text-xs text-emerald-900 mt-0.5">
                        Lucas mantém taxa de evolução acima do limiar crítico de 5%. Nenhuma estagnação detectada no momento.
                      </p>
                    </div>
                  </div>
                )}

                {/* Hipóteses Etiológicas */}
                <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] mb-4">
                  <span className="text-xs font-lexend font-bold text-[#1E1B17] block mb-2">
                    Hipóteses Etiológicas Mapeadas pela IA:
                  </span>
                  <ul className="text-xs text-[#554E45] space-y-1.5 list-disc pl-4">
                    {plateau.hipotesesEtiologicas.map((hip, i) => (
                      <li key={i}>{hip}</li>
                    ))}
                  </ul>
                </div>

                {/* Condutas Recomendadas */}
                <div>
                  <span className="text-xs font-lexend font-bold text-[#1E1B17] block mb-2">
                    Condutas NMT Sugeridas para Destravar o Ganho Motor:
                  </span>
                  <div className="space-y-2.5">
                    {plateau.condutasRecomendadas.map((cond, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-white border border-[#E8E1DA] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs"
                      >
                        <div>
                          <strong className="font-lexend text-xs text-[#1E1B17] block">
                            {cond.acao}
                          </strong>
                          <p className="text-[11px] text-[#554E45] mt-0.5">
                            {cond.justificativaNMT}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            soundEngine.playPad(0, 'Madeira Macia');
                            alert(`Conduta NMT aplicada na prescrição do tablet!`);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#E2F1E6] hover:bg-[#D5EAD9] text-[#21432D] font-lexend font-bold text-[11px] shrink-0 transition-colors"
                        >
                          Aplicar Conduta
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 4. TRANSCRIÇÃO WHISPER E ANÁLISE DE VOZ DO CUIDADOR */}
          {/* ================================================================= */}
          {activeTab === 'whisper_voz' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-5 rounded-3xl bg-[#FAF5EE] border border-[#E8E1DA] tactile-card">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#665493] bg-[#EEE8F9] px-2.5 py-0.5 rounded-full">
                      Voz para Texto (Whisper API) &bull; Processamento de Linguagem Natural
                    </span>
                    <h3 className="font-lexend font-bold text-base text-[#1E1B17] mt-1.5">
                      Transcrição, Análise de Sentimento &amp; Triagem de Anotações
                    </h3>
                  </div>

                  {/* Seletor de Áudio Simulado */}
                  <div className="flex items-center gap-1.5 bg-[#F2EFEB] p-1 rounded-2xl border border-[#E0D9D1]">
                    <button
                      onClick={() => setSelectedVoiceSample('lucas_padrao')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-lexend transition-all ${
                        selectedVoiceSample === 'lucas_padrao'
                          ? 'bg-white text-[#1E1B17] font-bold shadow-xs'
                          : 'text-[#635F59]'
                      }`}
                    >
                      Áudio 1 (Evolução Positiva)
                    </button>
                    <button
                      onClick={() => setSelectedVoiceSample('lucas_alerta')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-lexend transition-all ${
                        selectedVoiceSample === 'lucas_alerta'
                          ? 'bg-white text-rose-700 font-bold shadow-xs'
                          : 'text-[#635F59]'
                      }`}
                    >
                      Áudio 2 (Alerta Sobrecarga)
                    </button>
                  </div>
                </div>

                {/* Prévia da Transcrição */}
                <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] mb-4">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono text-[#727971] flex items-center gap-1.5">
                      <Mic className="w-3.5 h-3.5 text-[#3E674B]" />
                      {voiceAnalysis.audioSimuladoNome} ({voiceAnalysis.duracaoSegundos}s)
                    </span>
                    <span className="font-mono text-emerald-700 font-bold text-[11px]">
                      Acurácia Whisper: {voiceAnalysis.confiancaWhisper}%
                    </span>
                  </div>

                  <blockquote className="italic text-xs text-[#1E1B17] bg-[#FAF5EE] p-3 rounded-xl border-l-4 border-[#3E674B]">
                    &quot;{voiceAnalysis.transcricaoTexto}&quot;
                  </blockquote>
                </div>

                {/* Score de Sentimento */}
                <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] text-[#727971] uppercase tracking-wider block font-semibold">
                      Classificação de Sentimento:
                    </span>
                    <strong className="text-sm font-lexend text-[#1E1B17]">
                      {voiceAnalysis.analiseSentimento.resumo}
                    </strong>
                  </div>

                  <span
                    className={`px-3.5 py-1.5 rounded-xl font-lexend font-bold text-xs ${
                      voiceAnalysis.analiseSentimento.polaridade === 'positivo'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                    }`}
                  >
                    {voiceAnalysis.analiseSentimento.polaridade === 'positivo'
                      ? '🟢 Afeto Positivo (Score: 94)'
                      : '🔴 Alerta de Sobrecarga (Score: 88)'}
                  </span>
                </div>

                {/* Marcadores Clínicos Estruturados Extraídos */}
                <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] mb-4">
                  <span className="text-xs font-lexend font-bold text-[#1E1B17] block mb-2">
                    Marcadores Clínicos Extraídos pelo Gemini NMT:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {voiceAnalysis.marcadoresClinicosExtraidos.map((mark, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-[#FAF5EE] border border-[#E8E1DA] text-xs">
                        <span className="text-[10px] uppercase font-bold text-[#3E674B] block">
                          [{mark.dominio}]
                        </span>
                        <strong className="text-[#1E1B17] block mt-0.5">{mark.termo}</strong>
                        <p className="text-[11px] text-[#635F59] mt-1">{mark.interpretacao}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Encaminhamento Sugerido ao Terapeuta */}
                <div
                  className={`p-4 rounded-2xl border ${
                    voiceAnalysis.encaminhamentoSugeridoAoTerapeuta.prioridade === 'urgente'
                      ? 'bg-rose-50 border-rose-300 text-rose-950'
                      : 'bg-blue-50 border-blue-200 text-blue-950'
                  }`}
                >
                  <strong className="font-lexend text-xs block mb-1">
                    Triagem Automática para a Dra. Beatriz Santos:
                  </strong>
                  <p className="text-xs leading-relaxed">
                    {voiceAnalysis.encaminhamentoSugeridoAoTerapeuta.mensagem}
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* ================= RODAPÉ ================= */}
        <div className="p-4 bg-[#FAF5EE] border-t border-[#E8E1DA] flex items-center justify-between">
          <span className="text-xs text-[#727971]">
            Validação Algorítmica • Protocolo Thaut NMT • LGPD Art. 11
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#21432D] text-white font-lexend font-bold text-xs hover:bg-[#183322] transition-colors shadow-xs"
          >
            Concluir Análise
          </button>
        </div>

      </div>
    </div>
  );
};
