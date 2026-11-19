// ==============================================================================
// DADOS E MODELOS: IA AVANÇADA, RELATÓRIOS PERICIAIS E MODELO DE NEGÓCIO (RESONARE)
// Suporte a:
// - Gemini Clinical NMT Preditivo (Projeção de Metas, Regressão Multivariada, Plateau)
// - Whisper Voice Analysis (Sentimento, Extração de Entidades e Triagem Clínica)
// - Relatórios Especializados (ANS/Planos, INSS/BPC, Pedagógico Escolar, CRAS/CREAS)
// - Matriz de Tiers e Modelo de Negócio (Família, Clínico, Institucional, Pesquisa)
// ==============================================================================

// ------------------------------------------------------------------------------
// PARTE 4.1: MODELOS DO GEMINI CLINICAL NMT AVANÇADO
// ------------------------------------------------------------------------------

export interface ProgressionForecast {
  pacienteNome: string;
  latenciaAtualMs: number;
  metaAlvoMs: number;
  sessoesEstimadasParaMetaMin: number;
  sessoesEstimadasParaMetaMax: number;
  taxaMediaMelhoraPorSessaoMs: number;
  confiancaModeloPercentual: number;
  horizonteSemanas: number;
  analiseNarrativa: string;
  recomendacaoGestaoExpectativas: string;
}

export const LUCAS_PROGRESSION_FORECAST: ProgressionForecast = {
  pacienteNome: 'Lucas Mendonça',
  latenciaAtualMs: 382,
  metaAlvoMs: 300,
  sessoesEstimadasParaMetaMin: 6,
  sessoesEstimadasParaMetaMax: 8,
  taxaMediaMelhoraPorSessaoMs: 11.8,
  confiancaModeloPercentual: 92.4,
  horizonteSemanas: 7,
  analiseNarrativa:
    'Com base na análise linear e de atenuação das últimas 14 sessões, Lucas apresenta uma trajetória estável de acomodação sensório-motora. A taxa média de redução é de ~11,8ms por sessão. Atingirá a faixa funcional alvo de 300ms entre as sessões 20 e 22.',
  recomendacaoGestaoExpectativas:
    'Comunicar à família que ganhos de velocidade motora tendem a desacelerar próximo ao limiar fisiológico (280-300ms). O foco a partir da 20ª sessão migrará de "velocidade bruta" para "variabilidade e persistência em tarefas complexas".',
};

export interface MultivariateFactorImpact {
  fator: string;
  pesoPercentual: number;
  coeficienteBeta: number;
  direcaoImpacto: 'reduz_latencia' | 'aumenta_latencia';
  interpretacaoClinica: string;
  corGrafico: string;
}

export const MULTIVARIATE_FACTORS_LUCAS: MultivariateFactorImpact[] = [
  {
    fator: 'Estabilidade do BPM (60 a 64)',
    pesoPercentual: 44,
    coeficienteBeta: -0.58,
    direcaoImpacto: 'reduz_latencia',
    interpretacaoClinica:
      'É a variável de maior relevância estatística (p < 0.001). Batimentos entre 60 e 64 BPM sincronizam diretamente com a modulação autonômica do paciente, reduzindo o tempo de reação em até 84ms.',
    corGrafico: '#3E674B',
  },
  {
    fator: 'Família Tímbrica (Madeira Macia / Flauta)',
    pesoPercentual: 36,
    coeficienteBeta: -0.47,
    direcaoImpacto: 'reduz_latencia',
    interpretacaoClinica:
      'Timbres sem transiente de ataque estridente evitam o reflexo protetivo de sobressalto no tronco encefálico, liberando a via piramidal para o toque motor voluntário.',
    corGrafico: '#126397',
  },
  {
    fator: 'Densidade da Escala (3 vs 5 Notas)',
    pesoPercentual: 20,
    coeficienteBeta: 0.26,
    direcaoImpacto: 'aumenta_latencia',
    interpretacaoClinica:
      'O aumento de opções tonais (5 notas) eleva a carga cognitiva de escolha em 26ms nas fases iniciais da sessão. Deve ser introduzida apenas após o 10º minuto.',
    corGrafico: '#665493',
  },
];

