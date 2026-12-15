/**
 * Configuração centralizada do modelo Google Gemini (uso exclusivo em servidor).
 * Configurável pela variável de ambiente `GEMINI_MODEL`.
 */
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

export function getGeminiModel(): string {
  const envModel =
    typeof process !== 'undefined' && process.env?.GEMINI_MODEL
      ? process.env.GEMINI_MODEL.trim()
      : '';
  return envModel || DEFAULT_GEMINI_MODEL;
}

export const GEMINI_MODEL = getGeminiModel();

export const AI_REPORT_DISCLAIMER =
  'Gerado com apoio de IA; requer revisão e assinatura do profissional responsável.';
