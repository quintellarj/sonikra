import {
  StructuredSensoryProfile,
  RhythmicEntrainmentAssessment,
  TonalDiscriminationAssessment,
  IREMWeeklyDataPoint,
  NMTProgramPhase,
  GIMIntentOption,
} from '../types/clinical.ts';

// =============================================================================
// 1. PERFIS SENSORIAIS ESTRUTURADOS (SSP & SPM)
// =============================================================================

export const DEFAULT_SENSORY_PROFILES: Record<string, StructuredSensoryProfile> = {
  // Lucas Mendonça (#NH-TEA01 / NH-48291)
  'NH-48291': {
    pacienteId: 'NH-48291',
    pacienteNome: 'Lucas Mendonça',
    dataAvaliacaoIso: '2026-09-18T14:30:00Z',
    escoreGlobalSspSpm: 76,
    classificacaoPerfil: 'Hipersensibilidade Severa',
    auditivo: {
      toleranciaFrequenciasAgudasHz: 4500,
      toleranciaVariacaoAmplitudeDb: 10,
      latenciaSobrecargaMs: 2700,
      preferenciaTonal: 'grave',
      razaoRitmicoMelodicoPct: 75, // 75% melódico
      limiarDesconfortoUclDba: 64,
      preferenciaDinamica: 'piano (p)',
    },
    tatileProprioceptivo: {
      aceitacaoVibroacusticaCorporalPct: 88,
      preferenciaConducaoOssea: true,
      necessidadePressaoProfunda: 'alta',
      toleranciaDecaimentoToqueSegundos: 2.8,
    },
    vestibular: {
      frequenciaCardiacaRepousoBpm: 78,
      bpmIdealRegulacaoVestibular: 62,
      acoplamentoMovimentoRitmo: 'sincrono_ativo',
      toleranciaAceleracaoTempos: 'gradual_segura',
    },
    recomendacaoPrescritivaIA: {
      bpmAlvo: 62,
      escalaSugerida: 'Dórico Suave',
      timbreRecomendado: 'Madeira Macia',
      corteFrequenciaKhz: 4.2,
      limiterDba: 64,
      envelopeAtaqueMs: 85,
      justificativaCientifica:
        'Filtragem passa-baixa em 4.2 kHz impede ativação da via do medo na amígdala basolateral. Envelope de 85ms elimina reflexo de sobressalto acústico (startle reflex).',
    },
  },
  '#NH-TEA01': {
    pacienteId: '#NH-TEA01',
    pacienteNome: 'Lucas Mendonça',
    dataAvaliacaoIso: '2026-09-18T14:30:00Z',
    escoreGlobalSspSpm: 76,
    classificacaoPerfil: 'Hipersensibilidade Severa',
    auditivo: {
      toleranciaFrequenciasAgudasHz: 4500,
      toleranciaVariacaoAmplitudeDb: 10,
      latenciaSobrecargaMs: 2700,
      preferenciaTonal: 'grave',
      razaoRitmicoMelodicoPct: 75,
      limiarDesconfortoUclDba: 64,
      preferenciaDinamica: 'piano (p)',
    },
    tatileProprioceptivo: {
      aceitacaoVibroacusticaCorporalPct: 88,
      preferenciaConducaoOssea: true,
      necessidadePressaoProfunda: 'alta',
      toleranciaDecaimentoToqueSegundos: 2.8,
    },
    vestibular: {
      frequenciaCardiacaRepousoBpm: 78,
      bpmIdealRegulacaoVestibular: 62,
      acoplamentoMovimentoRitmo: 'sincrono_ativo',
      toleranciaAceleracaoTempos: 'gradual_segura',
    },
    recomendacaoPrescritivaIA: {
      bpmAlvo: 62,
      escalaSugerida: 'Dórico Suave',
      timbreRecomendado: 'Madeira Macia',
      corteFrequenciaKhz: 4.2,
      limiterDba: 64,
      envelopeAtaqueMs: 85,
      justificativaCientifica:
        'Filtragem passa-baixa em 4.2 kHz protege vias cocleares e vestibulares. Modo Dórico gera sensação de estabilidade sem tensão harmônica.',
    },
  },
  '#NH-HIP01': {
    pacienteId: '#NH-HIP01',
    pacienteNome: 'Helena Ribeiro Santos',
    dataAvaliacaoIso: '2026-09-22T10:00:00Z',
    escoreGlobalSspSpm: 84,
    classificacaoPerfil: 'Hipersensibilidade Severa',
    auditivo: {
      toleranciaFrequenciasAgudasHz: 3800,
      toleranciaVariacaoAmplitudeDb: 6,
      latenciaSobrecargaMs: 1400,
      preferenciaTonal: 'grave',
      razaoRitmicoMelodicoPct: 85,
      limiarDesconfortoUclDba: 58,
      preferenciaDinamica: 'pianissimo (pp)',
    },
    tatileProprioceptivo: {
      aceitacaoVibroacusticaCorporalPct: 92,
      preferenciaConducaoOssea: true,
      necessidadePressaoProfunda: 'alta',
      toleranciaDecaimentoToqueSegundos: 3.5,
    },
    vestibular: {
      frequenciaCardiacaRepousoBpm: 84,
      bpmIdealRegulacaoVestibular: 58,
      acoplamentoMovimentoRitmo: 'necessita_conducao_externa',
      toleranciaAceleracaoTempos: 'muito_baixa',
    },
    recomendacaoPrescritivaIA: {
      bpmAlvo: 58,
      escalaSugerida: 'Pentatônica Simplificada (3 Notas)',
      timbreRecomendado: 'Gotas de Água',
      corteFrequenciaKhz: 3.6,
      limiterDba: 58,
      envelopeAtaqueMs: 120,
      justificativaCientifica:
        'Hipersensibilidade crítica. Limiter rígido de 58 dBA e envelope ultra suave de 120ms para reconstrução gradual do conforto em ambiente sonoro.',
    },
  },
  '#NH-MOT01': {
    pacienteId: '#NH-MOT01',
    pacienteNome: 'Davi Lucca Nogueira',
    dataAvaliacaoIso: '2026-09-20T11:15:00Z',
    escoreGlobalSspSpm: 62,
    classificacaoPerfil: 'Perfil Reativo Moderado',
    auditivo: {
      toleranciaFrequenciasAgudasHz: 6500,
      toleranciaVariacaoAmplitudeDb: 16,
      latenciaSobrecargaMs: 4500,
      preferenciaTonal: 'medio',
      razaoRitmicoMelodicoPct: 35, // 65% rítmico
      limiarDesconfortoUclDba: 70,
      preferenciaDinamica: 'mezzo-forte (mf)',
    },
    tatileProprioceptivo: {
      aceitacaoVibroacusticaCorporalPct: 74,
      preferenciaConducaoOssea: false,
      necessidadePressaoProfunda: 'moderada',
      toleranciaDecaimentoToqueSegundos: 1.8,
    },
    vestibular: {
      frequenciaCardiacaRepousoBpm: 74,
      bpmIdealRegulacaoVestibular: 76,
      acoplamentoMovimentoRitmo: 'sincrono_ativo',
      toleranciaAceleracaoTempos: 'alta_flexibilidade',
    },
    recomendacaoPrescritivaIA: {
      bpmAlvo: 76,
      escalaSugerida: 'Pentatônica Maior',
      timbreRecomendado: 'Percussão Suave',
      corteFrequenciaKhz: 6.8,
      limiterDba: 68,
      envelopeAtaqueMs: 40,
      justificativaCientifica:
        'Dispraxia com alta receptividade rítmica (RAS). Andamento de 76 BPM atua como condutor motor para sincronização dos gânglios da base.',
    },
  },
  '#NH-TDA01': {
    pacienteId: '#NH-TDA01',
    pacienteNome: 'Vinicius Duarte Carvalho',
    dataAvaliacaoIso: '2026-09-25T15:00:00Z',
    escoreGlobalSspSpm: 58,
    classificacaoPerfil: 'Busca Sensorial Ativa',
    auditivo: {
      toleranciaFrequenciasAgudasHz: 7200,
      toleranciaVariacaoAmplitudeDb: 14,
      latenciaSobrecargaMs: 3800,
      preferenciaTonal: 'ressonante_equilibrado',
      razaoRitmicoMelodicoPct: 50,
      limiarDesconfortoUclDba: 68,
      preferenciaDinamica: 'mezzo-piano (mp)',
    },
    tatileProprioceptivo: {
      aceitacaoVibroacusticaCorporalPct: 82,
      preferenciaConducaoOssea: false,
      necessidadePressaoProfunda: 'moderada',
      toleranciaDecaimentoToqueSegundos: 2.2,
    },
    vestibular: {
      frequenciaCardiacaRepousoBpm: 82,
      bpmIdealRegulacaoVestibular: 60,
      acoplamentoMovimentoRitmo: 'flutuante',
      toleranciaAceleracaoTempos: 'gradual_segura',
    },
    recomendacaoPrescritivaIA: {
      bpmAlvo: 58,
      escalaSugerida: 'Tríade Fundamental',
      timbreRecomendado: 'Sinos Tibetanos',
      corteFrequenciaKhz: 5.5,
      limiterDba: 65,
      envelopeAtaqueMs: 65,
      justificativaCientifica:
        'Desregulação autonômica vagal. Timbres harmônicos sustentados e andamento lento facilitam a respiração diafragmática e a coerência cardíaca.',
    },
  },
};