export interface PlateauAlertAnalysis {
  detectado: boolean;
  sessoesEstagnadas: number;
  variacaoObservadaPercentual: number;
  limiarCriticoPercentual: number;
  mensagemAlerta: string;
  hipotesesEtiologicas: string[];
  condutasRecomendadas: {
    acao: string;
    justificativaNMT: string;
  }[];
}

export const LUCAS_PLATEAU_STATUS: PlateauAlertAnalysis = {
  detectado: false, // Pode ser ativado via switch interativo para demonstração
  sessoesEstagnadas: 1,
  variacaoObservadaPercentual: 6.8,
  limiarCriticoPercentual: 5.0,
  mensagemAlerta:
    'Alerta Preventivo de Plateau Terapêutico: Quando o paciente passar 3 sessões consecutivas com variação <5%, o sistema orientará a reciclagem da matriz acústica.',
  hipotesesEtiologicas: [
    'Acomodação neuro-acústica ao mesmo conjunto harmônico pentatônico.',
    'Saturação da rotina motora unidirecional no tablet.',
    'Fatores externos (mudança na medicação, rotina escolar ou privação de sono).',
  ],
  condutasRecomendadas: [
    {
      acao: 'Modulação de Escala: Alternar de Pentatônica Maior para Modo Dórico Suave',
      justificativaNMT:
        'A introdução do intervalo de sexta maior dórica estimula a re-atenção do córtex auditivo primário sem gerar ansiedade harmônica.',
    },
    {
      acao: 'Estímulo Contralateral: Posicionar os pads táteis no hemicorpo esquerdo',
      justificativaNMT:
        'Estimula a neuroplasticidade inter-hemisférica via corpo caloso, destravando novos circuitos motores.',
    },
    {
      acao: 'Protocolo de Biofeedback em Loop Fechado com Pausa Vagal de 60s',
      justificativaNMT:
        'Diminui a fadiga sináptica e restaura o potencial de resposta antes de um novo ciclo de toques.',
    },
  ],
};

// ------------------------------------------------------------------------------
// PARTE 4.2: TRANSCRIÇÃO WHISPER E ANÁLISE DE VOZ DO CUIDADOR
// ------------------------------------------------------------------------------

export interface WhisperVoiceAnalysisResult {
  audioSimuladoNome: string;
  duracaoSegundos: number;
  transcricaoTexto: string;
  confiancaWhisper: number;
  analiseSentimento: {
    polaridade: 'positivo' | 'neutro' | 'alerta_sobrecarga';
    score: number; // 0 a 100
    resumo: string;
  };
  marcadoresClinicosExtraidos: {
    termo: string;
    dominio: 'sensorial' | 'motor' | 'emocional' | 'comunicacao';
    interpretacao: string;
  }[];
  encaminhamentoSugeridoAoTerapeuta: {
    prioridade: 'baixa' | 'media' | 'urgente';
    mensagem: string;
    requerContatoDireto: boolean;
  };
}

