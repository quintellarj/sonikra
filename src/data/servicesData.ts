export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  badge: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  targetAudience: string[];
  clinicalObjectives: string[];
  nmtTechniques: { name: string; description: string }[];
  deliverables: string[];
  equipmentNeeded: string[];
  evidenceSummary: string;
  suggestedSessionDuration: string;
  formServiceName: string; // O nome exato que é selecionado no formulário
}

export const CLINICAL_SERVICES: ServiceItem[] = [
  {
    id: 'implantacao-clinica',
    slug: 'implantacao-clinica-completa',
    title: 'Implantação Clínica Completa',
    category: 'Clínicas & Consultórios',
    badge: 'NMT Nível Ouro',
    tagline: 'Estruturação tecnológica e metodológica de ponta para centros de neuroreabilitação.',
    shortDescription:
      'Solução integrada para clínicas de neurodesenvolvimento, integrando telemetria de latência motora, console acústico adaptativo em tempo real e laudos clínicos automatizados com IA.',
    fullDescription:
      'A Implantação Clínica Completa do Resonare transforma consultórios e centros de reabilitação neuropediátrica e adulta. Nossa metodologia capacita musicoterapeutas, terapeutas ocupacionais e fonoaudiólogos com ferramentas de biofísica sonora quantitativa, garantindo aferição precisa de sincronia rítmica, modulação espectral anti-sobrecarga sensorial e documentação clínica rastreável em conformidade com a LGPD.',
    targetAudience: [
      'Clínicas de Reabilitação Neurológica e Motora',
      'Centros de Atendimento Multidisciplinar (TEA, TDAH, Paralisia Cerebral)',
      'Consultórios de Musicoterapia Clínica e Neurodesenvolvimento',
      'Equipes de Terapia Ocupacional e Fonoaudiologia Integrada',
    ],
    clinicalObjectives: [
      'Redução quantificável da latência motora e ganho de coordenação bilateral.',
      'Sustentação de atenção compartilhada e auto-regulação do tônus neurovegetativo.',
      'Automatização de laudos clínicos com validação de métricas de dispersão rítmica.',
      'Monitoramento longitudinal de progresso com gráficos comparativos de 10 sessões.',
    ],
    nmtTechniques: [
      {
        name: 'TIMP (Therapeutic Instrumental Music Performance)',
        description: 'Uso de pads hápticos e instrumentos calibrados para reeducação sensório-motora e alcance funcional.',
      },
      {
        name: 'RSC (Rhythmic Speech Cueing)',
        description: 'Pistas rítmicas com andamento estabilizado para cadência articulatória e fluência verbal.',
      },
      {
        name: 'MACT (Musical Attention Control Training)',
        description: 'Exercícios melódicos de resposta a estímulos consonantes para treino de foco e alternância atencional.',
      },
    ],
    deliverables: [
      'Acesso integral ao Painel Clínico Resonare com telemetria milissegundo a milissegundo.',
      'Console de Modulação Acústica com filtros de corte anti-fadiga e limiter estrito.',
      'Gerador de Laudos Clínicos com Inteligência Artificial estruturado em Schema JSON-LD.',
      'Treinamento imersivo da equipe técnica com certificação de protocolo NMT.',
    ],
    equipmentNeeded: [
      'Computador ou Tablet (iPad / Android / Windows) com navegador moderno.',
      'Superfície de toque ou teclado MIDI USB (opcional para praticantes táteis).',
      'Fones de ouvido confortáveis de campo aberto ou caixas acústicas estéreo calibradas.',
    ],
    evidenceSummary:
      'Estudos em NMT demonstram que o arrastamento auditivo-motor (auditory-motor entrainment) sincroniza os disparos dos gânglios da base e córtex motor suplementar, reduzindo o tempo de resposta em até 46% em crianças atípicas.',
    suggestedSessionDuration: '30 a 45 minutos (1 a 3 vezes por semana)',
    formServiceName: 'Implantação Clínica Completa (Clínicas e Consultórios)',
  },
  {
    id: 'piloto-pedagogico',
    slug: 'piloto-pedagogico-institucional',
    title: 'Piloto Pedagógico Institucional',
    category: 'Escolas & APAEs',
    badge: 'Inclusão Educacional',
    tagline: 'Música adaptativa e regulação sensorial coletiva para salas de aula e educação especial.',
    shortDescription:
      'Programa para APAEs, escolas especiais e redes municipais para promover engajamento socioemocional, foco em sala de aula e inclusão participativa através do som.',
    fullDescription:
      'O Piloto Pedagógico Institucional foi desenvolvido especificamente para o contexto educacional inclusivo. Ele fornece aos educadores e mediadores pedagógicos dinâmicas musicais descomplicadas que atuam como âncoras de transição entre atividades curriculares, diminuindo crises de desregulação sensorial em sala de aula e promovendo a colaboração espontânea entre alunos neurodivergentes e típicos.',
    targetAudience: [
      'APAEs e Associações Pestalozzi',
      'Escolas de Educação Infantil e Ensino Fundamental Inclusivo',
      'Salas de Recursos Multifuncionais (AEE)',
      'Organizações Sociais de Apoio à Pessoa com Deficiência',
    ],
    clinicalObjectives: [
      'Transição suave entre atividades pedagógicas sem desregulação comportamental.',
      'Desenvolvimento de causa e efeito sonoro em praticantes não verbais.',
      'Socialização e sincronização interindividual em rodas de música adaptada.',
      'Relatórios simplificados de evolução comportamental para reuniões de tutores.',
    ],
    nmtTechniques: [
      {
        name: 'MEFT (Musical Echoic Function Training)',
        description: 'Imitação e pareamento sonoro imediato para estímulo de linguagem e intenção comunicativa.',
      },
      {
        name: 'OMT (Oral Motor and Respiratory Training)',
        description: 'Exercícios musicais respiratórios para controle do fluxo aéreo e modulação do estresse.',
      },
    ],
    deliverables: [
      'Plataforma simplificada de atividades em grupo acessível por projetores e lousas digitais.',
      'Guia de intervenções sonoras para salas de aula com cartões visuais para autistas.',
      'Painel de acompanhamento de turmas e frequência participativa.',
      'Oficina de sensibilização acústica para o corpo docente e mediadores.',
    ],
    equipmentNeeded: [
      'Computador ou notebook conectado a projetor/smart TV ou caixa de som portátil.',
      'Tablets para interação individualizada dos alunos durante as oficinas.',
    ],
    evidenceSummary:
      'A aplicação de ritmos isócronos de andamento calmo (60 a 70 BPM) em ambientes educacionais atípicos diminui comportamentos opositivos e acelera em 35% o retorno à calma pós-recreio.',
    suggestedSessionDuration: '20 a 30 minutos em grupo (2 vezes por semana)',
    formServiceName: 'Piloto Pedagógico Institucional (APAEs e Escolas Especiais)',
  },
  {
    id: 'acesso-domiciliar',
    slug: 'acesso-terapeutico-domiciliar',
    title: 'Acesso Terapêutico Domiciliar',
    category: 'Famílias & Cuidadores',
    badge: 'Home Care Acolhedor',
    tagline: 'Continuidade do cuidado terapêutico no aconchego do lar com segurança sensorial.',
    shortDescription:
      'O Portal do Cuidador e o Prado Sensorial oferecem um refúgio musical antiestresse em casa, com acompanhamento remoto e orientações práticas de estimulação pelo terapeuta.',
    fullDescription:
      'O cuidado com a pessoa com deficiência não termina na porta da clínica. O Acesso Terapêutico Domiciliar capacita pais e cuidadores com o Prado Sensorial — uma interface afetiva livre de anúncios, telas piscantes ou sons estridentes. O cuidador tem acesso a um diário de bordo digital onde registra a evolução diária da criança, permitindo que o musicoterapeuta ajuste a prescrição acústica à distância.',
    targetAudience: [
      'Famílias com crianças, jovens ou adultos com TEA e TDAH',
      'Cuidadores de pessoas com paralisia cerebral ou mobilidade reduzida',
      'Terapeutas que realizam atendimento em formato Home Care ou Teleatendimento',
    ],
    clinicalObjectives: [
      'Ambiente doméstico previsível para desaceleração antes do sono ou pós-crises.',
      'Fortalecimento do vínculo afetivo entre cuidador e praticante através da co-escuta.',
      'Registro prático da rotina domiciliar para validação clínica periódica.',
      'Prevenção de sobrecarga sensorial com limitação sonora de 65 dBA.',
    ],
    nmtTechniques: [
      {
        name: 'MSOT (Musical Sensory Orientation Training)',
        description: 'Estimulação sensorial receptiva calma para orientação temporo-espacial e relaxamento.',
      },
    ],
    deliverables: [
      'Acesso ilimitado ao Portal do Cuidador e Prado Sensorial em qualquer celular ou tablet.',
      'Diário de Bordo do Cuidador com sincronização direta para o prontuário do terapeuta.',
      'Biblioteca de timbres suaves: Marimba de madeira, Harpa Starlight e Cerâmica Pebble.',
      'Suporte humanizado por WhatsApp para esclarecimento de dúvidas da família.',
    ],
    equipmentNeeded: [
      'Qualquer smartphone, tablet ou computador conectado à internet.',
      'Sem necessidade de comprar instrumentos caros ou periféricos adicionais.',
    ],
    evidenceSummary:
      'Rotinas musicais consistentes no domicílio reduzem os níveis de cortisol salivar noturno em cuidadores e crianças atípicas, melhorando a latência de início de sono em mais de 40 minutos.',
    suggestedSessionDuration: '5 a 10 minutos (diariamente ou conforme necessidade de regulação)',
    formServiceName: 'Acesso Terapêutico Domiciliar (Famílias e Terapeutas Autônomos)',
  },
  {
    id: 'hospitalar-paliativo',
    slug: 'musicoterapia-hospitalar-cuidados-paliativos',
    title: 'Musicoterapia Hospitalar & Cuidados Paliativos',
    category: 'Hospitais & Clínicas Médicas',
    badge: 'Humanização & Conforto',
    tagline: 'Intervenção sonora não farmacológica para analgesia, conforto e alívio do estresse hospitalar.',
    shortDescription:
      'Protocolos acústicos para leitos hospitalares, UTIs e cuidados paliativos para modulação de dor, regulação autonômica de batimentos cardíacos e respiração.',
    fullDescription:
      'Em ambientes hospitalares e de cuidados continuados, o ruído constante de monitores e alarmes gera intoxicação acústica. O programa de Musicoterapia Hospitalar do Resonare introduz envelopes sonoros ultra-amortecidos (ataque > 80ms) e cadências harmônicas que atuam no sistema nervoso parassimpático, aliviando a percepção dolorosa e proporcionando conforto biofísico ao paciente e seus entes queridos.',
    targetAudience: [
      'Unidades de Terapia Intensiva (UTI Pediátrica e Adulto)',
      'Enfermarias de Oncologia e Cuidados Paliativos',
      'Hospitais Gerais com Programas de Humanização do SUS e Saúde Suplementar',
      'Clínicas de Transição e Geriatria',
    ],
    clinicalObjectives: [
      'Desaceleração da frequência respiratória e estabilização de saturação de O2.',
      'Alívio subjetivo de dor e redução de ansiedade pré e pós-procedimentos invasivos.',
      'Acolhimento humanizado para familiares e profissionais de saúde em estresse agudo.',
      'Controle absoluto de ruídos com corte estrito de frequências acima de 4 kHz.',
    ],
    nmtTechniques: [
      {
        name: 'MIT (Music-assisted Intonation Therapy)',
        description: 'Entoação melódica calma para ativação do hemisfério direito e reconexão afetiva.',
      },
      {
        name: 'Entrainment Autonômico',
        description: 'Gradual redução de BPM para conduzir o ciclo cardíaco/respiratório à zona de repouso.',
      },
    ],
    deliverables: [
      'Modo Hospitalar com interface escura de baixa emissão de luz para quartos de internação.',
      'Presets clínicos certificados para analgesia sonora e relaxamento profundo.',
      'Relatórios de desfecho clínico com telemetria para anexação ao prontuário hospitalar (PEP).',
      'Treinamento de biossegurança acústica para equipes de enfermagem e psicologia hospitalar.',
    ],
    equipmentNeeded: [
      'Dispositivo móvel com proteção antibacteriana ou higienizável.',
      'Fones descartáveis ou caixas com membrana lavável para isolamento hospitalar.',
    ],
    evidenceSummary:
      'Meta-análises da Biblioteca Cochrane comprovam redução média de 1,4 pontos na escala visual analógica de dor (EVA) e diminuição no consumo de sedativos durante sessões de musicoterapia hospitalar.',
    suggestedSessionDuration: '15 a 25 minutos sob supervisão da equipe',
    formServiceName: 'Musicoterapia Hospitalar e Cuidados Paliativos',
  },
  {
    id: 'pesquisa-inovacao',
    slug: 'projeto-pesquisa-edital-inovacao',
    title: 'Pesquisa & Editais de Inovação',
    category: 'Universidades & P&D',
    badge: 'Ciência & Evidência',
    tagline: 'Infraestrutura de dados e biofísica sonora para teses, ensaios clínicos e editais FINEP/FAPESP.',
    shortDescription:
      'Ambiente completo de pesquisa científica para pesquisadores, núcleos acadêmicos e laboratórios de neurociência com exportação de datasets em conformidade ética e LGPD.',
    fullDescription:
      'Para universidades, programas de pós-graduação e startups de saúde digital, o Resonare oferece sua infraestrutura completa de telemetria. Colete dados milimétricos de offsets rítmicos, latências motoras pré e pós-intervenção, parâmetros espectrais de áudio e gere conjuntos de dados padronizados prontos para análise estatística em Python, R ou SPSS.',
    targetAudience: [
      'Grupos de Pesquisa em Neurociência, Música e Reabilitação',
      'Programas de Mestrado e Doutorado em Saúde, Engenharia Biomédica e Artes',
      'Startups e Empresas contempladas em Editais PIPE-FAPESP, FINEP ou CNPq',
      'Hospitais Universitários e Comitês de Ética em Pesquisa (CEP/CONEP)',
    ],
    clinicalObjectives: [
      'Mensuração objetiva e quantitativa do efeito da intervenção musical adaptativa.',
      'Armazenamento de dados anonimizados em nuvem com criptografia de ponta a ponta.',
      'Geração de curvas ROC, análises de regressão e índices de correlação estatística.',
      'Publicação de artigos com metodologia de NMT auditável e reprodutível.',
    ],
    nmtTechniques: [
      {
        name: 'RAS (Rhythmic Auditory Stimulation)',
        description: 'Estimulação auditiva rítmica com controle milimétrico de jitter e variabilidade de pulso.',
      },
    ],
    deliverables: [
      'Módulo de exportação de dados brutos (CSV/JSON) com marcação temporal precisa.',
      'Acesso à API REST para integração com sensores externos (EEG, EMG, acelerômetros).',
      'Documento de arquitetura técnica e conformidade ética para submissão na Plataforma Brasil.',
      'Suporte técnico e consultoria de cientistas de dados especializados em bioacústica.',
    ],
    equipmentNeeded: [
      'Computador com conexão à internet para painel de controle analítico.',
      'Sensores biomecânicos ou interfaces de áudio compatíveis com o protocolo do estudo.',
    ],
    evidenceSummary:
      'A digitalização quantitativa de parâmetros sonoros eleva o nível de evidência dos estudos de musicoterapia de observacional (Nível IV) para ensaios controlados randomizados de alta replicabilidade (Nível I).',
    suggestedSessionDuration: 'Customizado de acordo com o delineamento experimental',
    formServiceName: 'Projeto de Pesquisa / Edital de Inovação em Saúde',
  },
];
