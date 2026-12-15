export interface ResponsavelTecnicoInfo {
  nome: string;
  conselho?: string;
  registro?: string;
}

export interface PatientProfile {
  id: string;
  nome: string;
  idade: number;
  diagnostico_base: string;
  perfil_sensorial: string;
  nivel_suporte: 'Nível 1 (Leve)' | 'Nível 2 (Moderado)' | 'Nível 3 (Basal)';
  protocolo_ativo: string;
  terapeuta_responsavel: string;
  prontuario: string;
  status: 'Em Sessão' | 'Aguardando' | 'Concluído';
  instituicao_id?: string;
  instituicao_nome?: string;
  responsavel_tecnico_nome?: string;
  responsavel_tecnico?: ResponsavelTecnicoInfo;
  profissionais_autorizados_ids?: string[];
  cid?: string;
  meta_latencia_ms?: number;
  tutor_nome?: string;
  tutor_parentesco?: string;
  tutor_telefone?: string;
  tutor_email?: string;
  data_nascimento?: string;
  condicao_perfil?: string;
  cep?: string;
  endereco?: string;
  cidade?: string;
  uf?: string;
  observacoes_clinicas_lgpd?: string;
}

export type ScaleType =
  | 'Pentatônica Simplificada (3 Notas)'
  | 'Pentatônica Maior'
  | 'Dórico Suave'
  | 'Lídio Calmo'
  | 'Tríade Fundamental';

export type TimbreFamily =
  | 'Madeira Macia' // Marimba, xilofone orgânico
  | 'Flauta Doce'   // Sopro calmo, zero transiente
  | 'Percussão Suave' // Kalimba tátil, handpan amortecido
  | 'Gotas de Água' // Gotas d'água cristalina
  | 'Sinos Tibetanos' // Sino meditativo, harmônicos filtrados
  // 10 Novos Tons Musicais de Diferentes Estilos Terapêuticos
  | 'Cravo Barroco Aveludado'
  | 'Bossa Nova & Tamboril'
  | 'Piano Rhodes Vintage Lo-Fi'
  | 'Harpa Gaélica Celta'
  | 'Koto Zen & Shakuhachi'
  | 'Sintetizador Aurora Cósmica'
  | 'Udu Cerâmico & Mbira'
  | 'Coral Celeste Gregoriano (Aah)'
  | 'Hang Drum Nórdico 528Hz'
  | 'Xilofone Lúdico Waldorf'
  // 20 Novos Tons Musicais de Diferentes Estilos (Expansão Neurofuncional)
  | 'Maracatu & Alfaia Acolhedora'
  | 'Cítara Indiana Raga Bhairav'
  | 'Flauta Nativa Lakota'
  | 'Berimbau Gunga Meditativo'
  | 'Violoncelo Romântico Dolce'
  | 'Kalimba de Cristal 432Hz'
  | 'Trompete Muted Miles Jazz'
  | 'Taiko Japonês Amortecido'
  | 'Bandolim Choro Suave'
  | 'Campanário Zen Tibetano'
  | 'Didgeridoo Eucalipto Australiano'
  | 'Violão Nylon Bossa Serenata'
  | 'Balafon Africano de Cabaças'
  | 'Flauta Pan Andina'
  | 'Caixa de Música Nostálgica'
  | 'Gamelan Javanês de Bronze'
  | 'Oud Árabe & Alaúde Andaluz'
  | 'Sino de Vento & Riacho'
  | 'Órgão Positivo Renascentista'
  | 'Handpan Cósmico 417Hz';


export interface AcousticParameters {
  bpm: number;
  escala: ScaleType;
  numero_notas: 3 | 5;
  timbre_global: TimbreFamily;
  timbres_ativos: string[];
  limiter_65dba: boolean;
  ataque_suave_anti_sobressalto: boolean;
  filtro_corte_khz: number;
  envelope_ataque_ms: number;
  envelope_decaimento_s: number;
  metronomo_sonoro_ativo: boolean;
  limite_critico_latencia_ms?: number;
}

export interface LatencyAlertEvent {
  id: string;
  timestamp: number;
  tempoSessaoRelativo: string;
  latencia_ms: number;
  limite_critico_ms: number;
  excesso_ms: number;
  pad_nome: string;
  severidade: 'moderado' | 'critico' | 'severo';
  motivo_provavel: string;
  contramedida_sugerida: 'simplificar_escala_3_notas' | 'reduzir_bpm' | 'pausa_sensorial';
  resolvido: boolean;
}

