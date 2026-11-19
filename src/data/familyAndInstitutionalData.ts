// ==============================================================================
// DADOS EXPANDIDOS DO ECOSSISTEMA FAMILIAR E INSTITUCIONAL (RESONARE v2.4)
// Suporte a:
// - Prado Sensorial Familiar (Home Edition com Modos por Hora do Dia)
// - Biblioteca de Momentos Críticos (Protocolos de Desescalada, Sono e Meltdown)
// - Diário Sensorial com IA Preditiva e Relatório Mensal Familiar
// - Módulo para Escolas e APAEs (Professor de Apoio e Dashboard Institucional)
// - Módulo de Pesquisa Clínica (Anonimização LGPD, TCLE e Dataset FHIR/REDCap)
// ==============================================================================

import { ScaleType, TimbreFamily } from '../types/clinical.ts';

// ------------------------------------------------------------------------------
// PARTE 2.1: MODOS CONTEXTUAIS POR HORA DO DIA (HOME EDITION)
// ------------------------------------------------------------------------------
export interface HomeDayMode {
  id: 'manha' | 'tarde' | 'noite';
  nome: string;
  horarioFaixa: string;
  horaInicio: number; // hora em número para auto-detecção
  horaFim: number;
  emoji: string;
  objetivo: string;
  timbre: TimbreFamily;
  bpm: number;
  escala: ScaleType;
  notas: 3 | 5;
  descricaoAcustica: string;
  corBg: string;
  corBorda: string;
  corTexto: string;
  dicasCuidador: string[];
}

export const HOME_DAY_MODES: HomeDayMode[] = [
  {
    id: 'manha',
    nome: 'Manhã: Ativação Suave',
    horarioFaixa: '06h00 às 09h00',
    horaInicio: 6,
    horaFim: 9,
    emoji: '☀️',
    objetivo: 'Transição acolhedora do sono para o despertar motor e cognitivo.',
    timbre: 'Madeira Macia',
    bpm: 68,
    escala: 'Pentatônica Maior',
    notas: 5,
    descricaoAcustica: 'Sons de Jardim com marimba orgânica em 68 BPM. Sem transientes bruscos para evitar sobressaltos matinais.',
    corBg: 'from-[#FFF9ED] to-[#FEF3D6]',
    corBorda: 'border-[#F6D287]',
    corTexto: 'text-[#875507]',
    dicasCuidador: [
      'Inicie enquanto a criança ainda está espreguiçando na cama.',
      'Mantenha a luz natural indireta entrando pela janela.',
      'Incentive pequenos toques voluntários nos botões do tablet.',
    ],
  },
  {
    id: 'tarde',
    nome: 'Tarde Escolar: Foco Sustentado',
    horarioFaixa: '13h00 às 17h00',
    horaInicio: 13,
    horaFim: 17,
    emoji: '📚',
    objetivo: 'Regulação sensorial para tarefas escolares, lição de casa e concentração.',
    timbre: 'Gotas de Água',
    bpm: 64,
    escala: 'Dórico Suave',
    notas: 5,
    descricaoAcustica: 'Sons de Cristal e Água com handpan em 64 BPM. Harmônicos consonantes que promovem foco alfa (8-12Hz).',
    corBg: 'from-[#F0F8FF] to-[#E2F0FE]',
    corBorda: 'border-[#99CCF3]',
    corTexto: 'text-[#126397]',
    dicasCuidador: [
      'Coloque a música de fundo 3 minutos antes de iniciar a lição de casa.',
      'Se houver agitação motora, convide para 5 respirações guiadas no ritmo.',
      'Intercale 15 minutos de foco com 3 minutos de relaxamento acústico.',
    ],
  },
  {
    id: 'noite',
    nome: 'Noite: Desaceleração e Sono',
    horarioFaixa: '19h00 às 21h30',
    horaInicio: 19,
    horaFim: 23,
    emoji: '🌙',
    objetivo: 'Desaceleração vagal profunda para preparação do sono REM reparador.',
    timbre: 'Sinos Tibetanos',
    bpm: 52,
    escala: 'Pentatônica Simplificada (3 Notas)',
    notas: 3,
    descricaoAcustica: 'Sinos Tibetanos e flauta aveludada em 52 BPM (abaixo da FC de repouso). Apenas 3 notas fundamentais.',
    corBg: 'from-[#F5F0FA] to-[#E9DFFA]',
    corBorda: 'border-[#CBB7EE]',
    corTexto: 'text-[#583D89]',
    dicasCuidador: [
      'Reduza as luzes da casa e desligue telas azuis 30 minutos antes.',
      'Deixe o tablet reproduzindo em volume bem baixo (≤50 dBA) próximo à cabeceira.',
      'Não faça perguntas complexas; use tom de voz murmurado e ritmado.',
    ],
  },
];

