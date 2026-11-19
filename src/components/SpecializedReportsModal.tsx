import React, { useState } from 'react';
import {
  X,
  FileText,
  Printer,
  ShieldCheck,
  Award,
  CheckCircle2,
  Building,
  School,
  Heart,
  ChevronRight,
  Download,
  Share2,
  UserCheck,
} from 'lucide-react';
import {
  SPECIALIZED_REPORTS,
  SpecializedReportTemplate,
  SpecializedReportType,
} from '../data/aiAndPricingData.ts';
import { useClinical } from '../context/ClinicalContext.tsx';

interface SpecializedReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName?: string;
  prontuario?: string;
}

export const SpecializedReportsModal: React.FC<SpecializedReportsModalProps> = ({
  isOpen,
  onClose,
  patientName = 'Lucas Mendonça',
  prontuario = 'NH-48291',
}) => {
  const { addSessionLog } = useClinical();
  const [selectedReportId, setSelectedReportId] = useState<SpecializedReportType>('ans_plano_saude');
  const [isPrinting, setIsPrinting] = useState<boolean>(false);

  if (!isOpen) return null;

  const activeReport: SpecializedReportTemplate =
    SPECIALIZED_REPORTS.find((r) => r.id === selectedReportId) || SPECIALIZED_REPORTS[0];

  const handlePrint = () => {
    setIsPrinting(true);
    addSessionLog({
      categoria: 'parametro',
      tipo: 'seguranca',
      titulo: `Emissão de Laudo Especializado: ${activeReport.titulo}`,
      detalhes: `Gerado para ${activeReport.orgaoDestinatario} com base na normativa ${activeReport.baseLegalNormativa}.`,
      severidade: 'sucesso',
    });
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in font-atkinson"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FFF8F1] w-full max-w-4xl max-h-[92vh] rounded-[2.5rem] border border-[#E8E1DA] shadow-2xl flex flex-col overflow-hidden">
        
        {/* ================= HEADER DO MODAL DE LAUDOS PERICIAIS ================= */}
        <div className="p-5 sm:p-6 bg-[#FAF5EE] border-b border-[#E8E1DA] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#21432D] text-white flex items-center justify-center shadow-md">
              <FileText className="w-6 h-6 text-[#A5D1AF]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-lexend font-bold text-lg sm:text-xl text-[#1E1B17]">
                  Central de Laudos &amp; Relatórios Periciais
                </h2>
                <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30">
                  Modelos Oficiais Brasil
                </span>
              </div>
              <p className="text-xs text-[#727971]">
                Paciente: <strong className="text-[#1E1B17]">{patientName}</strong> • Prontuário{' '}
                <span className="font-mono text-[#3E674B]">{prontuario}</span>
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

        {/* ================= SELETOR DOS 4 MODELOS OFICIAIS ================= */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-2 bg-[#F2EFEB] border-b border-[#E0D9D1]">
          {[
            { id: 'ans_plano_saude', label: '1. Planos (ANS)', icon: ShieldCheck, desc: 'Eficácia Trimestral' },
            { id: 'inss_bpc_pericia', label: '2. INSS / BPC', icon: Building, desc: 'Perícia LOAS' },
            { id: 'pedagogico_escolar', label: '3. Escolar (AEE)', icon: School, desc: 'Adaptação Pedagógica' },
            { id: 'social_cras_creas', label: '4. CRAS / CREAS', icon: Heart, desc: 'Suporte Familiar' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = selectedReportId === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedReportId(tab.id as any)}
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

        {/* ================= CORPO DO DOCUMENTO PERICIAL ================= */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          
          {/* Card de Metadados e Normativa */}
          <div className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#E8E1DA] tactile-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#3E674B] bg-[#E2F1E6] px-2.5 py-0.5 rounded-full">
                Destinatário Oficial
              </span>
              <h3 className="font-lexend font-bold text-sm text-[#1E1B17] mt-1">
                {activeReport.orgaoDestinatario}
              </h3>
              <p className="text-xs text-[#635F59] mt-0.5">
                Base Normativa: <strong className="text-[#1E1B17]">{activeReport.baseLegalNormativa}</strong>
              </p>
            </div>

            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className="px-4 py-2.5 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 shadow-sm shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#A5D1AF]" />
              <span>{isPrinting ? 'Preparando...' : 'Imprimir / Salvar PDF'}</span>
            </button>
          </div>

          {/* Folha Timbrada do Laudo Oficial */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-[#D8CEBF] shadow-md space-y-5 print:border-none print:shadow-none">
            
            {/* Cabeçalho da Clínica / RT */}
            <div className="flex items-start justify-between pb-4 border-b border-[#E8E1DA]">
              <div>
                <span className="font-lexend font-bold text-base text-[#1E1B17] tracking-tight block">
                  Instituto Sonora Neurodesenvolvimento &bull; Unidade São Paulo
                </span>
                <span className="text-xs text-[#727971] block">
                  Setor de Musicoterapia Neurológica e Neurorreabilitação (NMT)
                </span>
                <span className="text-[11px] text-[#727971] block font-mono">
                  CNES: 7482910/SP • CNPJ: 14.829.102/0001-44 • RT: Dra. Gabriela Vasconcelos (CRMT-SP 0842)
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#E2F1E6] flex items-center justify-center text-[#21432D] font-lexend font-bold text-xs shrink-0">
                RESONARE
              </div>
            </div>

            {/* Título do Documento */}
            <div className="text-center py-2">
              <h1 className="font-lexend font-bold text-base sm:text-lg text-[#1E1B17] uppercase tracking-wide">
                {activeReport.titulo}
              </h1>
              <p className="text-xs text-[#635F59] mt-0.5">
                Finalidade: {activeReport.finalidade}
              </p>
            </div>

            {/* Seções Estruturadas do Relatório */}
            <div className="space-y-4">
              {activeReport.secoes.map((sec, idx) => (
                <div key={idx} className="space-y-1.5">
                  <h4 className="font-lexend font-bold text-xs text-[#1E1B17] uppercase tracking-wider bg-[#F9F6F0] p-2 rounded-lg border border-[#EAE3D8]">
                    {sec.tituloSecao}
                  </h4>
                  <p className="text-xs text-[#414942] leading-relaxed whitespace-pre-line px-2">
                    {sec.conteudo}
                  </p>
                </div>
              ))}
            </div>

            {/* Carimbo e Assinatura Digital do Terapeuta Responsável */}
            <div className="pt-6 border-t border-[#E8E1DA] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-semibold mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Documento Assinado Digitalmente (ICP-Brasil / Medida Provisória 2.200-2)</span>
                </div>
                <span className="text-[10px] text-[#727971] font-mono block">
                  Hash de Verificação: SHA256:7F82A9C0E2B4419D
                </span>
              </div>

              <div className="border-t border-[#1E1B17]/40 pt-2 text-center w-60">
                <strong className="text-xs font-lexend text-[#1E1B17] block">
                  Dra. Beatriz Santos
                </strong>
                <span className="text-[11px] text-[#635F59] block">
                  Musicoterapeuta Clínica (CRMT 0482)
                </span>
                <span className="text-[10px] text-[#727971] block">
                  Especialista em NMT • Thaut Fellow
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* ================= RODAPÉ ================= */}
        <div className="p-4 bg-[#FAF5EE] border-t border-[#E8E1DA] flex items-center justify-between">
          <span className="text-xs text-[#727971]">
            Válido em todo o território nacional para instrução processual e administrativa
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] font-lexend font-bold text-xs hover:bg-white transition-colors"
          >
            Fechar Central
          </button>
        </div>

      </div>
    </div>
  );
};
