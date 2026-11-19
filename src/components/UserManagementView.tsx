import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useClinical } from '../context/ClinicalContext.tsx';
import {
  Users,
  UserPlus,
  Building,
  Heart,
  FileSpreadsheet,
  Download,
  Upload,
  Search,
  Filter,
  Trash2,
  Edit3,
  Calendar,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  AlertCircle,
  X,
  FileText,
  UserCheck,
  ChevronDown,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import {
  formatPhone,
  formatCep,
  formatCpf,
  formatCnpj,
  calculateAge,
  fetchAddressByCep,
  validateEmail,
  exportToCsv,
  exportToXls,
  parseCsvText,
} from '../utils/formatters.ts';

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
  tipo: 'Clínica' | 'APAE / Escola Especial' | 'Hospital' | 'Consultório' | 'Outro';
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

import { PACIENTES_30_LGPD, INSTITUICOES_COMPLETAS } from '../data/lgpdPatientsData.ts';

// Dados iniciais sincronizados com os 30 pacientes das 6 condições clínicas
const INITIAL_PACIENTES: AlunoPaciente[] = PACIENTES_30_LGPD.map((p) => ({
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

const INITIAL_TUTORES: TutorFamiliar[] = PACIENTES_30_LGPD.map((p, idx) => ({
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

const INITIAL_INSTITUICOES: InstituicaoParceira[] = INSTITUICOES_COMPLETAS.map((inst) => ({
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

export const UserManagementView: React.FC = () => {
  const { currentUser } = useAuth();
  const { setActiveView } = useClinical();

  const [activeTab, setActiveTab] = useState<'pacientes' | 'tutores' | 'instituicoes'>('pacientes');
  const [searchTerm, setSearchTerm] = useState('');

  // States dos dados
  const [pacientes, setPacientes] = useState<AlunoPaciente[]>(() => {
    const saved = localStorage.getItem('resonare_cadastros_pacientes');
    return saved ? JSON.parse(saved) : INITIAL_PACIENTES;
  });

  const [tutores, setTutores] = useState<TutorFamiliar[]>(() => {
    const saved = localStorage.getItem('resonare_cadastros_tutores');
    return saved ? JSON.parse(saved) : INITIAL_TUTORES;
  });

  const [instituicoes, setInstituicoes] = useState<InstituicaoParceira[]>(() => {
    const saved = localStorage.getItem('resonare_cadastros_instituicoes');
    return saved ? JSON.parse(saved) : INITIAL_INSTITUICOES;
  });

  // Salvar no localStorage
  useEffect(() => {
    localStorage.setItem('resonare_cadastros_pacientes', JSON.stringify(pacientes));
  }, [pacientes]);

  useEffect(() => {
    localStorage.setItem('resonare_cadastros_tutores', JSON.stringify(tutores));
  }, [tutores]);

  useEffect(() => {
    localStorage.setItem('resonare_cadastros_instituicoes', JSON.stringify(instituicoes));
  }, [instituicoes]);

  // Modal de Cadastro
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states com validações e formatações
  const [formPaciente, setFormPaciente] = useState<Omit<AlunoPaciente, 'id' | 'idade'>>({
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
  });

  const [formTutor, setFormTutor] = useState<Omit<TutorFamiliar, 'id'>>({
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
  });

  const [formInstituicao, setFormInstituicao] = useState<Omit<InstituicaoParceira, 'id'>>({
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
  });

  const [isSearchingCep, setIsSearchingCep] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Busca automática do CEP para preenchimento de endereço
  const handleCepLookup = async (cepValue: string, targetForm: 'paciente' | 'tutor' | 'instituicao') => {
    const formatted = formatCep(cepValue);
    if (targetForm === 'paciente') setFormPaciente((p) => ({ ...p, cep: formatted }));
    if (targetForm === 'tutor') setFormTutor((t) => ({ ...t, cep: formatted }));
    if (targetForm === 'instituicao') setFormInstituicao((i) => ({ ...i, cep: formatted }));

    const clean = formatted.replace(/\D/g, '');
    if (clean.length === 8) {
      setIsSearchingCep(true);
      const res = await fetchAddressByCep(clean);
      setIsSearchingCep(false);
      if (res) {
        const enderecoCompleto = `${res.logradouro}${res.bairro ? ` - ${res.bairro}` : ''}`;
        if (targetForm === 'paciente') {
          setFormPaciente((p) => ({
            ...p,
            endereco: enderecoCompleto,
            cidade: res.localidade,
            uf: res.uf,
          }));
        } else if (targetForm === 'tutor') {
          setFormTutor((t) => ({
            ...t,
            endereco: enderecoCompleto,
            cidade: res.localidade,
            uf: res.uf,
          }));
        } else if (targetForm === 'instituicao') {
          setFormInstituicao((i) => ({
            ...i,
            endereco: enderecoCompleto,
            cidade: res.localidade,
            uf: res.uf,
          }));
        }
        showNotification(`Endereço localizado: ${res.localidade}/${res.uf}`, 'info');
      }
    }
  };

  // Abrir Modal para Novo Cadastro
  const handleOpenNew = () => {
    setEditingId(null);
    setFormPaciente({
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
    });
    setFormTutor({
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
    });
    setFormInstituicao({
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
    });
    setIsModalOpen(true);
  };

  const handleOpenNewWithTab = (tab: 'pacientes' | 'tutores' | 'instituicoes') => {
    setActiveTab(tab);
    setEditingId(null);
    if (tab === 'pacientes') {
      setFormPaciente({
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
      });
    } else if (tab === 'tutores') {
      setFormTutor({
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
      });
    } else {
      setFormInstituicao({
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
      });
    }
    setIsModalOpen(true);
  };

  // Salvar Cadastro
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'pacientes') {
      if (!formPaciente.nome.trim()) return;
      const idadeCalculada = calculateAge(formPaciente.dataNascimento);
      if (editingId) {
        setPacientes((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...formPaciente, id: editingId, idade: idadeCalculada } : item
          )
        );
        showNotification('Aluno / Paciente atualizado com sucesso!');
      } else {
        const novo: AlunoPaciente = {
          ...formPaciente,
          id: `pac-${Date.now()}`,
          idade: idadeCalculada,
        };
        setPacientes((prev) => [novo, ...prev]);
        showNotification('Novo Aluno / Paciente cadastrado com sucesso!');
      }
    } else if (activeTab === 'tutores') {
      if (!formTutor.nome.trim()) return;
      if (editingId) {
        setTutores((prev) =>
          prev.map((item) => (item.id === editingId ? { ...formTutor, id: editingId } : item))
        );
        showNotification('Tutor / Familiar atualizado com sucesso!');
      } else {
        const novo: TutorFamiliar = {
          ...formTutor,
          id: `tut-${Date.now()}`,
        };
        setTutores((prev) => [novo, ...prev]);
        showNotification('Novo Tutor / Familiar cadastrado com sucesso!');
      }
    } else {
      if (!formInstituicao.razaoSocial.trim()) return;
      if (editingId) {
        setInstituicoes((prev) =>
          prev.map((item) => (item.id === editingId ? { ...formInstituicao, id: editingId } : item))
        );
        showNotification('Instituição atualizada com sucesso!');
      } else {
        const novo: InstituicaoParceira = {
          ...formInstituicao,
          id: `inst-${Date.now()}`,
        };
        setInstituicoes((prev) => [novo, ...prev]);
        showNotification('Nova Instituição cadastrada com sucesso!');
      }
    }

    setIsModalOpen(false);
  };

  // Exclusão
  const handleDelete = (id: string, name: string) => {
    if (confirm(`Deseja realmente excluir o cadastro de "${name}"?`)) {
      if (activeTab === 'pacientes') {
        setPacientes((prev) => prev.filter((p) => p.id !== id));
      } else if (activeTab === 'tutores') {
        setTutores((prev) => prev.filter((t) => t.id !== id));
      } else {
        setInstituicoes((prev) => prev.filter((i) => i.id !== id));
      }
      showNotification('Registro excluído com sucesso!', 'info');
    }
  };

  // Edição
  const handleEdit = (item: any) => {
    setEditingId(item.id);
    if (activeTab === 'pacientes') {
      setFormPaciente(item);
    } else if (activeTab === 'tutores') {
      setFormTutor(item);
    } else {
      setFormInstituicao(item);
    }
    setIsModalOpen(true);
  };

  // ================= EXPORTAÇÃO (CSV & XLS) =================
  const handleExport = (format: 'csv' | 'xls') => {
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
        exportToCsv(pacientes, cols, `alunos_pacientes_resonare_${timestamp}.csv`);
      } else {
        exportToXls(pacientes, cols, `alunos_pacientes_resonare_${timestamp}.xls`);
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
        exportToCsv(tutores, cols, `tutores_familiares_resonare_${timestamp}.csv`);
      } else {
        exportToXls(tutores, cols, `tutores_familiares_resonare_${timestamp}.xls`);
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
        exportToCsv(instituicoes, cols, `instituicoes_parceiras_resonare_${timestamp}.csv`);
      } else {
        exportToXls(instituicoes, cols, `instituicoes_parceiras_resonare_${timestamp}.xls`);
      }
    }

    showNotification(`Arquivo .${format.toUpperCase()} gerado e baixado com sucesso!`);
  };

  // Download do Modelo de Planilha (.csv)
  const handleDownloadTemplate = () => {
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
    showNotification('Modelo de planilha baixado! Preencha e utilize o botão Importar.');
  };

  // ================= IMPORTAÇÃO (.CSV / .XLS) =================
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        const rows = parseCsvText(text);

        if (rows.length === 0) {
          showNotification('O arquivo está vazio ou o formato não foi reconhecido.', 'error');
          return;
        }

        if (activeTab === 'pacientes') {
          const novosPacientes: AlunoPaciente[] = rows.map((r, idx) => {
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
          setPacientes((prev) => [...novosPacientes, ...prev]);
          showNotification(`${novosPacientes.length} alunos/pacientes importados com sucesso!`);
        } else if (activeTab === 'tutores') {
          const novosTutores: TutorFamiliar[] = rows.map((r, idx) => ({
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
          setTutores((prev) => [...novosTutores, ...prev]);
          showNotification(`${novosTutores.length} tutores importados com sucesso!`);
        } else {
          const novasInst: InstituicaoParceira[] = rows.map((r, idx) => ({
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
          setInstituicoes((prev) => [...novasInst, ...prev]);
          showNotification(`${novasInst.length} instituições importadas com sucesso!`);
        }
      } catch (err) {
        console.error(err);
        showNotification('Erro ao processar o arquivo. Verifique o padrão das colunas.', 'error');
      }
    };
    reader.readAsText(file, 'UTF-8');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Filtro de busca
  const filteredPacientes = pacientes.filter(
    (p) =>
      p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.diagnostico.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.instituicaoVinculada.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.tutorResponsavel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTutores = tutores.filter(
    (t) =>
      t.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.pacienteVinculado.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.telefone.includes(searchTerm)
  );

  const filteredInstituicoes = instituicoes.filter(
    (i) =>
      i.razaoSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.nomeFantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.responsavel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.cidade.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FFF8F1] text-[#1E1B17] font-atkinson py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1560px] mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8DFD5]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] text-[10px] font-lexend font-bold border border-[#7CA787]/30">
                Módulo Administrativo & Clínico
              </span>
              <span className="text-xs text-[#857E74]">Gestão Centralizada</span>
            </div>
            <h1 className="text-2xl font-lexend font-bold text-[#1E1B17] tracking-tight">
              Cadastro e Gestão de Usuários & Instituições
            </h1>
            <p className="text-xs text-[#554E45] font-atkinson">
              Cadastre e gerencie alunos/pacientes, tutores familiares e instituições parceiras com suporte a importação e exportação de dados.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveView('clinical')}
              className="px-3 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all cursor-pointer shadow-2xs"
            >
              Ir ao Painel Clínico
            </button>
            <button
              onClick={() => handleOpenNewWithTab('pacientes')}
              className="px-3.5 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Cadastrar novo Aluno ou Paciente em acompanhamento"
            >
              <UserPlus className="w-4 h-4 text-[#A5D1AF]" />
              <span>+ Incluir Aluno / Paciente</span>
            </button>
            <button
              onClick={() => handleOpenNewWithTab('tutores')}
              className="px-3.5 py-2 rounded-xl bg-[#126397] text-white text-xs font-lexend font-bold hover:bg-[#0c4b75] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Cadastrar novo Tutor, Mãe, Pai ou Responsável Legal"
            >
              <UserPlus className="w-4 h-4 text-[#93c5fd]" />
              <span>+ Incluir Tutor / Familiar</span>
            </button>
            <button
              onClick={() => handleOpenNewWithTab('instituicoes')}
              className="px-3.5 py-2 rounded-xl bg-[#665493] text-white text-xs font-lexend font-bold hover:bg-[#4f4073] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Cadastrar nova Instituição Parceira, Escola ou APAE"
            >
              <Building className="w-4 h-4 text-[#e9d5ff]" />
              <span>+ Incluir Instituição</span>
            </button>
          </div>
        </div>

        {/* Feedback Notification Toast */}
        {notification && (
          <div
            className={`p-3.5 rounded-2xl flex items-center justify-between text-xs font-lexend font-medium transition-all shadow-sm ${
              notification.type === 'error'
                ? 'bg-rose-50 border border-rose-200 text-rose-800'
                : notification.type === 'info'
                ? 'bg-sky-50 border border-sky-200 text-sky-800'
                : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{notification.message}</span>
            </div>
            <button onClick={() => setNotification(null)} className="cursor-pointer">
              <X className="w-3.5 h-3.5 opacity-60 hover:opacity-100" />
            </button>
          </div>
        )}

        {/* Navigation Tabs and Actions Bar */}
        <div className="bg-white rounded-2xl border border-[#E8DFD5] p-3 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
            <button
              onClick={() => setActiveTab('pacientes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all cursor-pointer shrink-0 ${
                activeTab === 'pacientes'
                  ? 'bg-[#3E674B] text-white shadow-xs'
                  : 'bg-[#FAF5EE] text-[#554E45] hover:bg-[#F2ECE3]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Alunos / Pacientes</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                {pacientes.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('tutores')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all cursor-pointer shrink-0 ${
                activeTab === 'tutores'
                  ? 'bg-[#3E674B] text-white shadow-xs'
                  : 'bg-[#FAF5EE] text-[#554E45] hover:bg-[#F2ECE3]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Tutores / Familiares</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                {tutores.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('instituicoes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all cursor-pointer shrink-0 ${
                activeTab === 'instituicoes'
                  ? 'bg-[#3E674B] text-white shadow-xs'
                  : 'bg-[#FAF5EE] text-[#554E45] hover:bg-[#F2ECE3]'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>Instituições Solicitantes</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                {instituicoes.length}
              </span>
            </button>
          </div>

          {/* Search and File Import/Export Actions */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#857E74] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar cadastros..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
              />
            </div>

            {/* Template Download */}
            <button
              onClick={handleDownloadTemplate}
              title="Baixar planilha modelo de exemplo para preenchimento"
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D8CEBF] text-[11px] font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#3E674B]" />
              <span>Modelo Planilha</span>
            </button>

            {/* Import Button */}
            <label
              title="Importar cadastros a partir de arquivo .csv ou .xls"
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D8CEBF] text-[11px] font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Upload className="w-3.5 h-3.5 text-[#126397]" />
              <span>Importar (.csv)</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv, text/csv, application/vnd.ms-excel"
                onChange={handleFileImport}
                className="hidden"
              />
            </label>

            {/* Export Dropdown / Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleExport('csv')}
                title="Exportar registros filtrados para .CSV (Excel)"
                className="px-2.5 py-1.5 rounded-xl bg-[#21432D] text-white text-[11px] font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#A5D1AF]" />
                <span>Exportar CSV</span>
              </button>
              <button
                onClick={() => handleExport('xls')}
                title="Exportar registros para formato .XLS do Excel"
                className="px-2.5 py-1.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-[#21432D] text-[11px] font-lexend font-bold hover:bg-[#F2ECE3] transition-all flex items-center gap-1 cursor-pointer"
              >
                <span>XLS</span>
              </button>
            </div>
          </div>
        </div>

        {/* ================= ABA 1: ALUNOS / PACIENTES ================= */}
        {activeTab === 'pacientes' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPacientes.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl border border-[#E8DFD5] p-8 text-center text-xs text-[#857E74]">
                Nenhum aluno ou paciente encontrado com os filtros atuais.
              </div>
            ) : (
              filteredPacientes.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#E8DFD5] p-4 shadow-xs flex flex-col justify-between hover:border-[#7CA787]/50 transition-all group"
                >
                  <div className="space-y-3">
                    {/* Header do Card */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30">
                          {p.status}
                        </span>
                        <h3 className="font-lexend font-bold text-sm text-[#1E1B17] mt-1 group-hover:text-[#3E674B] transition-colors">
                          {p.nome}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(p)}
                          title="Editar cadastro"
                          className="p-1.5 rounded-lg hover:bg-[#F0EAE1] text-[#554E45] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.nome)}
                          title="Excluir cadastro"
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Informações Clínicas & Demográficas */}
                    <div className="space-y-1.5 text-xs text-[#554E45]">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#3E674B] shrink-0" />
                        <span>
                          {p.dataNascimento ? (
                            <>
                              Nasc.: {p.dataNascimento.split('-').reverse().join('/')}{' '}
                              {p.idade !== null && (
                                <strong className="text-[#21432D]">({p.idade} anos)</strong>
                              )}
                            </>
                          ) : (
                            'Data não informada'
                          )}
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-[#FAF8F5] border border-[#EFE9E0] text-[11px]">
                        <strong className="text-[#3E674B] block font-lexend mb-0.5">
                          Diagnóstico / Demanda NMT:
                        </strong>
                        <span className="text-[#414942] leading-tight block">{p.diagnostico}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Heart className="w-3.5 h-3.5 text-[#C94A29] shrink-0" />
                        <span className="truncate">Tutor: {p.tutorResponsavel || 'Não informado'}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#3E674B] shrink-0" />
                        <a
                          href={`https://wa.me/55${p.telefoneContato.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline text-[#21432D] font-medium"
                        >
                          {p.telefoneContato || 'Sem telefone'}
                        </a>
                      </div>

                      {p.emailContato && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-[#126397] shrink-0" />
                          <span className="truncate">{p.emailContato}</span>
                        </div>
                      )}

                      {p.cidade && (
                        <div className="flex items-center gap-2 text-[11px] text-[#857E74]">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {p.cidade}/{p.uf} {p.cep && `(CEP: ${p.cep})`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Rodapé do Card */}
                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex items-center justify-between text-[10px] text-[#857E74]">
                    <span className="truncate">{p.instituicaoVinculada || 'Sem instituição vinculada'}</span>
                    <button
                      onClick={() => setActiveView('clinical')}
                      className="text-[#3E674B] font-lexend font-bold hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Ver Prontuário</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================= ABA 2: TUTORES / FAMILIARES ================= */}
        {activeTab === 'tutores' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTutores.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl border border-[#E8DFD5] p-8 text-center text-xs text-[#857E74]">
                Nenhum tutor encontrado com os filtros atuais.
              </div>
            ) : (
              filteredTutores.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl border border-[#E8DFD5] p-4 shadow-xs flex flex-col justify-between hover:border-[#7CA787]/50 transition-all group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#E4F1FA] text-[#126397] border border-[#6CACE4]/30">
                          {t.parentesco}
                        </span>
                        <h3 className="font-lexend font-bold text-sm text-[#1E1B17] mt-1 group-hover:text-[#3E674B] transition-colors">
                          {t.nome}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(t)}
                          title="Editar cadastro"
                          className="p-1.5 rounded-lg hover:bg-[#F0EAE1] text-[#554E45] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id, t.nome)}
                          title="Excluir cadastro"
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#554E45]">
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-[#3E674B] shrink-0" />
                        <span>Paciente Vinculado: <strong>{t.pacienteVinculado || 'Nenhum'}</strong></span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#3E674B] shrink-0" />
                        <a
                          href={`https://wa.me/55${t.telefone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline text-[#21432D] font-medium"
                        >
                          {t.telefone || 'Sem telefone'}
                        </a>
                      </div>

                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[#126397] shrink-0" />
                        <span className="truncate">{t.email || 'Sem e-mail'}</span>
                      </div>

                      {t.cpf && (
                        <div className="text-[11px] text-[#857E74]">
                          <span>CPF: {t.cpf}</span>
                        </div>
                      )}

                      {t.endereco && (
                        <div className="flex items-start gap-2 text-[11px] text-[#857E74]">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            {t.endereco}, {t.cidade}/{t.uf} {t.cep && `(${t.cep})`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex items-center justify-between text-[10px] text-[#857E74]">
                    <span>Status: {t.status}</span>
                    <button
                      onClick={() => setActiveView('family')}
                      className="text-[#3E674B] font-lexend font-bold hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Portal da Família</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================= ABA 3: INSTITUIÇÕES SOLICITANTES ================= */}
        {activeTab === 'instituicoes' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredInstituicoes.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl border border-[#E8DFD5] p-8 text-center text-xs text-[#857E74]">
                Nenhuma instituição encontrada com os filtros atuais.
              </div>
            ) : (
              filteredInstituicoes.map((inst) => (
                <div
                  key={inst.id}
                  className="bg-white rounded-2xl border border-[#E8DFD5] p-4 shadow-xs flex flex-col justify-between hover:border-[#7CA787]/50 transition-all group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#FAF0E6] text-[#6C4B18] border border-[#E2A752]/30">
                          {inst.tipo}
                        </span>
                        <h3 className="font-lexend font-bold text-sm text-[#1E1B17] mt-1 group-hover:text-[#3E674B] transition-colors">
                          {inst.nomeFantasia || inst.razaoSocial}
                        </h3>
                        <span className="text-[10px] text-[#857E74] block truncate">
                          {inst.razaoSocial}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(inst)}
                          title="Editar instituição"
                          className="p-1.5 rounded-lg hover:bg-[#F0EAE1] text-[#554E45] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(inst.id, inst.nomeFantasia || inst.razaoSocial)}
                          title="Excluir instituição"
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#554E45]">
                      <div className="p-2 rounded-xl bg-[#FAF8F5] border border-[#EFE9E0] text-[11px]">
                        <strong className="text-[#3E674B] block font-lexend mb-0.5">
                          Serviço Contratado:
                        </strong>
                        <span className="text-[#414942] leading-tight block">
                          {inst.servicosContratados}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <UserCheck className="w-3.5 h-3.5 text-[#3E674B] shrink-0" />
                        <span>Contato: {inst.responsavel}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#3E674B] shrink-0" />
                        <span>{inst.telefone}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[#126397] shrink-0" />
                        <span className="truncate">{inst.email}</span>
                      </div>

                      {inst.cnpj && (
                        <div className="text-[11px] text-[#857E74]">
                          <span>CNPJ: {inst.cnpj}</span>
                        </div>
                      )}

                      {inst.cidade && (
                        <div className="flex items-center gap-2 text-[11px] text-[#857E74]">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {inst.cidade}/{inst.uf} {inst.cep && `(${inst.cep})`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex items-center justify-between text-[10px] text-[#857E74]">
                    <span>Status: <strong className="text-[#21432D]">{inst.status}</strong></span>
                    <span className="text-[#3E674B] font-lexend font-medium">Contrato Ativo</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================= MODAL DE CADASTRO / EDIÇÃO ================= */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <div className="bg-white rounded-3xl border border-[#E8DFD5] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-[#E8DFD5]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#E2F1E6] text-[#21432D] flex items-center justify-center">
                    <UserPlus className="w-4 h-4 text-[#3E674B]" />
                  </div>
                  <div>
                    <h3 className="font-lexend font-bold text-base text-[#1E1B17]">
                      {editingId ? 'Editar Cadastro' : 'Novo Cadastro'} -{' '}
                      {activeTab === 'pacientes'
                        ? 'Aluno / Paciente'
                        : activeTab === 'tutores'
                        ? 'Tutor / Familiar'
                        : 'Instituição'}
                    </h3>
                    <span className="text-[11px] text-[#857E74]">
                      Preencha os dados estruturados com validação automática
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 rounded-xl text-[#857E74] hover:bg-[#FAF5EE] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveModal} className="space-y-4">
                {/* CAMPOS DE PACIENTE */}
                {activeTab === 'pacientes' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Nome Completo do Aluno / Paciente *
                        </label>
                        <input
                          type="text"
                          required
                          value={formPaciente.nome}
                          onChange={(e) => setFormPaciente({ ...formPaciente, nome: e.target.value })}
                          placeholder="Ex.: Theo Vasconcelos"
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-lexend font-semibold text-[#414942]">
                            Data de Nascimento *
                          </label>
                          {formPaciente.dataNascimento && (
                            <span className="text-[11px] text-[#3E674B] font-bold">
                              Idade: {calculateAge(formPaciente.dataNascimento) ?? 0} anos
                            </span>
                          )}
                        </div>
                        <input
                          type="date"
                          required
                          value={formPaciente.dataNascimento}
                          onChange={(e) =>
                            setFormPaciente({ ...formPaciente, dataNascimento: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Diagnóstico / Condição NMT *
                        </label>
                        <input
                          type="text"
                          required
                          value={formPaciente.diagnostico}
                          onChange={(e) =>
                            setFormPaciente({ ...formPaciente, diagnostico: e.target.value })
                          }
                          placeholder="Ex.: TEA Nível 2 / Paralisia Cerebral"
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Tutor ou Familiar Responsável
                        </label>
                        <input
                          type="text"
                          value={formPaciente.tutorResponsavel}
                          onChange={(e) =>
                            setFormPaciente({ ...formPaciente, tutorResponsavel: e.target.value })
                          }
                          placeholder="Ex.: Mariana Vasconcelos (Mãe)"
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Telefone / WhatsApp (Fixo ou Celular)
                        </label>
                        <input
                          type="tel"
                          value={formPaciente.telefoneContato}
                          onChange={(e) =>
                            setFormPaciente({
                              ...formPaciente,
                              telefoneContato: formatPhone(e.target.value),
                            })
                          }
                          placeholder="(11) 9 8765-4321 ou (11) 3456-7890"
                          maxLength={17}
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          E-mail de Contato
                        </label>
                        <input
                          type="email"
                          value={formPaciente.emailContato}
                          onChange={(e) =>
                            setFormPaciente({ ...formPaciente, emailContato: e.target.value })
                          }
                          placeholder="contato@familia.com"
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Instituição Vinculada
                        </label>
                        <input
                          type="text"
                          value={formPaciente.instituicaoVinculada}
                          onChange={(e) =>
                            setFormPaciente({
                              ...formPaciente,
                              instituicaoVinculada: e.target.value,
                            })
                          }
                          placeholder="Ex.: Clínica Resonare / APAE"
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-lexend font-semibold text-[#414942]">
                            CEP (Busca Automática)
                          </label>
                          {isSearchingCep && (
                            <span className="text-[10px] text-[#3E674B] animate-pulse">
                              Consultando CEP...
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          value={formPaciente.cep}
                          onChange={(e) => handleCepLookup(e.target.value, 'paciente')}
                          placeholder="00000-000"
                          maxLength={9}
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Endereço Completo
                        </label>
                        <input
                          type="text"
                          value={formPaciente.endereco}
                          onChange={(e) =>
                            setFormPaciente({ ...formPaciente, endereco: e.target.value })
                          }
                          placeholder="Rua, número, complemento e bairro"
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Cidade / UF
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={formPaciente.cidade}
                            onChange={(e) =>
                              setFormPaciente({ ...formPaciente, cidade: e.target.value })
                            }
                            placeholder="Cidade"
                            className="flex-1 px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                          />
                          <input
                            type="text"
                            value={formPaciente.uf}
                            onChange={(e) =>
                              setFormPaciente({
                                ...formPaciente,
                                uf: e.target.value.toUpperCase().slice(0, 2),
                              })
                            }
                            placeholder="UF"
                            maxLength={2}
                            className="w-14 text-center px-2 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs uppercase focus:outline-none focus:border-[#3E674B]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Status Clínico
                        </label>
                        <select
                          value={formPaciente.status}
                          onChange={(e) =>
                            setFormPaciente({ ...formPaciente, status: e.target.value as any })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        >
                          <option value="Ativo">Ativo</option>
                          <option value="Em Avaliação">Em Avaliação</option>
                          <option value="Inativo">Inativo</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                          Observações Clínicas e Hipersensibilidades Sonoras
                        </label>
                        <textarea
                          rows={2}
                          value={formPaciente.observacoesClinicas}
                          onChange={(e) =>
                            setFormPaciente({
                              ...formPaciente,
                              observacoesClinicas: e.target.value,
                            })
                          }
                          placeholder="Timbres indicados, aversões auditivas, metas da semana..."
                          className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* CAMPOS DE TUTOR */}
                {activeTab === 'tutores' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Nome do Tutor / Cuidador *
                      </label>
                      <input
                        type="text"
                        required
                        value={formTutor.nome}
                        onChange={(e) => setFormTutor({ ...formTutor, nome: e.target.value })}
                        placeholder="Ex.: Mariana Vasconcelos"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Parentesco / Relação
                      </label>
                      <select
                        value={formTutor.parentesco}
                        onChange={(e) => setFormTutor({ ...formTutor, parentesco: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      >
                        <option value="Mãe">Mãe</option>
                        <option value="Pai">Pai</option>
                        <option value="Avó/Avô">Avó / Avô</option>
                        <option value="Irmão/Irmã">Irmão / Irmã</option>
                        <option value="Cuidador(a) Profissional">Cuidador(a) Profissional</option>
                        <option value="Outro Responsável Legal">Outro Responsável Legal</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        CPF (Formatado)
                      </label>
                      <input
                        type="text"
                        value={formTutor.cpf}
                        onChange={(e) =>
                          setFormTutor({ ...formTutor, cpf: formatCpf(e.target.value) })
                        }
                        placeholder="000.000.000-00"
                        maxLength={14}
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Telefone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formTutor.telefone}
                        onChange={(e) =>
                          setFormTutor({ ...formTutor, telefone: formatPhone(e.target.value) })
                        }
                        placeholder="(11) 9 8765-4321 ou (11) 3456-7890"
                        maxLength={17}
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        E-mail de Contato *
                      </label>
                      <input
                        type="email"
                        required
                        value={formTutor.email}
                        onChange={(e) => setFormTutor({ ...formTutor, email: e.target.value })}
                        placeholder="mariana@email.com"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Aluno / Paciente Vinculado
                      </label>
                      <input
                        type="text"
                        value={formTutor.pacienteVinculado}
                        onChange={(e) =>
                          setFormTutor({ ...formTutor, pacienteVinculado: e.target.value })
                        }
                        placeholder="Nome do aluno atendido"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-lexend font-semibold text-[#414942]">
                          CEP (Busca Automática)
                        </label>
                        {isSearchingCep && (
                          <span className="text-[10px] text-[#3E674B] animate-pulse">Buscando...</span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={formTutor.cep}
                        onChange={(e) => handleCepLookup(e.target.value, 'tutor')}
                        placeholder="00000-000"
                        maxLength={9}
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Endereço
                      </label>
                      <input
                        type="text"
                        value={formTutor.endereco}
                        onChange={(e) => setFormTutor({ ...formTutor, endereco: e.target.value })}
                        placeholder="Logradouro, número"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>
                  </div>
                )}

                {/* CAMPOS DE INSTITUIÇÃO */}
                {activeTab === 'instituicoes' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Razão Social *
                      </label>
                      <input
                        type="text"
                        required
                        value={formInstituicao.razaoSocial}
                        onChange={(e) =>
                          setFormInstituicao({ ...formInstituicao, razaoSocial: e.target.value })
                        }
                        placeholder="Clínica Exemplo Ltda"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Nome Fantasia
                      </label>
                      <input
                        type="text"
                        value={formInstituicao.nomeFantasia}
                        onChange={(e) =>
                          setFormInstituicao({ ...formInstituicao, nomeFantasia: e.target.value })
                        }
                        placeholder="Clínica Exemplo"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        CNPJ
                      </label>
                      <input
                        type="text"
                        value={formInstituicao.cnpj}
                        onChange={(e) =>
                          setFormInstituicao({
                            ...formInstituicao,
                            cnpj: formatCnpj(e.target.value),
                          })
                        }
                        placeholder="00.000.000/0001-00"
                        maxLength={18}
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Tipo de Instituição
                      </label>
                      <select
                        value={formInstituicao.tipo}
                        onChange={(e) =>
                          setFormInstituicao({ ...formInstituicao, tipo: e.target.value as any })
                        }
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      >
                        <option value="Clínica">Clínica</option>
                        <option value="APAE / Escola Especial">APAE / Escola Especial</option>
                        <option value="Hospital">Hospital</option>
                        <option value="Consultório">Consultório</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Responsável Técnico ou Contato
                      </label>
                      <input
                        type="text"
                        value={formInstituicao.responsavel}
                        onChange={(e) =>
                          setFormInstituicao({ ...formInstituicao, responsavel: e.target.value })
                        }
                        placeholder="Dr. Roberto Silva"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Telefone Institucional
                      </label>
                      <input
                        type="tel"
                        value={formInstituicao.telefone}
                        onChange={(e) =>
                          setFormInstituicao({
                            ...formInstituicao,
                            telefone: formatPhone(e.target.value),
                          })
                        }
                        placeholder="(11) 3234-5678"
                        maxLength={17}
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        E-mail Oficial *
                      </label>
                      <input
                        type="email"
                        required
                        value={formInstituicao.email}
                        onChange={(e) =>
                          setFormInstituicao({ ...formInstituicao, email: e.target.value })
                        }
                        placeholder="contato@instituicao.org.br"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Serviço Contratado
                      </label>
                      <select
                        value={formInstituicao.servicosContratados}
                        onChange={(e) =>
                          setFormInstituicao({
                            ...formInstituicao,
                            servicosContratados: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      >
                        <option value="Implantação Clínica Completa (Clínicas e Consultórios)">
                          Implantação Clínica Completa (Clínicas e Consultórios)
                        </option>
                        <option value="Piloto Pedagógico Institucional (APAEs e Escolas Especiais)">
                          Piloto Pedagógico Institucional (APAEs e Escolas Especiais)
                        </option>
                        <option value="Acesso Terapêutico Domiciliar (Famílias e Terapeutas Autônomos)">
                          Acesso Terapêutico Domiciliar (Famílias e Terapeutas Autônomos)
                        </option>
                        <option value="Musicoterapia Hospitalar e Cuidados Paliativos">
                          Musicoterapia Hospitalar e Cuidados Paliativos
                        </option>
                        <option value="Projeto de Pesquisa / Edital de Inovação em Saúde">
                          Projeto de Pesquisa / Edital de Inovação em Saúde
                        </option>
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-lexend font-semibold text-[#414942]">
                          CEP (Busca Automática)
                        </label>
                        {isSearchingCep && (
                          <span className="text-[10px] text-[#3E674B] animate-pulse">Buscando...</span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={formInstituicao.cep}
                        onChange={(e) => handleCepLookup(e.target.value, 'instituicao')}
                        placeholder="00000-000"
                        maxLength={9}
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                        Endereço
                      </label>
                      <input
                        type="text"
                        value={formInstituicao.endereco}
                        onChange={(e) =>
                          setFormInstituicao({ ...formInstituicao, endereco: e.target.value })
                        }
                        placeholder="Logradouro, número, conjunto"
                        className="w-full px-3 py-2 bg-[#FAF8F5] rounded-xl border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>
                  </div>
                )}

                {/* Footer Buttons */}
                <div className="pt-3 border-t border-[#E8DFD5] flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#F2ECE3] transition-all cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-[#A5D1AF]" />
                    <span>Salvar Cadastro</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
