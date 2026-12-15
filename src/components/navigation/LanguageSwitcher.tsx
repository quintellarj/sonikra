import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { SupportedLocale } from '../../i18n/index.ts';
import { useLocale } from '../../hooks/useLocale.ts';

export interface LanguageOption {
  code: SupportedLocale;
  emoji: string;
  label: string;
  nativeName: string;
  displayLabel: string;
  regionLabel: string;
  ariaLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'pt',
    emoji: '🇧🇷',
    label: 'PT',
    nativeName: 'Português',
    displayLabel: 'Português - PT',
    regionLabel: 'Brasil (PT-BR)',
    ariaLabel: 'Mudar idioma para Português - PT (Brasil)',
  },
  {
    code: 'en',
    emoji: '🇺🇸',
    label: 'EN',
    nativeName: 'English',
    displayLabel: 'English - EN',
    regionLabel: 'United States (EN-US)',
    ariaLabel: 'Switch language to English - EN (United States)',
  },
  {
    code: 'es',
    emoji: '🇪🇸',
    label: 'ES',
    nativeName: 'español',
    displayLabel: 'español - ES',
    regionLabel: 'España / Latinoamérica (ES)',
    ariaLabel: 'Cambiar idioma a español - ES',
  },
  {
    code: 'fr',
    emoji: '🇫🇷',
    label: 'FR',
    nativeName: 'français',
    displayLabel: 'français - FR',
    regionLabel: 'France / Francophonie (FR)',
    ariaLabel: 'Changer la langue en français - FR',
  },
];

/**
 * Renderiza bandeiras vetoriais nítidas em SVG para garantir exibição perfeita
 * no Windows (onde emojis Unicode de bandeira aparecem apenas como letras BR/US/ES/FR).
 */
export const CountryFlagSvg: React.FC<{ code: SupportedLocale; className?: string }> = ({
  code,
  className = 'w-5 h-3.5',
}) => {
  switch (code) {
    case 'pt': // 🇧🇷 Brasil
      return (
        <svg
          viewBox="0 0 28 20"
          className={`${className} rounded-[2px] shadow-2xs shrink-0 overflow-hidden`}
          aria-hidden="true"
        >
          <rect width="28" height="20" fill="#009B3A" />
          <polygon points="14,2.2 25.5,10 14,17.8 2.5,10" fill="#FEDF00" />
          <circle cx="14" cy="10" r="4.2" fill="#002776" />
          <path
            d="M10.1,9.2 C12.5,8.2 15.8,8.6 17.9,10.5"
            stroke="#FFFFFF"
            strokeWidth="1.1"
            fill="none"
          />
        </svg>
      );

    case 'en': // 🇺🇸 Estados Unidos
      return (
        <svg
          viewBox="0 0 28 20"
          className={`${className} rounded-[2px] shadow-2xs shrink-0 overflow-hidden`}
          aria-hidden="true"
        >
          <rect width="28" height="20" fill="#FFFFFF" />
          <rect y="0" width="28" height="2.2" fill="#B22234" />
          <rect y="4.4" width="28" height="2.2" fill="#B22234" />
          <rect y="8.8" width="28" height="2.2" fill="#B22234" />
          <rect y="13.2" width="28" height="2.2" fill="#B22234" />
          <rect y="17.6" width="28" height="2.4" fill="#B22234" />
          <rect width="12.5" height="11" fill="#3C3B6E" />
          <circle cx="3" cy="2.8" r="0.75" fill="#FFFFFF" />
          <circle cx="6.2" cy="2.8" r="0.75" fill="#FFFFFF" />
          <circle cx="9.4" cy="2.8" r="0.75" fill="#FFFFFF" />
          <circle cx="4.6" cy="5.5" r="0.75" fill="#FFFFFF" />
          <circle cx="7.8" cy="5.5" r="0.75" fill="#FFFFFF" />
          <circle cx="3" cy="8.2" r="0.75" fill="#FFFFFF" />
          <circle cx="6.2" cy="8.2" r="0.75" fill="#FFFFFF" />
          <circle cx="9.4" cy="8.2" r="0.75" fill="#FFFFFF" />
        </svg>
      );

    case 'es': // 🇪🇸 Espanha
      return (
        <svg
          viewBox="0 0 28 20"
          className={`${className} rounded-[2px] shadow-2xs shrink-0 overflow-hidden`}
          aria-hidden="true"
        >
          <rect width="28" height="5" fill="#AA151B" />
          <rect y="5" width="28" height="10" fill="#F1BF00" />
          <rect y="15" width="28" height="5" fill="#AA151B" />
          <rect x="6" y="7.2" width="2.8" height="4.8" rx="0.8" fill="#AA151B" />
        </svg>
      );

    case 'fr': // 🇫🇷 França
      return (
        <svg
          viewBox="0 0 28 20"
          className={`${className} rounded-[2px] shadow-2xs shrink-0 overflow-hidden`}
          aria-hidden="true"
        >
          <rect width="9.33" height="20" fill="#002395" />
          <rect x="9.33" width="9.34" height="20" fill="#FFFFFF" />
          <rect x="18.67" width="9.33" height="20" fill="#ED2939" />
        </svg>
      );
  }
};

