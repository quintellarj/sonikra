import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useClinical } from '../context/ClinicalContext.tsx';
import { patientHistoricalLatency } from '../data/patientHistory.ts';
import { exportClinicalReportToPdf } from '../utils/clinicalPdfExport.ts';
import { PatientProfile } from '../types/clinical.ts';
import {
  User,
  Stethoscope,
  Award,
  Users,
  ArrowLeft,
  Check,
  Save,
  Plus,
  X,
  FileDown,
  TrendingDown,
  Calendar,
  Clock,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  Search,
  Building,
  Mail,
  Phone,
  BookOpen,
  CheckCircle2,
  Activity,
  Layers,
} from 'lucide-react';

export const TherapistProfilePanel: React.FC = () => {
  const { currentUser, updateTherapistProfile } = useAuth();
  const { cohortPatients, setActivePatient, setActiveView, prescription, sessionData } = useClinical();

  const [activeTab, setActiveTab] = useState<'historico' | 'credenciais' | 'especialidades'>('historico');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'todos' | 'nivel_1' | 'nivel_2' | 'nivel_3'>('todos');
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [downloadingPatientId, setDownloadingPatientId] = useState<string | null>(null);

  // Form states for credentials editing
  const initialProfile = currentUser?.therapistProfile;
  const [nome, setNome] = useState(currentUser?.nome || 'Dra. Beatriz Santos');
  const [registroProfissional, setRegistroProfissional] = useState(
    initialProfile?.registroProfissional || currentUser?.registroProfissional || 'CRMT 0482/SP · Crefito 3/10892'
  );
  const [titulacao, setTitulacao] = useState(
    initialProfile?.titulacao || currentUser?.cargo || 'Musicoterapeuta Neurológica Sênior · Fellow NMT'
  );
  const [email, setEmail] = useState(currentUser?.email || 'beatriz.santos@resonare.med.br');
  const [telefone, setTelefone] = useState(initialProfile?.telefone || '(11) 3456-7890 · Ramal 104');
  const [clinica, setClinica] = useState(initialProfile?.clinica || 'Centro Clínico Resonare de Neuroreabilitação');
  const [anosExperiencia, setAnosExperiencia] = useState<number>(initialProfile?.anosExperiencia || 11);
  const [linhaAbordagem, setLinhaAbordagem] = useState(
    initialProfile?.linhaAbordagem || 'Neuroafirmação, regulação vagal e autonomia sensório-motora'
  );
  const [biografia, setBiografia] = useState(
    initialProfile?.biografia ||
      'Musicoterapeuta Neurológica com 11 anos de experiência dedicada a intervenções sensório-motoras, estimulação auditiva rítmica (RAS) e autorregulação para pessoas autistas e com desafios no neurodesenvolvimento.'
  );

  // Specialties management
  const [especialidades, setEspecialidades] = useState<string[]>(
    initialProfile?.especialidades || [
      'Musicoterapia Neurológica (NMT)',
      'Transtorno do Espectro Autista (TEA)',
      'Técnicas de RAS (Rhythmic Auditory Stimulation)',
      'Modulação Sensorial & Hipersensibilidade',
      'Coordenação Motora Bimanual',
      'Comunicação Social e Melódica',
    ]
  );
  const [newSpecialtyInput, setNewSpecialtyInput] = useState('');

  // Certifications management
  const [certificacoes, setCertificacoes] = useState<string[]>(
    initialProfile?.certificacoes || [
      'Fellow of the Academy of Neurological Music Therapy (NMT)',
      'World Federation of Music Therapy (WFMT Professional Member)',
      'Certificação em Avaliação de Fadiga Sensorial e TEA (DSM-5)',
      'Salvaguardas Acústicas em Ambientes Pediátricos (ISO/ABNT)',
    ]
  );
  const [newCertInput, setNewCertInput] = useState('');

  // Save Credentials Handler
  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    updateTherapistProfile({
      registroProfissional,
      titulacao,
      telefone,
      clinica,
      anosExperiencia,
      linhaAbordagem,
      biografia,
      especialidades,
      certificacoes,
    });

    setSaveToast('Credenciais e dados profissionais salvos com sucesso!');
    setTimeout(() => setSaveToast(null), 4000);
  };

  // Add specialty
  const handleAddSpecialty = () => {
    const trimmed = newSpecialtyInput.trim();
    if (trimmed && !especialidades.includes(trimmed)) {
      const updated = [...especialidades, trimmed];
      setEspecialidades(updated);
      updateTherapistProfile({ especialidades: updated });
      setNewSpecialtyInput('');
    }
  };

  // Remove specialty
  const handleRemoveSpecialty = (itemToRemove: string) => {
    const updated = especialidades.filter((s) => s !== itemToRemove);
    setEspecialidades(updated);
    updateTherapistProfile({ especialidades: updated });
  };

  // Add certification
  const handleAddCertification = () => {
    const trimmed = newCertInput.trim();
    if (trimmed && !certificacoes.includes(trimmed)) {
      const updated = [...certificacoes, trimmed];
      setCertificacoes(updated);
      updateTherapistProfile({ certificacoes: updated });
      setNewCertInput('');
    }
  };

  // Remove certification
  const handleRemoveCertification = (itemToRemove: string) => {
    const updated = certificacoes.filter((c) => c !== itemToRemove);
    setCertificacoes(updated);
    updateTherapistProfile({ certificacoes: updated });
  };

  // Filtered patients under care
  const filteredPatients = useMemo(() => {
    return cohortPatients.filter((p) => {
      const matchesSearch =
        p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.diagnostico_base.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.prontuario.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      if (selectedFilter === 'nivel_1') return p.nivel_suporte.includes('Nível 1');
      if (selectedFilter === 'nivel_2') return p.nivel_suporte.includes('Nível 2');
      if (selectedFilter === 'nivel_3') return p.nivel_suporte.includes('Nível 3');
      return true;
    });
  }, [cohortPatients, searchTerm, selectedFilter]);

  // Aggregate stats of patients under care
  const aggregateStats = useMemo(() => {
    let totalSessions = 0;
    let sumLatencyReductions = 0;
    let countedPatients = 0;

    cohortPatients.forEach((p) => {
      const history = patientHistoricalLatency[p.id];
      if (history && history.length > 0) {
        totalSessions += history.length;
        const latest = history[history.length - 1];
        sumLatencyReductions += latest.reducao_percentual;
        countedPatients += 1;
      }
    });

    const avgReduction = countedPatients > 0 ? (sumLatencyReductions / countedPatients).toFixed(1) : '43.2';

    return {
      totalPatients: cohortPatients.length,
      totalSessions: totalSessions || 44,
      avgReduction: avgReduction,
      avgAdherence: '93.5%',
    };
  }, [cohortPatients]);

  // Action: Select patient and go to Clinical Dashboard
  const handleSelectPatientAndGo = (patient: PatientProfile) => {
    setActivePatient(patient);
    setActiveView('clinical');
  };

  // Action: Export PDF report directly for any patient in cohort
  const handleDownloadPatientPdf = async (patient: PatientProfile) => {
    setDownloadingPatientId(patient.id);
    try {
      const history = patientHistoricalLatency[patient.id] || [];
      const latest = history[history.length - 1];
      const basal = history[0];

      const sampleReport = {
        paciente: {
          id: patient.prontuario,
          nome: patient.nome,
          idade: patient.idade,
          diagnostico_base: patient.diagnostico_base,
          perfil_sensorial: patient.perfil_sensorial,
        },
        sessao_analisada: {
          sessao_numero: history.length || 14,
          data_iso: new Date().toISOString(),
          duracao_minutos: latest?.duracao_min || 18,
          protocolo_nmt: patient.protocolo_ativo,
          bpm_configurado: latest?.bpm || 64,
          escala_utilizada: latest?.escala || 'Pentatônica Maior',
          pressao_sonora_media_dba: 58,
        },
        telemetria_quantitativa: {
          latencia_motora_media_ms: latest?.latencia_media_ms || 440,
          latencia_basal_ms: basal?.latencia_media_ms || 820,
          reducao_latencia_percentual: latest?.reducao_percentual || 46.3,
          desvio_padrao_latencia_ms: latest?.desvio_padrao_ms || 26,
          precisao_sincronia_percentual: latest?.sincronia_ritmica_pct || 86,
          offset_medio_ms: 32,
          indice_sincronia_escore: 8.8,
          aderencia_semanal_minutos: 48,
        },
        analise_comportamental_e_clinica: {
          linguagem_afirmativa_neurodivergente: true,
          ganhos_autorregulacao: `Paciente ${patient.nome} apresenta autorregulação consolidada sob mediação harmônica e redução progressiva do tempo de reação.`,
          evolucao_latencia_motora: latest?.observacao_clinica || 'Queda constante do tempo de reação motor.',
          nivel_engajamento: 'Alta adesão terapêutica semanal.',
          sinais_sobrecarga_sensorial: {
            identificados: false,
            padrao_observado: 'Preservação de foco e ausência de sobressalto.',
            gatilho_provavel: 'Sem sobrecargas detectadas.',
          },
        },
        prescricao_musical_dinamica: {
          bpm_recomendado: latest?.bpm || 62,
          escala_recomendada: latest?.escala || 'Pentatônica Maior',
          timbres_indicados: [latest?.timbre || 'Madeira Macia'],
          limiter_teto_dba: 65,
          envelope_ataque_ms: 65,
          justificativa_nmt: 'Parâmetros ajustados para preservação sensorial e consolidação neuromotora.',
        },
        orientacoes_para_tutor_e_terapeuta: {
          orientacao_cuidador: 'Manter rotina musical regular e ambiente com estímulos controlados.',
          parecer_terapeuta: `Evolução neuromotora dentro do esperado pelo protocolo ${patient.protocolo_ativo}.`,
        },
      };

      const res = await exportClinicalReportToPdf(sampleReport, patient, sessionData, prescription);
      setSaveToast(`✓ Laudo Clínico PDF gerado para ${patient.nome}: ${res.filename}`);
      setTimeout(() => setSaveToast(null), 5000);
    } catch (e) {
      console.error(e);
      setSaveToast('Erro ao gerar laudo PDF.');
      setTimeout(() => setSaveToast(null), 3000);
    } finally {
      setDownloadingPatientId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F1] text-[#1E1B17] font-atkinson p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#21432D] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#7CA787] animate-fade-in font-lexend text-xs">
          <CheckCircle2 className="w-5 h-5 text-[#A5D1AF] shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Top Breadcrumb & Return to Dashboard */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E8E1DA] mb-6">
        <button
          onClick={() => setActiveView('clinical')}
          className="inline-flex items-center gap-2 text-xs font-lexend font-bold text-[#3E674B] hover:text-[#21432D] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Painel Clínico</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-[#3E674B] bg-[#E2F1E6] px-3 py-1 rounded-full border border-[#7CA787]/30 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Perfil Profissional Auditado NMT</span>
          </span>
        </div>
      </div>

      {/* Therapist Profile Hero Header Card */}
      <div className="bg-[#FAF5EE] rounded-[2.25rem] p-6 sm:p-8 border border-[#E8E1DA] tactile-card mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Avatar with Badges */}
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#21432D] text-white font-lexend font-bold text-2xl sm:text-3xl flex items-center justify-center shadow-md border-2 border-white">
                {currentUser?.avatar || 'BS'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-xl bg-[#3E674B] text-white flex items-center justify-center border-2 border-white shadow-xs">
                <Stethoscope className="w-4 h-4" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="font-lexend font-bold text-2xl sm:text-3xl text-[#1E1B17]">
                  {nome}
                </h1>
                <span className="text-xs font-lexend font-bold px-3 py-1 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/40">
                  {titulacao.split('·')[0].trim()}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#554E45] font-medium flex flex-wrap items-center gap-2">
                <span>{registroProfissional}</span>
                <span>&bull;</span>
                <span>{anosExperiencia} anos de experiência clínica</span>
                <span>&bull;</span>
                <span className="text-[#3E674B] font-semibold">{clinica}</span>
              </p>
              <p className="text-xs text-[#727971] mt-1.5 line-clamp-1 italic">
                Abordagem: {linhaAbordagem}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
            <button
              onClick={() => setActiveTab('credenciais')}
              className="px-4 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#2E2820] hover:bg-[#F2EFEB] transition-all cursor-pointer shadow-xs"
            >
              Editar Credenciais
            </button>
            <button
              onClick={() => setActiveTab('historico')}
              className="px-4 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-semibold hover:bg-[#34573F] transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Ver Pacientes ({aggregateStats.totalPatients})</span>
            </button>
          </div>
        </div>

        {/* 4 Clinical Practice KPIs Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[#E8E1DA]">
          <div className="p-3.5 rounded-2xl bg-[#F2EFEB]">
            <span className="text-[11px] text-[#727971] block font-lexend">Pacientes em Acompanhamento</span>
            <strong className="font-lexend font-bold text-2xl text-[#1E1B17]">
              {aggregateStats.totalPatients} ativos
            </strong>
            <span className="text-[10px] text-[#3E674B] block font-semibold mt-0.5">
              100% com telemetria ativa
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F2EFEB]">
            <span className="text-[11px] text-[#727971] block font-lexend">Sessões Realizadas</span>
            <strong className="font-lexend font-bold text-2xl text-[#21432D]">
              {aggregateStats.totalSessions}
            </strong>
            <span className="text-[10px] text-[#727971] block mt-0.5">
              Protocolos NMT validados
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F2EFEB]">
            <span className="text-[11px] text-[#727971] block font-lexend">Redução Média de Latência</span>
            <strong className="font-lexend font-bold text-2xl text-[#3E674B]">
              -{aggregateStats.avgReduction}%
            </strong>
            <span className="text-[10px] text-[#3E674B] block font-semibold mt-0.5">
              Ganhos neuromotores rápidos
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F2EFEB]">
            <span className="text-[11px] text-[#727971] block font-lexend">Aderência Semanal Média</span>
            <strong className="font-lexend font-bold text-2xl text-[#126397]">
              {aggregateStats.avgAdherence}
            </strong>
            <span className="text-[10px] text-[#126397] block font-semibold mt-0.5">
              Engajamento familiar alto
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#F2EFEB] rounded-2xl border border-[#E0D9D1] mb-6 max-w-xl">
        <button
          onClick={() => setActiveTab('historico')}
          className={`py-2 px-4 rounded-xl text-xs font-lexend font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'historico'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Histórico Consolidado de Pacientes</span>
        </button>

        <button
          onClick={() => setActiveTab('credenciais')}
          className={`py-2 px-4 rounded-xl text-xs font-lexend font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'credenciais'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Credenciais &amp; Dados</span>
        </button>

        <button
          onClick={() => setActiveTab('especialidades')}
          className={`py-2 px-4 rounded-xl text-xs font-lexend font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'especialidades'
              ? 'bg-[#3E674B] text-white shadow-sm'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Especialidades &amp; Certificações</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: HISTÓRICO CONSOLIDADO DE PACIENTES SOB SEUS CUIDADOS */}
      {/* ========================================================= */}
      {activeTab === 'historico' && (
        <div className="space-y-5">
          {/* Filter Bar & Search */}
          <div className="bg-[#FAF5EE] rounded-2xl p-4 border border-[#E8E1DA] flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#727971] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar paciente, prontuário ou diagnóstico..."
                className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson focus:outline-none focus:border-[#3E674B]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
              <button
                onClick={() => setSelectedFilter('todos')}
                className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all cursor-pointer ${
                  selectedFilter === 'todos'
                    ? 'bg-[#3E674B] text-white'
                    : 'bg-white text-[#554E45] border border-[#D8CEBF] hover:bg-[#F2EFEB]'
                }`}
              >
                Todos ({cohortPatients.length})
              </button>
              <button
                onClick={() => setSelectedFilter('nivel_2')}
                className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all cursor-pointer ${
                  selectedFilter === 'nivel_2'
                    ? 'bg-[#3E674B] text-white'
                    : 'bg-white text-[#554E45] border border-[#D8CEBF] hover:bg-[#F2EFEB]'
                }`}
              >
                Nível 2 (Moderado)
              </button>
              <button
                onClick={() => setSelectedFilter('nivel_1')}
                className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all cursor-pointer ${
                  selectedFilter === 'nivel_1'
                    ? 'bg-[#3E674B] text-white'
                    : 'bg-white text-[#554E45] border border-[#D8CEBF] hover:bg-[#F2EFEB]'
                }`}
              >
                Nível 1 (Leve)
              </button>
              <button
                onClick={() => setSelectedFilter('nivel_3')}
                className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all cursor-pointer ${
                  selectedFilter === 'nivel_3'
                    ? 'bg-[#3E674B] text-white'
                    : 'bg-white text-[#554E45] border border-[#D8CEBF] hover:bg-[#F2EFEB]'
                }`}
              >
                Nível 3 (Basal)
              </button>
            </div>
          </div>

          {/* Patient Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPatients.map((patient) => {
              const history = patientHistoricalLatency[patient.id] || [];
              const sessionCount = history.length;
              const latestSession = history[sessionCount - 1];
              const basalSession = history[0];
              const currentLatency = latestSession?.latencia_media_ms || 440;
              const basalLatency = basalSession?.latencia_media_ms || 820;
              const reductionPct = latestSession?.reducao_percentual || 46.3;
              const syncScore = latestSession?.sincronia_ritmica_pct || 86;

              return (
                <div
                  key={patient.id}
                  className="bg-[#FAF5EE] rounded-[2rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between transition-all hover:border-[#7CA787]"
                >
                  <div>
                    {/* Header info */}
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E8E1DA] mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#E2F1E6] text-[#21432D] font-lexend font-bold text-base flex items-center justify-center border border-[#7CA787]/30">
                          {patient.nome
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                        <div>
                          <h3 className="font-lexend font-bold text-base text-[#1E1B17]">
                            {patient.nome}
                          </h3>
                          <p className="text-xs text-[#635F59]">
                            {patient.idade} anos &bull; Prontuário:{' '}
                            <span className="font-mono text-[#1E1B17] font-semibold">{patient.prontuario}</span>
                          </p>
                        </div>
                      </div>

                      <span className="text-[11px] font-lexend font-semibold px-2.5 py-1 rounded-full bg-[#EAE4DC] text-[#414942]">
                        {patient.nivel_suporte}
                      </span>
                    </div>

                    {/* Diagnosis & Active Protocol */}
                    <div className="space-y-1.5 mb-4 text-xs">
                      <div>
                        <span className="text-[#727971] block">Diagnóstico de Base:</span>
                        <strong className="text-[#1E1B17] font-medium">{patient.diagnostico_base}</strong>
                      </div>
                      <div>
                        <span className="text-[#727971] block">Protocolo Ativo:</span>
                        <span className="text-[#21432D] font-semibold">{patient.protocolo_ativo}</span>
                      </div>
                      <div>
                        <span className="text-[#727971] block">Perfil Sensorial:</span>
                        <span className="text-[#554E45] line-clamp-1">{patient.perfil_sensorial}</span>
                      </div>
                    </div>

                    {/* Progress Metrics Grid */}
                    <div className="grid grid-cols-3 gap-2 p-3 bg-[#F2EFEB] rounded-2xl mb-4 text-center">
                      <div>
                        <span className="text-[10px] text-[#727971] block font-lexend">Latência Basal</span>
                        <span className="font-lexend font-bold text-sm text-[#1E1B17]">
                          {basalLatency} ms
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#727971] block font-lexend">Latência Atual</span>
                        <span className="font-lexend font-bold text-sm text-[#3E674B]">
                          {currentLatency} ms
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#727971] block font-lexend">Ganho / Redução</span>
                        <span className="font-lexend font-bold text-sm text-[#21432D]">
                          -{reductionPct}%
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar of Latency Reduction */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-[11px] text-[#727971] mb-1 font-lexend">
                        <span>Progresso de Redução</span>
                        <span className="font-semibold text-[#3E674B]">{reductionPct}% da meta</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E0D9D1] overflow-hidden">
                        <div
                          className="h-full bg-[#3E674B] rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, reductionPct * 1.8)}%` }}
                        />
                      </div>
                    </div>

                    {/* Latest Milestone Info */}
                    <div className="p-3 rounded-xl bg-white border border-[#E8E1DA] text-xs text-[#554E45] mb-4">
                      <span className="text-[10px] text-[#3E674B] font-bold block mb-0.5 flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        Última Sessão (#{sessionCount} · {latestSession?.data_completa || 'Recente'}):
                      </span>
                      <p className="line-clamp-2 text-[11px] leading-relaxed">
                        {latestSession?.observacao_clinica || 'Sessão concluída com boa resposta à ancoragem melódica.'}
                      </p>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-3 border-t border-[#E8E1DA] flex flex-wrap items-center justify-between gap-2">
                    <button
                      onClick={() => handleDownloadPatientPdf(patient)}
                      disabled={downloadingPatientId === patient.id}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#D8CEBF] text-[11px] font-lexend font-semibold text-[#2E2820] hover:bg-[#F2EFEB] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      title="Baixar Laudo Estruturado em PDF deste paciente"
                    >
                      <FileDown className="w-3.5 h-3.5 text-[#3E674B]" />
                      <span>{downloadingPatientId === patient.id ? 'Gerando...' : 'Laudo PDF'}</span>
                    </button>

                    <button
                      onClick={() => handleSelectPatientAndGo(patient)}
                      className="px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      title="Carregar paciente e abrir o Painel Clínico"
                    >
                      <span>Abrir no Painel Clínico</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#A5D1AF]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: CREDENCIAIS & DADOS PROFISSIONAIS (EDITÁVEIS)        */}
      {/* ========================================================= */}
      {activeTab === 'credenciais' && (
        <form onSubmit={handleSaveCredentials} className="space-y-6">
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 sm:p-8 border border-[#E8E1DA] tactile-card">
            <h2 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#3E674B]" />
              Credenciais Oficiais e Identificação Clínica
            </h2>
            <p className="text-xs text-[#635F59] mb-6">
              Estas informações são utilizadas na emissão e assinatura digital de Laudos Clínicos Estruturados em conformidade com o NMT e LGPD.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Nome Completo
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Registro Profissional (CRMT / Crefito / CRM)
                </label>
                <input
                  type="text"
                  value={registroProfissional}
                  onChange={(e) => setRegistroProfissional(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Titulação / Cargo Profissional
                </label>
                <input
                  type="text"
                  value={titulacao}
                  onChange={(e) => setTitulacao(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Anos de Prática Clínica NMT
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={anosExperiencia}
                  onChange={(e) => setAnosExperiencia(parseInt(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  E-mail Institucional
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Telefone / Ramal da Clínica
                </label>
                <input
                  type="text"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                Clínica / Instituição de Atendimento
              </label>
              <input
                type="text"
                value={clinica}
                onChange={(e) => setClinica(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
              />
            </div>

            <div className="mb-4">
              <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                Linha de Abordagem Clínica
              </label>
              <input
                type="text"
                value={linhaAbordagem}
                onChange={(e) => setLinhaAbordagem(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
              />
            </div>

            <div className="mb-6">
              <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                Biografia e Apresentação para Famílias &amp; Prontuário
              </label>
              <textarea
                rows={4}
                value={biografia}
                onChange={(e) => setBiografia(e.target.value)}
                className="w-full p-3.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B] leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E1DA]">
              <button
                type="button"
                onClick={() => setActiveView('clinical')}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#F2EFEB] transition-all cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-bold hover:bg-[#34573F] transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Save className="w-4 h-4" />
                <span>Salvar Credenciais</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ========================================================= */}
      {/* TAB 3: ESPECIALIDADES & CERTIFICAÇÕES                      */}
      {/* ========================================================= */}
      {activeTab === 'especialidades' && (
        <div className="space-y-6">
          {/* Especialidades */}
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 sm:p-8 border border-[#E8E1DA] tactile-card">
            <h2 className="font-lexend font-bold text-lg text-[#1E1B17] mb-1 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#3E674B]" />
              Especialidades Clínicas Ativas
            </h2>
            <p className="text-xs text-[#635F59] mb-4">
              Defina as áreas de expertise clínica para vinculação nos relatórios e prontuários.
            </p>

            {/* List of active specialty pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              {especialidades.map((esp) => (
                <span
                  key={esp}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-[#D8CEBF] text-xs text-[#1E1B17] font-medium shadow-xs"
                >
                  <span className="w-2 h-2 rounded-full bg-[#3E674B]" />
                  <span>{esp}</span>
                  <button
                    onClick={() => handleRemoveSpecialty(esp)}
                    className="w-4 h-4 rounded-full hover:bg-rose-100 hover:text-rose-700 text-[#727971] flex items-center justify-center transition-colors cursor-pointer"
                    title={`Remover especialidade ${esp}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Add new specialty input */}
            <div className="flex items-center gap-2 max-w-md">
              <input
                type="text"
                value={newSpecialtyInput}
                onChange={(e) => setNewSpecialtyInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSpecialty())}
                placeholder="Ex.: Reabilitação Cognitiva Rítmica..."
                className="flex-1 px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson focus:outline-none focus:border-[#3E674B]"
              />
              <button
                type="button"
                onClick={handleAddSpecialty}
                className="px-4 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-semibold hover:bg-[#34573F] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar</span>
              </button>
            </div>
          </div>

          {/* Certificações Internacionais */}
          <div className="bg-[#FAF5EE] rounded-[2rem] p-6 sm:p-8 border border-[#E8E1DA] tactile-card">
            <h2 className="font-lexend font-bold text-lg text-[#1E1B17] mb-1 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#3E674B]" />
              Certificações &amp; Titulações Internacionais
            </h2>
            <p className="text-xs text-[#635F59] mb-4">
              Membros, fellowships e títulos validados por sociedades científicas de musicoterapia.
            </p>

            <div className="space-y-2.5 mb-6">
              {certificacoes.map((cert) => (
                <div
                  key={cert}
                  className="p-3 rounded-xl bg-white border border-[#E8E1DA] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#3E674B] shrink-0" />
                    <span className="font-lexend font-medium text-[#1E1B17]">{cert}</span>
                  </div>
                  <button
                    onClick={() => handleRemoveCertification(cert)}
                    className="text-[#727971] hover:text-rose-700 transition-colors cursor-pointer"
                    title={`Remover certificação ${cert}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add new certification input */}
            <div className="flex items-center gap-2 max-w-md">
              <input
                type="text"
                value={newCertInput}
                onChange={(e) => setNewCertInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCertification())}
                placeholder="Ex.: Certificação Internacional WFMT..."
                className="flex-1 px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson focus:outline-none focus:border-[#3E674B]"
              />
              <button
                type="button"
                onClick={handleAddCertification}
                className="px-4 py-2 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-semibold hover:bg-[#34573F] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