export type SessionLogCategory =
  | 'parametro'
  | 'latencia_toque'
  | 'alerta_sensorial'
  | 'salvaguarda';

export interface SessionLogEvent {
  id: string;
  timestamp: number;
  tempoSessaoRelativo: string; // e.g. "04:12"
  categoria: SessionLogCategory;
  tipo: 'bpm' | 'timbre' | 'escala' | 'toque' | 'emergencia' | 'filtro' | 'seguranca';
  titulo: string;
  detalhes: string;
  valorAnterior?: string | number;
  valorNovo?: string | number;
  latenciaMs?: number;
  offsetMs?: number;
  severidade: 'info' | 'sucesso' | 'aviso' | 'alerta';
}

export interface TelemetryPoint {
  id: string;
  timestamp: number;
  pad_nome: string;
  latencia_ms: number;
  offset_ritmico_ms: number; // -150 to +100 ms relative to metronome beat
  precisao_sincronia: boolean;
  duracao_toque_ms: number;
  dba_estimado: number;
}

export interface ClinicalSessionData {
  sessao_numero: number;
  data_iso: string;
  duracao_segundos: number;
  duracao_minutos: number;
  pressao_sonora_media_dba: number;
  latencia_media_ms: number;
  latencia_basal_ms: number;
  reducao_latencia_percentual: number;
  desvio_padrao_latencia_ms: number;
  precisao_sincronia_percentual: number;
  offset_medio_ms: number;
  indice_sincronia_escore: number;
  aderencia_semanal_minutos: number;
  pontos_telemetria: TelemetryPoint[];
}

export interface CaregiverLog {
  humor: 'Calmo' | 'Participativo' | 'Disperso' | 'Agitado';
  nivel_apoio: 'Autônomo' | 'Ajuda Verbal' | 'Ajuda Física Leve';
  anotacao: string;
  timestamp: string;
}

export interface ClinicalReportSchema {
  paciente: {
    id: string;
    nome: string;
    idade: number;
    diagnostico_base: string;
    perfil_sensorial: string;
  };
  sessao_analisada: {
    sessao_numero: number;
    data_iso: string;
    duracao_minutos: number;
    protocolo_nmt: string;
    bpm_configurado: number;
    escala_utilizada: string;
    pressao_sonora_media_dba: number;
  };
  telemetria_quantitativa: {
    latencia_motora_media_ms: number;
    latencia_basal_ms: number;
    reducao_latencia_percentual: number;
    desvio_padrao_latencia_ms: number;
    precisao_sincronia_percentual: number;
    offset_medio_ms: number;
    indice_sincronia_escore: number;
    aderencia_semanal_minutos: number;
  };
  analise_comportamental_e_clinica: {
    linguagem_afirmativa_neurodivergente: boolean;
    ganhos_autorregulacao: string;
    evolucao_latencia_motora: string;
    nivel_engajamento: string;
    sinais_sobrecarga_sensorial: {
      identificados: boolean;
      momento_minutos?: number;
      padrao_observado: string;
      gatilho_provavel: string;
    };
  };
  prescricao_musical_dinamica: {
    bpm_recomendado: number;
    escala_recomendada: string;
    numero_notas_escala?: number;
    timbres_indicados: string[];
    filtro_frequencia_corte_khz?: number;
    envelope_ataque_ms?: number;
    envelope_decaimento_segundos?: number;
    limiter_teto_dba?: number;
    justificativa_nmt: string;
  };
  orientacoes_para_tutor_e_terapeuta: {
    orientacao_cuidador: string;
    parecer_terapeuta: string;
  };
  timestamp_geracao?: string;
  motor_ia?: string;
  gerado_por_ia?: boolean;
  status_revisao?: 'rascunho' | 'revisado_e_assinado';
  aviso_ia?: string;
  revisao_profissional?: {
    revisado_por: string;
    registro_profissional: string;
    revisado_em_iso: string;
    observacao_revisao?: string;
  };
}

export interface HistoricalSessionLatency {
  sessao_numero: number;
  data: string;
  data_completa: string;
  latencia_media_ms: number;
  desvio_padrao_ms: number;
  latencia_min_ms: number;
  latencia_max_ms: number;
  reducao_percentual: number;
  sincronia_ritmica_pct: number;
  bpm: number;
  escala: string;
  timbre: string;
  duracao_min: number;
  toques_totais: number;
  estagio: 'Avaliação Basal' | 'Intervenção Inicial' | 'Consolidação Motora' | 'Autonomia & Refinamento';
  intervencao_marcos?: string;
  observacao_clinica: string;
}

