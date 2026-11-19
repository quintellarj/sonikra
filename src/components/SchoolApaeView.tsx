import React, { useState, useRef, useEffect } from 'react';
import {
  School,
  Users,
  AlertTriangle,
  Play,
  Pause,
  CheckCircle2,
  TrendingDown,
  FileText,
  ShieldCheck,
  Calendar,
  Clock,
  Sparkles,
  Headphones,
  Printer,
  ChevronRight,
  BarChart2,
  Layers,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { useClinical } from '../context/ClinicalContext.tsx';
import {
  DEFAULT_SCHOOL_STUDENT,
  CLASSROOM_TRACKS,
  DEFAULT_INSTITUTIONAL_METRICS,
  ClassroomAudioTrack,
} from '../data/familyAndInstitutionalData.ts';
import { soundEngine } from '../audio/soundEngine.ts';

export const SchoolApaeView: React.FC = () => {
  const { setActiveView } = useClinical();
  const [activeSubTab, setActiveSubTab] = useState<'professor_apoio' | 'dashboard_apae'>('professor_apoio');

  // Estado do Player de Trilhas de Sala de Aula
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const trackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const toggleClassroomTrack = (track: ClassroomAudioTrack) => {
    if (playingTrackId === track.id) {
      if (trackTimerRef.current) clearInterval(trackTimerRef.current);
      trackTimerRef.current = null;
      setPlayingTrackId(null);
    } else {
      setPlayingTrackId(track.id);
      // Toca primeiro tom
      soundEngine.playPad(0, track.timbre);
      const intervalMs = (60 / track.bpm) * 1000;
      let padIdx = 0;
      trackTimerRef.current = setInterval(() => {
        padIdx = (padIdx + 1) % 4;
        soundEngine.playPad(padIdx, track.timbre);
      }, intervalMs);
    }
  };

  useEffect(() => {
    return () => {
      if (trackTimerRef.current) clearInterval(trackTimerRef.current);
    };
  }, []);

  const student = DEFAULT_SCHOOL_STUDENT;
  const metrics = DEFAULT_INSTITUTIONAL_METRICS;

  return (
    <div className="min-h-screen bg-[#FFF8F1] flex flex-col items-center p-3 sm:p-6 font-atkinson">
      <div className="w-full max-w-5xl flex flex-col gap-5">
        
        {/* ================= 1. CABEÇALHO DO MÓDULO ESCOLAR & APAE ================= */}
        <div className="bg-[#FAF5EE] rounded-3xl p-5 sm:p-6 border border-[#E8E1DA] tactile-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-13 h-13 rounded-2xl bg-[#E2F1E6] text-[#21432D] flex items-center justify-center font-bold text-xl shadow-inner">
              <School className="w-7 h-7 text-[#3E674B]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-lexend font-bold text-xl sm:text-2xl text-[#1E1B17]">
                  Módulo Escolar &amp; APAE
                </h1>
                <span className="text-[10px] font-lexend font-bold px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30">
                  Educação Especial Inclusiva
                </span>
              </div>
              <p className="text-xs text-[#635F59] mt-0.5">
                Ponte clínica-pedagógica para mediadores, professores de AEE e coordenações institucionais.
              </p>
            </div>
          </div>

          {/* Abas Alternadoras */}
          <div className="flex items-center gap-1.5 bg-[#F2EFEB] p-1.5 rounded-2xl border border-[#E0D9D1]">
            <button
              onClick={() => setActiveSubTab('professor_apoio')}
              className={`px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
                activeSubTab === 'professor_apoio'
                  ? 'bg-white text-[#1E1B17] shadow-sm border border-[#D8CEBF]'
                  : 'text-[#635F59] hover:bg-white/60'
              }`}
            >
              👩‍🏫 Painel do Professor de Apoio
            </button>
            <button
              onClick={() => setActiveSubTab('dashboard_apae')}
              className={`px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
                activeSubTab === 'dashboard_apae'
                  ? 'bg-white text-[#1E1B17] shadow-sm border border-[#D8CEBF]'
                  : 'text-[#635F59] hover:bg-white/60'
              }`}
            >
              🏛️ Dashboard Institucional APAE
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* SUB-ABA 1: PAINEL DO PROFESSOR DE APOIO (AEE / SALA DE RECURSOS) */}
        {/* =================================================================== */}
        {activeSubTab === 'professor_apoio' && (
          <div className="flex flex-col gap-5 animate-fade-in">
            {/* Card do Aluno Vinculado com Consentimento LGPD */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E1DA] mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#E4F1FA] text-[#126397] flex items-center justify-center font-bold text-sm font-lexend">
                    LM
                  </div>
                  <div>
                    <h2 className="font-lexend font-bold text-base text-[#1E1B17]">
                      {student.nome}
                    </h2>
                    <p className="text-xs text-[#727971]">
                      {student.turma} • {student.escolaNome}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-300 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                    Consentimento dos Pais Ativo (LGPD Art. 14)
                  </span>
                </div>
              </div>

              {/* Alerta Clínico do Dia Compartilhado pela Terapeuta */}
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 mb-4 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-5 h-5 text-amber-900" />
                  </div>
                  <div>
                    <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-amber-900 bg-amber-200 px-2 py-0.5 rounded-full">
                      Alerta Clínico de Hoje ({student.alertaClinicoDoDia.data})
                    </span>
                    <h3 className="font-lexend font-bold text-sm text-amber-950 mt-1">
                      {student.alertaClinicoDoDia.mensagem}
                    </h3>
                    <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                      💡 <strong>Recomendação Pedagógica:</strong>{' '}
                      {student.alertaClinicoDoDia.sugestaoPedagogica}
                    </p>
                  </div>
                </div>
              </div>

              {/* Regras Sensoriais de Sala de Aula */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-white border border-[#E8E1DA] text-xs">
                  <span className="text-[10px] text-[#727971] block font-semibold">Teto Sonoro Seguro</span>
                  <strong className="text-sm text-[#1E1B17] font-lexend">
                    Máximo {student.regrasSensoriaisSala.volumeMaximoDba} dBA
                  </strong>
                  <p className="text-[11px] text-[#635F59] mt-0.5">Evitar frequências &gt;4.5kHz</p>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-[#E8E1DA] text-xs">
                  <span className="text-[10px] text-[#727971] block font-semibold">Local da Carteira</span>
                  <strong className="text-xs text-[#1E1B17] font-lexend block">
                    {student.regrasSensoriaisSala.posicionamentoCarteira}
                  </strong>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-[#E8E1DA] text-xs">
                  <span className="text-[10px] text-[#727971] block font-semibold">Sinalizador de Sobrecarga</span>
                  <strong className="text-xs text-[#93000A] font-lexend block">
                    {student.regrasSensoriaisSala.sinalizadorCansaco}
                  </strong>
                </div>
              </div>
            </div>

            {/* Biblioteca de 5 Trilhas para Sala de Aula */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-lexend font-bold text-base text-[#1E1B17]">
                    Biblioteca de Trilhas Acústicas para a Sala de Aula
                  </h2>
                  <p className="text-xs text-[#635F59]">
                    Reproduza diretamente no computador da sala ou nos fones de ouvido do aluno.
                  </p>
                </div>
                <span className="text-xs font-lexend font-bold text-[#3E674B] bg-[#E2F1E6] px-2.5 py-1 rounded-full">
                  5 Trilhas Calibradas
                </span>
              </div>

              <div className="space-y-3">
                {CLASSROOM_TRACKS.map((track) => {
                  const isPlaying = playingTrackId === track.id;
                  return (
                    <div
                      key={track.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isPlaying
                          ? 'bg-[#EAF3EC] border-[#7CA787] shadow-sm ring-1 ring-[#7CA787]'
                          : 'bg-white border-[#E8E1DA] hover:border-[#D8CEBF]'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <strong className="font-lexend text-sm text-[#1E1B17]">
                            {track.titulo}
                          </strong>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#FAF3EB] text-[#635F59] font-bold">
                            {track.bpm} BPM • {track.duracaoMin} min
                          </span>
                        </div>
                        <p className="text-xs text-[#554E45] mb-1">
                          {track.descricao}
                        </p>
                        <div className="text-[11px] text-[#21432D] font-semibold">
                          🎯 <strong>Benefício Escolar:</strong> {track.beneficioEscolar}
                        </div>
                      </div>

                      <button
                        onClick={() => toggleClassroomTrack(track)}
                        className={`px-4 py-2.5 rounded-xl font-lexend font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 transition-all ${
                          isPlaying
                            ? 'bg-rose-600 text-white hover:bg-rose-700 animate-pulse'
                            : 'bg-[#3E674B] text-white hover:bg-[#34573F]'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-white" />
                            <span>Pausar Trilha</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-white" />
                            <span>Tocar na Sala</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* SUB-ABA 2: DASHBOARD INSTITUCIONAL APAE (COORDENADORES & FINANCIADORES) */}
        {/* =================================================================== */}
        {activeSubTab === 'dashboard_apae' && (
          <div className="flex flex-col gap-5 animate-fade-in">
            {/* Visão Geral da População Atendida */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E1DA] mb-4">
                <div>
                  <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#126397] bg-[#E4F1FA] px-2.5 py-0.5 rounded-full">
                    Visão Geral Anonimizada da População
                  </span>
                  <h2 className="font-lexend font-bold text-lg text-[#1E1B17] mt-1">
                    {metrics.instituicaoNome}
                  </h2>
                  <p className="text-xs text-[#727971]">{metrics.municipio}</p>
                </div>

                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] text-xs font-lexend font-semibold hover:bg-white transition-all flex items-center gap-1.5 shadow-xs self-start sm:self-auto"
                >
                  <Printer className="w-3.5 h-3.5 text-[#3E674B]" />
                  <span>Relatório para Financiadores</span>
                </button>
              </div>

              {/* 4 Cards Principais de Indicadores */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                <div className="p-3.5 rounded-2xl bg-white border border-[#E8E1DA] text-center">
                  <span className="text-[11px] text-[#727971] block font-semibold">Alunos em NMT</span>
                  <strong className="font-lexend font-bold text-2xl text-[#1E1B17]">
                    {metrics.totalAlunosNMT}
                  </strong>
                  <span className="text-[10px] text-emerald-700 block mt-0.5">100% ativos</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#E8E1DA] text-center">
                  <span className="text-[11px] text-[#727971] block font-semibold">Aderência Média</span>
                  <strong className="font-lexend font-bold text-2xl text-[#21432D]">
                    {metrics.aderenciaMediaGeral}%
                  </strong>
                  <span className="text-[10px] text-[#3E674B] block mt-0.5">Meta: &gt;90%</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#E8E1DA] text-center">
                  <span className="text-[11px] text-[#727971] block font-semibold">Sessões / Mês</span>
                  <strong className="font-lexend font-bold text-2xl text-[#126397]">
                    {metrics.sessoesRealizadasMes}
                  </strong>
                  <span className="text-[10px] text-[#126397] block mt-0.5">Telemetria contínua</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#E8E1DA] text-center">
                  <span className="text-[11px] text-[#727971] block font-semibold">Queda de Crises</span>
                  <strong className="font-lexend font-bold text-2xl text-[#665493]">
                    -{metrics.indicadoresImpacto.reducaoCrisesEscolares}%
                  </strong>
                  <span className="text-[10px] text-[#665493] block mt-0.5">Em sala de aula</span>
                </div>
              </div>

              {/* Distribuição dos Níveis de Suporte */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA]">
                  <h3 className="font-lexend font-bold text-xs text-[#1E1B17] mb-2.5 flex items-center justify-between">
                    <span>Distribuição por Nível de Suporte (TEA):</span>
                    <span className="text-[10px] text-[#727971]">{metrics.totalAlunosNMT} total</span>
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>Nível 1 (Leve)</span>
                        <strong className="text-[#3E674B]">{metrics.distribuicaoNivelSuporte.nivel1} alunos (21%)</strong>
                      </div>
                      <div className="w-full h-2 bg-[#F2EFEB] rounded-full overflow-hidden">
                        <div className="h-full bg-[#7CA787]" style={{ width: '21%' }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>Nível 2 (Moderado)</span>
                        <strong className="text-[#126397]">{metrics.distribuicaoNivelSuporte.nivel2} alunos (45%)</strong>
                      </div>
                      <div className="w-full h-2 bg-[#F2EFEB] rounded-full overflow-hidden">
                        <div className="h-full bg-[#126397]" style={{ width: '45%' }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>Nível 3 (Basal / Alta Complexidade)</span>
                        <strong className="text-[#665493]">{metrics.distribuicaoNivelSuporte.nivel3} alunos (34%)</strong>
                      </div>
                      <div className="w-full h-2 bg-[#F2EFEB] rounded-full overflow-hidden">
                        <div className="h-full bg-[#665493]" style={{ width: '34%' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA]">
                  <h3 className="font-lexend font-bold text-xs text-[#1E1B17] mb-2.5">
                    Diagnósticos Atendidos:
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#E2F1E6]/50 border border-[#7CA787]/30">
                      <span className="text-[10px] text-[#727971] block">Transtorno do Espectro Autista</span>
                      <strong className="text-base text-[#21432D] font-lexend">{metrics.distribuicaoDiagnosticos.tea}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#E4F1FA]/50 border border-[#6CACE4]/30">
                      <span className="text-[10px] text-[#727971] block">Paralisia Cerebral</span>
                      <strong className="text-base text-[#126397] font-lexend">{metrics.distribuicaoDiagnosticos.paralisiaCerebral}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FDF4E5]/50 border border-[#E2A752]/30">
                      <span className="text-[10px] text-[#727971] block">Síndrome de Down</span>
                      <strong className="text-base text-[#6C4B18] font-lexend">{metrics.distribuicaoDiagnosticos.sindromeDown}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#EEE8F9]/50 border border-[#B4A0E5]/30">
                      <span className="text-[10px] text-[#727971] block">TDAH &amp; Outros</span>
                      <strong className="text-base text-[#523E7E] font-lexend">{metrics.distribuicaoDiagnosticos.tdaheOutros}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Gráfico da Tendência Populacional de Latência Motora */}
              <div className="p-4 rounded-2xl bg-white border border-[#E8E1DA]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-lexend font-bold text-xs text-[#1E1B17]">
                      Curva Populacional: Redução de Latência Motora (8 Semanas)
                    </h3>
                    <p className="text-[11px] text-[#727971]">
                      Média geral de resposta ao estímulo sonoro de 460ms para 362ms (-21.3%)
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                    Ganho Motor: +27%
                  </span>
                </div>

                <div className="w-full h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={metrics.latenciaMediaHistorica}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F0ECE6" />
                      <XAxis dataKey="semana" tick={{ fontSize: 11, fill: '#727971' }} />
                      <YAxis domain={[340, 480]} tick={{ fontSize: 11, fill: '#727971' }} unit="ms" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FAF5EE',
                          borderColor: '#E8E1DA',
                          borderRadius: '12px',
                          fontSize: '11px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="latenciaMediaMs"
                        stroke="#3E674B"
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#3E674B' }}
                        name="Latência Média Populacional (ms)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Relatório Sintético para Financiadores / Convênios */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <h3 className="font-lexend font-bold text-sm text-[#1E1B17] mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#3E674B]" />
                <span>Impacto Social e Clínico para Prestação de Contas (Convênios / SUS / FNAS)</span>
              </h3>
              <p className="text-xs text-[#554E45] leading-relaxed mb-3">
                O programa de Musicoterapia Neurológica (NMT) com o ecossistema Resonare comprovou
                redução substancial de 42% nas crises de desregulação sensorial em sala de aula,
                viabilizando a prontidão pedagógica de 31 alunos que avançaram na etapa de letramento e
                habilidades de socialização com pares típicos.
              </p>
              <div className="text-[11px] text-[#727971] flex items-center gap-2">
                <span>Relatório Auditado por: <strong>Dra. Gabriela Vasconcelos (RT CRMT 0842)</strong></span>
                <span>• Hash Verificador: <span className="font-mono text-[#3E674B]">NMT-APAE-2026-BR</span></span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