export interface LanguageSwitcherProps {
  /** Idioma ativo controlado externamente (opcional; usa useLocale por padrão) */
  currentLocale?: SupportedLocale;
  /** Callback disparado ao alterar o idioma */
  onLocaleChange?: (locale: SupportedLocale) => void;
  /** Posicionamento embutido no header ('inline') ou fixo no topo direito ('fixed') */
  position?: 'fixed' | 'inline';
  /** Classes utilitárias extras do Tailwind */
  className?: string;
}

/**
 * Seletor de idiomas estilo dropdown popover com bandeiras nítidas e radio buttons
 * (inspirado no padrão de referência com acessibilidade WCAG 2.1 AAA).
 */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  currentLocale,
  onLocaleChange,
  position = 'inline',
  className = '',
}) => {
  const { locale: hookLocale, setLocale: setHookLocale } = useLocale();
  const activeLocale = currentLocale ?? hookLocale;
  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === activeLocale) || LANGUAGE_OPTIONS[0];

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeTimeoutRef = useRef<number | null>(null);

  // Fecha o menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const handleSelectLanguage = (option: LanguageOption) => {
    setHookLocale(option.code);
    if (onLocaleChange) {
      onLocaleChange(option.code);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = option.code;
    }
    setAnnouncement(`Idioma alterado para ${option.displayLabel}`);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setIsOpen(true);
      const currentIdx = LANGUAGE_OPTIONS.findIndex((o) => o.code === activeLocale);
      window.setTimeout(() => {
        itemRefs.current[Math.max(0, currentIdx)]?.focus();
      }, 20);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const total = LANGUAGE_OPTIONS.length;

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      itemRefs.current[(index + 1) % total]?.focus();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      itemRefs.current[(index - 1 + total) % total]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      itemRefs.current[total - 1]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  const positionClasses =
    position === 'fixed' ? 'fixed top-3 right-4 z-50' : 'relative inline-block';

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`${positionClasses} font-lexend ${className}`}
    >
      {/* Botão Gatilho Compacto (Bandeira + Código + Seta) */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Idioma atual: ${activeOption.displayLabel}. Pressione para alterar idioma`}
        className={`inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all duration-150 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3E674B] focus-visible:ring-offset-2 ${
          isOpen
            ? 'bg-white text-[#1E1B17] border-[#3E674B] shadow-xs'
            : 'bg-white/90 text-[#1E1B17] border-[#D8CEBF] hover:border-[#3E674B] hover:bg-white shadow-2xs'
        }`}
      >
        <CountryFlagSvg code={activeOption.code} className="w-5 h-3.5" />
        <span className="tracking-tight text-xs font-extrabold">{activeOption.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#635F59] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#3E674B]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Popover Dropdown Estilo Referência com Seta Superior e Radio Buttons */}
      {isOpen && (
        <div
          role="menu"
          aria-label="Selecionar idioma da plataforma"
          className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-white border border-[#D8CEBF] shadow-xl p-3.5 z-50 animate-fade-in text-left"
        >
          {/* Seta triangular superior apontando para o botão */}
          <div
            aria-hidden="true"
            className="absolute -top-2 right-5 w-3.5 h-3.5 bg-white border-l border-t border-[#D8CEBF] rotate-45"
          />

          <p className="text-[11px] font-semibold text-[#635F59] px-1.5 pb-2 border-b border-slate-100">
            Alterar idioma / Language
          </p>

          <div className="divide-y divide-slate-100 my-1">
            {LANGUAGE_OPTIONS.map((option, idx) => {
              const isSelected = activeLocale === option.code;

              return (
                <button
                  key={option.code}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  aria-label={`${option.ariaLabel} (${option.emoji})`}
                  onClick={() => handleSelectLanguage(option)}
                  onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                  className="w-full flex items-center justify-between gap-2.5 min-h-[44px] px-2 py-2 rounded-xl hover:bg-[#FAF5EE] transition-colors cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3E674B]"
                >
                  <div className="flex items-center gap-2.5">
                    {/* Indicador Radio Button igual à referência */}
                    <span
                      aria-hidden="true"
                      className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'border-[#3E674B] bg-white'
                          : 'border-slate-300 group-hover:border-[#3E674B]'
                      }`}
                    >
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                      )}
                    </span>

                    <span
                      data-no-translate="true"
                      className={`text-xs ${
                        isSelected
                          ? 'font-bold text-[#1E1B17]'
                          : 'font-medium text-slate-700 group-hover:text-[#1E1B17]'
                      }`}
                    >
                      {option.displayLabel}
                    </span>
                  </div>

                  <CountryFlagSvg code={option.code} className="w-4.5 h-3" />
                </button>
              );
            })}
          </div>

          {/* Rodapé informativo de região ativa (igual à referência) */}
          <div className="mt-2 pt-2.5 border-t border-slate-100 px-1.5">
            <div className="flex items-center gap-2 text-[11px] text-slate-600">
              <CountryFlagSvg code={activeOption.code} className="w-4 h-3" />
              <span className="leading-tight">
                Você está no <strong className="text-slate-800">Resonare</strong>
              </span>
            </div>
            <span className="block text-[10px] font-semibold text-[#3E674B] mt-1">
              Região ativa: {activeOption.regionLabel}
            </span>
          </div>
        </div>
      )}

      {/* Anúncio acessível para leitores de tela */}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </div>
  );
};

export default LanguageSwitcher;
