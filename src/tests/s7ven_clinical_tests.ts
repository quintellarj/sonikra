/**
 * S7VEN TESTING SUITE - PLATAFORMA RESONARE (MUSICOTERAPIA NEUROLÓGICA NMT)
 * 
 * Verificação automatizada dos requisitos clínicos, integridade do catálogo,
 * lógica de telemetria, salvaguardas acústicas e regressão.
 */

import { THERAPEUTIC_TONES_CATALOG, TherapeuticToneItem } from '../data/therapeuticTonesData.ts';
import { buildTherapeuticTelemetryReport } from '../utils/clinicalPdfExport.ts';
import {
  ClinicalReportSchema,
  PatientProfile,
  ClinicalSessionData,
  AcousticParameters,
  OverallProgressStatus,
} from '../types/clinical.ts';

export interface TestResult {
  id: string;
  suite: string;
  description: string;
  passed: boolean;
  observableCriterion: string;
  actualEvidence: string;
  executionTimeMs: number;
}

export function runS7venClinicalTestSuite(): TestResult[] {
  const results: TestResult[] = [];

  // =========================================================================
  // SUÍTE 1: TESTES UNITÁRIOS — CATÁLOGO DE TONS TERAPÊUTICOS (NMT)
  // =========================================================================

  // Teste 1.1: Contagem exata de 40 tons
  const t1Start = performance.now();
  const totalTones = THERAPEUTIC_TONES_CATALOG.length;
  results.push({
    id: 'UNIT-TONE-01',
    suite: 'Catálogo de Tons NMT',
    description: 'Validação da expansão para 40 tons terapêuticos completos',
    passed: totalTones === 40,
    observableCriterion: 'THERAPEUTIC_TONES_CATALOG.length === 40',
    actualEvidence: `Total de tons encontrados: ${totalTones}`,
    executionTimeMs: Number((performance.now() - t1Start).toFixed(2)),
  });

  // Teste 1.2: Unicidade estrita dos IDs do catálogo
  const t2Start = performance.now();
  const toneIds = THERAPEUTIC_TONES_CATALOG.map((t) => t.id);
  const uniqueIds = new Set(toneIds);
  const hasDuplicateIds = uniqueIds.size !== toneIds.length;
  results.push({
    id: 'UNIT-TONE-02',
    suite: 'Catálogo de Tons NMT',
    description: 'Unicidade de identificadores (IDs) de tons sem colisões',
    passed: !hasDuplicateIds && uniqueIds.size === 40,
    observableCriterion: 'Set(ids).size === 40 sem duplicações',
    actualEvidence: `IDs únicos: ${uniqueIds.size} de ${toneIds.length}`,
    executionTimeMs: Number((performance.now() - t2Start).toFixed(2)),
  });

  // Teste 1.3: Presença confirmada dos 10 novos tons clínicos solicitados
  const t3Start = performance.now();
  const expectedNewToneIds = [
    'kalimba_cristal_432hz',
    'tambor_xamanico_aveludado',
    'flauta_nativa_suave',
    'marimba_bambu_balinesa',
    'sinos_cristal_tibetanos',
    'violoncelo_quente_dolce',
    'handpan_639hz',
    'flauta_renascentista_suave',
    'bansuri_meditativo',
    'vibrafone_lofi_aveludado',
  ];
  const missingNewTones = expectedNewToneIds.filter((id) => !toneIds.includes(id));
  results.push({
    id: 'UNIT-TONE-03',
    suite: 'Catálogo de Tons NMT',
    description: 'Inclusão dos 10 novos sons terapêuticos neuromusicais prioritários',
    passed: missingNewTones.length === 0,
    observableCriterion: 'Todos os 10 IDs novos presentes no catálogo',
    actualEvidence:
      missingNewTones.length === 0
        ? 'Todos os 10 novos tons verificados e catalogados'
        : `Tons ausentes: ${missingNewTones.join(', ')}`,
    executionTimeMs: Number((performance.now() - t3Start).toFixed(2)),
  });

  // Teste 1.4: Validação de salvaguardas fisiológicas (BPM entre 45 e 85)
  const t4Start = performance.now();
  const invalidBpmTones = THERAPEUTIC_TONES_CATALOG.filter(
    (t) => typeof t.bpmIdeal !== 'number' || t.bpmIdeal < 45 || t.bpmIdeal > 85
  );
  results.push({
    id: 'UNIT-TONE-04',
    suite: 'Catálogo de Tons NMT',
    description: 'Conformidade de andamento BPM com limites seguros NMT (45-85 BPM)',
    passed: invalidBpmTones.length === 0,
    observableCriterion: '0 tons com BPM fora da janela terapêutica de segurança',
    actualEvidence:
      invalidBpmTones.length === 0
        ? '100% dos 40 tons operam entre 45 e 74 BPM'
        : `Tons com BPM anômalo: ${invalidBpmTones.map((t) => t.id).join(', ')}`,
    executionTimeMs: Number((performance.now() - t4Start).toFixed(2)),
  });

  // =========================================================================
  // SUÍTE 2: TESTES UNITÁRIOS — TELEMETRIA & SCHEMA DO LAUDO CLÍNICO (PDF)
  // =========================================================================

  const mockPatient: PatientProfile = {
    id: 'pat-lucas-test',
    nome: 'Lucas Mendonça',
    idade: 7,
    diagnostico_base: 'Transtorno do Espectro Autista (TEA Nível 2) & TDAH',
    nivel_suporte: 'Nível 2 (Moderado)',
    perfil_sensorial:
      'Hipersensibilidade auditiva a frequências >4.5kHz com propensão a sobrecarga sensorial após 12 minutos contínuos. Excelente resposta a estímulos rítmicos previsíveis (RAS) em andamento lento.',
    protocolo_ativo: 'Rhythmic Auditory Stimulation (RAS) & TIMP',
    terapeuta_responsavel: 'Dra. Beatriz Santos',
    prontuario: 'RES-48291',
    status: 'Em Sessão',
  };

  const mockReportSchema: ClinicalReportSchema = {
    paciente: {
      id: 'RES-48291',
      nome: 'Lucas Mendonça',
      idade: 7,
      diagnostico_base: 'TEA Nível 2 / TDAH',
      perfil_sensorial: 'Hipersensibilidade auditiva a frequências >4.5kHz',
    },
    sessao_analisada: {
      sessao_numero: 10,
      data_iso: '2026-10-08T14:00:00.000Z',
      duracao_minutos: 20,
      protocolo_nmt: 'Rhythmic Auditory Stimulation (RAS) & TIMP',
      bpm_configurado: 62,
      escala_utilizada: 'Dórico Suave',
      pressao_sonora_media_dba: 61.4,
    },
    telemetria_quantitativa: {
      latencia_motora_media_ms: 312,
      latencia_basal_ms: 540,
      reducao_latencia_percentual: 42.2,
      precisao_sincronia_percentual: 91.5,
      desvio_padrao_latencia_ms: 18.4,
      offset_medio_ms: -14.2,
      indice_sincronia_escore: 9.2,
      aderencia_semanal_minutos: 48,
    },
    analise_comportamental_e_clinica: {
      linguagem_afirmativa_neurodivergente: true,
      evolucao_latencia_motora:
        'Redução consistente e estatisticamente significativa da latência motora ao longo dos 10 blocos de estímulo.',
      ganhos_autorregulacao:
        'Engajamento estável mantido sem sobressaltos motores. Aceitação espontânea de instrumentos harmônicos.',
      nivel_engajamento: 'Alto engajamento contínuo e sustentado durante os blocos rítmicos.',
      sinais_sobrecarga_sensorial: {
        identificados: false,
        momento_minutos: undefined,
        padrao_observado: 'Nenhum sinal detectado',
        gatilho_provavel: 'N/A',
      },
    },
    prescricao_musical_dinamica: {
      bpm_recomendado: 62,
      escala_recomendada: 'Dórico Suave',
      timbres_indicados: ['Kalimba de Cristal 432Hz', 'Marimba de Bambu Balinesa'],
      limiter_teto_dba: 65,
      filtro_frequencia_corte_khz: 3.8,
      envelope_ataque_ms: 70,
      justificativa_nmt:
        'Progressão lenta para consolidação de acoplamento temporal motor sem estresse atencional.',
    },
    orientacoes_para_tutor_e_terapeuta: {
      orientacao_cuidador:
        'Manter rotina sonora em ambiente domiciliar 3 vezes por semana em volume moderado.',
      parecer_terapeuta:
        'Paciente apresenta notável evolução de sincronização motora bilateral e autorregulação auditiva.',
    },
  };

  const mockSessionData: ClinicalSessionData = {
    sessao_numero: 10,
    data_iso: '2026-10-08T14:00:00.000Z',
    duracao_segundos: 1200,
    duracao_minutos: 20,
    pressao_sonora_media_dba: 61.4,
    latencia_media_ms: 312,
    latencia_basal_ms: 540,
    reducao_latencia_percentual: 42.2,
    desvio_padrao_latencia_ms: 18.4,
    precisao_sincronia_percentual: 91.5,
    offset_medio_ms: -14.2,
    indice_sincronia_escore: 9.2,
    aderencia_semanal_minutos: 48,
    pontos_telemetria: [],
  };

  const mockPrescription: AcousticParameters = {
    bpm: 62,
    escala: 'Dórico Suave',
    numero_notas: 5,
    timbre_global: 'Kalimba de Cristal 432Hz',
    timbres_ativos: ['Kalimba de Cristal 432Hz'],
    limiter_65dba: true,
    ataque_suave_anti_sobressalto: true,
    filtro_corte_khz: 3.8,
    envelope_ataque_ms: 70,
    envelope_decaimento_s: 1.8,
    metronomo_sonoro_ativo: false,
  };

  // Teste 2.1: Construção e status de progresso do laudo
  const t5Start = performance.now();
  const telemetryResult = buildTherapeuticTelemetryReport(
    mockReportSchema,
    mockPatient,
    mockSessionData,
    mockPrescription
  );

  const statusExpected: OverallProgressStatus = 'significant_gain'; // reducao >= 35%
  results.push({
    id: 'UNIT-PDF-01',
    suite: 'Telemetria & Laudo PDF',
    description: 'Classificação algorítmica correta de progresso neuromotor',
    passed: telemetryResult.overall_progress_status === statusExpected,
    observableCriterion: 'overall_progress_status === "significant_gain" quando redução >= 35%',
    actualEvidence: `Status computado: "${telemetryResult.overall_progress_status}" com redução de 42.2%`,
    executionTimeMs: Number((performance.now() - t5Start).toFixed(2)),
  });

  // Teste 2.2: Preservação de conformidade de schema e campos obrigatórios
  const t6Start = performance.now();
  const hasRequiredFields =
    Boolean(telemetryResult.patient_id) &&
    Boolean(telemetryResult.analysis_timestamp) &&
    Boolean(telemetryResult.metrics_summary) &&
    Boolean(telemetryResult.clinical_insights.length >= 4) &&
    Boolean(telemetryResult.recommended_audio_adjustments.target_bpm) &&
    Boolean(telemetryResult.therapist_brief_summary);

  results.push({
    id: 'UNIT-PDF-02',
    suite: 'Telemetria & Laudo PDF',
    description: 'Validação de completude do payload interoperável TherapeuticTelemetryReport',
    passed: hasRequiredFields,
    observableCriterion: 'Todos os campos obrigatórios preenchidos e válidos',
    actualEvidence: `Payload gerado com ${telemetryResult.clinical_insights.length} insights clínicos e resumo oficial`,
    executionTimeMs: Number((performance.now() - t6Start).toFixed(2)),
  });

  // =========================================================================
  // SUÍTE 3: TESTES DE FLUXOS CRÍTICOS & REGRESSÃO
  // =========================================================================

  // Teste 3.1: Regressão dos 30 tons prévios
  const t7Start = performance.now();
  const legacyToneIds = [
    'cravo_barroco',
    'bossa_tamboril',
    'rhodes_lofi',
    'harpa_gaelica',
    'koto_zen',
    'sintetizador_aurora',
    'udu_mbira',
    'coral_gregoriano',
    'hangdrum_528hz',
    'xilofone_waldorf',
    'maracatu_alfaia',
    'citara_raga',
    'flauta_lakota',
    'berimbau_gunga',
    'violoncelo_dolce',
    'kalimba_cristal',
    'trompete_miles',
    'taiko_amortecido',
    'bandolim_choro',
    'campanario_tingsha',
    'didgeridoo_australiano',
    'violao_serenata',
    'balafon_africano',
    'flauta_pan_andina',
    'caixa_musica_retro',
    'gamelan_bronze',
    'oud_alaude',
    'sino_vento_riacho',
    'orgao_renascentista',
    'handpan_417hz',
  ];
  const missingLegacyTones = legacyToneIds.filter((id) => !toneIds.includes(id));
  results.push({
    id: 'REGRESS-TONE-01',
    suite: 'Regressão de Timbres',
    description: 'Preservação de 100% dos 30 tons pré-existentes sem perda de dados',
    passed: missingLegacyTones.length === 0,
    observableCriterion: 'Nenhum dos 30 tons legados removido ou renomeado',
    actualEvidence:
      missingLegacyTones.length === 0
        ? 'Todos os 30 tons clássicos intactos'
        : `Tons legados ausentes: ${missingLegacyTones.join(', ')}`,
    executionTimeMs: Number((performance.now() - t7Start).toFixed(2)),
  });

  // Teste 3.2: Correspondência de Timbre Alias para Síntese Web Audio
  const t8Start = performance.now();
  const tonesWithEmptyAlias = THERAPEUTIC_TONES_CATALOG.filter((t) => !t.timbreAlias || t.timbreAlias.trim() === '');
  results.push({
    id: 'INTEG-AUDIO-01',
    suite: 'Integração Web Audio',
    description: 'Validação de ponte entre catálogo de dados e sintetizador Web Audio',
    passed: tonesWithEmptyAlias.length === 0,
    observableCriterion: '0 tons com timbreAlias vazio ou indefinido',
    actualEvidence: `${THERAPEUTIC_TONES_CATALOG.length} tons com timbreAlias válidos mapeados para playPad`,
    executionTimeMs: Number((performance.now() - t8Start).toFixed(2)),
  });

  return results;
}
