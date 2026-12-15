import React from 'react';
import { UserPlus, X, CheckCircle } from 'lucide-react';
import {
  formatPhone,
  formatCpf,
  formatCnpj,
  calculateAge,
} from '../../utils/formatters.ts';
import {
  AlunoPaciente,
  TutorFamiliar,
  InstituicaoParceira,
  ManagementTab,
} from './types.ts';

interface EntityFormModalProps {
  isOpen: boolean;
  editingId: string | null;
  activeTab: ManagementTab;
  isSearchingCep: boolean;
  formPaciente: Omit<AlunoPaciente, 'id' | 'idade'>;
  setFormPaciente: React.Dispatch<React.SetStateAction<Omit<AlunoPaciente, 'id' | 'idade'>>>;
  formTutor: Omit<TutorFamiliar, 'id'>;
  setFormTutor: React.Dispatch<React.SetStateAction<Omit<TutorFamiliar, 'id'>>>;
  formInstituicao: Omit<InstituicaoParceira, 'id'>;
  setFormInstituicao: React.Dispatch<React.SetStateAction<Omit<InstituicaoParceira, 'id'>>>;
  onCepLookup: (cepValue: string, targetForm: 'paciente' | 'tutor' | 'instituicao') => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const EntityFormModal: React.FC<EntityFormModalProps> = ({
  isOpen,
  editingId,
  activeTab,
  isSearchingCep,
  formPaciente,
  setFormPaciente,
  formTutor,
  setFormTutor,
  formInstituicao,
  setFormInstituicao,
  onCepLookup,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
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
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#857E74] hover:bg-[#FAF5EE] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {activeTab === 'pacientes' && (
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
                  onChange={(e) => onCepLookup(e.target.value, 'paciente')}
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
          )}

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
                  onChange={(e) => onCepLookup(e.target.value, 'tutor')}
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
                  onChange={(e) => onCepLookup(e.target.value, 'instituicao')}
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

          <div className="pt-3 border-t border-[#E8DFD5] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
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
  );
};