export const MOCK_WHISPER_VOICE_ANALYSES: Record<string, WhisperVoiceAnalysisResult> = {
  lucas_padrao: {
    audioSimuladoNome: 'registro_marina_18set.wav',
    duracaoSegundos: 14,
    transcricaoTexto:
      'Oi doutora Beatriz, hoje o Lucas ficou bem calmo no banho ouvindo a música de gotas. Ele sorriu bastante no tom grave de madeira e tocou sozinho três vezes na marimba.',
    confiancaWhisper: 98.7,
    analiseSentimento: {
      polaridade: 'positivo',
      score: 94,
      resumo: 'Afeto altamente positivo, segurança e orgulho nas conquistas do filho.',
    },
    marcadoresClinicosExtraidos: [
      {
        termo: 'calmo no banho com música de gotas',
        dominio: 'sensorial',
        interpretacao: 'Generalização bem-sucedida da trilha domiciliar para rotina aversiva.',
      },
      {
        termo: 'sorriu no tom grave de madeira',
        dominio: 'emocional',
        interpretacao: 'Validação da preferência tonal por frequências fundamentais sem agudos.',
      },
      {
        termo: 'tocou sozinho três vezes',
        dominio: 'motor',
        interpretacao: 'Iniciação motora voluntária com autonomia (sem apoio físico total).',
      },
    ],
    encaminhamentoSugeridoAoTerapeuta: {
      prioridade: 'baixa',
      mensagem:
        'Evolução domiciliar excelente. Recomenda-se registrar como evidência qualitativa no relatório trimestral para o plano de saúde.',
      requerContatoDireto: false,
    },
  },
  lucas_alerta: {
    audioSimuladoNome: 'registro_marina_22set.wav',
    duracaoSegundos: 19,
    transcricaoTexto:
      'Beatriz, hoje o Lucas cobriu os ouvidos assim que o aplicativo tocou a terceira nota mais aguda. Ele jogou o tablet no sofá e começou a morder a mãozinha. Tive que desligar tudo na hora.',
    confiancaWhisper: 97.4,
    analiseSentimento: {
      polaridade: 'alerta_sobrecarga',
      score: 88,
      resumo: 'Angústia do cuidador diante de comportamento disruptivo agudo pós-estímulo.',
    },
    marcadoresClinicosExtraidos: [
      {
        termo: 'cobriu os ouvidos com nota aguda',
        dominio: 'sensorial',
        interpretacao: 'Gatilho de hiperacusia aguda. Provável ultrapassagem do limiar UCL (>68dBA).',
      },
      {
        termo: 'morder a mãozinha / jogar o tablet',
        dominio: 'emocional',
        interpretacao: 'Resposta de desregulação sensorial secundária com autoagressão reflexa.',
      },
    ],
    encaminhamentoSugeridoAoTerapeuta: {
      prioridade: 'urgente',
      mensagem:
        '⚠️ Alerta de Sobrecarga Aguda: Rebaixar filtro passa-baixas para 3.500Hz e verificar calibragem de volume do tablet domiciliar antes da próxima sessão.',
      requerContatoDireto: true,
    },
  },
};

// ------------------------------------------------------------------------------
// PARTE 5.2: RELATÓRIOS PARA PLANOS DE SAÚDE, PERÍCIAS E EDUCAÇÃO
// ------------------------------------------------------------------------------

export type SpecializedReportType =
  | 'ans_plano_saude'
  | 'inss_bpc_pericia'
  | 'pedagogico_escolar'
  | 'social_cras_creas';

export interface SpecializedReportTemplate {
  id: SpecializedReportType;
  titulo: string;
  orgaoDestinatario: string;
  finalidade: string;
  baseLegalNormativa: string;
  secoes: {
    tituloSecao: string;
    conteudo: string;
  }[];
}

