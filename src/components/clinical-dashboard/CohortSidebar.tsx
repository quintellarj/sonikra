import React from 'react';
import {
  Users,
  ChevronDown,
  Search,
  ShieldCheck,
  Unlock,
  Lock,
  Sparkles,
  Clock,
  Heart,
  Play,
} from 'lucide-react';
import { PatientProfile } from '../../types/clinical.ts';
import { UserAccount } from '../../types/auth.ts';
import { canAccessPatientProntuario } from '../../data/lgpdPatientsData.ts';

interface CohortSidebarProps {
  currentUser: UserAccount | null;
  cohortPatients: PatientProfile[];
  filteredPatients: PatientProfile[];
  activePatient: PatientProfile;
  setActivePatient: (patient: PatientProfile) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCondition: string;
  setSelectedCondition: (condition: string) => void;
  selectedSupportLevel: string;
  setSelectedSupportLevel: (level: string) => void;
  onlyMyPatients: boolean;
  setOnlyMyPatients: (value: boolean) => void;
  onApplyTemplate: (bpm: number, scale: any, name: string) => void;
  onOpenPatientTablet: () => void;
}

export const CohortSidebar: React.FC<CohortSidebarProps> = ({
  currentUser,
  cohortPatients,
  filteredPatients,
  activePatient,
  setActivePatient,
  searchTerm,
  setSearchTerm,
  selectedCondition,
  setSelectedCondition,
  selectedSupportLevel,
  setSelectedSupportLevel,
  onlyMyPatients,
  setOnlyMyPatients,
  onApplyTemplate,
  onOpenPatientTablet,
}) => (
  <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-4">
    {/* Cohort Header Card */}
    <div className="bg-[#FAF5EE] rounded-4xl p-5 border border-[#E8E1DA] tactile-card">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-9 h-9 rounded-xl bg-[#7CA787]/20 flex items-center justify-center text-[#3E674B]">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
            Unidade de Neuro-reabilitação 4B
          </h3>
          <span className="text-[11px] text-[#727971] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Ativos: 18 Pacientes
          </span>
        </div>
      </div>

      {/* Cohort Selector */}
      <div className="relative">
        <select className="w-full appearance-none bg-[#F4EDE5] border border-[#D8CEBF] rounded-xl px-3 py-2 text-xs font-lexend font-medium text-[#2E2820] pr-8 focus:outline-none focus:ring-1 focus:ring-[#7CA787]">
          <option>Coorte 4B: Neurodesenvolvimento</option>
          <option>Coorte 2A: Integração Sensorial</option>
          <option>Coorte 1C: Estimulação Precoce</option>
        </select>
        <ChevronDown className="w-4 h-4 text-[#727971] absolute right-2.5 top-2.5 pointer-events-none" />
      </div>

      {/* Busca Rápida de Paciente */}
      <div className="relative mt-3">
        <Search className="w-3.5 h-3.5 text-[#727971] absolute left-3 top-2.5 pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por nome, prontuário..."
          className="w-full bg-[#F4EDE5] border border-[#D8CEBF] rounded-xl pl-8 pr-3 py-1.5 text-xs font-lexend text-[#2E2820] placeholder-[#8A8276] focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
        />
      </div>

      {/* Filtro por Condição / Perfil Atendido */}
      <div className="mt-3">
        <label className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#727971] block mb-1">
          Condição Clínica Atendida
        </label>
        <select
          value={selectedCondition}
          onChange={(e) => setSelectedCondition(e.target.value)}
          className="w-full bg-[#F4EDE5] border border-[#D8CEBF] rounded-xl px-2.5 py-1.5 text-[11px] font-lexend font-medium text-[#2E2820] focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
        >
          <option value="Todas">Todas as Condições (30 Pacientes)</option>
          <option value="TEA">TEA (Autismo)</option>
          <option value="Deficiência Intelectual">Deficiência Intelectual</option>
          <option value="Atraso Motor">Atraso Motor / Coordenação</option>
          <option value="Hipersensibilidade">Hipersensibilidade Auditiva</option>
          <option value="Síndrome de Down">Síndrome de Down</option>
          <option value="TDAH">TDAH / Desregulação Vagal</option>
        </select>
      </div>

      {/* Support Level Filters */}
      <div className="mt-3">
        <label className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#727971] block mb-1.5">
          Nível de Suporte (DSM-5)
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {['Todos', 'Nível 1 (Leve)', 'Nível 2 (Moderado)', 'Nível 3 (Basal)'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setSelectedSupportLevel(lvl)}
              className={`px-2 py-1 rounded-xl text-[10px] font-lexend font-medium text-center transition-all ${
                selectedSupportLevel === lvl
                  ? 'bg-[#7CA787] text-white shadow-sm font-semibold'
                  : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Filtro LGPD: Somente Meus Pacientes Vinculados */}
      <div className="mt-3 pt-2 border-t border-[#E8E1DA]">
        <label className="flex items-center gap-2 cursor-pointer text-[11px] font-lexend font-semibold text-[#21432D] bg-[#EAF3EC] p-2 rounded-xl border border-[#7CA787]/40 hover:bg-[#DEF0E2] transition-colors">
          <input
            type="checkbox"
            checked={onlyMyPatients}
            onChange={(e) => setOnlyMyPatients(e.target.checked)}
            className="rounded text-[#3E674B] focus:ring-[#7CA787]"
          />
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#3E674B]" />
            Apenas Meus Pacientes (LGPD)
          </span>
        </label>
      </div>
    </div>

    {/* Active Patients in Cohort */}
    <div className="bg-[#FAF5EE] rounded-4xl p-5 border border-[#E8E1DA] tactile-card flex-1 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-lexend font-bold uppercase tracking-wider text-[#727971]">
          Pacientes Cadastrados
        </span>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D]">
          {filteredPatients.length} de {cohortPatients.length}
        </span>
      </div>

      <div className="flex flex-col gap-2 max-h-120 overflow-y-auto pr-1">
        {filteredPatients.length === 0 ? (
          <div className="p-4 text-center text-xs text-[#4E554D] bg-[#F4EDE5] rounded-2xl border border-dashed border-[#D8CEBF] flex flex-col items-center gap-2.5">
            <span className="font-lexend font-medium">
              Nenhum prontuário encontrado com os filtros atuais.
            </span>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCondition('Todas');
                setSelectedSupportLevel('Todos');
                setOnlyMyPatients(false);
              }}
              className="px-3.5 py-1.5 bg-white border border-[#D8CEBF] hover:border-[#3E674B] rounded-xl text-xs font-lexend font-bold text-[#21432D] hover:bg-[#FAF5EE] transition-all cursor-pointer shadow-xs active:scale-95"
            >
              Limpar Filtros
            </button>
          </div>
        ) : (
          filteredPatients.map((p) => {
            const isSelected = p.id === activePatient.id;
            const patientLgpd = canAccessPatientProntuario(p, currentUser);

            return (
              <div
                key={p.id}
                onClick={() => setActivePatient(p)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#EAF3EC] border-[#7CA787] shadow-sm'
                    : 'bg-[#FAF3EB] border-[#E8E1DA] hover:bg-[#F2EFEB]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-lexend text-xs font-bold ${
                        isSelected
                          ? 'bg-[#3E674B] text-white'
                          : 'bg-[#EAE6E0] text-[#635F59]'
                      }`}
                    >
                      {p.nome.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-lexend font-bold text-xs text-[#1E1B17]">
                          {p.nome}
                        </h4>
                        {patientLgpd.allowed ? (
                          <span title="Acesso autorizado ao prontuário">
                            <Unlock className="w-3 h-3 text-emerald-600" />
                          </span>
                        ) : (
                          <span title="Prontuário sob sigilo ético LGPD">
                            <Lock className="w-3 h-3 text-amber-700" />
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#727971] block">
                        {p.idade}a • {p.nivel_suporte}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[9px] font-lexend font-semibold px-2 py-0.5 rounded-full ${
                      p.status === 'Em Sessão'
                        ? 'bg-[#3E674B] text-white animate-pulse'
                        : 'bg-[#EAE6E0] text-[#635F59]'
                    }`}
                  >
                    {p.status || 'Ativo'}
                  </span>
                </div>

                <div className="mt-2 pt-2 border-t border-[#E0D9D1]/50 flex items-center justify-between text-[10px] text-[#635F59]">
                  <span className="truncate max-w-42.5 text-[#3E674B] font-medium" title={p.diagnostico_base}>
                    {p.diagnostico_base}
                  </span>
                  <span className="font-mono text-[9px] bg-[#EAE6E0] px-1.5 py-0.2 rounded text-[#414942]">
                    {p.prontuario}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quick NMT Templates */}
      <div className="mt-5 pt-4 border-t border-[#E8E1DA]">
        <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#727971] block mb-2">
          Templates NMT Rápidos
        </span>
        <div className="flex flex-col gap-1.5">
          <button
            onClick={() => onApplyTemplate(68, 'Pentatônica Maior', 'Causa e Efeito Melódico')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F2EFEB] hover:bg-[#EAE6E0] text-xs font-lexend text-[#2E2820] text-left transition-colors"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#3E674B]" />
              Causa e Efeito Melódico
            </span>
            <span className="text-[10px] text-[#727971]">68 BPM</span>
          </button>

          <button
            onClick={() => onApplyTemplate(60, 'Dórico Suave', 'Atenção Auditiva Sustentada')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F2EFEB] hover:bg-[#EAE6E0] text-xs font-lexend text-[#2E2820] text-left transition-colors"
          >
            <span className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#126397]" />
              Atenção Auditiva Sustentada
            </span>
            <span className="text-[10px] text-[#727971]">60 BPM</span>
          </button>

          <button
            onClick={() => onApplyTemplate(54, 'Tríade Fundamental', 'Regulação Tonal Noturna')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F2EFEB] hover:bg-[#EAE6E0] text-xs font-lexend text-[#2E2820] text-left transition-colors"
          >
            <span className="flex items-center gap-2">
              <Heart className="w-3.5 h-3.5 text-[#665493]" />
              Regulação Tonal Noturna
            </span>
            <span className="text-[10px] text-[#727971]">54 BPM</span>
          </button>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-4 pt-3 border-t border-[#E8E1DA] flex flex-col gap-2">
        <button
          onClick={onOpenPatientTablet}
          className="w-full py-2.5 rounded-xl bg-[#3E674B] text-white font-lexend text-xs font-semibold flex items-center justify-center gap-2 shadow-sm hover:bg-[#34573F] transition-all"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Abrir Tablet do Paciente</span>
        </button>
      </div>
    </div>
  </aside>
);
