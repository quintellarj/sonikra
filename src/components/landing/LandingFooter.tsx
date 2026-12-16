import React from 'react';
import { Lock, ArrowRight, ExternalLink } from 'lucide-react';

interface LandingFooterProps {
  onOpenLogin: () => void;
  onScrollToSection: (id: string) => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onOpenLogin,
  onScrollToSection,
}) => (
  <>
    <section className="py-12 px-4 sm:px-8 bg-sonikra-bg-section-alt border-t border-sonikra-border-subtle">
      <div className="max-w-4xl mx-auto text-center">
        <h3 className="font-lexend font-bold text-xl text-[#1E1B17] mb-2">
          Já possui credenciais de acesso ao Sonikra?
        </h3>
        <p className="text-xs sm:text-sm text-[#635F59] mb-6">
          Acesse diretamente seu espaço clínico ou familiar utilizando e-mail e senha cadastrados.
        </p>

        <div className="flex items-center justify-center">
          <button
            onClick={onOpenLogin}
            className="px-8 py-3.5 rounded-2xl bg-[#21432D] text-white text-sm font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-2.5 shadow-md cursor-pointer group"
          >
            <Lock className="w-4 h-4 text-[#A5D1AF]" />
            <span>Entrar com Login e Senha</span>
            <ArrowRight className="w-4 h-4 text-[#A5D1AF] group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>

    <footer className="bg-sonikra-bg-surface border-t border-sonikra-border-subtle py-12 px-4 sm:px-8 text-xs text-sonikra-text-secondary font-atkinson">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-[#E8E1DA]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl overflow-hidden bg-white border border-sonikra-border-subtle flex items-center justify-center shadow-xs shrink-0">
            <img
              src="/logo.jpeg"
              alt="Logo Sonikra"
              className="w-full h-full object-cover scale-125"
            />
          </div>
          <div>
            <span className="font-lexend font-bold text-lg text-[#1E1B17]">Sonikra</span>
            <p className="text-[11px] text-[#727971]">
              Conectando desenvolvimento neurofuncional e sensibilidade sonora.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-lexend font-semibold text-[#554E45]">
          <a
            href="#sobre"
            onClick={(e) => {
              e.preventDefault();
              onScrollToSection('sobre');
            }}
            className="hover:underline cursor-pointer"
          >
            Sobre
          </a>
          <a
            href="#pilares"
            onClick={(e) => {
              e.preventDefault();
              onScrollToSection('pilares');
            }}
            className="hover:underline cursor-pointer"
          >
            Pilares
          </a>
          <a
            href="#amostra-sonora"
            onClick={(e) => {
              e.preventDefault();
              onScrollToSection('amostra-sonora');
            }}
            className="hover:underline cursor-pointer"
          >
            Amostra Sonora
          </a>
          <a
            href="#servicos-especializados"
            onClick={(e) => {
              e.preventDefault();
              onScrollToSection('servicos-especializados');
            }}
            className="hover:underline cursor-pointer"
          >
            Serviços Clínicos
          </a>
          <a
            href="#solicitar-servico"
            onClick={(e) => {
              e.preventDefault();
              onScrollToSection('solicitar-servico');
            }}
            className="hover:underline cursor-pointer"
          >
            Solicitar Serviço
          </a>
          <button onClick={onOpenLogin} className="text-[#3E674B] hover:underline cursor-pointer">
            Login
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#727971]">
        <p>
          &copy; {new Date().getFullYear()} Sonikra Tecnologia em Saúde Mental e Neuroreabilitação. Todos os direitos reservados.
        </p>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <a
            href="https://www.gov.br/anpd/pt-br/assuntos/regulamentacao/lei-geral-de-protecao-de-dados-pessoais-lgpd"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#3E674B] hover:underline transition-colors inline-flex items-center gap-1 text-[#554E45] font-medium cursor-pointer"
            title="Acessar o portal oficial da Lei Geral de Proteção de Dados (LGPD - ANPD)"
          >
            <span>Em conformidade com a LGPD</span>
            <ExternalLink className="w-3 h-3 text-[#727971]" />
          </a>

          <span className="hidden sm:inline text-[#D8CEBF]">&bull;</span>

          <div className="inline-flex items-center gap-1 text-[#554E45]">
            <span>Padrão Internacional</span>
            <a
              href="https://nmtacademy.co"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#3E674B] hover:underline transition-colors font-semibold text-[#1E1B17] inline-flex items-center gap-0.5 ml-0.5 cursor-pointer"
              title="Academy of Neurological Music Therapy (NMT Academy) - Diretrizes Clínicas"
            >
              NMT
              <ExternalLink className="w-2.5 h-2.5 text-[#727971]" />
            </a>
            <span>/</span>
            <a
              href="https://www.wfmt.info"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#3E674B] hover:underline transition-colors font-semibold text-[#1E1B17] inline-flex items-center gap-0.5 cursor-pointer"
              title="World Federation of Music Therapy (WFMT) - Padrões Internacionais"
            >
              WFMT
              <ExternalLink className="w-2.5 h-2.5 text-[#727971]" />
            </a>
          </div>

          <span className="hidden sm:inline text-[#D8CEBF]">&bull;</span>

          <a
            href="https://www.w3.org/WAI/standards-guidelines/wcag/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#3E674B] hover:underline transition-colors inline-flex items-center gap-1 text-[#554E45] font-medium cursor-pointer"
            title="Diretrizes de Acessibilidade para Conteúdo Web (W3C WCAG 2.2 AAA)"
          >
            <span>Acessibilidade WCAG AAA</span>
            <ExternalLink className="w-3 h-3 text-[#727971]" />
          </a>
        </div>
      </div>
    </footer>
  </>
);