// =============================================================================
// 2. BATERIA DE ENTRAINMENT RÍTMICO (THAUT ET AL., 2014)
// =============================================================================

export const DEFAULT_ENTRAINMENT_ASSESSMENT: RhythmicEntrainmentAssessment = {
  pacienteId: 'NH-48291',
  dataIso: new Date().toISOString(),
  sessaoNumero: 14,
  indiceGeralEntrainmentPct: 84.5,
  ensaiosPorBpm: [
    {
      bpmTestado: 64,
      totalToques: 20,
      toquesSincronizados: 18,
      indiceSincronizacaoPct: 90.0,
      offsetMedioMs: 14,
      desvioPadraoFaseMs: 22,
      classificacao: 'Excelente Sincronia',
    },
    {
      bpmTestado: 72,
      totalToques: 20,
      toquesSincronizados: 17,
      indiceSincronizacaoPct: 85.0,
      offsetMedioMs: -26,
      desvioPadraoFaseMs: 34,
      classificacao: 'Consistente',
    },
    {
      bpmTestado: 82,
      totalToques: 20,
      toquesSincronizados: 14,
      indiceSincronizacaoPct: 70.0,
      offsetMedioMs: -68,
      desvioPadraoFaseMs: 58,
      classificacao: 'Fadiga Rítmica',
    },
  ],
  observacaoClinicaRas:
    'Forte capacidade de sincronização em andamentos entre 60 e 72 BPM. Acima de 80 BPM, a latência motora e a antecipação rítmica entram em fadiga (offset negativo de -68ms). Faixa terapêutica ideal mantida em 64 BPM.',
};

