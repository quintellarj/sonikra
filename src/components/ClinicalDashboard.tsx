import React, { useState } from 'react';
import { useClinical } from '../context/ClinicalContext.tsx';
import {
  Users,
  Search,
  Activity,
  Sliders,
  Sparkles,
  FileText,
  AlertTriangle,
  Volume2,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Check,
  RotateCcw,
  Zap,
  Play,
  Heart,
  ChevronDown,
  Info,
  TrendingDown,
  Download,
  FileDown,
  Maximize2,
  ShieldAlert,
  Lock,
  Unlock,
  Brain,
  Ear,
  School,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { canAccessPatientProntuario } from '../data/lgpdPatientsData.ts';
import { SessionLogViewer } from './SessionLogViewer.tsx';
import { MotorLatencyHistoryChart } from './MotorLatencyHistoryChart.tsx';
import { TenSessionsComparisonChart } from './TenSessionsComparisonChart.tsx';
import { TherapistNotificationCenter } from './TherapistNotificationCenter.tsx';
import { LatencyAlertBanner } from './LatencyAlertBanner.tsx';
import { ClinicalChartModal, ChartModalType } from './ClinicalChartModal.tsx';
import { patientHistoricalLatency } from '../data/patientHistory.ts';
import { exportClinicalReportToPdf } from '../utils/clinicalPdfExport.ts';

export const ClinicalDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    activePatient,
    setActivePatient,
    cohortPatients,
    prescription,
    updatePrescription,
    sessionData,
    caregiverLogs,
    therapistNotes,
    setTherapistNotes,
    clinicalReport,
    isGeneratingReport,
    generateAIReport,
    applyPrescriptionRecommendation,
    setActiveView,
    toggleEmergencyMute,
    emergencyMute,
    auditionPad,
    sessionLogs,
    criticalLatencyThresholdMs,
    activeLatencyAlert,
    alertHistory,
    triggerSimulatedAlert,
    addNotification,
    setIsSensoryProfileModalOpen,
    setIsAdvancedAiModalOpen,
    setIsSpecializedReportsModalOpen,
  } = useClinical();

  const historyCount = patientHistoricalLatency[activePatient.id]?.length || 14;
  const [selectedSupportLevel, setSelectedSupportLevel] = useState<string>('Todos');
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [historyViewTab, setHistoryViewTab] = useState<'10_sessoes' | 'todas_sessoes'>('10_sessoes');
  const [selectedModalChart, setSelectedModalChart] = useState<ChartModalType>(null);

  // Filtros Clínicos e de Conformidade LGPD
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCondition, setSelectedCondition] = useState<string>('Todas');
  const [onlyMyPatients, setOnlyMyPatients] = useState<boolean>(false);

  // Verificação Ética e Regulatória LGPD (Art. 11, II, 'a')
  const lgpdAccess = canAccessPatientProntuario(activePatient, currentUser);

  // Filtragem dinâmica da coorte de 30 pacientes
  const filteredPatients = cohortPatients.filter((p) => {
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const match =
        p.nome.toLowerCase().includes(q) ||
        (p.prontuario && p.prontuario.toLowerCase().includes(q)) ||
        (p.diagnostico_base && p.diagnostico_base.toLowerCase().includes(q));
      if (!match) return false;
    }
    if (selectedSupportLevel !== 'Todos' && p.nivel_suporte !== selectedSupportLevel) {
      return false;
    }
    if (selectedCondition !== 'Todas') {
      const cond = (p.diagnostico_base || '').toLowerCase();
      if (!cond.includes(selectedCondition.toLowerCase())) {
        return false;
      }
    }
    if (onlyMyPatients) {
      const check = canAccessPatientProntuario(p, currentUser);
      if (!check.allowed) return false;
    }
    return true;
  });

  const handleDownloadClinicalPdf = async () => {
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
          pressao_sonora_media_dba: sessionData.pressao_sonora_media_dba || 58,
        },
        telemetria_quantitativa: {
          latencia_motora_media_ms: sessionData.latencia_media_ms,
          latencia_basal_ms: sessionData.latencia_basal_ms,
          reducao_latencia_percentual: sessionData.reducao_latencia_percentual,
          desvio_padrao_latencia_ms: sessionData.desvio_padrao_latencia_ms,
          precisao_sincronia_percentual: sessionData.precisao_sincronia_percentual,
          offset_medio_ms: sessionData.offset_medio_ms,
          indice_sincronia_escore: sessionData.indice_sincronia_escore,
          aderencia_semanal_minutos: sessionData.aderencia_semanal_minutos,
        },
        analise_comportamental_e_clinica: {
          linguagem_afirmativa_neurodivergente: true,
          ganhos_autorregulacao: 'Excelente autorregulação motora e engajamento autônomo consistente.',
          evolucao_latencia_motora: `Redução da latência motora de ${sessionData.latencia_basal_ms}ms para ${sessionData.latencia_media_ms}ms (-${sessionData.reducao_latencia_percentual}%).`,
          nivel_engajamento: 'Aderência semanal de 96% frente à meta clínica.',
          sinais_sobrecarga_sensorial: {
            identificados: false,
            padrao_observado: 'Estabilidade atencional preservada durante toda a sessão.',
            gatilho_provavel: 'Sem gatilhos de sobrecarga com parâmetros acústicos atuais.',
          },
        },
        prescricao_musical_dinamica: {
          bpm_recomendado: prescription.bpm,
          escala_recomendada: prescription.escala,
          timbres_indicados: [prescription.timbre_global || 'Marimba Suave (Madeira)'],
          limiter_teto_dba: 65,
          envelope_ataque_ms: prescription.envelope_ataque_ms || 65,
          justificativa_nmt: 'Parâmetros ajustados para preservação sensorial e consolidação neuromotora bilateral.',
        },
        orientacoes_para_tutor_e_terapeuta: {
          orientacao_cuidador: 'Manter práticas sonoras acolhedoras e incentivar toques espontâneos no ambiente familiar.',
          parecer_terapeuta: therapistNotes.parecer || 'Evolução neuromotora consistente com ganhos progressivos de agilidade e resposta rítmica.',
        },
      };

      const res = await exportClinicalReportToPdf(report, activePatient, sessionData, prescription);
      setSaveSuccessNotice(`✓ Laudo Clínico PDF baixado com sucesso: ${res.filename}`);
      setTimeout(() => setSaveSuccessNotice(null), 6000);
    } catch (err) {
      console.error('Erro ao gerar laudo PDF:', err);
      setSaveSuccessNotice('Erro ao gerar o PDF do laudo. Tente novamente.');
      setTimeout(() => setSaveSuccessNotice(null), 3000);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Quick template selection handler
  const handleApplyTemplate = (bpm: number, scale: any, name: string) => {
    updatePrescription({
      bpm,
      escala: scale,
    });
    setSaveSuccessNotice(`Template "${name}" aplicado ao Tablet.`);
    setTimeout(() => setSaveSuccessNotice(null), 3000);
  };

  const handleAuditSession = () => {
    setSaveSuccessNotice('Sessão #14 assinada e auditada digitalmente conforme LGPD e NMT.');
    setTimeout(() => setSaveSuccessNotice(null), 3500);
  };

  const handleSyncTablet = () => {
    setSaveSuccessNotice('Prescrição sincronizada imediatamente com o Tablet Prado Sensorial!');
    addNotification({
      tipo: 'nova_sessao',
      titulo: 'Sessão Sincronizada no Tablet',
      mensagem: `Prescrição para ${activePatient.nome} atualizada: ${prescription.escala}, ${prescription.bpm} BPM com ${prescription.timbre_global}. Sessão #${sessionData.sessao_numero} pronta.`,
      pacienteNome: activePatient.nome,
      prontuario: activePatient.prontuario,
      prioridade: 'media',
      acaoLabel: 'Abrir Tablet',
      acaoView: 'prado',
    });
    setTimeout(() => setSaveSuccessNotice(null), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FFF8F1] text-[#1E1B17] flex flex-col font-atkinson">
      {/* Toast Notice */}
      {saveSuccessNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2D5A38] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#7CA787] animate-fade-in font-lexend text-xs">
          <CheckCircle2 className="w-5 h-5 text-[#A5D1AF]" />
          <span>{saveSuccessNotice}</span>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto p-3 sm:p-5 gap-5">
        {/* ================= LEFT SIDEBAR (COHORTS & PRONTUÁRIOS) ================= */}
        <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-4">
          {/* Cohort Header Card */}
          <div className="bg-[#FAF5EE] rounded-4xl p-5 border border-[#E8E1DA] tactile-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#7CA787]/20 flex items-center justify-center text-[#3E674B]">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                  Unidade de Neuro-reabilitação 4B
                </h3>
                <span className="text-[11px] text-[#727971] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Ativos: 18 Pacientes
                </span>
              </div>
            </div>

            {/* Cohort Selector */}
            <div className="relative">
              <select className="w-full appearance-none bg-[#F4EDE5] border border-[#D8CEBF] rounded-xl px-3 py-2 text-xs font-lexend font-medium text-[#2E2820] pr-8 focus:outline-none focus:ring-1 focus:ring-[#7CA787]">
                <option>Coorte 4B: Neurodesenvolvimento</option>
                <option>Coorte 2A: Integração Sensorial</option>
                <option>Coorte 1C: Estimulação Precoce</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#727971] absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            {/* Busca Rápida de Paciente */}
            <div className="relative mt-3">
              <Search className="w-3.5 h-3.5 text-[#727971] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nome, prontuário..."
                className="w-full bg-[#F4EDE5] border border-[#D8CEBF] rounded-xl pl-8 pr-3 py-1.5 text-xs font-lexend text-[#2E2820] placeholder-[#8A8276] focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
              />
            </div>

            {/* Filtro por Condição / Perfil Atendido */}
            <div className="mt-3">
              <label className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#727971] block mb-1">
                Condição Clínica Atendida
              </label>
              <select
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className="w-full bg-[#F4EDE5] border border-[#D8CEBF] rounded-xl px-2.5 py-1.5 text-[11px] font-lexend font-medium text-[#2E2820] focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
              >
                <option value="Todas">Todas as Condições (30 Pacientes)</option>
                <option value="TEA">TEA (Autismo)</option>
                <option value="Deficiência Intelectual">Deficiência Intelectual</option>
                <option value="Atraso Motor">Atraso Motor / Coordenação</option>
                <option value="Hipersensibilidade">Hipersensibilidade Auditiva</option>
                <option value="Síndrome de Down">Síndrome de Down</option>
                <option value="TDAH">TDAH / Desregulação Vagal</option>
              </select>
            </div>

            {/* Support Level Filters */}
            <div className="mt-3">
              <label className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#727971] block mb-1.5">
                Nível de Suporte (DSM-5)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {['Todos', 'Nível 1 (Leve)', 'Nível 2 (Moderado)', 'Nível 3 (Basal)'].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedSupportLevel(lvl)}
                    className={`px-2 py-1 rounded-xl text-[10px] font-lexend font-medium text-center transition-all ${
                      selectedSupportLevel === lvl
                        ? 'bg-[#7CA787] text-white shadow-sm font-semibold'
                        : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Filtro LGPD: Somente Meus Pacientes Vinculados */}
            <div className="mt-3 pt-2 border-t border-[#E8E1DA]">
              <label className="flex items-center gap-2 cursor-pointer text-[11px] font-lexend font-semibold text-[#21432D] bg-[#EAF3EC] p-2 rounded-xl border border-[#7CA787]/40 hover:bg-[#DEF0E2] transition-colors">
                <input
                  type="checkbox"
                  checked={onlyMyPatients}
                  onChange={(e) => setOnlyMyPatients(e.target.checked)}
                  className="rounded text-[#3E674B] focus:ring-[#7CA787]"
                />
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#3E674B]" />
                  Apenas Meus Pacientes (LGPD)
                </span>
              </label>
            </div>
          </div>

          {/* Active Patients in Cohort */}
          <div className="bg-[#FAF5EE] rounded-4xl p-5 border border-[#E8E1DA] tactile-card flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-lexend font-bold uppercase tracking-wider text-[#727971]">
                Pacientes Cadastrados
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D]">
                {filteredPatients.length} de {cohortPatients.length}
              </span>
            </div>

            <div className="flex flex-col gap-2 max-h-120 overflow-y-auto pr-1">
              {filteredPatients.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#4E554D] bg-[#F4EDE5] rounded-2xl border border-dashed border-[#D8CEBF] flex flex-col items-center gap-2.5">
                  <span className="font-lexend font-medium">Nenhum prontuário encontrado com os filtros atuais.</span>
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCondition('Todas');
                      setSelectedSupportLevel('Todos');
                      setOnlyMyPatients(false);
                    }}
                    className="px-3.5 py-1.5 bg-white border border-[#D8CEBF] hover:border-[#3E674B] rounded-xl text-xs font-lexend font-bold text-[#21432D] hover:bg-[#FAF5EE] transition-all cursor-pointer shadow-xs active:scale-95"
                  >
                    Limpar Filtros
                  </button>
                </div>
              ) : (
                filteredPatients.map((p) => {
                  const isSelected = p.id === activePatient.id;
                  const patientLgpd = canAccessPatientProntuario(p, currentUser);

                  return (
                    <div
                      key={p.id}
                      onClick={() => setActivePatient(p)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#EAF3EC] border-[#7CA787] shadow-sm'
                          : 'bg-[#FAF3EB] border-[#E8E1DA] hover:bg-[#F2EFEB]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-lexend text-xs font-bold ${
                              isSelected
                                ? 'bg-[#3E674B] text-white'
                                : 'bg-[#EAE6E0] text-[#635F59]'
                            }`}
                          >
                            {p.nome.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-lexend font-bold text-xs text-[#1E1B17]">
                                {p.nome}
                              </h4>
                              {patientLgpd.allowed ? (
                                <span title="Acesso autorizado ao prontuário">
                                  <Unlock className="w-3 h-3 text-emerald-600" />
                                </span>
                              ) : (
                                <span title="Prontuário sob sigilo ético LGPD">
                                  <Lock className="w-3 h-3 text-amber-700" />
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-[#727971] block">
                              {p.idade}a • {p.nivel_suporte}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-[9px] font-lexend font-semibold px-2 py-0.5 rounded-full ${
                            p.status === 'Em Sessão'
                              ? 'bg-[#3E674B] text-white animate-pulse'
                              : 'bg-[#EAE6E0] text-[#635F59]'
                          }`}
                        >
                          {p.status || 'Ativo'}
                        </span>
                      </div>

                      {/* Diagnóstico e Tag Sensorial */}
                      <div className="mt-2 pt-2 border-t border-[#E0D9D1]/50 flex items-center justify-between text-[10px] text-[#635F59]">
                        <span className="truncate max-w-42.5 text-[#3E674B] font-medium" title={p.diagnostico_base}>
                          {p.diagnostico_base}
                        </span>
                        <span className="font-mono text-[9px] bg-[#EAE6E0] px-1.5 py-0.2 rounded text-[#414942]">
                          {p.prontuario}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick NMT Templates */}
            <div className="mt-5 pt-4 border-t border-[#E8E1DA]">
              <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#727971] block mb-2">
                Templates NMT Rápidos
              </span>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => handleApplyTemplate(68, 'Pentatônica Maior', 'Causa e Efeito Melódico')}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F2EFEB] hover:bg-[#EAE6E0] text-xs font-lexend text-[#2E2820] text-left transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#3E674B]" />
                    Causa e Efeito Melódico
                  </span>
                  <span className="text-[10px] text-[#727971]">68 BPM</span>
                </button>

                <button
                  onClick={() => handleApplyTemplate(60, 'Dórico Suave', 'Atenção Auditiva Sustentada')}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F2EFEB] hover:bg-[#EAE6E0] text-xs font-lexend text-[#2E2820] text-left transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#126397]" />
                    Atenção Auditiva Sustentada
                  </span>
                  <span className="text-[10px] text-[#727971]">60 BPM</span>
                </button>

                <button
                  onClick={() => handleApplyTemplate(54, 'Tríade Fundamental', 'Regulação Tonal Noturna')}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F2EFEB] hover:bg-[#EAE6E0] text-xs font-lexend text-[#2E2820] text-left transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="w-3.5 h-3.5 text-[#665493]" />
                    Regulação Tonal Noturna
                  </span>
                  <span className="text-[10px] text-[#727971]">54 BPM</span>
                </button>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-4 pt-3 border-t border-[#E8E1DA] flex flex-col gap-2">
              <button
                onClick={() => setActiveView('prado')}
                className="w-full py-2.5 rounded-xl bg-[#3E674B] text-white font-lexend text-xs font-semibold flex items-center justify-center gap-2 shadow-sm hover:bg-[#34573F] transition-all"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Abrir Tablet do Paciente</span>
              </button>
            </div>
          </div>
        </aside>

        {/* ================= MAIN CLINICAL WORKSPACE ================= */}
        <main className="flex-1 flex flex-col gap-5">
          {/* Patient Header matching Screen 2 */}
          <div className="bg-[#FAF5EE] rounded-[2.25rem] p-5 sm:p-6 border border-[#E8E1DA] tactile-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#3E674B] text-white font-lexend font-bold text-xl flex items-center justify-center shadow-md shrink-0">
                {activePatient.nome.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-lexend font-bold text-xl sm:text-2xl text-[#1E1B17]">
                    {activePatient.nome}
                  </h1>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#EAE6E0] text-[#414942] font-semibold">
                    {activePatient.idade} anos
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] font-semibold border border-[#7CA787]/30">
                    {activePatient.nivel_suporte}
                  </span>
                  {activePatient.diagnostico_base && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E8F1FA] text-[#126397] font-semibold border border-[#B3D4F0]">
                      {activePatient.diagnostico_base}
                    </span>
                  )}
                  {/* Badge de Conformidade LGPD */}
                  {lgpdAccess.allowed ? (
                    <span
                      title={lgpdAccess.reason}
                      className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-300 flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      LGPD Conforme (Art. 11)
                    </span>
                  ) : (
                    <span
                      title={lgpdAccess.reason}
                      className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold border border-amber-300 flex items-center gap-1 animate-pulse"
                    >
                      <Lock className="w-3.5 h-3.5 text-amber-800" />
                      Sigilo Ético Restrito
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#635F59] mt-1.5 font-atkinson">
                  Protocolo Ativo:{' '}
                  <strong className="text-[#1E1B17]">{activePatient.protocolo_ativo}</strong> •
                  Terapeuta: <strong className="text-[#1E1B17]">{activePatient.terapeuta_responsavel}</strong> • Prontuário{' '}
                  <span className="font-mono text-[#414942] font-bold">{activePatient.prontuario}</span>
                </p>
                <p className="text-[11px] text-[#727971] mt-0.5">
                  Instituição: <strong className="text-[#3E674B]">{activePatient.instituicao_nome || 'Centro Clínico Resonare'}</strong> • 
                  RT Institucional: <strong>{activePatient.responsavel_tecnico?.nome || activePatient.responsavel_tecnico_nome || 'Dra. Gabriela Vasconcelos'} ({activePatient.responsavel_tecnico?.conselho || 'CRMT-SP 0842'})</strong>
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => {
                  if (!lgpdAccess.allowed) {
                    alert(`Acesso bloqueado por sigilo LGPD:\n${lgpdAccess.reason}`);
                    return;
                  }
                  setIsSensoryProfileModalOpen(true);
                }}
                disabled={!lgpdAccess.allowed}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-lexend font-bold transition-all shadow-sm ${
                  lgpdAccess.allowed
                    ? 'bg-[#EEE8F9] border border-[#B4A0E5] text-[#523E7E] hover:bg-[#E3D8F6]'
                    : 'bg-[#F2EFEB] text-[#8A8276] border border-[#D8CEBF] cursor-not-allowed opacity-60'
                }`}
                title="Avaliação Sensorial Estruturada integrada ao Prontuário (SSP e SPM - 7 Domínios Acústicos)"
              >
                <Ear className="w-3.5 h-3.5 text-[#665493]" />
                <span>Perfil Sensorial (SSP/SPM)</span>
              </button>

              <button
                onClick={() => {
                  if (!lgpdAccess.allowed) {
                    alert(`Acesso bloqueado por sigilo LGPD:\n${lgpdAccess.reason}`);
                    return;
                  }
                  setActiveView('neuro_assessment');
                }}
                disabled={!lgpdAccess.allowed}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-lexend font-bold transition-all shadow-sm ${
                  lgpdAccess.allowed
                    ? 'bg-[#E0EFFE] border border-[#93C5FD] text-[#1E40AF] hover:bg-[#BAE6FD]'
                    : 'bg-[#F2EFEB] text-[#8A8276] border border-[#D8CEBF] cursor-not-allowed opacity-60'
                }`}
                title="Bateria de Avaliação Neurofuncional Longitudinal: Entrainment Rítmico (Thaut RAS), Discriminação Tonal e IREM"
              >
                <Brain className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Neuroavaliação (Thaut RAS)</span>
              </button>

              <button
                onClick={() => {
                  if (!lgpdAccess.allowed) {
                    alert(`Acesso bloqueado por sigilo LGPD:\n${lgpdAccess.reason}`);
                    return;
                  }
                  setActiveView('modulation');
                }}
                disabled={!lgpdAccess.allowed}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all shadow-sm ${
                  lgpdAccess.allowed
                    ? 'bg-[#EAF3EC] border border-[#7CA787] text-[#21432D] hover:bg-[#D5EAD9]'
                    : 'bg-[#F2EFEB] text-[#8A8276] border border-[#D8CEBF] cursor-not-allowed opacity-60'
                }`}
                title={lgpdAccess.allowed ? 'Ajustar BPM, timbres, biofeedback e sequenciamento de fases' : 'Ação restrita a terapeutas cadastrados ou RT'}
              >
                <Sliders className="w-3.5 h-3.5 text-[#3E674B]" />
                <span>Modulação ao Vivo</span>
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById('motor-latency-history');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-white transition-all shadow-xs"
                title="Visualizar gráfico longitudinal com Recharts"
              >
                <TrendingDown className="w-3.5 h-3.5 text-[#3E674B]" />
                <span>Progresso (Recharts)</span>
              </button>

              <button
                onClick={() => {
                  if (!lgpdAccess.allowed) {
                    alert(`Acesso bloqueado por sigilo LGPD:\n${lgpdAccess.reason}`);
                    return;
                  }
                  setActiveView('session_log');
                }}
                disabled={!lgpdAccess.allowed}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-semibold transition-all shadow-xs ${
                  lgpdAccess.allowed
                    ? 'bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] hover:bg-white'
                    : 'bg-[#F2EFEB] text-[#8A8276] border border-[#D8CEBF] cursor-not-allowed opacity-60'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-[#3E674B]" />
                <span>Log da Sessão ({sessionLogs.length})</span>
              </button>

              <button
                onClick={handleDownloadClinicalPdf}
                disabled={isExportingPdf || !lgpdAccess.allowed}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all shadow-sm ${
                  lgpdAccess.allowed
                    ? 'bg-[#21432D] text-white hover:bg-[#183322] cursor-pointer'
                    : 'bg-[#8A8276] text-[#EAE6E0] cursor-not-allowed opacity-60'
                }`}
                title={lgpdAccess.allowed ? 'Gera e baixa o Laudo Clínico estruturado' : 'Acesso ao laudo bloqueado por LGPD'}
              >
                {isExportingPdf ? (
                  <RotateCcw className="w-3.5 h-3.5 animate-spin text-[#A5D1AF]" />
                ) : (
                  <FileDown className="w-3.5 h-3.5 text-[#A5D1AF]" />
                )}
                <span>{isExportingPdf ? 'Gerando...' : 'Baixar Laudo (PDF)'}</span>
              </button>

              <button
                onClick={() => {
                  if (!lgpdAccess.allowed) {
                    alert(`Acesso bloqueado por sigilo LGPD:\n${lgpdAccess.reason}`);
                    return;
                  }
                  setActiveView('report_schema');
                }}
                disabled={!lgpdAccess.allowed}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-semibold transition-all shadow-xs ${
                  lgpdAccess.allowed
                    ? 'bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] hover:bg-white cursor-pointer'
                    : 'bg-[#F2EFEB] text-[#8A8276] border border-[#D8CEBF] cursor-not-allowed opacity-60'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-[#3E674B]" />
                <span>Schema IA</span>
              </button>

              <button
                onClick={() => setActiveView('school_apae')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-white transition-all shadow-xs"
                title="Acessar Módulo Escolar e APAE: Painel do Professor de Apoio e Dashboard Institucional"
              >
                <School className="w-3.5 h-3.5 text-[#126397]" />
                <span>Escola/APAE</span>
              </button>

              <button
                onClick={() => setActiveView('research')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-white transition-all shadow-xs"
                title="Acessar Módulo de Pesquisa Clínica, Anonimização LGPD e Export FHIR/REDCap"
              >
                <Database className="w-3.5 h-3.5 text-[#665493]" />
                <span>Pesquisa FHIR</span>
              </button>

              <button
                onClick={() => setIsAdvancedAiModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#E2F1E6] border border-[#7CA787] text-[#21432D] text-xs font-lexend font-bold hover:bg-[#D5EAD9] transition-all shadow-xs"
                title="Abrir Módulo Avançado do Gemini Clinical NMT: Projeção de Metas, Regressão de Fatores e Transcrição Whisper"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#3E674B]" />
                <span>IA Preditiva &amp; Fatores</span>
              </button>

              <button
                onClick={() => setIsSpecializedReportsModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-white transition-all shadow-xs"
                title="Central de Laudos Periciais: Padrão ANS/Planos de Saúde, INSS/BPC (LOAS), Escolar AEE e CRAS/CREAS"
              >
                <FileText className="w-3.5 h-3.5 text-[#3E674B]" />
                <span>Laudos Periciais (ANS/INSS)</span>
              </button>

              {/* Notification Center in Therapist Portal */}
              <TherapistNotificationCenter />

              <button
                onClick={handleSyncTablet}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-semibold hover:bg-[#34573F] transition-all shadow-sm"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Prescrever Nova Sessão</span>
              </button>

              <button
                onClick={toggleEmergencyMute}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-semibold transition-all ${
                  emergencyMute
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-[#FFDAD6] text-[#93000A] hover:bg-[#FFC9C4] border border-[#FFB4AB]'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{emergencyMute ? 'Acústica Parada' : 'Emergência / Pausa'}</span>
              </button>
            </div>
          </div>

          {/* Banner de Salvaguarda de Sigilo LGPD */}
          {!lgpdAccess.allowed && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 text-amber-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm animate-fade-in">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
                  <Lock className="w-5 h-5 text-amber-900" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-lexend font-bold text-sm text-amber-950">
                      Salvaguarda Ética e Sigilo em Saúde (LGPD Art. 11, II, &quot;a&quot;)
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                      Acesso Restrito
                    </span>
                  </div>
                  <p className="text-xs text-amber-900 mt-1 leading-relaxed max-w-3xl">
                    {lgpdAccess.reason}.
                    Os dados sensíveis de prontuário, laudos e prescrições terapêuticas só podem ser visualizados e tratados pelos profissionais cadastrados para este paciente e pelo Responsável Técnico (RT) da instituição ({activePatient.responsavel_tecnico?.nome || activePatient.responsavel_tecnico_nome || 'Dra. Gabriela Vasconcelos'}, {activePatient.responsavel_tecnico?.conselho || 'CRMT-SP 0842'}).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end md:self-center">
                <span className="text-[11px] font-lexend font-semibold text-amber-800 bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-200">
                  Modo Somente Leitura
                </span>
              </div>
            </div>
          )}

          {/* 4 Summary Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {/* Card 1: Gatilhos Sensoriais & Perfil Estruturado */}
            <div
              onClick={() => setIsSensoryProfileModalOpen(true)}
              className="bg-[#FAF5EE] rounded-2xl p-4 border border-[#E8E1DA] tactile-card cursor-pointer hover:border-[#B4A0E5] transition-all group"
              title="Clique para visualizar o Perfil Sensorial Estruturado (SSP/SPM)"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2 text-rose-800 text-xs font-lexend font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Perfil Sensorial Estruturado</span>
                </div>
                <span className="text-[10px] font-lexend font-bold px-1.5 py-0.5 rounded bg-[#EEE8F9] text-[#665493] border border-[#B4A0E5]/30 group-hover:bg-[#665493] group-hover:text-white transition-colors">
                  SSP/SPM
                </span>
              </div>
              <p className="text-xs text-[#554E45] leading-relaxed">
                UCL: 68 dBA • Teto: 4.5kHz • Resposta: Melódica • Vibro: 40-80Hz
              </p>
              <span className="text-[10px] text-[#665493] font-semibold mt-1 inline-flex items-center gap-1 group-hover:underline">
                Ver 7 domínios acústicos &rarr;
              </span>
            </div>

            {/* Card 2: Trilha Prescrita */}
            <div className="bg-[#FAF5EE] rounded-2xl p-4 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center gap-2 text-[#3E674B] text-xs font-lexend font-bold mb-1.5">
                <Sliders className="w-4 h-4 text-[#3E674B]" />
                <span>Trilha Prescrita em Andamento</span>
              </div>
              <p className="text-xs text-[#554E45] leading-relaxed">
                Causa e Efeito Melódico ({prescription.escala}, {prescription.bpm} BPM)
              </p>
            </div>

            {/* Card 3: Registro da Família */}
            <div className="bg-[#FAF5EE] rounded-2xl p-4 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center gap-2 text-[#126397] text-xs font-lexend font-bold mb-1.5">
                <Heart className="w-4 h-4 text-[#126397]" />
                <span>Registro da Família (Cuidador)</span>
              </div>
              <p className="text-xs text-[#554E45] leading-relaxed">
                Marina M. (Mãe): &quot;Calmo &amp; Participativo&quot; há 3 horas
              </p>
            </div>

            {/* Card 4: Exposição Acústica */}
            <div className="bg-[#FAF5EE] rounded-2xl p-4 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2 text-[#665493] text-xs font-lexend font-bold">
                  <Volume2 className="w-4 h-4 text-[#665493]" />
                  <span>Exposição Acústica Segura</span>
                </div>
                <span className="text-[10px] text-[#727971]">18m / máx 25m</span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#554E45]">
                <span>Nível Sonoro Médio: {sessionData.pressao_sonora_media_dba} dBA</span>
                <span className="text-emerald-700 font-semibold text-[11px]">(Margem Segura)</span>
              </div>
            </div>
          </div>

          {/* ================= MONITOR & ALERTA VISUAL DE LATÊNCIA CRÍTICA ================= */}
          <div className="w-full mb-1">
            <LatencyAlertBanner />
          </div>

          {/* ================= 4 CORE METRIC CARDS ================= */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Panel 1: Latência Motora (Real-time chart) with Critical Threshold Alert state */}
            {(() => {
              const isAlertTriggered =
                activeLatencyAlert !== null ||
                sessionData.latencia_media_ms > criticalLatencyThresholdMs;

              return (
                <div
                  onClick={() => setSelectedModalChart('latencia')}
                  className={`rounded-4xl p-5 border-2 transition-all flex flex-col justify-between cursor-pointer hover:shadow-lg group relative ${
                    isAlertTriggered
                      ? 'bg-linear-to-b from-[#FFF5F3] to-[#FAF5EE] border-[#E05344] shadow-md ring-2 ring-[#E05344]/20 hover:border-[#C93B2B]'
                      : 'bg-[#FAF5EE] border-[#E8E1DA] hover:border-[#3E674B] tactile-card'
                  }`}
                  title="Clique para abrir visualização detalhada de Latência Motora em pop-up"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-lexend font-bold text-[#1E1B17] flex items-center gap-2">
                        {isAlertTriggered ? (
                          <AlertTriangle className="w-4 h-4 text-[#C93B2B] animate-pulse" />
                        ) : (
                          <Activity className="w-4 h-4 text-[#3E674B]" />
                        )}
                        Latência Motora
                      </span>

                      <div className="flex items-center gap-1.5">
                        {isAlertTriggered ? (
                          <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#FFE4DF] text-[#C93B2B] border border-[#E05344]/30 animate-pulse flex items-center gap-1">
                            Alerta: &gt; {criticalLatencyThresholdMs}ms
                          </span>
                        ) : (
                          <span className="text-[11px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D]">
                            -{sessionData.reducao_latencia_percentual}%
                          </span>
                        )}
                        <span
                          className="p-1 rounded-lg bg-white/70 text-[#727971] group-hover:text-[#3E674B] group-hover:bg-[#E2F1E6] transition-colors"
                          title="Ampliar gráfico"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#727971] mb-3">
                      Tempo de resposta tátil ao estímulo harmônico.
                    </p>

                    {/* Big Metric Display */}
                    <div className="flex items-baseline gap-3 mb-2">
                      <span
                        className={`font-lexend font-bold text-3xl ${
                          isAlertTriggered ? 'text-[#C93B2B]' : 'text-[#1E1B17]'
                        }`}
                      >
                        {sessionData.latencia_media_ms}
                      </span>
                      <span className="text-xs text-[#635F59] font-medium">ms atuais</span>
                      <span className="text-xs text-[#727971] ml-auto">
                        Lim. Crítico: {criticalLatencyThresholdMs}ms
                      </span>
                    </div>

                    {/* Live Real-time Latency SVG Sparkline */}
                    <div className="w-full h-24 bg-[#F2EFEB] group-hover:bg-[#EAE6E0]/60 rounded-xl p-2 relative overflow-hidden flex items-end transition-colors">
                      {/* Target line: Meta 500ms */}
                      <div className="absolute top-6 left-0 right-0 border-b border-dashed border-[#727971]/40 flex justify-end pr-2 pointer-events-none">
                        <span className="text-[9px] text-[#727971] -mt-3.5">Meta: 500ms</span>
                      </div>

                      {/* Critical Threshold line */}
                      <div
                        className="absolute left-0 right-0 border-b border-dashed border-[#E05344]/70 flex justify-start pl-2 pointer-events-none"
                        style={{
                          bottom: `${Math.max(12, Math.min(82, ((850 - criticalLatencyThresholdMs) / 550) * 100))}%`,
                        }}
                      >
                        <span className="text-[9px] text-[#C93B2B] font-mono font-bold -mb-3 bg-white/80 px-1 rounded-xs">
                          Crítico {criticalLatencyThresholdMs}ms
                        </span>
                      </div>

                      <svg className="w-full h-20 overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 50">
                        <polyline
                          fill="none"
                          stroke={isAlertTriggered ? '#C93B2B' : '#3E674B'}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={sessionData.pontos_telemetria
                            .map((pt, idx, arr) => {
                              const x = (idx / Math.max(arr.length - 1, 1)) * 100;
                              const y = Math.max(5, Math.min(45, 50 - ((850 - pt.latencia_ms) / 550) * 40));
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
                        {/* Live pulse dot on the latest touch */}
                        {sessionData.pontos_telemetria.length > 0 && (() => {
                          const lastPt = sessionData.pontos_telemetria[sessionData.pontos_telemetria.length - 1];
                          const isBreached = lastPt.latencia_ms > criticalLatencyThresholdMs;
                          const yPos = Math.max(5, Math.min(45, 50 - ((850 - lastPt.latencia_ms) / 550) * 40));
                          return (
                            <circle
                              cx="100"
                              cy={yPos}
                              r={isBreached ? 4.5 : 3.5}
                              fill={isBreached ? '#E05344' : '#3E674B'}
                              className="animate-ping"
                            />
                          );
                        })()}
                      </svg>

                      {/* Hover Overlay Badge */}
                      <div className="absolute inset-0 bg-[#3E674B]/0 group-hover:bg-[#3E674B]/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none rounded-xl">
                        <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-white/95 text-[#3E674B] shadow-xs flex items-center gap-1 border border-[#3E674B]/20">
                          <Maximize2 className="w-3 h-3" />
                          Clique para Ampliar Análise
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#E8E1DA] flex items-center justify-between text-[11px] text-[#554E45]">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const el = document.getElementById('motor-latency-history');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex items-center gap-1.5 text-[#3E674B] font-lexend font-bold hover:underline"
                      title="Rolar até o gráfico de evolução histórica multissessões"
                    >
                      <TrendingDown className="w-3.5 h-3.5" />
                      <span>Histórico Recharts ({historyCount} sessões)</span>
                    </button>
                    <span className="font-mono font-semibold text-[#1E1B17]">σ = ±28ms</span>
                  </div>
                </div>
              );
            })()}

            {/* Panel 2: Precisão Rítmica & Scatter Window */}
            <div
              onClick={() => setSelectedModalChart('ritmo')}
              className="bg-[#FAF5EE] rounded-4xl p-5 border border-[#E8E1DA] hover:border-[#126397] tactile-card flex flex-col justify-between cursor-pointer hover:shadow-lg transition-all group relative"
              title="Clique para abrir visualização detalhada de Precisão Rítmica em pop-up"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-lexend font-bold text-[#1E1B17] flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#126397]" />
                    Precisão Rítmica
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#E4F1FA] text-[#126397]">
                      {sessionData.precisao_sincronia_percentual}% no Compasso
                    </span>
                    <span
                      className="p-1 rounded-lg bg-white/70 text-[#727971] group-hover:text-[#126397] group-hover:bg-[#E4F1FA] transition-colors"
                      title="Ampliar gráfico"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-[#727971] mb-3">
                  Desvio de sincronia tátil em relação ao pulso metronômico de {prescription.bpm} BPM.
                </p>

                {/* Big Metric Display */}
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="font-lexend font-bold text-3xl text-[#1E1B17]">
                    ±{sessionData.offset_medio_ms}
                  </span>
                  <span className="text-xs text-[#635F59] font-medium">ms offset médio</span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-semibold ml-auto">
                    Janela Segura
                  </span>
                </div>

                {/* Visual Scatter Window ([-150ms Antecipação | 0ms Ideal Metrônomo | +50ms Atraso]) */}
                <div className="w-full h-24 bg-[#F2EFEB] group-hover:bg-[#EAE6E0]/60 rounded-xl p-3 flex flex-col justify-center relative transition-colors">
                  {/* Central Axis */}
                  <div className="w-full h-0.5 bg-[#D8CEBF] relative flex items-center justify-center">
                    {/* Ideal Zero line */}
                    <div className="w-0.5 h-6 bg-[#126397] absolute top-1/2 -translate-y-1/2"></div>
                    <span className="absolute -top-4 text-[9px] font-mono text-[#126397] font-semibold">
                      0ms (Ideal Metrônomo)
                    </span>

                    {/* Safe Target Zone Window (-150ms to +50ms) */}
                    <div className="absolute h-8 bg-sky-200/50 rounded-lg border border-sky-400/40 left-[15%] right-[25%] pointer-events-none"></div>

                    {/* Scatter dots representing recent taps */}
                    {sessionData.pontos_telemetria.slice(-10).map((pt, i) => {
                      const normalizedPos = Math.max(10, Math.min(90, 50 + (pt.offset_ritmico_ms / 150) * 40));
                      return (
                        <div
                          key={pt.id || i}
                          className="absolute w-2.5 h-2.5 rounded-full bg-[#126397] border border-white shadow-xs"
                          style={{
                            left: `${normalizedPos}%`,
                            top: `${Math.sin(i * 1.5) * 8}px`,
                          }}
                          title={`Offset: ${pt.offset_ritmico_ms}ms`}
                        />
                      );
                    })}
                  </div>

                  {/* Window boundary labels */}
                  <div className="flex justify-between text-[9px] text-[#727971] mt-5">
                    <span>-150ms (Antecipação)</span>
                    <span className="text-[#126397] font-semibold">Janela +150ms</span>
                    <span>+50ms (Atraso)</span>
                  </div>

                  {/* Hover Overlay Badge */}
                  <div className="absolute inset-0 bg-[#126397]/0 group-hover:bg-[#126397]/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none rounded-xl">
                    <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-white/95 text-[#126397] shadow-xs flex items-center gap-1 border border-[#126397]/20">
                      <Maximize2 className="w-3 h-3" />
                      Clique para Ampliar Análise
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-[#E8E1DA] flex items-center justify-between text-[11px] text-[#554E45]">
                <span>Índice de Sincronia:</span>
                <span className="font-lexend font-bold text-[#126397]">
                  {sessionData.indice_sincronia_escore}/10 • Estabilidade Cadência
                </span>
              </div>
            </div>

            {/* Panel 3: Engajamento Semanal */}
            <div
              onClick={() => setSelectedModalChart('engajamento')}
              className="bg-[#FAF5EE] rounded-4xl p-5 border border-[#E8E1DA] hover:border-[#665493] tactile-card flex flex-col justify-between cursor-pointer hover:shadow-lg transition-all group relative"
              title="Clique para abrir visualização detalhada de Engajamento Semanal em pop-up"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-lexend font-bold text-[#1E1B17] flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#665493]" />
                    Engajamento Semanal
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#EEE8F9] text-[#665493]">
                      96% Aderência
                    </span>
                    <span
                      className="p-1 rounded-lg bg-white/70 text-[#727971] group-hover:text-[#665493] group-hover:bg-[#EEE8F9] transition-colors"
                      title="Ampliar gráfico"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-[#727971] mb-3">
                  Comparativo minutos planejados vs executados na semana atual.
                </p>

                {/* Big Metric Display */}
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="font-lexend font-bold text-3xl text-[#1E1B17]">
                    {sessionData.aderencia_semanal_minutos}
                  </span>
                  <span className="text-xs text-[#635F59] font-medium">min totais</span>
                  <span className="text-xs text-[#727971] ml-auto">Meta: 50 min/sem</span>
                </div>

                {/* Bar Chart Seg..Dom */}
                <div className="w-full h-24 bg-[#F2EFEB] group-hover:bg-[#EAE6E0]/60 rounded-xl p-3 flex items-end justify-between gap-1.5 relative transition-colors">
                  {[
                    { dia: 'Seg', min: 8, height: '65%' },
                    { dia: 'Ter', min: 7, height: '55%' },
                    { dia: 'Qua', min: 9, height: '75%' },
                    { dia: 'Qui', min: 6, height: '48%' },
                    { dia: 'Sex', min: 10, height: '85%', hoje: true },
                    { dia: 'Sáb', min: 4, height: '35%' },
                    { dia: 'Dom', min: 4, height: '35%' },
                  ].map((d) => (
                    <div key={d.dia} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full bg-[#E0D9D1] rounded-t-md h-16 flex items-end">
                        <div
                          className={`w-full rounded-t-md transition-all ${
                            d.hoje ? 'bg-[#3E674B]' : 'bg-[#7CA787]/70'
                          }`}
                          style={{ height: d.height }}
                        />
                      </div>
                      <span
                        className={`text-[9px] font-lexend ${
                          d.hoje ? 'font-bold text-[#3E674B]' : 'text-[#727971]'
                        }`}
                      >
                        {d.dia}
                      </span>
                    </div>
                  ))}

                  {/* Hover Overlay Badge */}
                  <div className="absolute inset-0 bg-[#665493]/0 group-hover:bg-[#665493]/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none rounded-xl">
                    <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-white/95 text-[#665493] shadow-xs flex items-center gap-1 border border-[#665493]/20">
                      <Maximize2 className="w-3 h-3" />
                      Clique para Ampliar Análise
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-[#E8E1DA] flex items-center justify-between text-[11px] text-[#554E45]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#3E674B]"></span>
                  <span>Ativo</span>
                  <span className="w-2 h-2 rounded-full bg-[#665493] ml-1"></span>
                  <span>Escuta</span>
                </div>
                <span className="font-semibold text-[#1E1B17]">Sustentado: 14m</span>
              </div>
            </div>

            {/* Panel 4: Gemini Clinical NMT (Automated Telemetry Synthesis) */}
            <div className="bg-linear-to-br from-[#F5F1FA] to-[#FAF5EE] rounded-4xl p-5 border-2 border-[#B4A0E5]/40 tactile-card flex flex-col justify-between relative shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-lexend font-bold text-[#483570] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#665493]" />
                    Gemini Clinical NMT
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#EEE8F9] text-[#665493] border border-[#B4A0E5]/30">
                    Conf: 94.2%
                  </span>
                </div>

                <h3 className="font-lexend font-bold text-sm text-[#1E1B17] mb-2">
                  Síntese de Telemetria Automatizada
                </h3>

                {/* AI Insights & Observations */}
                <div className="space-y-2 text-xs text-[#3E3831] leading-relaxed">
                  <div className="p-2.5 rounded-xl bg-white/70 border border-[#B4A0E5]/20">
                    <strong className="text-[#3E674B] block font-lexend text-[11px] mb-0.5">
                      Padrão de Resposta:
                    </strong>
                    {clinicalReport?.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial
                      .padrao_observado ||
                      'Fadiga sensorial identificada aos 4 min e 30 s com timbres ricos em sobretons. Lucas responde 2,3x melhor a escalas pentatônicas com decaimento prolongado.'}
                  </div>

                  <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200/60">
                    <strong className="text-rose-800 font-lexend text-[11px] mb-0.5 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-rose-600" /> Anomalia Detectada:
                    </strong>
                    {clinicalReport?.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial
                      .gatilho_provavel ||
                      'Sobrecarga de transientes agudos observada no bloco de 72 BPM com dispersão de foco.'}
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#E8F3EA]/70 border border-[#7CA787]/30">
                    <strong className="text-[#21432D] block font-lexend text-[11px] mb-0.5">
                      Recomendação Terapêutica:
                    </strong>
                    {clinicalReport?.prescricao_musical_dinamica.justificativa_nmt ||
                      'Migrar para Modo Dórico em 62 BPM com timbre de Marimba Suave e envelope de amplitude amortecido.'}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-[#B4A0E5]/20 flex flex-col gap-2">
                <button
                  onClick={applyPrescriptionRecommendation}
                  className="w-full py-2 px-3 rounded-xl bg-[#665493] text-white font-lexend text-xs font-semibold hover:bg-[#53437B] transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Aplicar Recomendação na Prescrição</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={generateAIReport}
                    disabled={isGeneratingReport}
                    className="flex-1 py-1.5 px-2 rounded-xl bg-[#EEE8F9] hover:bg-[#E3DAF4] text-[#483570] font-lexend text-[11px] font-semibold transition-all flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw
                      className={`w-3 h-3 ${isGeneratingReport ? 'animate-spin' : ''}`}
                    />
                    <span>{isGeneratingReport ? 'Analisando...' : 'Reavaliar com IA'}</span>
                  </button>

                  <button
                    onClick={() => setActiveView('report_schema')}
                    className="py-1.5 px-3 rounded-xl bg-white border border-[#D8CEBF] text-[#2E2820] font-lexend text-[11px] font-semibold hover:bg-[#FAF5EE] transition-all"
                  >
                    Schema JSON
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ================= EVOLUÇÃO HISTÓRICA & COMPARATIVO (RECHARTS) ================= */}
          <div id="motor-latency-history" className="w-full scroll-mt-24 space-y-4">
            {/* View Selector Tabs for Therapist */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-[#F2EFEB] rounded-2xl border border-[#E0D9D1]">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setHistoryViewTab('10_sessoes')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all cursor-pointer ${
                    historyViewTab === '10_sessoes'
                      ? 'bg-[#3E674B] text-white shadow-sm'
                      : 'text-[#554E45] hover:text-[#1E1B17] hover:bg-white/60'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Comparativo: Últimas 10 Sessões (Latência vs Engajamento Rítmico)</span>
                </button>

                <button
                  onClick={() => setHistoryViewTab('todas_sessoes')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all cursor-pointer ${
                    historyViewTab === 'todas_sessoes'
                      ? 'bg-[#3E674B] text-white shadow-sm'
                      : 'text-[#554E45] hover:text-[#1E1B17] hover:bg-white/60'
                  }`}
                >
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span>Histórico Geral Longitudinal (Todas as Sessões)</span>
                </button>
              </div>

              <span className="text-[11px] text-[#727971] pr-2 hidden md:inline">
                Visualização Gráfica Vetorial com Recharts &bull; NMT Standard
              </span>
            </div>

            {historyViewTab === '10_sessoes' ? (
              <TenSessionsComparisonChart />
            ) : (
              <MotorLatencyHistoryChart />
            )}
          </div>

          {/* ================= LOG DE SESSÃO EM TEMPO REAL ================= */}
          <div className="w-full">
            <SessionLogViewer maxHeight="max-h-[380px]" />
          </div>

          {/* ================= BOTTOM WORKSPACE (AVALIAÇÃO & PRESCRITOR) ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* LEFT: Avaliação Longitudinal da Sessão (Sessão #14 • Hoje) */}
            <div className="bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#3E674B]" />
                      Avaliação Longitudinal da Sessão
                    </h3>
                    <span className="text-xs text-[#727971]">
                      Escalas Likert e Parecer Clínico Neuromusical
                    </span>
                  </div>
                  <span className="text-xs font-lexend font-bold px-3 py-1 rounded-full bg-[#EAE6E0] text-[#414942]">
                    Sessão #14 • Hoje
                  </span>
                </div>

                {/* Likert Scale 1: Atenção Sustentada & Foco */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      Atenção Sustentada &amp; Foco
                    </span>
                    <span className="text-[11px] text-[#3E674B] font-semibold">
                      (Tempo em tarefa musical) Nível 4 - Alta Consistência
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[
                      { val: 1, label: '1. Disperso' },
                      { val: 2, label: '2. Flutuante' },
                      { val: 3, label: '3. Moderado' },
                      { val: 4, label: '4. Estável' },
                      { val: 5, label: '5. Ótimo' },
                    ].map((item) => (
                      <button
                        key={item.val}
                        onClick={() =>
                          setTherapistNotes((prev) => ({ ...prev, atencao: item.val }))
                        }
                        className={`py-2 px-1 text-[11px] font-lexend rounded-xl transition-all ${
                          therapistNotes.atencao === item.val
                            ? 'bg-[#3E674B] text-white font-bold shadow-sm'
                            : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Likert Scale 2: Regulação Emocional & Humor */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      Regulação Emocional &amp; Humor
                    </span>
                    <span className="text-[11px] text-[#665493] font-semibold">
                      (Ausência de estressores) Nível 4 - Calmo e Cooperativo
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[
                      { val: 1, label: '1. Agitado' },
                      { val: 2, label: '2. Tenso' },
                      { val: 3, label: '3. Neutro' },
                      { val: 4, label: '4. Calmo' },
                      { val: 5, label: '5. Radiante' },
                    ].map((item) => (
                      <button
                        key={item.val}
                        onClick={() =>
                          setTherapistNotes((prev) => ({ ...prev, regulacao: item.val }))
                        }
                        className={`py-2 px-1 text-[11px] font-lexend rounded-xl transition-all ${
                          therapistNotes.regulacao === item.val
                            ? 'bg-[#665493] text-white font-bold shadow-sm'
                            : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Likert Scale 3: Previsibilidade e Controle Motor */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      Previsibilidade e Controle Motor
                    </span>
                    <span className="text-[11px] text-[#126397] font-semibold">
                      (Coordenação visuo-motora) Nível 3 - Coordenação Funcional
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[
                      { val: 1, label: '1. Hesitante' },
                      { val: 2, label: '2. Instável' },
                      { val: 3, label: '3. Funcional' },
                      { val: 4, label: '4. Fluído' },
                      { val: 5, label: '5. Automatizado' },
                    ].map((item) => (
                      <button
                        key={item.val}
                        onClick={() =>
                          setTherapistNotes((prev) => ({ ...prev, controleMotor: item.val }))
                        }
                        className={`py-2 px-1 text-[11px] font-lexend rounded-xl transition-all ${
                          therapistNotes.controleMotor === item.val
                            ? 'bg-[#126397] text-white font-bold shadow-sm'
                            : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Parecer Qualitativo do Terapeuta com LGPD Protection */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-lexend font-bold text-[#1E1B17]">
                      Parecer Qualitativo do Terapeuta
                    </label>
                    <span className="text-[10px] text-[#727971]">
                      {lgpdAccess.allowed ? 'Cruzado com relato da família' : 'Sob sigilo médico-terapêutico'}
                    </span>
                  </div>
                  {lgpdAccess.allowed ? (
                    <textarea
                      rows={3}
                      value={therapistNotes.parecer}
                      onChange={(e) =>
                        setTherapistNotes((prev) => ({ ...prev, parecer: e.target.value }))
                      }
                      className="w-full bg-[#F2EFEB] border border-[#D8CEBF] rounded-2xl p-3 text-xs text-[#2E2820] leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
                    />
                  ) : (
                    <div className="w-full bg-[#F5EDE0] border border-[#E0D0BE] rounded-2xl p-3 text-xs text-[#8A7561] flex items-center justify-between">
                      <span className="font-mono text-sm tracking-widest text-[#B39D82]">
                        ••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••
                      </span>
                      <span className="text-[11px] font-semibold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300 ml-2">
                        🔒 Sigilo LGPD Ativo
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-[#E8E1DA] flex items-center justify-end gap-3">
                <button
                  onClick={() => {
                    if (!lgpdAccess.allowed) return;
                    setSaveSuccessNotice('Rascunho salvo com sucesso.');
                    setTimeout(() => setSaveSuccessNotice(null), 2500);
                  }}
                  disabled={!lgpdAccess.allowed}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    lgpdAccess.allowed
                      ? 'bg-[#FAF3EB] border-[#D8CEBF] text-[#2E2820] hover:bg-[#F2EFEB] font-lexend'
                      : 'bg-[#F2EFEB] border-[#D8CEBF] text-[#8A8276] cursor-not-allowed opacity-60'
                  }`}
                >
                  Salvar Rascunho
                </button>

                <button
                  onClick={() => {
                    if (!lgpdAccess.allowed) {
                      alert(`Ação não autorizada pela LGPD:\n${lgpdAccess.reason}`);
                      return;
                    }
                    handleAuditSession();
                  }}
                  disabled={!lgpdAccess.allowed}
                  className={`px-5 py-2.5 rounded-xl font-lexend text-xs font-semibold shadow-sm flex items-center gap-2 transition-all ${
                    lgpdAccess.allowed
                      ? 'bg-[#3E674B] text-white hover:bg-[#34573F]'
                      : 'bg-[#8A8276] text-[#EAE6E0] cursor-not-allowed opacity-60'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{lgpdAccess.allowed ? 'Assinar & Auditar Sessão' : 'Assinatura Bloqueada (LGPD)'}</span>
                </button>
              </div>
            </div>

            {/* RIGHT: Prescritor Dinâmico de Trilha Acústica (Tablet Pareado) */}
            <div className="bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-[#3E674B]" />
                      Prescritor Dinâmico de Trilha Acústica
                    </h3>
                    <span className="text-xs text-[#727971]">
                      Sincronização Direta com o Tablet Sensorial de Lucas
                    </span>
                  </div>
                  <span className="text-xs font-lexend font-bold px-3 py-1 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Tablet Pareado
                  </span>
                </div>

                {/* 1. Escala Terapêutica & Carga Cognitiva */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-lexend font-bold text-[#1E1B17]">
                      1. Escala Terapêutica &amp; Carga Cognitiva
                    </label>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF2F7] text-[#126397]">
                      {prescription.numero_notas === 3 ? '3 Notas Ativas (Alívio)' : '5 Notas Ativas'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      onClick={() =>
                        updatePrescription({
                          escala: 'Pentatônica Simplificada (3 Notas)',
                          numero_notas: 3,
                        })
                      }
                      className={`p-2.5 rounded-2xl text-left border-2 transition-all ${
                        prescription.escala === 'Pentatônica Simplificada (3 Notas)'
                          ? 'bg-[#EAF3EC] border-[#3E674B] text-[#21432D] shadow-sm font-semibold'
                          : 'bg-[#F2EFEB] text-[#2E2820] border-[#E0D9D1] hover:bg-[#EAE6E0]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <strong className="font-lexend text-xs block">⭐ Pentatônica (3 Notas)</strong>
                        <span className="text-[9px] px-1.5 py-0.2 bg-[#3E674B] text-white rounded font-bold">
                          Baixa Carga
                        </span>
                      </div>
                      <span className="text-[10px] text-[#727971] block mt-1">
                        C4, E4, G4 &bull; Redução imediata de dispersão
                      </span>
                    </button>

                    <button
                      onClick={() =>
                        updatePrescription({
                          escala: 'Pentatônica Maior',
                          numero_notas: 5,
                        })
                      }
                      className={`p-2.5 rounded-2xl text-left border transition-all ${
                        prescription.escala === 'Pentatônica Maior'
                          ? 'bg-[#7CA787] text-white border-[#3E674B] shadow-sm font-semibold'
                          : 'bg-[#F2EFEB] text-[#2E2820] border-[#E0D9D1] hover:bg-[#EAE6E0]'
                      }`}
                    >
                      <strong className="font-lexend text-xs block">Pentatônica Maior</strong>
                      <span
                        className={`text-[10px] block mt-0.5 ${
                          prescription.escala === 'Pentatônica Maior' ? 'text-white/80' : 'text-[#727971]'
                        }`}
                      >
                        5 Notas &bull; Exploração motora livre
                      </span>
                    </button>

                    <button
                      onClick={() =>
                        updatePrescription({
                          escala: 'Dórico Suave',
                          numero_notas: 5,
                        })
                      }
                      className={`p-2.5 rounded-2xl text-left border transition-all ${
                        prescription.escala === 'Dórico Suave'
                          ? 'bg-[#7CA787] text-white border-[#3E674B] shadow-sm font-semibold'
                          : 'bg-[#F2EFEB] text-[#2E2820] border-[#E0D9D1] hover:bg-[#EAE6E0]'
                      }`}
                    >
                      <strong className="font-lexend text-xs block">Dórico Suave</strong>
                      <span
                        className={`text-[10px] block mt-0.5 ${
                          prescription.escala === 'Dórico Suave' ? 'text-white/80' : 'text-[#727971]'
                        }`}
                      >
                        5 Notas &bull; Foco reflexivo
                      </span>
                    </button>
                  </div>
                </div>

                {/* 2. Cadência / Andamento Musical (BPM) Slider com Steppers */}
                <div className="mb-4 p-4 rounded-2xl bg-[#F2EFEB] border border-[#E0D9D1]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-lexend font-bold text-[#1E1B17] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#3E674B]" />
                      2. Cadência / Andamento Musical (BPM)
                    </span>
                    <span className="font-lexend font-bold text-xl text-[#3E674B]">
                      {prescription.bpm} BPM
                    </span>
                  </div>

                  <p className="text-[11px] text-[#727971] mb-3">
                    Ajuste fino de andamento com sincronização instantânea no tablet do paciente.
                  </p>

                  <div className="flex items-center gap-2 mb-3">
                    <button
                      onClick={() => updatePrescription({ bpm: Math.max(45, prescription.bpm - 5) })}
                      className="px-2 py-1 bg-white border border-[#D8CEBF] rounded-lg text-xs font-bold font-lexend text-[#414942] hover:bg-[#FAF5EE]"
                    >
                      -5
                    </button>
                    <button
                      onClick={() => updatePrescription({ bpm: Math.max(45, prescription.bpm - 1) })}
                      className="px-2 py-1 bg-white border border-[#D8CEBF] rounded-lg text-xs font-bold font-lexend text-[#414942] hover:bg-[#FAF5EE]"
                    >
                      -1
                    </button>
                    <input
                      type="range"
                      min={45}
                      max={105}
                      step={1}
                      value={prescription.bpm}
                      onChange={(e) => updatePrescription({ bpm: parseInt(e.target.value) })}
                      className="flex-1 accent-[#3E674B] cursor-pointer h-2 bg-[#D8CEBF] rounded-md"
                    />
                    <button
                      onClick={() => updatePrescription({ bpm: Math.min(105, prescription.bpm + 1) })}
                      className="px-2 py-1 bg-white border border-[#D8CEBF] rounded-lg text-xs font-bold font-lexend text-[#414942] hover:bg-[#FAF5EE]"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => updatePrescription({ bpm: Math.min(105, prescription.bpm + 5) })}
                      className="px-2 py-1 bg-white border border-[#D8CEBF] rounded-lg text-xs font-bold font-lexend text-[#414942] hover:bg-[#FAF5EE]"
                    >
                      +5
                    </button>
                  </div>

                  {/* Quick clinical BPM presets */}
                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    {[52, 60, 64, 72, 82].map((bpmVal) => (
                      <button
                        key={bpmVal}
                        onClick={() => updatePrescription({ bpm: bpmVal })}
                        className={`px-2.5 py-1 rounded-lg font-lexend font-medium transition-all ${
                          prescription.bpm === bpmVal
                            ? 'bg-[#3E674B] text-white font-bold'
                            : 'bg-white text-[#554E45] border border-[#D8CEBF] hover:bg-[#FAF5EE]'
                        }`}
                      >
                        {bpmVal} BPM {bpmVal === 64 ? '(Lucas)' : ''}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Alternância de Timbres dos Instrumentos (Madeira / Flauta / Percussão / etc.) */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-lexend font-bold text-[#1E1B17]">
                      3. Alternância de Timbre dos Instrumentos
                    </label>
                    <span className="text-[10px] text-[#665493] font-semibold">
                      Ativo: {prescription.timbre_global}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                    {[
                      { nome: 'Madeira Macia', label: '🪵 Madeira (Marimba)', desc: 'Ressonância suave' },
                      { nome: 'Flauta Doce', label: '🪈 Flauta Doce', desc: 'Zero transiente / sopro' },
                      { nome: 'Percussão Suave', label: '🥁 Percussão (Kalimba)', desc: 'Toque tátil nítido' },
                      { nome: 'Gotas de Água', label: '💧 Gotas de Água', desc: 'Relaxamento vagal' },
                      { nome: 'Sinos Tibetanos', label: '🔔 Sinos Tibetanos', desc: 'Harmônicos filtrados' },
                    ].map((t) => (
                      <button
                        key={t.nome}
                        onClick={() => {
                          updatePrescription({ timbre_global: t.nome as any });
                          auditionPad(0, t.nome);
                        }}
                        className={`p-2.5 rounded-xl text-left border transition-all ${
                          prescription.timbre_global === t.nome
                            ? 'bg-[#EAF3EC] border-[#3E674B] text-[#21432D] shadow-xs font-semibold'
                            : 'bg-[#FAF3EB] border-[#D8CEBF] text-[#2E2820] hover:bg-white'
                        }`}
                      >
                        <strong className="font-lexend text-xs block">{t.label}</strong>
                        <span className="text-[10px] text-[#727971] block mt-0.5">{t.desc}</span>
                      </button>
                    ))}
                  </div>

                  {/* Fita de Audição Rápida */}
                  <div className="p-2.5 rounded-xl bg-[#F2EFEB] flex items-center justify-between gap-2">
                    <span className="text-[10px] font-lexend font-bold text-[#414942]">
                      Pré-escuta:
                    </span>
                    <div className="flex items-center gap-1.5 flex-1">
                      {[0, 1, 2, 3, 4].map((noteIdx) => (
                        <button
                          key={noteIdx}
                          onClick={() => auditionPad(noteIdx)}
                          className="flex-1 py-1.5 rounded-lg bg-white border border-[#D8CEBF] text-[10px] font-lexend font-semibold text-[#2E2820] hover:bg-[#EAF3EC] active:scale-95"
                          title={`Testar nota ${noteIdx + 1}`}
                        >
                          Nota {noteIdx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4. Safety Constraints & Anti-Sobressalto */}
                <div className="space-y-2 mb-4">
                  <label className="flex items-center gap-2.5 text-xs text-[#2E2820] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={prescription.limiter_65dba}
                      onChange={(e) => updatePrescription({ limiter_65dba: e.target.checked })}
                      className="rounded accent-[#3E674B] w-4 h-4"
                    />
                    <span className="font-lexend font-semibold">
                      Teto Limiter de 65 dBA ativo (Anti-Sobrecarga Sensorial)
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 text-xs text-[#2E2820] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={prescription.ataque_suave_anti_sobressalto}
                      onChange={(e) =>
                        updatePrescription({ ataque_suave_anti_sobressalto: e.target.checked })
                      }
                      className="rounded accent-[#3E674B] w-4 h-4"
                    />
                    <span className="font-lexend font-semibold">
                      Ataque Suave Anti-Sobressalto (Rampa exponencial ≥60ms)
                    </span>
                  </label>
                </div>
              </div>

              {/* Sync Button */}
              <div className="mt-5 pt-3 border-t border-[#E8E1DA]">
                <button
                  onClick={handleSyncTablet}
                  className="w-full py-3 rounded-2xl bg-[#3E674B] text-white font-lexend text-xs font-bold hover:bg-[#34573F] transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-[#A5D1AF]" />
                  <span>Salvar e Atualizar Tablet de Lucas</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Pop-up Modal de Visualização Expandida dos Gráficos */}
      <ClinicalChartModal
        isOpen={selectedModalChart !== null}
        onClose={() => setSelectedModalChart(null)}
        initialChart={selectedModalChart}
      />
    </div>
  );
};
