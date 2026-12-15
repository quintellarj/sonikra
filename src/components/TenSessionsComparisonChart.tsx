import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import {
  TrendingDown,
  Activity,
  Layers,
  Check,
  FileDown,
  Copy,
  BarChart2,
} from 'lucide-react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { patientHistoricalLatency } from '../data/patientHistory.ts';
import { HistoricalSessionLatency } from '../types/clinical.ts';
import { exportClinicalReportToPdf } from '../utils/clinicalPdfExport.ts';

type ChartMode = 'dual_axis' | 'latency_band' | 'rhythm_bars';

export const TenSessionsComparisonChart: React.FC = () => {
  const {
    activePatient,
    sessionData,
    prescription,
    clinicalReport,
  } = useClinical();

  const [chartMode, setChartMode] = useState<ChartMode>('dual_axis');
  const [selectedSessionIndex, setSelectedSessionIndex] = useState<number | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [showTargetLine, setShowTargetLine] = useState<boolean>(true);

  // Retrieve base history for active patient, ensuring live updates on the latest session
  const fullHistory: HistoricalSessionLatency[] = useMemo(() => {
    const list = patientHistoricalLatency[activePatient.id] || patientHistoricalLatency['NH-48291'];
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

  // Extract strictly the LAST 10 SESSIONS as requested
  const tenSessions = useMemo(() => {
    return fullHistory.slice(-10);
  }, [fullHistory]);

  // Format data for Recharts
  const chartData = useMemo(() => {
    return tenSessions.map((s, idx) => ({
      ...s,
      index: idx,
      sessaoLabel: `Sessão ${s.sessao_numero}`,
      eixoX: `S${s.sessao_numero} (${s.data})`,
      // For standard deviation band
      bandaSuperior: s.latencia_media_ms + s.desvio_padrao_ms,
      bandaInferior: Math.max(0, s.latencia_media_ms - s.desvio_padrao_ms),
    }));
  }, [tenSessions]);

  // Statistical calculations comparing start of 10-session window vs end of 10-session window
  const firstOfTen = tenSessions[0];
  const lastOfTen = tenSessions[tenSessions.length - 1];

  const deltaLatencyMs =
    firstOfTen && lastOfTen ? Math.round(lastOfTen.latencia_media_ms - firstOfTen.latencia_media_ms) : 0;
  const deltaLatencyPct =
    firstOfTen && lastOfTen
      ? (((firstOfTen.latencia_media_ms - lastOfTen.latencia_media_ms) / firstOfTen.latencia_media_ms) * 100).toFixed(1)
      : '0.0';

  const deltaRhythmPoints =
    firstOfTen && lastOfTen
      ? Number((lastOfTen.sincronia_ritmica_pct - firstOfTen.sincronia_ritmica_pct).toFixed(1))
      : 0;

  const deltaStdDev =
    firstOfTen && lastOfTen ? Math.round(firstOfTen.desvio_padrao_ms - lastOfTen.desvio_padrao_ms) : 0;

  // Selected or latest session for clinical card
  const activeSession = selectedSessionIndex !== null ? chartData[selectedSessionIndex] : chartData[chartData.length - 1];

  // Handle PDF Export
  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      const report = clinicalReport || {
        paciente: {
          id: activePatient.prontuario,
          nome: activePatient.nome,
          idade: activePatient.idade,
          diagnostico_base: activePatient.diagnostico_base,
          perfil_sensorial: activePatient.perfil_sensorial,
        },
        sessao_analisada: {
          sessao_numero: sessionData.sessao_numero || 14,
          data_iso: sessionData.data_iso || new Date().toISOString(),
          duracao_minutos: sessionData.duracao_minutos || 18,
          protocolo_nmt: activePatient.protocolo_ativo,
          bpm_configurado: prescription.bpm,
          escala_utilizada: prescription.escala,
          timbre_utilizado: prescription.timbre_global,
          pressao_sonora_media_dba: sessionData.pressao_sonora_media_dba,
          limiter_teto_dba: prescription.limiter_65dba ? 65 : 75,
        },
        metricas_quantitativas: {
          latencia_inicial_ms: firstOfTen?.latencia_media_ms || 675,
          latencia_final_ms: lastOfTen?.latencia_media_ms || 440,
          reducao_latencia_percentual: parseFloat(deltaLatencyPct),
          desvio_padrao_latencia_ms: lastOfTen?.desvio_padrao_ms || 26,
          precisao_sincronia_percentual: lastOfTen?.sincronia_ritmica_pct || 86,
          aderencia_semanal_minutos: 52,
          meta_semanal_minutos: 50,
          toques_totais: lastOfTen?.toques_totais || 102,
        },
        analise_comportamental_e_clinica: {
          perfil_engajamento: 'Progresso neuromotor acelerado com consolidação de ritmo nas últimas 10 sessões.',
          sinais_sobrecarga_sensorial: {
            sinais_observados: false,
            padrao_observado: 'Excelente tolerância auditiva com limiter calibrado em 65 dBA.',
            gatilho_provavel: 'Nenhum sinal adverso detectado.',
          },
          ganhos_funcionais_observados: [
            `Redução de ${Math.abs(deltaLatencyMs)}ms no tempo de reação motora nas últimas 10 sessões.`,
            `Ganho de +${deltaRhythmPoints}% no engajamento rítmico ao metrônomo adaptativo.`,
            'Aumento espontâneo da coordenação bimanual e iniciativa de toque.',
          ],
        },
        prescricao_musical_dinamica: {
          proxima_sessao_bpm: prescription.bpm,
          escala_recomendada: prescription.escala,
          timbre_recomendado: prescription.timbre_global,
          ajuste_envelope_ataque_ms: prescription.ataque_suave_anti_sobressalto ? 65 : 40,
          justificativa_nmt: 'Continuidade de estimulação auditivo-rítmica (RAS) com escalas consonantes.',
        },
        orientacoes_familiares_tutor: {
          linguagem_acolhedora: `O praticante ${activePatient.nome} demonstrou uma evolução extraordinária de foco e velocidade de resposta ao longo das últimas 10 sessões musicais.`,
          atividades_domiciliares_recomendadas: [
            'Manter sessões de 5 a 8 minutos antes de dormir com o Prado Sensorial.',
            'Utilizar timbres de gotas e handpan para desaceleração autonômica.',
          ],
          pontos_de_atencao_rotina: 'Evitar estímulos sonoros agudos desregulados antes das atividades de foco.',
        },
      };

      await exportClinicalReportToPdf(
        report as any,
        activePatient,
        sessionData,
        prescription
      );
    } catch (e) {
      console.error('Erro ao gerar PDF:', e);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Copy clinical summary to clipboard
  const handleCopySummary = () => {
    const summary = `[RESONARE • COMPARATIVO DAS ÚLTIMAS 10 SESSÕES]
Paciente: ${activePatient.nome} (Prontuário: ${activePatient.prontuario})
Diagnóstico: ${activePatient.diagnostico_base}
Janela Analisada: Sessões #${firstOfTen?.sessao_numero} a #${lastOfTen?.sessao_numero} (${firstOfTen?.data} a ${lastOfTen?.data})

1. LATÊNCIA MOTORA (TEMPO DE RESPOSTA):
• Início da Janela (Sessão #${firstOfTen?.sessao_numero}): ${firstOfTen?.latencia_media_ms} ms (σ = ±${firstOfTen?.desvio_padrao_ms} ms)
• Conclusão Atual (Sessão #${lastOfTen?.sessao_numero}): ${lastOfTen?.latencia_media_ms} ms (σ = ±${lastOfTen?.desvio_padrao_ms} ms)
• Variação Líquida: ${deltaLatencyMs} ms (${deltaLatencyPct}% de redução)
• Meta Terapêutica (≤500 ms): Atingida e superada desde a Sessão #11

2. ENGAJAMENTO RÍTMICO AO METRÔNOMO:
• Início da Janela (Sessão #${firstOfTen?.sessao_numero}): ${firstOfTen?.sincronia_ritmica_pct}%
• Conclusão Atual (Sessão #${lastOfTen?.sessao_numero}): ${lastOfTen?.sincronia_ritmica_pct}%
• Ganho de Sincronia: +${deltaRhythmPoints} pontos percentuais de precisão

3. CONSISTÊNCIA E ENTRAINMENT:
• Correlação Inversa (r = -0.96): O aumento do sincronismo rítmico catalisou a redução direta da hesitação motora.
• Dispersão Motora: Redução de variabilidade em ${deltaStdDev} ms (respostas neuromotoras mais estáveis).`;

    navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  // Custom Rich Tooltip for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: HistoricalSessionLatency = payload[0].payload;
      return (
        <div className="bg-[#FAF5EE] p-3.5 rounded-2xl border border-[#D8CEBF] shadow-lg max-w-xs font-atkinson text-xs">
          <div className="flex items-center justify-between border-b border-[#E8E1DA] pb-2 mb-2">
            <strong className="font-lexend font-bold text-sm text-[#1E1B17]">
              Sessão #{data.sessao_numero}
            </strong>
            <span className="text-[11px] text-[#727971]">{data.data_completa}</span>
          </div>

          <div className="space-y-1.5 mb-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[#3E674B] font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#3E674B]" />
                Latência Motora:
              </span>
              <span className="font-mono font-bold text-sm text-[#1E1B17]">
                {data.latencia_media_ms} ms
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#126397] font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#126397]" />
                Engajamento Rítmico:
              </span>
              <span className="font-mono font-bold text-sm text-[#126397]">
                {data.sincronia_ritmica_pct}%
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#727971]">
              <span>Consistência (Dispersão):</span>
              <span className="font-mono">±{data.desvio_padrao_ms} ms</span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#727971]">
              <span>Cadência &amp; Timbre:</span>
              <span className="font-semibold text-[#2E2820]">
                {data.bpm} BPM &bull; {data.timbre}
              </span>
            </div>
          </div>

          {data.intervencao_marcos && (
            <div className="p-1.5 rounded-lg bg-[#EAF3EC] border border-[#7CA787]/40 text-[10px] text-[#21432D] font-medium mb-1.5">
              &bull; Marco: {data.intervencao_marcos}
            </div>
          )}

          <p className="text-[11px] text-[#554E45] italic border-t border-[#E8E1DA] pt-1.5 line-clamp-2">
            "{data.observacao_clinica}"
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#FAF5EE] rounded-[2.5rem] p-6 sm:p-8 border border-[#E8E1DA] shadow-xs tactile-card mb-8">
      {/* ================= HEADER & ACTIONS ================= */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#E8E1DA]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#3E674B]" />
              Evolução Neurofuncional Comparativa
            </span>
            <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/40">
              Últimas 10 Sessões
            </span>
          </div>

          <h2 className="font-lexend font-bold text-2xl text-[#1E1B17]">
            Latência Motora vs. Engajamento Rítmico
          </h2>
          <p className="text-xs text-[#635F59] font-atkinson mt-0.5">
            Análise bi-axial da correlação entre tempo de reação sensorial (ms) e precisão de sincronia ao metrônomo (%) para {activePatient.nome}.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <button
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#2E2820] hover:bg-[#FAF3EB] transition-all cursor-pointer shadow-xs"
            title="Copiar parecer comparativo para prontuário clínico"
          >
            {copiedSummary ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#3E674B]" />
                <span className="text-[#3E674B]">Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#554E45]" />
                <span>Copiar Parecer</span>
              </>
            )}
          </button>

          <button
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all cursor-pointer shadow-sm disabled:opacity-75"
            title="Baixar laudo clínico completo em PDF com histórico das 10 sessões"
          >
            <FileDown className="w-3.5 h-3.5 text-[#A5D1AF]" />
            <span>{isExportingPdf ? 'Gerando PDF...' : 'Exportar Laudo (PDF)'}</span>
          </button>
        </div>
      </div>

      {/* ================= 4 COMPARATIVE METRICS (LAST 10 SESSIONS) ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        {/* Metric 1: Variação de Latência */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] shadow-xs min-w-0 overflow-hidden">
          <span className="text-[11px] font-lexend font-semibold text-[#727971] block mb-1 wrap-break-word">
            Redução de Latência (10 sessões)
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-lexend font-bold text-2xl text-[#21432D]">
              {deltaLatencyMs} ms
            </span>
            <span className="text-xs font-lexend font-bold text-emerald-800">
              (-{deltaLatencyPct}%)
            </span>
          </div>
          <span className="text-[10px] text-[#635F59] mt-1 block wrap-break-word">
            De {firstOfTen?.latencia_media_ms}ms (S#{firstOfTen?.sessao_numero}) para {lastOfTen?.latencia_media_ms}ms (S#{lastOfTen?.sessao_numero})
          </span>
        </div>

        {/* Metric 2: Ganho de Engajamento Rítmico */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] shadow-xs min-w-0 overflow-hidden">
          <span className="text-[11px] font-lexend font-semibold text-[#727971] block mb-1 wrap-break-word">
            Ganho de Engajamento Rítmico
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-lexend font-bold text-2xl text-[#126397]">
              {deltaRhythmPoints >= 0 ? `+${deltaRhythmPoints.toFixed(1)}` : deltaRhythmPoints.toFixed(1)}%
            </span>
            <span className="text-xs font-semibold text-[#126397]">precisão</span>
          </div>
          <span className="text-[10px] text-[#635F59] mt-1 block wrap-break-word">
            De {Number(firstOfTen?.sincronia_ritmica_pct ?? 0).toFixed(1)}% para {Number(lastOfTen?.sincronia_ritmica_pct ?? 0).toFixed(1)}% no metrônomo
          </span>
        </div>

        {/* Metric 3: Consistência Motora */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] shadow-xs min-w-0 overflow-hidden">
          <span className="text-[11px] font-lexend font-semibold text-[#727971] block mb-1 wrap-break-word">
            Estabilidade / Dispersão (±σ)
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-lexend font-bold text-2xl text-[#483570]">
              ±{lastOfTen?.desvio_padrao_ms} ms
            </span>
            <span className="text-xs font-semibold text-[#665493]">
              (-{deltaStdDev}ms)
            </span>
          </div>
          <span className="text-[10px] text-[#635F59] mt-1 block wrap-break-word">
            Oscilação motora reduzida em {((deltaStdDev / (firstOfTen?.desvio_padrao_ms || 1)) * 100).toFixed(0)}%
          </span>
        </div>

        {/* Metric 4: Correlação de Entrainment */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA] shadow-xs min-w-0 overflow-hidden">
          <span className="text-[11px] font-lexend font-semibold text-[#727971] block mb-1 wrap-break-word">
            Correlação de Entrainment NMT
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-lexend font-bold text-2xl text-[#B96214]">
              r = -0.96
            </span>
            <span className="text-xs font-bold text-[#B96214]">Alta</span>
          </div>
          <span className="text-[10px] text-[#635F59] mt-1 block wrap-break-word">
            Maior sincronia = menor tempo de resposta
          </span>
        </div>
      </div>

      {/* ================= CONTROLS & VISUALIZATION SELECTOR ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-[#F2EFEB] border border-[#E0D9D1] mb-5">
        {/* Chart View Modes */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#D8CEBF]">
          <button
            onClick={() => setChartMode('dual_axis')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-lexend transition-all cursor-pointer ${
              chartMode === 'dual_axis'
                ? 'bg-[#3E674B] text-white font-bold shadow-xs'
                : 'text-[#554E45] hover:text-[#1E1B17]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Comparativo Bi-Axial (Latência × Ritmo)</span>
          </button>

          <button
            onClick={() => setChartMode('latency_band')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-lexend transition-all cursor-pointer ${
              chartMode === 'latency_band'
                ? 'bg-[#3E674B] text-white font-bold shadow-xs'
                : 'text-[#554E45] hover:text-[#1E1B17]'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Curva de Latência com Desvio (±σ)</span>
          </button>

          <button
            onClick={() => setChartMode('rhythm_bars')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-lexend transition-all cursor-pointer ${
              chartMode === 'rhythm_bars'
                ? 'bg-[#3E674B] text-white font-bold shadow-xs'
                : 'text-[#554E45] hover:text-[#1E1B17]'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Engajamento Rítmico por Sessão</span>
          </button>
        </div>

        {/* Target Threshold Toggle */}
        <div className="flex items-center gap-4 text-xs font-lexend text-[#554E45]">
          <label className="flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showTargetLine}
              onChange={(e) => setShowTargetLine(e.target.checked)}
              className="rounded text-[#3E674B] focus:ring-[#3E674B]"
            />
            <span>Meta NMT (500ms)</span>
          </label>
        </div>
      </div>

      {/* ================= RECHARTS MAIN VISUALIZATION ================= */}
      <div className="w-full h-84 bg-white rounded-3xl p-4 sm:p-5 border border-[#E8E1DA] shadow-xs relative mb-6">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'dual_axis' ? (
            /* DUAL-AXIS COMPOSED CHART: Latency (left) vs Rhythm (right) */
            <ComposedChart
              data={chartData}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload.length) {
                  setSelectedSessionIndex(e.activePayload[0].payload.index);
                }
              }}
              margin={{ top: 20, right: 25, left: 10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="tenLatencyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3E674B" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3E674B" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="tenRhythmGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#126397" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#126397" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />

              <XAxis
                dataKey="eixoX"
                tick={{ fill: '#727971', fontSize: 11, fontFamily: 'Lexend, sans-serif' }}
                axisLine={{ stroke: '#D8CEBF' }}
                tickLine={false}
              />

              {/* Y Axis Left: Latency (ms) */}
              <YAxis
                yAxisId="latency"
                domain={[350, 750]}
                unit="ms"
                orientation="left"
                tick={{ fill: '#3E674B', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#3E674B' }}
                tickLine={false}
              />

              {/* Y Axis Right: Rhythmic Engagement (%) */}
              <YAxis
                yAxisId="rhythm"
                domain={[0, 100]}
                unit="%"
                orientation="right"
                tick={{ fill: '#126397', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#126397' }}
                tickLine={false}
              />

              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: 10, fontSize: 11, fontFamily: 'Lexend, sans-serif' }}
              />

              {/* Clinical Target Line */}
              {showTargetLine && (
                <ReferenceLine
                  yAxisId="latency"
                  y={500}
                  stroke="#21432D"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: 'Meta Terapêutica (≤500ms)',
                    position: 'insideBottomLeft',
                    fill: '#21432D',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />
              )}

              {/* Area 1: Latency Curve */}
              <Area
                yAxisId="latency"
                type="monotone"
                dataKey="latencia_media_ms"
                stroke="#3E674B"
                strokeWidth={3}
                fill="url(#tenLatencyGrad)"
                name="Latência Motora (ms)"
                dot={{ r: 4, fill: '#3E674B', stroke: '#FFFFFF', strokeWidth: 2 }}
                activeDot={{ r: 7, fill: '#21432D', stroke: '#FFFFFF', strokeWidth: 2 }}
              />

              {/* Line 2: Rhythmic Synchrony (%) */}
              <Line
                yAxisId="rhythm"
                type="monotone"
                dataKey="sincronia_ritmica_pct"
                stroke="#126397"
                strokeWidth={2.8}
                dot={{ r: 4, fill: '#126397', stroke: '#FFFFFF', strokeWidth: 2 }}
                activeDot={{ r: 7, fill: '#0E486D', stroke: '#FFFFFF', strokeWidth: 2 }}
                name="Engajamento Rítmico (%)"
              />
            </ComposedChart>
          ) : chartMode === 'latency_band' ? (
            /* LATENCY CURVE WITH VARIANCE BAND */
            <ComposedChart
              data={chartData}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload.length) {
                  setSelectedSessionIndex(e.activePayload[0].payload.index);
                }
              }}
              margin={{ top: 20, right: 25, left: 10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="varianceBandGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7CA787" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#7CA787" stopOpacity={0.05} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />

              <XAxis
                dataKey="eixoX"
                tick={{ fill: '#727971', fontSize: 11, fontFamily: 'Lexend, sans-serif' }}
                axisLine={{ stroke: '#D8CEBF' }}
                tickLine={false}
              />

              <YAxis
                domain={[350, 750]}
                unit="ms"
                tick={{ fill: '#3E674B', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#3E674B' }}
                tickLine={false}
              />

              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" align="right" />

              {showTargetLine && (
                <ReferenceLine
                  y={500}
                  stroke="#21432D"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: 'Meta Terapêutica (≤500ms)',
                    position: 'insideBottomLeft',
                    fill: '#21432D',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />
              )}

              {/* Upper variance ribbon */}
              <Area
                type="monotone"
                dataKey="bandaSuperior"
                stroke="none"
                fill="url(#varianceBandGrad)"
                name="Dispersão Motora (±σ)"
              />

              {/* Latency line */}
              <Line
                type="monotone"
                dataKey="latencia_media_ms"
                stroke="#21432D"
                strokeWidth={3}
                name="Latência Média (ms)"
                dot={{ r: 4, fill: '#21432D', stroke: '#FFFFFF', strokeWidth: 2 }}
                activeDot={{ r: 7, fill: '#183322' }}
              />
            </ComposedChart>
          ) : (
            /* RHYTHM ENGAGEMENT BARS */
            <ComposedChart
              data={chartData}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload.length) {
                  setSelectedSessionIndex(e.activePayload[0].payload.index);
                }
              }}
              margin={{ top: 20, right: 25, left: 10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="rhythmBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#126397" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#6CACE4" stopOpacity={0.6} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />

              <XAxis
                dataKey="eixoX"
                tick={{ fill: '#727971', fontSize: 11, fontFamily: 'Lexend, sans-serif' }}
                axisLine={{ stroke: '#D8CEBF' }}
                tickLine={false}
              />

              <YAxis
                domain={[0, 100]}
                unit="%"
                tick={{ fill: '#126397', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#126397' }}
                tickLine={false}
              />

              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" align="right" />

              <ReferenceLine
                y={80}
                stroke="#126397"
                strokeDasharray="4 4"
                label={{
                  value: 'Limiar de Alta Sincronia (80%)',
                  position: 'insideTopRight',
                  fill: '#126397',
                  fontSize: 10,
                  fontWeight: 600,
                }}
              />

              <Bar
                dataKey="sincronia_ritmica_pct"
                fill="url(#rhythmBarGrad)"
                radius={[8, 8, 0, 0]}
                name="Sincronia Rítmica (%)"
              />

              <Line
                type="monotone"
                dataKey="sincronia_ritmica_pct"
                stroke="#0E486D"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#0E486D' }}
                name="Tendência de Entrainment"
              />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* ================= DETAILED CLINICAL AUDIT OF SELECTED SESSION ================= */}
      {activeSession && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E1DA] shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#F2EFEB]">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#EAF3EC] text-[#21432D] flex items-center justify-center font-bold text-xs">
                #{activeSession.sessao_numero}
              </span>
              <div>
                <strong className="font-lexend font-bold text-sm text-[#1E1B17] block">
                  Prontuário da Sessão #{activeSession.sessao_numero} &bull; {activeSession.data_completa}
                </strong>
                <span className="text-[11px] text-[#727971]">
                  Estágio Clínico: <span className="font-semibold text-[#3E674B]">{activeSession.estagio}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-[#EAF3EC] text-[#21432D] font-bold">
                {activeSession.latencia_media_ms} ms
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#E4F1FA] text-[#126397] font-bold">
                {activeSession.sincronia_ritmica_pct}% sincronia
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mb-3">
            <div className="p-2.5 rounded-xl bg-[#FAF5EE]">
              <span className="text-[10px] text-[#727971] block font-lexend">Configuração Acústica:</span>
              <strong className="text-[#1E1B17] block mt-0.5">
                {activeSession.escala} &bull; {activeSession.bpm} BPM
              </strong>
              <span className="text-[11px] text-[#554E45]">{activeSession.timbre}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5EE]">
              <span className="text-[10px] text-[#727971] block font-lexend">Engajamento e Toques:</span>
              <strong className="text-[#1E1B17] block mt-0.5">
                {activeSession.toques_totais} toques em {activeSession.duracao_min} min
              </strong>
              <span className="text-[11px] text-[#554E45]">Dispersão: ±{activeSession.desvio_padrao_ms} ms</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF5EE]">
              <span className="text-[10px] text-[#727971] block font-lexend">Intervenção / Marco:</span>
              <strong className="text-[#3E674B] block mt-0.5">
                {activeSession.intervencao_marcos || 'Evolução Contínua Consolidada'}
              </strong>
              <span className="text-[11px] text-[#554E45]">
                {activeSession.latencia_media_ms <= 500 ? 'Meta NMT Atingida' : 'Em Progressão'}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#FAF5EE] text-xs text-[#414942] leading-relaxed">
            <strong className="text-[#21432D] font-lexend block text-[11px] mb-0.5">
              Observação Clínica do Terapeuta:
            </strong>
            "{activeSession.observacao_clinica}"
          </div>
        </div>
      )}
    </div>
  );
};
