export type SupportedLocale = 'pt' | 'en' | 'es' | 'fr';

export interface TranslationDictionary {
  appTitle: string;
  appSubtitle: string;
  emergencyPause: string;
  resumeAudio: string;
  sessionActive: string;
  telemetryTitle: string;
  aiPrescriptionTitle: string;
  accessibilityLabel: string;
  roles: {
    admin: string;
    terapeuta: string;
    tutor: string;
    aluno: string;
  };
}

export const translations: Record<SupportedLocale, TranslationDictionary> = {
  pt: {
    appTitle: 'Resonare',
    appSubtitle: 'Plataforma de Musicoterapia Adaptativa',
    emergencyPause: 'Pausa Sensorial Suave',
    resumeAudio: 'Retomar Áudio Seguro',
    sessionActive: 'Sessão Terapêutica Ativa',
    telemetryTitle: 'Telemetria Neuromotora',
    aiPrescriptionTitle: 'Prescrição Adaptativa (Gemini IA)',
    accessibilityLabel: 'Acessibilidade WCAG 2.1 AAA',
    roles: {
      admin: 'Administrador',
      terapeuta: 'Musicoterapeuta',
      tutor: 'Familiar / Tutor',
      aluno: 'Praticante / Paciente',
    },
  },
  en: {
    appTitle: 'Resonare',
    appSubtitle: 'Adaptive Music Therapy Platform',
    emergencyPause: 'Gentle Sensory Pause',
    resumeAudio: 'Resume Safe Audio',
    sessionActive: 'Active Therapy Session',
    telemetryTitle: 'Neuromotor Telemetry',
    aiPrescriptionTitle: 'Adaptive Prescription (Gemini AI)',
    accessibilityLabel: 'WCAG 2.1 AAA Accessibility',
    roles: {
      admin: 'Administrator',
      terapeuta: 'Music Therapist',
      tutor: 'Family / Guardian',
      aluno: 'Practitioner / Patient',
    },
  },
  es: {
    appTitle: 'Resonare',
    appSubtitle: 'Plataforma de Musicoterapia Adaptativa',
    emergencyPause: 'Pausa Sensorial Suave',
    resumeAudio: 'Reanudar Audio Seguro',
    sessionActive: 'Sesión Terapéutica Activa',
    telemetryTitle: 'Telemetría Neuromotora',
    aiPrescriptionTitle: 'Prescripción Adaptativa (Gemini IA)',
    accessibilityLabel: 'Accesibilidad WCAG 2.1 AAA',
    roles: {
      admin: 'Administrador',
      terapeuta: 'Musicoterapeuta',
      tutor: 'Familiar / Tutor',
      aluno: 'Practicante / Paciente',
    },
  },
  fr: {
    appTitle: 'Resonare',
    appSubtitle: 'Plateforme de Musicothérapie Adaptative',
    emergencyPause: 'Pause Sensorielle Douce',
    resumeAudio: 'Reprendre l’Audio Sécurisé',
    sessionActive: 'Séance Thérapeutique Active',
    telemetryTitle: 'Télémétrie Neuromotrice',
    aiPrescriptionTitle: 'Prescription Adaptative (Gemini IA)',
    accessibilityLabel: 'Accessibilité WCAG 2.1 AAA',
    roles: {
      admin: 'Administrateur',
      terapeuta: 'Musicothérapeute',
      tutor: 'Famille / Tuteur',
      aluno: 'Praticien / Patient',
    },
  },
};

export function getTranslations(locale: SupportedLocale = 'pt'): TranslationDictionary {
  return translations[locale] || translations.pt;
}

