import React, { useState, useEffect } from 'react';
import { CLINICAL_SERVICES, ServiceItem } from '../data/servicesData.ts';
import {
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Shield,
  Stethoscope,
  Clock,
  BookOpen,
  Send,
  Building,
  GraduationCap,
  Heart,
  Activity,
  Layers,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

interface ServiceDetailViewProps {
  initialServiceId?: string;
  onSelectService?: (serviceId: string) => void;
  onBackToLanding: () => void;
  onRequestService: (serviceName: string) => void;
}

export const ServiceDetailView: React.FC<ServiceDetailViewProps> = ({
  initialServiceId = 'implantacao-clinica',
  onSelectService,
  onBackToLanding,
  onRequestService,
}) => {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(initialServiceId);

  useEffect(() => {
    setSelectedServiceId(initialServiceId);
  }, [initialServiceId]);

  const handleSelectService = (id: string) => {
    setSelectedServiceId(id);
    if (onSelectService) {
      onSelectService(id);
    }
  };

  const currentService: ServiceItem =
    CLINICAL_SERVICES.find((s) => s.id === selectedServiceId) || CLINICAL_SERVICES[0];

  const getServiceIcon = (id: string) => {
    switch (id) {
      case 'implantacao-clinica':
        return Stethoscope;
      case 'piloto-pedagogico':
        return GraduationCap;
      case 'acesso-domiciliar':
        return Heart;
      case 'hospitalar-paliativo':
        return Activity;
      case 'pesquisa-inovacao':
        return BookOpen;
      default:
        return Sparkles;
    }
  };

  const ServiceIcon = getServiceIcon(currentService.id);

  return (
    <div className="min-h-screen bg-[#FFF8F1] text-[#1E1B17] font-atkinson py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Breadcrumb & Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8DFD5]">
          <button
            onClick={onBackToLanding}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#3E674B]" />
            <span>Voltar ao Início</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-lexend text-[#635F59]">Serviços Disponíveis:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] text-[11px] font-lexend font-bold border border-[#7CA787]/30">
              {CLINICAL_SERVICES.length} Programas Especializados
            </span>
          </div>
        </div>

        {/* Services Navigation Selector Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {CLINICAL_SERVICES.map((s) => {
            const Icon = getServiceIcon(s.id);
            const isSelected = s.id === currentService.id;
            return (
              <button
                key={s.id}
                onClick={() => handleSelectService(s.id)}
                className={`flex items-center gap-2 p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#3E674B] text-white border-[#3E674B] shadow-md ring-2 ring-[#7CA787]/40'
                    : 'bg-white text-[#414942] border-[#E8DFD5] hover:bg-[#F9F5EE]'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#E2F1E6] text-[#21432D]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="truncate">
                  <span className="text-[11px] font-lexend font-bold block truncate">{s.title}</span>
                  <span
                    className={`text-[9px] block truncate ${
                      isSelected ? 'text-white/80' : 'text-[#857E74]'
                    }`}
                  >
                    {s.category}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Hero Section of Selected Service */}
        <div className="bg-white rounded-3xl border border-[#E8DFD5] p-6 sm:p-8 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-linear-to-br from-[#7CA787]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#E2F1E6] text-[#21432D] text-xs font-lexend font-bold border border-[#7CA787]/40 flex items-center gap-1.5">
                  <ServiceIcon className="w-3.5 h-3.5 text-[#3E674B]" />
                  {currentService.badge}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#FAF5EE] text-[#554E45] text-[11px] font-lexend font-semibold border border-[#E0D9D1]">
                  {currentService.category}
                </span>
                <span className="text-xs text-[#857E74] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Duração Sugerida: {currentService.suggestedSessionDuration}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-lexend font-bold text-[#1E1B17] tracking-tight">
                {currentService.title}
              </h1>

              <p className="text-sm sm:text-base font-lexend text-[#3E674B] font-medium leading-relaxed">
                {currentService.tagline}
              </p>

              <p className="text-xs sm:text-sm text-[#554E45] font-atkinson leading-relaxed">
                {currentService.fullDescription}
              </p>
            </div>

            {/* Quick Action Box */}
            <div className="shrink-0 flex flex-col gap-3 p-5 rounded-2xl bg-[#FAF5EE] border border-[#E8DFD5] text-center min-w-65">
              <span className="text-[11px] font-lexend font-bold text-[#3E674B] uppercase tracking-wider">
                Solicitação Oficial
              </span>
              <p className="text-xs text-[#635F59]">
                Disponibilize este serviço para sua instituição ou família.
              </p>
              <button
                onClick={() => onRequestService(currentService.formServiceName)}
                className="w-full py-3 px-4 rounded-xl bg-[#21432D] hover:bg-[#183322] text-white text-xs font-lexend font-bold transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#A5D1AF]" />
                <span>Solicitar Este Serviço</span>
              </button>
              <span className="text-[10px] text-[#857E74]">
                Resposta formal e validação em até 24h úteis.
              </span>
            </div>
          </div>
        </div>

        {/* Structured 4-Column Details Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: Objetivos Clínicos */}
          <div className="bg-white rounded-2xl border border-[#E8DFD5] p-5 shadow-xs flex flex-col h-full">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-[#F0EAE1]">
              <div className="w-7 h-7 rounded-lg bg-[#E2F1E6] text-[#21432D] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-[#3E674B]" />
              </div>
              <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                Objetivos Clínicos & Terapêuticos
              </h3>
            </div>
            <ul className="space-y-2.5 flex-1">
              {currentService.clinicalObjectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-[#414942] leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3E674B] mt-1.5 shrink-0" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Card 2: Público-Alvo e Indicações */}
          <div className="bg-white rounded-2xl border border-[#E8DFD5] p-5 shadow-xs flex flex-col h-full">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-[#F0EAE1]">
              <div className="w-7 h-7 rounded-lg bg-[#FAF0E6] text-[#6C4B18] flex items-center justify-center">
                <Building className="w-4 h-4 text-[#8C5D1E]" />
              </div>
              <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                Público-Alvo & Instituições Atendidas
              </h3>
            </div>
            <ul className="space-y-2.5 flex-1">
              {currentService.targetAudience.map((target, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-[#414942] leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C5D1E] mt-1.5 shrink-0" />
                  <span>{target}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Card 3: Técnicas NMT Utilizadas */}
          <div className="bg-white rounded-2xl border border-[#E8DFD5] p-5 shadow-xs flex flex-col h-full">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-[#F0EAE1]">
              <div className="w-7 h-7 rounded-lg bg-[#EAE6F8] text-[#5A3EA6] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-[#5A3EA6]" />
              </div>
              <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                Técnicas Neurocientíficas (NMT)
              </h3>
            </div>
            <div className="space-y-3 flex-1">
              {currentService.nmtTechniques.map((tech, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#FAF8F5] border border-[#ECE5DC]">
                  <span className="text-xs font-lexend font-bold text-[#21432D] block mb-1">
                    {tech.name}
                  </span>
                  <p className="text-[11px] text-[#554E45] leading-relaxed">{tech.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Card 4: O Que Está Incluído / Entregáveis */}
          <div className="bg-white rounded-2xl border border-[#E8DFD5] p-5 shadow-xs flex flex-col h-full">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-[#F0EAE1]">
              <div className="w-7 h-7 rounded-lg bg-[#E4F1FA] text-[#126397] flex items-center justify-center">
                <Layers className="w-4 h-4 text-[#126397]" />
              </div>
              <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                O Que Está Incluído no Programa
              </h3>
            </div>
            <ul className="space-y-2.5 flex-1">
              {currentService.deliverables.map((deliv, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-[#414942] leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#3E674B] shrink-0 mt-0.5" />
                  <span>{deliv}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Evidence & Equipment Bottom Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-[#E8F3EA] rounded-2xl border border-[#A5D1AF] p-5 flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-[#3E674B] text-white flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h4 className="font-lexend font-bold text-xs text-[#21432D] uppercase tracking-wide">
                Base em Evidências Neurocientíficas
              </h4>
              <p className="text-xs text-[#3E674B] leading-relaxed">
                {currentService.evidenceSummary}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8DFD5] p-5 flex flex-col justify-center">
            <h4 className="font-lexend font-bold text-xs text-[#1E1B17] mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#3E674B]" />
              Requisitos Técnicos Básicos
            </h4>
            <ul className="space-y-1 text-[11px] text-[#554E45]">
              {currentService.equipmentNeeded.map((eq, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-[#7CA787]" />
                  <span>{eq}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom CTA Bar */}
        <div className="p-6 rounded-3xl bg-linear-to-r from-[#21432D] to-[#3E674B] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div>
            <h3 className="font-lexend font-bold text-lg">
              Pronto para iniciar com o {currentService.title}?
            </h3>
            <p className="text-xs text-[#D8EFE0]">
              Preencha o formulário e nossa equipe clínica configurará seu protocolo sob medida.
            </p>
          </div>
          <button
            onClick={() => onRequestService(currentService.formServiceName)}
            className="px-6 py-3 rounded-xl bg-white text-[#21432D] text-xs font-lexend font-bold hover:bg-[#F2FAF4] transition-all flex items-center gap-2 shrink-0 shadow-md cursor-pointer"
          >
            <span>Preencher Solicitação de Serviço</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
