import { GoogleGenAI, Type, Schema } from '@google/genai';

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

export const THERAPY_PRESCRIPTION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    analise_comportamental: {
      type: Type.OBJECT,
      properties: {
        resumo_engajamento: { type: Type.STRING },
        padrao_latencia_observado: { type: Type.STRING },
        indicadores_sensoriais: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['resumo_engajamento', 'padrao_latencia_observado', 'indicadores_sensoriais'],
    },
    prescricao_acustica_recomendada: {
      type: Type.OBJECT,
      properties: {
        bpm_alvo: { type: Type.NUMBER },
        escala_musical: { type: Type.STRING },
        timbre_principal: { type: Type.STRING },
        frequencia_corte_hz: { type: Type.NUMBER },
        justificativa_clinica_nmt: { type: Type.STRING },
      },
      required: [
        'bpm_alvo',
        'escala_musical',
        'timbre_principal',
        'frequencia_corte_hz',
        'justificativa_clinica_nmt',
      ],
    },
  },
  required: ['analise_comportamental', 'prescricao_acustica_recomendada'],
};

/**
 * Gera prescrição adaptativa em JSON estruturado utilizando @google/genai.
 */
export async function generateStructuredPrescription(
  apiKey: string,
  clinicalPrompt: string
): Promise<StructuredTherapyPrescription> {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: clinicalPrompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: THERAPY_PRESCRIPTION_SCHEMA,
      temperature: 0.2,
    },
  });

  const text = response.text || '{}';
  return JSON.parse(text) as StructuredTherapyPrescription;
}

