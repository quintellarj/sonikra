import React, { useState, useRef, useEffect } from 'react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Volume2,
  VolumeX,
  Stethoscope,
  Sparkles,
  Heart,
  FileCode2,
  ShieldAlert,
  Radio,
  Sliders,
  User,
  LogOut,
  Shield,
  Settings,
  Award,
  Database,
  Activity,
  Users,
  Brain,
  School,
  ChevronDown,
  Layers,
  WifiOff,
  CloudUpload,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext.tsx';
import { TherapistNotificationCenter } from './TherapistNotificationCenter.tsx';
import { LanguageSwitcher } from './navigation/LanguageSwitcher.tsx';
import { ThemeToggle } from './navigation/ThemeToggle.tsx';

export const HeaderNav: React.FC = () => {
  const {
    activeView,
    setActiveView,
    emergencyMute,
    toggleEmergencyMute,
    isMetronomePulsing,
    sessionData,
    isOnline,
    pendingOfflineTelemetryCount,
    syncOfflineTelemetry,
  } = useClinical();

  const { currentUser, logout, setIsLoginModalOpen, isSupabaseActive } = useAuth();
  const { highContrast, relaxedSpacing, setIsSettingsModalOpen } = useAccessibility();

  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState<boolean>(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Fecha o dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setActiveView('landing');
  };

  const role = currentUser?.role || null;

  // Role badge formatting
  const getRoleBadge = () => {
    switch (role) {
      case 'admin':
        return { label: 'Admin', bg: 'bg-[#EEE8F9] text-[#665493] border-[#B4A0E5]/30', icon: Shield };
      case 'terapeuta':
        return { label: 'Terapeuta', bg: 'bg-[#E2F1E6] text-[#21432D] border-[#7CA787]/30', icon: Stethoscope };
      case 'tutor':
        return { label: 'Tutor', bg: 'bg-[#E4F1FA] text-[#126397] border-[#6CACE4]/30', icon: Heart };
      case 'aluno':
        return { label: 'Aluno', bg: 'bg-[#FDF4E5] text-[#6C4B18] border-[#E2A752]/30', icon: Sparkles };
      default:
        return { label: 'Visitante', bg: 'bg-[#EAE6E0] text-[#635F59] border-[#DDD6CC]', icon: User };
    }
  };

  const badge = getRoleBadge();

  // Links primários diretos (alta frequência de uso)
  const primaryLinks = [
    {
      id: 'landing' as const,
      label: 'Início',
      icon: Radio,
      visible: true,
      title: 'Página Inicial do Sonikra',
    },
    {
      id: 'clinical' as const,
      label: 'Clínico',
      icon: Stethoscope,
      visible: role === 'admin' || role === 'terapeuta',
      title: 'Telemetria e Painel Clínico de Musicoterapia',
    },
    {
      id: 'modulation' as const,
      label: 'Modulação',
      icon: Sliders,
      visible: role === 'admin' || role === 'terapeuta',
      pulseDot: 'bg-emerald-500',
      title: 'Console de Modulação Acústica NMT ao Vivo',
    },
    {
      id: 'prado' as const,
      label: 'Prado Sensorial',
      icon: Sparkles,
      visible: true,
      pulseDot: 'bg-[#7CA787]',
      title: 'Prado Sensorial Tátil e Tablet Musical',
    },
    {
      id: 'family' as const,
      label: 'Cuidador',
      icon: Heart,
      visible: role === 'admin' || role === 'terapeuta' || role === 'tutor',
      title: 'Portal do Cuidador e Família (Home Edition)',
    },
    {
      id: 'neuro_assessment' as const,
      label: 'Neuroavaliação',
      icon: Brain,
      visible: role === 'admin' || role === 'terapeuta',
      pulseDot: 'bg-[#665493]',
      title: 'Bateria Neurofuncional Longitudinal (Thaut RAS, Acuidade e IREM)',
    },
  ];

  // Links secundários agrupados no menu "Módulos" (sem quebrar a linha)
  const secondaryLinks = [
    {
      id: 'school_apae' as const,
      label: 'Escola & APAE',
      icon: School,
      visible: role === 'admin' || role === 'terapeuta',
      desc: 'Professor de Apoio (AEE) e Dashboard APAE',
    },
    {
      id: 'research' as const,
      label: 'Pesquisa Clínica',
      icon: Database,
      visible: role === 'admin' || role === 'terapeuta',
      desc: 'Dataset Anonimizado e Export FHIR/REDCap',
    },
    {
      id: 'report_schema' as const,
      label: 'Laudo IA (Schema)',
      icon: FileCode2,
      visible: role === 'admin' || role === 'terapeuta',
      desc: 'Laudo estruturado em JSON-LD e IA NMT',
    },
    {
      id: 'user_management' as const,
      label: 'Gestão de Usuários',
      icon: Users,
      visible: role === 'admin' || role === 'terapeuta',
      desc: 'Cadastro e importação de alunos, tutores e instituições',
    },
    {
      id: 'session_log' as const,
      label: 'Log de Eventos',
      icon: Activity,
      visible: role === 'admin' || role === 'terapeuta',
      desc: 'Auditoria cronológica da telemetria acústica',
    },
  ];

  // Verifica se alguma view secundária está atualmente selecionada
  const isSecondaryActive = secondaryLinks.some((link) => link.id === activeView);

  return (
    <header className="sticky top-0 z-40 w-full max-w-full bg-[#FAF7F2]/90 backdrop-blur-xl border-b border-[#EAE4DC]/80 shadow-[0_1px_10px_rgba(33,67,45,0.04)] font-atkinson transition-all">
      <div className="max-w-[1600px] mx-auto min-h-15 py-1.5 px-3 sm:px-4 flex items-center justify-between gap-2 min-w-0">
        
        {/* ================= 1. ESQUERDA: MARCA SONIKRA ================= */}
        <div
          onClick={() => setActiveView('landing')}
          className="flex items-center gap-2 cursor-pointer group shrink-0 select-none"
          title="Ir para a Página Inicial do Sonikra"
        >
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-white border border-sonikra-border-subtle flex items-center justify-center shadow-xs group-hover:scale-105 transition-all shrink-0">
            <img
              src="/logo.jpeg"
              alt="Logo Sonikra"
              className={`w-full h-full object-cover transition-transform duration-300 ${
                isMetronomePulsing ? 'scale-140' : 'scale-125'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-lexend font-bold text-[15px] text-[#1E1B17] tracking-tight group-hover:text-[#3E674B] transition-colors leading-none">
                Sonikra
              </span>
              <span className="hidden 2xl:inline text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#EAE6E0] text-[#414942] border border-[#DDD6CC]">
                v2.5
              </span>
            </div>
            <p className="text-[10px] text-[#727971] hidden 2xl:block leading-none mt-1">
              Musicoterapia Neurológica
            </p>
          </div>
        </div>

        {/* ================= 2. CENTRO: LINKS PRIMÁRIOS + DROPDOWN DE MÓDULOS ================= */}
        <nav
          aria-label="Navegação Principal"
          className="flex items-center bg-[#F3EFE9]/80 backdrop-blur-xs p-1 rounded-2xl border border-[#E5DFD6] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] gap-1 min-w-0 max-w-full shrink"
        >
          <div className="flex items-center gap-0.5 sm:gap-1 min-w-0 overflow-x-auto no-scrollbar">
            {primaryLinks
              .filter((item) => item.visible)
              .map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    aria-label={`${item.label} — ${item.title}`}
                    className={`flex items-center gap-1.5 px-2 xl:px-2.5 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#3E674B] text-white shadow-xs'
                        : 'text-[#414942] hover:text-[#1E1B17] hover:bg-white/70'
                    }`}
                    title={item.title}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden xl:inline">{item.label}</span>
                    {item.pulseDot && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${item.pulseDot} animate-pulse shrink-0`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
          </div>

          {/* Botão de Menu Suspenso "Módulos" fora do overflow para não cortar o popover */}
          <div className="relative shrink-0" ref={moreMenuRef}>
            <button
              onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
              aria-haspopup="true"
              aria-expanded={isMoreMenuOpen}
              aria-label="Acessar módulos complementares e institucionais"
              className={`flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-xl text-xs font-lexend font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isSecondaryActive || isMoreMenuOpen
                  ? 'bg-white text-[#21432D] shadow-xs border border-[#D8CEBF]'
                  : 'text-[#554E45] hover:text-[#1E1B17] hover:bg-white/70'
              }`}
              title="Acessar módulos institucionais, pesquisa e gestão de usuários"
            >
              <Layers className="w-3.5 h-3.5 text-[#3E674B] shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Módulos</span>
              <ChevronDown
                className={`w-3 h-3 text-[#4E554D] transition-transform duration-200 ${
                  isMoreMenuOpen ? 'rotate-180 text-[#3E674B]' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {/* Dropdown Popover com contenção para telas compactas */}
            {isMoreMenuOpen && (
              <div
                role="menu"
                aria-label="Módulos Complementares"
                className="absolute right-0 sm:left-0 top-full mt-2 w-72 max-w-[calc(100vw-24px)] bg-[#FAF5EE] rounded-2xl border border-[#D8CEBF] shadow-xl p-2 z-50 animate-fade-in flex flex-col gap-1"
              >
                <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#4E554D] px-2.5 py-1">
                  Módulos Complementares
                </span>
                {secondaryLinks
                  .filter((item) => item.visible)
                  .map((item) => {
                    const Icon = item.icon;
                    const isActive = activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        role="menuitem"
                        onClick={() => {
                          setActiveView(item.id);
                          setIsMoreMenuOpen(false);
                        }}
                        className={`w-full flex items-start gap-2.5 p-2 rounded-xl text-left transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#E2F1E6] text-[#21432D] font-bold'
                            : 'hover:bg-white text-[#414942]'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            isActive ? 'bg-[#3E674B] text-white' : 'bg-[#EAE6E0] text-[#554E45]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        </div>
                        <div>
                          <span className="font-lexend text-xs block leading-tight">
                            {item.label}
                          </span>
                          <span className="text-[10px] text-[#4E554D] block leading-tight mt-0.5">
                            {item.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        </nav>

        {/* ================= 3. DIREITA: UTILITÁRIOS, SEGURANÇA E PERFIL (1 LINHA) ================= */}
        <div className="flex items-center gap-1.5 shrink-0 flex-nowrap">
          {/* Indicador de Telemetria Offline / Sincronização Pendente (IndexedDB) */}
          {(!isOnline || pendingOfflineTelemetryCount > 0) && (
            <button
              type="button"
              onClick={() => {
                if (isOnline) void syncOfflineTelemetry();
              }}
              aria-live="polite"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-lexend font-semibold border shrink-0 transition-all ${
                !isOnline
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : 'bg-[#E2F1E6] text-[#21432D] border-[#7CA787]/40 hover:bg-[#D5EAD9] cursor-pointer'
              }`}
              title={
                !isOnline
                  ? `Sem conexão. ${pendingOfflineTelemetryCount} evento(s) salvo(s) localmente em IndexedDB para envio automático.`
                  : `Sincronizar ${pendingOfflineTelemetryCount} evento(s) de telemetria pendente(s) no servidor.`
              }
            >
              {!isOnline ? (
                <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden xl:inline">
                {!isOnline
                  ? `Offline${pendingOfflineTelemetryCount > 0 ? ` (${pendingOfflineTelemetryCount})` : ''}`
                  : `Sincronizar (${pendingOfflineTelemetryCount})`}
              </span>
            </button>
          )}

          {/* Medidor de Decibéis (dBA) compacto */}
          <div
            role="status"
            aria-live="polite"
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F0ECE4] border border-[#DDD6CC] text-xs font-mono shrink-0 select-none"
            title="Estimativa digital de saída (referência ≤65 dBA). O volume real depende do aparelho, do volume do sistema e do fone utilizado."
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" aria-hidden="true" />
            <span className="font-lexend font-bold text-xs text-[#1E1B17]">
              {sessionData.pressao_sonora_media_dba} dBA
            </span>
          </div>

          {/* Botão de Emergência / Pausa Sensorial Acolhedora */}
          <button
            onClick={toggleEmergencyMute}
            aria-pressed={emergencyMute}
            aria-label={
              emergencyMute
                ? 'Sessão silenciada. Pressione para retomar áudio com segurança'
                : 'Pausa Sensorial Imediata: silenciar instrumentos acústicos'
            }
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-lexend font-bold transition-all shadow-xs cursor-pointer shrink-0 ${
              emergencyMute
                ? 'bg-rose-600 text-white animate-pulse ring-2 ring-rose-400'
                : 'bg-[#FFDAD6] text-[#93000A] hover:bg-[#FFC9C4] border border-[#FFB4AB]'
            }`}
            title={
              emergencyMute
                ? 'Pausa acústica ativa. Clique para reativar o áudio.'
                : 'Pausa Sensorial Imediata: silenciar instrumentos instantaneamente.'
            }
          >
            {emergencyMute ? <VolumeX className="w-3.5 h-3.5" aria-hidden="true" /> : <Volume2 className="w-3.5 h-3.5 text-[#93000A]" aria-hidden="true" />}
            <span className="hidden sm:inline">
              {emergencyMute ? 'Silenciado' : 'Pausa Suave'}
            </span>
          </button>

          {/* Alternador de Tema (Dark Mode Neuro-Friendly / Light Mode) */}
          <ThemeToggle compact />

          {/* Seletor de Idioma Embutido no Header */}
          <LanguageSwitcher position="inline" />

          {/* Central de Notificações */}
          <TherapistNotificationCenter />

          {/* Perfil do Terapeuta / Acessibilidade Admin */}
          {role === 'admin' && (
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              className="p-1.5 rounded-xl bg-[#F2EFEB] text-[#414942] border border-[#E4DFD7] hover:bg-white transition-all shadow-xs shrink-0 cursor-pointer hidden md:flex items-center justify-center"
              title="Configurações e Acessibilidade (Admin)"
              aria-label="Configurações"
            >
              <Settings className="w-3.5 h-3.5 text-[#3E674B]" />
            </button>
          )}

          {/* Usuário Logado & Logout Integrado */}
          {currentUser ? (
            <div className="flex items-center gap-1 pl-1.5 border-l border-[#D8CEBF] shrink-0">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-white border border-[#D8CEBF] hover:border-[#3E674B] transition-all text-left shadow-2xs cursor-pointer group shrink-0"
                title="Trocar usuário ou credenciais"
              >
                <div className="w-6 h-6 rounded-lg bg-[#3E674B] text-white flex items-center justify-center font-lexend font-bold text-[11px] shrink-0">
                  {currentUser.avatar}
                </div>
                <div className="hidden 2xl:block">
                  <span className="font-lexend font-bold text-xs text-[#1E1B17] block leading-none group-hover:text-[#3E674B] transition-colors">
                    {currentUser.nome.split(' ')[0]}
                  </span>
                  <span className="text-[9px] text-[#727971] block leading-tight">
                    {badge.label}
                  </span>
                </div>
              </button>

              <button
                onClick={handleLogout}
                className="w-7 h-7 rounded-lg bg-[#F2EFEB] hover:bg-rose-100 hover:text-rose-700 text-[#727971] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Sair da Conta"
                aria-label="Sair da conta"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#3E674B] text-white font-lexend text-xs font-bold hover:bg-[#34573F] transition-all shadow-xs cursor-pointer shrink-0"
            >
              Entrar
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
