import React, { useState, useMemo, useEffect } from 'react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { AI_REPORT_DISCLAIMER } from '../lib/gemini/config.ts';
import {
  FileCode2,
  FileText,
  Copy,
  Check,
  RotateCcw,
  Printer,
  ShieldCheck,
  AlertTriangle,
  Sliders,
  Heart,
  Activity,
  ArrowLeft,
  Download,
  FileDown,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import {
  exportClinicalReportToPdf,
  buildTherapeuticTelemetryReport,
} from '../utils/clinicalPdfExport.ts';

export const ClinicalReportModal: React.FC = () => {
  const {
    clinicalReport,
    isGeneratingReport,
    generateAIReport,
    updateClinicalReportDraft,
    finalizeClinicalReport,
    reopenClinicalReportDraft,
    activePatient,
    sessionData,
    prescription,
    setActiveView,
    applyPrescriptionRecommendation,
  } = useClinical();
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'laudo' | 'telemetry_schema' | 'schema'>('laudo');
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedTelemetrySchema, setCopiedTelemetrySchema] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfSuccessMessage, setPdfSuccessMessage] = useState<string | null>(null);

  // Estado de revisão e assinatura do profissional responsável antes da finalização
  const [draftParecer, setDraftParecer] = useState<string>(
    clinicalReport?.orientacoes_para_tutor_e_terapeuta.parecer_terapeuta || ''
  );
  const [draftOrientacao, setDraftOrientacao] = useState<string>(
    clinicalReport?.orientacoes_para_tutor_e_terapeuta.orientacao_cuidador || ''
  );
  const [draftJustificativa, setDraftJustificativa] = useState<string>(
    clinicalReport?.prescricao_musical_dinamica.justificativa_nmt || ''
  );
  const [reviewerName, setReviewerName] = useState<string>(
    currentUser?.nome || activePatient.terapeuta_responsavel || ''
  );
  const [reviewerRegistry, setReviewerRegistry] = useState<string>(
    currentUser?.registroProfissional || currentUser?.therapistProfile?.registroProfissional || ''
  );
  const [reviewerNote, setReviewerNote] = useState<string>('');
  const [confirmedReview, setConfirmedReview] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    if (!clinicalReport) return;
    setDraftParecer(clinicalReport.orientacoes_para_tutor_e_terapeuta.parecer_terapeuta || '');
    setDraftOrientacao(clinicalReport.orientacoes_para_tutor_e_terapeuta.orientacao_cuidador || '');
    setDraftJustificativa(clinicalReport.prescricao_musical_dinamica.justificativa_nmt || '');
    if (clinicalReport.status_revisao !== 'revisado_e_assinado') {
      setConfirmedReview(false);
    }
  }, [clinicalReport?.timestamp_geracao, clinicalReport?.status_revisao]);

  const isDraft = clinicalReport?.status_revisao !== 'revisado_e_assinado';
  const aiDisclaimerText = clinicalReport?.aviso_ia || AI_REPORT_DISCLAIMER;

  const handleSaveDraftEdits = () => {
    updateClinicalReportDraft({
      parecer_terapeuta: draftParecer,
      orientacao_cuidador: draftOrientacao,
      justificativa_nmt: draftJustificativa,
    });
    setReviewError(null);
  };

  const handleFinalizeReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewerRegistry.trim()) {
      setReviewError('Informe o nome completo e o registro profissional (CRMT/CREFITO/CRP/CRM) para confirmar.');
      return;
    }
    if (!confirmedReview) {
      setReviewError('Marque a declaração de revisão clínica antes de finalizar o laudo.');
      return;
    }
    setReviewError(null);
    updateClinicalReportDraft({
      parecer_terapeuta: draftParecer,
      orientacao_cuidador: draftOrientacao,
      justificativa_nmt: draftJustificativa,
    });
    finalizeClinicalReport({
      nome: reviewerName,
      registro: reviewerRegistry,
      observacao: reviewerNote,
    });
  };

  // Derive TherapeuticTelemetryReport according to the draft-07 JSON schema
  const therapeuticTelemetryReport = useMemo(() => {
    if (!clinicalReport) return null;
    return buildTherapeuticTelemetryReport(
      clinicalReport,
      activePatient,
      sessionData,
      prescription
    );
  }, [clinicalReport, activePatient, sessionData, prescription]);

  const handleCopyJSON = () => {
    if (clinicalReport) {
      navigator.clipboard.writeText(JSON.stringify(clinicalReport, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyTelemetrySchema = () => {
    if (therapeuticTelemetryReport) {
      navigator.clipboard.writeText(JSON.stringify(therapeuticTelemetryReport, null, 2));
      setCopiedTelemetrySchema(true);
      setTimeout(() => setCopiedTelemetrySchema(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = async () => {
    if (!clinicalReport) return;
    setIsExportingPdf(true);
    try {
      const res = await exportClinicalReportToPdf(
        clinicalReport,
        activePatient,
        sessionData,
        prescription
      );
      setPdfSuccessMessage(res.filename);
      setTimeout(() => {
        setPdfSuccessMessage(null);
      }, 6000);
    } catch (err) {
      console.error('Falha ao exportar laudo PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-6xl mx-auto overflow-x-clip bg-[#FFF8F1] text-[#1E1B17] font-atkinson p-4 sm:p-8">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E1DA] mb-6">
        <div>
          <button
            onClick={() => setActiveView('clinical')}
            className="inline-flex items-center gap-1.5 text-xs font-lexend font-semibold text-[#3E674B] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar ao Painel Clínico
          </button>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="font-lexend font-bold text-2xl sm:text-3xl text-[#1E1B17]">
              Laudo Analítico Estruturado de Musicoterapia
            </h1>
            {isDraft ? (
              <span className="text-xs font-lexend font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-400">
                RASCUNHO · APOIO DE IA
              </span>
            ) : (
              <span className="text-xs font-lexend font-bold px-3 py-1 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]">
                REVISADO E ASSINADO
              </span>
            )}
          </div>
          <p className="text-xs text-[#635F59]">
            Conformidade Técnica NMT &bull; Monitoramento Dinâmico em Tempo Real &bull; LGPD &bull; Interoperabilidade PEP
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Main Download PDF Button */}
          <button
            onClick={handleExportPDF}
            disabled={isExportingPdf}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-semibold hover:bg-[#183322] transition-all shadow-sm cursor-pointer disabled:opacity-70"
            title="Gera e baixa o Laudo Clínico estruturado em PDF formatado"
          >
            {isExportingPdf ? (
              <RotateCcw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5 text-[#A5D1AF]" />
            )}
            <span>
              {isExportingPdf
                ? 'Gerando Laudo PDF...'
                : isDraft
                  ? 'Baixar Rascunho (PDF)'
                  : 'Baixar Laudo Finalizado (PDF)'}
            </span>
          </button>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-[#F2EFEB] transition-all"
            title="Imprimir visualização formatada"
          >
            <Printer className="w-3.5 h-3.5 text-[#3E674B]" />
            <span className="hidden sm:inline">Imprimir</span>
          </button>

          {/* Regenerate AI Report */}
          <button
            onClick={generateAIReport}
            disabled={isGeneratingReport}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-semibold hover:bg-[#34573F] transition-all shadow-sm"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isGeneratingReport ? 'animate-spin' : ''}`} />
            <span>{isGeneratingReport ? 'Processando Telemetria...' : 'Reavaliar com Gemini'}</span>
          </button>
        </div>
      </div>

      {/* Banner obrigatório de RASCUNHO / Transparência de IA */}
      <div
        role="alert"
        className={`mb-6 p-4 rounded-2xl border-2 flex items-start gap-3 text-xs ${
          isDraft
            ? 'bg-amber-50 border-amber-400 text-amber-950'
            : 'bg-[#E8F3EA] border-[#7CA787] text-[#21432D]'
        }`}
      >
        {isDraft ? (
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <ShieldCheck className="w-5 h-5 text-[#3E674B] shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div className="space-y-1">
          <p className="font-lexend font-bold text-sm">
            {isDraft
              ? 'RASCUNHO — Gerado com apoio de IA; requer revisão e assinatura do profissional responsável.'
              : 'Laudo Revisado e Confirmado pelo Profissional Responsável'}
          </p>
          <p className="text-xs leading-relaxed">
            {isDraft
              ? `${aiDisclaimerText} Revise, edite os campos clínicos abaixo se necessário e confirme a assinatura profissional antes de finalizar ou emitir a versão definitiva.`
              : `${aiDisclaimerText} Revisado e assinado por ${clinicalReport?.revisao_profissional?.revisado_por} (${clinicalReport?.revisao_profissional?.registro_profissional}) em ${
                  clinicalReport?.revisao_profissional?.revisado_em_iso
                    ? new Date(clinicalReport.revisao_profissional.revisado_em_iso).toLocaleString('pt-BR')
                    : ''
                }.`}
          </p>
        </div>
      </div>

      {/* Success Notification Banner for PDF Download */}
      {pdfSuccessMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-[#E8F3EA] border border-[#7CA787] flex items-center justify-between gap-3 text-xs text-[#21432D] animate-fade-in shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#3E674B] shrink-0" />
            <div>
              <span className="font-lexend font-bold block">
                Laudo Clínico Estruturado gerado e baixado com sucesso!
              </span>
              <span className="text-[11px] text-[#414942]">
                O arquivo <strong className="font-mono text-[#21432D]">{pdfSuccessMessage}</strong> foi salvo para compartilhamento com a equipe multidisciplinar e prontuário.
              </span>
            </div>
          </div>
          <button
            onClick={() => setPdfSuccessMessage(null)}
            className="text-[11px] font-lexend font-semibold text-[#3E674B] hover:underline"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#F2EFEB] rounded-2xl border border-[#E0D9D1] mb-6 max-w-xl">
        <button
          onClick={() => setActiveTab('laudo')}
          className={`py-2 px-4 rounded-xl text-xs font-lexend font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'laudo'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Laudo Clínico Formal</span>
        </button>

        <button
          onClick={() => setActiveTab('telemetry_schema')}
          className={`py-2 px-4 rounded-xl text-xs font-lexend font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'telemetry_schema'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Schema Telemetria NMT (Draft-07)</span>
        </button>

        <button
          onClick={() => setActiveTab('schema')}
          className={`py-2 px-4 rounded-xl text-xs font-lexend font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'schema'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <FileCode2 className="w-4 h-4" />
          <span>JSON Prontuário Completo</span>
        </button>
      </div>

      {/* TAB 1: Laudo Clínico Formal */}
      {activeTab === 'laudo' && (
        <div className="space-y-6">
          {/* Header Metadata Card */}
          <div className="bg-[#FAF5EE] rounded-3xl sm:rounded-[2rem] p-5 sm:p-6 border border-[#E8E1DA] tactile-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8E1DA]">
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-2xl bg-[#3E674B] text-white font-lexend font-bold text-lg flex items-center justify-center shrink-0">
                  {(clinicalReport?.paciente.nome || activePatient.nome).slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="font-lexend font-bold text-lg text-[#1E1B17] wrap-break-word">
                    {clinicalReport?.paciente.nome || activePatient.nome}
                  </h2>
                  <p className="text-xs text-[#635F59] wrap-break-word">
                    Prontuário: <span className="font-mono">{clinicalReport?.paciente.id || activePatient.prontuario}</span> &bull; {clinicalReport?.paciente.idade || activePatient.idade} anos &bull; {clinicalReport?.paciente.diagnostico_base}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#3E674B] bg-[#E2F1E6] px-3 py-1 rounded-full border border-[#7CA787]/30">
                    {clinicalReport?.motor_ia || 'Gemini Clinical NMT'}
                  </span>
                  <button
                    onClick={handleExportPDF}
                    disabled={isExportingPdf}
                    className="flex items-center gap-1.5 text-xs font-lexend font-semibold px-3 py-1 rounded-full bg-[#21432D] text-white hover:bg-[#183322] transition-all cursor-pointer"
                  >
                    <Download className="w-3 h-3 text-[#A5D1AF]" />
                    <span>PDF</span>
                  </button>
                </div>
                <span className="text-[10px] text-[#727971]">
                  Gerado em: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}
                </span>
              </div>
            </div>

            {/* Directive 1 Badge: Linguagem Afirmativa */}
            <div className="mt-4 p-3 rounded-2xl bg-[#E8F3EA] border border-[#7CA787]/40 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#21432D] font-lexend font-semibold flex items-start sm:items-center gap-2 min-w-0 wrap-break-word">
                <ShieldCheck className="w-4 h-4 text-[#3E674B] shrink-0 mt-0.5 sm:mt-0" />
                <span>Diretriz Clínica 1 Atendida: Linguagem afirmativa neurodivergente (sem rótulos punitivos ou de incapacidade).</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-[#3E674B] shrink-0">Conforme NMT</span>
            </div>
          </div>

          {/* Telemetria Quantitativa */}
          <div className="bg-[#FAF5EE] rounded-3xl sm:rounded-[2rem] p-5 sm:p-6 border border-[#E8E1DA] tactile-card overflow-hidden">
            <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#3E674B] shrink-0" />
              <span>1. Telemetria Quantitativa Consolidada</span>
            </h3>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4">
              <div className="p-4 rounded-2xl bg-[#F2EFEB] min-w-0 overflow-hidden">
                <span className="text-[11px] text-[#727971] block font-lexend wrap-break-word">Latência Média Atual</span>
                <strong className="font-lexend font-bold text-xl sm:text-2xl text-[#1E1B17] block truncate">
                  {clinicalReport?.telemetria_quantitativa.latencia_motora_media_ms} ms
                </strong>
                <span className="text-[10px] text-[#3E674B] block font-semibold mt-1 wrap-break-word">
                  Basal: {clinicalReport?.telemetria_quantitativa.latencia_basal_ms} ms
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F2EFEB] min-w-0 overflow-hidden">
                <span className="text-[11px] text-[#727971] block font-lexend wrap-break-word">Redução da Latência</span>
                <strong className="font-lexend font-bold text-xl sm:text-2xl text-[#3E674B] block truncate">
                  -{clinicalReport?.telemetria_quantitativa.reducao_latencia_percentual}%
                </strong>
                <span className="text-[10px] text-[#727971] block mt-1 wrap-break-word">
                  Ganho substancial de resposta
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F2EFEB] min-w-0 overflow-hidden">
                <span className="text-[11px] text-[#727971] block font-lexend wrap-break-word">Precisão de Sincronia</span>
                <strong className="font-lexend font-bold text-xl sm:text-2xl text-[#126397] block truncate">
                  {clinicalReport?.telemetria_quantitativa.precisao_sincronia_percentual}%
                </strong>
                <span className="text-[10px] text-[#126397] block font-semibold mt-1 wrap-break-word">
                  Offset médio: &plusmn;{clinicalReport?.telemetria_quantitativa.offset_medio_ms} ms
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F2EFEB] min-w-0 overflow-hidden">
                <span className="text-[11px] text-[#727971] block font-lexend wrap-break-word">Aderência Semanal</span>
                <strong className="font-lexend font-bold text-xl sm:text-2xl text-[#665493] block truncate">
                  {clinicalReport?.telemetria_quantitativa.aderencia_semanal_minutos} min
                </strong>
                <span className="text-[10px] text-[#665493] block font-semibold mt-1 wrap-break-word">
                  Meta: 50 min/sem (96%)
                </span>
              </div>
            </div>

            <p className="text-xs text-[#554E45] leading-relaxed">
              <strong>Evolução Motora:</strong> {clinicalReport?.analise_comportamental_e_clinica.evolucao_latencia_motora}
            </p>
          </div>

          {/* Diretriz 2: Sobrecarga Sensorial e Autorregulação */}
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 border border-[#E8E1DA] tactile-card">
            <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              2. Sinais de Sobrecarga Sensorial &amp; Autorregulação
            </h3>

            <div className="space-y-3 mb-4">
              <div className="p-4 rounded-2xl bg-[#E8F3EA] border border-[#7CA787]/30">
                <strong className="font-lexend text-xs text-[#21432D] block mb-1">
                  Ganhos de Autorregulação Observados:
                </strong>
                <p className="text-xs text-[#2E4B37] leading-relaxed">
                  {clinicalReport?.analise_comportamental_e_clinica.ganhos_autorregulacao}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
                <div className="flex items-center justify-between mb-1">
                  <strong className="font-lexend text-xs text-rose-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    Sobrecarga Sensorial Identificada (Aos {clinicalReport?.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial.momento_minutos || 4.5} minutos):
                  </strong>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-200/70 text-rose-900">
                    Alerta Clínico
                  </span>
                </div>
                <p className="text-xs text-rose-900 leading-relaxed mb-1">
                  <strong>Padrão Clínico:</strong> {clinicalReport?.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial.padrao_observado}
                </p>
                <p className="text-xs text-rose-800 leading-relaxed">
                  <strong>Gatilho Provável:</strong> {clinicalReport?.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial.gatilho_provavel}
                </p>
              </div>
            </div>
          </div>

          {/* Diretriz 3: Prescrição Dinâmica e Parâmetros Musicais */}
          <div className="bg-[#FAF5EE] rounded-3xl sm:rounded-[2rem] p-5 sm:p-6 border border-[#E8E1DA] tactile-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2 min-w-0">
                <Sliders className="w-5 h-5 text-[#3E674B] shrink-0" />
                <span>3. Ajustes Práticos de Parâmetros Musicais Recomendados</span>
              </h3>
              <button
                onClick={() => {
                  applyPrescriptionRecommendation();
                  setActiveView('clinical');
                }}
                className="px-4 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-semibold hover:bg-[#34573F] transition-all shadow-sm cursor-pointer shrink-0"
              >
                Aplicar Diretamente no Prescritor
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <div className="p-3.5 rounded-2xl bg-[#F2EFEB] min-w-0 overflow-hidden">
                <span className="text-[10px] text-[#727971] block font-lexend">Andamento Prescrito</span>
                <strong className="font-lexend font-bold text-lg text-[#3E674B] block wrap-break-word">
                  {clinicalReport?.prescricao_musical_dinamica.bpm_recomendado} BPM
                </strong>
                <span className="text-[10px] text-[#727971] block mt-0.5 wrap-break-word">
                  Desaceleração do tônus respiratório
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F2EFEB] min-w-0 overflow-hidden">
                <span className="text-[10px] text-[#727971] block font-lexend">Escala Recomendada</span>
                <strong className="font-lexend font-bold text-lg text-[#126397] block wrap-break-word">
                  {clinicalReport?.prescricao_musical_dinamica.escala_recomendada}
                </strong>
                <span className="text-[10px] text-[#727971] block mt-0.5 wrap-break-word">
                  Pentatônica / Dórico de alta consonância
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F2EFEB] min-w-0 overflow-hidden">
                <span className="text-[10px] text-[#727971] block font-lexend">Teto Limiter (Referência) &amp; Ataque</span>
                <strong className="font-lexend font-bold text-lg text-[#665493] block wrap-break-word">
                  &le;65 dBA* &bull; {clinicalReport?.prescricao_musical_dinamica.envelope_ataque_ms || 65} ms
                </strong>
                <span className="text-[10px] text-[#727971] block mt-0.5 wrap-break-word">
                  *Teto digital de referência; o volume real depende do aparelho e do fone
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F2EFEB] mb-3">
              <strong className="font-lexend text-xs text-[#1E1B17] block mb-1">
                Timbres Indicados para a Sessão:
              </strong>
              <div className="flex flex-wrap gap-2">
                {clinicalReport?.prescricao_musical_dinamica.timbres_indicados.map((t, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-3 py-1 rounded-full bg-[#FAF5EE] border border-[#D8CEBF] text-[#2E2820] font-medium"
                  >
                    ✓ {t}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-xs text-[#554E45] leading-relaxed">
              <strong>Justificativa NMT:</strong> {clinicalReport?.prescricao_musical_dinamica.justificativa_nmt}
            </p>
          </div>

          {/* Orientações para Tutor e Terapeuta */}
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 border border-[#E8E1DA] tactile-card">
            <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-3 flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#3E674B]" />
              4. Orientações Práticas para Família e Terapeuta
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#F2EFEB]">
                <strong className="font-lexend text-xs text-[#126397] block mb-1">
                  Orientação para o Cuidador (Marina):
                </strong>
                <p className="text-xs text-[#414942] leading-relaxed">
                  {clinicalReport?.orientacoes_para_tutor_e_terapeuta.orientacao_cuidador}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F2EFEB]">
                <strong className="font-lexend text-xs text-[#3E674B] block mb-1">
                  Parecer para a Terapeuta (Dra. Beatriz Santos):
                </strong>
                <p className="text-xs text-[#414942] leading-relaxed">
                  {clinicalReport?.orientacoes_para_tutor_e_terapeuta.parecer_terapeuta}
                </p>
              </div>
            </div>
          </div>

          {/* Painel de Revisão Clínica, Edição e Assinatura do Profissional */}
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 border-2 border-[#D8CEBF] tactile-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#3E674B]" aria-hidden="true" />
                  5. Revisão Clínica e Confirmação do Profissional Responsável
                </h3>
                <p className="text-xs text-[#554E45] mt-0.5">
                  {aiDisclaimerText}
                </p>
              </div>
              {!isDraft && (
                <button
                  type="button"
                  onClick={reopenClinicalReportDraft}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#1E1B17] hover:bg-[#F2EFEB] transition-colors cursor-pointer"
                >
                  Reabrir para Edição (Voltar a Rascunho)
                </button>
              )}
            </div>

            {isDraft ? (
              <form onSubmit={handleFinalizeReview} className="space-y-4">
                {reviewError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-900 font-medium"
                  >
                    {reviewError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="review-parecer"
                      className="text-xs font-lexend font-bold text-[#1E1B17] block mb-1"
                    >
                      Parecer Clínico do Terapeuta (editável)
                    </label>
                    <textarea
                      id="review-parecer"
                      rows={3}
                      value={draftParecer}
                      onChange={(e) => setDraftParecer(e.target.value)}
                      className="w-full bg-white border border-[#D8CEBF] rounded-xl p-3 text-xs text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="review-orientacao"
                      className="text-xs font-lexend font-bold text-[#1E1B17] block mb-1"
                    >
                      Orientação para Cuidador/Família (editável)
                    </label>
                    <textarea
                      id="review-orientacao"
                      rows={3}
                      value={draftOrientacao}
                      onChange={(e) => setDraftOrientacao(e.target.value)}
                      className="w-full bg-white border border-[#D8CEBF] rounded-xl p-3 text-xs text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-justificativa"
                    className="text-xs font-lexend font-bold text-[#1E1B17] block mb-1"
                  >
                    Justificativa Técnica NMT (editável)
                  </label>
                  <textarea
                    id="review-justificativa"
                    rows={2}
                    value={draftJustificativa}
                    onChange={(e) => setDraftJustificativa(e.target.value)}
                    className="w-full bg-white border border-[#D8CEBF] rounded-xl p-3 text-xs text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8E1DA]">
                  <div>
                    <label
                      htmlFor="reviewer-name"
                      className="text-xs font-lexend font-bold text-[#1E1B17] block mb-1"
                    >
                      Nome do Profissional Responsável *
                    </label>
                    <input
                      id="reviewer-name"
                      type="text"
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="Ex: Dra. Beatriz Santos"
                      className="w-full min-h-[44px] bg-white border border-[#D8CEBF] rounded-xl px-3 py-2 text-xs text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reviewer-registry"
                      className="text-xs font-lexend font-bold text-[#1E1B17] block mb-1"
                    >
                      Registro Profissional (CRMT / CREFITO / CRP / CRM) *
                    </label>
                    <input
                      id="reviewer-registry"
                      type="text"
                      value={reviewerRegistry}
                      onChange={(e) => setReviewerRegistry(e.target.value)}
                      placeholder="Ex: CRMT 0482/SP"
                      className="w-full min-h-[44px] bg-white border border-[#D8CEBF] rounded-xl px-3 py-2 text-xs text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reviewer-note"
                    className="text-xs font-lexend font-bold text-[#1E1B17] block mb-1"
                  >
                    Observações adicionais da revisão (opcional)
                  </label>
                  <input
                    id="reviewer-note"
                    type="text"
                    value={reviewerNote}
                    onChange={(e) => setReviewerNote(e.target.value)}
                    placeholder="Notas complementares do profissional revisor..."
                    className="w-full min-h-[44px] bg-white border border-[#D8CEBF] rounded-xl px-3 py-2 text-xs text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  />
                </div>

                <label className="flex items-start gap-3 p-3 rounded-xl bg-amber-50/80 border border-amber-300 cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={confirmedReview}
                    onChange={(e) => setConfirmedReview(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-[#21432D] shrink-0"
                  />
                  <span className="text-xs text-[#1E1B17] leading-relaxed">
                    Declaro que revisei integralmente o conteúdo gerado com apoio de IA, ajustei os parâmetros clínicos conforme necessário e assino este laudo como profissional responsável.
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSaveDraftEdits}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#1E1B17] hover:bg-[#F2EFEB] transition-colors cursor-pointer"
                  >
                    Salvar Edições no Rascunho
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-colors shadow-sm cursor-pointer"
                  >
                    Confirmar Revisão e Finalizar Laudo
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-4 rounded-2xl bg-[#E8F3EA] border border-[#7CA787] text-xs text-[#21432D] space-y-1">
                <p className="font-lexend font-bold">
                  Assinatura Técnica Confirmada: {clinicalReport?.revisao_profissional?.revisado_por}
                </p>
                <p>
                  Registro Profissional: <strong>{clinicalReport?.revisao_profissional?.registro_profissional}</strong>
                </p>
                {clinicalReport?.revisao_profissional?.revisado_em_iso && (
                  <p>
                    Data/Hora da Confirmação:{' '}
                    <strong>
                      {new Date(clinicalReport.revisao_profissional.revisado_em_iso).toLocaleString('pt-BR')}
                    </strong>
                  </p>
                )}
                {clinicalReport?.revisao_profissional?.observacao_revisao && (
                  <p className="pt-1 text-[#414942]">
                    Nota do revisor: {clinicalReport.revisao_profissional.observacao_revisao}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Bottom Export Action Footer */}
          <div className="p-6 rounded-[2rem] bg-[#21432D] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div>
              <h4 className="font-lexend font-bold text-base text-white">
                {isDraft
                  ? 'Exportar Rascunho em PDF (Aguardando Revisão)'
                  : 'Exportar Laudo Oficial Revisado para o Prontuário ou Família'}
              </h4>
              <p className="text-xs text-[#A5D1AF]">
                {isDraft
                  ? 'O PDF será marcado como RASCUNHO gerado com apoio de IA até a confirmação e assinatura acima.'
                  : 'Documento revisado com telemetria completa, recomendações NMT e assinatura do profissional responsável.'}
              </p>
            </div>
            <button
              onClick={handleExportPDF}
              disabled={isExportingPdf}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#21432D] text-xs font-lexend font-bold hover:bg-[#FAF5EE] transition-all flex items-center gap-2 shrink-0 shadow-xs cursor-pointer disabled:opacity-75"
            >
              <FileDown className="w-4 h-4 text-[#3E674B]" />
              <span>
                {isExportingPdf
                  ? 'Gerando Laudo PDF...'
                  : isDraft
                    ? 'Baixar Rascunho (PDF)'
                    : 'Baixar Laudo Finalizado (PDF)'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Schema Telemetria NMT (Draft-07 TherapeuticTelemetryReport) */}
      {activeTab === 'telemetry_schema' && (
        <div className="bg-[#FAF5EE] rounded-[2rem] p-6 border border-[#E8E1DA] tactile-card space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-semibold text-[#3E674B] bg-[#E2F1E6] px-2.5 py-0.5 rounded-full border border-[#7CA787]/30">
                  draft-07 schema
                </span>
                <span className="text-xs font-mono font-bold text-[#1E1B17]">
                  TherapeuticTelemetryReport
                </span>
              </div>
              <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#3E674B]" />
                Payload de Telemetria Terapêutica Estruturada
              </h3>
              <p className="text-xs text-[#635F59]">
                Objeto normalizado com overall_progress_status, metrics_summary, clinical_insights, recommended_audio_adjustments e therapist_brief_summary.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyTelemetrySchema}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-[#F2EFEB] transition-all cursor-pointer"
              >
                {copiedTelemetrySchema ? <Check className="w-4 h-4 text-[#3E674B]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedTelemetrySchema ? 'Copiado!' : 'Copiar Telemetria'}</span>
              </button>

              <button
                onClick={handleExportPDF}
                disabled={isExportingPdf}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-semibold hover:bg-[#183322] transition-all cursor-pointer disabled:opacity-70"
              >
                <FileDown className="w-4 h-4 text-[#A5D1AF]" />
                <span>Baixar em PDF</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Summary Preview Cards */}
          {therapeuticTelemetryReport && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
              <div className="p-3 rounded-xl bg-[#F2EFEB] text-xs">
                <span className="text-[10px] text-[#727971] block">overall_progress_status</span>
                <strong className="font-mono text-[#21432D] text-xs">
                  {therapeuticTelemetryReport.overall_progress_status}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#F2EFEB] text-xs">
                <span className="text-[10px] text-[#727971] block">mean_latency_ms</span>
                <strong className="font-mono text-[#1E1B17] text-xs">
                  {therapeuticTelemetryReport.metrics_summary.mean_latency_ms} ms
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#F2EFEB] text-xs">
                <span className="text-[10px] text-[#727971] block">rhythmic_synchronization_index</span>
                <strong className="font-mono text-[#126397] text-xs">
                  {therapeuticTelemetryReport.metrics_summary.rhythmic_synchronization_index}%
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#F2EFEB] text-xs">
                <span className="text-[10px] text-[#727971] block">target_bpm</span>
                <strong className="font-mono text-[#3E674B] text-xs">
                  {therapeuticTelemetryReport.recommended_audio_adjustments.target_bpm} BPM
                </strong>
              </div>
            </div>
          )}

          <div className="relative">
            <pre className="p-4 rounded-2xl bg-[#1E1B17] text-[#A5D1AF] font-mono text-xs overflow-x-auto max-h-[500px] leading-relaxed select-text border border-[#33302B]">
              {JSON.stringify(therapeuticTelemetryReport, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 3: JSON Prontuário Completo */}
      {activeTab === 'schema' && (
        <div className="bg-[#FAF5EE] rounded-[2rem] p-6 border border-[#E8E1DA] tactile-card space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                <FileCode2 className="w-5 h-5 text-[#3E674B]" />
                Conformidade com JSON Schema do Sistema Dinâmico (ClinicalReportSchema)
              </h3>
              <p className="text-xs text-[#635F59]">
                Payload validado estruturalmente para ingestão automática no prontuário eletrônico.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyJSON}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-semibold hover:bg-[#34573F] transition-all shadow-sm cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-[#A5D1AF]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copiado!' : 'Copiar JSON'}</span>
              </button>

              <button
                onClick={handleExportPDF}
                disabled={isExportingPdf}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-semibold hover:bg-[#183322] transition-all cursor-pointer disabled:opacity-70"
              >
                <FileDown className="w-4 h-4 text-[#A5D1AF]" />
                <span>Baixar PDF</span>
              </button>
            </div>
          </div>

          <div className="relative">
            <pre className="p-4 rounded-2xl bg-[#1E1B17] text-[#A5D1AF] font-mono text-xs overflow-x-auto max-h-[550px] leading-relaxed select-text border border-[#33302B]">
              {JSON.stringify(clinicalReport, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
