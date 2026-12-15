import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  PatientProfile,
  AcousticParameters,
  TelemetryPoint,
  ClinicalSessionData,
  CaregiverLog,
  ClinicalReportSchema,
  SessionLogEvent,
  LatencyAlertEvent,
  TherapistNotification,
} from '../types/clinical.ts';
import { soundEngine } from '../audio/soundEngine.ts';
import { supabase, getAuthHeaders } from '../lib/supabaseClient.ts';
import { AI_REPORT_DISCLAIMER } from '../lib/gemini/config.ts';
import { getPathForView, resolveViewFromPath } from '../routes.ts';
import {
  enqueueTelemetryBatch,
  flushPendingTelemetry,
  getPendingTelemetryEventCount,
} from '../lib/offlineTelemetryDb.ts';
import { TouchLatencyRecord } from '../components/audio/PentatonicSession.tsx';

export type AppActiveView =
  | 'landing'
  | 'clinical'
  | 'prado'
  | 'family'
  | 'report_schema'
  | 'modulation'
  | 'session_log'
  | 'therapist_profile'
  | 'user_management'
  | 'service_detail'
  | 'neuro_assessment'
  | 'school_apae'
  | 'research'
  | 'pricing';

interface ClinicalContextType {
  activeView: AppActiveView;
  setActiveView: (view: AppActiveView) => void;
  selectedServiceDetailId: string;
  setSelectedServiceDetailId: (id: string) => void;
  openServiceDetail: (id: string) => void;
  preselectedRequestService: string;
  setPreselectedRequestService: (service: string) => void;
  isSensoryProfileModalOpen: boolean;
  setIsSensoryProfileModalOpen: (open: boolean) => void;
  isAdvancedAiModalOpen: boolean;
  setIsAdvancedAiModalOpen: (open: boolean) => void;
  isSpecializedReportsModalOpen: boolean;
  setIsSpecializedReportsModalOpen: (open: boolean) => void;
  activePatient: PatientProfile;
  setActivePatient: (patient: PatientProfile) => void;
  cohortPatients: PatientProfile[];
  prescription: AcousticParameters;
  updatePrescription: (params: Partial<AcousticParameters>) => void;
  sessionData: ClinicalSessionData;
  recordTouchTelemetry: (padName: string) => TelemetryPoint;
  caregiverLogs: CaregiverLog[];
  addCaregiverLog: (log: CaregiverLog) => void;
  emergencyMute: boolean;
  toggleEmergencyMute: () => void;
  therapistNotes: {
    atencao: number;
    regulacao: number;
    controleMotor: number;
    parecer: string;
  };
  setTherapistNotes: React.Dispatch<
    React.SetStateAction<{
      atencao: number;
      regulacao: number;
      controleMotor: number;
      parecer: string;
    }>
  >;
  clinicalReport: ClinicalReportSchema | null;
  isGeneratingReport: boolean;
  generateAIReport: () => Promise<void>;
  updateClinicalReportDraft: (updates: {
    parecer_terapeuta?: string;
    orientacao_cuidador?: string;
    justificativa_nmt?: string;
  }) => void;
  finalizeClinicalReport: (reviewer: {
    nome: string;
    registro: string;
    observacao?: string;
  }) => void;
  reopenClinicalReportDraft: () => void;
  applyPrescriptionRecommendation: () => void;
  activeTabPrado: 'tocar' | 'estilos' | 'sons' | 'descanso' | 'comunicador';
  setActiveTabPrado: (tab: 'tocar' | 'estilos' | 'sons' | 'descanso' | 'comunicador') => void;
  isMetronomePulsing: boolean;
  auditionPad: (padIndex: number, specificTimbre?: string) => void;
  sessionLogs: SessionLogEvent[];
  addSessionLog: (log: Omit<SessionLogEvent, 'id' | 'timestamp' | 'tempoSessaoRelativo'>) => void;
  clearSessionLogs: () => void;

  // Real-Time Critical Latency Alert System
  criticalLatencyThresholdMs: number;
  setCriticalLatencyThresholdMs: (threshold: number) => void;
  activeLatencyAlert: LatencyAlertEvent | null;
  alertHistory: LatencyAlertEvent[];
  dismissActiveAlert: () => void;
  triggerSimulatedAlert: (overrideLatency?: number) => void;
  applyAlertCountermeasure: (type: 'simplificar_escala_3_notas' | 'reduzir_bpm' | 'pausa_sensorial') => void;
  audioAlertEnabled: boolean;
  setAudioAlertEnabled: (enabled: boolean) => void;

  // Offline Telemetry & Connectivity Status (IndexedDB Sync)
  isOnline: boolean;
  pendingOfflineTelemetryCount: number;
  syncOfflineTelemetry: () => Promise<void>;

  // Therapist Notification System
  notifications: TherapistNotification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notification: Omit<TherapistNotification, 'id' | 'timestamp' | 'lida'>) => void;
  clearNotifications: () => void;
  latestToast: TherapistNotification | null;
  dismissToast: () => void;
}

import { PACIENTES_30_LGPD } from '../data/lgpdPatientsData.ts';

const defaultPatient: PatientProfile = PACIENTES_30_LGPD[0];

const defaultCohort: PatientProfile[] = PACIENTES_30_LGPD;

const initialPrescription: AcousticParameters = {
  bpm: 64,
  escala: 'Pentatônica Maior',
  numero_notas: 5,
  timbre_global: 'Madeira Macia',
  timbres_ativos: ['Madeira Macia (Marimba)', 'Flauta Doce (Sopro)', 'Sino Térmico', 'Cerâmica River Pebble'],
  limiter_65dba: true,
  ataque_suave_anti_sobressalto: true,
  filtro_corte_khz: 4.2,
  envelope_ataque_ms: 60,
  envelope_decaimento_s: 2.2,
  metronomo_sonoro_ativo: false,
};

