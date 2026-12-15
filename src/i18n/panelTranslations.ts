import { SupportedLocale } from './index.ts';

export type TranslationTuple = [en: string, es: string, fr: string];

export interface PatternTranslationRule {
  regex: RegExp;
  en: string;
  es: string;
  fr: string;
}

/**
 * Dicionário abrangente para todas as telas internas do ecossistema Resonare
 * (Painel Clínico, Coorte, Monitor de Latência, Gráficos, Prescritor, Modulação,
 * Prado Sensorial, Portal Cuidador, Laudo IA, Neuroavaliação, Escola/APAE,
 * Pesquisa, Usuários, Logs, Perfil, Notificações, Configurações e Guarda RBAC).
 */
export const PANEL_PHRASE_DICTIONARY: Record<string, TranslationTuple> = {
  // ================= LANDING NAV COMPACTA =================
  'Sobre': ['About', 'Acerca', 'À propos'],
  'Pilares': ['Pillars', 'Pilares', 'Piliers'],
  'Serviços': ['Services', 'Servicios', 'Services'],
  'Login': ['Sign In', 'Ingresar', 'Connexion'],

  // ================= GUARDA RBAC & CONTROLES GLOBAIS =================
  'Acesso Restrito ao Perfil': [
    'Restricted Role Access',
    'Acceso Restringido al Perfil',
    'Accès Restreint au Profil',
  ],
  'Autenticação Necessária': [
    'Authentication Required',
    'Autenticación Requerida',
    'Authentification Requise',
  ],
  'Entrar na Conta': ['Sign In to Account', 'Iniciar Sesión', 'Se Connecter'],
  'Ir para Minha Área': ['Go to My Workspace', 'Ir a Mi Área', 'Aller à Mon Espace'],
  'Voltar ao Início': ['Back to Home', 'Volver al Inicio', 'Retour à l’Accueil'],
  'Voltar ao Painel Clínico': [
    'Back to Clinical Dashboard',
    'Volver al Panel Clínico',
    'Retour au Tableau Clinique',
  ],
  'Voltar': ['Back', 'Volver', 'Retour'],
  'Fechar': ['Close', 'Cerrar', 'Fermer'],
  'Salvar': ['Save', 'Guardar', 'Enregistrer'],
  'Cancelar': ['Cancel', 'Cancelar', 'Annuler'],
  'Excluir': ['Delete', 'Eliminar', 'Supprimer'],
  'Editar': ['Edit', 'Editar', 'Modifier'],
  'Filtrar': ['Filter', 'Filtrar', 'Filtrer'],
  'Limpar Filtros': ['Clear Filters', 'Limpiar Filtros', 'Effacer les Filtres'],
  'Limpar Histórico': ['Clear History', 'Limpiar Historial', 'Effacer l’Historique'],
  'Restaurar Padrões': ['Restore Defaults', 'Restaurar Valores', 'Réinitialiser'],
  'Imprimir': ['Print', 'Imprimir', 'Imprimer'],
  'Copiado!': ['Copied!', '¡Copiado!', 'Copié !'],

  // ================= COHORTSIDEBAR & PAINEL CLÍNICO =================
  'Unidade de Neuro-reabilitação 4B': [
    'Neurorehabilitation Unit 4B',
    'Unidad de Neurorrehabilitación 4B',
    'Unité de Neuroréadaptation 4B',
  ],
  'Coorte 4B: Neurodesenvolvimento': [
    'Cohort 4B: Neurodevelopment',
    'Cohorte 4B: Neurodesarrollo',
    'Cohorte 4B : Neurodéveloppement',
  ],
  'Coorte 2A: Integração Sensorial': [
    'Cohort 2A: Sensory Integration',
    'Cohorte 2A: Integración Sensorial',
    'Cohorte 2A : Intégration Sensorielle',
  ],
  'Coorte 1C: Estimulação Precoce': [
    'Cohort 1C: Early Stimulation',
    'Cohorte 1C: Estimulación Temprana',
    'Cohorte 1C : Stimulation Précoce',
  ],
  'Buscar por nome, prontuário...': [
    'Search by name, record ID...',
    'Buscar por nombre, historial...',
    'Rechercher par nom, dossier...',
  ],
  'Condição Clínica Atendida': [
    'Clinical Condition',
    'Condición Clínica Atendida',
    'Condition Clinique Prise en Charge',
  ],
  'TEA (Autismo)': ['ASD (Autism)', 'TEA (Autismo)', 'TSA (Autisme)'],
  'Deficiência Intelectual': [
    'Intellectual Disability',
    'Discapacidad Intelectual',
    'Déficience Intellectuelle',
  ],
  'Atraso Motor / Coordenação': [
    'Motor Delay / Coordination',
    'Retraso Motor / Coordinación',
    'Retard Moteur / Coordination',
  ],
  'Hipersensibilidade Auditiva': [
    'Auditory Hypersensitivity',
    'Hipersensibilidad Auditiva',
    'Hypersensibilité Auditive',
  ],
  'Síndrome de Down': ['Down Syndrome', 'Síndrome de Down', 'Syndrome de Down'],
  'TDAH / Desregulação Vagal': [
    'ADHD / Vagal Dysregulation',
    'TDAH / Desregulación Vagal',
    'TDAH / Dysrégulation Vagale',
  ],
  'TDAH & Outros': ['ADHD & Others', 'TDAH y Otros', 'TDAH & Autres'],
  'Nível de Suporte (DSM-5)': [
    'Support Level (DSM-5)',
    'Nivel de Apoyo (DSM-5)',
    'Niveau de Soutien (DSM-5)',
  ],
  'Todos': ['All', 'Todos', 'Tous'],
  'Nível 1 (Leve)': ['Level 1 (Mild)', 'Nivel 1 (Leve)', 'Niveau 1 (Léger)'],
  'Nível 2 (Moderado)': ['Level 2 (Moderate)', 'Nivel 2 (Moderado)', 'Niveau 2 (Modéré)'],
  'Nível 3 (Basal)': ['Level 3 (Substantial)', 'Nivel 3 (Basal)', 'Niveau 3 (Basal)'],
  'Nível 3 (Basal / Alta Complexidade)': [
    'Level 3 (Substantial / High Complexity)',
    'Nivel 3 (Basal / Alta Complejidad)',
    'Niveau 3 (Basal / Haute Complexité)',
  ],
  'Apenas Meus Pacientes (LGPD)': [
    'Only My Patients (Privacy)',
    'Solo Mis Pacientes (Privacidad)',
    'Mes Patients Uniquement (RGPD)',
  ],
  'Pacientes Cadastrados': ['Registered Patients', 'Pacientes Registrados', 'Patients Enregistrés'],
  'Nenhum prontuário encontrado com os filtros atuais.': [
    'No medical records found for the current filters.',
    'No se encontraron historiales con los filtros actuales.',
    'Aucun dossier trouvé avec les filtres actuels.',
  ],
  'LGPD Conforme (Art. 11)': [
    'Privacy Compliant (LGPD Art. 11)',
    'Conforme LGPD (Art. 11)',
    'Conforme RGPD / LGPD',
  ],
  'Sigilo Ético Restrito': [
    'Restricted Ethical Confidentiality',
    'Confidencialidad Ética Restringida',
    'Confidentialité Éthique Restreinte',
  ],
  'Modo Somente Leitura': ['Read-Only Mode', 'Modo Solo Lectura', 'Mode Lecture Seule'],
  'Perfil Sensorial (SSP/SPM)': [
    'Sensory Profile (SSP/SPM)',
    'Perfil Sensorial (SSP/SPM)',
    'Profil Sensoriel (SSP/SPM)',
  ],
  'Neuroavaliação (Thaut RAS)': [
    'Neuroassessment (Thaut RAS)',
    'Neuroevaluación (Thaut RAS)',
    'Neuroévaluation (Thaut RAS)',
  ],
  'Modulação ao Vivo': ['Live Modulation', 'Modulación en Vivo', 'Modulation en Direct'],
  'Progresso (Recharts)': ['Progress (Recharts)', 'Progreso (Recharts)', 'Progrès (Recharts)'],
  'Baixar Laudo (PDF)': ['Download Report (PDF)', 'Descargar Informe (PDF)', 'Télécharger Rapport (PDF)'],
  'Baixar Rascunho (PDF)': ['Download Draft (PDF)', 'Descargar Borrador (PDF)', 'Télécharger Brouillon (PDF)'],
  'Baixar Laudo Finalizado (PDF)': [
    'Download Final Report (PDF)',
    'Descargar Informe Final (PDF)',
    'Télécharger Rapport Final (PDF)',
  ],
  'Gerando...': ['Generating...', 'Generando...', 'Génération...'],
  'Gerando PDF...': ['Generating PDF...', 'Generando PDF...', 'Génération PDF...'],
  'Gerando Laudo PDF...': ['Generating PDF Report...', 'Generando Informe PDF...', 'Génération du Rapport PDF...'],
  'Schema IA': ['AI Schema', 'Esquema IA', 'Schéma IA'],
  'Schema JSON': ['JSON Schema', 'Esquema JSON', 'Schéma JSON'],
  'Escola/APAE': ['School/APAE', 'Escuela/APAE', 'École/APAE'],
  'Pesquisa FHIR': ['FHIR Research', 'Investigación FHIR', 'Recherche FHIR'],
  'IA Preditiva & Fatores': [
    'Predictive AI & Factors',
    'IA Predictiva y Factores',
    'IA Prédictive & Facteurs',
  ],
  'Laudos Periciais (ANS/INSS)': [
    'Specialized Reports (ANS/INSS)',
    'Informes Periciales (ANS/INSS)',
    'Rapports Spécialisés (ANS/INSS)',
  ],
  'Prescrever Nova Sessão': [
    'Prescribe New Session',
    'Prescribir Nueva Sesión',
    'Prescrire une Nouvelle Séance',
  ],
  'Emergência / Pausa': ['Emergency / Pause', 'Emergencia / Pausa', 'Urgence / Pause'],
  'Acústica Parada': ['Audio Stopped', 'Acústica Detenida', 'Audio Arrêté'],
  'Abrir Tablet': ['Open Tablet', 'Abrir Tableta', 'Ouvrir Tablette'],
  'Abrir Tablet do Paciente': [
    'Open Patient Tablet',
    'Abrir Tableta del Paciente',
    'Ouvrir la Tablette du Patient',
  ],
  'Ver Tablet': ['View Tablet', 'Ver Tableta', 'Voir Tablette'],

  // ================= 4 CARDS DE RESUMO DO DASHBOARD =================
  'Perfil Sensorial Estruturado': [
    'Structured Sensory Profile',
    'Perfil Sensorial Estructurado',
    'Profil Sensoriel Structuré',
  ],
  'Ver 7 domínios acústicos →': [
    'View 7 acoustic domains →',
    'Ver 7 dominios acústicos →',
    'Voir 7 domaines acoustiques →',
  ],
  'Trilha Prescrita em Andamento': [
    'Active Prescribed Track',
    'Pista Prescrita en Curso',
    'Piste Prescrite en Cours',
  ],
  'Registro da Família (Cuidador)': [
    'Family Log (Caregiver)',
    'Registro Familiar (Cuidador)',
    'Journal Familial (Aidant)',
  ],
  'Exposição Acústica Segura': [
    'Safe Acoustic Exposure',
    'Exposición Acústica Segura',
    'Exposition Acoustique Sûre',
  ],
  '(Margem Segura)': ['(Safe Margin)', '(Margen Seguro)', '(Marge Sûre)'],

  // ================= MONITOR DE LATÊNCIA CRÍTICA =================
  'Monitor de Latência em Tempo Real': [
    'Real-Time Latency Monitor',
    'Monitor de Latencia en Tiempo Real',
    'Moniteur de Latence en Temps Réel',
  ],
  'Limite Crítico Configurado:': [
    'Configured Critical Threshold:',
    'Límite Crítico Configurado:',
    'Seuil Critique Configuré :',
  ],
  'Nenhum bloqueio motor registrado': [
    'No motor blocks recorded',
    'Ningún bloqueo motor registrado',
    'Aucun blocage moteur enregistré',
  ],
  'Sinal Sonoro Ativo': ['Audio Cue Active', 'Señal Sonora Activa', 'Signal Sonore Actif'],
  'Sinal Mudo': ['Audio Cue Muted', 'Señal Silenciada', 'Signal Muet'],
  'Testar Disparo (690ms)': [
    'Test Alert Trigger (690ms)',
    'Probar Disparo (690ms)',
    'Tester Déclenchement (690ms)',
  ],
  'Ajustar Limite Crítico': [
    'Adjust Critical Limit',
    'Ajustar Límite Crítico',
    'Ajuster le Seuil Critique',
  ],
  'Configuração do Limite Crítico de Latência Motora': [
    'Critical Motor Latency Threshold Configuration',
    'Configuración del Límite Crítico de Latencia Motora',
    'Configuration du Seuil Critique de Latence Motrice',
  ],
  'Define o tempo máximo de resposta tolerado antes do disparo automático de alertas visuais de sobrecarga sensorial ou hesitação.': [
    'Sets the maximum tolerated response time before automatically triggering visual alerts for sensory overload or hesitation.',
    'Define el tiempo máximo de respuesta tolerado antes de activar alertas visuales de sobrecarga sensorial o vacilación.',
    'Définit le temps de réponse maximal toléré avant le déclenchement automatique d’alertes visuelles de surcharge ou d’hésitation.',
  ],
  'Limite Atual:': ['Current Limit:', 'Límite Actual:', 'Seuil Actuel :'],
  'Faixa de Tolerância: 400ms (Rigoroso)': [
    'Tolerance Range: 400ms (Strict)',
    'Rango de Tolerancia: 400ms (Estricto)',
    'Plage de Tolérance : 400ms (Strict)',
  ],
  '850ms (Flexível)': ['850ms (Flexible)', '850ms (Flexible)', '850ms (Flexible)'],
  'Alerta Clínico de Latência Motora': [
    'Clinical Motor Latency Alert',
    'Alerta Clínica de Latencia Motora',
    'Alerte Clinique de Latence Motrice',
  ],
  'Pentatônica 3 Notas': ['3-Note Pentatonic', 'Pentatónica 3 Notas', 'Pentatonique 3 Notes'],
  'Desacelerar -4 BPM': ['Slow Down -4 BPM', 'Desacelerar -4 BPM', 'Ralentir -4 BPM'],
  'Pausa 20s': ['20s Pause', 'Pausa 20s', 'Pause 20s'],

  // ================= 4 CARDS DE MÉTRICAS PRINCIPAIS =================
  'Latência Motora': ['Motor Latency', 'Latencia Motora', 'Latence Motrice'],
  'Tempo de resposta tátil ao estímulo harmônico.': [
    'Tactile response time to the harmonic stimulus.',
    'Tiempo de respuesta táctil al estímulo armónico.',
    'Temps de réponse tactile au stimulus harmonique.',
  ],
  'ms atuais': ['ms current', 'ms actuales', 'ms actuels'],
  'Meta: 500ms': ['Goal: 500ms', 'Meta: 500ms', 'Objectif : 500ms'],
  'Meta NMT (500ms)': ['NMT Goal (500ms)', 'Meta NMT (500ms)', 'Objectif NMT (500ms)'],
  'Clique para Ampliar Análise': [
    'Click to Expand Analysis',
    'Haga clic para Ampliar Análisis',
    'Cliquer pour Agrandir l’Analyse',
  ],
  'Precisão Rítmica': ['Rhythmic Precision', 'Precisión Rítmica', 'Précision Rythmique'],
  'Precisão Rítmica & Offset': [
    'Rhythmic Precision & Offset',
    'Precisión Rítmica y Desfase',
    'Précision Rythmique & Décalage',
  ],
  'ms offset médio': ['ms mean offset', 'ms desfase medio', 'ms décalage moyen'],
  'Janela Segura': ['Safe Window', 'Ventana Segura', 'Fenêtre Sûre'],
  '0ms (Ideal Metrônomo)': [
    '0ms (Metronome Ideal)',
    '0ms (Metrónomo Ideal)',
    '0ms (Métronome Idéal)',
  ],
  '-150ms (Antecipação)': ['-150ms (Anticipation)', '-150ms (Anticipación)', '-150ms (Anticipation)'],
  'Janela +150ms': ['+150ms Window', 'Ventana +150ms', 'Fenêtre +150ms'],
  '+50ms (Atraso)': ['+50ms (Lag)', '+50ms (Retraso)', '+50ms (Retard)'],
  'Índice de Sincronia:': ['Synchrony Index:', 'Índice de Sincronía:', 'Indice de Synchronie :'],
  'Índice de Sincronia': ['Synchrony Index', 'Índice de Sincronía', 'Indice de Synchronie'],
  'Índice de Aderência': ['Adherence Index', 'Índice de Adherencia', 'Indice d’Adhésion'],
  'Engajamento Semanal': ['Weekly Engagement', 'Compromiso Semanal', 'Engagement Hebdomadaire'],
  'Comparativo minutos planejados vs executados na semana atual.': [
    'Planned vs. completed minutes in the current week.',
    'Comparativa de minutos planificados vs. ejecutados en la semana actual.',
    'Comparaison minutes prévues vs réalisées cette semaine.',
  ],
  'min totais': ['total min', 'min totales', 'min totales'],
  'Seg': ['Mon', 'Lun', 'Lun'],
  'Ter': ['Tue', 'Mar', 'Mar'],
  'Qua': ['Wed', 'Mié', 'Mer'],
  'Qui': ['Thu', 'Jue', 'Jeu'],
  'Sex': ['Fri', 'Vie', 'Ven'],
  'Sáb': ['Sat', 'Sáb', 'Sam'],
  'Dom': ['Sun', 'Dom', 'Dim'],
  'Ativo': ['Active', 'Activo', 'Actif'],
  'Escuta': ['Listening', 'Escucha', 'Écoute'],
  'Síntese de Telemetria Automatizada': [
    'Automated Telemetry Synthesis',
    'Síntesis de Telemetría Automatizada',
    'Synthèse de Télémétrie Automatisée',
  ],
  'Padrão de Resposta:': ['Response Pattern:', 'Patrón de Respuesta:', 'Schéma de Réponse :'],
  'Anomalia Detectada:': ['Detected Anomaly:', 'Anomalía Detectada:', 'Anomalie Détectée :'],
  'Recomendação Terapêutica:': [
    'Therapeutic Recommendation:',
    'Recomendación Terapéutica:',
    'Recommandation Thérapeutique :',
  ],
  'Aplicar Recomendação na Prescrição': [
    'Apply Recommendation to Prescription',
    'Aplicar Recomendación en la Prescripción',
    'Appliquer la Recommandation à la Prescription',
  ],
  'Reavaliar com IA': ['Re-evaluate with AI', 'Reevaluar con IA', 'Réévaluer par IA'],
  'Analisando...': ['Analyzing...', 'Analizando...', 'Analyse en cours...'],

  // ================= GRÁFICOS & COMPARATIVO 10 SESSÕES =================
  'Comparativo: Últimas 10 Sessões (Latência vs Engajamento Rítmico)': [
    'Comparison: Last 10 Sessions (Latency vs. Rhythmic Engagement)',
    'Comparativa: Últimas 10 Sesiones (Latencia vs. Compromiso Rítmico)',
    'Comparatif : 10 Dernières Séances (Latence vs Engagement Rythmique)',
  ],
  'Histórico Geral Longitudinal (Todas as Sessões)': [
    'Full Longitudinal History (All Sessions)',
    'Historial General Longitudinal (Todas las Sesiones)',
    'Historique Longitudinal Complet (Toutes les Séances)',
  ],
  'Visualização Gráfica Vetorial com Recharts • NMT Standard': [
    'Vector Chart Visualization with Recharts • NMT Standard',
    'Visualización Gráfica Vectorial con Recharts • Estándar NMT',
    'Visualisation Graphique Vectorielle Recharts • Standard NMT',
  ],
  'Redução de Latência (10 sessões)': [
    'Latency Reduction (10 sessions)',
    'Reducción de Latencia (10 sesiones)',
    'Réduction de Latence (10 séances)',
  ],
  'Ganho de Engajamento Rítmico': [
    'Rhythmic Engagement Gain',
    'Ganancia de Compromiso Rítmico',
    'Gain d’Engagement Rythmique',
  ],
  'Estabilidade / Dispersão (±σ)': [
    'Stability / Dispersion (±σ)',
    'Estabilidad / Dispersión (±σ)',
    'Stabilité / Dispersion (±σ)',
  ],
  'Correlação de Entrainment NMT': [
    'NMT Entrainment Correlation',
    'Correlación de Entrainment NMT',
    'Corrélation d’Entraînement NMT',
  ],
  'Maior sincronia = menor tempo de resposta': [
    'Higher synchrony = faster motor response',
    'Mayor sincronía = menor tiempo de respuesta',
    'Meilleure synchronie = temps de réponse réduit',
  ],
  'Comparativo Bi-Axial (Latência × Ritmo)': [
    'Dual-Axis Comparison (Latency × Rhythm)',
    'Comparativa Biaxial (Latencia × Ritmo)',
    'Comparatif Bi-Axial (Latence × Rythme)',
  ],
  'Curva de Latência com Desvio (±σ)': [
    'Latency Curve with Dispersion (±σ)',
    'Curva de Latencia con Desviación (±σ)',
    'Courbe de Latence avec Écart (±σ)',
  ],
  'Engajamento Rítmico por Sessão': [
    'Rhythmic Engagement per Session',
    'Compromiso Rítmico por Sesión',
    'Engagement Rythmique par Séance',
  ],
  'Cadência & Timbre:': ['Tempo & Timbre:', 'Cadencia y Timbre:', 'Tempo & Timbre :'],
  'Configuração Acústica:': ['Acoustic Setup:', 'Configuración Acústica:', 'Configuration Acoustique :'],
  'Consistência (Dispersão):': ['Consistency (Dispersion):', 'Consistencia (Dispersión):', 'Consistance (Dispersion) :'],
  'Consistência (σ)': ['Consistency (σ)', 'Consistencia (σ)', 'Consistance (σ)'],
  'Intervenção / Marco:': ['Intervention / Milestone:', 'Intervención / Hito:', 'Intervention / Jalon :'],
  'Exportar Laudo (PDF)': ['Export Report (PDF)', 'Exportar Informe (PDF)', 'Exporter Rapport (PDF)'],
  'precisão': ['precision', 'precisión', 'précision'],
  'Alta': ['High', 'Alta', 'Élevée'],
  'Últimas 10': ['Last 10', 'Últimas 10', '10 Dernières'],
  'Últimas 5': ['Last 5', 'Últimas 5', '5 Dernières'],
  'Classificação NMT': ['NMT Classification', 'Clasificación NMT', 'Classification NMT'],
  'Janela Terapêutica': ['Therapeutic Window', 'Ventana Terapéutica', 'Fenêtre Thérapeutique'],
  'Margem de Segurança': ['Safety Margin', 'Margen de Seguridad', 'Marge de Sécurité'],
  'Modo de Análise:': ['Analysis Mode:', 'Modo de Análisis:', 'Mode d’Analyse :'],
  'Offset Médio': ['Mean Offset', 'Desfase Medio', 'Décalage Moyen'],
  'Offset Rítmico': ['Rhythmic Offset', 'Desfase Rítmico', 'Décalage Rythmique'],
  'Sessão Mais Sustentada': ['Longest Sustained Session', 'Sesión Más Sostenida', 'Séance la Plus Soutenue'],
  'Contato (ms)': ['Contact (ms)', 'Contacto (ms)', 'Contact (ms)'],
  'Latência (ms)': ['Latency (ms)', 'Latencia (ms)', 'Latence (ms)'],
  '# Toque': ['# Tap', '# Toque', '# Touche'],

  // ================= AVALIAÇÃO LONGITUDINAL & PRESCRITOR =================
  'Avaliação Longitudinal da Sessão': [
    'Longitudinal Session Assessment',
    'Evaluación Longitudinal de la Sesión',
    'Évaluation Longitudinale de la Séance',
  ],
  'Escalas Likert e Parecer Clínico Neuromusical': [
    'Likert Scales & Neuromusical Clinical Notes',
    'Escalas Likert y Concepto Clínico Neuromusical',
    'Échelles de Likert & Avis Clinique Neuromusical',
  ],
  'Atenção Sustentada & Foco': [
    'Sustained Attention & Focus',
    'Atención Sostenida y Enfoque',
    'Attention Soutenue & Concentration',
  ],
  '(Tempo em tarefa musical) Nível 4 - Alta Consistência': [
    '(Time on musical task) Level 4 - High Consistency',
    '(Tiempo en tarea musical) Nivel 4 - Alta Consistencia',
    '(Temps sur tâche musicale) Niveau 4 - Haute Consistance',
  ],
  'Regulação Emocional & Humor': [
    'Emotional Regulation & Mood',
    'Regulación Emocional y Estado de Ánimo',
    'Régulation Émotionnelle & Humeur',
  ],
  '(Ausência de estressores) Nível 4 - Calmo e Cooperativo': [
    '(Absence of stressors) Level 4 - Calm & Cooperative',
    '(Ausencia de estresores) Nivel 4 - Calmado y Cooperativo',
    '(Absence de stresseurs) Niveau 4 - Calme et Coopératif',
  ],
  'Previsibilidade e Controle Motor': [
    'Predictability & Motor Control',
    'Previsibilidad y Control Motor',
    'Prévisibilité et Contrôle Moteur',
  ],
  '(Coordenação visuo-motora) Nível 3 - Coordenação Funcional': [
    '(Visuomotor coordination) Level 3 - Functional Coordination',
    '(Coordinación visomotora) Nivel 3 - Coordinación Funcional',
    '(Coordination visuomotrice) Niveau 3 - Coordination Fonctionnelle',
  ],
  '1. Disperso': ['1. Distracted', '1. Disperso', '1. Distrait'],
  '2. Flutuante': ['2. Fluctuating', '2. Fluctuante', '2. Fluctuant'],
  '3. Moderado': ['3. Moderate', '3. Moderado', '3. Modéré'],
  '4. Estável': ['4. Stable', '4. Estable', '4. Stable'],
  '5. Ótimo': ['5. Optimal', '5. Óptimo', '5. Optimal'],
  '1. Agitado': ['1. Agitated', '1. Agitado', '1. Agité'],
  '2. Tenso': ['2. Tense', '2. Tenso', '2. Tendu'],
  '3. Neutro': ['3. Neutral', '3. Neutro', '3. Neutre'],
  '4. Calmo': ['4. Calm', '4. Calmado', '4. Calme'],
  '5. Radiante': ['5. Radiant', '5. Radiante', '5. Radieux'],
  '1. Hesitante': ['1. Hesitant', '1. Vacilante', '1. Hésitant'],
  '2. Instável': ['2. Unstable', '2. Inestable', '2. Instable'],
  '3. Funcional': ['3. Functional', '3. Funcional', '3. Fonctionnel'],
  '4. Fluído': ['4. Fluid', '4. Fluido', '4. Fluide'],
  '5. Automatizado': ['5. Automated', '5. Automatizado', '5. Automatisé'],
  'Parecer Qualitativo do Terapeuta': [
    'Therapist Qualitative Assessment',
    'Concepto Cualitativo del Terapeuta',
    'Avis Qualitatif du Thérapeute',
  ],
  'Cruzado com relato da família': [
    'Cross-checked with family log',
    'Contrastado con relato familiar',
    'Croisé avec le retour familial',
  ],
  'Sob sigilo médico-terapêutico': [
    'Under clinical confidentiality',
    'Bajo secreto clínico-terapéutico',
    'Sous secret médico-thérapeutique',
  ],
  '🔒 Sigilo LGPD Ativo': ['🔒 Privacy Lock Active', '🔒 Sigilo LGPD Activo', '🔒 Confidentialité Active'],
  'Salvar Rascunho': ['Save Draft', 'Guardar Borrador', 'Enregistrer le Brouillon'],
  'Assinar & Auditar Sessão': [
    'Sign & Audit Session',
    'Firmar y Auditar Sesión',
    'Signer & Auditer la Séance',
  ],
  'Assinatura Bloqueada (LGPD)': [
    'Signature Locked (Privacy)',
    'Firma Bloqueada (LGPD)',
    'Signature Bloquée (RGPD)',
  ],
  'Prescritor Dinâmico de Trilha Acústica': [
    'Dynamic Acoustic Track Prescriber',
    'Prescriptor Dinámico de Pista Acústica',
    'Prescripteur Dynamique de Piste Acoustique',
  ],
  'Sincronização Direta com o Tablet Sensorial de Lucas': [
    'Direct Sync with Patient Sensory Tablet',
    'Sincronización Directa con la Tableta Sensorial',
    'Synchronisation Directe avec la Tablette Sensorielle',
  ],
  'Tablet Pareado': ['Tablet Paired', 'Tableta Emparejada', 'Tablette Appairée'],
  '1. Escala Terapêutica & Carga Cognitiva': [
    '1. Therapeutic Scale & Cognitive Load',
    '1. Escala Terapéutica y Carga Cognitiva',
    '1. Gamme Thérapeutique & Charge Cognitive',
  ],
  '3 Notas Ativas (Alívio)': ['3 Active Notes (Relief)', '3 Notas Activas (Alivio)', '3 Notes Actives (Allègement)'],
  '5 Notas Ativas': ['5 Active Notes', '5 Notas Activas', '5 Notes Actives'],
  '⭐ Pentatônica (3 Notas)': ['⭐ Pentatonic (3 Notes)', '⭐ Pentatónica (3 Notas)', '⭐ Pentatonique (3 Notes)'],
  'Baixa Carga': ['Low Load', 'Baja Carga', 'Faible Charge'],
  'C4, E4, G4 • Redução imediata de dispersão': [
    'C4, E4, G4 • Immediate distraction reduction',
    'C4, E4, G4 • Reducción inmediata de dispersión',
    'C4, E4, G4 • Réduction immédiate de la dispersion',
  ],
  '5 Notas • Exploração motora livre': [
    '5 Notes • Free motor exploration',
    '5 Notas • Exploración motora libre',
    '5 Notes • Exploration motrice libre',
  ],
  '5 Notas • Foco reflexivo': [
    '5 Notes • Reflective focus',
    '5 Notas • Enfoque reflexivo',
    '5 Notes • Concentration réflexive',
  ],
  '2. Cadência / Andamento Musical (BPM)': [
    '2. Musical Tempo / Cadence (BPM)',
    '2. Cadencia / Tempo Musical (BPM)',
    '2. Cadence / Tempo Musical (BPM)',
  ],
  'Ajuste fino de andamento com sincronização instantânea no tablet do paciente.': [
    'Fine tempo adjustment with instant sync to the patient tablet.',
    'Ajuste fino de tempo con sincronización instantánea en la tableta del paciente.',
    'Réglage fin du tempo avec synchronisation instantanée sur la tablette du patient.',
  ],
  '3. Alternância de Timbre dos Instrumentos': [
    '3. Instrument Timbre Switching',
    '3. Alternancia de Timbre de Instrumentos',
    '3. Alternance des Timbres Instrumentaux',
  ],
  '🪵 Madeira (Marimba)': ['🪵 Wood (Marimba)', '🪵 Madera (Marimba)', '🪵 Bois (Marimba)'],
  'Ressonância suave': ['Soft resonance', 'Resonancia suave', 'Résonance douce'],
  '🪈 Flauta Doce': ['🪈 Gentle Flute', '🪈 Flauta Dulce', '🪈 Flûte Douce'],
  'Zero transiente / sopro': ['Zero transient / breath', 'Cero transitorio / soplo', 'Zéro transitoire / souffle'],
  '🥁 Percussão (Kalimba)': ['🥁 Percussion (Kalimba)', '🥁 Percusión (Kalimba)', '🥁 Percussion (Kalimba)'],
  'Toque tátil nítido': ['Crisp tactile touch', 'Toque táctil nítido', 'Toucher tactile précis'],
  '💧 Gotas de Água': ['💧 Water Droplets', '💧 Gotas de Agua', '💧 Gouttes d’Eau'],
  'Relaxamento vagal': ['Vagal relaxation', 'Relajación vagal', 'Relaxation vagale'],
  '🔔 Sinos Tibetanos': ['🔔 Tibetan Bells', '🔔 Campanas Tibetanas', '🔔 Cloches Tibétaines'],
  'Harmônicos filtrados': ['Filtered harmonics', 'Armónicos filtrados', 'Harmoniques filtrées'],
  'Pré-escuta:': ['Preview:', 'Preescucha:', 'Pré-écoute :'],
  'Teto Limiter digital de referência (65 dBA — Anti-Sobrecarga Sensorial)': [
    'Reference Digital Limiter Ceiling (65 dBA — Anti-Sensory Overload)',
    'Tope Limitador digital de referencia (65 dBA — Antisobrecarga Sensorial)',
    'Plafond Limiteur numérique de référence (65 dBA — Anti-Surcharge Sensorielle)',
  ],
  'Aviso acústico: o limitador atua apenas no ganho digital; o volume real emitido depende do aparelho, do volume do sistema e do fone de ouvido utilizado.': [
    'Acoustic notice: the limiter controls digital gain only; actual sound output depends on the device, OS volume, and headphones used.',
    'Aviso acústico: el limitador actúa solo en la ganancia digital; el volumen real depende del dispositivo, volumen del sistema y auriculares utilizados.',
    'Avis acoustique : le limiteur agit uniquement sur le gain numérique ; le volume réel dépend de l’appareil, du volume système et du casque utilisé.',
  ],
  'Ataque Suave Anti-Sobressalto (Rampa exponencial ≥60ms)': [
    'Soft Anti-Startle Attack (Exponential ramp ≥60ms)',
    'Ataque Suave Antisobresalto (Rampa exponencial ≥60ms)',
    'Attaque Douce Anti-Sursaut (Rampe exponentielle ≥60ms)',
  ],
  'Salvar e Atualizar Tablet de Lucas': [
    'Save & Sync Patient Tablet',
    'Guardar y Actualizar Tableta del Paciente',
    'Enregistrer & Synchroniser la Tablette',
  ],

  // ================= CENTRAL DE NOTIFICAÇÕES =================
  'Central de Notificações': [
    'Notification Center',
    'Centro de Notificaciones',
    'Centre de Notifications',
  ],
  'Marcar lidas': ['Mark all read', 'Marcar leídas', 'Tout marquer lu'],
  'Todas as notificações em dia': [
    'All notifications up to date',
    'Todas las notificaciones al día',
    'Toutes les notifications sont à jour',
  ],
  'Sessões': ['Sessions', 'Sesiones', 'Séances'],
  'Laudos de IA': ['AI Reports', 'Informes de IA', 'Rapports IA'],
  'Nenhuma notificação encontrada': [
    'No notifications found',
    'No se encontraron notificaciones',
    'Aucune notification trouvée',
  ],
  'Todos os alertas para o filtro selecionado foram visualizados.': [
    'All alerts for the selected filter have been viewed.',
    'Se han visualizado todas las alertas para el filtro seleccionado.',
    'Toutes les alertes pour le filtre sélectionné ont été consultées.',
  ],
  'Agora mesmo': ['Just now', 'Ahora mismo', 'À l’instant'],
  'Revisar Laudo IA': ['Review AI Report', 'Revisar Informe IA', 'Réviser le Rapport IA'],
  'Abrir Laudo IA': ['Open AI Report', 'Abrir Informe IA', 'Ouvrir le Rapport IA'],
  'Ver Laudo de IA': ['View AI Report', 'Ver Informe de IA', 'Voir le Rapport IA'],
  'Ver Prescrição': ['View Prescription', 'Ver Prescripción', 'Voir la Prescription'],
  'Abrir Prontuário': ['Open Record', 'Abrir Historial', 'Ouvrir le Dossier'],
  'Ver Gráfico Recharts': ['View Recharts Graph', 'Ver Gráfico Recharts', 'Voir Graphique Recharts'],
  '+ Laudo IA Concluído': ['+ AI Report Ready', '+ Informe IA Listo', '+ Rapport IA Prêt'],
  '+ Nova Sessão': ['+ New Session', '+ Nueva Sesión', '+ Nouvelle Séance'],

  // ================= LAUDO CLÍNICO & RASCUNHO IA =================
  'Laudo Analítico Estruturado de Musicoterapia': [
    'Structured Analytical Music Therapy Report',
    'Informe Analítico Estructurado de Musicoterapia',
    'Rapport Analytique Structuré de Musicothérapie',
  ],
  'RASCUNHO · APOIO DE IA': ['DRAFT · AI-ASSISTED', 'BORRADOR · APOYO IA', 'BROUILLON · ASSISTÉ IA'],
  'REVISADO E ASSINADO': ['REVIEWED & SIGNED', 'REVISADO Y FIRMADO', 'RÉVISÉ ET SIGNÉ'],
  'Reavaliar com Gemini': ['Re-evaluate with Gemini', 'Reevaluar con Gemini', 'Réévaluer avec Gemini'],
  'Processando Telemetria...': [
    'Processing Telemetry...',
    'Procesando Telemetría...',
    'Traitement de la Télémétrie...',
  ],
  'Laudo Clínico Formal': ['Formal Clinical Report', 'Informe Clínico Formal', 'Rapport Clinique Formel'],
  'Schema Telemetria NMT (Draft-07)': [
    'NMT Telemetry Schema (Draft-07)',
    'Esquema Telemetría NMT (Draft-07)',
    'Schéma Télémétrie NMT (Draft-07)',
  ],
  'JSON Prontuário Completo': ['Full Record JSON', 'JSON Historial Completo', 'JSON Dossier Complet'],
  '1. Telemetria Quantitativa Consolidada': [
    '1. Consolidated Quantitative Telemetry',
    '1. Telemetría Cuantitativa Consolidada',
    '1. Télémétrie Quantitative Consolidée',
  ],
  'Latência Média Atual': ['Current Mean Latency', 'Latencia Media Actual', 'Latence Moyenne Actuelle'],
  'Redução da Latência': ['Latency Reduction', 'Reducción de Latencia', 'Réduction de Latence'],
  'Ganho substancial de resposta': [
    'Substantial response gain',
    'Ganancia sustancial de respuesta',
    'Gain substantiel de réponse',
  ],
  '2. Sinais de Sobrecarga Sensorial & Autorregulação': [
    '2. Sensory Overload Signs & Self-Regulation',
    '2. Signos de Sobrecarga Sensorial y Autorregulación',
    '2. Signes de Surcharge Sensorielle & Autorégulation',
  ],
  'Ganhos de Autorregulação Observados:': [
    'Observed Self-Regulation Gains:',
    'Logros de Autorregulación Observados:',
    'Gains d’Autorégulation Observés :',
  ],
  'Alerta Clínico': ['Clinical Alert', 'Alerta Clínica', 'Alerte Clinique'],
  '3. Ajustes Práticos de Parâmetros Musicais Recomendados': [
    '3. Recommended Musical Parameter Adjustments',
    '3. Ajustes Prácticos de Parámetros Musicales Recomendados',
    '3. Ajustements Recommandés des Paramètres Musicaux',
  ],
  'Aplicar Diretamente no Prescritor': [
    'Apply Directly to Prescriber',
    'Aplicar Directamente al Prescriptor',
    'Appliquer Directement au Prescripteur',
  ],
  'Andamento Prescrito': ['Prescribed Tempo', 'Tempo Prescrito', 'Tempo Prescrit'],
  'Escala Recomendada': ['Recommended Scale', 'Escala Recomendada', 'Gamme Recommandée'],
  'Teto Limiter (Referência) & Ataque': [
    'Limiter Ceiling (Reference) & Attack',
    'Tope Limitador (Referencia) y Ataque',
    'Plafond Limiteur (Référence) & Attaque',
  ],
  'Confirmar Revisão e Finalizar Laudo': [
    'Confirm Review & Finalize Report',
    'Confirmar Revisión y Finalizar Informe',
    'Confirmer la Révision et Finaliser le Rapport',
  ],
  'Reabrir como Rascunho': ['Reopen as Draft', 'Reabrir como Borrador', 'Rouvrir en Brouillon'],

  // ================= MODULAÇÃO, PRADO, CUIDADOR, PERFIL SENSORIAL =================
  'Sedação Vagal': ['Vagal Calming', 'Sedación Vagal', 'Apaisement Vagal'],
  'Repouso Respiratório': ['Respiratory Rest', 'Reposo Respiratorio', 'Repos Respiratoire'],
  'Transição Atencional': ['Attentional Transition', 'Transición Atencional', 'Transition Attentionnelle'],
  'Ativação Motora': ['Motor Activation', 'Activación Motora', 'Activation Motrice'],
  'Foco Cognitivo': ['Cognitive Focus', 'Enfoque Cognitivo', 'Concentration Cognitive'],
  'Coordenação Rítmica': ['Rhythmic Coordination', 'Coordinación Rítmica', 'Coordination Rythmique'],
  'Coordenação Motora': ['Motor Coordination', 'Coordinación Motora', 'Coordination Motrice'],
  'Acolhimento': ['Emotional Warmth', 'Acogimiento', 'Accueil Affectif'],
  'Acolhimento Afetivo': ['Affective Warmth', 'Acogimiento Afectivo', 'Accueil Affectif'],
  'Relaxamento Vagal': ['Vagal Relaxation', 'Relajación Vagal', 'Relaxation Vagale'],
  'Estimulação Lúdica': ['Playful Stimulation', 'Estimulación Lúdica', 'Stimulation Ludique'],
  'Engajamento Lúdico': ['Playful Engagement', 'Compromiso Lúdico', 'Engagement Ludique'],
  'Dó Suave (C4)': ['Soft C (C4)', 'Do Suave (C4)', 'Do Doux (C4)'],
  'Ré Sereno (D4)': ['Serene D (D4)', 'Re Sereno (D4)', 'Ré Serein (D4)'],
  'Mi Cristalino (E4)': ['Crystal E (E4)', 'Mi Cristalino (E4)', 'Mi Cristallin (E4)'],
  'Sol Harmônico (G4)': ['Harmonic G (G4)', 'Sol Armónico (G4)', 'Sol Harmonique (G4)'],
  'Lá Acolhedor (A4)': ['Warm A (A4)', 'La Acogedor (A4)', 'La Chaleureux (A4)'],
  'Eu Quero Comunicar (Prancha Visual Tátil)': [
    'I Want to Communicate (Tactile AAC Board)',
    'Quiero Comunicar (Tablero Visual Táctil)',
    'Je Veux Communiquer (Tableau Visuel Tactile)',
  ],
  'Respiração 4-4-6': ['4-4-6 Breathing', 'Respiración 4-4-6', 'Respiration 4-4-6'],
  'Ativo na Sessão': ['Active in Session', 'Activo en la Sesión', 'Actif en Séance'],
  'Cadência Ativa:': ['Active Tempo:', 'Cadencia Activa:', 'Tempo Actif :'],
  'Improvisação (GIM)': ['Improvisation (GIM)', 'Improvisación (GIM)', 'Improvisation (GIM)'],
  'Modo Dórico Suave': ['Soft Dorian Mode', 'Modo Dórico Suave', 'Mode Dorien Doux'],
  'Últimos acordes explorados:': [
    'Recent chords explored:',
    'Últimos acordes explorados:',
    'Derniers accords explorés :',
  ],
  '✓ Aceitar e Aplicar Redução Imediata no Tablet': [
    '✓ Accept & Apply Immediate Reduction on Tablet',
    '✓ Aceptar y Aplicar Reducción Inmediata en Tableta',
    '✓ Accepter & Appliquer la Réduction sur Tablette',
  ],
  'Modos do Dia': ['Day Modes', 'Modos del Día', 'Modes du Jour'],
  'Manhã / Tarde / Noite': ['Morning / Afternoon / Night', 'Mañana / Tarde / Noche', 'Matin / Après-midi / Soir'],
  'SOS Sensorial': ['Sensory SOS', 'SOS Sensorial', 'SOS Sensoriel'],
  'Momentos Críticos': ['Critical Moments', 'Momentos Críticos', 'Moments Critiques'],
  'Diário & IA': ['Diary & AI', 'Diario e IA', 'Journal & IA'],
  'Padrões Detectados': ['Detected Patterns', 'Patrones Detectados', 'Tendances Détectées'],
  'Relatório Mensal': ['Monthly Report', 'Informe Mensual', 'Rapport Mensuel'],
  'Visão Familiar': ['Family View', 'Vista Familiar', 'Vue Familiale'],
  'Calmo & Focado': ['Calm & Focused', 'Calmado y Enfocado', 'Calme & Concentré'],
  'Evidência:': ['Evidence:', 'Evidencia:', 'Preuve :'],
  'Grandes Conquistas do Mês:': [
    'Key Milestones of the Month:',
    'Grandes Logros del Mes:',
    'Grandes Réussites du Mois :',
  ],
  'Momentos que Aqueceram o Coração:': [
    'Heartwarming Moments:',
    'Momentos que Alegraron el Corazón:',
    'Moments Précieux :',
  ],
  'Aplicar Parâmetros SSP no Tablet': [
    'Apply SSP Parameters to Tablet',
    'Aplicar Parámetros SSP en Tableta',
    'Appliquer les Paramètres SSP sur Tablette',
  ],
  'BPM Ideal de Regulação Vestibular': [
    'Ideal BPM for Vestibular Regulation',
    'BPM Ideal de Regulación Vestibular',
    'BPM Idéal de Régulation Vestibulaire',
  ],
  'BPM Ótimo': ['Optimal BPM', 'BPM Óptimo', 'BPM Optimal'],
  'Perfil Auditivo (7 Domínios)': [
    'Auditory Profile (7 Domains)',
    'Perfil Auditivo (7 Dominios)',
    'Profil Auditif (7 Domaines)',
  ],
  'Perfil Tátil-Proprioceptivo': [
    'Tactile-Proprioceptive Profile',
    'Perfil Táctil-Propioceptivo',
    'Profil Tactile-Proprioceptif',
  ],
  'Perfil Vestibular & Vagal': [
    'Vestibular & Vagal Profile',
    'Perfil Vestibular y Vagal',
    'Profil Vestibulaire & Vagal',
  ],
  'Síntese Gemini NMT IA': ['Gemini NMT AI Synthesis', 'Síntesis Gemini NMT IA', 'Synthèse Gemini NMT IA'],

  // ================= ESCOLA/APAE, PESQUISA, USUÁRIOS, PERFIL, SETTINGS =================
  'Aderência Média': ['Average Adherence', 'Adherencia Media', 'Adhésion Moyenne'],
  'Benefício Escolar:': ['School Benefit:', 'Beneficio Escolar:', 'Bénéfice Scolaire :'],
  'Distribuição por Nível de Suporte (TEA):': [
    'Distribution by Support Level (ASD):',
    'Distribución por Nivel de Apoyo (TEA):',
    'Répartition par Niveau de Soutien (TSA) :',
  ],
  'Impacto Social e Clínico para Prestação de Contas (Convênios / SUS / FNAS)': [
    'Social & Clinical Impact for Reporting (Grants / Public Health)',
    'Impacto Social y Clínico para Rendición de Cuentas',
    'Impact Social et Clinique pour Rapports Institutionnels',
  ],
  'Recomendação Pedagógica:': [
    'Pedagogical Recommendation:',
    'Recomendación Pedagógica:',
    'Recommandation Pédagogique :',
  ],
  'Relatório Auditado por:': ['Report Audited by:', 'Informe Auditado por:', 'Rapport Audité par :'],
  'Relatório para Financiadores': [
    'Funder Report',
    'Informe para Financiadores',
    'Rapport pour Financeurs',
  ],
  'Sessões / Mês': ['Sessions / Month', 'Sesiones / Mes', 'Séances / Mois'],
  'Telemetria contínua': ['Continuous telemetry', 'Telemetría continua', 'Télémétrie continue'],
  'Índice RAS': ['RAS Index', 'Índice RAS', 'Indice RAS'],
  'Latência Média': ['Mean Latency', 'Latencia Media', 'Latence Moyenne'],
  'Parâmetros Acústicos': ['Acoustic Parameters', 'Parámetros Acústicos', 'Paramètres Acoustiques'],
  'Sono Prévio': ['Prior Sleep', 'Sueño Previo', 'Sommeil Préalable'],
  'Título do Projeto:': ['Project Title:', 'Título del Proyecto:', 'Titre du Projet :'],
  'Abrir no Painel Clínico': [
    'Open in Clinical Dashboard',
    'Abrir en el Panel Clínico',
    'Ouvrir dans le Tableau Clinique',
  ],
  'Aderência Semanal Média': [
    'Average Weekly Adherence',
    'Adherencia Semanal Media',
    'Adhésion Hebdomadaire Moyenne',
  ],
  'Credenciais & Dados': ['Credentials & Data', 'Credenciales y Datos', 'Identifiants & Données'],
  'Diagnóstico de Base:': ['Primary Diagnosis:', 'Diagnóstico Base:', 'Diagnostic Principal :'],
  'Especialidades & Certificações': [
    'Specialties & Certifications',
    'Especialidades y Certificaciones',
    'Spécialités & Certifications',
  ],
  'Ganho / Redução': ['Gain / Reduction', 'Ganancia / Reducción', 'Gain / Réduction'],
  'Histórico Consolidado de Pacientes': [
    'Consolidated Patient History',
    'Historial Consolidado de Pacientes',
    'Historique Consolidé des Patients',
  ],
  'Latência Atual': ['Current Latency', 'Latencia Actual', 'Latence Actuelle'],
  'Latência Basal': ['Baseline Latency', 'Latencia Basal', 'Latence Basale'],
  'Progresso de Redução': ['Reduction Progress', 'Progreso de Reducción', 'Progrès de Réduction'],
  'Redução Média de Latência': [
    'Average Latency Reduction',
    'Reducción Media de Latencia',
    'Réduction Moyenne de Latence',
  ],
  'Sessões Realizadas': ['Completed Sessions', 'Sesiones Realizadas', 'Séances Réalisées'],
  '+ Incluir Aluno / Paciente': ['+ Add Student / Patient', '+ Agregar Alumno / Paciente', '+ Ajouter Élève / Patient'],
  '+ Incluir Instituição': ['+ Add Institution', '+ Agregar Institución', '+ Ajouter Institution'],
  '+ Incluir Tutor / Familiar': ['+ Add Caregiver / Family', '+ Agregar Tutor / Familiar', '+ Ajouter Aidant / Famille'],
  'Gestão Centralizada': ['Centralized Management', 'Gestión Centralizada', 'Gestion Centralisée'],
  'Importar (.csv)': ['Import (.csv)', 'Importar (.csv)', 'Importer (.csv)'],
  'Instituições Solicitantes': [
    'Requesting Institutions',
    'Instituciones Solicitantes',
    'Institutions Demandeuses',
  ],
  'Portal da Família': ['Family Portal', 'Portal Familiar', 'Portail Famille'],
  'Ver Prontuário': ['View Record', 'Ver Historial', 'Voir le Dossier'],
  'Projeção Preditiva': ['Predictive Projection', 'Proyección Predictiva', 'Projection Prédictive'],
  'Meta em 6-8 sessões': ['Goal in 6-8 sessions', 'Meta en 6-8 sesiones', 'Objectif en 6-8 séances'],
  'Regressão de Fatores': ['Factor Regression', 'Regresión de Factores', 'Régression de Facteurs'],
  'Alerta de Plateau': ['Plateau Alert', 'Alerta de Meseta', 'Alerte de Plateau'],
  'Estagnação <5%': ['Stagnation <5%', 'Estancamiento <5%', 'Stagnation <5%'],
  'Transcrição Whisper': ['Whisper Transcription', 'Transcripción Whisper', 'Transcription Whisper'],
  'Análise de Sentimento': ['Sentiment Analysis', 'Análisis de Sentimiento', 'Analyse de Sentiment'],
  '1. Planos (ANS)': ['1. Health Plans (ANS)', '1. Seguros (ANS)', '1. Assurances Santé (ANS)'],
  'Eficácia Trimestral': ['Quarterly Efficacy', 'Eficacia Trimestral', 'Efficacité Trimestrielle'],
  '2. INSS / BPC': ['2. Disability Benefit (INSS)', '2. Discapacidad (INSS)', '2. Prestation Invalidité (INSS)'],
  'Perícia LOAS': ['Social Security Review', 'Peritaje LOAS', 'Expertise Sociale'],
  '3. Escolar (AEE)': ['3. School (Special Ed)', '3. Escolar (AEE)', '3. Scolaire (Éd. Spécialisée)'],
  'Adaptação Pedagógica': ['Pedagogical Adaptation', 'Adaptación Pedagógica', 'Adaptation Pédagogique'],
  '4. CRAS / CREAS': ['4. Social Assistance', '4. Asistencia Social', '4. Aide Sociale'],
  'Suporte Familiar': ['Family Support', 'Soporte Familiar', 'Soutien Familial'],
  'Alerta Precoce (520ms)': ['Early Alert (520ms)', 'Alerta Temprana (520ms)', 'Alerte Précoce (520ms)'],
  'Padrão NMT (580ms)': ['NMT Standard (580ms)', 'Estándar NMT (580ms)', 'Standard NMT (580ms)'],
  'Tolerância Média (650ms)': ['Medium Tolerance (650ms)', 'Tolerancia Media (650ms)', 'Tolérance Moyenne (650ms)'],
  'Acomodação Basal (750ms)': ['Baseline Accommodation (750ms)', 'Acomodación Basal (750ms)', 'Accommodation Basale (750ms)'],
  'Serviços Disponíveis:': ['Available Services:', 'Servicios Disponibles:', 'Services Disponibles :'],
  'Buscar tom (ex: Cravo, Maracatu, Didgeridoo, TDAH, 432Hz)...': [
    'Search tone (e.g., Harpsichord, Maracatu, Didgeridoo, ADHD, 432Hz)...',
    'Buscar tono (ej: Clavecín, Maracatu, Didgeridoo, TDAH, 432Hz)...',
    'Rechercher un son (ex : Clavecin, Maracatu, Didgeridoo, TDAH, 432Hz)...',
  ],
  'Filtrar por CID-11, ID ou timbre...': [
    'Filter by ICD-11, ID, or timbre...',
    'Filtrar por CIE-11, ID o timbre...',
    'Filtrer par CIM-11, ID ou timbre...',
  ],
  'Buscar por evento, nota...': [
    'Search by event, note...',
    'Buscar por evento, nota...',
    'Rechercher par événement, note...',
  ],
  'Buscar cadastros...': ['Search records...', 'Buscar registros...', 'Rechercher des dossiers...'],
  'Buscar paciente, prontuário ou diagnóstico...': [
    'Search patient, record, or diagnosis...',
    'Buscar paciente, historial o diagnóstico...',
    'Rechercher patient, dossier ou diagnostic...',
  ],
};