export const SPECIALIZED_REPORTS: SpecializedReportTemplate[] = [
  {
    id: 'ans_plano_saude',
    titulo: 'Relatório Trimestral de Eficácia Terapêutica (Padrão ANS / Operadoras)',
    orgaoDestinatario: 'Auditoria Médica de Planos de Saúde e Operadoras (ANS RN 465/2021)',
    finalidade: 'Justificativa técnica de continuidade do plano terapêutico singular em NMT.',
    baseLegalNormativa: 'Rol de Procedimentos ANS • Lei 14.454/2022 • Resolução CFP/CREFITO/UBAM',
    secoes: [
      {
        tituloSecao: '1. Identificação Clínica e Diagnóstico Nosológico',
        conteudo:
          'Paciente: Lucas Mendonça | Idade: 7 anos | Diagnóstico: Transtorno do Espectro Autista (CID-10: F84.0 / CID-11: 6A02.0) | Nível de Suporte 2 | Terapeuta Responsável: Dra. Beatriz Santos (CRMT 0482).',
      },
      {
        tituloSecao: '2. Códigos de Funcionalidade (Classificação Internacional de Funcionalidade - CIF)',
        conteudo:
          '• b140 (Funções da Atenção): Ganho de 12 minutos em foco sustentado.\n• b147 (Funções Psicomotoras): Redução quantificada da latência motora de 482ms para 382ms (-20.7%).\n• d115 (Ouvir): Acomodação sensorial e tolerância a espectros de 4.200Hz sem recusa.\n• d330 (Falar/Comunicação Alternativa): Aumento de 35% na intenção comunicativa mediada por pads táteis.',
      },
      {
        tituloSecao: '3. Telemetria Quantitativa e Curva de Resposta',
        conteudo:
          'Durante o trimestre de 24 sessões, a aderência atingiu 92%. A taxa de sucesso em tarefas de sincronização sensório-motora (RAS) evoluiu de 58% para 82%. Não foram registrados eventos adversos de sobrecarga após a implementação do limitador de 65 dBA.',
      },
      {
        tituloSecao: '4. Justificativa de Continuidade e Prognóstico',
        conteudo:
          'A interrupção precoce acarretará regressão motora e desorganização sensorial, prejudicando o desempenho pedagógico. Recomenda-se a continuidade em regime de 2 sessões semanais de 45 minutos pelo próximo ciclo de 6 meses.',
      },
    ],
  },
  {
    id: 'inss_bpc_pericia',
    titulo: 'Laudo Pericial Funcional Biopsicossocial (INSS / BPC Lei Orgânica LOAS)',
    orgaoDestinatario: 'Perícia Médica Federal e Serviço Social do INSS',
    finalidade: 'Comprovação de impedimentos de longo prazo de natureza sensorial, motora e cognitiva.',
    baseLegalNormativa: 'Lei nº 8.742/1993 (LOAS) • Lei Brasileira de Inclusão nº 13.146/2015',
    secoes: [
      {
        tituloSecao: '1. Avaliação das Barreiras Sensoriais e Ambientais',
        conteudo:
          'O periciando apresenta hipersensibilidade auditiva grave a ruídos urbanos acima de 68dBA e trocas bruscas de ambiente, resultando em sobrecarga paroxística com episódios de fuga e desregulação motora, necessitando de mediador contínuo.',
      },
      {
        tituloSecao: '2. Limitação no Desempenho de Atividades e Participação',
        conteudo:
          'Dependência moderada a grave para atividades da vida diária (AVDs). Incapacidade de orientar-se e locomover-se com segurança em ambientes comunitários ruidosos sem suporte humano especializado e instrumentos de ancoragem neuro-acústica.',
      },
      {
        tituloSecao: '3. Evidência Instrumental Telemetrada',
        conteudo:
          'O sistema Resonare documenta latência de reação inicial de 482ms (indicativa de lentificação do processamento sensório-motor central) e variância de fase que requer acompanhamento terapêutico prolongado.',
      },
      {
        tituloSecao: '4. Conclusão Pericial',
        conteudo:
          'Caracteriza-se impedimento de longo prazo superior a 2 anos, demandando acompanhamento terapêutico permanente e gerando impacto socioeconômico sobre a cuidadora principal.',
      },
    ],
  },
  {
    id: 'pedagogico_escolar',
    titulo: 'Relatório de Adaptação Pedagógica & AEE (Equipe Escolar e Mediadores)',
    orgaoDestinatario: 'Coordenação Pedagógica, Professor de Apoio e Sala de Recursos Multifuncionais (AEE)',
    finalidade: 'Orientações práticas de manejo sensorial e estratégias de inclusão em sala de aula.',
    baseLegalNormativa: 'Lei Berenice Piana nº 12.764/2012 • Diretrizes Nacionais da Educação Especial',
    secoes: [
      {
        tituloSecao: '1. Perfil Sensorial em Sala de Aula',
        conteudo:
          'Lucas responde de maneira muito favorável a estímulos amadeirados e música em 64 BPM. O ruído simultâneo do recreio ou sinal de intervalo deve ser antecipado com fones abafadores e música pré-calibrada.',
      },
      {
        tituloSecao: '2. Sugestão de Manejo em Momentos de Crise ou Desatenção',
        conteudo:
          'Se Lucas levar as mãos aos ouvidos ou balançar os pés rapidamente, acionar a Trilha de Foco Individual (Gotas de Água em 64 BPM) por 3 minutos antes de reiniciar a tarefa escrita.',
      },
      {
        tituloSecao: '3. Posicionamento e Adaptações de Materiais',
        conteudo:
          'Evitar carteiras ao lado da caixa de som ou com incidência solar direta. Permitir uso de pranchas de comunicação visual e pausas motoras a cada 20 minutos de lição.',
      },
    ],
  },
  {
    id: 'social_cras_creas',
    titulo: 'Relatório de Acompanhamento Social e Suporte Familiar (CRAS / CREAS)',
    orgaoDestinatario: 'Centro de Referência de Assistência Social (CRAS / CREAS) e Conselho Tutelar',
    finalidade: 'Documentação da rotina de cuidado, sobrecarga da mãe e benefícios das tecnologias assistivas.',
    baseLegalNormativa: 'Sistema Único de Assistência Social (SUAS) • Estatuto da Criança e do Adolescente (ECA)',
    secoes: [
      {
        tituloSecao: '1. Situação da Dinâmica Familiar e Cuidados',
        conteudo:
          'A mãe (Marina Mendonça) é a cuidadora exclusiva. Mantém adesão exemplar às atividades domiciliares através do Diário Sensorial Familiar, demonstrando dedicação integral ao desenvolvimento do menor.',
      },
      {
        tituloSecao: '2. Indicadores de Vulnerabilidade e Sobrecarga Materna',
        conteudo:
          'Identifica-se sobrecarga física e mental decorrente da demanda ininterrupta de atenção. As rotinas acústicas do Resonare (especialmente o protocolo noturno de sono) reduziram as noites insones da família.',
      },
      {
        tituloSecao: '3. Encaminhamentos e Recomendações da Rede',
        conteudo:
          'Recomenda-se inserção da genitora em grupos de acolhimento psicológico do CRAS e manutenção dos benefícios de transporte adaptado para comparecimento regular às terapias clínicas.',
      },
    ],
  },
];