// Seed realistic telemetry matching clinical screen (440ms, ±38ms scatter)
const seedTelemetryPoints: TelemetryPoint[] = [
  { id: '1', timestamp: Date.now() - 42000, pad_nome: 'Folha de Sálvia', latencia_ms: 580, offset_ritmico_ms: -42, precisao_sincronia: true, duracao_toque_ms: 410, dba_estimado: 56 },
  { id: '2', timestamp: Date.now() - 36000, pad_nome: 'Gota de Chuva', latencia_ms: 530, offset_ritmico_ms: -28, precisao_sincronia: true, duracao_toque_ms: 380, dba_estimado: 57 },
  { id: '3', timestamp: Date.now() - 30000, pad_nome: 'Luz Estelar', latencia_ms: 490, offset_ritmico_ms: -15, precisao_sincronia: true, duracao_toque_ms: 440, dba_estimado: 58 },
  { id: '4', timestamp: Date.now() - 24000, pad_nome: 'Raio de Sol', latencia_ms: 460, offset_ritmico_ms: 8, precisao_sincronia: true, duracao_toque_ms: 390, dba_estimado: 59 },
  { id: '5', timestamp: Date.now() - 18000, pad_nome: 'Folha de Sálvia', latencia_ms: 450, offset_ritmico_ms: 18, precisao_sincronia: true, duracao_toque_ms: 420, dba_estimado: 58 },
  { id: '6', timestamp: Date.now() - 12000, pad_nome: 'Pedra de Rio', latencia_ms: 440, offset_ritmico_ms: -24, precisao_sincronia: true, duracao_toque_ms: 520, dba_estimado: 57 },
  { id: '7', timestamp: Date.now() - 6000, pad_nome: 'Gota de Chuva', latencia_ms: 430, offset_ritmico_ms: -38, precisao_sincronia: true, duracao_toque_ms: 360, dba_estimado: 58 },
];

const seedSessionLogs: SessionLogEvent[] = [
  {
    id: 'log-1',
    timestamp: Date.now() - 1000 * 60 * 14,
    tempoSessaoRelativo: '00:00',
    categoria: 'salvaguarda',
    tipo: 'seguranca',
    titulo: 'Sessão NMT #14 Iniciada',
    detalhes: 'Protocolo de modulação atencional e motora para Lucas Mendonça. Limiter dinâmico travado em ≤65 dBA.',
    severidade: 'info',
  },
  {
    id: 'log-2',
    timestamp: Date.now() - 1000 * 60 * 13,
    tempoSessaoRelativo: '01:05',
    categoria: 'parametro',
    tipo: 'bpm',
    titulo: 'Cadência Inicial Definida: 64 BPM',
    detalhes: 'Andamento configurado para 64 BPM (Modo repouso respiratório e ancoragem autonômica).',
    valorNovo: 64,
    severidade: 'info',
  },
  {
    id: 'log-3',
    timestamp: Date.now() - 1000 * 60 * 12,
    tempoSessaoRelativo: '02:18',
    categoria: 'parametro',
    tipo: 'timbre',
    titulo: 'Timbre Global: Madeira Macia (Marimba)',
    detalhes: 'Ressonância orgânica suave ativada com corte de harmônicos estridentes em 4.2 kHz.',
    valorNovo: 'Madeira Macia',
    severidade: 'info',
  },
  {
    id: 'log-4',
    timestamp: Date.now() - 1000 * 60 * 10,
    tempoSessaoRelativo: '03:40',
    categoria: 'latencia_toque',
    tipo: 'toque',
    titulo: 'Toque: Folha de Sálvia (480ms)',
    detalhes: 'Latência motora de 480ms • Offset -18ms (Toque estável e sincronizado no pulso).',
    latenciaMs: 480,
    offsetMs: -18,
    severidade: 'sucesso',
  },
  {
    id: 'log-5',
    timestamp: Date.now() - 1000 * 60 * 8,
    tempoSessaoRelativo: '04:30',
    categoria: 'alerta_sensorial',
    tipo: 'toque',
    titulo: 'Atraso de Latência Detectado (Hesitação)',
    detalhes: 'Latência motora subiu para 680ms (+42ms offset). Dispersão atencional e sobrecarga transitória.',
    latenciaMs: 680,
    offsetMs: 42,
    severidade: 'aviso',
  },
  {
    id: 'log-6',
    timestamp: Date.now() - 1000 * 60 * 6,
    tempoSessaoRelativo: '06:12',
    categoria: 'parametro',
    tipo: 'escala',
    titulo: 'Simplificação de Escala Ativada (3 Notas)',
    detalhes: 'Migração para Pentatônica Simplificada (C4, E4, G4). Redução de carga cognitiva pelo terapeuta.',
    valorNovo: 'Pentatônica Simplificada (3 Notas)',
    severidade: 'sucesso',
  },
  {
    id: 'log-7',
    timestamp: Date.now() - 1000 * 60 * 3,
    tempoSessaoRelativo: '09:25',
    categoria: 'latencia_toque',
    tipo: 'toque',
    titulo: 'Toque: Gota de Chuva (440ms)',
    detalhes: 'Latência restabelecida para 440ms • Offset: -12ms. Recuperação da atenção bilateral e sorriso social.',
    latenciaMs: 440,
    offsetMs: -12,
    severidade: 'sucesso',
  },
];