/**
 * Regras regex para strings completas com números/contadores dinâmicos.
 */
export const PATTERN_REPLACEMENTS: PatternTranslationRule[] = [
  { regex: /^(\d+)\s+anos$/i, en: '$1 yrs', es: '$1 años', fr: '$1 ans' },
  { regex: /^Ativos:\s*(\d+)\s+Pacientes$/i, en: 'Active: $1 Patients', es: 'Activos: $1 Pacientes', fr: 'Actifs : $1 Patients' },
  { regex: /^Todas as Condições \((\d+) Pacientes\)$/i, en: 'All Conditions ($1 Patients)', es: 'Todas las Condiciones ($1 Pacientes)', fr: 'Toutes les Conditions ($1 Patients)' },
  { regex: /^(\d+)\s+de\s+(\d+)$/i, en: '$1 of $2', es: '$1 de $2', fr: '$1 sur $2' },
  { regex: /^Log da Sessão \((\d+)\)$/i, en: 'Session Log ($1)', es: 'Registro de Sesión ($1)', fr: 'Journal de Séance ($1)' },
  { regex: /^(\d+)\s+alerta\(s\) não lido\(s\)$/i, en: '$1 unread alert(s)', es: '$1 alerta(s) sin leer', fr: '$1 alerte(s) non lue(s)' },
  { regex: /^(\d+)\s+eventos? de alerta registrados? na sessão$/i, en: '$1 alert event(s) logged in session', es: '$1 evento(s) de alerta registrados en la sesión', fr: '$1 événement(s) d’alerte enregistrés dans la séance' },
  { regex: /^(\d+)m\s*\/\s*máx\s*(\d+)m$/i, en: '$1m / max $2m', es: '$1m / máx $2m', fr: '$1m / max $2m' },
  { regex: /^Histórico Recharts \((\d+) sessões\)$/i, en: 'Recharts History ($1 sessions)', es: 'Historial Recharts ($1 sesiones)', fr: 'Historique Recharts ($1 séances)' },
  { regex: /^Sessão #(\d+)\s*•\s*Hoje$/i, en: 'Session #$1 • Today', es: 'Sesión #$1 • Hoy', fr: 'Séance #$1 • Aujourd’hui' },
  { regex: /^Sessão #(\d+)$/i, en: 'Session #$1', es: 'Sesión #$1', fr: 'Séance #$1' },
  { regex: /^Nota (\d+)$/i, en: 'Note $1', es: 'Nota $1', fr: 'Note $1' },
  { regex: /^(\d+)%\s+Aderência$/i, en: '$1% Adherence', es: '$1% Adherencia', fr: '$1% Adhésion' },
  { regex: /^Sustentado:\s*(\d+)m$/i, en: 'Sustained: $1m', es: 'Sostenido: $1m', fr: 'Soutenu : $1m' },
  { regex: /^Crítico (\d+)ms$/i, en: 'Critical $1ms', es: 'Crítico $1ms', fr: 'Critique $1ms' },
  { regex: /^Lim\.\s*Crítico:\s*(\d+)ms$/i, en: 'Crit. Limit: $1ms', es: 'Lím. Crítico: $1ms', fr: 'Seuil Crit. : $1ms' },
  { regex: /^Alerta:\s*>\s*(\d+)ms$/i, en: 'Alert: > $1ms', es: 'Alerta: > $1ms', fr: 'Alerte : > $1ms' },
  { regex: /^Todas \((\d+)\)$/i, en: 'All ($1)', es: 'Todas ($1)', fr: 'Toutes ($1)' },
  { regex: /^Todos \((\d+)\)$/i, en: 'All ($1)', es: 'Todos ($1)', fr: 'Tous ($1)' },
  { regex: /^Não lidas \((\d+)\)$/i, en: 'Unread ($1)', es: 'Sin leer ($1)', fr: 'Non lues ($1)' },
  { regex: /^Há (\d+) min$/i, en: '$1 min ago', es: 'Hace $1 min', fr: 'Il y a $1 min' },
  { regex: /^Há (\d+) h$/i, en: '$1 h ago', es: 'Hace $1 h', fr: 'Il y a $1 h' },
  { regex: /^Há (\d+) d$/i, en: '$1 d ago', es: 'Hace $1 d', fr: 'Il y a $1 j' },
  { regex: /^De ([^\s]+) \(S#(\d+)\) para ([^\s]+) \(S#(\d+)\)$/i, en: 'From $1 (S#$2) to $3 (S#$4)', es: 'De $1 (S#$2) a $3 (S#$4)', fr: 'De $1 (S#$2) à $3 (S#$4)' },
  { regex: /^De ([^\s]+) para ([^\s]+) no metrônomo$/i, en: 'From $1 to $2 on metronome', es: 'De $1 a $2 en el metrónomo', fr: 'De $1 à $2 au métronome' },
  { regex: /^Oscilação motora reduzida em (\d+)%$/i, en: 'Motor oscillation reduced by $1%', es: 'Oscilación motora reducida en $1%', fr: 'Oscillation motrice réduite de $1%' },
  { regex: /^(\d+) Programas Especializados$/i, en: '$1 Specialized Programs', es: '$1 Programas Especializados', fr: '$1 Programmes Spécialisés' },
  { regex: /^Offline \((\d+)\)$/i, en: 'Offline ($1)', es: 'Sin conexión ($1)', fr: 'Hors ligne ($1)' },
  { regex: /^Sincronizar \((\d+)\)$/i, en: 'Sync ($1)', es: 'Sincronizar ($1)', fr: 'Synchroniser ($1)' },
];

/**
 * Regras regex inline (sem âncoras) aplicadas dentro de frases compostas ou fragmentos JSX.
 */
export const INLINE_PATTERN_REPLACEMENTS: PatternTranslationRule[] = [
  { regex: /\bhá (\d+) horas?\b/gi, en: '$1 hours ago', es: 'hace $1 horas', fr: 'il y a $1 heures' },
  { regex: /\bhá (\d+) min(?:utos?)?\b/gi, en: '$1 min ago', es: 'hace $1 min', fr: 'il y a $1 min' },
  { regex: /\b(\d+) eventos? de alerta registrados? na sessão\b/gi, en: '$1 alert event(s) logged in session', es: '$1 evento(s) de alerta registrados en la sesión', fr: '$1 événement(s) d’alerte enregistrés dans la séance' },
  { regex: /\b(\d+)m\s*\/\s*máx\s*(\d+)m\b/gi, en: '$1m / max $2m', es: '$1m / máx $2m', fr: '$1m / max $2m' },
];

/**
 * Segmentos parciais aplicados inclusive em fragmentos JSX divididos por `{expressões}`.
 */
export const PANEL_SEGMENT_REPLACEMENTS: Array<{
  pt: string;
  en: string;
  es: string;
  fr: string;
}> = [
  {
    pt: 'Gerado com apoio de IA; requer revisão e assinatura do profissional responsável',
    en: 'Generated with AI support; requires review and signature by the responsible clinician',
    es: 'Generado con apoyo de IA; requiere revisión y firma del profesional responsable',
    fr: 'Généré avec l’aide de l’IA ; nécessite la révision et la signature du professionnel responsable',
  },
  {
    pt: 'Diretriz Clínica 1 Atendida: Linguagem afirmativa neurodivergente (sem rótulos punitivos ou de incapacidade).',
    en: 'Clinical Guideline 1 Met: Neurodiversity-affirming language (no punitive or deficit labels).',
    es: 'Directriz Clínica 1 Cumplida: Lenguaje afirmativo neurodivergente (sin etiquetas punitivas).',
    fr: 'Directive Clinique 1 Respectée : Langage affirmatif neurodivergent (sans étiquettes punitives).',
  },
  {
    pt: 'Desvio de sincronia tátil em relação ao pulso metronômico de',
    en: 'Tactile synchrony deviation relative to the metronome pulse of',
    es: 'Desviación de sincronía táctil respecto al pulso metronómico de',
    fr: 'Écart de synchronie tactile par rapport à la pulsation métronomique de',
  },
  {
    pt: 'Fadiga sensorial identificada aos 4 min e 30 s com timbres ricos em sobretons e dispersão transitória de foco.',
    en: 'Sensory fatigue detected at 4 min 30 s with overtone-rich timbres and transient focus dispersion.',
    es: 'Fatiga sensorial identificada a los 4 min 30 s con timbres ricos en sobretonos y dispersión transitoria.',
    fr: 'Fatigue sensorielle détectée à 4 min 30 s avec des timbres riches en harmoniques et dispersion transitoire.',
  },
  {
    pt: 'Sobrecarga de transientes agudos observada no bloco de 72 BPM.',
    en: 'High-frequency transient overload observed during the 72 BPM block.',
    es: 'Sobrecarga de transitorios agudos observada en el bloque de 72 BPM.',
    fr: 'Surcharge de transitoires aigus observée dans le bloc à 72 BPM.',
  },
  {
    pt: 'Migrar para Modo Dórico em 62 BPM com timbre de Marimba Suave e envelope de amplitude amortecido. Promove autorregulação vagal e evita dispersão.',
    en: 'Switch to Dorian Mode at 62 BPM with Soft Marimba timbre and damped amplitude envelope to support vagal self-regulation.',
    es: 'Migrar a Modo Dórico a 62 BPM con timbre de Marimba Suave y envolvente amortiguada para favorecer la autorregulación vagal.',
    fr: 'Passer en Mode Dorien à 62 BPM avec timbre Marimba Doux et enveloppe amortie pour favoriser l’autorégulation vagale.',
  },
  {
    pt: 'Causa e Efeito Melódico',
    en: 'Melodic Cause & Effect',
    es: 'Causa y Efecto Melódico',
    fr: 'Cause à Effet Mélodique',
  },
  {
    pt: 'Nível Sonoro Médio:',
    en: 'Average Sound Level:',
    es: 'Nivel Sonoro Medio:',
    fr: 'Niveau Sonore Moyen :',
  },
  {
    pt: '"Calmo & Participativo"',
    en: '"Calm & Engaged"',
    es: '"Calmado y Participativo"',
    fr: '"Calme & Participatif"',
  },
  {
    pt: 'Calmo & Participativo',
    en: 'Calm & Engaged',
    es: 'Calmado y Participativo',
    fr: 'Calme & Participatif',
  },
  {
    pt: 'Estabilidade Cadência',
    en: 'Tempo Stability',
    es: 'Estabilidad de Cadencia',
    fr: 'Stabilité du Tempo',
  },
  {
    pt: 'Protocolo Ativo:',
    en: 'Active Protocol:',
    es: 'Protocolo Activo:',
    fr: 'Protocole Actif :',
  },
  {
    pt: 'RT Institucional:',
    en: 'Technical Lead:',
    es: 'RT Institucional:',
    fr: 'Responsable Technique :',
  },
  {
    pt: 'Instituição:',
    en: 'Institution:',
    es: 'Institución:',
    fr: 'Institution :',
  },
  {
    pt: 'Terapeuta:',
    en: 'Therapist:',
    es: 'Terapeuta:',
    fr: 'Thérapeute :',
  },
  {
    pt: 'Evolução Motora:',
    en: 'Motor Evolution:',
    es: 'Evolución Motora:',
    fr: 'Évolution Motrice :',
  },
  {
    pt: 'Padrão Clínico:',
    en: 'Clinical Pattern:',
    es: 'Patrón Clínico:',
    fr: 'Schéma Clinique :',
  },
  {
    pt: 'Gatilho Provável:',
    en: 'Likely Trigger:',
    es: 'Detonante Probable:',
    fr: 'Déclencheur Probable :',
  },
  {
    pt: 'Offset médio:',
    en: 'Mean offset:',
    es: 'Desfase medio:',
    fr: 'Décalage moyen :',
  },
  {
    pt: 'Gerado em:',
    en: 'Generated on:',
    es: 'Generado el:',
    fr: 'Généré le :',
  },
  {
    pt: 'Meta: 50 min/sem',
    en: 'Goal: 50 min/wk',
    es: 'Meta: 50 min/sem',
    fr: 'Objectif : 50 min/sem',
  },
  {
    pt: 'Conforme NMT',
    en: 'NMT Compliant',
    es: 'Conforme NMT',
    fr: 'Conforme NMT',
  },
  {
    pt: 'no Compasso',
    en: 'on Beat',
    es: 'en el Compás',
    fr: 'en Mesure',
  },
  {
    pt: 'Resposta: Melódica',
    en: 'Response: Melodic',
    es: 'Respuesta: Melódica',
    fr: 'Réponse : Mélodique',
  },
  {
    pt: 'Teto:',
    en: 'Ceiling:',
    es: 'Tope:',
    fr: 'Plafond :',
  },
  {
    pt: 'Resposta:',
    en: 'Response:',
    es: 'Respuesta:',
    fr: 'Réponse :',
  },
  {
    pt: '(Mãe):',
    en: '(Mother):',
    es: '(Madre):',
    fr: '(Mère) :',
  },
  {
    pt: '(Pai):',
    en: '(Father):',
    es: '(Padre):',
    fr: '(Père) :',
  },
  {
    pt: 'Ativo:',
    en: 'Active:',
    es: 'Activo:',
    fr: 'Actif :',
  },
  {
    pt: 'Lim. Crítico:',
    en: 'Crit. Limit:',
    es: 'Lím. Crítico:',
    fr: 'Seuil Crit. :',
  },
  {
    pt: 'Painel Clínico',
    en: 'Clinical Dashboard',
    es: 'Panel Clínico',
    fr: 'Tableau Clinique',
  },
  {
    pt: 'Portal do Cuidador',
    en: 'Caregiver Portal',
    es: 'Portal del Cuidador',
    fr: 'Portail de l’Aidant',
  },
  {
    pt: 'Console de Modulação Acústica',
    en: 'Acoustic Modulation Console',
    es: 'Consola de Modulación Acústica',
    fr: 'Console de Modulation Acoustique',
  },
  {
    pt: 'Gestão de Usuários',
    en: 'User Management',
    es: 'Gestión de Usuarios',
    fr: 'Gestion des Utilisateurs',
  },
  {
    pt: 'Avaliação Neurofuncional',
    en: 'Neurofunctional Assessment',
    es: 'Evaluación Neurofuncional',
    fr: 'Évaluation Neurofonctionnelle',
  },
  {
    pt: 'Portal de Pesquisa Clínica',
    en: 'Clinical Research Portal',
    es: 'Portal de Investigación Clínica',
    fr: 'Portail de Recherche Clinique',
  },
  {
    pt: 'Laudo Clínico',
    en: 'Clinical Report',
    es: 'Informe Clínico',
    fr: 'Rapport Clinique',
  },
  {
    pt: 'Basal:',
    en: 'Baseline:',
    es: 'Basal:',
    fr: 'Base :',
  },
  {
    pt: 'Prontuário:',
    en: 'Record:',
    es: 'Historial:',
    fr: 'Dossier :',
  },
];

export function applyPatternReplacements(
  text: string,
  locale: Exclude<SupportedLocale, 'pt'>
): string | null {
  for (const rule of PATTERN_REPLACEMENTS) {
    if (rule.regex.test(text)) {
      return text.replace(rule.regex, rule[locale]);
    }
  }
  return null;
}

export function applyInlinePatternReplacements(
  text: string,
  locale: Exclude<SupportedLocale, 'pt'>
): string {
  let result = text;
  for (const rule of INLINE_PATTERN_REPLACEMENTS) {
    result = result.replace(rule.regex, rule[locale]);
  }
  return result;
}