// =============================================================================
// 3. DISCRIMINAÇÃO TONAL (ACUIDADE AUDITIVA FUNCIONAL CENTRAL)
// =============================================================================

export const DEFAULT_TONAL_ITEMS: TonalDiscriminationAssessment = {
  pacienteId: 'NH-48291',
  dataIso: new Date().toISOString(),
  acuidadeAuditivaFuncionalPct: 91.6,
  limiarDiferencaMinimaCents: 25,
  desvioProcessamentoCentral: 'Normal',
  itensTestados: [
    { id: 't1', frequenciaBaseHz: 440, frequenciaComparadaHz: 440, diferencaCents: 0, saoIguais: true, respostaPaciente: true, correto: true, tempoReacaoMs: 620 },
    { id: 't2', frequenciaBaseHz: 440, frequenciaComparadaHz: 466.16, diferencaCents: 100, saoIguais: false, respostaPaciente: false, correto: true, tempoReacaoMs: 540 },
    { id: 't3', frequenciaBaseHz: 330, frequenciaComparadaHz: 330, diferencaCents: 0, saoIguais: true, respostaPaciente: true, correto: true, tempoReacaoMs: 480 },
    { id: 't4', frequenciaBaseHz: 523.25, frequenciaComparadaHz: 538.48, diferencaCents: 50, saoIguais: false, respostaPaciente: false, correto: true, tempoReacaoMs: 710 },
    { id: 't5', frequenciaBaseHz: 261.63, frequenciaComparadaHz: 265.43, diferencaCents: 25, saoIguais: false, respostaPaciente: false, correto: true, tempoReacaoMs: 820 },
    { id: 't6', frequenciaBaseHz: 392, frequenciaComparadaHz: 392, diferencaCents: 0, saoIguais: true, respostaPaciente: true, correto: true, tempoReacaoMs: 510 },
  ],
};

