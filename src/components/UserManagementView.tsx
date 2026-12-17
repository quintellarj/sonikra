import React, { useState, useEffect, useRef } from 'react';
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
  CheckCircle,
  X,
} from 'lucide-react';
import {
  formatCep,
  calculateAge,
  fetchAddressByCep,
} from '../utils/formatters.ts';
import {
  AlunoPaciente,
  TutorFamiliar,
  InstituicaoParceira,
  ManagementTab,
  EMPTY_FORM_PACIENTE,
  EMPTY_FORM_TUTOR,
  EMPTY_FORM_INSTITUICAO,
  INITIAL_PACIENTES,
  INITIAL_TUTORES,
  INITIAL_INSTITUICOES,
} from './user-management/types.ts';
import {
  exportManagementData,
  downloadManagementTemplate,
  parseImportedPacientes,
  parseImportedTutores,
  parseImportedInstituicoes,
} from './user-management/spreadsheetUtils.ts';
import {
  PatientsListTab,
  TutorsListTab,
  InstitutionsListTab,
} from './user-management/EntityLists.tsx';
import { EntityFormModal } from './user-management/EntityFormModal.tsx';

export type { AlunoPaciente, TutorFamiliar, InstituicaoParceira };

export const UserManagementView: React.FC = () => {
  const { setActiveView } = useClinical();

  const [activeTab, setActiveTab] = useState<ManagementTab>('pacientes');
  const [searchTerm, setSearchTerm] = useState('');

  const [pacientes, setPacientes] = useState<AlunoPaciente[]>(() => {
    try {
      const saved = localStorage.getItem('sonikra_cadastros_pacientes');
      return saved ? JSON.parse(saved) : INITIAL_PACIENTES;
    } catch {
      return INITIAL_PACIENTES;
    }
  });

  const [tutores, setTutores] = useState<TutorFamiliar[]>(() => {
    try {
      const saved = localStorage.getItem('sonikra_cadastros_tutores');
      return saved ? JSON.parse(saved) : INITIAL_TUTORES;
    } catch {
      return INITIAL_TUTORES;
    }
  });

  const [instituicoes, setInstituicoes] = useState<InstituicaoParceira[]>(() => {
    try {
      const saved = localStorage.getItem('sonikra_cadastros_instituicoes');
      return saved ? JSON.parse(saved) : INITIAL_INSTITUICOES;
    } catch {
      return INITIAL_INSTITUICOES;
    }
  });

  useEffect(() => {
    localStorage.setItem('sonikra_cadastros_pacientes', JSON.stringify(pacientes));
  }, [pacientes]);

  useEffect(() => {
    localStorage.setItem('sonikra_cadastros_tutores', JSON.stringify(tutores));
  }, [tutores]);

  useEffect(() => {
    localStorage.setItem('sonikra_cadastros_instituicoes', JSON.stringify(instituicoes));
  }, [instituicoes]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formPaciente, setFormPaciente] = useState<Omit<AlunoPaciente, 'id' | 'idade'>>(EMPTY_FORM_PACIENTE);
  const [formTutor, setFormTutor] = useState<Omit<TutorFamiliar, 'id'>>(EMPTY_FORM_TUTOR);
  const [formInstituicao, setFormInstituicao] = useState<Omit<InstituicaoParceira, 'id'>>(EMPTY_FORM_INSTITUICAO);
  const [isSearchingCep, setIsSearchingCep] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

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
          setFormPaciente((p) => ({ ...p, endereco: enderecoCompleto, cidade: res.localidade, uf: res.uf }));
        } else if (targetForm === 'tutor') {
          setFormTutor((t) => ({ ...t, endereco: enderecoCompleto, cidade: res.localidade, uf: res.uf }));
        } else {
          setFormInstituicao((i) => ({ ...i, endereco: enderecoCompleto, cidade: res.localidade, uf: res.uf }));
        }
        showNotification(`Endereço localizado: ${res.localidade}/${res.uf}`, 'info');
      }
    }
  };

  const handleOpenNewWithTab = (tab: ManagementTab) => {
    setActiveTab(tab);
    setEditingId(null);
    if (tab === 'pacientes') setFormPaciente(EMPTY_FORM_PACIENTE);
    else if (tab === 'tutores') setFormTutor(EMPTY_FORM_TUTOR);
    else setFormInstituicao(EMPTY_FORM_INSTITUICAO);
    setIsModalOpen(true);
  };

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
        setPacientes((prev) => [{ ...formPaciente, id: `pac-${Date.now()}`, idade: idadeCalculada }, ...prev]);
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
        setTutores((prev) => [{ ...formTutor, id: `tut-${Date.now()}` }, ...prev]);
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
        setInstituicoes((prev) => [{ ...formInstituicao, id: `inst-${Date.now()}` }, ...prev]);
        showNotification('Nova Instituição cadastrada com sucesso!');
      }
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Deseja realmente excluir o cadastro de "${name}"?`)) {
      if (activeTab === 'pacientes') setPacientes((prev) => prev.filter((p) => p.id !== id));
      else if (activeTab === 'tutores') setTutores((prev) => prev.filter((t) => t.id !== id));
      else setInstituicoes((prev) => prev.filter((i) => i.id !== id));
      showNotification('Registro excluído com sucesso!', 'info');
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    if (activeTab === 'pacientes') setFormPaciente(item);
    else if (activeTab === 'tutores') setFormTutor(item);
    else setFormInstituicao(item);
    setIsModalOpen(true);
  };

  const handleExport = (format: 'csv' | 'xls') => {
    exportManagementData(activeTab, format, { pacientes, tutores, instituicoes });
    showNotification(`Arquivo .${format.toUpperCase()} gerado e baixado com sucesso!`);
  };

  const handleDownloadTemplate = () => {
    downloadManagementTemplate(activeTab);
    showNotification('Modelo de planilha baixado! Preencha e utilize o botão Importar.');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_CSV_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
    const MAX_IMPORT_ROWS = 500;
    const isAllowedExt = /\.(csv|txt)$/i.test(file.name);

    if (!isAllowedExt) {
      showNotification('Formato inválido. Envie apenas arquivos .CSV ou .TXT.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_CSV_FILE_BYTES) {
      showNotification('Arquivo excede o limite de segurança de 2 MB.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = (evt.target?.result as string) || '';
        if (activeTab === 'pacientes') {
          const novos = parseImportedPacientes(text).slice(0, MAX_IMPORT_ROWS);
          if (!novos.length) {
            showNotification('O arquivo está vazio ou o formato não foi reconhecido.', 'error');
            return;
          }
          setPacientes((prev) => [...novos, ...prev]);
          showNotification(`${novos.length} alunos/pacientes importados com sucesso!`);
        } else if (activeTab === 'tutores') {
          const novos = parseImportedTutores(text).slice(0, MAX_IMPORT_ROWS);
          if (!novos.length) {
            showNotification('O arquivo está vazio ou o formato não foi reconhecido.', 'error');
            return;
          }
          setTutores((prev) => [...novos, ...prev]);
          showNotification(`${novos.length} tutores importados com sucesso!`);
        } else {
          const novas = parseImportedInstituicoes(text).slice(0, MAX_IMPORT_ROWS);
          if (!novas.length) {
            showNotification('O arquivo está vazio ou o formato não foi reconhecido.', 'error');
            return;
          }
          setInstituicoes((prev) => [...novas, ...prev]);
          showNotification(`${novas.length} instituições importadas com sucesso!`);
        }
      } catch (err) {
        console.error(err);
        showNotification('Erro ao processar o arquivo. Verifique o padrão das colunas.', 'error');
      }
    };
    reader.readAsText(file, 'UTF-8');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const term = searchTerm.toLowerCase();
  const filteredPacientes = pacientes.filter(
    (p) =>
      p.nome.toLowerCase().includes(term) ||
      p.diagnostico.toLowerCase().includes(term) ||
      p.instituicaoVinculada.toLowerCase().includes(term) ||
      p.tutorResponsavel.toLowerCase().includes(term)
  );
  const filteredTutores = tutores.filter(
    (t) =>
      t.nome.toLowerCase().includes(term) ||
      t.pacienteVinculado.toLowerCase().includes(term) ||
      t.email.toLowerCase().includes(term) ||
      t.telefone.includes(searchTerm)
  );
  const filteredInstituicoes = instituicoes.filter(
    (i) =>
      i.razaoSocial.toLowerCase().includes(term) ||
      i.nomeFantasia.toLowerCase().includes(term) ||
      i.responsavel.toLowerCase().includes(term) ||
      i.cidade.toLowerCase().includes(term)
  );

  return (
    <div className="min-h-screen bg-[#FFF8F1] text-[#1E1B17] font-atkinson py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1560px] mx-auto space-y-6">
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

        <div className="bg-white rounded-2xl border border-[#E8DFD5] p-3 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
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
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">{pacientes.length}</span>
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
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">{tutores.length}</span>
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
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">{instituicoes.length}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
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

            <button
              onClick={handleDownloadTemplate}
              title="Baixar planilha modelo de exemplo para preenchimento"
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D8CEBF] text-[11px] font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#3E674B]" />
              <span>Modelo Planilha</span>
            </button>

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

        {activeTab === 'pacientes' && (
          <PatientsListTab
            pacientes={filteredPacientes}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onOpenClinical={() => setActiveView('clinical')}
          />
        )}

        {activeTab === 'tutores' && (
          <TutorsListTab
            tutores={filteredTutores}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onOpenFamily={() => setActiveView('family')}
          />
        )}

        {activeTab === 'instituicoes' && (
          <InstitutionsListTab
            instituicoes={filteredInstituicoes}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        <EntityFormModal
          isOpen={isModalOpen}
          editingId={editingId}
          activeTab={activeTab}
          isSearchingCep={isSearchingCep}
          formPaciente={formPaciente}
          setFormPaciente={setFormPaciente}
          formTutor={formTutor}
          setFormTutor={setFormTutor}
          formInstituicao={formInstituicao}
          setFormInstituicao={setFormInstituicao}
          onCepLookup={handleCepLookup}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSaveModal}
        />
      </div>
    </div>
  );
};
