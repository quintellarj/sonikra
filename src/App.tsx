import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ClinicalProvider, useClinical } from './context/ClinicalContext.tsx';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext.tsx';
import { HeaderNav } from './components/HeaderNav.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { useLocale } from './hooks/useLocale.ts';
import { applySystemTranslationToDom } from './i18n/systemTranslator.ts';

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
const PricingPlansView = lazy(() => import('./components/PricingPlansView.tsx').then(m => ({ default: m.PricingPlansView })));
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

function MainAppContent() {
  const {
    activeView,
    setActiveView,
    selectedServiceDetailId,
    setPreselectedRequestService,
    activePatient,
    isSensoryProfileModalOpen,
    setIsSensoryProfileModalOpen,
    isAdvancedAiModalOpen,
    setIsAdvancedAiModalOpen,
    isSpecializedReportsModalOpen,
    setIsSpecializedReportsModalOpen,
  } = useClinical();
  const { currentUser, isLoginModalOpen, setIsLoginModalOpen } = useAuth();
  const { isSettingsModalOpen, setIsSettingsModalOpen } = useAccessibility();
  const { locale } = useLocale();
  const appRootRef = useRef<HTMLDivElement>(null);

  // Sincroniza tradução de todo o sistema ao trocar o idioma, mudar de tela ou abrir modais
  useEffect(() => {
    const rootEl = appRootRef.current || document.body;
    applySystemTranslationToDom(locale, rootEl);

    let rafId: number | null = null;
    const observer = new MutationObserver(() => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        applySystemTranslationToDom(locale, rootEl);
      });
    });

    observer.observe(rootEl, {
      childList: true,
      subtree: true,
    });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [
    locale,
    activeView,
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
      className="min-h-screen bg-[#FFF8F1] flex flex-col selection:bg-[#7CA787]/30 selection:text-[#1E1B17]"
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

      {/* Main View Router com Suspense para isolar carregamento assíncrono */}
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col focus:outline-none">
        {activeView === 'landing' ? (
          <LandingPage />
        ) : (
          <Suspense fallback={<ClinicalModuleLoader />}>
            {activeView === 'clinical' && <ClinicalDashboard />}
            {activeView === 'prado' && <PradoSensorial />}
            {activeView === 'family' && <FamilyPortal />}
            {activeView === 'modulation' && <LiveAcousticConsole standalone={true} />}
            {activeView === 'session_log' && <SessionLogViewer standalone={true} />}
            {activeView === 'report_schema' && <ClinicalReportModal />}
            {activeView === 'therapist_profile' && <TherapistProfilePanel />}
            {activeView === 'user_management' && <UserManagementView />}
            {activeView === 'neuro_assessment' && <NeurofunctionalAssessmentView />}
            {activeView === 'school_apae' && <SchoolApaeView />}
            {activeView === 'research' && <ResearchPortalView />}
            {activeView === 'pricing' && <PricingPlansView />}
            {activeView === 'service_detail' && (
              <ServiceDetailView
                initialServiceId={selectedServiceDetailId}
                onBackToLanding={() => setActiveView('landing')}
                onRequestService={handleRequestServiceFromDetail}
              />
            )}
          </Suspense>
        )}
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
