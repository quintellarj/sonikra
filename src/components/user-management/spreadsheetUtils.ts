import {
  formatPhone,
  formatCep,
  formatCpf,
  formatCnpj,
  calculateAge,
  exportToCsv,
  exportToXls,
  parseCsvText,
} from '../../utils/formatters.ts';
import {
  AlunoPaciente,
  TutorFamiliar,
  InstituicaoParceira,
  ManagementTab,
} from './types.ts';

export function exportManagementData(
  activeTab: ManagementTab,
  format: 'csv' | 'xls',
  data: {
    pacientes: AlunoPaciente[];
    tutores: TutorFamiliar[];
    instituicoes: InstituicaoParceira[];
  }
) {
  const timestamp = new Date().toISOString().slice(0, 10);

  if (activeTab === 'pacientes') {
    const cols: { key: keyof AlunoPaciente; header: string }[] = [
      { key: 'nome', header: 'Nome do Aluno/Paciente' },
      { key: 'dataNascimento', header: 'Data de Nascimento' },
      { key: 'idade', header: 'Idade' },
      { key: 'diagnostico', header: 'Diagnóstico/Condição NMT' },
      { key: 'tutorResponsavel', header: 'Tutor Responsável' },
      { key: 'telefoneContato', header: 'Telefone Contato' },
      { key: 'emailContato', header: 'E-mail Contato' },
      { key: 'instituicaoVinculada', header: 'Instituição Vinculada' },
      { key: 'cep', header: 'CEP' },
      { key: 'endereco', header: 'Endereço' },
      { key: 'cidade', header: 'Cidade' },
      { key: 'uf', header: 'UF' },
      { key: 'status', header: 'Status' },
      { key: 'observacoesClinicas', header: 'Observações Clínicas' },
    ];
    if (format === 'csv') {
      exportToCsv(data.pacientes, cols, `alunos_pacientes_resonare_${timestamp}.csv`);
    } else {
      exportToXls(data.pacientes, cols, `alunos_pacientes_resonare_${timestamp}.xls`);
    }
  } else if (activeTab === 'tutores') {
    const cols: { key: keyof TutorFamiliar; header: string }[] = [
      { key: 'nome', header: 'Nome do Tutor/Familiar' },
      { key: 'parentesco', header: 'Grau de Parentesco' },
      { key: 'cpf', header: 'CPF' },
      { key: 'telefone', header: 'Telefone / WhatsApp' },
      { key: 'email', header: 'E-mail' },
      { key: 'pacienteVinculado', header: 'Paciente Vinculado' },
      { key: 'cep', header: 'CEP' },
      { key: 'endereco', header: 'Endereço' },
      { key: 'cidade', header: 'Cidade' },
      { key: 'uf', header: 'UF' },
      { key: 'status', header: 'Status' },
    ];
    if (format === 'csv') {
      exportToCsv(data.tutores, cols, `tutores_familiares_resonare_${timestamp}.csv`);
    } else {
      exportToXls(data.tutores, cols, `tutores_familiares_resonare_${timestamp}.xls`);
    }
  } else {
    const cols: { key: keyof InstituicaoParceira; header: string }[] = [
      { key: 'razaoSocial', header: 'Razão Social' },
      { key: 'nomeFantasia', header: 'Nome Fantasia' },
      { key: 'cnpj', header: 'CNPJ' },
      { key: 'tipo', header: 'Tipo Instituição' },
      { key: 'responsavel', header: 'Responsável Contato' },
      { key: 'telefone', header: 'Telefone' },
      { key: 'email', header: 'E-mail' },
      { key: 'cep', header: 'CEP' },
      { key: 'endereco', header: 'Endereço' },
      { key: 'cidade', header: 'Cidade' },
      { key: 'uf', header: 'UF' },
      { key: 'servicosContratados', header: 'Serviço Contratado' },
      { key: 'status', header: 'Status' },
    ];
    if (format === 'csv') {
      exportToCsv(data.instituicoes, cols, `instituicoes_parceiras_resonare_${timestamp}.csv`);
    } else {
      exportToXls(data.instituicoes, cols, `instituicoes_parceiras_resonare_${timestamp}.xls`);
    }
  }
}