// =============================================================================
// 4. ÍNDICE DE REGULAÇÃO EMOCIONAL MUSICAL (IREM) — 12 SEMANAS
// =============================================================================

export const DEFAULT_IREM_HISTORY: IREMWeeklyDataPoint[] = [
  { semana: 'Sem 01', dataInicio: '2026-07-07', sessaoNumero: 1, escoreIrem: 42, humorPreSessaoEscore: 2, humorPosSessaoEscore: 3, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 38, aderenciaMinutos: 45, notasCuidador: 'Agitação inicial ao colocar fones de ouvido.' },
  { semana: 'Sem 02', dataInicio: '2026-07-14', sessaoNumero: 2, escoreIrem: 46, humorPreSessaoEscore: 2, humorPosSessaoEscore: 3, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 42, aderenciaMinutos: 50, notasCuidador: 'Aceitou tablet com marimba suave.' },
  { semana: 'Sem 03', dataInicio: '2026-07-21', sessaoNumero: 3, escoreIrem: 51, humorPreSessaoEscore: 3, humorPosSessaoEscore: 4, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 49, aderenciaMinutos: 60, notasCuidador: 'Sorriu com modo pentatônico.' },
  { semana: 'Sem 04', dataInicio: '2026-07-28', sessaoNumero: 4, escoreIrem: 55, humorPreSessaoEscore: 3, humorPosSessaoEscore: 4, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 54, aderenciaMinutos: 65, notasCuidador: 'Respiração mais calma após 8 minutos de sessão.' },
  { semana: 'Sem 05', dataInicio: '2026-08-04', sessaoNumero: 5, escoreIrem: 60, humorPreSessaoEscore: 3, humorPosSessaoEscore: 4, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 61, aderenciaMinutos: 70, notasCuidador: 'Iniciou toques espontâneos no prado sensorial.' },
  { semana: 'Sem 06', dataInicio: '2026-08-11', sessaoNumero: 6, escoreIrem: 64, humorPreSessaoEscore: 3, humorPosSessaoEscore: 5, ganhoAutorregulacaoDelta: 2, estabilidadeVagalScore: 66, aderenciaMinutos: 75, notasCuidador: 'Sessão muito produtiva; ausência de crises de choro.' },
  { semana: 'Sem 07', dataInicio: '2026-08-18', sessaoNumero: 7, escoreIrem: 68, humorPreSessaoEscore: 4, humorPosSessaoEscore: 5, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 70, aderenciaMinutos: 80, notasCuidador: 'Maior paciência nas transições de tarefas escolares.' },
  { semana: 'Sem 08', dataInicio: '2026-08-25', sessaoNumero: 8, escoreIrem: 71, humorPreSessaoEscore: 4, humorPosSessaoEscore: 5, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 73, aderenciaMinutos: 85, notasCuidador: 'Buscou o tablet voluntariamente para autorregulação.' },
  { semana: 'Sem 09', dataInicio: '2026-09-01', sessaoNumero: 9, escoreIrem: 76, humorPreSessaoEscore: 4, humorPosSessaoEscore: 5, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 78, aderenciaMinutos: 90, notasCuidador: 'Ótima sincronização motora e verbalização de prazer.' },
  { semana: 'Sem 10', dataInicio: '2026-09-08', sessaoNumero: 10, escoreIrem: 80, humorPreSessaoEscore: 4, humorPosSessaoEscore: 5, ganhoAutorregulacaoDelta: 1, estabilidadeVagalScore: 82, aderenciaMinutos: 90, notasCuidador: 'Progresso perceptível em toda a rotina familiar.' },
  { semana: 'Sem 11', dataInicio: '2026-09-15', sessaoNumero: 11, escoreIrem: 85, humorPreSessaoEscore: 5, humorPosSessaoEscore: 5, ganhoAutorregulacaoDelta: 0, estabilidadeVagalScore: 86, aderenciaMinutos: 95, notasCuidador: 'Estabilidade emocional exemplar.' },
  { semana: 'Sem 12', dataInicio: '2026-09-22', sessaoNumero: 12, escoreIrem: 89, humorPreSessaoEscore: 5, humorPosSessaoEscore: 5, ganhoAutorregulacaoDelta: 0, estabilidadeVagalScore: 90, aderenciaMinutos: 98, notasCuidador: 'Consolidação de autonomia e excelente regulação sensorial.' },
];

