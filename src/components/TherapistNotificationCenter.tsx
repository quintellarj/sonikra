import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  CheckCheck,
  Calendar,
  Sparkles,
  AlertTriangle,
  Clock,
  Check,
  ChevronRight,
  X,
  PlusCircle,
  FileText,
  Activity,
  Layers,
  Trash2,
  Sliders,
} from 'lucide-react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { TherapistNotification, NotificationType } from '../types/clinical.ts';

type FilterType = 'todas' | 'nova_sessao' | 'laudo_ia' | 'nao_lidas';

export const TherapistNotificationCenter: React.FC = () => {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    addNotification,
    clearNotifications,
    latestToast,
    dismissToast,
    setActiveView,
    activePatient,
  } = useClinical();

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [filter, setFilter] = useState<FilterType>('todas');
  const panelRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Format relative time helper
  const getRelativeTime = (timestamp: number) => {
    const diffMs = Date.now() - timestamp;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) return 'Agora mesmo';
    if (diffMins < 60) return `Há ${diffMins} min`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Há ${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    return `Há ${diffDays} d`;
  };

  // Filtered notifications
  const filteredNotifications = notifications.filter((notif) => {
    if (filter === 'nao_lidas') return !notif.lida;
    if (filter === 'nova_sessao') return notif.tipo === 'nova_sessao';
    if (filter === 'laudo_ia') return notif.tipo === 'laudo_ia';
    return true;
  });

  // Action click handler
  const handleActionClick = (notif: TherapistNotification) => {
    markNotificationAsRead(notif.id);
    if (notif.acaoView) {
      setActiveView(notif.acaoView as any);
      setIsOpen(false);
    }
  };

  // Simulators for therapist test
  const handleSimulateNewSession = () => {
    const sessions = [
      {
        paciente: 'Lucas Mendonça',
        prontuario: 'NH-48291',
        detalhes: 'Tutora Marina agendou sessão domiciliar de transição para hoje às 20h00.',
      },
      {
        paciente: 'Sofia Ramos',
        prontuario: 'NH-39201',
        detalhes: 'Nova sessão clínica agendada: Treino de Atenção e Foco Melódico (64 BPM).',
      },
      {
        paciente: 'Matheus Silva',
        prontuario: 'NH-51829',
        detalhes: 'Sessão de Regulação Neuromotora agendada com envelope suave (85ms).',
      },
    ];
    const item = sessions[Math.floor(Math.random() * sessions.length)];

    addNotification({
      tipo: 'nova_sessao',
      titulo: 'Nova Sessão Agendada',
      mensagem: `${item.detalhes} Prontuário ${item.prontuario}.`,
      pacienteNome: item.paciente,
      prontuario: item.prontuario,
      prioridade: 'media',
      acaoLabel: 'Abrir Prontuário',
      acaoView: 'clinical',
    });
  };

  const handleSimulateAIReport = () => {
    addNotification({
      tipo: 'laudo_ia',
      titulo: 'Laudo de Análise de IA Concluído',
      mensagem: `O motor Gemini Clinical NMT concluiu o processamento dos dados da coorte para ${activePatient.nome}. Padrão de autorregulação excelente com recomendação de transição harmônica.`,
      pacienteNome: activePatient.nome,
      prontuario: activePatient.prontuario,
      prioridade: 'alta',
      acaoLabel: 'Ver Laudo de IA',
      acaoView: 'report_schema',
    });
  };

  return (
    <div className="relative inline-block" ref={panelRef}>
      {/* ================= BELL BUTTON ================= */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Abrir central de notificações"
        title="Central de Notificações do Terapeuta"
        className={`relative p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
          isOpen
            ? 'bg-[#EAF3EC] border-[#3E674B] text-[#21432D] shadow-xs'
            : 'bg-white border-[#D8CEBF] text-[#2E2820] hover:bg-[#FAF3EB] hover:border-[#3E674B]/60'
        }`}
      >
        <Bell className="w-4 h-4 text-[#3E674B]" />

        {/* Counter Badge */}
        {unreadNotificationsCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#C93B2B] text-white text-[10px] font-lexend font-bold flex items-center justify-center shadow-xs animate-pulse">
            {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
          </span>
        )}
      </button>

      {/* ================= DROPDOWN POPOVER ================= */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-[360px] sm:w-[440px] max-h-[560px] bg-[#FAF5EE] rounded-3xl border border-[#D8CEBF] shadow-2xl z-50 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-4 bg-white border-b border-[#E8E1DA] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[#EAF3EC] text-[#21432D]">
                <Bell className="w-4 h-4 text-[#3E674B]" />
              </div>
              <div>
                <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                  Central de Notificações
                </h3>
                <span className="text-[11px] text-[#727971]">
                  {unreadNotificationsCount > 0
                    ? `${unreadNotificationsCount} alerta(s) não lido(s)`
                    : 'Todas as notificações em dia'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {unreadNotificationsCount > 0 && (
                <button
                  onClick={markAllNotificationsAsRead}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF5EE] hover:bg-[#EAF3EC] text-[#3E674B] text-[11px] font-lexend font-semibold transition-all cursor-pointer"
                  title="Marcar todas como lidas"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Marcar lidas</span>
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[#727971] hover:text-[#1E1B17] hover:bg-[#F2EFEB] transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="p-2.5 bg-[#F2EFEB] border-b border-[#E8E1DA] flex items-center gap-1 overflow-x-auto text-[11px]">
            <button
              onClick={() => setFilter('todas')}
              className={`px-3 py-1.5 rounded-lg font-lexend font-medium transition-all whitespace-nowrap cursor-pointer ${
                filter === 'todas'
                  ? 'bg-[#3E674B] text-white font-bold shadow-xs'
                  : 'text-[#635F59] hover:bg-white hover:text-[#1E1B17]'
              }`}
            >
              Todas ({notifications.length})
            </button>

            <button
              onClick={() => setFilter('nova_sessao')}
              className={`px-3 py-1.5 rounded-lg font-lexend font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                filter === 'nova_sessao'
                  ? 'bg-[#126397] text-white font-bold shadow-xs'
                  : 'text-[#635F59] hover:bg-white hover:text-[#1E1B17]'
              }`}
            >
              <Calendar className="w-3 h-3" />
              <span>Sessões</span>
            </button>

            <button
              onClick={() => setFilter('laudo_ia')}
              className={`px-3 py-1.5 rounded-lg font-lexend font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                filter === 'laudo_ia'
                  ? 'bg-[#665493] text-white font-bold shadow-xs'
                  : 'text-[#635F59] hover:bg-white hover:text-[#1E1B17]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Laudos de IA</span>
            </button>

            <button
              onClick={() => setFilter('nao_lidas')}
              className={`px-3 py-1.5 rounded-lg font-lexend font-medium transition-all whitespace-nowrap cursor-pointer ${
                filter === 'nao_lidas'
                  ? 'bg-[#21432D] text-white font-bold shadow-xs'
                  : 'text-[#635F59] hover:bg-white hover:text-[#1E1B17]'
              }`}
            >
              Não lidas ({unreadNotificationsCount})
            </button>
          </div>

          {/* Notifications Scroll List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E8E1DA] max-h-[360px] p-2 space-y-1.5">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center text-[#727971]">
                <Bell className="w-8 h-8 text-[#D8CEBF] mb-2" />
                <strong className="font-lexend text-xs text-[#2E2820] block">
                  Nenhuma notificação encontrada
                </strong>
                <p className="text-[11px] mt-1 max-w-[220px]">
                  Todos os alertas para o filtro selecionado foram visualizados.
                </p>
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                const isNewSession = notif.tipo === 'nova_sessao';
                const isAiReport = notif.tipo === 'laudo_ia';
                const isAlert = notif.tipo === 'alerta_clinico';

                return (
                  <div
                    key={notif.id}
                    className={`p-3 rounded-2xl transition-all border ${
                      !notif.lida
                        ? 'bg-white border-[#C5DEC9] shadow-xs'
                        : 'bg-[#FAF5EE] border-transparent hover:bg-white/70'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Icon */}
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          isAiReport
                            ? 'bg-[#EEE8F9] text-[#665493]'
                            : isNewSession
                            ? 'bg-[#E4F1FA] text-[#126397]'
                            : 'bg-[#FFE4DF] text-[#C93B2B]'
                        }`}
                      >
                        {isAiReport ? (
                          <Sparkles className="w-4 h-4" />
                        ) : isNewSession ? (
                          <Calendar className="w-4 h-4" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            className={`text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full ${
                              isAiReport
                                ? 'bg-[#EEE8F9] text-[#665493]'
                                : isNewSession
                                ? 'bg-[#E4F1FA] text-[#126397]'
                                : 'bg-[#FFE4DF] text-[#C93B2B]'
                            }`}
                          >
                            {isAiReport
                              ? 'Laudo de Análise IA'
                              : isNewSession
                              ? 'Nova Sessão Agendada'
                              : 'Alerta Clínico'}
                          </span>

                          <div className="flex items-center gap-1.5 text-[10px] text-[#727971]">
                            <span>{getRelativeTime(notif.timestamp)}</span>
                            {!notif.lida && (
                              <span
                                className="w-2 h-2 rounded-full bg-[#3E674B]"
                                title="Não lida"
                              />
                            )}
                          </div>
                        </div>

                        <strong className="font-lexend font-bold text-xs text-[#1E1B17] block line-clamp-1">
                          {notif.titulo}
                        </strong>

                        <span className="text-[11px] font-medium text-[#3E674B] block mt-0.5">
                          {notif.pacienteNome} &bull; {notif.prontuario}
                        </span>

                        <p className="text-[11px] text-[#554E45] font-atkinson mt-1 leading-snug line-clamp-2">
                          {notif.mensagem}
                        </p>

                        {/* Action buttons */}
                        <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-[#F2EFEB]">
                          {notif.acaoLabel && (
                            <button
                              onClick={() => handleActionClick(notif)}
                              className="inline-flex items-center gap-1 text-[11px] font-lexend font-bold text-[#21432D] hover:text-[#3E674B] hover:underline cursor-pointer"
                            >
                              <span>{notif.acaoLabel}</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          )}

                          {!notif.lida ? (
                            <button
                              onClick={() => markNotificationAsRead(notif.id)}
                              className="text-[10px] text-[#727971] hover:text-[#1E1B17] ml-auto hover:underline cursor-pointer"
                            >
                              Marcar como lida
                            </button>
                          ) : (
                            <span className="text-[10px] text-[#A0988E] flex items-center gap-0.5 ml-auto">
                              <Check className="w-2.5 h-2.5" /> Lida
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Simulation & Management Footer */}
          <div className="p-3 bg-white border-t border-[#E8E1DA] flex flex-col gap-2">
            <div className="flex items-center justify-between text-[11px] text-[#727971]">
              <span className="font-lexend font-semibold">Testar Disparos em Tempo Real:</span>
              {notifications.length > 0 && (
                <button
                  onClick={clearNotifications}
                  className="flex items-center gap-1 text-[#C93B2B] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Limpar todas</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleSimulateNewSession}
                className="py-1.5 px-2 rounded-xl bg-[#E4F1FA] text-[#126397] font-lexend text-[11px] font-semibold hover:bg-[#D3E8F6] transition-all flex items-center justify-center gap-1 cursor-pointer"
                title="Simula alerta de novo agendamento de sessão"
              >
                <PlusCircle className="w-3 h-3" />
                <span>+ Nova Sessão</span>
              </button>

              <button
                onClick={handleSimulateAIReport}
                className="py-1.5 px-2 rounded-xl bg-[#EEE8F9] text-[#665493] font-lexend text-[11px] font-semibold hover:bg-[#E2D8F5] transition-all flex items-center justify-center gap-1 cursor-pointer"
                title="Simula alerta de conclusão de laudo da IA"
              >
                <Sparkles className="w-3 h-3" />
                <span>+ Laudo IA Concluído</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= FLOATING TOAST NOTIFIER ================= */}
      {latestToast && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 max-w-sm w-full bg-white rounded-2xl p-4 border-2 border-[#3E674B] shadow-2xl animate-in slide-in-from-top-4 fade-in duration-200">
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                latestToast.tipo === 'laudo_ia'
                  ? 'bg-[#EEE8F9] text-[#665493]'
                  : latestToast.tipo === 'nova_sessao'
                  ? 'bg-[#E4F1FA] text-[#126397]'
                  : 'bg-[#FFE4DF] text-[#C93B2B]'
              }`}
            >
              {latestToast.tipo === 'laudo_ia' ? (
                <Sparkles className="w-4 h-4" />
              ) : latestToast.tipo === 'nova_sessao' ? (
                <Calendar className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-lexend font-bold px-2 py-0.5 rounded-full bg-[#EAF3EC] text-[#21432D]">
                  {latestToast.tipo === 'laudo_ia' ? 'IA Concluída' : 'Nova Sessão'}
                </span>
                <button
                  onClick={dismissToast}
                  className="text-[#727971] hover:text-[#1E1B17] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <strong className="font-lexend font-bold text-xs text-[#1E1B17] block mt-1">
                {latestToast.titulo}
              </strong>
              <p className="text-[11px] text-[#554E45] font-atkinson mt-0.5 line-clamp-2">
                {latestToast.mensagem}
              </p>

              {latestToast.acaoLabel && (
                <button
                  onClick={() => {
                    handleActionClick(latestToast);
                    dismissToast();
                  }}
                  className="mt-2 text-[11px] font-lexend font-bold text-[#3E674B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{latestToast.acaoLabel}</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
