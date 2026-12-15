import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import { ShieldAlert, Lock, ArrowLeft } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ClinicalProvider, useClinical, AppActiveView } from './context/ClinicalContext.tsx';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext.tsx';
import { HeaderNav } from './components/HeaderNav.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { useLocale } from './hooks/useLocale.ts';
import { applySystemTranslationToDom } from './i18n/systemTranslator.ts';
import { canRoleAccessView, getDefaultViewForRole, getRouteByView } from './routes.ts';

// Lazy loading sob demanda de todas as telas clínicas e modais pesados (Code Splitting / Redução de TBT e LCP)
const ClinicalDashboard = lazy(() => import('./components/ClinicalDashboard.tsx').then(m => ({ default: m.ClinicalDashboard })));
const PradoSensorial = lazy(() => import('./components/PradoSensorial.tsx').then(m => ({ default: m.PradoSensorial })));
const FamilyPortal = lazy(() => import('./components/FamilyPortal.tsx').then(m => ({ default: m.FamilyPortal })));
const ClinicalReportModal = lazy(() => import('./components/ClinicalReportModal.tsx').then(m => ({ default: m.ClinicalReportModal })));
const LiveAcousticConsole = lazy(() => import('./components/LiveAcousticConsole.tsx').then(m => ({ default: m.LiveAcousticConsole })));
const SessionLogViewer = lazy(() => import('./components/SessionLogViewer.tsx').then(m => ({ default: m.SessionLogViewer })));
const TherapistProfilePanel = lazy(() => import('./components/TherapistProfilePanel.tsx').then(m => ({ default: m.TherapistProfilePanel })));
const UserManagementView = lazy(() => import('./components/UserManagementView.tsx').then(m => ({ default: m.UserManagementView })));
const ServiceDetailView = lazy(() => import('./components/ServiceDetailView.tsx').then(m => ({ default: m.ServiceDetailView })));
const SettingsModal = lazy(() => import('./components/SettingsModal.tsx').then(m => ({ default: m.SettingsModal })));
const LoginModal = lazy(() => import('./components/LoginModal.tsx').then(m => ({ default: m.LoginModal })));
const NeurofunctionalAssessmentView = lazy(() => import('./components/NeurofunctionalAssessmentView.tsx').then(m => ({ default: m.NeurofunctionalAssessmentView })));
const SensoryProfileModal = lazy(() => import('./components/SensoryProfileModal.tsx').then(m => ({ default: m.SensoryProfileModal })));
const SchoolApaeView = lazy(() => import('./components/SchoolApaeView.tsx').then(m => ({ default: m.SchoolApaeView })));
const ResearchPortalView = lazy(() => import('./components/ResearchPortalView.tsx').then(m => ({ default: m.ResearchPortalView })));
const AdvancedAiAnalysisModal = lazy(() => import('./components/AdvancedAiAnalysisModal.tsx').then(m => ({ default: m.AdvancedAiAnalysisModal })));
const SpecializedReportsModal = lazy(() => import('./components/SpecializedReportsModal.tsx').then(m => ({ default: m.SpecializedReportsModal })));

// Fallback sereno e acessível (Harmonic Sanctuary) durante o carregamento de módulos secundários
const ClinicalModuleLoader: React.FC = () => (
  <div className="flex-1 flex items-center justify-center min-h-[400px] p-6 text-center" role="status" aria-live="polite">
    <div className="flex flex-col items-center gap-3">
      <div className="w-9 h-9 border-3 border-[#7CA787]/25 border-t-[#3E674B] rounded-full animate-spin" />
      <span className="text-xs font-lexend text-[#635F59] font-medium tracking-wide">
        Carregando módulo clínico Resonare...
      </span>
    </div>
  </div>
);