export function downloadManagementTemplate(activeTab: ManagementTab) {
  if (activeTab === 'pacientes') {
    const templateData = [
      {
        nome: 'Exemplo: Lucas Silva',
        dataNascimento: '2018-05-10',
        idade: 8,
        diagnostico: 'TEA Nível 1',
        tutorResponsavel: 'Ana Silva',
        telefoneContato: '(11) 9 9999-8888',
        emailContato: 'ana.silva@exemplo.com',
        instituicaoVinculada: 'Clínica Exemplo',
        cep: '01310-100',
        endereco: 'Av. Paulista, 1000',
        cidade: 'São Paulo',
        uf: 'SP',
        status: 'Ativo',
        observacoesClinicas: 'Sensibilidade a tons agudos',
      },
    ];
    exportToCsv(
      templateData,
      [
        { key: 'nome', header: 'nome' },
        { key: 'dataNascimento', header: 'data_nascimento' },
        { key: 'diagnostico', header: 'diagnostico' },
        { key: 'tutorResponsavel', header: 'tutor_responsavel' },
        { key: 'telefoneContato', header: 'telefone' },
        { key: 'emailContato', header: 'email' },
        { key: 'instituicaoVinculada', header: 'instituicao' },
        { key: 'cep', header: 'cep' },
        { key: 'endereco', header: 'endereco' },
        { key: 'cidade', header: 'cidade' },
        { key: 'uf', header: 'uf' },
        { key: 'status', header: 'status' },
        { key: 'observacoesClinicas', header: 'observacoes' },
      ],
      'modelo_importacao_alunos_pacientes.csv'
    );
  } else if (activeTab === 'tutores') {
    const templateData = [
      {
        nome: 'Exemplo: Ana Silva',
        parentesco: 'Mãe',
        cpf: '000.000.000-00',
        telefone: '(11) 9 9999-8888',
        email: 'ana.silva@exemplo.com',
        pacienteVinculado: 'Lucas Silva',
        cep: '01310-100',
        endereco: 'Av. Paulista, 1000',
        cidade: 'São Paulo',
        uf: 'SP',
        status: 'Ativo',
      },
    ];
    exportToCsv(
      templateData,
      [
        { key: 'nome', header: 'nome' },
        { key: 'parentesco', header: 'parentesco' },
        { key: 'cpf', header: 'cpf' },
        { key: 'telefone', header: 'telefone' },
        { key: 'email', header: 'email' },
        { key: 'pacienteVinculado', header: 'paciente_vinculado' },
        { key: 'cep', header: 'cep' },
        { key: 'endereco', header: 'endereco' },
        { key: 'cidade', header: 'cidade' },
        { key: 'uf', header: 'uf' },
        { key: 'status', header: 'status' },
      ],
      'modelo_importacao_tutores.csv'
    );
  } else {
    const templateData = [
      {
        razaoSocial: 'Exemplo Clínica Ltda',
        nomeFantasia: 'Clínica Exemplo',
        cnpj: '00.000.000/0001-00',
        tipo: 'Clínica',
        responsavel: 'Dr. Exemplo',
        telefone: '(11) 3333-4444',
        email: 'contato@exemplo.com',
        cep: '01310-100',
        endereco: 'Av. Paulista, 1000',
        cidade: 'São Paulo',
        uf: 'SP',
        servicosContratados: 'Implantação Clínica Completa (Clínicas e Consultórios)',
        status: 'Ativa',
      },
    ];
    exportToCsv(
      templateData,
      [
        { key: 'razaoSocial', header: 'razao_social' },
        { key: 'nomeFantasia', header: 'nome_fantasia' },
        { key: 'cnpj', header: 'cnpj' },
        { key: 'tipo', header: 'tipo' },
        { key: 'responsavel', header: 'responsavel' },
        { key: 'telefone', header: 'telefone' },
        { key: 'email', header: 'email' },
        { key: 'cep', header: 'cep' },
        { key: 'endereco', header: 'endereco' },
        { key: 'cidade', header: 'cidade' },
        { key: 'uf', header: 'uf' },
        { key: 'servicosContratados', header: 'servico_contratado' },
        { key: 'status', header: 'status' },
      ],
      'modelo_importacao_instituicoes.csv'
    );
  }
}

export function parseImportedPacientes(text: string): AlunoPaciente[] {
  const rows = parseCsvText(text);
  return rows.map((r, idx) => {
    const dataNasc = r.data_nascimento || r.datanascimento || r.nascimento || '';
    return {
      id: `pac-import-${Date.now()}-${idx}`,
      nome: r.nome || r.nome_do_aluno || `Aluno Importado ${idx + 1}`,
      dataNascimento: dataNasc,
      idade: calculateAge(dataNasc),
      diagnostico: r.diagnostico || r.condicao || 'Em Avaliação',
      tutorResponsavel: r.tutor_responsavel || r.tutor || 'Não informado',
      telefoneContato: formatPhone(r.telefone || r.celular || ''),
      emailContato: r.email || '',
      instituicaoVinculada: r.instituicao || '',
      cep: formatCep(r.cep || ''),
      endereco: r.endereco || '',
      cidade: r.cidade || '',
      uf: r.uf || '',
      status: 'Ativo',
      observacoesClinicas: r.observacoes || 'Importado via planilha.',
    };
  });
}

export function parseImportedTutores(text: string): TutorFamiliar[] {
  const rows = parseCsvText(text);
  return rows.map((r, idx) => ({
    id: `tut-import-${Date.now()}-${idx}`,
    nome: r.nome || `Tutor Importado ${idx + 1}`,
    parentesco: r.parentesco || 'Responsável',
    cpf: formatCpf(r.cpf || ''),
    telefone: formatPhone(r.telefone || r.celular || ''),
    email: r.email || '',
    pacienteVinculado: r.paciente_vinculado || r.paciente || '',
    cep: formatCep(r.cep || ''),
    endereco: r.endereco || '',
    cidade: r.cidade || '',
    uf: r.uf || '',
    status: 'Ativo',
  }));
}

export function parseImportedInstituicoes(text: string): InstituicaoParceira[] {
  const rows = parseCsvText(text);
  return rows.map((r, idx) => ({
    id: `inst-import-${Date.now()}-${idx}`,
    razaoSocial: r.razao_social || r.razaosocial || `Instituição ${idx + 1}`,
    nomeFantasia: r.nome_fantasia || r.nomefantasia || r.razao_social || '',
    cnpj: formatCnpj(r.cnpj || ''),
    tipo: (r.tipo as any) || 'Clínica',
    responsavel: r.responsavel || '',
    telefone: formatPhone(r.telefone || ''),
    email: r.email || '',
    cep: formatCep(r.cep || ''),
    endereco: r.endereco || '',
    cidade: r.cidade || '',
    uf: r.uf || '',
    servicosContratados: r.servico_contratado || 'Implantação Clínica Completa (Clínicas e Consultórios)',
    status: 'Ativa',
  }));
}