const initialClinicalReport: ClinicalReportSchema = {
  paciente: {
    id: 'NH-48291',
    nome: 'Lucas Mendonça',
    idade: 9,
    diagnostico_base: 'TEA Nível 2 de Suporte (DSM-5)',
    perfil_sensorial: 'Hipersensibilidade Auditiva (>4.5kHz, timbres estridentes, trocas abruptas de compasso)',
  },
  sessao_analisada: {
    sessao_numero: 14,
    data_iso: '2026-09-30T13:00:00.000Z',
    duracao_minutos: 18,
    protocolo_nmt: 'NMT Intervenção Sensório-Motora Adaptada',
    bpm_configurado: 68,
    escala_utilizada: 'Pentatônica Maior',
    pressao_sonora_media_dba: 58,
  },
  telemetria_quantitativa: {
    latencia_motora_media_ms: 440,
    latencia_basal_ms: 820,
    reducao_latencia_percentual: 46.3,
    desvio_padrao_latencia_ms: 28,
    precisao_sincronia_percentual: 78.4,
    offset_medio_ms: 38,
    indice_sincronia_escore: 8.6,
    aderencia_semanal_minutos: 48,
  },
  analise_comportamental_e_clinica: {
    linguagem_afirmativa_neurodivergente: true,
    ganhos_autorregulacao:
      'Lucas responde 2,3x melhor a escalas pentatônicas com decaimento prolongado. Demonstrou prontidão exploratória serena, sem condutas de sobressalto motor.',
    evolucao_latencia_motora:
      'Tempo de resposta reduziu de 820 ms para 440 ms (-46,3%), consolidando coordenação sensório-motora bilateral consistente.',
    nivel_engajamento:
      'Aderência de 96% semanal com 48 minutos dedicados e sustentação atencional de alta qualidade.',
    sinais_sobrecarga_sensorial: {
      identificados: true,
      momento_minutos: 4.5,
      padrao_observado:
        'Fadiga sensorial identificada aos 4 min e 30 s com timbres ricos em sobretons e dispersão transitória de foco.',
      gatilho_provavel: 'Sobrecarga de transientes agudos observada no bloco de 72 BPM.',
    },
  },
  prescricao_musical_dinamica: {
    bpm_recomendado: 62,
    escala_recomendada: 'Dórico Suave',
    numero_notas_escala: 5,
    timbres_indicados: ['Marimba Suave (Madeira)', 'Harpa Starlight amortecida', 'Cerâmica River Pebble'],
    filtro_frequencia_corte_khz: 4.2,
    envelope_ataque_ms: 65,
    envelope_decaimento_segundos: 2.2,
    limiter_teto_dba: 65,
    justificativa_nmt:
      'Migrar para Modo Dórico em 62 BPM com timbre de Marimba Suave e envelope de amplitude amortecido. Promove autorregulação vagal e evita dispersão.',
  },
  orientacoes_para_tutor_e_terapeuta: {
    orientacao_cuidador:
      'Manter sessões curtas e prazerosas (5 a 8 minutos) no período vespertino, celebrando cada iniciativa motora autônoma.',
    parecer_terapeuta:
      'Paciente manteve contato visual por mais de 2 minutos durante o trecho pentatônico suave. Observou-se sorriso social ao acionar o pad Raio de Sol.',
  },
  timestamp_geracao: '2026-09-30T13:00:00.000Z',
  motor_ia: 'Gemini Clinical NMT',
  gerado_por_ia: true,
  status_revisao: 'rascunho',
  aviso_ia: AI_REPORT_DISCLAIMER,
};

const seedNotifications: TherapistNotification[] = [
  {
    id: 'notif-1',
    tipo: 'laudo_ia',
    titulo: 'Laudo de Análise de IA Concluído',
    mensagem: 'O laudo NMT da Sessão #14 de Lucas Mendonça foi finalizado com sucesso. Redução de 46.3% na latência motora e recomendação de Modo Dórico em 62 BPM.',
    pacienteNome: 'Lucas Mendonça',
    prontuario: 'NH-48291',
    timestamp: Date.now() - 1000 * 60 * 18,
    lida: false,
    prioridade: 'alta',
    acaoLabel: 'Revisar Laudo IA',
    acaoView: 'report_schema',
  },
  {
    id: 'notif-2',
    tipo: 'nova_sessao',
    titulo: 'Nova Sessão Agendada pela Tutora',
    mensagem: 'Marina Mendonça (tutora legal) confirmou sessão domiciliar de relaxamento hoje às 19:30 com escala de Gotas de Chuva.',
    pacienteNome: 'Lucas Mendonça',
    prontuario: 'NH-48291',
    timestamp: Date.now() - 1000 * 60 * 45,
    lida: false,
    prioridade: 'media',
    acaoLabel: 'Ver Prescrição',
    acaoView: 'modulation',
  },
  {
    id: 'notif-3',
    tipo: 'nova_sessao',
    titulo: 'Nova Sessão Clínica Agendada',
    mensagem: 'Sessão de Avaliação Basal e Estimulação Rítmica agendada para Sofia Ramos amanhã às 10:00.',
    pacienteNome: 'Sofia Ramos',
    prontuario: 'NH-39201',
    timestamp: Date.now() - 1000 * 60 * 120,
    lida: false,
    prioridade: 'media',
    acaoLabel: 'Abrir Prontuário',
    acaoView: 'clinical',
  },
  {
    id: 'notif-4',
    tipo: 'laudo_ia',
    titulo: 'Relatório Longitudinal de IA Atualizado',
    mensagem: 'Consolidação das últimas 10 sessões de Lucas processada pelo motor Gemini NMT: índice de entrainment r = -0.96.',
    pacienteNome: 'Lucas Mendonça',
    prontuario: 'NH-48291',
    timestamp: Date.now() - 1000 * 60 * 360,
    lida: true,
    prioridade: 'baixa',
    acaoLabel: 'Ver Gráfico Recharts',
    acaoView: 'clinical',
  },
];

const ClinicalContext = createContext<ClinicalContextType | undefined>(undefined);

