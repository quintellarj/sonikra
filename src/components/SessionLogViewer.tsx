import React, { useState, useMemo } from 'react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { SessionLogEvent, SessionLogCategory } from '../types/clinical.ts';
import {
  Clock,
  Sliders,
  Activity,
  AlertTriangle,
  Shield,
  Volume2,
  VolumeX,
  Search,
  Filter,
  Copy,
  Check,
  Download,
  Trash2,
  Sparkles,
  Layers,
  Music,
  ArrowRight,
} from 'lucide-react';

interface SessionLogViewerProps {
  standalone?: boolean;
  maxHeight?: string;
  onClose?: () => void;
}

export const SessionLogViewer: React.FC<SessionLogViewerProps> = ({
  standalone = false,
  maxHeight = 'max-h-[540px]',
  onClose,
}) => {
  const { sessionLogs, clearSessionLogs, activePatient, prescription, sessionData } = useClinical();

  const [selectedFilter, setSelectedFilter] = useState<'todos' | SessionLogCategory>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return sessionLogs.filter((log) => {
      // Category filter
      if (selectedFilter !== 'todos' && log.categoria !== selectedFilter) {
        return false;
      }
      // Text search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = log.titulo.toLowerCase().includes(query);
        const matchesDetails = log.detalhes.toLowerCase().includes(query);
        const matchesTime = log.tempoSessaoRelativo.includes(query);
        return matchesTitle || matchesDetails || matchesTime;
      }
      return true;
    });
  }, [sessionLogs, selectedFilter, searchQuery]);

  // Counts for tabs
  const counts = useMemo(() => {
    return {
      todos: sessionLogs.length,
      parametro: sessionLogs.filter((l) => l.categoria === 'parametro').length,
      latencia_toque: sessionLogs.filter((l) => l.categoria === 'latencia_toque').length,
      alerta_sensorial: sessionLogs.filter((l) => l.categoria === 'alerta_sensorial').length,
      salvaguarda: sessionLogs.filter((l) => l.categoria === 'salvaguarda').length,
    };
  }, [sessionLogs]);

  // Copy structured log to clipboard for therapist's prontuário
  const handleCopyForProntuario = () => {
    const header = `=== REGISTRO CRONOLÓGICO DE SESSÃO NMT • RESONARE ===\nPaciente: ${activePatient.nome} (${activePatient.prontuario})\nData: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}\nCadência Ativa: ${prescription.bpm} BPM | Escala: ${prescription.escala} | Timbre: ${prescription.timbre_global}\nLatência Média: ${sessionData.latencia_media_ms}ms (Redução: ${sessionData.reducao_latencia_percentual}%)\n\n--- EVENTOS REGISTRADOS EM TEMPO REAL ---`;

    const body = sessionLogs
      .map(
        (log) =>
          `[${log.tempoSessaoRelativo}] [${log.categoria.toUpperCase()}] ${log.titulo}\n  Detalhes: ${log.detalhes}`
      )
      .join('\n\n');

    navigator.clipboard.writeText(`${header}\n\n${body}`);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2400);
  };

  // Export CSV
  const handleExportCSV = () => {
    const csvRows = [
      ['Tempo_Relativo', 'Timestamp_ISO', 'Categoria', 'Tipo', 'Titulo', 'Detalhes', 'Latencia_ms', 'Offset_ms', 'Severidade'],
      ...sessionLogs.map((log) => [
        `"${log.tempoSessaoRelativo}"`,
        `"${new Date(log.timestamp).toISOString()}"`,
        `"${log.categoria}"`,
        `"${log.tipo}"`,
        `"${log.titulo.replace(/"/g, '""')}"`,
        `"${log.detalhes.replace(/"/g, '""')}"`,
        log.latenciaMs ?? '',
        log.offsetMs ?? '',
        `"${log.severidade}"`,
      ]),
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `log-sessao-${activePatient.id}-sessao14.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getEventIcon = (log: SessionLogEvent) => {
    switch (log.tipo) {
      case 'bpm':
        return <Clock className="w-3.5 h-3.5 text-[#126397]" />;
      case 'timbre':
        return <Music className="w-3.5 h-3.5 text-[#665493]" />;
      case 'escala':
        return <Layers className="w-3.5 h-3.5 text-[#21432D]" />;
      case 'toque':
        return <Activity className="w-3.5 h-3.5 text-[#3E674B]" />;
      case 'emergencia':
        return <VolumeX className="w-3.5 h-3.5 text-rose-700" />;
      case 'seguranca':
        return <Shield className="w-3.5 h-3.5 text-[#2E583A]" />;
      default:
        return <Sliders className="w-3.5 h-3.5 text-[#727971]" />;
    }
  };

  const getSeverityBadge = (severidade: SessionLogEvent['severidade']) => {
    switch (severidade) {
      case 'sucesso':
        return 'bg-[#E2F1E6] text-[#21432D] border-[#7CA787]/40';
      case 'aviso':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'alerta':
        return 'bg-rose-100 text-rose-900 border-rose-300';
      case 'info':
      default:
        return 'bg-[#EBF2F7] text-[#126397] border-[#6CACE4]/40';
    }
  };

  return (
    <div
      className={`bg-[#FAF5EE] rounded-[2.25rem] p-5 sm:p-7 border border-[#E8E1DA] tactile-card font-atkinson flex flex-col gap-4 ${
        standalone ? 'max-w-4xl mx-auto my-4 shadow-xl' : ''
      }`}
    >
      {/* Header with live pulse and utility buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E1DA]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#3E674B] text-white flex items-center justify-center shadow-md">
            <Activity className="w-5 h-5 text-[#A5D1AF]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-lexend font-bold text-lg text-[#1E1B17]">
                Log de Sessão em Tempo Real
              </h3>
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] text-[10px] font-lexend font-semibold border border-[#7CA787]/30">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Registro Ativo
              </span>
            </div>
            <p className="text-xs text-[#635F59]">
              Histórico cronológico de parâmetros (BPM, timbres, escalas) e telemetria de latência.
            </p>
          </div>
        </div>

        {/* Action Buttons: Copiar para Prontuário, Exportar CSV */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyForProntuario}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all shadow-xs ${
              copiedNotice
                ? 'bg-emerald-700 text-white'
                : 'bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] hover:bg-white'
            }`}
            title="Copiar resumo estruturado para o prontuário do paciente"
          >
            {copiedNotice ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5 text-[#3E674B]" />}
            <span>{copiedNotice ? 'Copiado!' : 'Copiar Prontuário'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] hover:bg-white transition-all shadow-xs"
            title="Baixar planilha CSV para auditoria"
          >
            <Download className="w-3.5 h-3.5 text-[#126397]" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold bg-[#3E674B] text-white hover:bg-[#34573F] transition-all ml-1"
            >
              Fechar
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs and Quick Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSelectedFilter('todos')}
            className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all ${
              selectedFilter === 'todos'
                ? 'bg-[#3E674B] text-white shadow-xs'
                : 'bg-[#F2EFEB] text-[#414942] hover:bg-[#EAE6E0]'
            }`}
          >
            Todos ({counts.todos})
          </button>

          <button
            onClick={() => setSelectedFilter('parametro')}
            className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all flex items-center gap-1.5 ${
              selectedFilter === 'parametro'
                ? 'bg-[#3E674B] text-white shadow-xs'
                : 'bg-[#F2EFEB] text-[#414942] hover:bg-[#EAE6E0]'
            }`}
          >
            <Sliders className="w-3 h-3 text-[#126397]" />
            <span>Parâmetros ({counts.parametro})</span>
          </button>

          <button
            onClick={() => setSelectedFilter('latencia_toque')}
            className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all flex items-center gap-1.5 ${
              selectedFilter === 'latencia_toque'
                ? 'bg-[#3E674B] text-white shadow-xs'
                : 'bg-[#F2EFEB] text-[#414942] hover:bg-[#EAE6E0]'
            }`}
          >
            <Activity className="w-3 h-3 text-[#3E674B]" />
            <span>Toques &amp; Latência ({counts.latencia_toque})</span>
          </button>

          <button
            onClick={() => setSelectedFilter('alerta_sensorial')}
            className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all flex items-center gap-1.5 ${
              selectedFilter === 'alerta_sensorial'
                ? 'bg-[#3E674B] text-white shadow-xs'
                : 'bg-[#F2EFEB] text-[#414942] hover:bg-[#EAE6E0]'
            }`}
          >
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            <span>Alertas ({counts.alerta_sensorial})</span>
          </button>

          <button
            onClick={() => setSelectedFilter('salvaguarda')}
            className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all flex items-center gap-1.5 ${
              selectedFilter === 'salvaguarda'
                ? 'bg-[#3E674B] text-white shadow-xs'
                : 'bg-[#F2EFEB] text-[#414942] hover:bg-[#EAE6E0]'
            }`}
          >
            <Shield className="w-3 h-3 text-[#2E583A]" />
            <span>Salvaguardas ({counts.salvaguarda})</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[200px] sm:max-w-xs w-full sm:w-auto">
          <Search className="w-3.5 h-3.5 text-[#727971] absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por evento, nota..."
            className="w-full bg-[#F2EFEB] border border-[#D8CEBF] rounded-xl py-1.5 pl-8 pr-3 text-xs text-[#2E2820] focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
          />
        </div>
      </div>

      {/* Chronological Timeline Container */}
      <div className={`overflow-y-auto ${maxHeight} pr-1 flex flex-col gap-2.5`}>
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center bg-[#F2EFEB] rounded-2xl border border-[#D8CEBF]">
            <Clock className="w-8 h-8 text-[#727971] mx-auto mb-2 opacity-50" />
            <p className="font-lexend font-semibold text-xs text-[#414942]">
              Nenhum evento corresponde ao filtro selecionado.
            </p>
            <span className="text-[11px] text-[#727971]">
              Os parâmetros modificados no prescritor e os toques do tablet serão registrados aqui
              automaticamente.
            </span>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const timeFormatted = new Date(log.timestamp).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });

            return (
              <div
                key={log.id}
                className="p-3.5 rounded-2xl bg-white border border-[#E0D9D1] hover:border-[#3E674B]/40 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-3 shadow-2xs group"
              >
                <div className="flex items-start gap-3">
                  {/* Category Icon */}
                  <div className="w-8 h-8 rounded-xl bg-[#F2EFEB] border border-[#E0D9D1] flex items-center justify-center flex-shrink-0 mt-0.5">
                    {getEventIcon(log)}
                  </div>

                  <div>
                    {/* Header info: relative session time + Title */}
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#F2EFEB] text-[#414942] border border-[#D8CEBF]">
                        [{log.tempoSessaoRelativo}]
                      </span>
                      <strong className="font-lexend text-xs font-bold text-[#1E1B17]">
                        {log.titulo}
                      </strong>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getSeverityBadge(
                          log.severidade
                        )}`}
                      >
                        {log.categoria.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    {/* Details */}
                    <p className="text-xs text-[#554E45] leading-relaxed font-atkinson">
                      {log.detalhes}
                    </p>

                    {/* Parametric Transition Pill if value changed */}
                    {log.valorAnterior !== undefined && log.valorNovo !== undefined && (
                      <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#FAF3EB] border border-[#D8CEBF] text-[11px] text-[#414942]">
                        <span className="font-medium text-[#727971]">{log.valorAnterior}</span>
                        <ArrowRight className="w-3 h-3 text-[#3E674B]" />
                        <span className="font-bold text-[#1E1B17]">{log.valorNovo}</span>
                      </div>
                    )}

                    {/* Telemetry latency pills if applicable */}
                    {log.latenciaMs !== undefined && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="px-2 py-0.5 rounded-md bg-[#EAF3EC] text-[#21432D] border border-[#7CA787]/30">
                          Latência: <strong>{log.latenciaMs}ms</strong>
                        </span>
                        {log.offsetMs !== undefined && (
                          <span className="px-2 py-0.5 rounded-md bg-[#FAF5EE] text-[#414942] border border-[#D8CEBF]">
                            Offset: {log.offsetMs > 0 ? `+${log.offsetMs}ms` : `${log.offsetMs}ms`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Wall Clock Time */}
                <div className="text-[10px] text-[#727971] font-mono self-end sm:self-auto flex-shrink-0">
                  {timeFormatted}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Summary & Clear Log Option */}
      <div className="pt-2 border-t border-[#E8E1DA] flex items-center justify-between text-xs text-[#727971]">
        <span>
          Total de <strong>{sessionLogs.length}</strong> eventos registrados nesta sessão
        </span>
        <button
          onClick={() => {
            if (window.confirm('Deseja limpar o histórico de eventos desta sessão?')) {
              clearSessionLogs();
            }
          }}
          className="flex items-center gap-1 text-[11px] text-[#727971] hover:text-rose-700 transition-colors"
        >
          <Trash2 className="w-3 h-3" />
          <span>Limpar Histórico</span>
        </button>
      </div>
    </div>
  );
};
