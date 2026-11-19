import { AppActiveView } from '../context/ClinicalContext.tsx';
import { UserRole } from '../types/auth.ts';

export interface AppRouteDefinition {
  id: AppActiveView;
  path: string;
  allowedRoles: UserRole[];
  i18nKey: string;
}

/**
 * Mapa modular de rotas da aplicação Resonare com controle de acesso RBAC.
 */
export const APP_ROUTES: AppRouteDefinition[] = [
  {
    id: 'clinical',
    path: '/clinical',
    allowedRoles: ['admin', 'terapeuta'],
    i18nKey: 'telemetryTitle',
  },
  {
    id: 'prado',
    path: '/prado-sensorial',
    allowedRoles: ['admin', 'terapeuta', 'tutor', 'aluno'],
    i18nKey: 'sessionActive',
  },
  {
    id: 'modulation',
    path: '/modulation',
    allowedRoles: ['admin', 'terapeuta'],
    i18nKey: 'aiPrescriptionTitle',
  },
  {
    id: 'family',
    path: '/family',
    allowedRoles: ['admin', 'terapeuta', 'tutor'],
    i18nKey: 'appSubtitle',
  },
];