// ------------------------------------------------------------------------------
// PARTE 2.1 (b): BIBLIOTECA DE MOMENTOS CRÍTICOS (SOS SENSORIAL)
// ------------------------------------------------------------------------------
export interface CriticalMomentProtocol {
  id: string;
  titulo: string;
  subtitulo: string;
  duracaoMin: number;
  duracaoSegundosTotal: number;
  gatilhoComum: string;
  timbre: TimbreFamily;
  bpm: number;
  escala: ScaleType;
  corteKhz: number;
  limiterDba: number;
  instrucoesPassoAPasso: {
    passo: number;
    segundoInicio: number;
    orientacao: string;
    foco: string;
  }[];
  conselhoCuidador: string;
}

export const CRITICAL_MOMENT_PROTOCOLS: CriticalMomentProtocol[] = [
  {
    id: 'crise_agora',
    titulo: 'Meu Filho está em Crise Agora',
    subtitulo: 'Protocolo de Desescalada Sensorial em 3 Minutos',
    duracaoMin: 3,
    duracaoSegundosTotal: 180,
    gatilhoComum: 'Sobrecarga sensorial aguda, ruído inesperado, frustração comunicativa ou cansaço acumulado.',
    timbre: 'Flauta Doce',
    bpm: 54,
    escala: 'Pentatônica Simplificada (3 Notas)',
    corteKhz: 3.2,
    limiterDba: 58,
    instrucoesPassoAPasso: [
      {
        passo: 1,
        segundoInicio: 0,
        orientacao: 'Afaste estímulos visuais e ruídos concorrentes. Não segure a criança com força nem dê ordens verbais.',
        foco: 'Segurança Física & Redução do Campo Sensorial',
      },
      {
        passo: 2,
        segundoInicio: 60,
        orientacao: 'Ative este protocolo com o som em volume baixo. Sente-se próximo, no chão, mantendo respiração calma.',
        foco: 'Co-regulação Vagal pelo Ritmo Estável (54 BPM)',
      },
      {
        passo: 3,
        segundoInicio: 120,
        orientacao: 'Ofereça toque de pressão profunda apenas se a criança aceitar (ex: cobertor pesado ou abraço firme nas costas).',
        foco: 'Ancoragem Proprioceptiva e Normalização Fisiológica',
      },
    ],
    conselhoCuidador: 'Lembre-se: crises são sofrimento neurológico involuntário, não birra. Sua calma corporal é o regulador externo mais potente dele.',
  },
  {
    id: 'banho_dificil',
    titulo: 'Hora do Banho está Difícil',
    subtitulo: 'Trilha de Transição Tátil-Auditiva (4 Minutos)',
    duracaoMin: 4,
    duracaoSegundosTotal: 240,
    gatilhoComum: 'Aversão à sensação da água na pele, mudança de temperatura ou eco das paredes do banheiro.',
    timbre: 'Gotas de Água',
    bpm: 60,
    escala: 'Pentatônica Maior',
    corteKhz: 4.0,
    limiterDba: 60,
    instrucoesPassoAPasso: [
      {
        passo: 1,
        segundoInicio: 0,
        orientacao: 'Ligue a trilha ainda no quarto, 2 minutos antes de ir para o banheiro.',
        foco: 'Previsibilidade Acústica Positiva',
      },
      {
        passo: 2,
        segundoInicio: 90,
        orientacao: 'Regule a temperatura da água e mostre que as gotas sonoras combinam com a água morninha.',
        foco: 'Ressignificação Tátil-Sonora Lúdica',
      },
      {
        passo: 3,
        segundoInicio: 180,
        orientacao: 'Banho rápido e objetivo, mantendo a toalha macia já aquecida para embrulhar logo em seguida.',
        foco: 'Transição Confortável sem Sobrecarga',
      },
    ],
    conselhoCuidador: 'O eco dos azulejos amplifica ruídos em até 12dB. A música em gotas amortece a reverberação aversiva do banheiro.',
  },
  {
    id: 'nao_quer_dormir',
    titulo: 'Não Quer Dormir (Agitação Noturna)',
    subtitulo: 'Indução Suave ao Sono REM (5 Minutos)',
    duracaoMin: 5,
    duracaoSegundosTotal: 300,
    gatilhoComum: 'Hiperativação simpática residual, cortisol elevado por telas ou dificuldade de desligamento sensorial.',
    timbre: 'Sinos Tibetanos',
    bpm: 48,
    escala: 'Tríade Fundamental',
    corteKhz: 2.8,
    limiterDba: 52,
    instrucoesPassoAPasso: [
      {
        passo: 1,
        segundoInicio: 0,
        orientacao: 'Deite-se lado a lado na penumbra. Coloque o áudio em volume sussurrado.',
        foco: 'Queda do Batimento Cardíaco por Entrainment (48 BPM)',
      },
      {
        passo: 2,
        segundoInicio: 120,
        orientacao: 'Faça massagem lenta com a palma da mão espalmada nas costas da criança, no ritmo dos sinos.',
        foco: 'Estímulo de Fibras C-táteis e Liberação de Ocitocina',
      },
      {
        passo: 3,
        segundoInicio: 240,
        orientacao: 'Permaneça em silêncio verbal. Deixe a repetição contínua das 3 notas conduzir o adormecimento.',
        foco: 'Indução das Ondas Delta Cerebrais',
      },
    ],
    conselhoCuidador: 'Não converse sobre o dia que passou ou sobre amanhã. O cérebro precisa de repetição monótona para entrar em repouso.',
  },
  {
    id: 'meltdown_supermercado',
    titulo: 'Meltdown no Supermercado / Rua',
    subtitulo: 'Guia de Resgate para Fone de Ouvido (2 Minutos)',
    duracaoMin: 2,
    duracaoSegundosTotal: 120,
    gatilhoComum: 'Luzes fluorescentes piscantes, carrinhos barulhentos, música de rádio e multidão com estímulos aleatórios.',
    timbre: 'Madeira Macia',
    bpm: 58,
    escala: 'Pentatônica Simplificada (3 Notas)',
    corteKhz: 3.5,
    limiterDba: 56,
    instrucoesPassoAPasso: [
      {
        passo: 1,
        segundoInicio: 0,
        orientacao: 'Coloque imediatamente os fones acolchoados na criança e dê play neste protocolo com cancelamento de ruído.',
        foco: 'Bloqueio Imediato do Caos Acústico Externo',
      },
      {
        passo: 2,
        segundoInicio: 45,
        orientacao: 'Conduza a criança para um corredor menos iluminado ou para o carro/saída com passos firmes e calmos.',
        foco: 'Isolamento de Estímulos e Descompressão',
      },
      {
        passo: 3,
        segundoInicio: 90,
        orientacao: 'Ofereça água em goles pequenos ou algo para mastigar/sugar (ativa o nervo vago e desliga o modo de fuga).',
        foco: 'Reorganização Orofacial e Regulação Vagal',
      },
    ],
    conselhoCuidador: 'Ignore olhares curiosos ao redor. A prioridade absoluta é a proteção neurológica e a dignidade do seu filho.',
  },
];