export type OverallProgressStatus =
  | 'significant_gain'
  | 'steady_progress'
  | 'plateau'
  | 'sensory_fatigue_detected'
  | 'needs_simplification';

export interface TherapeuticTelemetryReport {
  patient_id: string;
  analysis_timestamp: string;
  overall_progress_status: OverallProgressStatus;
  metrics_summary: {
    mean_latency_ms: number;
    latency_evolution_pct: number;
    rhythmic_synchronization_index: number;
    engagement_rate_pct: number;
  };
  clinical_insights: string[];
  recommended_audio_adjustments: {
    target_bpm: number;
    recommended_scale: string;
    recommended_timbre: string;
    max_session_duration_minutes: number;
  };
  therapist_brief_summary: string;
}

export type NotificationType = 'nova_sessao' | 'laudo_ia' | 'alerta_clinico' | 'sistema';

export interface TherapistNotification {
  id: string;
  tipo: NotificationType;
  titulo: string;
  mensagem: string;
  pacienteNome: string;
  prontuario: string;
  timestamp: number;
  lida: boolean;
  prioridade: 'alta' | 'media' | 'baixa';
  acaoLabel?: string;
  acaoView?: 'clinical' | 'report_schema' | 'modulation' | 'session_log' | 'prado' | 'neuro_assessment';
  dadosExtras?: Record<string, any>;
}

// =============================================================================
// PARTE 1.1 — PERFIL SENSORIAL EXPANDIDO (BASEADO EM SSP & SPM)
// =============================================================================

export interface AuditorySensoryProfile {
  // 1. Tolerância a frequências agudas (Hz - ex: 4500Hz)
  toleranciaFrequenciasAgudasHz: number;
  // 2. Tolerância a variações de amplitude (headroom dinâmico em dB - ex: 12dB)
  toleranciaVariacaoAmplitudeDb: number;
  // 3. Latência de sobrecarga (tempo em ms antes de manifestação de desconforto/fuga)
  latenciaSobrecargaMs: number;
  // 4. Preferência tonal
  preferenciaTonal: 'grave' | 'medio' | 'agudo' | 'ressonante_equilibrado';
  // 5. Resposta a batidas rítmicas vs melódicas (0 = 100% rítmico, 100 = 100% melódico)
  razaoRitmicoMelodicoPct: number;
  // 6. Limiar de desconforto acústico (UCL - Uncomfortable Loudness Level em dBA)
  limiarDesconfortoUclDba: number;
  // 7. Preferência de dinâmica acústica
  preferenciaDinamica: 'pianissimo (pp)' | 'piano (p)' | 'mezzo-piano (mp)' | 'mezzo-forte (mf)' | 'forte (f)';
}

export interface TactileProprioceptiveProfile {
  aceitacaoVibroacusticaCorporalPct: number; // Receptividade à vibração mecânica somatossensorial
  preferenciaConducaoOssea: boolean; // Útil para complementar via aérea em TEA nível 3
  necessidadePressaoProfunda: 'alta' | 'moderada' | 'baixa';
  toleranciaDecaimentoToqueSegundos: number; // Tempo de ressonância tátil sustentada
}

export interface VestibularProfile {
  frequenciaCardiacaRepousoBpm: number; // FC basal do paciente
  bpmIdealRegulacaoVestibular: number; // Correlacionado com FC para estabilização autonômica
  acoplamentoMovimentoRitmo: 'sincrono_ativo' | 'flutuante' | 'necessita_conducao_externa';
  toleranciaAceleracaoTempos: 'muito_baixa' | 'gradual_segura' | 'alta_flexibilidade';
}

export interface StructuredSensoryProfile {
  pacienteId: string;
  pacienteNome: string;
  dataAvaliacaoIso: string;
  escoreGlobalSspSpm: number; // Escore de 0 a 100
  classificacaoPerfil: 'Hipersensibilidade Severa' | 'Perfil Reativo Moderado' | 'Busca Sensorial Ativa' | 'Típico/Estável';
  auditivo: AuditorySensoryProfile;
  tatileProprioceptivo: TactileProprioceptiveProfile;
  vestibular: VestibularProfile;
  recomendacaoPrescritivaIA: {
    bpmAlvo: number;
    escalaSugerida: ScaleType;
    timbreRecomendado: TimbreFamily;
    corteFrequenciaKhz: number;
    limiterDba: number;
    envelopeAtaqueMs: number;
    justificativaCientifica: string;
  };
}

