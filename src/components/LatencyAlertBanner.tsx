import React, { useState } from 'react';
import {
  AlertTriangle,
  Sliders,
  Check,
  X,
  Sparkles,
  Volume2,
  VolumeX,
  Clock,
  Activity,
  ArrowRight,
  RotateCcw,
  Zap,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useClinical } from '../context/ClinicalContext.tsx';

export const LatencyAlertBanner: React.FC = () => {
  const {
    activeLatencyAlert,
    alertHistory,
    dismissActiveAlert,
    triggerSimulatedAlert,
    applyAlertCountermeasure,
    criticalLatencyThresholdMs,
    setCriticalLatencyThresholdMs,
    audioAlertEnabled,
    setAudioAlertEnabled,
    prescription,
  } = useClinical();

  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const unresolvedCount = alertHistory.filter((a) => !a.resolvido).length;

  return (
    <div className="w-full flex flex-col gap-3">
      {/* ================= ACTIVE CRITICAL ALERT BANNER ================= */}
      {activeLatencyAlert && (
        <div className="w-full bg-[#FFF5F3] border-2 border-[#E05344] rounded-[1.75rem] p-5 shadow-lg relative overflow-hidden transition-all animate-fadeIn">
          {/* Subtle top indicator bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#E05344] via-[#F28C38] to-[#E05344] animate-pulse" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Left: Alert Icon & Diagnostic Summary */}
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#FFE4DF] border border-[#E05344]/40 flex items-center justify-center shrink-0 shadow-xs">
                <AlertTriangle className="w-6 h-6 text-[#C93B2B] animate-bounce" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-lexend font-bold text-xs uppercase tracking-wider text-[#C93B2B]">
                    Alerta Clínico de Latência Motora
                  </span>
                  <span className="text-[#C93B2B]/40">·</span>
                  <span className="text-xs text-[#7A3E35] font-mono">
                    {activeLatencyAlert.tempoSessaoRelativo} de sessão
                  </span>
                  <span className="text-[#C93B2B]/40">·</span>
                  <span className="text-xs text-[#7A3E35] font-semibold">
                    Toque: {activeLatencyAlert.pad_nome}
                  </span>
                  <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#FFE4DF] text-[#C93B2B] border border-[#E05344]/30 uppercase">
                    {activeLatencyAlert.severidade}
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-lexend font-bold text-xl text-[#2E1815]">
                    {activeLatencyAlert.latencia_ms} ms
                  </span>
                  <span className="text-xs font-semibold text-[#A63325]">
                    (+{activeLatencyAlert.excesso_ms} ms acima do limite crítico de {activeLatencyAlert.limite_critico_ms} ms)
                  </span>
                </div>

                <p className="text-xs text-[#5C322B] mt-1 leading-relaxed max-w-2xl">
                  {activeLatencyAlert.motivo_provavel}. Recomenda-se simplificação harmônica ou ajuste de cadência para evitar fadiga perceptiva.
                </p>
              </div>
            </div>

            {/* Right: Quick Action Counter-Measures */}
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
              {/* Option 1: 3-note simplified scale */}
              <button
                onClick={() => applyAlertCountermeasure('simplificar_escala_3_notas')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#163020] transition-all shadow-sm"
                title="Migrar para Pentatônica de 3 Notas (Alívio Cognitivo)"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#A7DBB2]" />
                <span>Pentatônica 3 Notas</span>
              </button>

              {/* Option 2: Reduce BPM */}
              <button
                onClick={() => applyAlertCountermeasure('reduzir_bpm')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E05344]/60 text-[#2E1815] text-xs font-lexend font-semibold hover:bg-[#FFF0ED] transition-all"
                title="Desacelerar andamento em -4 BPM"
              >
                <Zap className="w-3.5 h-3.5 text-[#C93B2B]" />
                <span>Desacelerar -4 BPM</span>
              </button>

              {/* Option 3: Sensory Pause */}
              <button
                onClick={() => applyAlertCountermeasure('pausa_sensorial')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#D8CEBF] text-[#413B34] text-xs font-lexend font-semibold hover:bg-[#F2EFEB] transition-all"
                title="Acionar pausa sensorial de áudio"
              >
                <Clock className="w-3.5 h-3.5 text-[#727971]" />
                <span>Pausa 20s</span>
              </button>

              {/* Dismiss / Acknowledge */}
              <button
                onClick={dismissActiveAlert}
                className="p-2 rounded-xl bg-white border border-[#E05344]/40 text-[#7A3E35] hover:bg-[#FFE4DF] transition-all"
                title="Dispensar alerta (ciente)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= COMPACT THRESHOLD MONITOR BAR ================= */}
      <div className="w-full bg-[#FAF5EE] border border-[#E8E1DA] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Current Threshold & Safety Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-lexend font-bold text-[#1E1B17]">
              Monitor de Latência em Tempo Real
            </span>
          </div>

          <span className="text-[#A59D94]">·</span>

          <div className="flex items-center gap-1.5 text-[#554E45]">
            <span>Limite Crítico Configurado:</span>
            <strong className="font-mono text-sm text-[#A03C26] bg-[#FFEAE6] px-2 py-0.5 rounded-md border border-[#F2B5A7]">
              {criticalLatencyThresholdMs} ms
            </strong>
          </div>

          <span className="text-[#A59D94]">·</span>

          <span className="text-[#727971]">
            {alertHistory.length === 0
              ? 'Nenhum bloqueio motor registrado'
              : `${alertHistory.length} eventos de alerta registrados na sessão`}
          </span>
        </div>

        {/* Right: Actions & Drawer Toggles */}
        <div className="flex items-center gap-2">
          {/* Audio Chime Toggle */}
          <button
            onClick={() => setAudioAlertEnabled(!audioAlertEnabled)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-lexend font-medium transition-all ${
              audioAlertEnabled
                ? 'bg-[#EAF3EC] border-[#7CA787] text-[#21432D]'
                : 'bg-white border-[#D8CEBF] text-[#727971]'
            }`}
            title={audioAlertEnabled ? 'Aviso sonoro suave ativado' : 'Aviso sonoro desativado'}
          >
            {audioAlertEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#3E674B]" />
                <span>Sinal Sonoro Ativo</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#727971]" />
                <span>Sinal Mudo</span>
              </>
            )}
          </button>

          {/* Test Trigger Button */}
          <button
            onClick={() => triggerSimulatedAlert(690)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-[#D8CEBF] text-[11px] font-lexend font-medium text-[#2E2820] hover:bg-[#FAF3EB] transition-all shadow-xs"
            title="Simular disparo de latência crítica de 690ms"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#A03C26]" />
            <span>Testar Disparo (690ms)</span>
          </button>

          {/* Configuration Drawer Toggle */}
          <button
            onClick={() => setShowConfigDrawer(!showConfigDrawer)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-lexend font-semibold transition-all ${
              showConfigDrawer
                ? 'bg-[#3E674B] text-white border-[#3E674B]'
                : 'bg-white border-[#D8CEBF] text-[#2E2820] hover:bg-[#F2EFEB]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Ajustar Limite Crítico</span>
            {showConfigDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* ================= CONFIGURATION DRAWER ================= */}
      {showConfigDrawer && (
        <div className="w-full bg-white rounded-2xl p-4 border border-[#E8E1DA] shadow-sm animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 mb-3 border-b border-[#E8E1DA]">
            <div>
              <h4 className="font-lexend font-bold text-sm text-[#1E1B17] flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#3E674B]" />
                Configuração do Limite Crítico de Latência Motora
              </h4>
              <p className="text-xs text-[#727971] mt-0.5">
                Define o tempo máximo de resposta tolerado antes do disparo automático de alertas visuais de sobrecarga sensorial ou hesitação.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#727971]">Limite Atual:</span>
              <span className="font-lexend font-bold text-lg text-[#A03C26] font-mono">
                {criticalLatencyThresholdMs} ms
              </span>
            </div>
          </div>

          {/* Stepper + Slider Control */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center mb-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-[#554E45]">
                <span>Faixa de Tolerância: 400ms (Rigoroso)</span>
                <span>850ms (Flexível)</span>
              </div>
              <input
                type="range"
                min="400"
                max="850"
                step="10"
                value={criticalLatencyThresholdMs}
                onChange={(e) => setCriticalLatencyThresholdMs(Number(e.target.value))}
                className="w-full h-2 bg-[#EAE6E0] rounded-lg appearance-none cursor-pointer accent-[#3E674B]"
              />
              <div className="flex items-center justify-between gap-2 mt-1">
                <button
                  onClick={() => setCriticalLatencyThresholdMs(criticalLatencyThresholdMs - 20)}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-mono font-bold text-[#2E2820] hover:bg-[#F2EFEB]"
                >
                  -20 ms
                </button>
                <button
                  onClick={() => setCriticalLatencyThresholdMs(criticalLatencyThresholdMs - 10)}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-mono font-bold text-[#2E2820] hover:bg-[#F2EFEB]"
                >
                  -10 ms
                </button>
                <span className="text-xs font-mono font-semibold text-[#1E1B17]">
                  {criticalLatencyThresholdMs} ms
                </span>
                <button
                  onClick={() => setCriticalLatencyThresholdMs(criticalLatencyThresholdMs + 10)}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-mono font-bold text-[#2E2820] hover:bg-[#F2EFEB]"
                >
                  +10 ms
                </button>
                <button
                  onClick={() => setCriticalLatencyThresholdMs(criticalLatencyThresholdMs + 20)}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-mono font-bold text-[#2E2820] hover:bg-[#F2EFEB]"
                >
                  +20 ms
                </button>
              </div>
            </div>

            {/* Presets by Support Level & Phase */}
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-lexend font-bold uppercase tracking-wider text-[#727971]">
                Limiares Recomendados por Perfil Clínico:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  {
                    label: 'Alerta Precoce (520ms)',
                    val: 520,
                    desc: 'Autonomia motora avançada',
                  },
                  {
                    label: 'Padrão NMT (580ms)',
                    val: 580,
                    desc: 'Recomendado para Lucas',
                  },
                  {
                    label: 'Tolerância Média (650ms)',
                    val: 650,
                    desc: 'Fase de consolidação',
                  },
                  {
                    label: 'Acomodação Basal (750ms)',
                    val: 750,
                    desc: 'Nível 3 ou início de intervenção',
                  },
                ].map((p) => {
                  const isActive = criticalLatencyThresholdMs === p.val;
                  return (
                    <button
                      key={p.val}
                      onClick={() => setCriticalLatencyThresholdMs(p.val)}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        isActive
                          ? 'bg-[#EAF3EC] border-[#7CA787] shadow-xs'
                          : 'bg-[#FAF5EE] border-[#E8E1DA] hover:bg-[#F2EFEB]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-xs font-lexend text-[#1E1B17]">{p.label}</strong>
                        {isActive && <Check className="w-3.5 h-3.5 text-[#3E674B]" />}
                      </div>
                      <span className="text-[10px] text-[#727971] block mt-0.5">{p.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