function ProtectedRouteGuard({
  view,
  children,
}: {
  view: AppActiveView;
  children: React.ReactNode;
}) {
  const { currentUser, setIsLoginModalOpen } = useAuth();
  const { setActiveView } = useClinical();
  const role = currentUser?.role || null;
  const route = getRouteByView(view);

  if (canRoleAccessView(view, role)) {
    return <>{children}</>;
  }

  const fallbackView = getDefaultViewForRole(role);

  return (
    <section
      aria-labelledby="route-guard-title"
      className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-[#FFF8F1]"
    >
      <div className="max-w-lg w-full bg-white rounded-3xl border border-[#E8DFD5] p-6 sm:p-8 shadow-sm text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FDF4E5] border border-[#E2A752]/40 text-[#8A5A12] flex items-center justify-center">
          {currentUser ? <ShieldAlert className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
        </div>
        <div className="space-y-2">
          <h1
            id="route-guard-title"
            className="font-lexend font-bold text-xl text-[#1E1B17]"
          >
            {currentUser ? 'Acesso Restrito ao Perfil' : 'Autenticação Necessária'}
          </h1>
          <p className="text-sm font-atkinson text-[#554E45] leading-relaxed">
            {currentUser
              ? `O módulo "${route.title}" é restrito aos perfis autorizados (${route.allowedRoles.join(', ')}). Seu perfil atual (${currentUser.role}) não possui permissão para esta área clínica.`
              : `O módulo "${route.title}" contém dados clínicos protegidos (LGPD Art. 11). Faça login com uma conta autorizada para continuar.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {!currentUser && (
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#21432D] text-white text-sm font-lexend font-bold hover:bg-[#183322] transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>Entrar na Conta</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveView(fallbackView)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-[#2E2820] text-sm font-lexend font-semibold hover:bg-[#F0E9DF] transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4 text-[#3E674B]" />
            <span>{currentUser ? 'Ir para Minha Área' : 'Voltar ao Início'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function ServiceDetailRoute({
  onBackToLanding,
  onRequestService,
}: {
  onBackToLanding: () => void;
  onRequestService: (serviceName: string) => void;
}) {
  const { serviceId } = useParams<{ serviceId?: string }>();
  const { selectedServiceDetailId, openServiceDetail } = useClinical();
  return (
    <ServiceDetailView
      initialServiceId={serviceId || selectedServiceDetailId}
      onSelectService={openServiceDetail}
      onBackToLanding={onBackToLanding}
      onRequestService={onRequestService}
    />
  );
}

function MainAppContent() {
  const {
    activeView,
    setActiveView,
    setPreselectedRequestService,
    activePatient,
    isSensoryProfileModalOpen,
    setIsSensoryProfileModalOpen,
    isAdvancedAiModalOpen,
    setIsAdvancedAiModalOpen,
    isSpecializedReportsModalOpen,
    setIsSpecializedReportsModalOpen,
    isOnline,
    syncOfflineTelemetry,
  } = useClinical();
  const { currentUser, isLoginModalOpen, setIsLoginModalOpen } = useAuth();
  const { isSettingsModalOpen, setIsSettingsModalOpen } = useAccessibility();
  const { locale } = useLocale();
  const location = useLocation();
  const appRootRef = useRef<HTMLDivElement>(null);

  // Tenta sincronizar telemetria offline pendente assim que o usuário se autenticar online
  useEffect(() => {
    if (currentUser && isOnline) {
      void syncOfflineTelemetry();
    }
  }, [currentUser, isOnline, syncOfflineTelemetry]);

  // Sincroniza tradução de todo o site (landing + todos os painéis, rotas, modais e textos dinâmicos)
  useEffect(() => {
    const targetEl = document.body || appRootRef.current;
    if (!targetEl) return;

    applySystemTranslationToDom(locale, targetEl);

    let rafId: number | null = null;
    const scheduleTranslate = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        applySystemTranslationToDom(locale, targetEl);
      });
    };

    const observer = new MutationObserver(scheduleTranslate);
    observer.observe(targetEl, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    // Garante tradução após montagem assíncrona de módulos lazy (React.lazy / Suspense)
    const lazyFollowupTimer = window.setTimeout(() => {
      applySystemTranslationToDom(locale, targetEl);
    }, 150);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(lazyFollowupTimer);
      observer.disconnect();
    };
  }, [
    locale,
    location.pathname,
    activeView,
    activePatient.id,
    isLoginModalOpen,
    isSettingsModalOpen,
    isSensoryProfileModalOpen,
    isAdvancedAiModalOpen,
    isSpecializedReportsModalOpen,
  ]);

  const handleRequestServiceFromDetail = (serviceName: string) => {
    setPreselectedRequestService(serviceName);
    setActiveView('landing');
    // Rola suavemente até o formulário de solicitação
    setTimeout(() => {
      const el = document.getElementById('formulario-solicitacao');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  return (
    <div
      ref={appRootRef}
      className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FFF8F1] flex flex-col selection:bg-[#7CA787]/30 selection:text-[#1E1B17]"
    >
      {/* Skip to Content Link for Keyboard and Screen Reader Accessibility (WCAG 2.4.1) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#3E674B] focus:text-white focus:font-lexend focus:text-xs focus:font-bold focus:rounded-xl focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#7CA787]"
      >
        Pular para o conteúdo principal
      </a>

      {/* Top persistent navigation bar (rendered on internal portal views) */}
      {activeView !== 'landing' && <HeaderNav />}

      {/* Main View Router (React Router v7 com URLs reais e guarda RBAC) */}
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col focus:outline-none">
        <Suspense fallback={<ClinicalModuleLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/clinical"
              element={
                <ProtectedRouteGuard view="clinical">
                  <ClinicalDashboard />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/prado-sensorial"
              element={
                <ProtectedRouteGuard view="prado">
                  <PradoSensorial />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/family"
              element={
                <ProtectedRouteGuard view="family">
                  <FamilyPortal />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/modulation"
              element={
                <ProtectedRouteGuard view="modulation">
                  <LiveAcousticConsole standalone={true} />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/sessoes"
              element={
                <ProtectedRouteGuard view="session_log">
                  <SessionLogViewer standalone={true} />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/laudo"
              element={
                <ProtectedRouteGuard view="report_schema">
                  <ClinicalReportModal />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/perfil-terapeuta"
              element={
                <ProtectedRouteGuard view="therapist_profile">
                  <TherapistProfilePanel />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/usuarios"
              element={
                <ProtectedRouteGuard view="user_management">
                  <UserManagementView />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/avaliacao-neurofuncional"
              element={
                <ProtectedRouteGuard view="neuro_assessment">
                  <NeurofunctionalAssessmentView />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/escolas-apae"
              element={
                <ProtectedRouteGuard view="school_apae">
                  <SchoolApaeView />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/pesquisa"
              element={
                <ProtectedRouteGuard view="research">
                  <ResearchPortalView />
                </ProtectedRouteGuard>
              }
            />
            <Route
              path="/servicos"
              element={
                <ServiceDetailRoute
                  onBackToLanding={() => setActiveView('landing')}
                  onRequestService={handleRequestServiceFromDetail}
                />
              }
            />
            <Route
              path="/servicos/:serviceId"
              element={
                <ServiceDetailRoute
                  onBackToLanding={() => setActiveView('landing')}
                  onRequestService={handleRequestServiceFromDetail}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      {/* Modais Pesados carregados sob demanda com Suspense */}
      <Suspense fallback={null}>
        {/* Sensory Profile Modal (SSP & SPM) */}
        {isSensoryProfileModalOpen && (
          <SensoryProfileModal
            isOpen={isSensoryProfileModalOpen}
            onClose={() => setIsSensoryProfileModalOpen(false)}
            patient={activePatient}
          />
        )}

        {/* Advanced AI & Predictive NMT Modal */}
        {isAdvancedAiModalOpen && (
          <AdvancedAiAnalysisModal
            isOpen={isAdvancedAiModalOpen}
            onClose={() => setIsAdvancedAiModalOpen(false)}
            patientName={activePatient.nome}
            patientId={activePatient.id}
          />
        )}

        {/* Specialized Reports Modal (ANS, INSS, School, CRAS) */}
        {isSpecializedReportsModalOpen && (
          <SpecializedReportsModal
            isOpen={isSpecializedReportsModalOpen}
            onClose={() => setIsSpecializedReportsModalOpen(false)}
            patientName={activePatient.nome}
            prontuario={activePatient.prontuario}
          />
        )}

        {/* Settings & Visual Accessibility Mode Modal */}
        {isSettingsModalOpen && (
          <SettingsModal
            isOpen={isSettingsModalOpen}
            onClose={() => setIsSettingsModalOpen(false)}
          />
        )}

        {/* Login & Role Switcher Modal */}
        {isLoginModalOpen && (
          <LoginModal
            isOpen={isLoginModalOpen}
            onClose={() => setIsLoginModalOpen(false)}
            isDismissable={true}
          />
        )}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <AccessibilityProvider>
      <AuthProvider>
        <ClinicalProvider>
          <MainAppContent />
        </ClinicalProvider>
      </AuthProvider>
    </AccessibilityProvider>
  );
}
