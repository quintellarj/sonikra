import React from 'react';
import { Shield, Stethoscope, Heart, Sparkles, ArrowRight } from 'lucide-react';
import { getDictionary, ResonareLocale } from '../../lib/i18n/index.ts';
import { TactileCard } from '../../components/ui/TactileCard.tsx';
import { AccessibleButton } from '../../components/ui/AccessibleButton.tsx';
import { PentatonicSession } from '../../components/audio/PentatonicSession.tsx';

export interface LocaleLandingPageProps {
  params?: {
    locale?: ResonareLocale;
  };
  onNavigateRole?: (roleRoute: 'student' | 'tutor' | 'therapist' | 'admin') => void;
}

/**
 * Landing Page Institucional com Gateway de Login RBAC (src/app/[locale]/page.tsx)
 */
export default function LocaleLandingPage({ params, onNavigateRole }: LocaleLandingPageProps) {
  const locale: ResonareLocale = params?.locale || 'pt';
  const dict = getDictionary(locale);

  const gateways = [
    {
      id: 'student' as const,
      title: dict.roles.patient,
      description: dict.dashboards.studentTitle,
      href: `/${locale}/student`,
      icon: Sparkles,
      tone: 'mint' as const,
    },
    {
      id: 'tutor' as const,
      title: dict.roles.caregiver,
      description: dict.dashboards.tutorTitle,
      href: `/${locale}/tutor`,
      icon: Heart,
      tone: 'indigo' as const,
    },
    {
      id: 'therapist' as const,
      title: dict.roles.therapist,
      description: dict.dashboards.therapistTitle,
      href: `/${locale}/therapist`,
      icon: Stethoscope,
      tone: 'mint' as const,
    },
    {
      id: 'admin' as const,
      title: dict.roles.admin,
      description: dict.dashboards.adminTitle,
      href: `/${locale}/admin`,
      icon: Shield,
      tone: 'slate' as const,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Hero Institucional */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-50 via-slate-50 to-indigo-50 border border-slate-200 p-8 sm:p-10">
        <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-semibold mb-4">
          {dict.landing.badge}
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight max-w-3xl">
          {dict.landing.heroTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-700 mt-3 max-w-2xl leading-relaxed">
          {dict.landing.heroSubtitle}
        </p>
      </section>

      {/* Gateway RBAC */}
      <section aria-labelledby="rbac-gateway-heading" className="space-y-4">
        <div>
          <h2 id="rbac-gateway-heading" className="text-xl font-bold text-slate-900">
            {dict.landing.gatewayTitle}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">{dict.landing.gatewaySubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {gateways.map((gate) => {
            const Icon = gate.icon;
            return (
              <TactileCard key={gate.id} tone={gate.tone} className="flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-indigo-800" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{gate.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{gate.description}</p>
                </div>

                <div className="mt-6">
                  <AccessibleButton
                    variant={gate.tone}
                    onClick={() => {
                      if (onNavigateRole) {
                        onNavigateRole(gate.id);
                      } else if (typeof window !== 'undefined') {
                        window.location.href = gate.href;
                      }
                    }}
                    aria-label={`Acessar ${gate.title}`}
                    className="w-full justify-between"
                  >
                    <span>{gate.title}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </AccessibleButton>
                </div>
              </TactileCard>
            );
          })}
        </div>
      </section>

      {/* Demonstração Ao Vivo do Player Pentatônico C4-A4 */}
      <PentatonicSession targetBpm={60} />
    </div>
  );
}

