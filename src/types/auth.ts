export type UserRole = 'admin' | 'terapeuta' | 'tutor' | 'aluno';

export interface TherapistProfileData {
  registroProfissional: string;
  especialidades: string[];
  titulacao: string;
  telefone: string;
  clinica: string;
  biografia: string;
  anosExperiencia: number;
  certificacoes: string[];
  linhaAbordagem: string;
}

export interface UserAccount {
  id: string;
  nome: string;
  email: string;
  senha: string;
  role: UserRole;
  cargo: string;
  avatar: string;
  registroProfissional?: string;
  pacienteVinculado?: string;
  permissoes: string[];
  therapistProfile?: TherapistProfileData;
}

export const PREDEFINED_ACCOUNTS: UserAccount[] = [
  {
    id: 'user-admin',
    nome: 'Dra. Helena Valente',
    email: 'admin@resonare.med.br',
    senha: 'admin',
    role: 'admin',
    cargo: 'Administradora Clínica & Diretora NMT',
    avatar: 'HV',
    registroProfissional: 'CRM/CREFITO Gestão 0492/SP',
    permissoes: ['todos_os_modulos', 'gestao_coortes', 'auditoria_lgpd', 'prescricao_nmt', 'modulacao_tempo_real'],
    therapistProfile: {
      registroProfissional: 'CRM/CREFITO Gestão 0492/SP',
      especialidades: [
        'Diretoria Clínica NMT',
        'Protocolos de Neurodesenvolvimento',
        'Pesquisa em Telemetria Psicomotora',
        'Supervisão Clínica e Ética LGPD',
      ],
      titulacao: 'Diretora Clínica & PhD em Neurociência Aplicada',
      telefone: '(11) 3456-7890 · Ramal 101',
      clinica: 'Centro Clínico Resonare de Neuroreabilitação',
      biografia: 'Diretora clínica responsável pelo desenho dos protocolos adaptativos, governança de dados e supervisão dos laudos de telemetria.',
      anosExperiencia: 18,
      certificacoes: [
        'PhD Neurociências Clínicas',
        'Academy of Neurological Music Therapy Fellow',
        'Auditoria Clínica em Saúde Digital (LGPD)',
      ],
      linhaAbordagem: 'Neuroplasticidade adaptativa e auditoria clínica contínua',
    },
  },
  {
    id: 'user-terapeuta',
    nome: 'Dra. Beatriz Santos',
    email: 'beatriz.santos@resonare.med.br',
    senha: 'terapeuta123',
    role: 'terapeuta',
    cargo: 'Musicoterapeuta Neurológica Sênior',
    avatar: 'BS',
    registroProfissional: 'CRMT 0482/SP · Crefito 3/10892',
    permissoes: ['painel_clinico', 'prescricao_nmt', 'modulacao_tempo_real', 'laudos_ia', 'prado_sensorial'],
    therapistProfile: {
      registroProfissional: 'CRMT 0482/SP · Crefito 3/10892',
      especialidades: [
        'Musicoterapia Neurológica (NMT)',
        'Transtorno do Espectro Autista (TEA)',
        'Técnicas de RAS (Rhythmic Auditory Stimulation)',
        'Modulação Sensorial & Hipersensibilidade',
        'Coordenação Motora Bimanual',
        'Comunicação Social e Melódica',
      ],
      titulacao: 'Especialista em Neuroreabilitação & Fellow NMT',
      telefone: '(11) 3456-7890 · Ramal 104',
      clinica: 'Centro Clínico Resonare de Neuroreabilitação & Pesquisa',
      biografia:
        'Musicoterapeuta Neurológica com 11 anos de prática clínica dedicada ao neurodesenvolvimento infantil e juvenil. Especialista em desenho de intervenções rítmicas personalizadas, ancoragem motora, regulação vagal e salvaguardas auditivas pediátricas com base em evidências.',
      anosExperiencia: 11,
      certificacoes: [
        'Fellow of the Academy of Neurological Music Therapy (NMT)',
        'World Federation of Music Therapy (WFMT Professional Member)',
        'Certificação em Avaliação de Fadiga Sensorial e TEA (DSM-5)',
        'Salvaguardas Acústicas em Ambientes Pediátricos (ISO/ABNT)',
      ],
      linhaAbordagem: 'Neuroafirmação, regulação vagal e autonomia sensório-motora',
    },
  },
  {
    id: 'user-tutor',
    nome: 'Marina Mendonça',
    email: 'marina.mendonca@email.com',
    senha: 'tutor123',
    role: 'tutor',
    cargo: 'Mãe / Cuidadora Responsável',
    avatar: 'MM',
    pacienteVinculado: 'Lucas Mendonça (Filho)',
    permissoes: ['portal_cuidador', 'iniciar_sessao_filho', 'registro_sessao', 'prado_sensorial'],
  },
  {
    id: 'user-aluno',
    nome: 'Lucas Mendonça',
    email: 'lucas@resonare.local',
    senha: 'aluno',
    role: 'aluno',
    cargo: 'Aluno / Paciente em Reabilitação',
    avatar: 'LM',
    pacienteVinculado: 'TEA Nível 2 • Prontuário #NH-48291',
    permissoes: ['prado_sensorial'],
  },
];
