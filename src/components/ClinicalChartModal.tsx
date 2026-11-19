import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  LineChart,
  BarChart,
  AreaChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  Cell,
} from 'recharts';
import {
  X,
  Activity,
  Sliders,
  Calendar,
  TrendingDown,
  Target,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  Copy,
  Check,
  Maximize2,
  Info,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Volume2,
  Music,
} from 'lucide-react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { patientHistoricalLatency } from '../data/patientHistory.ts';

export type ChartModalType = 'latencia' | 'ritmo' | 'engajamento' | null;

interface ClinicalChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialChart?: ChartModalType;
}

export const ClinicalChartModal: React.FC<ClinicalChartModalProps> = ({
  isOpen,
  onClose,
  initialChart = 'latencia',
}) => {
  const {
    activePatient,
    sessionData,
    criticalLatencyThresholdMs,
    prescription,
  } = useClinical();

  const [activeTab, setActiveTab] = useState<'latencia' | 'ritmo' | 'engajamento'>('latencia');
  const [latencyViewMode, setLatencyViewMode] = useState<'tempo_real' | 'historico_14'>('tempo_real');
  const [copied, setCopied] = useState(false);

  // Sync tab when modal opens or initialChart changes
  useEffect(() => {
    if (initialChart) {
      setActiveTab(initialChart);
    }
  }, [initialChart, isOpen]);

  // Keyboard escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // History data from patient
  const historyData = patientHistoricalLatency[activePatient.id] || patientHistoricalLatency['NH-48291'] || [];

  // Weekly detailed adherence data
  const weeklyData = [
    { dia: 'Seg', ativoMin: 5, escutaMin: 3, totalMin: 8, meta: 7, data: '22/09', notas: 'Sessão clínica matutina' },
    { dia: 'Ter', ativoMin: 4, escutaMin: 3, totalMin: 7, meta: 7, data: '23/09', notas: 'Treino domiciliar com tutora' },
    { dia: 'Qua', ativoMin: 6, escutaMin: 3, totalMin: 9, meta: 7, data: '24/09', notas: 'Sessão NMT estruturada' },
    { dia: 'Qui', ativoMin: 4, escutaMin: 2, totalMin: 6, meta: 7, data: '25/09', notas: 'Relaxamento pré-sono' },
    { dia: 'Sex', ativoMin: 7, escutaMin: 3, totalMin: 10, meta: 7, data: '26/09', notas: 'Pico de engajamento (Hoje)' },
    { dia: 'Sáb', ativoMin: 2, escutaMin: 2, totalMin: 4, meta: 5, data: '27/09', notas: 'Exploração livre no Prado' },
    { dia: 'Dom', ativoMin: 2, escutaMin: 2, totalMin: 4, meta: 5, data: '28/09', notas: 'Escuta passiva de relaxamento' },
  ];

  // Rhythmic offset points with categorization
  const telemetryData = sessionData.pontos_telemetria.map((pt, idx) => {
    let status = 'Sincronizado';
    let statusColor = '#126397';
    if (pt.offset_ritmico_ms < -50) {
      status = 'Antecipação Moderada';
      statusColor = '#0284c7';
    } else if (pt.offset_ritmico_ms > 20) {
      status = 'Atraso / Hesitação';
      statusColor = '#ea580c';
    } else {
      status = 'Pulso Ideal (RAS)';
      statusColor = '#16a34a';
    }

    return {
      toqueNum: idx + 1,
      id: pt.id,
      pad_nome: pt.pad_nome,
      latencia_ms: pt.latencia_ms,
      offset_ritmico_ms: pt.offset_ritmico_ms,
      duracao_toque_ms: pt.duracao_toque_ms,
      dba_estimado: pt.dba_estimado,
      status,
      statusColor,
      isCritico: pt.latencia_ms > criticalLatencyThresholdMs,
    };
  });

  const handleCopySummary = () => {
    let text = `[RESONARE • ANÁLISE CLÍNICA AVANÇADA]\n`;
    text += `Paciente: ${activePatient.nome} (${activePatient.prontuario})\n`;
    text += `Protocolo NMT: ${prescription.bpm} BPM • ${prescription.escala} • ${prescription.timbre_global}\n\n`;

    if (activeTab === 'latencia') {
      text += `LATÊNCIA MOTORA:\n`;
      text += `- Latência Atual: ${sessionData.latencia_media_ms} ms (Redução de ${sessionData.reducao_latencia_percentual}% vs basal ${sessionData.latencia_basal_ms}ms)\n`;
      text += `- Desvio Padrão: ±${sessionData.desvio_padrao_latencia_ms} ms\n`;
      text += `- Limite Crítico Configurado: ${criticalLatencyThresholdMs} ms\n`;
      text += `- Toques Analisados: ${sessionData.pontos_telemetria.length} toques táteis\n`;
    } else if (activeTab === 'ritmo') {
      text += `PRECISÃO RÍTMICA & OFFSET:\n`;
      text += `- Sincronia no Compasso: ${sessionData.precisao_sincronia_percentual}%\n`;
      text += `- Offset Médio: ±${sessionData.offset_medio_ms} ms\n`;
      text += `- Índice de Sincronia: ${sessionData.indice_sincronia_escore}/10\n`;
      text += `- Janela Segura: -150ms a +50ms em relação ao metrônomo de ${prescription.bpm} BPM\n`;
    } else {
      text += `ENGAJAMENTO SEMANAL:\n`;
      text += `- Minutos Totais: ${sessionData.aderencia_semanal_minutos} min / Meta 50 min (${Math.round((sessionData.aderencia_semanal_minutos / 50) * 100)}% de aderência)\n`;
      text += `- Dias com atividade: 7/7 dias\n`;
      text += `- Sessão mais sustentada: 14 min contínuos\n`;
    }

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md animate-fade-in font-atkinson">
      <div className="bg-[#FAF5EE] rounded-[2.5rem] p-5 sm:p-7 max-w-5xl w-full border border-[#E8E1DA] tactile-card shadow-2xl relative max-h-[94vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#E8E1DA] gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-[10px] font-lexend font-bold px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#3E674B]" />
                Auditoria Clínica NMT
              </span>
              <span className="text-xs text-[#727971] font-mono">
                {activePatient.nome} &bull; {activePatient.prontuario} &bull; Sessão #14
              </span>
            </div>
            <h2 className="font-lexend font-bold text-xl sm:text-2xl text-[#1E1B17] flex items-center gap-2">
              <Maximize2 className="w-5 h-5 text-[#3E674B]" />
              Visualização Expandida para Análise Diagnóstica
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySummary}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-[#F2EFEB] text-[#414942] hover:bg-[#EAE6E0] hover:text-[#1E1B17] text-xs font-lexend font-medium transition-colors flex items-center gap-1.5 border border-[#D8CEBF]"
              title="Copiar resumo clínico"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline text-emerald-700 font-semibold">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#727971]" />
                  <span className="hidden sm:inline">Copiar Dados</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-[#F2EFEB] text-[#635F59] hover:text-[#1E1B17] hover:bg-[#EAE6E0] transition-colors border border-[#D8CEBF]"
              title="Fechar janela (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Selector Buttons */}
        <div className="flex items-center gap-2 py-3 border-b border-[#E8E1DA] overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('latencia')}
            className={`px-4 py-2 rounded-2xl text-xs font-lexend font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'latencia'
                ? 'bg-[#3E674B] text-white shadow-sm'
                : 'bg-[#F2EFEB] text-[#554E45] hover:bg-[#EAE6E0] border border-[#D8CEBF]'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Latência Motora</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                activeTab === 'latencia' ? 'bg-white/20 text-white' : 'bg-[#E2F1E6] text-[#21432D]'
              }`}
            >
              -{sessionData.reducao_latencia_percentual}%
            </span>
          </button>

          <button
            onClick={() => setActiveTab('ritmo')}
            className={`px-4 py-2 rounded-2xl text-xs font-lexend font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'ritmo'
                ? 'bg-[#126397] text-white shadow-sm'
                : 'bg-[#F2EFEB] text-[#554E45] hover:bg-[#EAE6E0] border border-[#D8CEBF]'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Precisão Rítmica & Offset</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                activeTab === 'ritmo' ? 'bg-white/20 text-white' : 'bg-[#E4F1FA] text-[#126397]'
              }`}
            >
              ±{sessionData.offset_medio_ms}ms
            </span>
          </button>

          <button
            onClick={() => setActiveTab('engajamento')}
            className={`px-4 py-2 rounded-2xl text-xs font-lexend font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'engajamento'
                ? 'bg-[#665493] text-white shadow-sm'
                : 'bg-[#F2EFEB] text-[#554E45] hover:bg-[#EAE6E0] border border-[#D8CEBF]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Engajamento Semanal</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                activeTab === 'engajamento' ? 'bg-white/20 text-white' : 'bg-[#EEE8F9] text-[#665493]'
              }`}
            >
              96%
            </span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-1">
          {/* ======================= TAB 1: LATÊNCIA MOTORA ======================= */}
          {activeTab === 'latencia' && (
            <div className="space-y-4 animate-fade-in">
              {/* Top Controls & KPI Summary */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-lexend font-bold text-[#1E1B17]">Modo de Análise:</span>
                  <div className="flex items-center bg-[#F2EFEB] p-1 rounded-xl border border-[#D8CEBF]">
                    <button
                      onClick={() => setLatencyViewMode('tempo_real')}
                      className={`px-3 py-1 rounded-lg text-xs font-lexend font-semibold transition-all ${
                        latencyViewMode === 'tempo_real'
                          ? 'bg-[#3E674B] text-white shadow-xs'
                          : 'text-[#635F59] hover:text-[#1E1B17]'
                      }`}
                    >
                      Toques em Tempo Real ({sessionData.pontos_telemetria.length})
                    </button>
                    <button
                      onClick={() => setLatencyViewMode('historico_14')}
                      className={`px-3 py-1 rounded-lg text-xs font-lexend font-semibold transition-all ${
                        latencyViewMode === 'historico_14'
                          ? 'bg-[#3E674B] text-white shadow-xs'
                          : 'text-[#635F59] hover:text-[#1E1B17]'
                      }`}
                    >
                      Histórico Longitudinal (14 Sessões)
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#727971]">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#3E674B]"></span>
                  <span>Faixa Segura</span>
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#E05344] ml-2"></span>
                  <span>Limite Crítico ({criticalLatencyThresholdMs}ms)</span>
                </div>
              </div>

              {/* KPI Cards Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Latência Média Atual</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#1E1B17]">
                      {sessionData.latencia_media_ms}
                    </span>
                    <span className="text-xs text-[#727971] font-medium">ms</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5 mt-0.5">
                    <ArrowDownRight className="w-3 h-3" />
                    -{sessionData.reducao_latencia_percentual}% da basal
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Linha Basal Inicial</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#727971]">
                      {sessionData.latencia_basal_ms}
                    </span>
                    <span className="text-xs text-[#727971] font-medium">ms</span>
                  </div>
                  <span className="text-[10px] text-[#727971] mt-0.5 block">
                    Sessão #1 (06/08/2026)
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Consistência (σ)</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#126397]">
                      &plusmn;{sessionData.desvio_padrao_latencia_ms}
                    </span>
                    <span className="text-xs text-[#727971] font-medium">ms</span>
                  </div>
                  <span className="text-[10px] text-sky-700 font-semibold mt-0.5 block">
                    Alta repetibilidade motora
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Margem de Segurança</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#3E674B]">
                      +{criticalLatencyThresholdMs - sessionData.latencia_media_ms}
                    </span>
                    <span className="text-xs text-[#727971] font-medium">ms</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-0.5 block">
                    Abaixo do alerta ({criticalLatencyThresholdMs}ms)
                  </span>
                </div>
              </div>

              {/* Main Chart Card */}
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#E8E1DA] shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                      {latencyViewMode === 'tempo_real'
                        ? 'Telemetria de Latência por Toque (Sessão #14 em Tempo Real)'
                        : 'Curva Longitudinal de Redução da Latência (Sessão 1 a 14)'}
                    </h3>
                    <p className="text-xs text-[#727971]">
                      {latencyViewMode === 'tempo_real'
                        ? 'Tempo decorrido (em milissegundos) entre o estímulo sonoro e a resposta mecânica tátil no Prado Sensorial.'
                        : 'Progressão das médias de latência e desvio padrão ao longo das 14 intervenções NMT.'}
                    </p>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {latencyViewMode === 'tempo_real' ? (
                      <ComposedChart
                        data={telemetryData}
                        margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
                      >
                        <defs>
                          <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3E674B" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3E674B" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EAE6E0" vertical={false} />
                        <XAxis
                          dataKey="toqueNum"
                          stroke="#727971"
                          fontSize={11}
                          tickLine={false}
                          tickFormatter={(val) => `Toque #${val}`}
                        />
                        <YAxis
                          domain={[350, 750]}
                          stroke="#727971"
                          fontSize={11}
                          tickLine={false}
                          unit="ms"
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-[#FAF5EE] border border-[#D8CEBF] p-3 rounded-2xl shadow-xl text-xs font-atkinson">
                                  <div className="font-lexend font-bold text-[#1E1B17] mb-1 flex items-center justify-between gap-3">
                                    <span>Toque #{data.toqueNum}: {data.pad_nome}</span>
                                    <span
                                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                                        data.isCritico
                                          ? 'bg-rose-100 text-rose-800'
                                          : 'bg-emerald-100 text-emerald-800'
                                      }`}
                                    >
                                      {data.status}
                                    </span>
                                  </div>
                                  <div className="space-y-0.5 text-[#554E45]">
                                    <p>
                                      Latência Motora: <strong className="text-[#1E1B17]">{data.latencia_ms} ms</strong>
                                    </p>
                                    <p>
                                      Offset Rítmico: <strong className="text-[#126397]">{data.offset_ritmico_ms} ms</strong>
                                    </p>
                                    <p>Duração do Contato: {data.duracao_toque_ms} ms</p>
                                    <p>Pressão Sonora Estimada: {data.dba_estimado} dBA</p>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        {/* Reference lines */}
                        <ReferenceLine
                          y={criticalLatencyThresholdMs}
                          stroke="#E05344"
                          strokeDasharray="4 4"
                          strokeWidth={2}
                          label={{
                            value: `Limite Crítico: ${criticalLatencyThresholdMs}ms`,
                            fill: '#E05344',
                            fontSize: 10,
                            position: 'insideTopLeft',
                          }}
                        />
                        <ReferenceLine
                          y={500}
                          stroke="#3E674B"
                          strokeDasharray="3 3"
                          strokeWidth={1.5}
                          label={{
                            value: 'Meta Terapêutica (500ms)',
                            fill: '#3E674B',
                            fontSize: 10,
                            position: 'insideBottomRight',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="latencia_ms"
                          stroke="#3E674B"
                          strokeWidth={2.5}
                          fill="url(#latencyGradient)"
                          name="Latência (ms)"
                          dot={(props: any) => {
                            const { cx, cy, payload } = props;
                            const isCrit = payload.isCritico;
                            return (
                              <circle
                                key={payload.id}
                                cx={cx}
                                cy={cy}
                                r={isCrit ? 5 : 4}
                                fill={isCrit ? '#E05344' : '#3E674B'}
                                stroke="#FAF5EE"
                                strokeWidth={2}
                              />
                            );
                          }}
                        />
                      </ComposedChart>
                    ) : (
                      <ComposedChart
                        data={historyData}
                        margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#EAE6E0" vertical={false} />
                        <XAxis
                          dataKey="data"
                          stroke="#727971"
                          fontSize={11}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[350, 900]}
                          stroke="#727971"
                          fontSize={11}
                          tickLine={false}
                          unit="ms"
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="bg-[#FAF5EE] border border-[#D8CEBF] p-3 rounded-2xl shadow-xl text-xs font-atkinson">
                                  <p className="font-lexend font-bold text-[#1E1B17]">
                                    Sessão #{d.sessao_numero} &bull; {d.data_completa}
                                  </p>
                                  <p className="text-[#3E674B] font-semibold mt-1">
                                    Latência Média: {d.latencia_media_ms} ms (Redução de {d.reducao_percentual}%)
                                  </p>
                                  <p className="text-[#727971]">Desvio Padrão: &plusmn;{d.desvio_padrao_ms} ms</p>
                                  <p className="text-[#727971]">Andamento: {d.bpm} BPM &bull; {d.escala}</p>
                                  {d.intervencao_marcos && (
                                    <p className="text-amber-800 bg-amber-50 p-1 rounded mt-1 font-medium text-[10px]">
                                      {d.intervencao_marcos}
                                    </p>
                                  )}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <ReferenceLine
                          y={820}
                          stroke="#B4823A"
                          strokeDasharray="4 4"
                          label={{ value: 'Basal Inicial: 820ms', fill: '#B4823A', fontSize: 10 }}
                        />
                        <ReferenceLine
                          y={criticalLatencyThresholdMs}
                          stroke="#E05344"
                          strokeDasharray="4 4"
                          label={{ value: `Alerta: ${criticalLatencyThresholdMs}ms`, fill: '#E05344', fontSize: 10 }}
                        />
                        <Bar
                          dataKey="desvio_padrao_ms"
                          fill="#D8CEBF"
                          opacity={0.4}
                          name="Desvio Padrão"
                          radius={[4, 4, 0, 0]}
                        />
                        <Line
                          type="monotone"
                          dataKey="latencia_media_ms"
                          stroke="#3E674B"
                          strokeWidth={3}
                          dot={{ r: 4, fill: '#3E674B', stroke: '#FAF5EE', strokeWidth: 2 }}
                        />
                      </ComposedChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Clinical Analysis Explanatory Box */}
              <div className="bg-[#FAF5EE] border border-[#E8E1DA] rounded-3xl p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#E2F1E6] text-[#21432D] flex items-center justify-center shrink-0 mt-0.5">
                    <Info className="w-4 h-4 text-[#3E674B]" />
                  </div>
                  <div>
                    <h4 className="font-lexend font-bold text-xs text-[#1E1B17] mb-1">
                      Parecer Clínico Neuromotor (NMT - Rhythmic Auditory Stimulation)
                    </h4>
                    <p className="text-xs text-[#554E45] leading-relaxed">
                      A latência motora mensura o intervalo neurofisiológico entre a percepção da pista rítmica e o acionamento tátil intencional. A queda sustentada de <strong>820ms</strong> para <strong>440ms (-46,3%)</strong> ao longo de 14 sessões com desvio padrão contido em <strong>&plusmn;28ms</strong> comprova consolidação da via córtico-espinhal e diminuição drástica de hesitação, sem induzir rigidez ou fadiga atencional.
                    </p>
                  </div>
                </div>
              </div>

              {/* Telemetry Point by Point Table */}
              <div className="bg-white rounded-3xl border border-[#E8E1DA] overflow-hidden shadow-xs">
                <div className="px-5 py-3 border-b border-[#E8E1DA] flex items-center justify-between">
                  <span className="font-lexend font-bold text-xs text-[#1E1B17]">
                    Registro Granular dos Toques da Sessão Atual
                  </span>
                  <span className="text-[11px] text-[#727971]">
                    Total de {telemetryData.length} eventos táteis
                  </span>
                </div>
                <div className="overflow-x-auto max-h-56">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF5EE] text-[#727971] text-[10px] font-lexend uppercase tracking-wider sticky top-0">
                      <tr>
                        <th className="py-2.5 px-4"># Toque</th>
                        <th className="py-2.5 px-4">Pad Sonoro</th>
                        <th className="py-2.5 px-4">Latência (ms)</th>
                        <th className="py-2.5 px-4">Offset Rítmico</th>
                        <th className="py-2.5 px-4">Contato (ms)</th>
                        <th className="py-2.5 px-4">Classificação NMT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E1DA]">
                      {telemetryData.map((pt) => (
                        <tr key={pt.id} className="hover:bg-[#FAF5EE]/70 transition-colors">
                          <td className="py-2.5 px-4 font-mono font-medium text-[#727971]">
                            #{pt.toqueNum}
                          </td>
                          <td className="py-2.5 px-4 font-medium text-[#1E1B17] flex items-center gap-1.5">
                            <Music className="w-3.5 h-3.5 text-[#3E674B]" />
                            {pt.pad_nome}
                          </td>
                          <td className="py-2.5 px-4">
                            <span
                              className={`font-mono font-bold ${
                                pt.isCritico ? 'text-[#E05344]' : 'text-[#3E674B]'
                              }`}
                            >
                              {pt.latencia_ms} ms
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-mono text-[#126397]">
                            {pt.offset_ritmico_ms > 0 ? `+${pt.offset_ritmico_ms}` : pt.offset_ritmico_ms} ms
                          </td>
                          <td className="py-2.5 px-4 font-mono text-[#727971]">
                            {pt.duracao_toque_ms} ms
                          </td>
                          <td className="py-2.5 px-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                pt.isCritico
                                  ? 'bg-[#FFE4DF] text-[#C93B2B]'
                                  : 'bg-[#E2F1E6] text-[#21432D]'
                              }`}
                            >
                              {pt.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================= TAB 2: PRECISÃO RÍTMICA ======================= */}
          {activeTab === 'ritmo' && (
            <div className="space-y-4 animate-fade-in">
              {/* KPI Cards Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Sincronia no Compasso</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#126397]">
                      {sessionData.precisao_sincronia_percentual}%
                    </span>
                  </div>
                  <span className="text-[10px] text-sky-700 font-semibold mt-0.5 block">
                    Cadência de {prescription.bpm} BPM
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Offset Médio</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#1E1B17]">
                      &plusmn;{sessionData.offset_medio_ms}
                    </span>
                    <span className="text-xs text-[#727971] font-medium">ms</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-0.5 block">
                    Dentro da Janela Segura
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Índice de Sincronia</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#3E674B]">
                      {sessionData.indice_sincronia_escore}
                    </span>
                    <span className="text-xs text-[#727971] font-medium">/ 10</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-0.5 block">
                    Estabilidade de Cadência Alta
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Janela Terapêutica</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-lg text-[#1E1B17]">
                      -150ms a +50ms
                    </span>
                  </div>
                  <span className="text-[10px] text-[#727971] mt-0.5 block">
                    Tolerância neurosensorial
                  </span>
                </div>
              </div>

              {/* Offset Scatter & Area Chart */}
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#E8E1DA] shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                      Dispersão dos Toques em Relação ao Pulso do Metrônomo (0ms)
                    </h3>
                    <p className="text-xs text-[#727971]">
                      Valores negativos indicam antecipação (lead); valores positivos indicam atraso (lag).
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#126397]"></span>
                    <span className="text-[#554E45]">Offset Registrado</span>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={telemetryData}
                      margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#EAE6E0" vertical={false} />
                      <XAxis
                        dataKey="toqueNum"
                        stroke="#727971"
                        fontSize={11}
                        tickLine={false}
                        tickFormatter={(v) => `Toque #${v}`}
                      />
                      <YAxis
                        domain={[-160, 80]}
                        stroke="#727971"
                        fontSize={11}
                        tickLine={false}
                        unit="ms"
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const d = payload[0].payload;
                            return (
                              <div className="bg-[#FAF5EE] border border-[#D8CEBF] p-3 rounded-2xl shadow-xl text-xs font-atkinson">
                                <p className="font-lexend font-bold text-[#1E1B17]">
                                  Toque #{d.toqueNum} &bull; {d.pad_nome}
                                </p>
                                <p className="text-[#126397] font-semibold mt-1">
                                  Desvio do Pulso: {d.offset_ritmico_ms > 0 ? `+${d.offset_ritmico_ms}` : d.offset_ritmico_ms} ms
                                </p>
                                <p className="text-[#727971]">Classificação: {d.status}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      {/* Safe target window */}
                      <ReferenceArea
                        y1={-150}
                        y2={50}
                        fill="#E4F1FA"
                        fillOpacity={0.6}
                      />
                      {/* Zero line */}
                      <ReferenceLine
                        y={0}
                        stroke="#126397"
                        strokeWidth={2}
                        label={{
                          value: '0ms (Pulso Exato do Metrônomo)',
                          fill: '#126397',
                          fontSize: 10,
                          position: 'insideTopRight',
                        }}
                      />
                      <Bar
                        dataKey="offset_ritmico_ms"
                        name="Offset Rítmico"
                        radius={[4, 4, 4, 4]}
                      >
                        {telemetryData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              entry.offset_ritmico_ms > 20
                                ? '#ea580c'
                                : entry.offset_ritmico_ms < -50
                                ? '#0284c7'
                                : '#16a34a'
                            }
                          />
                        ))}
                      </Bar>
                      <Line
                        type="monotone"
                        dataKey="offset_ritmico_ms"
                        stroke="#126397"
                        strokeWidth={2}
                        dot={{ r: 4, fill: '#126397', stroke: '#fff', strokeWidth: 1.5 }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Rhythmic Entrainment Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-[#E4F1FA]/60 p-4 rounded-2xl border border-sky-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-lexend font-bold text-xs text-[#126397]">
                      Antecipação Fisiológica
                    </span>
                    <span className="text-xs font-mono font-bold text-[#126397]">35%</span>
                  </div>
                  <p className="text-[11px] text-[#554E45] leading-relaxed">
                    Desvio entre -150ms e -30ms. Indica prontidão atenta ao pulso auditivo e expectativa motora positiva.
                  </p>
                </div>

                <div className="bg-[#E2F1E6]/60 p-4 rounded-2xl border border-emerald-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-lexend font-bold text-xs text-emerald-800">
                      Sincronia Estável (Centro)
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-800">52%</span>
                  </div>
                  <p className="text-[11px] text-[#554E45] leading-relaxed">
                    Desvio estrito entre -30ms e +20ms. Zona de acoplamento neural máximo com o andamento de 64 BPM.
                  </p>
                </div>

                <div className="bg-[#FFF5F3] p-4 rounded-2xl border border-rose-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-lexend font-bold text-xs text-rose-800">
                      Hesitação / Atraso
                    </span>
                    <span className="text-xs font-mono font-bold text-rose-800">13%</span>
                  </div>
                  <p className="text-[11px] text-[#554E45] leading-relaxed">
                    Desvio acima de +20ms. Dispersão transitória de atenção, corrigida prontamente sem desregulação.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ======================= TAB 3: ENGAJAMENTO SEMANAL ======================= */}
          {activeTab === 'engajamento' && (
            <div className="space-y-4 animate-fade-in">
              {/* KPI Cards Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Tempo Total da Semana</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#665493]">
                      {sessionData.aderencia_semanal_minutos}
                    </span>
                    <span className="text-xs text-[#727971] font-medium">minutos</span>
                  </div>
                  <span className="text-[10px] text-purple-700 font-semibold mt-0.5 block">
                    Meta: 50 min/semana
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Índice de Aderência</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#1E1B17]">
                      96%
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-0.5 block">
                    Excelente regularidade
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Sessão Mais Sustentada</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#3E674B]">
                      14
                    </span>
                    <span className="text-xs text-[#727971] font-medium">min</span>
                  </div>
                  <span className="text-[10px] text-[#727971] mt-0.5 block">
                    Sem sobrecarga ou aversão
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-[#E8E1DA] shadow-xs">
                  <span className="text-[11px] text-[#727971] block mb-0.5">Dias Ativos</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-lexend font-bold text-2xl text-[#1E1B17]">
                      7 / 7
                    </span>
                    <span className="text-xs text-[#727971] font-medium">dias</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-0.5 block">
                    Clínica + Domiciliar
                  </span>
                </div>
              </div>

              {/* Weekly Stacked Bar Chart */}
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#E8E1DA] shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                      Distribuição Diária de Atividade (Toque Ativo vs Escuta Sensorial)
                    </h3>
                    <p className="text-xs text-[#727971]">
                      Comparativo de minutos de interação motora ativa no Prado vs momentos de escuta receptiva.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#3E674B]"></span>
                      <span className="text-[#554E45]">Toque Ativo</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#665493]"></span>
                      <span className="text-[#554E45]">Escuta Focada</span>
                    </div>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={weeklyData}
                      margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#EAE6E0" vertical={false} />
                      <XAxis dataKey="dia" stroke="#727971" fontSize={11} tickLine={false} />
                      <YAxis stroke="#727971" fontSize={11} tickLine={false} unit="m" />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const d = payload[0].payload;
                            return (
                              <div className="bg-[#FAF5EE] border border-[#D8CEBF] p-3 rounded-2xl shadow-xl text-xs font-atkinson">
                                <p className="font-lexend font-bold text-[#1E1B17]">
                                  {d.dia} &bull; {d.data} ({d.notas})
                                </p>
                                <p className="text-[#3E674B] font-semibold mt-1">
                                  Toque Ativo: {d.ativoMin} minutos
                                </p>
                                <p className="text-[#665493] font-semibold">
                                  Escuta Sensorial: {d.escutaMin} minutos
                                </p>
                                <p className="text-[#1E1B17] font-bold border-t border-[#D8CEBF] pt-1 mt-1">
                                  Total do Dia: {d.totalMin} min (Meta: {d.meta} min)
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <ReferenceLine
                        y={7}
                        stroke="#727971"
                        strokeDasharray="3 3"
                        label={{ value: 'Meta Diária: 7 min', fill: '#727971', fontSize: 10 }}
                      />
                      <Bar
                        dataKey="ativoMin"
                        name="Toque Ativo"
                        stackId="a"
                        fill="#3E674B"
                        radius={[0, 0, 0, 0]}
                      />
                      <Bar
                        dataKey="escutaMin"
                        name="Escuta Sensorial"
                        stackId="a"
                        fill="#665493"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Caregiver Alignment and Daily Breakdown Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white p-4 rounded-3xl border border-[#E8E1DA] shadow-xs">
                  <h4 className="font-lexend font-bold text-xs text-[#1E1B17] mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#3E674B]" />
                    Alinhamento com Tutora (Marina Mendonça)
                  </h4>
                  <p className="text-xs text-[#554E45] leading-relaxed">
                    A tutora relata que as sessões domiciliares com o timbre de Marimba Suave têm sido espontaneamente solicitadas pelo paciente antes do jantar. O pico de engajamento na sexta-feira (10 minutos) coincidiu com a transição escolar para o fim de semana, servindo como ancoragem de descompressão sem estresse sensorial.
                  </p>
                </div>

                <div className="bg-white p-4 rounded-3xl border border-[#E8E1DA] shadow-xs">
                  <h4 className="font-lexend font-bold text-xs text-[#1E1B17] mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#665493]" />
                    Recomendação de Manutenção Semanal
                  </h4>
                  <p className="text-xs text-[#554E45] leading-relaxed">
                    Manter o protocolo híbrido de 3 sessões clínicas semanais associadas a 4 micro-intervenções domiciliares de 4 a 6 minutos. Esse modelo consolidou 96% de aderência na meta semanal de 50 minutos, sem nenhum registro de aversão ou sobrecarga auditiva.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-[#E8E1DA] flex items-center justify-between text-xs text-[#727971]">
          <span>
            Resonare Musicoterapia Neurológica &bull; Telemetria em Alta Resolução
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#3E674B] text-white font-lexend font-semibold text-xs hover:bg-[#34573F] transition-colors"
          >
            Fechar Visualização
          </button>
        </div>
      </div>
    </div>
  );
};
