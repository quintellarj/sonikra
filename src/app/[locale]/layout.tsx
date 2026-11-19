import React from 'react';
import { Radio, ShieldCheck } from 'lucide-react';
import { LanguageSwitcher } from '../../components/navigation/LanguageSwitcher.tsx';
import { getDictionary, ResonareLocale } from '../../lib/i18n/index.ts';

export interface LocaleLayoutProps {
  children: React.ReactNode;
  params?: {
    locale?: ResonareLocale;
  };
}

/**
 * Shell Global Next.js App Router (src/app/[locale]/layout.tsx)
 * - Header acessível WCAG 2.1 AAA
 * - Seletor de idiomas com bandeiras no canto superior direito
 * - Paleta sensorial suave (slate, indigo, menta)
 */
export default function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale: ResonareLocale = params?.locale || 'pt';
  const dict = getDictionary(locale);

  return (
    <div
      lang={locale}
      className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-emerald-200 selection:text-slate-950"
    >
      <a
        href="#resonare-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-indigo-900 focus:text-white focus:text-xs focus:font-bold"
      >
        {dict.navigation.skipToContent}
      </a>

      {/* Header Global com LanguageSwitcher no canto superior direito */}
      <header className="sticky top-0 z-40 w-full bg-slate-50/90 backdrop-blur-md border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center justify-center">
              <Radio className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-slate-900">
                Resonare
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                {dict.landing.badge}
              </span>
            </div>
          </div>

          <LanguageSwitcher currentLocale={locale} position="inline" />
        </div>
      </header>

      <main
        id="resonare-main-content"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 focus:outline-none"
      >
        {children}
      </main>
    </div>
  );
}