// ------------------------------------------------------------------------------
// PARTE 2.2: DIÁRIO SENSORIAL COM IA PREDITIVA E RELATÓRIO MENSAL
// ------------------------------------------------------------------------------
export interface CaregiverAIPatternInsight {
  id: string;
  titulo: string;
  descricao: string;
  evidenciaDados: string;
  impactoClinico: 'positivo' | 'alerta' | 'oportunidade';
  acaoRecomendada: string;
}

export const CAREGIVER_AI_PATTERNS: CaregiverAIPatternInsight[] = [
  {
    id: 'pat-1',
    titulo: 'Pico de Desempenho nas Quintas-feiras',
    descricao: 'Nas últimas 3 semanas, Lucas apresentou latência motora 18% menor nas quintas-feiras.',
    evidenciaDados: 'Coincide com noites anteriores de sono >9 horas e ausência de terapia concorrente na quarta.',
    impactoClinico: 'positivo',
    acaoRecomendada: 'Priorizar atividades escolares mais desafiadoras ou novas tarefas musicais nesse dia favorável.',
  },
  {
    id: 'pat-2',
    titulo: 'Gatilho de Dispersão: BPM >68 em Escalas de 5 Notas',
    descricao: 'Episódios de desatenção ou agitação aumentaram quando o BPM subiu além de 68 com 5 notas ativas.',
    evidenciaDados: 'Taxa de toques dispersos subiu de 4% para 22% em compassos mais acelerados.',
    impactoClinico: 'alerta',
    acaoRecomendada: 'Manter o teto seguro de 64 BPM durante tarefas de lição de casa e usar escalas de 3 notas.',
  },
  {
    id: 'pat-3',
    titulo: 'Efeito Regulador da Flauta Doce (+23% Engajamento)',
    descricao: 'O timbre Flauta Doce consistentemente precedeu aumento de tempo de atenção e toques precisos.',
    evidenciaDados: 'Envelope com ataque suave de 60ms evita qualquer resposta de sobressalto no trato auditivo.',
    impactoClinico: 'oportunidade',
    acaoRecomendada: 'Usar a Flauta Doce como âncora principal em momentos de transição de tarefas.',
  },
];

