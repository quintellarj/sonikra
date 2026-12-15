import { PACIENTES_30_LGPD, INSTITUICOES_COMPLETAS } from '../../data/lgpdPatientsData.ts';

export type ManagementTab = 'pacientes' | 'tutores' | 'instituicoes';

export interface AlunoPaciente {
  id: string;
  nome: string;
  dataNascimento: string;
  idade?: number | null;
  diagnostico: string;
  tutorResponsavel: string;
  telefoneContato: string;
  emailContato: string;
  instituicaoVinculada: string;
  cep: string;
  endereco: string;
  cidade: string;
  uf: string;
  status: 'Ativo' | 'Em Avaliação' | 'Inativo';
  observacoesClinicas?: string;
}

export interface TutorFamiliar {
  id: string;
  nome: string;
  parentesco: string;
  cpf: string;
  telefone: string;
  email: string;
  pacienteVinculado: string;
  cep: string;
  endereco: string;
  cidade: string;
  uf: string;
  status: 'Ativo' | 'Pendente';
}

export interface InstituicaoParceira {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  tipo:
    | 'Clínica'
    | 'APAE'
    | 'APAE / Escola Especial'
    | 'Escola Inclusiva'
    | 'Instituto'
    | 'Hospital'
    | 'Consultório'
    | 'Outro';
  responsavel: string;
  telefone: string;
  email: string;
  cep: string;
  endereco: string;
  cidade: string;
  uf: string;
  servicosContratados: string;
  status: 'Ativa' | 'Em Implantação' | 'Prospecto';
}

export const EMPTY_FORM_PACIENTE: Omit<AlunoPaciente, 'id' | 'idade'> = {
  nome: '',
  dataNascimento: '',
  diagnostico: '',
  tutorResponsavel: '',
  telefoneContato: '',
  emailContato: '',
  instituicaoVinculada: '',
  cep: '',
  endereco: '',
  cidade: '',
  uf: '',
  status: 'Ativo',
  observacoesClinicas: '',
};

export const EMPTY_FORM_TUTOR: Omit<TutorFamiliar, 'id'> = {
  nome: '',
  parentesco: 'Mãe',
  cpf: '',
  telefone: '',
  email: '',
  pacienteVinculado: '',
  cep: '',
  endereco: '',
  cidade: '',
  uf: '',
  status: 'Ativo',
};

export const EMPTY_FORM_INSTITUICAO: Omit<InstituicaoParceira, 'id'> = {
  razaoSocial: '',
  nomeFantasia: '',
  cnpj: '',
  tipo: 'Clínica',
  responsavel: '',
  telefone: '',
  email: '',
  cep: '',
  endereco: '',
  cidade: '',
  uf: '',
  servicosContratados: 'Implantação Clínica Completa (Clínicas e Consultórios)',
  status: 'Ativa',
};

// Dados iniciais sincronizados com os 30 pacientes das 6 condições clínicas
export const INITIAL_PACIENTES: AlunoPaciente[] = PACIENTES_30_LGPD.map((p) => ({
  id: p.id,
  nome: p.nome,
  dataNascimento: p.data_nascimento,
  idade: p.idade,
  diagnostico: `${p.condicao_perfil} - ${p.diagnostico_base}`,
  tutorResponsavel: `${p.tutor_nome} (${p.tutor_parentesco})`,
  telefoneContato: p.tutor_telefone,
  emailContato: p.tutor_email,
  instituicaoVinculada: p.instituicao_nome,
  cep: p.cep,
  endereco: p.endereco,
  cidade: p.cidade,
  uf: p.uf,
  status: p.status === 'Concluído' ? 'Inativo' : 'Ativo',
  observacoesClinicas: p.observacoes_clinicas_lgpd,
}));

export const INITIAL_TUTORES: TutorFamiliar[] = PACIENTES_30_LGPD.map((p, idx) => ({
  id: `tut-${idx + 1}`,
  nome: p.tutor_nome,
  parentesco: p.tutor_parentesco,
  cpf: `0${(idx + 1) * 31}.${(idx + 1) * 27}.${(idx + 1) * 19}-${String((idx + 1) * 11).padStart(2, '0').slice(0, 2)}`,
  telefone: p.tutor_telefone,
  email: p.tutor_email,
  pacienteVinculado: p.nome,
  cep: p.cep,
  endereco: p.endereco,
  cidade: p.cidade,
  uf: p.uf,
  status: 'Ativo',
}));

export const INITIAL_INSTITUICOES: InstituicaoParceira[] = INSTITUICOES_COMPLETAS.map((inst) => ({
  id: inst.id,
  razaoSocial: inst.razaoSocial,
  nomeFantasia: inst.nomeFantasia,
  cnpj: inst.cnpj,
  tipo: inst.tipo,
  responsavel: `${inst.responsavelTecnicoNome} (${inst.responsavelTecnicoRegistro})`,
  telefone: inst.telefone,
  email: inst.email,
  cep: inst.cep,
  endereco: inst.endereco,
  cidade: inst.cidade,
  uf: inst.uf,
  servicosContratados: 'Implantação Clínica & Protocolos NMT Homologados',
  status: inst.status === 'Ativa' ? 'Ativa' : 'Em Implantação',
}));
