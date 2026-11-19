import React, { useState } from 'react';
import {
  Check,
  Sparkles,
  ShieldCheck,
  Building,
  School,
  Database,
  ArrowRight,
  HelpCircle,
  Zap,
  Heart,
  Stethoscope,
  Activity,
} from 'lucide-react';
import { PRICING_TIERS, PricingTier } from '../data/aiAndPricingData.ts';
import { useClinical } from '../context/ClinicalContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';

export const PricingPlansView: React.FC = () => {
  const { setActiveView } = useClinical();
  const { setIsLoginModalOpen } = useAuth();
  const [billingCycle, setBillingCycle] = useState<'mensal' | 'anual'>('mensal');

  // Filtrando rigorosamente apenas o Plano Clínico Pro e o Plano Institucional
  const selectedTiers = PRICING_TIERS.filter(
    (tier) => tier.id === 'clinico' || tier.id === 'institucional'
  );

  const handleSelectTier = (tier: PricingTier) => {
    if (tier.id === 'institucional') {
      setActiveView('school_apae');
    } else {
      setActiveView('clinical');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F1] flex flex-col items-center py-8 px-4 sm:px-6 lg:px-8 font-atkinson">
      <div className="w-full max-w-5xl flex flex-col gap-10">
        
        {/* ================= HEADER DOS PLANOS ================= */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E2F1E6] border border-[#7CA787]/30 text-xs font-lexend font-bold text-[#21432D] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#3E674B]" />
            <span>Planos Clínicos &amp; Institucionais &bull; LGPD Art. 11 em Saúde</span>
          </div>

          <h1 className="font-lexend font-bold text-3xl sm:text-4xl lg:text-5xl text-[#1E1B17] tracking-tight leading-tight">
            Planos Sob Medida para sua Prática
          </h1>

          <p className="text-base text-[#554E45] max-w-2xl mx-auto leading-relaxed">
            Seja para atendimentos em consultório particular ou para gestão integrada em redes de apoio, APAEs e hospitais.
          </p>

          {/* Toggle Mensal / Anual Elegante */}
          <div className="pt-3 flex items-center justify-center gap-3">
            <span
              className={`text-xs sm:text-sm font-lexend transition-colors ${
                billingCycle === 'mensal' ? 'font-bold text-[#1E1B17]' : 'text-[#727971]'
              }`}
            >
              Faturamento Mensal
            </span>

            <button
              onClick={() => setBillingCycle(billingCycle === 'mensal' ? 'anual' : 'mensal')}
              className="w-13 h-7 rounded-full bg-[#3E674B] p-1 relative transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#3E674B]/40 cursor-pointer shadow-inner"
              aria-label="Alternar ciclo de faturamento entre mensal e anual"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
                  billingCycle === 'anual' ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>

            <span
              className={`text-xs sm:text-sm font-lexend flex items-center gap-1.5 transition-colors ${
                billingCycle === 'anual' ? 'font-bold text-[#1E1B17]' : 'text-[#727971]'
              }`}
            >
              <span>Faturamento Anual</span>
              <span className="text-[10px] font-lexend font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 uppercase tracking-wide">
                20% OFF
              </span>
            </span>
          </div>
        </div>

        {/* ================= GRID DE 2 CARDS LADO A LADO ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          {selectedTiers.map((tier) => {
            const isClinico = tier.id === 'clinico';
            const priceValue =
              billingCycle === 'anual'
                ? isClinico
                  ? 'R$ 151'
                  : 'R$ 544'
                : tier.precoMensal;

            const periodLabel =
              billingCycle === 'anual' ? '/mês no plano anual' : '/mês no plano mensal';

            return (
              <div
                key={tier.id}
                className={`rounded-[2.5rem] p-7 sm:p-9 border-2 transition-all duration-300 flex flex-col justify-between relative shadow-sm hover:shadow-xl ${
                  isClinico
                    ? 'bg-linear-to-b from-[#FAF5EE] to-[#EBF3ED] border-[#3E674B] ring-2 ring-[#3E674B]/15'
                    : 'bg-[#FAF5EE] border-[#D8CEBF] hover:border-[#126397]/50'
                }`}
              >
                {/* Badge Superior Destacado */}
                {isClinico ? (
                  <div className="absolute -top-4 left-8 bg-[#21432D] text-white text-xs font-lexend font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-md flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#A5D1AF]" />
                    <span>Mais Escolhido por Terapeutas</span>
                  </div>
                ) : (
                  <div className="absolute -top-4 left-8 bg-[#126397] text-white text-xs font-lexend font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-md flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-sky-200" />
                    <span>Redes &bull; APAEs &bull; Hospitais</span>
                  </div>
                )}

                <div>
                  {/* Topo do Card: Ícone e Badge Secundário */}
                  <div className="flex items-center justify-between mb-4 pt-1">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-xs ${
                        isClinico ? 'bg-[#E2F1E6]' : 'bg-[#E4F1FA]'
                      }`}
                    >
                      {tier.iconeEmoji}
                    </div>
                    <span
                      className={`text-xs font-lexend font-semibold px-3 py-1 rounded-full border ${
                        isClinico
                          ? 'bg-[#E2F1E6] text-[#21432D] border-[#7CA787]/40'
                          : 'bg-[#E4F1FA] text-[#126397] border-[#6CACE4]/40'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  </div>

                  {/* Nome do Plano */}
                  <h3 className="font-lexend font-bold text-2xl sm:text-3xl text-[#1E1B17] tracking-tight">
                    {tier.nome}
                  </h3>

                  {/* Descrição Acolhedora */}
                  <p className="text-sm text-[#554E45] mt-2 leading-relaxed min-h-12">
                    {tier.descricao}
                  </p>

                  {/* Preço e Faturamento */}
                  <div className="mt-5 pt-5 border-t border-[#E8E1DA] mb-6">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl font-lexend font-extrabold text-[#1E1B17] tracking-tight">
                        {priceValue}
                      </span>
                      <span className="text-xs sm:text-sm font-lexend font-medium text-[#727971]">
                        {periodLabel}
                      </span>
                    </div>
                    <span className="text-xs text-[#727971] block mt-1.5">
                      Público recomendado: <strong className="text-[#38332B]">{tier.publicoAlvo}</strong>
                    </span>
                  </div>

                  {/* Limites Operacionais Estruturados */}
                  <div className="p-4 rounded-2xl bg-white/80 backdrop-blur-xs border border-[#E8E1DA] space-y-2 mb-6">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#727971] font-medium">Capacidade de Pacientes:</span>
                      <strong className="font-lexend text-[#1E1B17]">{tier.limites.pacientes}</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#727971] font-medium">Acessos Profissionais:</span>
                      <strong className="font-lexend text-[#1E1B17]">{tier.limites.profissionais}</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#727971] font-medium">Laudos &amp; Documentos:</span>
                      <strong className="font-lexend text-[#1E1B17]">{tier.limites.laudos}</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#727971] font-medium">Motor de IA NMT:</span>
                      <strong className="font-lexend text-[#1E1B17]">{tier.limites.iaClinicalNMT}</strong>
                    </div>
                  </div>

                  {/* Lista de Recursos Inclusos */}
                  <div className="space-y-3 mb-8">
                    <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#1E1B17] block">
                      Recursos e Módulos Inclusos:
                    </span>
                    {tier.recursosInclusos.map((recurso, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#414942]">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isClinico
                              ? 'bg-[#E2F1E6] text-[#21432D]'
                              : 'bg-[#E4F1FA] text-[#126397]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <span className="leading-snug">{recurso}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Botão de Ação CTA */}
                <button
                  onClick={() => handleSelectTier(tier)}
                  className={`w-full py-4 rounded-2xl font-lexend text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                    isClinico
                      ? 'bg-[#21432D] text-white hover:bg-[#183322] hover:shadow-md'
                      : 'bg-[#126397] text-white hover:bg-[#0D4D77] hover:shadow-md'
                  }`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* ================= BANNER INSTITUCIONAL, SUS E CONVÊNIOS ================= */}
        <div className="p-7 sm:p-9 rounded-[2.5rem] bg-[#FAF5EE] border border-[#E8E1DA] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
          <div className="flex items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-[#E2F1E6] text-[#21432D] flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-8 h-8 text-[#3E674B]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-lexend font-bold text-lg sm:text-xl text-[#1E1B17]">
                Precisa de Licenciamento Público, FNAS ou Convênio SUS?
              </h3>
              <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed max-w-2xl">
                Emitimos Nota Fiscal de Serviço Eletrônica (NFS-e), fornecemos relatórios de auditoria
                para conselhos tutelares e órgãos reguladores, e oferecemos treinamento com suporte presencial ou
                remoto para mediadores de AEE e secretarias municipais de educação e saúde.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveView('school_apae')}
            className="px-6 py-3.5 rounded-2xl bg-[#3E674B] text-white font-lexend font-bold text-xs sm:text-sm hover:bg-[#34573F] transition-all flex items-center gap-2 shrink-0 shadow-md cursor-pointer"
          >
            <span>Ver Painel Institucional APAE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};

