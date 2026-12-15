import { ClinicalReportSchema } from '../types/clinical.ts';
import { getAuthHeaders } from '../lib/supabaseClient.ts';

export interface StructuredTherapyPrescription {
  analise_comportamental: {
    resumo_engajamento: string;
    padrao_latencia_observado: string;
    indicadores_sensoriais: string[];
  };
  prescricao_acustica_recomendada: {
    bpm_alvo: number;
    escala_musical: string;
    timbre_principal: string;
    frequencia_corte_hz: number;
    justificativa_clinica_nmt: string;
  };
}

/**
 * Proxy cliente seguro para análise clínica via servidor Express.
 * Toda chamada ao Google Gemini e o uso de GEMINI_API_KEY ocorrem exclusivamente no backend.
 */
export async function requestClinicalAnalysisFromServer(
  payload: Record<string, unknown>
): Promise<ClinicalReportSchema> {
  const response = await fetch('/api/gemini/analisar-telemetria', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody?.error || `Falha na análise clínica (HTTP ${response.status}).`);
  }

  return (await response.json()) as ClinicalReportSchema;
}
