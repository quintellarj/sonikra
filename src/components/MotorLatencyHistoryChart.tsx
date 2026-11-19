import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  TrendingDown,
  Activity,
  Target,
  Sparkles,
  Download,
  Copy,
  Check,
  Calendar,
  Layers,
  BarChart3,
  Sliders,
  ChevronRight,
  Info,
  FileDown,
  Table2,
} from 'lucide-react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { patientHistoricalLatency } from '../data/patientHistory.ts';
import { HistoricalSessionLatency } from '../types/clinical.ts';
import { exportClinicalReportToPdf } from '../utils/clinicalPdfExport.ts';

type ViewMetric = 'latencia_ms' | 'reducao_pct' | 'visao_composta';
type SessionRange = 'todas' | 'ultimas_10' | 'ultimas_5';

export const MotorLatencyHistoryChart: React.FC = () => {
  const {
    activePatient,
    sessionData,
    criticalLatencyThresholdMs,
    clinicalReport,
    prescription,
  } = useClinical();

  const [viewMetric, setViewMetric] = useState<ViewMetric>('latencia_ms');
  const [sessionRange, setSessionRange] = useState<SessionRange>('todas');
  const [showBasalLine, setShowBasalLine] = useState(true);
  const [showTargetLine, setShowTargetLine] = useState(true);
  const [showCriticalLine, setShowCriticalLine] = useState(true);
  const [showVarianceBand, setShowVarianceBand] = useState(true);
  const [showMilestones, setShowMilestones] = useState(true);
  const [selectedSession, setSelectedSession] = useState<HistoricalSessionLatency | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfDownloadedNotice, setPdfDownloadedNotice] = useState<string | null>(null);
  const [showDataTable, setShowDataTable] = useState<boolean>(false);

  const handleExportPdf = async () => {
    if (!clinicalReport) return;
    setIsExportingPdf(true);
    try {
      const res = await exportClinicalReportToPdf(
        clinicalReport,
        activePatient,
        sessionData,
        prescription
      );
      setPdfDownloadedNotice(res.filename);
      setTimeout(() => setPdfDownloadedNotice(null), 5000);
    } catch (e) {
      console.error('Erro ao gerar laudo PDF a partir do gráfico histórico:', e);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Retrieve base history for active patient (fallback to Lucas if not found)
  const rawHistory: HistoricalSessionLatency[] = useMemo(() => {
    const list = patientHistoricalLatency[activePatient.id] || patientHistoricalLatency['NH-48291'];
    // Dynamically update the latest session with live telemetry if active patient is currently playing
    return list.map((item, idx) => {
      if (idx === list.length - 1 && item.sessao_numero === sessionData.sessao_numero) {
        return {
          ...item,
          latencia_media_ms: sessionData.latencia_media_ms,
          reducao_percentual: sessionData.reducao_latencia_percentual,
          sincronia_ritmica_pct: sessionData.precisao_sincronia_percentual,
          desvio_padrao_ms: sessionData.desvio_padrao_latencia_ms,
        };
      }
      return item;
    });
  }, [activePatient.id, sessionData]);

  // Filtered sessions based on range selection
  const filteredData = useMemo(() => {
    if (sessionRange === 'ultimas_5') {
      return rawHistory.slice(-5);
    }
    if (sessionRange === 'ultimas_10') {
      return rawHistory.slice(-10);
    }
    return rawHistory;
  }, [rawHistory, sessionRange]);

  // Derived baseline and target values
  const basalLatency = rawHistory[0]?.latencia_media_ms || 820;
  const currentSession = rawHistory[rawHistory.length - 1];
  const currentLatency = currentSession?.latencia_media_ms || 440;
  const totalReductionMs = basalLatency - currentLatency;
  const totalReductionPct = parseFloat((((basalLatency - currentLatency) / basalLatency) * 100).toFixed(1));
  const targetLatency = 500; // Clinical NMT threshold

  // Format data points for Recharts with standard deviation bands
  const chartData = useMemo(() => {
    return filteredData.map((s) => ({
      ...s,
      sessaoRotulo: `Sessão ${s.sessao_numero}`,
      eixoX: `S${s.sessao_numero}`,
      bandaSuperior: s.latencia_media_ms + s.desvio_padrao_ms,
      bandaInferior: Math.max(0, s.latencia_media_ms - s.desvio_padrao_ms),
      variancia: s.desvio_padrao_ms * 2,
    }));
  }, [filteredData]);

  // Active or hovered session details
  const activeDetailSession = selectedSession || currentSession;

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Sessao',
      'Data',
      'Latencia_Media_ms',
      'Desvio_Padrao_ms',
      'Reducao_Percentual',
      'Sincronia_Ritmica_pct',
      'BPM',
      'Escala',
      'Timbre',
      'Duracao_min',
      'Toques_Totais',
      'Estagio',
      'Observacao_Clinica',
    ];
    const rows = rawHistory.map((s) => [
      s.sessao_numero,
      `"${s.data_completa}"`,
      s.latencia_media_ms,
      s.desvio_padrao_ms,
      `${s.reducao_percentual}%`,
      `${s.sincronia_ritmica_pct}%`,
      s.bpm,
      `"${s.escala}"`,
      `"${s.timbre}"`,
      s.duracao_min,
      s.toques_totais,
      `"${s.estagio}"`,
      `"${s.observacao_clinica.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `progresso_latencia_${activePatient.nome.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy clinical summary to clipboard
  const handleCopySummary = () => {
    const text = `[RESONARE • RELATÓRIO LONGITUDINAL DE LATÊNCIA MOTORA]
Paciente: ${activePatient.nome} (${activePatient.prontuario})
Diagnóstico: ${activePatient.diagnostico_base}
Sessões Analisadas: ${rawHistory.length} sessões
• Latência Basal Inicial (Sessão 1): ${basalLatency} ms (σ = ±${rawHistory[0]?.desvio_padrao_ms} ms)
• Latência Atual (Sessão ${currentSession.sessao_numero}): ${currentLatency} ms (σ = ±${currentSession.desvio_padrao_ms} ms)
• Redução Líquida de Tempo de Reação: -${totalReductionMs} ms (${totalReductionPct}%)
• Meta Clínica NMT (≤500 ms): ${currentLatency <= targetLatency ? 'ATINGIDA E SUPERADA' : 'EM PROGRESSÃO'}
• Sincronia Rítmica Evolutiva: de ${rawHistory[0]?.sincronia_ritmica_pct}% para ${currentSession.sincronia_ritmica_pct}%
• Parecer: Evolução motora consistente e consolidada com ancoragem em cadência harmônica (BPM ${currentSession.bpm}) e timbre suave.`;

    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  // Custom Tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: HistoricalSessionLatency = payload[0].payload;
      return (
        <div className="bg-[#1E1B17] text-white p-3.5 rounded-2xl shadow-xl border border-[#3E3831] max-w-xs text-xs font-sans">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <span className="font-lexend font-bold text-white text-sm">
              Sessão #{data.sessao_numero}
            </span>
            <span className="text-[#A59D94] text-[11px] font-mono">{data.data_completa}</span>
          </div>

          <div className="space-y-1.5 mb-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[#D8CEBF]">Latência Média:</span>
              <span className="font-mono font-bold text-[#A7DBB2] text-sm">
                {data.latencia_media_ms} ms
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#D8CEBF]">Redução vs Basal:</span>
              <span className="font-mono font-bold text-emerald-300">
                -{data.reducao_percentual}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#D8CEBF]">Dispersão / Desvio:</span>
              <span className="font-mono text-[#D8CEBF]">σ = ±{data.desvio_padrao_ms} ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#D8CEBF]">Sincronia Rítmica:</span>
              <span className="font-mono text-[#BDB2E8] font-semibold">
                {data.sincronia_ritmica_pct}%
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 text-[11px] text-[#A59D94]">
            <div className="flex items-center gap-1.5 mb-1 text-[#EAE6E0]">
              <span className="font-semibold text-white">Parâmetros:</span>
              <span>{data.bpm} BPM</span>
              <span>·</span>
              <span>{data.escala}</span>
            </div>
            {data.intervencao_marcos && (
              <div className="p-1.5 rounded-lg bg-[#3E674B]/30 border border-[#7CA787]/40 text-[#A7DBB2] text-[10px] mt-1.5">
                <strong className="block font-lexend font-semibold">Marco Clínico:</strong>
                {data.intervencao_marcos}
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card w-full">
      {/* ================= COMPONENT HEADER ================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-5 border-b border-[#E8E1DA]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#3E674B]" />
              Painel Longitudinal Recharts
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-xs text-[#727971]">
              {rawHistory.length} Sessões Registradas
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-xs text-[#727971]">{activePatient.nome}</span>
          </div>
          <h2 className="font-lexend font-bold text-lg text-[#1E1B17] tracking-tight">
            Evolução Histórica da Redução de Latência Motora
          </h2>
          <p className="text-xs text-[#635F59] mt-0.5">
            Tempo de resposta psicomotora entre o estímulo harmônico ancorado e o toque voluntário no tablet.
          </p>
        </div>

        {/* Action Buttons: Export & Copy */}
        <div className="flex items-center gap-2 self-start lg:self-center">
          <button
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#2E2820] hover:bg-[#F2EFEB] transition-all"
            title="Copiar resumo clínico"
          >
            {copiedSummary ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#727971]" />
                <span>Copiar Parecer</span>
              </>
            )}
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#2E2820] hover:bg-[#F2EFEB] transition-all cursor-pointer shadow-xs"
            title="Exportar dados brutos para planilha CSV"
          >
            <Download className="w-3.5 h-3.5 text-[#3E674B]" />
            <span>CSV</span>
          </button>

          <button
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all shadow-sm cursor-pointer disabled:opacity-75"
            title="Gera e baixa o Laudo Clínico estruturado oficial em PDF"
          >
            <FileDown className="w-3.5 h-3.5 text-[#A5D1AF]" />
            <span>{isExportingPdf ? 'Gerando...' : 'Baixar Laudo (PDF)'}</span>
          </button>
        </div>
      </div>

      {/* PDF Download Notice */}
      {pdfDownloadedNotice && (
        <div className="mb-4 p-3 rounded-xl bg-[#E8F3EA] border border-[#7CA787] flex items-center justify-between text-xs text-[#21432D]">
          <span>✓ Laudo Clínico baixado em PDF: <strong className="font-mono">{pdfDownloadedNotice}</strong></span>
          <button onClick={() => setPdfDownloadedNotice(null)} className="text-[11px] font-semibold text-[#3E674B] hover:underline">Fechar</button>
        </div>
      )}

      {/* ================= 4 SUMMARY KPI CARDS ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {/* KPI 1: Basal vs Atual */}
        <div className="p-3.5 rounded-2xl bg-[#F4EDE5] border border-[#E8E1DA]">
          <span className="text-[11px] font-lexend font-medium text-[#727971] block mb-1">
            Latência Basal Inicial
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-lexend font-bold text-2xl text-[#1E1B17]">
              {basalLatency}
            </span>
            <span className="text-xs text-[#727971] font-mono">ms</span>
          </div>
          <span className="text-[11px] text-[#727971] mt-1 block">
            Aferido na Sessão #1 (06/08)
          </span>
        </div>

        {/* KPI 2: Latência Atual */}
        <div className="p-3.5 rounded-2xl bg-[#EAF3EC] border border-[#C5DEC9]">
          <span className="text-[11px] font-lexend font-bold text-[#21432D] block mb-1">
            Latência Média Atual
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-lexend font-bold text-2xl text-[#21432D]">
              {currentLatency}
            </span>
            <span className="text-xs text-[#3E674B] font-mono font-semibold">ms</span>
            <span className="text-xs font-lexend font-bold text-emerald-800 ml-auto">
              -{totalReductionPct}%
            </span>
          </div>
          <span className="text-[11px] text-[#3E674B] mt-1 block font-medium">
            Sessão #{currentSession?.sessao_numero} (Hoje) · Ganho de {totalReductionMs}ms
          </span>
        </div>

        {/* KPI 3: Meta NMT */}
        <div className="p-3.5 rounded-2xl bg-[#FAF3EB] border border-[#E8E1DA]">
          <span className="text-[11px] font-lexend font-medium text-[#727971] block mb-1">
            Meta Terapêutica (NMT)
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-lexend font-bold text-2xl text-[#1E1B17]">
              ≤ 500
            </span>
            <span className="text-xs text-[#727971] font-mono">ms</span>
            <span className="text-xs font-lexend font-bold text-emerald-700 ml-auto flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Atingida
            </span>
          </div>
          <span className="text-[11px] text-[#727971] mt-1 block">
            Superada desde a Sessão #11 (488ms)
          </span>
        </div>

        {/* KPI 4: Estabilidade / Desvio Padrão */}
        <div className="p-3.5 rounded-2xl bg-[#F5F1FA] border border-[#DDD6EE]">
          <span className="text-[11px] font-lexend font-medium text-[#483570] block mb-1">
            Consistência Motora (Dispersão)
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-lexend font-bold text-2xl text-[#483570]">
              ±{currentSession?.desvio_padrao_ms}
            </span>
            <span className="text-xs text-[#665493] font-mono">ms</span>
            <span className="text-xs font-lexend font-semibold text-[#665493] ml-auto">
              -62% variabilidade
            </span>
          </div>
          <span className="text-[11px] text-[#665493] mt-1 block">
            Basal de ±{rawHistory[0]?.desvio_padrao_ms}ms → Estabilização
          </span>
        </div>
      </div>

      {/* ================= INTERACTIVE CONTROLS BAR ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-[#F4EDE5] border border-[#E8E1DA] mb-5">
        {/* Metric Selector Tabs */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#D8CEBF]">
          <button
            onClick={() => setViewMetric('latencia_ms')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-lexend font-medium transition-all ${
              viewMetric === 'latencia_ms'
                ? 'bg-[#3E674B] text-white shadow-sm font-bold'
                : 'text-[#635F59] hover:text-[#1E1B17]'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Curva de Latência (ms)</span>
          </button>

          <button
            onClick={() => setViewMetric('reducao_pct')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-lexend font-medium transition-all ${
              viewMetric === 'reducao_pct'
                ? 'bg-[#3E674B] text-white shadow-sm font-bold'
                : 'text-[#635F59] hover:text-[#1E1B17]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Redução Cumulativa (%)</span>
          </button>

          <button
            onClick={() => setViewMetric('visao_composta')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-lexend font-medium transition-all ${
              viewMetric === 'visao_composta'
                ? 'bg-[#3E674B] text-white shadow-sm font-bold'
                : 'text-[#635F59] hover:text-[#1E1B17]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Visão Integrada (Latência × Sincronia)</span>
          </button>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#D8CEBF]">
          <span className="text-[11px] font-lexend font-medium text-[#727971] px-2">
            Período:
          </span>
          {[
            { id: 'todas', label: `Todas (${rawHistory.length})` },
            { id: 'ultimas_10', label: 'Últimas 10' },
            { id: 'ultimas_5', label: 'Últimas 5' },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setSessionRange(r.id as SessionRange)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-lexend transition-all ${
                sessionRange === r.id
                  ? 'bg-[#EAE6E0] font-bold text-[#1E1B17] shadow-xs'
                  : 'text-[#727971] hover:text-[#1E1B17]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Reference Lines & Details Toggles */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-[#554E45] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showBasalLine}
              onChange={(e) => setShowBasalLine(e.target.checked)}
              className="rounded text-[#3E674B] focus:ring-[#7CA787]"
            />
            <span>Linha Basal ({basalLatency}ms)</span>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-[#554E45] cursor-pointer select-none ml-2">
            <input
              type="checkbox"
              checked={showTargetLine}
              onChange={(e) => setShowTargetLine(e.target.checked)}
              className="rounded text-[#3E674B] focus:ring-[#7CA787]"
            />
            <span>Meta NMT (500ms)</span>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-[#554E45] cursor-pointer select-none ml-2">
            <input
              type="checkbox"
              checked={showVarianceBand}
              onChange={(e) => setShowVarianceBand(e.target.checked)}
              className="rounded text-[#3E674B] focus:ring-[#7CA787]"
            />
            <span>Dispersão (±σ)</span>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-[#554E45] cursor-pointer select-none ml-2">
            <input
              type="checkbox"
              checked={showCriticalLine}
              onChange={(e) => setShowCriticalLine(e.target.checked)}
              className="rounded text-[#E05344] focus:ring-[#E05344]"
            />
            <span className="text-[#A03C26] font-semibold">Limite Crítico ({criticalLatencyThresholdMs}ms)</span>
          </label>

          {/* Accessible Table View Toggle (WCAG 1.1.1, 1.3.1) */}
          <button
            onClick={() => setShowDataTable(!showDataTable)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all border shadow-xs ml-auto cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#3E674B] ${
              showDataTable
                ? 'bg-[#3E674B] text-white border-[#2A4833]'
                : 'bg-white text-[#414942] border-[#D8CEBF] hover:bg-[#F2EFEB]'
            }`}
            aria-label={showDataTable ? 'Ocultar tabela e exibir gráfico SVG' : 'Alternar para visualização em tabela de dados acessível'}
            aria-pressed={showDataTable}
          >
            <Table2 className="w-3.5 h-3.5 text-current" aria-hidden="true" />
            <span>{showDataTable ? 'Ver Gráfico' : 'Ver Tabela Acessível'}</span>
          </button>
        </div>
      </div>

      {/* Accessible HTML5 Table Alternative for Screen Readers & High Accessibility */}
      {showDataTable ? (
        <div className="w-full bg-white rounded-2xl p-4 border border-[#E8E1DA] mb-5 overflow-x-auto shadow-xs">
          <table className="w-full text-left border-collapse text-xs font-atkinson">
            <caption className="text-left font-lexend font-bold text-sm text-[#1E1B17] mb-3">
              Tabela de Dados Históricos: Evolução da Latência Motora ({activePatient.nome})
            </caption>
            <thead>
              <tr className="border-b-2 border-[#D8CEBF] bg-[#FAF5EE] text-[#1E1B17] font-lexend font-bold">
                <th scope="col" className="p-2.5">Sessão</th>
                <th scope="col" className="p-2.5">Data</th>
                <th scope="col" className="p-2.5">Latência Média</th>
                <th scope="col" className="p-2.5">Redução vs Basal</th>
                <th scope="col" className="p-2.5">Dispersão (±σ)</th>
                <th scope="col" className="p-2.5">Sincronia Rítmica</th>
                <th scope="col" className="p-2.5">Andamento</th>
                <th scope="col" className="p-2.5">Escala Musical</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((row) => (
                <tr
                  key={row.sessao_numero}
                  onClick={() => setSelectedSession(row)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setSelectedSession(row);
                    }
                  }}
                  className={`border-b border-[#E8E1DA] cursor-pointer transition-colors focus:outline-none focus:bg-[#EAF3EC] ${
                    activeDetailSession?.sessao_numero === row.sessao_numero
                      ? 'bg-[#EAF3EC] font-semibold'
                      : 'hover:bg-[#FAF5EE]'
                  }`}
                  aria-label={`Sessão ${row.sessao_numero}, Latência ${row.latencia_media_ms} ms, redução de ${row.reducao_percentual}%`}
                >
                  <th scope="row" className="p-2.5 font-bold font-lexend text-[#1E1B17]">
                    Sessão {row.sessao_numero}
                  </th>
                  <td className="p-2.5 text-[#554E45]">{row.data}</td>
                  <td className="p-2.5 font-mono font-bold text-[#3E674B]">
                    {row.latencia_media_ms} ms
                  </td>
                  <td className="p-2.5 font-mono text-emerald-700 font-semibold">
                    -{row.reducao_percentual}%
                  </td>
                  <td className="p-2.5 font-mono text-[#554E45]">
                    ±{row.desvio_padrao_ms} ms
                  </td>
                  <td className="p-2.5 font-mono text-[#126397] font-semibold">
                    {row.sincronia_ritmica_pct}%
                  </td>
                  <td className="p-2.5 text-[#554E45]">{row.bpm} BPM</td>
                  <td className="p-2.5 text-[#554E45]">{row.escala}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* ================= RECHARTS MAIN CONTAINER ================= */
        <div
          role="region"
          aria-label={`Gráfico de evolução da latência motora de ${activePatient.nome}`}
          className="w-full h-80 bg-white rounded-2xl p-4 border border-[#E8E1DA] relative mb-5"
        >
          <ResponsiveContainer width="100%" height="100%">
          {viewMetric === 'latencia_ms' ? (
            <AreaChart
              data={chartData}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload.length) {
                  setSelectedSession(e.activePayload[0].payload);
                }
              }}
              margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3E674B" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3E674B" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="varianceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7CA787" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#7CA787" stopOpacity={0.05} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#EAE6E0" vertical={false} />

              <XAxis
                dataKey="sessaoRotulo"
                tick={{ fill: '#727971', fontSize: 11, fontFamily: 'Lexend, sans-serif' }}
                axisLine={{ stroke: '#D8CEBF' }}
                tickLine={false}
              />

              <YAxis
                domain={[300, 950]}
                unit="ms"
                tick={{ fill: '#727971', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#D8CEBF' }}
                tickLine={false}
              />

              <Tooltip content={<CustomTooltip />} />

              {/* Basal Latency Reference Line (820ms) */}
              {showBasalLine && (
                <ReferenceLine
                  y={basalLatency}
                  stroke="#C46851"
                  strokeDasharray="4 4"
                  strokeWidth={1.8}
                  label={{
                    value: `Basal Inicial (${basalLatency}ms)`,
                    position: 'top',
                    fill: '#A03C26',
                    fontSize: 10,
                    fontWeight: 600,
                  }}
                />
              )}

              {/* Target 500ms Reference Line */}
              {showTargetLine && (
                <ReferenceLine
                  y={targetLatency}
                  stroke="#21432D"
                  strokeDasharray="5 3"
                  strokeWidth={2}
                  label={{
                    value: `Meta Clínica NMT (500ms)`,
                    position: 'bottom',
                    fill: '#21432D',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />
              )}

              {/* Critical Latency Threshold Reference Line */}
              {showCriticalLine && (
                <ReferenceLine
                  y={criticalLatencyThresholdMs}
                  stroke="#E05344"
                  strokeDasharray="4 2"
                  strokeWidth={1.8}
                  label={{
                    value: `Limite Crítico (${criticalLatencyThresholdMs}ms)`,
                    position: 'top',
                    fill: '#A03C26',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />
              )}

              {/* Standard Deviation Upper/Lower Variance Ribbon */}
              {showVarianceBand && (
                <Area
                  type="monotone"
                  dataKey="bandaSuperior"
                  stroke="none"
                  fill="url(#varianceGradient)"
                  name="Dispersão Superior"
                  isAnimationActive={true}
                />
              )}

              {/* Main Latency Progression Area & Line */}
              <Area
                type="monotone"
                dataKey="latencia_media_ms"
                stroke="#3E674B"
                strokeWidth={3}
                fill="url(#latencyGradient)"
                name="Latência Média (ms)"
                activeDot={{
                  r: 7,
                  fill: '#21432D',
                  stroke: '#FFFFFF',
                  strokeWidth: 2,
                }}
                dot={{
                  r: 4,
                  fill: '#3E674B',
                  stroke: '#FFFFFF',
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
              />
            </AreaChart>
          ) : viewMetric === 'reducao_pct' ? (
            <ComposedChart
              data={chartData}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload.length) {
                  setSelectedSession(e.activePayload[0].payload);
                }
              }}
              margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="barReductionGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3E674B" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#7CA787" stopOpacity={0.6} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#EAE6E0" vertical={false} />

              <XAxis
                dataKey="sessaoRotulo"
                tick={{ fill: '#727971', fontSize: 11, fontFamily: 'Lexend, sans-serif' }}
                axisLine={{ stroke: '#D8CEBF' }}
                tickLine={false}
              />

              <YAxis
                domain={[0, 60]}
                unit="%"
                tick={{ fill: '#727971', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#D8CEBF' }}
                tickLine={false}
              />

              <Tooltip content={<CustomTooltip />} />

              <ReferenceLine
                y={40}
                stroke="#665493"
                strokeDasharray="4 4"
                label={{
                  value: 'Limiar de Alta Eficácia (40%)',
                  position: 'insideTopRight',
                  fill: '#483570',
                  fontSize: 10,
                  fontWeight: 600,
                }}
              />

              <Bar
                dataKey="reducao_percentual"
                fill="url(#barReductionGradient)"
                radius={[8, 8, 0, 0]}
                name="Redução vs Basal (%)"
                isAnimationActive={true}
              />

              <Line
                type="monotone"
                dataKey="reducao_percentual"
                stroke="#21432D"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#21432D' }}
                isAnimationActive={true}
              />
            </ComposedChart>
          ) : (
            /* Composite Chart: Latency (left axis) vs Rhythmic Sync (right axis) */
            <ComposedChart
              data={chartData}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload.length) {
                  setSelectedSession(e.activePayload[0].payload);
                }
              }}
              margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="compLatencyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3E674B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3E674B" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#EAE6E0" vertical={false} />

              <XAxis
                dataKey="sessaoRotulo"
                tick={{ fill: '#727971', fontSize: 11, fontFamily: 'Lexend, sans-serif' }}
                axisLine={{ stroke: '#D8CEBF' }}
                tickLine={false}
              />

              {/* Y Axis Left: Latency in ms */}
              <YAxis
                yAxisId="left"
                domain={[300, 950]}
                unit="ms"
                orientation="left"
                tick={{ fill: '#3E674B', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#3E674B' }}
                tickLine={false}
              />

              {/* Y Axis Right: Rhythmic Sync % */}
              <YAxis
                yAxisId="right"
                domain={[0, 100]}
                unit="%"
                orientation="right"
                tick={{ fill: '#665493', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#665493' }}
                tickLine={false}
              />

              <Tooltip content={<CustomTooltip />} />

              {/* Bar for Rhythmic Sync */}
              <Bar
                yAxisId="right"
                dataKey="sincronia_ritmica_pct"
                fill="#DDD6EE"
                radius={[6, 6, 0, 0]}
                name="Sincronia Rítmica (%)"
                opacity={0.8}
                isAnimationActive={true}
              />

              {/* Area & Line for Latency (Left Axis) */}
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="latencia_media_ms"
                stroke="#3E674B"
                strokeWidth={3}
                fill="url(#compLatencyGradient)"
                name="Latência (ms)"
                dot={{ r: 4, fill: '#3E674B' }}
                activeDot={{ r: 7, fill: '#21432D' }}
                isAnimationActive={true}
              />

              {showTargetLine && (
                <ReferenceLine
                  yAxisId="left"
                  y={targetLatency}
                  stroke="#21432D"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
              )}

              {showCriticalLine && (
                <ReferenceLine
                  yAxisId="left"
                  y={criticalLatencyThresholdMs}
                  stroke="#E05344"
                  strokeDasharray="3 3"
                  strokeWidth={1.5}
                />
              )}
            </ComposedChart>
          )}
        </ResponsiveContainer>

        {/* Legend Hint */}
        <div className="absolute top-4 right-5 flex items-center gap-4 text-[10px] text-[#727971] bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-[#E8E1DA]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3E674B]"></span>
            <span>Latência Motora (ms)</span>
          </div>
          {viewMetric === 'visao_composta' && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#B4A0E5]"></span>
              <span>Sincronia Rítmica (%)</span>
            </div>
          )}
          {showVarianceBand && viewMetric === 'latencia_ms' && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1.5 rounded-xs bg-[#7CA787]/40"></span>
              <span>Dispersão (±σ)</span>
            </div>
          )}
        </div>
      </div>
      )}

      {/* ================= DETAILED CLINICAL SESSION INSPECTOR ================= */}
      {activeDetailSession && (
        <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E8E1DA]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EAF3EC] text-[#21432D] flex items-center justify-center font-lexend font-bold text-sm">
                #{activeDetailSession.sessao_numero}
              </div>
              <div>
                <h4 className="font-lexend font-bold text-sm text-[#1E1B17]">
                  Ficha da Sessão #{activeDetailSession.sessao_numero} · {activeDetailSession.data_completa}
                </h4>
                <div className="flex items-center gap-2 text-xs text-[#727971]">
                  <span>Estágio: <strong className="text-[#1E1B17]">{activeDetailSession.estagio}</strong></span>
                  <span>·</span>
                  <span>Duração: {activeDetailSession.duracao_min} min</span>
                  <span>·</span>
                  <span>{activeDetailSession.toques_totais} toques registrados</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] text-[#727971] block uppercase tracking-wider font-semibold">
                  Latência Média
                </span>
                <span className="font-lexend font-bold text-lg text-[#3E674B]">
                  {activeDetailSession.latencia_media_ms} ms
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-[#727971] block uppercase tracking-wider font-semibold">
                  Redução Líquida
                </span>
                <span className="font-lexend font-bold text-lg text-emerald-700">
                  -{activeDetailSession.reducao_percentual}%
                </span>
              </div>
            </div>
          </div>

          {/* Detailed Session Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mb-3">
            <div className="p-2.5 rounded-xl bg-[#FAF5EE] border border-[#E8E1DA]">
              <span className="text-[#727971] block text-[11px] font-semibold mb-1">
                Parâmetros Acústicos Aplicados:
              </span>
              <div className="space-y-0.5 text-[#2E2820]">
                <div>• Andamento: <strong>{activeDetailSession.bpm} BPM</strong></div>
                <div>• Escala: <strong>{activeDetailSession.escala}</strong></div>
                <div>• Timbre: <strong>{activeDetailSession.timbre}</strong></div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5EE] border border-[#E8E1DA]">
              <span className="text-[#727971] block text-[11px] font-semibold mb-1">
                Métricas Psicomotoras:
              </span>
              <div className="space-y-0.5 text-[#2E2820]">
                <div>• Dispersão / Desvio: <strong>σ = ±{activeDetailSession.desvio_padrao_ms} ms</strong></div>
                <div>• Faixa de Latência: <strong>{activeDetailSession.latencia_min_ms}ms – {activeDetailSession.latencia_max_ms}ms</strong></div>
                <div>• Sincronia Rítmica: <strong>{activeDetailSession.sincronia_ritmica_pct}% de precisão</strong></div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#EAF3EC] border border-[#C5DEC9]">
              <span className="text-[#21432D] text-[11px] font-bold mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#3E674B]" />
                Marco de Intervenção NMT:
              </span>
              <p className="text-[11px] text-[#2E2820] leading-relaxed">
                {activeDetailSession.intervencao_marcos ||
                  'Manutenção do protocolo de ancoragem rítmica com monitoramento contínuo de sinais de fadiga sensorial.'}
              </p>
            </div>
          </div>

          {/* Qualitative Clinical Observation */}
          <div className="p-2.5 rounded-xl bg-[#FAF3EB] border border-[#E8E1DA] text-xs text-[#413B34]">
            <strong className="text-[#1E1B17] font-semibold block mb-0.5">
              Observação Terapêutica Registrada em Prontuário:
            </strong>
            <p className="leading-relaxed">
              "{activeDetailSession.observacao_clinica}"
            </p>
          </div>
        </div>
      )}

      {/* ================= CLINICAL MILESTONES TIMELINE SUMMARY ================= */}
      {showMilestones && (
        <div className="mt-5 pt-4 border-t border-[#E8E1DA]">
          <h4 className="text-xs font-lexend font-bold text-[#1E1B17] mb-2.5 flex items-center gap-1.5">
            <Target className="w-4 h-4 text-[#3E674B]" />
            Marcos Terapêuticos da Intervenção ao Longo das Sessões
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-[#E8E1DA]">
              <div className="flex items-center justify-between mb-1">
                <span className="font-lexend font-bold text-[#A03C26]">Fase 1: Basal</span>
                <span className="text-[10px] text-[#727971]">Sessões 1–2</span>
              </div>
              <p className="text-[11px] text-[#635F59]">
                Média de <strong>820ms</strong>. Alta hesitação inicial e sensibilidade a sons estridentes.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-[#E8E1DA]">
              <div className="flex items-center justify-between mb-1">
                <span className="font-lexend font-bold text-[#96680C]">Fase 2: Ancoragem</span>
                <span className="text-[10px] text-[#727971]">Sessões 3–6</span>
              </div>
              <p className="text-[11px] text-[#635F59]">
                Introdução de <strong>Madeira Macia</strong> e 68 BPM. Latência reduz para <strong>630ms (-23%)</strong>.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-[#E8E1DA]">
              <div className="flex items-center justify-between mb-1">
                <span className="font-lexend font-bold text-[#483570]">Fase 3: Consolidação</span>
                <span className="text-[10px] text-[#727971]">Sessões 7–10</span>
              </div>
              <p className="text-[11px] text-[#635F59]">
                Modo Dórico em 64 BPM. Quebra da barreira dos 500ms na Sessão 10 <strong>(508ms)</strong>.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-[#EAF3EC] border border-[#7CA787]">
              <div className="flex items-center justify-between mb-1">
                <span className="font-lexend font-bold text-[#21432D]">Fase 4: Autonomia</span>
                <span className="text-[10px] text-[#21432D] font-bold">Sessões 11–14</span>
              </div>
              <p className="text-[11px] text-[#2E2820]">
                Simplificação para <strong>3 notas</strong> e estabilização em <strong>440ms (-46,3%)</strong> com alta precisão.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