export interface MonthlyFamilyReportData {
  mesReferencia: string;
  pacienteNome: string;
  totalMinutosMusica: number;
  diasAtivosNoMes: number;
  diasConstanciaMeta: number;
  evolucaoHumor: {
    calmo: number; // porcentagem
    participativo: number;
    disperso: number;
    agitado: number;
  };
  conquistasDoMes: string[];
  momentosEspeciais: string[];
  orientacoesMesSeguinte: string[];
  mensagemTerapeuta: string;
}

export const DEFAULT_MONTHLY_FAMILY_REPORT: MonthlyFamilyReportData = {
  mesReferencia: 'Setembro / 2026',
  pacienteNome: 'Lucas Mendonça',
  totalMinutosMusica: 312,
  diasAtivosNoMes: 22,
  diasConstanciaMeta: 24,
  evolucaoHumor: {
    calmo: 58,
    participativo: 29,
    disperso: 9,
    agitado: 4,
  },
  conquistasDoMes: [
    'Tolerância auditiva expandida: suportou sessões de 12 minutos sem tirar os fones.',
    'Redução de 34% no tempo de recuperação após sobrecargas sensoriais cotidianas.',
    'Iniciou toques espontâneos no tablet com a mão direita e acompanhou o ritmo da marimba.',
  ],
  momentosEspeciais: [
    'No dia 18/09, durante a trilha da Noite, dormiu em apenas 6 minutos sem chorar.',
    'No dia 24/09, chamou a mãe com o olhar para tocar junto o botão luminoso azul.',
  ],
  orientacoesMesSeguinte: [
    'Continuar a rotina matinal em 68 BPM logo ao acordar.',
    'Experimentar a nova escala Dórica com 5 notas nos dias em que acordar bem disposto.',
    'Levar os fones com o protocolo SOS no dia da consulta médica.',
  ],
  mensagemTerapeuta: 'Parabéns à família! A constância amorosa de vocês em casa é 70% do sucesso terapêutico do Lucas na clínica.',
};

// ------------------------------------------------------------------------------
// PARTE 3.1: MÓDULO PARA ESCOLAS E APAEs
// ------------------------------------------------------------------------------
export interface SchoolStudentProfile {
  id: string;
  nome: string;
  turma: string;
  escolaNome: string;
  professorApoio: string;
  terapeutaClinica: string;
  prontuario: string;
  consentimentoLgpdAtivo: boolean;
  alertaClinicoDoDia: {
    data: string;
    latenciaOntemMs: number;
    status: 'atencao' | 'estavel' | 'excelente';
    mensagem: string;
    sugestaoPedagogica: string;
  };
  regrasSensoriaisSala: {
    volumeMaximoDba: number;
    frequenciaEvitarKhz: number;
    posicionamentoCarteira: string;
    sinalizadorCansaco: string;
  };
}

