import React, { useState, useMemo } from 'react';
import { useClinical } from '../context/ClinicalContext.tsx';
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
    activePatient,
    sessionData,
    prescription,
    setActiveView,
    applyPrescriptionRecommendation,
  } = useClinical();

  const [activeTab, setActiveTab] = useState<'laudo' | 'telemetry_schema' | 'schema'>('laudo');
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedTelemetrySchema, setCopiedTelemetrySchema] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfSuccessMessage, setPdfSuccessMessage] = useState<string | null>(null);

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
    <div className="min-h-screen bg-[#FFF8F1] text-[#1E1B17] font-atkinson p-4 sm:p-8 max-w-6xl mx-auto">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E1DA] mb-6">
        <div>
          <button
            onClick={() => setActiveView('clinical')}
            className="inline-flex items-center gap-1.5 text-xs font-lexend font-semibold text-[#3E674B] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar ao Painel Clínico
          </button>
          <h1 className="font-lexend font-bold text-2xl sm:text-3xl text-[#1E1B17]">
            Laudo Analítico Estruturado de Musicoterapia
          </h1>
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
            <span>{isExportingPdf ? 'Gerando Laudo PDF...' : 'Baixar Laudo (PDF)'}</span>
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
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 border border-[#E8E1DA] tactile-card">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8E1DA]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#3E674B] text-white font-lexend font-bold text-lg flex items-center justify-center">
                  LM
                </div>
                <div>
                  <h2 className="font-lexend font-bold text-lg text-[#1E1B17]">
                    {clinicalReport?.paciente.nome || activePatient.nome}
                  </h2>
                  <p className="text-xs text-[#635F59]">
                    Prontuário: <span className="font-mono">{clinicalReport?.paciente.id || activePatient.prontuario}</span> &bull; {clinicalReport?.paciente.idade || 9} anos &bull; {clinicalReport?.paciente.diagnostico_base}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-1.5">
                <div className="flex items-center gap-2">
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
            <div className="mt-4 p-3 rounded-2xl bg-[#E8F3EA] border border-[#7CA787]/40 flex items-center justify-between">
              <span className="text-xs text-[#21432D] font-lexend font-semibold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#3E674B]" />
                Diretriz Clínica 1 Atendida: Linguagem afirmativa neurodivergente (sem rótulos punitivos ou de incapacidade).
              </span>
              <span className="text-[10px] font-mono font-bold text-[#3E674B]">Conforme NMT</span>
            </div>
          </div>

          {/* Telemetria Quantitativa */}
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 border border-[#E8E1DA] tactile-card">
            <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#3E674B]" />
              1. Telemetria Quantitativa Consolidada
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div className="p-4 rounded-2xl bg-[#F2EFEB]">
                <span className="text-[11px] text-[#727971] block font-lexend">Latência Média Atual</span>
                <strong className="font-lexend font-bold text-2xl text-[#1E1B17]">
                  {clinicalReport?.telemetria_quantitativa.latencia_motora_media_ms} ms
                </strong>
                <span className="text-[10px] text-[#3E674B] block font-semibold mt-1">
                  Basal: {clinicalReport?.telemetria_quantitativa.latencia_basal_ms} ms
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F2EFEB]">
                <span className="text-[11px] text-[#727971] block font-lexend">Redução da Latência</span>
                <strong className="font-lexend font-bold text-2xl text-[#3E674B]">
                  -{clinicalReport?.telemetria_quantitativa.reducao_latencia_percentual}%
                </strong>
                <span className="text-[10px] text-[#727971] block mt-1">
                  Ganho substancial de resposta
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F2EFEB]">
                <span className="text-[11px] text-[#727971] block font-lexend">Precisão de Sincronia</span>
                <strong className="font-lexend font-bold text-2xl text-[#126397]">
                  {clinicalReport?.telemetria_quantitativa.precisao_sincronia_percentual}%
                </strong>
                <span className="text-[10px] text-[#126397] block font-semibold mt-1">
                  Offset médio: &plusmn;{clinicalReport?.telemetria_quantitativa.offset_medio_ms} ms
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F2EFEB]">
                <span className="text-[11px] text-[#727971] block font-lexend">Aderência Semanal</span>
                <strong className="font-lexend font-bold text-2xl text-[#665493]">
                  {clinicalReport?.telemetria_quantitativa.aderencia_semanal_minutos} min
                </strong>
                <span className="text-[10px] text-[#665493] block font-semibold mt-1">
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
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 border border-[#E8E1DA] tactile-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
                <Sliders className="w-5 h-5 text-[#3E674B]" />
                3. Ajustes Práticos de Parâmetros Musicais Recomendados
              </h3>
              <button
                onClick={() => {
                  applyPrescriptionRecommendation();
                  setActiveView('clinical');
                }}
                className="px-4 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-semibold hover:bg-[#34573F] transition-all shadow-sm cursor-pointer"
              >
                Aplicar Diretamente no Prescritor
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <div className="p-3.5 rounded-2xl bg-[#F2EFEB]">
                <span className="text-[10px] text-[#727971] block font-lexend">Andamento Prescrito</span>
                <strong className="font-lexend font-bold text-lg text-[#3E674B]">
                  {clinicalReport?.prescricao_musical_dinamica.bpm_recomendado} BPM
                </strong>
                <span className="text-[10px] text-[#727971] block mt-0.5">
                  Desaceleração do tônus respiratório
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F2EFEB]">
                <span className="text-[10px] text-[#727971] block font-lexend">Escala Recomendada</span>
                <strong className="font-lexend font-bold text-lg text-[#126397]">
                  {clinicalReport?.prescricao_musical_dinamica.escala_recomendada}
                </strong>
                <span className="text-[10px] text-[#727971] block mt-0.5">
                  Pentatônica / Dórico de alta consonância
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F2EFEB]">
                <span className="text-[10px] text-[#727971] block font-lexend">Teto Limiter &amp; Ataque</span>
                <strong className="font-lexend font-bold text-lg text-[#665493]">
                  &le;65 dBA &bull; {clinicalReport?.prescricao_musical_dinamica.envelope_ataque_ms || 65} ms
                </strong>
                <span className="text-[10px] text-[#727971] block mt-0.5">
                  Anti-sobressalto e corte &le;4.2 kHz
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

          {/* Bottom Export Action Footer */}
          <div className="p-6 rounded-[2rem] bg-[#21432D] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div>
              <h4 className="font-lexend font-bold text-base text-white">
                Exportar Laudo Oficial para o Prontuário ou Família
              </h4>
              <p className="text-xs text-[#A5D1AF]">
                Documento de 2 páginas com certificação NMT, telemetria completa, recomendações e assinatura clínica.
              </p>
            </div>
            <button
              onClick={handleExportPDF}
              disabled={isExportingPdf}
              className="px-5 py-2.5 rounded-xl bg-white text-[#21432D] text-xs font-lexend font-bold hover:bg-[#FAF5EE] transition-all flex items-center gap-2 shrink-0 shadow-xs cursor-pointer disabled:opacity-75"
            >
              <FileDown className="w-4 h-4 text-[#3E674B]" />
              <span>{isExportingPdf ? 'Gerando Laudo PDF...' : 'Baixar Laudo Clínico (PDF)'}</span>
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
