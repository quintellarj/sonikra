import { ClinicalReportSchema } from '../../types/clinical.ts';
import { TouchLatencyRecord } from '../../components/audio/PentatonicSession.tsx';
import { getAuthHeaders } from '../supabaseClient.ts';

export interface GeminiAssessmentInput {
  patientId?: string;
  patientName?: string;
  patientAge?: number;
  diagnosis?: string;
  sensoryProfile?: string;
  sessionNumber?: number;
  targetBpm?: number;
  scaleUsed?: string;
  touches?: TouchLatencyRecord[];
  caregiverNotes?: string;
  therapistNotes?: string;
  locale?: 'pt' | 'en' | 'es' | 'fr';
}

/**
 * Encaminha a avaliação clínica para o endpoint autenticado do servidor (/api/ai-assessment).
 * A chave GEMINI_API_KEY e a escolha de GEMINI_MODEL permanecem exclusivamente no servidor.
 */
export async function analyzeSessionWithGemini(
  input: GeminiAssessmentInput
): Promise<ClinicalReportSchema> {
  const response = await fetch('/api/ai-assessment', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      paciente: {
        id: input.patientId,
        nome: input.patientName,
        idade: input.patientAge,
        diagnostico_base: input.diagnosis,
        perfil_sensorial: input.sensoryProfile,
      },
      telemetria: {
        sessao_numero: input.sessionNumber,
      },
      touches: input.touches || [],
      parametros_atuais: {
        bpm: input.targetBpm,
        escala: input.scaleUsed,
      },
      notas_cuidador: input.caregiverNotes,
      observacoes_terapeuta: input.therapistNotes,
      idioma: input.locale || 'pt',
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody?.error || `Falha na avaliação clínica via servidor (HTTP ${response.status}).`);
  }

  return (await response.json()) as ClinicalReportSchema;
}
