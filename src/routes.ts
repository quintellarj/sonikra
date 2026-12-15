import { AppActiveView } from './context/ClinicalContext.tsx';
import { UserRole } from './types/auth.ts';

export interface AppRouteDefinition {
  id: AppActiveView;
  path: string;
  /** Lista de papéis autorizados quando autenticado. */
  allowedRoles: UserRole[];
  /** Permite acesso sem login (rotas públicas / demonstração aberta). */
  allowGuest?: boolean;
  /** Título legível para acessibilidade e feedback de acesso restrito. */
  title: string;
  i18nKey: string;
}

const ALL_ROLES: UserRole[] = ['admin', 'terapeuta', 'tutor', 'aluno'];
const CLINICAL_ROLES: UserRole[] = ['admin', 'terapeuta'];

/**
 * Mapa completo de rotas da aplicação Resonare com URLs reais e controle RBAC.
 */
export const APP_ROUTES: AppRouteDefinition[] = [
  {
    id: 'landing',
    path: '/',
    allowedRoles: ALL_ROLES,
    allowGuest: true,
    title: 'Página Inicial',
    i18nKey: 'appTitle',
  },
  {
    id: 'clinical',
    path: '/clinical',
    allowedRoles: CLINICAL_ROLES,
    title: 'Painel Clínico',
    i18nKey: 'telemetryTitle',
  },
  {
    id: 'prado',
    path: '/prado-sensorial',
    allowedRoles: ALL_ROLES,
    allowGuest: true,
    title: 'Prado Sensorial',
    i18nKey: 'sessionActive',
  },
  {
    id: 'modulation',
    path: '/modulation',
    allowedRoles: CLINICAL_ROLES,
    title: 'Console de Modulação Acústica',
    i18nKey: 'aiPrescriptionTitle',
  },
  {
    id: 'family',
    path: '/family',
    allowedRoles: ['admin', 'terapeuta', 'tutor'],
    title: 'Portal do Cuidador e Família',
    i18nKey: 'appSubtitle',
  },
  {
    id: 'report_schema',
    path: '/laudo',
    allowedRoles: CLINICAL_ROLES,
    title: 'Laudo Clínico Estruturado (IA)',
    i18nKey: 'clinicalReport',
  },
  {
    id: 'session_log',
    path: '/sessoes',
    allowedRoles: CLINICAL_ROLES,
    title: 'Log Cronológico de Sessões',
    i18nKey: 'sessionLogs',
  },
  {
    id: 'therapist_profile',
    path: '/perfil-terapeuta',
    allowedRoles: CLINICAL_ROLES,
    title: 'Perfil Profissional do Terapeuta',
    i18nKey: 'therapistProfile',
  },
  {
    id: 'user_management',
    path: '/usuarios',
    allowedRoles: CLINICAL_ROLES,
    title: 'Gestão de Usuários e Instituições',
    i18nKey: 'userManagement',
  },
  {
    id: 'neuro_assessment',
    path: '/avaliacao-neurofuncional',
    allowedRoles: CLINICAL_ROLES,
    title: 'Avaliação Neurofuncional',
    i18nKey: 'neuroAssessment',
  },
  {
    id: 'school_apae',
    path: '/escolas-apae',
    allowedRoles: CLINICAL_ROLES,
    title: 'Escolas & APAE',
    i18nKey: 'schoolApae',
  },
  {
    id: 'research',
    path: '/pesquisa',
    allowedRoles: CLINICAL_ROLES,
    title: 'Portal de Pesquisa Clínica',
    i18nKey: 'researchPortal',
  },
  {
    id: 'pricing',
    path: '/planos',
    allowedRoles: ALL_ROLES,
    allowGuest: true,
    title: 'Planos & Preços',
    i18nKey: 'pricingPlans',
  },
  {
    id: 'service_detail',
    path: '/servicos',
    allowedRoles: ALL_ROLES,
    allowGuest: true,
    title: 'Serviços Especializados',
    i18nKey: 'serviceDetail',
  },
];

const ROUTE_BY_VIEW = new Map<AppActiveView, AppRouteDefinition>(
  APP_ROUTES.map((route) => [route.id, route])
);

export function getRouteByView(view: AppActiveView): AppRouteDefinition {
  return ROUTE_BY_VIEW.get(view) || APP_ROUTES[0];
}

export function getPathForView(view: AppActiveView, serviceId?: string): string {
  if (view === 'service_detail') {
    return serviceId ? `/servicos/${encodeURIComponent(serviceId)}` : '/servicos';
  }
  return getRouteByView(view).path;
}

export function resolveViewFromPath(pathname: string): {
  view: AppActiveView;
  serviceId?: string;
} {
  const normalized = (pathname || '/').replace(/\/+$/, '') || '/';

  if (normalized === '/servicos') {
    return { view: 'service_detail' };
  }
  if (normalized.startsWith('/servicos/')) {
    const rawId = normalized.slice('/servicos/'.length);
    return {
      view: 'service_detail',
      serviceId: decodeURIComponent(rawId) || undefined,
    };
  }

  const matched = APP_ROUTES.find((route) => route.path === normalized);
  return { view: matched ? matched.id : 'landing' };
}

export function canRoleAccessView(view: AppActiveView, role: UserRole | null): boolean {
  const route = getRouteByView(view);
  if (!role) {
    return Boolean(route.allowGuest);
  }
  return route.allowedRoles.includes(role);
}

export function getDefaultViewForRole(role: UserRole | null): AppActiveView {
  switch (role) {
    case 'admin':
    case 'terapeuta':
      return 'clinical';
    case 'tutor':
      return 'family';
    case 'aluno':
      return 'prado';
    default:
      return 'landing';
  }
}