// ------------------------------------------------------------------------------
// PARTE 6: MODELO DE NEGÓCIO E SERVIÇOS (TIERS RESONARE)
// ------------------------------------------------------------------------------

export interface PricingTier {
  id: 'familia' | 'clinico' | 'institucional' | 'pesquisa';
  nome: string;
  badge: string;
  iconeEmoji: string;
  precoMensal: string;
  faturamentoPeriodo: string;
  descricao: string;
  publicoAlvo: string;
  destaque: boolean;
  recursosInclusos: string[];
  limites: {
    pacientes: string;
    profissionais: string;
    laudos: string;
    iaClinicalNMT: string;
  };
  ctaLabel: string;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'familia',
    nome: 'Plano Família',
    badge: 'Acesso Domiciliar',
    iconeEmoji: '🌱',
    precoMensal: 'R$ 49',
    faturamentoPeriodo: '/mês (ou R$ 490/ano)',
    descricao:
      'Projetado com carinho para mães, pais e cuidadores realizarem estimulação sonora contínua em casa.',
    publicoAlvo: 'Famílias com ou sem acompanhamento clínico ativo',
    destaque: false,
    recursosInclusos: [
      'Prado Sensorial Familiar (Home Edition)',
      'Modos do Dia automáticos (Manhã, Tarde, Noite)',
      'Biblioteca de Momentos Críticos (SOS Crise 3min, Sono e Banho)',
      'Diário Sensorial com registro por voz (Whisper)',
      'Relatório Mensal Familiar em linguagem acolhedora',
      'Volume Seguro calibrado em ≤65 dBA',
    ],
    limites: {
      pacientes: '1 criança / praticante',
      profissionais: 'Acesso para 2 cuidadores/tutores',
      laudos: 'Relatório Mensal Familiar',
      iaClinicalNMT: 'Padrões de Rotina Simples',
    },
    ctaLabel: 'Começar com Plano Família',
  },
  {
    id: 'clinico',
    nome: 'Plano Clínico Pro',
    badge: 'O Mais Popular',
    iconeEmoji: '🏥',
    precoMensal: 'R$ 189',
    faturamentoPeriodo: '/mês (ou R$ 1.890/ano)',
    descricao:
      'Solução completa de ponta a ponta para musicoterapeutas, terapeutas ocupacionais e fonoaudiólogos.',
    publicoAlvo: 'Profissionais autônomos e consultórios particulares',
    destaque: true,
    recursosInclusos: [
      'Tudo do Plano Família incluso',
      'Painel Clínico com Telemetria em Tempo Real',
      'Console de Modulação Acústica (BPM, timbres, filtros)',
      'IA Gemini Clinical NMT com Prescrição Automática',
      'Bateria Neurofuncional (Thaut RAS, Acuidade Tonal e IREM)',
      'Laudos Clínicos e Periciais ilimitados (ANS, INSS, Escolar)',
      'Conformidade total com LGPD em Saúde (Art. 11)',
      'Exportação de Laudo Estruturado em PDF',
    ],
    limites: {
      pacientes: 'Até 30 pacientes ativos',
      profissionais: '1 Terapeuta Titular + Estagiários',
      laudos: 'Ilimitados em PDF e Schema JSON-LD',
      iaClinicalNMT: 'Predição Completa e Análise Multivariada',
    },
    ctaLabel: 'Testar 14 Dias Grátis',
  },
  {
    id: 'institucional',
    nome: 'Plano Institucional',
    badge: 'Redes e Hospitais',
    iconeEmoji: '🏛️',
    precoMensal: 'R$ 680',
    faturamentoPeriodo: '/mês (ou faturamento via NF/SUS)',
    descricao:
      'Para APAEs, hospitais de reabilitação e redes municipais de educação especial com múltiplos profissionais.',
    publicoAlvo: 'APAEs, Pestalozzi, Centros de Reabilitação e Clínicas Multidisciplinares',
    destaque: false,
    recursosInclusos: [
      'Tudo do Plano Clínico para equipe multiprofissional',
      'Dashboard Institucional com métricas agregadas da coorte',
      'Painel do Professor de Apoio (AEE) e 5 trilhas escolares',
      'Relatórios automáticos para Financiadores, Convênios e FNAS',
      'Gestão de Responsabilidade Técnica (RT com CRMT/CREFITO)',
      'Importação/Exportação em lote via planilhas XLS/CSV',
      'API REST para integração com prontuários eletrônicos (Tasy, MV, PEP)',
      'Treinamento de equipe e suporte prioritário via WhatsApp',
    ],
    limites: {
      pacientes: 'Até 150 alunos/pacientes',
      profissionais: 'Equipe de até 10 terapeutas/mediadores',
      laudos: 'Ilimitados com chancela institucional',
      iaClinicalNMT: 'Telemetria Coletiva e Auditoria',
    },
    ctaLabel: 'Solicitar Demonstração Institucional',
  },
  {
    id: 'pesquisa',
    nome: 'Plano Pesquisa & Acadêmico',
    badge: 'Open Science',
    iconeEmoji: '🔬',
    precoMensal: 'Sob Demanda',
    faturamentoPeriodo: 'Subsídio para Universidades e Bolsas',
    descricao:
      'Acesso seguro e bioético ao maior banco de resposta neuromotora à música do Brasil para pesquisas clínicas.',
    publicoAlvo: 'Universidades, centros de neurociência e grupos de pesquisa (CAPES/CNPq)',
    destaque: false,
    recursosInclusos: [
      'Acesso ao Dataset Nacional Anonimizado (Hashes SHA-256)',
      'Exportador Padrão HL7 FHIR R4 e REDCap CSV',
      'Módulo de Termo de Consentimento Livre e Esclarecido (TCLE)',
      'Ferramentas de modelagem estatística e regressão',
      'Suporte para comitês de ética em pesquisa (CEP / CONEP)',
      'Co-autoria e apoio na redação de artigos em periódicos internacionais',
    ],
    limites: {
      pacientes: 'Acesso a coortes multicêntricas',
      profissionais: 'Acesso multi-pesquisador RBAC',
      laudos: 'Exports brutos para R, Python e SPSS',
      iaClinicalNMT: 'Acesso aos modelos de regressão',
    },
    ctaLabel: 'Falar com Comitê Científico',
  },
];