export const DEFAULT_SCHOOL_STUDENT: SchoolStudentProfile = {
  id: 'ALU-482',
  nome: 'Lucas Mendonça',
  turma: '3º Ano B (Sala de Recursos AEE)',
  escolaNome: 'Escola Municipal Paulo Freire / APAE Setor Norte',
  professorApoio: 'Profª Cláudia Silveira (AEE)',
  terapeutaClinica: 'Dra. Beatriz Santos (CRMT 0482)',
  prontuario: 'NH-48291',
  consentimentoLgpdAtivo: true,
  alertaClinicoDoDia: {
    data: 'Hoje (quinta-feira)',
    latenciaOntemMs: 440,
    status: 'atencao',
    mensagem: 'Ontem na sessão clínica, Lucas apresentou latência motora elevada (440ms, indicando cansaço neuromotor residual).',
    sugestaoPedagogica: 'Realizar atividade motora ampla de acolhimento (ex: alongamento com handpan acústico) antes de exigir escrita com lápis.',
  },
  regrasSensoriaisSala: {
    volumeMaximoDba: 60,
    frequenciaEvitarKhz: 4.5,
    posicionamentoCarteira: 'Longe da caixa de som e da janela com sol direto; próximo à mesa de apoio.',
    sinalizadorCansaco: 'Leva as mãos às orelhas ou balança os pés rapidamente quando há sobrecarga.',
  },
};

export interface ClassroomAudioTrack {
  id: string;
  titulo: string;
  momentoUso: string;
  duracaoMin: number;
  bpm: number;
  timbre: TimbreFamily;
  escala: ScaleType;
  descricao: string;
  beneficioEscolar: string;
}

export const CLASSROOM_TRACKS: ClassroomAudioTrack[] = [
  {
    id: 'foco_individual',
    titulo: '1. Foco Individual (com fones)',
    momentoUso: 'Atividades escritas, desenhos ou tarefas no caderno',
    duracaoMin: 10,
    bpm: 64,
    timbre: 'Gotas de Água',
    escala: 'Dórico Suave',
    descricao: 'Gotas harmônicas contínuas sem sobressalto. Isolamento dos burburinhos da sala.',
    beneficioEscolar: 'Sustenta atenção na página por até 22 minutos sem levantar.',
  },
  {
    id: 'transicao_atividades',
    titulo: '2. Transição entre Atividades (1 min)',
    momentoUso: 'Guardar material e pegar o próximo livro',
    duracaoMin: 1,
    bpm: 72,
    timbre: 'Madeira Macia',
    escala: 'Pentatônica Maior',
    descricao: 'Pequena fanfarra amadeirada que avisa a troca de tarefa sem susto verbal.',
    beneficioEscolar: 'Evita recusa e crises na troca de matérias.',
  },
  {
    id: 'hora_recreio',
    titulo: '3. Hora do Recreio (Regulação Pré/Pós)',
    momentoUso: 'Antes de descer para o pátio com barulho intenso',
    duracaoMin: 3,
    bpm: 60,
    timbre: 'Flauta Doce',
    escala: 'Pentatônica Simplificada (3 Notas)',
    descricao: 'Ancoragem corporal para preparar o sistema sensorial antes do pátio.',
    beneficioEscolar: 'Previne brigas, sobressaltos e fugas no recreio.',
  },
  {
    id: 'retorno_recreio',
    titulo: '4. Retorno do Recreio (Reorganização)',
    momentoUso: 'Volta do pátio para acalmar a turma toda',
    duracaoMin: 4,
    bpm: 56,
    timbre: 'Sinos Tibetanos',
    escala: 'Tríade Fundamental',
    descricao: 'Ondas desaceleradoras que baixam a adrenalina da turma.',
    beneficioEscolar: 'A turma retorna ao silêncio em menos de 3 minutos.',
  },
  {
    id: 'fim_de_tarde',
    titulo: '5. Fim de Tarde (Desaceleração Escolar)',
    momentoUso: 'Últimos 10 minutos antes da saída para o transporte',
    duracaoMin: 5,
    bpm: 52,
    timbre: 'Flauta Doce',
    escala: 'Pentatônica Simplificada (3 Notas)',
    descricao: 'Preparação para entrar na van ou no carro dos pais de forma tranquila.',
    beneficioEscolar: 'Reduz o estresse comum no horário de saída escolar.',
  },
];

// ------------------------------------------------------------------------------
// PARTE 3.1 (b): DASHBOARD INSTITUCIONAL APAE / CENTRO ESPECIALIZADO
// ------------------------------------------------------------------------------
export interface InstitutionalMetrics {
  instituicaoNome: string;
  municipio: string;
  totalAlunosNMT: number;
  distribuicaoNivelSuporte: {
    nivel1: number;
    nivel2: number;
    nivel3: number;
  };
  distribuicaoDiagnosticos: {
    tea: number;
    paralisiaCerebral: number;
    sindromeDown: number;
    tdaheOutros: number;
  };
  latenciaMediaHistorica: {
    semana: string;
    latenciaMediaMs: number;
    aderenciaPercentual: number;
  }[];
  aderenciaMediaGeral: number;
  sessoesRealizadasMes: number;
  indicadoresImpacto: {
    reducaoCrisesEscolares: number; // %
    ganhoVelocidadeMotora: number; // %
    alunosAptosAoLetramento: number;
  };
}

