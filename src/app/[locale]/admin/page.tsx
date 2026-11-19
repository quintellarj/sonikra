import React from 'react';
import { Shield, Database, Users, Lock } from 'lucide-react';
import { TactileCard } from '../../../components/ui/TactileCard.tsx';
import { getDictionary, ResonareLocale } from '../../../lib/i18n/index.ts';

export interface AdminPageProps {
  params?: { locale?: ResonareLocale };
}

const POSTGRES_CORE_TABLES = [
  { name: 'institutions', desc: 'Unidades clínicas, escolas especiais (APAEs) e centros NMT' },
  { name: 'users_rbac', desc: 'Controle de acesso baseado em papéis (Admin, Therapist, Caregiver, Patient)' },
  { name: 'patients', desc: 'Prontuários neurofuncionais e linha de base neuromotora' },
  { name: 'sensory_profiles', desc: 'Salvaguardas acústicas individuais (corte Hz, ataque ms e teto ≤ 65 dBA)' },
  { name: 'musical_prescriptions', desc: 'Parâmetros musicais adaptativos prescritos pelo terapeuta' },
  { name: 'therapy_sessions', desc: 'Registro consolidado de sessões clínicas e domiciliares' },
  { name: 'session_telemetry_events', desc: 'Série temporal de toques pentatônicos e latência motora (ms)' },
  { name: 'ai_clinical_assessments', desc: 'Laudos estruturados JSONB gerados pelo Google Gemini SDK' },
];

/**
 * Painel de Gestão Institucional e Governança RBAC (src/app/[locale]/admin/page.tsx)
 */
export default function AdminPage({ params }: AdminPageProps) {
  const locale: ResonareLocale = params?.locale || 'pt';
  const dict = getDictionary(locale);

  return (
    <div className="space-y-6">
      <TactileCard tone="slate">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-900 border border-indigo-300 flex items-center justify-center">
            <Shield className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">{dict.dashboards.adminTitle}</h1>
            <p className="text-xs text-slate-600">{dict.roles.admin}</p>
          </div>
        </div>
      </TactileCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <TactileCard tone="mint" title="Papéis RBAC Ativos" subtitle="Segregação clínica de funções">
          <div className="flex items-center gap-2 text-xs text-emerald-950 font-semibold">
            <Users className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <span>Admin • Therapist • Caregiver • Patient</span>
          </div>
        </TactileCard>

        <TactileCard tone="indigo" title="Arquitetura PostgreSQL" subtitle="src/lib/db/schema.sql">
          <div className="flex items-center gap-2 text-xs text-indigo-950 font-semibold">
            <Database className="w-4 h-4 text-indigo-700" aria-hidden="true" />
            <span>8 Tabelas Relacionais + Índices de Telemetria</span>
          </div>
        </TactileCard>

        <TactileCard tone="slate" title="Conformidade & Segurança" subtitle="WCAG 2.1 AAA • LGPD Art. 11">
          <div className="flex items-center gap-2 text-xs text-slate-800 font-semibold">
            <Lock className="w-4 h-4 text-slate-700" aria-hidden="true" />
            <span>Hitboxes ≥ 44x44px • Limiter Acústico ≤ 65 dBA</span>
          </div>
        </TactileCard>
      </div>

      <TactileCard
        title="Catálogo DDL PostgreSQL (8 Tabelas Core do Resonare)"
        subtitle="Definidas em src/lib/db/schema.sql"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {POSTGRES_CORE_TABLES.map((tbl, idx) => (
            <div
              key={tbl.name}
              className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-emerald-100 text-emerald-950 text-xs font-bold shrink-0">
                {idx + 1}
              </span>
              <div>
                <code className="text-xs font-bold text-indigo-900">{tbl.name}</code>
                <p className="text-xs text-slate-600 mt-0.5">{tbl.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </TactileCard>
    </div>
  );
}