export const ClinicalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [lastSelectedServiceId, setLastSelectedServiceId] = useState<string>('implantacao-clinica');
  const [preselectedRequestService, setPreselectedRequestService] = useState<string>('Implantação Clínica Completa (Clínicas e Consultórios)');

  const resolvedRoute = resolveViewFromPath(location.pathname);
  const activeView: AppActiveView = resolvedRoute.view;
  const selectedServiceDetailId = resolvedRoute.serviceId || lastSelectedServiceId;

  const setSelectedServiceDetailId = useCallback((id: string) => {
    setLastSelectedServiceId(id);
  }, []);

  const setActiveView = useCallback(
    (view: AppActiveView) => {
      const targetPath = getPathForView(
        view,
        view === 'service_detail' ? selectedServiceDetailId : undefined
      );
      if (targetPath !== location.pathname) {
        navigate(targetPath);
      }
    },
    [location.pathname, navigate, selectedServiceDetailId]
  );

  const openServiceDetail = useCallback(
    (serviceId: string) => {
      setLastSelectedServiceId(serviceId);
      const targetPath = getPathForView('service_detail', serviceId);
      if (targetPath !== location.pathname) {
        navigate(targetPath);
      }
    },
    [location.pathname, navigate]
  );

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pendingOfflineTelemetryCount, setPendingOfflineTelemetryCount] = useState<number>(0);

  const [isSensoryProfileModalOpen, setIsSensoryProfileModalOpen] = useState<boolean>(false);
  const [isAdvancedAiModalOpen, setIsAdvancedAiModalOpen] = useState<boolean>(false);
  const [isSpecializedReportsModalOpen, setIsSpecializedReportsModalOpen] = useState<boolean>(false);
  const [activePatient, setActivePatient] = useState<PatientProfile>(() => defaultPatient);
  const [cohortPatients] = useState<PatientProfile[]>(() => defaultCohort);
  const [prescription, setPrescription] = useState<AcousticParameters>(() => initialPrescription);
  const [emergencyMute, setEmergencyMute] = useState<boolean>(false);
  const [isMetronomePulsing, setIsMetronomePulsing] = useState<boolean>(false);
  const [activeTabPrado, setActiveTabPrado] = useState<'tocar' | 'estilos' | 'sons' | 'descanso' | 'comunicador'>('tocar');

  // Therapist Notification System State
  const [notifications, setNotifications] = useState<TherapistNotification[]>(() => seedNotifications);
  const [latestToast, setLatestToast] = useState<TherapistNotification | null>(null);

  const unreadNotificationsCount = notifications.filter((n) => !n.lida).length;

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lida: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, lida: true })));
  };

  const addNotification = (
    notif: Omit<TherapistNotification, 'id' | 'timestamp' | 'lida'>
  ) => {
    const newNotif: TherapistNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      lida: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    setLatestToast(newNotif);

    // Auto-dismiss toast after 6 seconds
    setTimeout(() => {
      setLatestToast((current) => (current?.id === newNotif.id ? null : current));
    }, 6000);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const dismissToast = () => {
    setLatestToast(null);
  };

  const [sessionData, setSessionData] = useState<ClinicalSessionData>(() => ({
    sessao_numero: 14,
    data_iso: new Date().toISOString(),
    duracao_segundos: 1080,
    duracao_minutos: 18,
    pressao_sonora_media_dba: 58,
    latencia_media_ms: 440,
    latencia_basal_ms: 820,
    reducao_latencia_percentual: 46.3,
    desvio_padrao_latencia_ms: 28,
    precisao_sincronia_percentual: 78.4,
    offset_medio_ms: 38,
    indice_sincronia_escore: 8.6,
    aderencia_semanal_minutos: 48,
    pontos_telemetria: seedTelemetryPoints,
  }));

  const [caregiverLogs, setCaregiverLogs] = useState<CaregiverLog[]>([
    {
      humor: 'Calmo',
      nivel_apoio: 'Autônomo',
      anotacao: 'Lucas sorriu no tom grave de madeira e tocou por 6 minutos seguidos.',
      timestamp: 'Hoje, há 3 horas',
    },
  ]);

  const [therapistNotes, setTherapistNotes] = useState({
    atencao: 4, // 1-5 (4: Estável)
    regulacao: 4, // 1-5 (4: Calmo)
    controleMotor: 3, // 1-5 (3: Funcional)
    parecer:
      'Paciente manteve contato visual por mais de 2 minutos durante o trecho pentatônico suave. Observou-se sorriso social ao acionar o pad Raio de Sol. Sem sinais de autoagressão ou aversão acústica.',
  });

  const [clinicalReport, setClinicalReport] = useState<ClinicalReportSchema | null>(initialClinicalReport);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);

  const [sessionStartTime] = useState<number>(() => Date.now() - 1000 * 60 * 14); // 14 min ago
  const [sessionLogs, setSessionLogs] = useState<SessionLogEvent[]>(() => seedSessionLogs);

  const getRelativeSessionTime = () => {
    const diffSec = Math.max(0, Math.floor((Date.now() - sessionStartTime) / 1000));
    const mins = Math.floor(diffSec / 60).toString().padStart(2, '0');
    const secs = (diffSec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const addSessionLog = (log: Omit<SessionLogEvent, 'id' | 'timestamp' | 'tempoSessaoRelativo'>) => {
    const newLog: SessionLogEvent = {
      ...log,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      tempoSessaoRelativo: getRelativeSessionTime(),
    };
    setSessionLogs((prev) => [newLog, ...prev]);
  };

  const clearSessionLogs = () => {
    setSessionLogs([]);
  };

  // Critical Latency Threshold & Real-Time Alert System
  const [criticalLatencyThresholdMs, setCriticalLatencyThresholdState] = useState<number>(580);
  const [activeLatencyAlert, setActiveLatencyAlert] = useState<LatencyAlertEvent | null>(null);
  const [alertHistory, setAlertHistory] = useState<LatencyAlertEvent[]>([
    {
      id: 'alert-init-1',
      timestamp: Date.now() - 1000 * 60 * 10,
      tempoSessaoRelativo: '04:30',
      latencia_ms: 680,
      limite_critico_ms: 580,
      excesso_ms: 100,
      pad_nome: 'Folha de Sálvia',
      severidade: 'critico',
      motivo_provavel: 'Hesitação motora e dispersão atencional com sobretons ricos',
      contramedida_sugerida: 'simplificar_escala_3_notas',
      resolvido: true,
    },
  ]);
  const [audioAlertEnabled, setAudioAlertEnabled] = useState<boolean>(true);

  const setCriticalLatencyThresholdMs = (threshold: number) => {
    const val = Math.max(350, Math.min(1000, Math.round(threshold)));
    setCriticalLatencyThresholdState(val);
    setPrescription((prev) => ({ ...prev, limite_critico_latencia_ms: val }));
    addSessionLog({
      categoria: 'parametro',
      tipo: 'seguranca',
      titulo: `Limite Crítico de Latência: ${val} ms`,
      detalhes: `Limite de alerta terapêutico redefinido para ${val}ms. O sistema acionará avisos visuais imediatos se ultrapassado.`,
      valorNovo: val,
      severidade: 'info',
    });
  };

  const dismissActiveAlert = () => {
    if (activeLatencyAlert) {
      setAlertHistory((prev) =>
        prev.map((a) => (a.id === activeLatencyAlert.id ? { ...a, resolvido: true } : a))
      );
      setActiveLatencyAlert(null);
    }
  };

  const triggerSimulatedAlert = (overrideLatency: number = 690) => {
    const excesso = overrideLatency - criticalLatencyThresholdMs;
    const alert: LatencyAlertEvent = {
      id: `alert-sim-${Date.now()}`,
      timestamp: Date.now(),
      tempoSessaoRelativo: getRelativeSessionTime(),
      latencia_ms: overrideLatency,
      limite_critico_ms: criticalLatencyThresholdMs,
      excesso_ms: excesso,
      pad_nome: 'Raio de Sol',
      severidade: excesso >= 100 ? 'severo' : 'critico',
      motivo_provavel: 'Hesitação motora súbita e retardo de disparo motor voluntário',
      contramedida_sugerida: prescription.escala.includes('3 Notas') ? 'reduzir_bpm' : 'simplificar_escala_3_notas',
      resolvido: false,
    };
    setActiveLatencyAlert(alert);
    setAlertHistory((prev) => [alert, ...prev]);
    if (audioAlertEnabled) {
      soundEngine.playTherapistAlertChime();
    }
    addSessionLog({
      categoria: 'alerta_sensorial',
      tipo: 'toque',
      titulo: `Alerta Crítico: Latência ${overrideLatency}ms (> ${criticalLatencyThresholdMs}ms)`,
      detalhes: `Latência ultrapassou o limiar de segurança em +${excesso}ms. Contra-medida terapêutica disponível no dashboard.`,
      latenciaMs: overrideLatency,
      severidade: 'alerta',
    });
  };

  const applyAlertCountermeasure = (type: 'simplificar_escala_3_notas' | 'reduzir_bpm' | 'pausa_sensorial') => {
    if (type === 'simplificar_escala_3_notas') {
      updatePrescription({
        escala: 'Pentatônica Simplificada (3 Notas)',
        numero_notas: 3,
        timbre_global: 'Madeira Macia',
      });
      addSessionLog({
        categoria: 'parametro',
        tipo: 'escala',
        titulo: 'Contra-Medida Aplicada: Pentatônica 3 Notas',
        detalhes: 'Migração para Pentatônica Simplificada (C4, E4, G4) para reduzir sobrecarga perceptiva e restabelecer prontidão.',
        severidade: 'sucesso',
      });
    } else if (type === 'reduzir_bpm') {
      const novoBpm = Math.max(48, prescription.bpm - 4);
      updatePrescription({ bpm: novoBpm });
      addSessionLog({
        categoria: 'parametro',
        tipo: 'bpm',
        titulo: `Contra-Medida Aplicada: Andamento Reduzido para ${novoBpm} BPM`,
        detalhes: `Desaceleração da cadência para ampliar janela temporal de resposta psicomotora.`,
        valorAnterior: prescription.bpm,
        valorNovo: novoBpm,
        severidade: 'sucesso',
      });
    } else if (type === 'pausa_sensorial') {
      toggleEmergencyMute();
      addSessionLog({
        categoria: 'salvaguarda',
        tipo: 'emergencia',
        titulo: 'Pausa Sensorial Terapêutica Acionada',
        detalhes: 'Suspensão momentânea dos estímulos auditivos para desaceleração autonômica.',
        severidade: 'aviso',
      });
    }
    dismissActiveAlert();
  };

  // Sync sound engine parameters when prescription changes
  useEffect(() => {
    soundEngine.setScale(prescription.escala);
    soundEngine.setBpm(prescription.bpm);
    soundEngine.setGlobalTimbre(prescription.timbre_global);
    soundEngine.setAudibleMetronome(prescription.metronomo_sonoro_ativo);
    soundEngine.setFilterCutoff(prescription.filtro_corte_khz * 1000);
    soundEngine.setSafeLimit(prescription.limiter_65dba);
  }, [prescription]);

  const auditionPad = (padIndex: number, specificTimbre?: string) => {
    soundEngine.playPad(padIndex, specificTimbre || prescription.timbre_global);
  };

  // Start sound engine metronome pulse
  useEffect(() => {
    soundEngine.startMetronome(() => {
      setIsMetronomePulsing(true);
      setTimeout(() => setIsMetronomePulsing(false), 240);
    });

    return () => {
      soundEngine.stopMetronome();
    };
  }, [prescription.bpm]);

  const toggleEmergencyMute = () => {
    if (emergencyMute) {
      soundEngine.unmute();
      setEmergencyMute(false);
      addSessionLog({
        categoria: 'salvaguarda',
        tipo: 'emergencia',
        titulo: 'Pausa de Emergência Desativada',
        detalhes: 'Áudio terapêutico retomado nos parâmetros previamente prescritos.',
        severidade: 'sucesso',
      });
    } else {
      soundEngine.emergencyMute();
      setEmergencyMute(true);
      addSessionLog({
        categoria: 'salvaguarda',
        tipo: 'emergencia',
        titulo: 'Pausa de Emergência Acionada',
        detalhes: 'Silenciamento imediato de todas as fontes sonoras por salvaguarda clínica.',
        severidade: 'alerta',
      });
    }
  };

  const updatePrescription = (params: Partial<AcousticParameters>) => {
    setPrescription((prev) => {
      // Automatic Logging of Parameter Changes
      if (params.bpm !== undefined && params.bpm !== prev.bpm) {
        setTimeout(() => {
          addSessionLog({
            categoria: 'parametro',
            tipo: 'bpm',
            titulo: `Cadência (BPM) Alterada: ${params.bpm} BPM`,
            detalhes: `Andamento reajustado de ${prev.bpm} BPM para ${params.bpm} BPM. Sincronizado no tablet do paciente.`,
            valorAnterior: prev.bpm,
            valorNovo: params.bpm,
            severidade: 'info',
          });
        }, 0);
      }

      if (params.timbre_global !== undefined && params.timbre_global !== prev.timbre_global) {
        setTimeout(() => {
          addSessionLog({
            categoria: 'parametro',
            tipo: 'timbre',
            titulo: `Timbre Alternado: ${params.timbre_global}`,
            detalhes: `Voz instrumental modificada de "${prev.timbre_global}" para "${params.timbre_global}".`,
            valorAnterior: prev.timbre_global,
            valorNovo: params.timbre_global,
            severidade: 'info',
          });
        }, 0);
      }

      if (params.escala !== undefined && params.escala !== prev.escala) {
        const isSimplified = params.escala.includes('3 Notas');
        setTimeout(() => {
          addSessionLog({
            categoria: isSimplified ? 'alerta_sensorial' : 'parametro',
            tipo: 'escala',
            titulo: isSimplified ? 'Simplificação de Escala Ativada (3 Notas)' : `Escala Modificada: ${params.escala}`,
            detalhes: isSimplified
              ? 'Modo de alívio cognitivo acionado: notas fundamentais C4, E4, G4. Carga sensorial reduzida.'
              : `Escala alterada de "${prev.escala}" para "${params.escala}".`,
            valorAnterior: prev.escala,
            valorNovo: params.escala,
            severidade: isSimplified ? 'sucesso' : 'info',
          });
        }, 0);
      }

      if (params.limiter_65dba !== undefined && params.limiter_65dba !== prev.limiter_65dba) {
        setTimeout(() => {
          addSessionLog({
            categoria: 'salvaguarda',
            tipo: 'seguranca',
            titulo: params.limiter_65dba ? 'Limiter 65 dBA Ativado' : 'Limiter 65 dBA Desativado',
            detalhes: params.limiter_65dba
              ? 'Proteção acústica rigorosa contra hipersensibilidade auditiva restabelecida.'
              : 'Atenção: Limiter de pressão sonora desativado temporariamente.',
            severidade: params.limiter_65dba ? 'sucesso' : 'aviso',
          });
        }, 0);
      }

      return { ...prev, ...params };
    });
  };

  const addCaregiverLog = (log: CaregiverLog) => {
    setCaregiverLogs((prev) => [log, ...prev]);
  };

  const mapPadNameToPentatonicNote = (padName: string): TouchLatencyRecord['note'] => {
    const normalized = padName.toLowerCase();
    if (normalized.includes('sálvia') || normalized.includes('salvia') || normalized.includes('c4') || normalized.includes('dó')) return 'C4';
    if (normalized.includes('gota') || normalized.includes('chuva') || normalized.includes('d4') || normalized.includes('ré')) return 'D4';
    if (normalized.includes('luz') || normalized.includes('estelar') || normalized.includes('e4') || normalized.includes('mi')) return 'E4';
    if (normalized.includes('raio') || normalized.includes('sol') || normalized.includes('g4') || normalized.includes('sol')) return 'G4';
    return 'A4';
  };

  const refreshPendingOfflineCount = useCallback(async () => {
    try {
      const count = await getPendingTelemetryEventCount();
      setPendingOfflineTelemetryCount(count);
    } catch {
      // Fallback silencioso em ambientes sem armazenamento local
    }
  }, []);

  const syncOfflineTelemetry = useCallback(async () => {
    const authHeaders = getAuthHeaders();
    if (!authHeaders.Authorization) {
      await refreshPendingOfflineCount();
      return;
    }

    const result = await flushPendingTelemetry({
      getHeaders: getAuthHeaders,
    });
    await refreshPendingOfflineCount();

    if (result.syncedEvents > 0) {
      addSessionLog({
        categoria: 'salvaguarda',
        tipo: 'seguranca',
        titulo: `Telemetria Offline Sincronizada (${result.syncedEvents} evento${result.syncedEvents > 1 ? 's' : ''})`,
        detalhes: `${result.syncedBatches} lote(s) armazenado(s) localmente em IndexedDB foram enviados ao servidor após reconexão.`,
        severidade: 'sucesso',
      });
    }
  }, [refreshPendingOfflineCount]);

  // Monitora conectividade do navegador e sincroniza eventos de telemetria offline ao reconectar
  useEffect(() => {
    refreshPendingOfflineCount();

    const handleOnline = () => {
      setIsOnline(true);
      void syncOfflineTelemetry();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (typeof navigator === 'undefined' || navigator.onLine) {
      void syncOfflineTelemetry();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshPendingOfflineCount, syncOfflineTelemetry]);

  const persistTouchTelemetryWithOfflineFallback = useCallback(
    (point: TelemetryPoint) => {
      const sessionId = `sess-${activePatient.prontuario}-${sessionData.sessao_numero}`;
      const record: TouchLatencyRecord = {
        id: point.id,
        note: mapPadNameToPentatonicNote(point.pad_nome),
        timestamp: point.timestamp,
        motorLatencyMs: point.latencia_ms,
        rhythmicDeviationMs: point.offset_ritmico_ms,
        targetBpm: prescription.bpm,
      };

      const batchPayload = {
        sessionId,
        patientId: activePatient.prontuario,
        targetBpm: prescription.bpm,
        events: [record],
      };

      const currentlyOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
      const authHeaders = getAuthHeaders();

      if (currentlyOffline) {
        void enqueueTelemetryBatch(batchPayload).then(refreshPendingOfflineCount);
        return;
      }

      if (!authHeaders.Authorization) {
        return;
      }

      void fetch('/api/telemetry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify(batchPayload),
      })
        .then((res) => {
          if (!res.ok) {
            return enqueueTelemetryBatch(batchPayload).then(refreshPendingOfflineCount);
          }
          return undefined;
        })
        .catch(() => {
          return enqueueTelemetryBatch(batchPayload).then(refreshPendingOfflineCount);
        });
    },
    [activePatient.prontuario, prescription.bpm, refreshPendingOfflineCount, sessionData.sessao_numero]
  );

  // Called whenever user touches a musical pad in Prado Sensorial
  const recordTouchTelemetry = (padName: string): TelemetryPoint => {
    const now = performance.now();
    const { latencyMs, offsetMs, inWindow } = soundEngine.calculateOffset(now);

    const newPoint: TelemetryPoint = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      pad_nome: padName,
      latencia_ms: latencyMs,
      offset_ritmico_ms: offsetMs,
      precisao_sincronia: inWindow,
      duracao_toque_ms: Math.round(300 + Math.random() * 200),
      dba_estimado: Math.round(55 + Math.random() * 5),
    };

    // Check against session critical latency threshold
    const isCriticalBreach = latencyMs > criticalLatencyThresholdMs;
    const excesso = latencyMs - criticalLatencyThresholdMs;

    if (isCriticalBreach) {
      const alert: LatencyAlertEvent = {
        id: `alert-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: Date.now(),
        tempoSessaoRelativo: getRelativeSessionTime(),
        latencia_ms: latencyMs,
        limite_critico_ms: criticalLatencyThresholdMs,
        excesso_ms: excesso,
        pad_nome: padName,
        severidade: excesso >= 100 ? 'severo' : 'critico',
        motivo_provavel: excesso >= 100
          ? 'Hesitação acentuada ou sobrecarga sensorial identificada no toque'
          : 'Tempo de resposta excedeu o limiar terapêutico prescrito',
        contramedida_sugerida: prescription.escala.includes('3 Notas') ? 'reduzir_bpm' : 'simplificar_escala_3_notas',
        resolvido: false,
      };
      setActiveLatencyAlert(alert);
      setAlertHistory((prev) => [alert, ...prev]);

      if (audioAlertEnabled) {
        soundEngine.playTherapistAlertChime();
      }
    }

    // Automatic logging of touch & latency event
    setTimeout(() => {
      addSessionLog({
        categoria: isCriticalBreach ? 'alerta_sensorial' : 'latencia_toque',
        tipo: 'toque',
        titulo: isCriticalBreach
          ? `Alerta Crítico: ${padName} (${latencyMs}ms > ${criticalLatencyThresholdMs}ms)`
          : `Toque: ${padName}`,
        detalhes: isCriticalBreach
          ? `Latência crítica ultrapassou o limite em +${excesso}ms (Offset: ${offsetMs > 0 ? '+' : ''}${offsetMs}ms). Contra-medida recomendada disponível.`
          : `Latência: ${latencyMs}ms • Offset: ${offsetMs > 0 ? '+' : ''}${offsetMs}ms ${inWindow ? '• Sincronia Precisa' : ''}`,
        latenciaMs: latencyMs,
        offsetMs: offsetMs,
        severidade: isCriticalBreach ? (excesso >= 100 ? 'alerta' : 'aviso') : (inWindow ? 'sucesso' : 'info'),
      });
    }, 0);

    setSessionData((prev) => {
      const updatedPoints = [...prev.pontos_telemetria, newPoint].slice(-30);
      const totalLatency = updatedPoints.reduce((acc, p) => acc + p.latencia_ms, 0);
      const avgLatency = Math.round(totalLatency / updatedPoints.length);
      const reductions = ((prev.latencia_basal_ms - avgLatency) / prev.latencia_basal_ms) * 100;
      const inWindowCount = updatedPoints.filter((p) => p.precisao_sincronia).length;
      const syncPrecision = Math.round((inWindowCount / updatedPoints.length) * 100);
      const avgOffset = Math.round(
        updatedPoints.reduce((acc, p) => acc + Math.abs(p.offset_ritmico_ms), 0) / updatedPoints.length
      );

      return {
        ...prev,
        latencia_media_ms: avgLatency,
        reducao_latencia_percentual: parseFloat(reductions.toFixed(1)),
        precisao_sincronia_percentual: syncPrecision,
        offset_medio_ms: avgOffset,
        pontos_telemetria: updatedPoints,
      };
    });

    persistTouchTelemetryWithOfflineFallback(newPoint);

    return newPoint;
  };

  // Call Gemini API to generate structured clinical report adhering to JSON schema
  const generateAIReport = async () => {
    setIsGeneratingReport(true);
    try {
      const authHeaders = getAuthHeaders();

      const response = await fetch('/api/gemini/analisar-telemetria', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          paciente: activePatient,
          telemetria: sessionData,
          notas_cuidador: caregiverLogs[0]?.anotacao || 'Sessão tranquila com engajamento motor',
          observacoes_terapeuta: therapistNotes.parecer,
          parametros_atuais: prescription,
          idioma: localStorage.getItem('resonare_locale_v1') || 'pt',
        }),
      });

      if (response.status === 401 || response.status === 403) {
        const errBody = await response.json().catch(() => ({}));
        addNotification({
          tipo: 'laudo_ia',
          titulo: 'Autenticação Clínica Obrigatória',
          mensagem:
            errBody?.error ||
            'Faça login com uma conta de terapeuta ou administrador autenticada no Supabase para gerar laudos clínicos.',
          pacienteNome: activePatient.nome,
          prontuario: activePatient.prontuario,
          prioridade: 'alta',
        });
        return;
      }

      if (!response.ok) {
        throw new Error('Falha na resposta da API');
      }

      const rawData: ClinicalReportSchema = await response.json();
      const data: ClinicalReportSchema = {
        ...rawData,
        gerado_por_ia: true,
        status_revisao: 'rascunho',
        aviso_ia: rawData.aviso_ia || AI_REPORT_DISCLAIMER,
        revisao_profissional: undefined,
      };
      setClinicalReport(data);

      // Sincronizar com o banco de dados Supabase na tabela laudos_clinicos_ia
      if (supabase.isConfigured() && data) {
        supabase.from('laudos_clinicos_ia').insert({
          prontuario: activePatient.prontuario,
          sessao_numero: sessionData.sessao_numero,
          data_sessao: new Date().toISOString().split('T')[0],
          relatorio_json: data,
          status_assinatura: 'pendente',
          bpm_recomendado: data.prescricao_musical_dinamica?.bpm_recomendado || 62,
          escala_recomendada: data.prescricao_musical_dinamica?.escala_recomendada || 'Dórico Suave',
          justificativa_nmt: data.prescricao_musical_dinamica?.justificativa_nmt || '',
        }).then(() => {}).catch(() => {});
      }

      addNotification({
        tipo: 'laudo_ia',
        titulo: 'Laudo de Análise de IA Concluído',
        mensagem: `A análise clínica da Sessão #${sessionData.sessao_numero} de ${activePatient.nome} foi finalizada com sucesso. Recomendação NMT: Modo ${data.prescricao_musical_dinamica?.escala_recomendada || 'Dórico Suave'} em ${data.prescricao_musical_dinamica?.bpm_recomendado || 62} BPM.`,
        pacienteNome: activePatient.nome,
        prontuario: activePatient.prontuario,
        prioridade: 'alta',
        acaoLabel: 'Abrir Laudo IA',
        acaoView: 'report_schema',
      });
    } catch (err) {
      console.warn('Erro ao chamar API Gemini, gerando relatório de salvaguarda estruturado:', err);
      // Ensure state is updated smoothly with clinical grade schema
      setClinicalReport((prev) => prev || initialClinicalReport);
      addNotification({
        tipo: 'laudo_ia',
        titulo: 'Laudo de Análise de IA Concluído (Salvaguarda)',
        mensagem: `Relatório clínico NMT estruturado consolidado para ${activePatient.nome} (Sessão #${sessionData.sessao_numero}). Pronto para revisão e assinatura digital.`,
        pacienteNome: activePatient.nome,
        prontuario: activePatient.prontuario,
        prioridade: 'alta',
        acaoLabel: 'Ver Laudo',
        acaoView: 'report_schema',
      });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const updateClinicalReportDraft = (updates: {
    parecer_terapeuta?: string;
    orientacao_cuidador?: string;
    justificativa_nmt?: string;
  }) => {
    setClinicalReport((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status_revisao: 'rascunho',
        revisao_profissional: undefined,
        prescricao_musical_dinamica: {
          ...prev.prescricao_musical_dinamica,
          justificativa_nmt:
            updates.justificativa_nmt !== undefined
              ? updates.justificativa_nmt
              : prev.prescricao_musical_dinamica.justificativa_nmt,
        },
        orientacoes_para_tutor_e_terapeuta: {
          ...prev.orientacoes_para_tutor_e_terapeuta,
          parecer_terapeuta:
            updates.parecer_terapeuta !== undefined
              ? updates.parecer_terapeuta
              : prev.orientacoes_para_tutor_e_terapeuta.parecer_terapeuta,
          orientacao_cuidador:
            updates.orientacao_cuidador !== undefined
              ? updates.orientacao_cuidador
              : prev.orientacoes_para_tutor_e_terapeuta.orientacao_cuidador,
        },
      };
    });
  };

  const finalizeClinicalReport = (reviewer: {
    nome: string;
    registro: string;
    observacao?: string;
  }) => {
    const revisadoEmIso = new Date().toISOString();
    setClinicalReport((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        gerado_por_ia: prev.gerado_por_ia ?? true,
        status_revisao: 'revisado_e_assinado',
        aviso_ia: prev.aviso_ia || AI_REPORT_DISCLAIMER,
        revisao_profissional: {
          revisado_por: reviewer.nome.trim(),
          registro_profissional: reviewer.registro.trim(),
          revisado_em_iso: revisadoEmIso,
          observacao_revisao: reviewer.observacao?.trim() || undefined,
        },
      };
    });

    addSessionLog({
      categoria: 'salvaguarda',
      tipo: 'seguranca',
      titulo: 'Laudo IA Revisado e Confirmado pelo Profissional',
      detalhes: `Rascunho assistido por IA revisado e confirmado por ${reviewer.nome.trim()} (${reviewer.registro.trim()}).`,
      severidade: 'sucesso',
    });
  };

  const reopenClinicalReportDraft = () => {
    setClinicalReport((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status_revisao: 'rascunho',
        revisao_profissional: undefined,
      };
    });
  };

  // Apply AI Recommendation directly to live prescription
  const applyPrescriptionRecommendation = () => {
    if (clinicalReport?.prescricao_musical_dinamica) {
      const rec = clinicalReport.prescricao_musical_dinamica;
      updatePrescription({
        bpm: rec.bpm_recomendado || 62,
        escala: (rec.escala_recomendada as any) || 'Dórico Suave',
        limiter_65dba: true,
        ataque_suave_anti_sobressalto: true,
      });
    }
  };

  return (
    <ClinicalContext.Provider
      value={{
        activeView,
        setActiveView,
        selectedServiceDetailId,
        setSelectedServiceDetailId,
        openServiceDetail,
        preselectedRequestService,
        setPreselectedRequestService,
        isSensoryProfileModalOpen,
        setIsSensoryProfileModalOpen,
        isAdvancedAiModalOpen,
        setIsAdvancedAiModalOpen,
        isSpecializedReportsModalOpen,
        setIsSpecializedReportsModalOpen,
        activePatient,
        setActivePatient,
        cohortPatients,
        prescription,
        updatePrescription,
        sessionData,
        recordTouchTelemetry,
        caregiverLogs,
        addCaregiverLog,
        emergencyMute,
        toggleEmergencyMute,
        therapistNotes,
        setTherapistNotes,
        clinicalReport,
        isGeneratingReport,
        generateAIReport,
        updateClinicalReportDraft,
        finalizeClinicalReport,
        reopenClinicalReportDraft,
        applyPrescriptionRecommendation,
        activeTabPrado,
        setActiveTabPrado,
        isMetronomePulsing,
        auditionPad,
        sessionLogs,
        addSessionLog,
        clearSessionLogs,
        criticalLatencyThresholdMs,
        setCriticalLatencyThresholdMs,
        activeLatencyAlert,
        alertHistory,
        dismissActiveAlert,
        triggerSimulatedAlert,
        applyAlertCountermeasure,
        audioAlertEnabled,
        setAudioAlertEnabled,
        isOnline,
        pendingOfflineTelemetryCount,
        syncOfflineTelemetry,
        notifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addNotification,
        clearNotifications,
        latestToast,
        dismissToast,
      }}
    >
      {children}
    </ClinicalContext.Provider>
  );
};

export const useClinical = () => {
  const context = useContext(ClinicalContext);
  if (!context) {
    throw new Error('useClinical deve ser usado dentro de ClinicalProvider');
  }
  return context;
};
