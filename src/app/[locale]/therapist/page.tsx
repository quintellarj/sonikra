import React, { useState } from 'react';
import { Stethoscope, Brain, Activity, Sparkles } from 'lucide-react';
import { TactileCard } from '../../../components/ui/TactileCard.tsx';
import { AccessibleButton } from '../../../components/ui/AccessibleButton.tsx';
import { PentatonicSession, TouchLatencyRecord } from '../../../components/audio/PentatonicSession.tsx';
import { ClinicalReportSchema } from '../../../types/clinical.ts';
import { getDictionary, ResonareLocale } from '../../../lib/i18n/index.ts';

export interface TherapistPageProps {
  params?: { locale?: ResonareLocale };
}

/**
 * Painel Analítico de Telemetria, Prontuário e Avaliação Gemini IA (src/app/[locale]/therapist/page.tsx)
 */
export default function TherapistPage({ params }: TherapistPageProps) {
  const locale: ResonareLocale = params?.locale || 'pt';
  const dict = getDictionary(locale);

  const [touches, setTouches] = useState<TouchLatencyRecord[]>([]);
  const [report, setReport] = useState<ClinicalReportSchema | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);

  const handleGenerateAiAssessment = async () => {
    setIsLoadingAi(true);
    try {
      const response = await fetch('/api/ai-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paciente: {
            id: 'NH-48291',
            nome: 'Lucas Mendonça',
            idade: 9,
            diagnostico_base: 'TEA Nível 2 de Suporte',
            perfil_sensorial: 'Sensibilidade auditiva > 4.2 kHz',
          },
          touches,
          parametros_atuais: { bpm: 60, escala: 'Pentatônica Maior (C4–A4)' },
          idioma: locale,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as ClinicalReportSchema;
        setReport(data);
      }
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <TactileCard tone="mint">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center justify-center">
              <Stethoscope className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                {dict.dashboards.therapistTitle}
              </h1>
              <p className="text-xs text-slate-600">{dict.roles.therapist}</p>
            </div>
          </div>

          <AccessibleButton
            variant="indigo"
            onClick={handleGenerateAiAssessment}
            disabled={isLoadingAi}
          >
            <Brain className="w-4 h-4 mr-2" aria-hidden="true" />
            <span>
              {isLoadingAi ? 'Analisando telemetria...' : dict.dashboards.generateAiReport}
            </span>
          </AccessibleButton>
        </div>
      </TactileCard>

      <PentatonicSession
        targetBpm={60}
        onTelemetryCapture={(_latest, history) => setTouches(history)}
      />

      {report && (
        <TactileCard
          tone="indigo"
          title="Relatório Clínico Estruturado (Google Gemini JSON)"
          subtitle={`Paciente: ${report.paciente.nome} • Escala recomendada: ${report.prescricao_musical_dinamica.escala_recomendada}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-800">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Activity className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Análise Comportamental e Latência</span>
              </div>
              <p>{report.analise_comportamental_e_clinica.ganhos_autorregulacao}</p>
              <p className="font-medium text-indigo-950">
                {report.analise_comportamental_e_clinica.evolucao_latencia_motora}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Sparkles className="w-4 h-4 text-indigo-700" aria-hidden="true" />
                <span>Prescrição NMT Recomendada ({report.prescricao_musical_dinamica.bpm_recomendado} BPM)</span>
              </div>
              <p>{report.prescricao_musical_dinamica.justificativa_nmt}</p>
              <p className="text-slate-600">
                Timbres: {report.prescricao_musical_dinamica.timbres_indicados.join(', ')}
              </p>
            </div>
          </div>
        </TactileCard>
      )}
    </div>
  );
}