export const DEFAULT_INSTITUTIONAL_METRICS: InstitutionalMetrics = {
  instituicaoNome: 'APAE São Paulo — Centro de Reabilitação Neuromotora',
  municipio: 'São Paulo / SP',
  totalAlunosNMT: 84,
  distribuicaoNivelSuporte: {
    nivel1: 18,
    nivel2: 38,
    nivel3: 28,
  },
  distribuicaoDiagnosticos: {
    tea: 54,
    paralisiaCerebral: 18,
    sindromeDown: 8,
    tdaheOutros: 4,
  },
  latenciaMediaHistorica: [
    { semana: 'Sem 01', latenciaMediaMs: 460, aderenciaPercentual: 88 },
    { semana: 'Sem 02', latenciaMediaMs: 445, aderenciaPercentual: 91 },
    { semana: 'Sem 03', latenciaMediaMs: 430, aderenciaPercentual: 89 },
    { semana: 'Sem 04', latenciaMediaMs: 418, aderenciaPercentual: 94 },
    { semana: 'Sem 05', latenciaMediaMs: 402, aderenciaPercentual: 92 },
    { semana: 'Sem 06', latenciaMediaMs: 388, aderenciaPercentual: 96 },
    { semana: 'Sem 07', latenciaMediaMs: 375, aderenciaPercentual: 95 },
    { semana: 'Sem 08', latenciaMediaMs: 362, aderenciaPercentual: 98 },
  ],
  aderenciaMediaGeral: 94.2,
  sessoesRealizadasMes: 642,
  indicadoresImpacto: {
    reducaoCrisesEscolares: 42,
    ganhoVelocidadeMotora: 27,
    alunosAptosAoLetramento: 31,
  },
};

// ------------------------------------------------------------------------------
// PARTE 3.2: MÓDULO DE PESQUISA, BIOÉTICA E DATASET FHIR / REDCap
// ------------------------------------------------------------------------------
export interface ResearchCohortRecord {
  patientPseudonymId: string; // Hash SHA-256 ex: 'SUBJ-7F8A2B9C'
  idadeAnos: number;
  genero: 'M' | 'F' | 'Outro';
  cid11: string; // ex: '6A02.0' (TEA)
  nivelSuporte: number; // 1, 2, 3
  bpmAcustico: number;
  escalaModal: string;
  timbreAcustico: string;
  filtroCorteHz: number;
  latenciaMediaMs: number;
  varianciaFaseMs: number;
  indiceSincronizacaoRAS: number; // 0 a 100
  uclDba: number;
  horasSonoPrevia: number;
  timestampColeta: string;
}

