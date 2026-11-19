import { GoogleGenAI, Type, Schema } from '@google/genai';
import { ClinicalReportSchema } from '../../types/clinical.ts';
import { TouchLatencyRecord } from '../../components/audio/PentatonicSession.tsx';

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

export const RESONARE_GEMINI_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    paciente: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        nome: { type: Type.STRING },
        idade: { type: Type.NUMBER },
        diagnostico_base: { type: Type.STRING },
        perfil_sensorial: { type: Type.STRING },
      },
      required: ['id', 'nome', 'idade', 'diagnostico_base', 'perfil_sensorial'],
    },
    sessao_analisada: {
      type: Type.OBJECT,
      properties: {
        sessao_numero: { type: Type.INTEGER },
        data_iso: { type: Type.STRING },
        duracao_minutos: { type: Type.NUMBER },
        protocolo_nmt: { type: Type.STRING },
        bpm_configurado: { type: Type.INTEGER },
        escala_utilizada: { type: Type.STRING },
        pressao_sonora_media_dba: { type: Type.NUMBER },
      },
      required: [
        'sessao_numero',
        'data_iso',
        'duracao_minutos',
        'protocolo_nmt',
        'bpm_configurado',
        'escala_utilizada',
        'pressao_sonora_media_dba',
      ],
    },
    telemetria_quantitativa: {
      type: Type.OBJECT,
      properties: {
        latencia_motora_media_ms: { type: Type.NUMBER },
        latencia_basal_ms: { type: Type.NUMBER },
        reducao_latencia_percentual: { type: Type.NUMBER },
        desvio_padrao_latencia_ms: { type: Type.NUMBER },
        precisao_sincronia_percentual: { type: Type.NUMBER },
        offset_medio_ms: { type: Type.NUMBER },
        indice_sincronia_escore: { type: Type.NUMBER },
        aderencia_semanal_minutos: { type: Type.NUMBER },
      },
      required: [
        'latencia_motora_media_ms',
        'latencia_basal_ms',
        'reducao_latencia_percentual',
        'desvio_padrao_latencia_ms',
        'precisao_sincronia_percentual',
        'offset_medio_ms',
        'indice_sincronia_escore',
        'aderencia_semanal_minutos',
      ],
    },
    analise_comportamental_e_clinica: {
      type: Type.OBJECT,
      properties: {
        linguagem_afirmativa_neurodivergente: { type: Type.BOOLEAN },
        ganhos_autorregulacao: { type: Type.STRING },
        evolucao_latencia_motora: { type: Type.STRING },
        nivel_engajamento: { type: Type.STRING },
        sinais_sobrecarga_sensorial: {
          type: Type.OBJECT,
          properties: {
            identificados: { type: Type.BOOLEAN },
            momento_minutos: { type: Type.NUMBER },
            padrao_observado: { type: Type.STRING },
            gatilho_provavel: { type: Type.STRING },
          },
          required: ['identificados', 'padrao_observado', 'gatilho_provavel'],
        },
      },
      required: [
        'linguagem_afirmativa_neurodivergente',
        'ganhos_autorregulacao',
        'evolucao_latencia_motora',
        'nivel_engajamento',
        'sinais_sobrecarga_sensorial',
      ],
    },
    prescricao_musical_dinamica: {
      type: Type.OBJECT,
      properties: {
        bpm_recomendado: { type: Type.INTEGER },
        escala_recomendada: { type: Type.STRING },
        numero_notas_escala: { type: Type.INTEGER },
        timbres_indicados: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        filtro_frequencia_corte_khz: { type: Type.NUMBER },
        envelope_ataque_ms: { type: Type.NUMBER },
        envelope_decaimento_segundos: { type: Type.NUMBER },
        limiter_teto_dba: { type: Type.NUMBER },
        justificativa_nmt: { type: Type.STRING },
      },
      required: [
        'bpm_recomendado',
        'escala_recomendada',
        'timbres_indicados',
        'justificativa_nmt',
      ],
    },
    orientacoes_para_tutor_e_terapeuta: {
      type: Type.OBJECT,
      properties: {
        orientacao_cuidador: { type: Type.STRING },
        parecer_terapeuta: { type: Type.STRING },
      },
      required: ['orientacao_cuidador', 'parecer_terapeuta'],
    },
  },
  required: [
    'paciente',
    'sessao_analisada',
    'telemetria_quantitativa',
    'analise_comportamental_e_clinica',
    'prescricao_musical_dinamica',
    'orientacoes_para_tutor_e_terapeuta',
  ],
};

/**
 * Cliente Google Gemini (@google/genai SDK) com Structured Output JSON.
 */
export async function analyzeSessionWithGemini(
  input: GeminiAssessmentInput,
  apiKey?: string
): Promise<ClinicalReportSchema> {
  const resolvedKey = apiKey || process.env.GEMINI_API_KEY;
  if (!resolvedKey) {
    throw new Error('GEMINI_API_KEY não configurada.');
  }

  const ai = new GoogleGenAI({ apiKey: resolvedKey });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Gere laudo clínico NMT em JSON estruturado (idioma: ${input.locale || 'pt'}): ${JSON.stringify(input)}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: RESONARE_GEMINI_SCHEMA,
      temperature: 0.2,
    },
  });

  return JSON.parse(response.text || '{}') as ClinicalReportSchema;
}