// =============================================================================
// PARTE 1.2 — BATERIA DE AVALIAÇÃO NEUROFUNCIONAL LONGITUDINAL
// =============================================================================

export interface RhythmicEntrainmentTrial {
  bpmTestado: 64 | 72 | 82;
  totalToques: number;
  toquesSincronizados: number;
  indiceSincronizacaoPct: number; // 0-100% (Thaut et al., 2014)
  offsetMedioMs: number;
  desvioPadraoFaseMs: number;
  classificacao: 'Excelente Sincronia' | 'Consistente' | 'Flutuante' | 'Fadiga Rítmica';
}

export interface RhythmicEntrainmentAssessment {
  pacienteId: string;
  dataIso: string;
  sessaoNumero: number;
  indiceGeralEntrainmentPct: number;
  ensaiosPorBpm: RhythmicEntrainmentTrial[];
  observacaoClinicaRas: string;
}

export interface TonalDiscriminationItem {
  id: string;
  frequenciaBaseHz: number;
  frequenciaComparadaHz: number;
  diferencaCents: number;
  saoIguais: boolean;
  respostaPaciente?: boolean;
  correto?: boolean;
  tempoReacaoMs?: number;
}

export interface TonalDiscriminationAssessment {
  pacienteId: string;
  dataIso: string;
  itensTestados: TonalDiscriminationItem[];
  acuidadeAuditivaFuncionalPct: number;
  limiarDiferencaMinimaCents: number;
  desvioProcessamentoCentral: 'Normal' | 'Leve' | 'Atípico TEA' | 'Hipersensível Agudo';
}

export interface IREMWeeklyDataPoint {
  semana: string; // e.g. "Sem 01", "Sem 02"
  dataInicio: string;
  sessaoNumero: number;
  escoreIrem: number; // 0-100 (Índice de Regulação Emocional Musical)
  humorPreSessaoEscore: number; // 1 (Agitado) a 5 (Sereno)
  humorPosSessaoEscore: number; // 1 a 5
  ganhoAutorregulacaoDelta: number;
  estabilidadeVagalScore: number;
  aderenciaMinutos: number;
  notasCuidador: string;
}

// =============================================================================
// PARTE 1.3 — EXPANSÃO DO MÓDULO DE MODULAÇÃO ACÚSTICA
// =============================================================================

export interface ClosedLoopBiofeedbackEvent {
  id: string;
  timestamp: number;
  gatilhoOrigem: 'relato_cuidador_agitado' | 'latencia_anomala' | 'pico_decibeis' | 'dispersao_foco';
  descricaoGatilho: string;
  parametrosMomento: {
    bpm: number;
    escala: string;
    timbre: string;
    dbaEstimado: number;
  };
  propostaIA: {
    novoBpm: number;
    novaEscala: ScaleType;
    novoTimbre: TimbreFamily;
    novoLimiterDba: number;
    novoEnvelopeMs: number;
    justificativa: string;
  };
  status: 'pendente' | 'aplicado' | 'rejeitado';
}

export interface NMTProgramPhase {
  faseNumero: 1 | 2 | 3 | 4;
  nome: 'Acolhimento' | 'Engajamento' | 'Pico Motor' | 'Desaceleração';
  duracaoMinutos: number;
  minutoInicio: number;
  minutoFim: number;
  bpm: number;
  escala: ScaleType;
  numeroNotas: 3 | 5;
  timbre: TimbreFamily;
  objetivoTerapeutico: string;
  protocoloReferencia: 'Warm-up' | 'Activation' | 'Peak Motor' | 'Cool-down';
}

export interface GIMHarmonicProgression {
  id: string;
  nome: string;
  escala: ScaleType;
  descricaoEmocional: string;
  acordes: {
    cifra: string;
    grau: string;
    notas: string[];
    frequenciasHz: number[];
  }[];
}

export interface GIMIntentOption {
  id: string;
  titulo: string;
  intencaoClinica: string;
  focoCerebral: string;
  progressaoSugerida: GIMHarmonicProgression;
  tempoIdealMinutos: number;
}