export const RESEARCH_COHORT_DATASET: ResearchCohortRecord[] = [
  {
    patientPseudonymId: 'SUBJ-8A4F1D99',
    idadeAnos: 7,
    genero: 'M',
    cid11: '6A02.0 (TEA Nível 2)',
    nivelSuporte: 2,
    bpmAcustico: 64,
    escalaModal: 'Pentatônica Maior',
    timbreAcustico: 'Madeira Macia',
    filtroCorteHz: 4200,
    latenciaMediaMs: 320,
    varianciaFaseMs: 42,
    indiceSincronizacaoRAS: 82.5,
    uclDba: 68,
    horasSonoPrevia: 9.5,
    timestampColeta: '2026-09-28T14:30:00Z',
  },
  {
    patientPseudonymId: 'SUBJ-3C7E92A1',
    idadeAnos: 9,
    genero: 'F',
    cid11: '6A02.0 (TEA Nível 1)',
    nivelSuporte: 1,
    bpmAcustico: 72,
    escalaModal: 'Dórico Suave',
    timbreAcustico: 'Gotas de Água',
    filtroCorteHz: 5500,
    latenciaMediaMs: 275,
    varianciaFaseMs: 28,
    indiceSincronizacaoRAS: 91.0,
    uclDba: 74,
    horasSonoPrevia: 8.8,
    timestampColeta: '2026-09-28T15:10:00Z',
  },
  {
    patientPseudonymId: 'SUBJ-9B11DF44',
    idadeAnos: 6,
    genero: 'M',
    cid11: '8D20 (Paralisia Cerebral Hemi)',
    nivelSuporte: 2,
    bpmAcustico: 60,
    escalaModal: 'Pentatônica Simplificada',
    timbreAcustico: 'Madeira Macia',
    filtroCorteHz: 3800,
    latenciaMediaMs: 410,
    varianciaFaseMs: 64,
    indiceSincronizacaoRAS: 71.4,
    uclDba: 70,
    horasSonoPrevia: 7.5,
    timestampColeta: '2026-09-29T10:00:00Z',
  },
  {
    patientPseudonymId: 'SUBJ-4F55EE88',
    idadeAnos: 11,
    genero: 'M',
    cid11: '6A02.0 (TEA Nível 3)',
    nivelSuporte: 3,
    bpmAcustico: 52,
    escalaModal: 'Tríade Fundamental',
    timbreAcustico: 'Sinos Tibetanos',
    filtroCorteHz: 3000,
    latenciaMediaMs: 530,
    varianciaFaseMs: 98,
    indiceSincronizacaoRAS: 58.2,
    uclDba: 62,
    horasSonoPrevia: 6.0,
    timestampColeta: '2026-09-29T11:20:00Z',
  },
  {
    patientPseudonymId: 'SUBJ-7A99BC12',
    idadeAnos: 8,
    genero: 'M',
    cid11: '6A05 (TDAH Desatento)',
    nivelSuporte: 1,
    bpmAcustico: 82,
    escalaModal: 'Lídio Calmo',
    timbreAcustico: 'Flauta Doce',
    filtroCorteHz: 6000,
    latenciaMediaMs: 240,
    varianciaFaseMs: 22,
    indiceSincronizacaoRAS: 94.6,
    uclDba: 78,
    horasSonoPrevia: 9.0,
    timestampColeta: '2026-09-30T09:40:00Z',
  },
];

// Gerador de JSON FHIR R4 para o prontuário de pesquisa
export function generateFhirObservationBundle(records: ResearchCohortRecord[]): any {
  return {
    resourceType: 'Bundle',
    type: 'collection',
    timestamp: new Date().toISOString(),
    identifier: {
      system: 'urn:ietf:rfc:3986',
      value: 'urn:uuid:resonare-research-nmt-cohort-v2.4',
    },
    meta: {
      profile: ['http://hl7.org/fhir/StructureDefinition/clinical-trial-dataset'],
      security: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationValue',
          code: 'ANONYMIZED',
          display: 'Anonymized Clinical Research Data (LGPD Brazil Compliant)',
        },
      ],
    },
    entry: records.map((rec, index) => ({
      fullUrl: `urn:uuid:observation-nmt-${rec.patientPseudonymId}-${index}`,
      resource: {
        resourceType: 'Observation',
        id: `obs-${rec.patientPseudonymId}`,
        status: 'final',
        category: [
          {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/observation-category',
                code: 'therapy',
                display: 'Neurologic Music Therapy Telemetry',
              },
            ],
          },
        ],
        code: {
          coding: [
            {
              system: 'http://loinc.org',
              code: '88122-7',
              display: 'Sensory motor rhythm entrainment latency [Time]',
            },
          ],
          text: 'Neurologic Music Therapy Sensorimotor Latency & Acoustic Prescription',
        },
        subject: {
          identifier: {
            system: 'https://resonare.nmt/research/pseudonyms',
            value: rec.patientPseudonymId,
          },
        },
        effectiveDateTime: rec.timestampColeta,
        valueQuantity: {
          value: rec.latenciaMediaMs,
          unit: 'ms',
          system: 'http://unitsofmeasure.org',
          code: 'ms',
        },
        component: [
          {
            code: { text: 'Acoustic BPM' },
            valueQuantity: { value: rec.bpmAcustico, unit: 'beats/min' },
          },
          {
            code: { text: 'RAS Synchronization Index' },
            valueQuantity: { value: rec.indiceSincronizacaoRAS, unit: '%' },
          },
          {
            code: { text: 'Uncomfortable Loudness Level' },
            valueQuantity: { value: rec.uclDba, unit: 'dBA' },
          },
          {
            code: { text: 'Acoustic Low-Pass Filter' },
            valueQuantity: { value: rec.filtroCorteHz, unit: 'Hz' },
          },
        ],
      },
    })),
  };
}
