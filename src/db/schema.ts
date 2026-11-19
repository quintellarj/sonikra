import { UserRole } from '../types/auth.ts';

/**
 * Modelos de tabelas PostgreSQL conforme diretrizes do Projeto Resonare:
 * - Usuários (RBAC)
 * - Sessões Clínicas
 * - Telemetria Acústica e Neuromotora
 */

export interface DbUserRBAC {
  id: string;
  email: string;
  nome: string;
  role: UserRole;
  registro_profissional?: string | null;
  idioma_preferido: 'pt' | 'en' | 'es' | 'fr';
  criado_em: string;
}

export interface DbTherapySession {
  id: string;
  paciente_id: string;
  terapeuta_id: string;
  iniciada_em: string;
  finalizada_em?: string | null;
  bpm_prescrito: number;
  escala_musical: string;
  timbre_selecionado: string;
  limite_seguro_dba: number;
  observacoes_clinicas?: string | null;
}

export interface DbTelemetryEvent {
  id: string;
  sessao_id: string;
  timestamp_ms: number;
  nota_acionada: string;
  latencia_motora_ms: number;
  desvio_ritmico_ms: number;
  intensidade_normalizada: number;
}