// =============================================================================
// 5. SEQUENCIAMENTO DE SESSÃO PROGRAMADO (PROTOCOLO NMT DE 4 FASES)
// =============================================================================

export const DEFAULT_NMT_PHASES: NMTProgramPhase[] = [
  {
    faseNumero: 1,
    nome: 'Acolhimento',
    protocoloReferencia: 'Warm-up',
    duracaoMinutos: 5,
    minutoInicio: 0,
    minutoFim: 5,
    bpm: 60,
    escala: 'Tríade Fundamental',
    numeroNotas: 3,
    timbre: 'Madeira Macia',
    objetivoTerapeutico: 'Acolhimento sensorial, desativação do reflexo de sobressalto e estabilização basal do tônus.',
  },
  {
    faseNumero: 2,
    nome: 'Engajamento',
    protocoloReferencia: 'Activation',
    duracaoMinutos: 10,
    minutoInicio: 5,
    minutoFim: 15,
    bpm: 64,
    escala: 'Pentatônica Maior',
    numeroNotas: 5,
    timbre: 'Madeira Macia',
    objetivoTerapeutico: 'Estimulação ativa da sincronização motora e engajamento atencional no prado sonoro.',
  },
  {
    faseNumero: 3,
    nome: 'Pico Motor',
    protocoloReferencia: 'Peak Motor',
    duracaoMinutos: 5,
    minutoInicio: 15,
    minutoFim: 20,
    bpm: 72,
    escala: 'Pentatônica Maior',
    numeroNotas: 5,
    timbre: 'Percussão Suave',
    objetivoTerapeutico: 'Desafio motor controlado com andamento progressivo para redução de latência sensório-motora.',
  },
  {
    faseNumero: 4,
    nome: 'Desaceleração',
    protocoloReferencia: 'Cool-down',
    duracaoMinutos: 5,
    minutoInicio: 20,
    minutoFim: 25,
    bpm: 58,
    escala: 'Dórico Suave',
    numeroNotas: 5,
    timbre: 'Gotas de Água',
    objetivoTerapeutico: 'Retorno seguro à homeostase neurovegetativa, consolidação dos ganhos e integração afetiva.',
  },
];

// =============================================================================
// 6. MODO DE IMPROVISAÇÃO GUIADA (GIM — GUIDED IMAGERY AND MUSIC)
// =============================================================================

