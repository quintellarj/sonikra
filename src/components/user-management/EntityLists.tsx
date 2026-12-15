import React from 'react';
import {
  Users,
  Heart,
  Trash2,
  Edit3,
  Calendar,
  Phone,
  Mail,
  MapPin,
  UserCheck,
  ExternalLink,
} from 'lucide-react';
import { AlunoPaciente, TutorFamiliar, InstituicaoParceira } from './types.ts';

interface PatientsListTabProps {
  pacientes: AlunoPaciente[];
  onEdit: (item: AlunoPaciente) => void;
  onDelete: (id: string, name: string) => void;
  onOpenClinical: () => void;
}

export const PatientsListTab: React.FC<PatientsListTabProps> = ({
  pacientes,
  onEdit,
  onDelete,
  onOpenClinical,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
    {pacientes.length === 0 ? (
      <div className="col-span-full bg-white rounded-2xl border border-[#E8DFD5] p-8 text-center text-xs text-[#857E74]">
        Nenhum aluno ou paciente encontrado com os filtros atuais.
      </div>
    ) : (
      pacientes.map((p) => (
        <div
          key={p.id}
          className="bg-white rounded-2xl border border-[#E8DFD5] p-4 shadow-xs flex flex-col justify-between hover:border-[#7CA787]/50 transition-all group"
        >
          <div className="space-y-3">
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
                  onClick={() => onEdit(p)}
                  title="Editar cadastro"
                  className="p-1.5 rounded-lg hover:bg-[#F0EAE1] text-[#554E45] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(p.id, p.nome)}
                  title="Excluir cadastro"
                  className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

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

          <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex items-center justify-between text-[10px] text-[#857E74]">
            <span className="truncate">{p.instituicaoVinculada || 'Sem instituição vinculada'}</span>
            <button
              onClick={onOpenClinical}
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
);

interface TutorsListTabProps {
  tutores: TutorFamiliar[];
  onEdit: (item: TutorFamiliar) => void;
  onDelete: (id: string, name: string) => void;
  onOpenFamily: () => void;
}

export const TutorsListTab: React.FC<TutorsListTabProps> = ({
  tutores,
  onEdit,
  onDelete,
  onOpenFamily,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
    {tutores.length === 0 ? (
      <div className="col-span-full bg-white rounded-2xl border border-[#E8DFD5] p-8 text-center text-xs text-[#857E74]">
        Nenhum tutor encontrado com os filtros atuais.
      </div>
    ) : (
      tutores.map((t) => (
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
                  onClick={() => onEdit(t)}
                  title="Editar cadastro"
                  className="p-1.5 rounded-lg hover:bg-[#F0EAE1] text-[#554E45] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(t.id, t.nome)}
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
                <span>
                  Paciente Vinculado: <strong>{t.pacienteVinculado || 'Nenhum'}</strong>
                </span>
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
              onClick={onOpenFamily}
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
);

interface InstitutionsListTabProps {
  instituicoes: InstituicaoParceira[];
  onEdit: (item: InstituicaoParceira) => void;
  onDelete: (id: string, name: string) => void;
}

export const InstitutionsListTab: React.FC<InstitutionsListTabProps> = ({
  instituicoes,
  onEdit,
  onDelete,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
    {instituicoes.length === 0 ? (
      <div className="col-span-full bg-white rounded-2xl border border-[#E8DFD5] p-8 text-center text-xs text-[#857E74]">
        Nenhuma instituição encontrada com os filtros atuais.
      </div>
    ) : (
      instituicoes.map((inst) => (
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
                <span className="text-[10px] text-[#857E74] block truncate">{inst.razaoSocial}</span>
              </div>
              <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onEdit(inst)}
                  title="Editar instituição"
                  className="p-1.5 rounded-lg hover:bg-[#F0EAE1] text-[#554E45] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(inst.id, inst.nomeFantasia || inst.razaoSocial)}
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
                <span className="text-[#414942] leading-tight block">{inst.servicosContratados}</span>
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
            <span>
              Status: <strong className="text-[#21432D]">{inst.status}</strong>
            </span>
            <span className="text-[#3E674B] font-lexend font-medium">Contrato Ativo</span>
          </div>
        </div>
      ))
    )}
  </div>
);