export const DEFAULT_GIM_INTENTS: GIMIntentOption[] = [
  {
    id: 'gim-1',
    titulo: 'Estimulação de Memória Episódica & Afeto',
    intencaoClinica: 'Ativação do hipocampo e áreas límbicas associadas a memórias seguras e conexão interpessoal.',
    focoCerebral: 'Hipocampo · Córtex Pré-Frontal Ventromedial',
    tempoIdealMinutos: 15,
    progressaoSugerida: {
      id: 'prog-afeto',
      nome: 'Jornada Luminosa (C - G - Am - F)',
      escala: 'Pentatônica Maior',
      descricaoEmocional: 'Sensação de acolhimento, solidez e esperança narrativa.',
      acordes: [
        { cifra: 'C', grau: 'I (Tônica)', notas: ['C4', 'E4', 'G4'], frequenciasHz: [261.63, 329.63, 392.0] },
        { cifra: 'G', grau: 'V (Dominante Suave)', notas: ['G4', 'B4', 'D5'], frequenciasHz: [392.0, 493.88, 587.33] },
        { cifra: 'Am', grau: 'vi (Acolhimento Límbico)', notas: ['A4', 'C5', 'E5'], frequenciasHz: [440.0, 523.25, 659.25] },
        { cifra: 'F', grau: 'IV (Expansão)', notas: ['F4', 'A4', 'C5'], frequenciasHz: [349.23, 440.0, 523.25] },
      ],
    },
  },
  {
    id: 'gim-2',
    titulo: 'Regulação Vagal Profunda & Alívio de Ansiedade',
    intencaoClinica: 'Ativação do ramo ventral do nervo vago através de modos menores suaves e harmônicos ricos em decaimento.',
    focoCerebral: 'Complexo Vagal Ventral · Ínsula Anterior',
    tempoIdealMinutos: 18,
    progressaoSugerida: {
      id: 'prog-vagal',
      nome: 'Oásis Tranquilo (Dm - Am - C - G)',
      escala: 'Dórico Suave',
      descricaoEmocional: 'Descompressão muscular, respiração profunda e redução do cortisol salivar.',
      acordes: [
        { cifra: 'Dm', grau: 'i (Introspecção)', notas: ['D4', 'F4', 'A4'], frequenciasHz: [293.66, 349.23, 440.0] },
        { cifra: 'Am', grau: 'v (Estabilidade)', notas: ['A3', 'C4', 'E4'], frequenciasHz: [220.0, 261.63, 329.63] },
        { cifra: 'C', grau: 'VII (Abertura)', notas: ['C4', 'E4', 'G4'], frequenciasHz: [261.63, 329.63, 392.0] },
        { cifra: 'G', grau: 'IV (Resolução)', notas: ['G3', 'B3', 'D4'], frequenciasHz: [196.0, 246.94, 293.66] },
      ],
    },
  },
  {
    id: 'gim-3',
    titulo: 'Iniciativa Motora Autônoma & Causa-Efeito',
    intencaoClinica: 'Reforço dopaminérgico do circuito estriado motor com estímulos percussivos e respostas melódicas claras.',
    focoCerebral: 'Gânglios da Base · Córtex Motor Suplementar',
    tempoIdealMinutos: 12,
    progressaoSugerida: {
      id: 'prog-motor',
      nome: 'Passo Firme (F - C - G - C)',
      escala: 'Pentatônica Simplificada (3 Notas)',
      descricaoEmocional: 'Determinação, agilidade visuo-motora e confiança ao toque.',
      acordes: [
        { cifra: 'F', grau: 'IV (Impulso)', notas: ['F4', 'A4', 'C5'], frequenciasHz: [349.23, 440.0, 523.25] },
        { cifra: 'C', grau: 'I (Pouso Seguro)', notas: ['C4', 'E4', 'G4'], frequenciasHz: [261.63, 329.63, 392.0] },
        { cifra: 'G', grau: 'V (Elevação)', notas: ['G4', 'B4', 'D5'], frequenciasHz: [392.0, 493.88, 587.33] },
        { cifra: 'C', grau: 'I (Conquista)', notas: ['C4', 'E4', 'G4'], frequenciasHz: [261.63, 329.63, 392.0] },
      ],
    },
  },
  {
    id: 'gim-4',
    titulo: 'Integração Sensorial Lúdica & Curiosidade',
    intencaoClinica: 'Engajamento multi-sensorial com timbres cristalinos e intervalos melódicos amplos em modo Lídio.',
    focoCerebral: 'Córtex Auditivo Associativo · Giro Angular',
    tempoIdealMinutos: 14,
    progressaoSugerida: {
      id: 'prog-ludico',
      nome: 'Flutuação Estelar (F - G - Em - Am)',
      escala: 'Lídio Calmo',
      descricaoEmocional: 'Curiosidade científica, leveza e exploração sensorial autônoma sem julgamento.',
      acordes: [
        { cifra: 'F', grau: 'I (Lídio)', notas: ['F4', 'A4', 'C5', 'E5'], frequenciasHz: [349.23, 440.0, 523.25, 659.25] },
        { cifra: 'G', grau: 'II (Voo)', notas: ['G4', 'B4', 'D5'], frequenciasHz: [392.0, 493.88, 587.33] },
        { cifra: 'Em', grau: 'vii (Flutuação)', notas: ['E4', 'G4', 'B4'], frequenciasHz: [329.63, 392.0, 493.88] },
        { cifra: 'Am', grau: 'iii (Repouso)', notas: ['A4', 'C5', 'E5'], frequenciasHz: [440.0, 523.25, 659.25] },
      ],
    },
  },
];
