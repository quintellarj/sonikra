import { SupportedLocale } from './index.ts';
import {
  PANEL_PHRASE_DICTIONARY,
  PANEL_SEGMENT_REPLACEMENTS,
  applyPatternReplacements,
  applyInlinePatternReplacements,
} from './panelTranslations.ts';
import {
  EXTENDED_PHRASE_DICTIONARY,
  EXTENDED_SEGMENT_REPLACEMENTS,
  applyExtendedPatternReplacements,
} from './extendedTranslations.ts';

type TranslationTuple = [en: string, es: string, fr: string];

/**
 * Dicionário abrangente de frases, títulos, rótulos, botões, placeholders e termos clínicos
 * de todo o ecossistema Sonikra (Português -> [Inglês, Espanhol, Francês]).
 */
const PHRASE_DICTIONARY: Record<string, TranslationTuple> = {
  // ================= NAVEGAÇÃO GLOBAL & CABEÇALHO =================
  'Pular para o conteúdo principal': [
    'Skip to main content',
    'Saltar al contenido principal',
    'Aller au contenu principal',
  ],
  'Carregando módulo clínico Sonikra...': [
    'Loading Sonikra clinical module...',
    'Cargando módulo clínico Sonikra...',
    'Chargement du module clinique Sonikra...',
  ],
  'Sobre a Plataforma': ['About the Platform', 'Sobre la Plataforma', 'À propos de la Plateforme'],
  'Pilares Clínicos': ['Clinical Pillars', 'Pilares Clínicos', 'Piliers Cliniques'],
  'Amostra Sonora': ['Sound Sample', 'Muestra Sonora', 'Échantillon Sonore'],
  'Para Quem É': ['Who It Is For', 'Para Quién Es', 'Pour Qui'],
  'Serviços Clínicos': ['Clinical Services', 'Servicios Clínicos', 'Services Cliniques'],
  'Solicitar Serviço': ['Request Service', 'Solicitar Servicio', 'Demander un Service'],
  'Acessar Painel': ['Open Dashboard', 'Acceder al Panel', 'Ouvrir le Tableau'],
  'Musicoterapia • Neuroacústica • LGPD': [
    'Music Therapy • Neuroacoustics • Privacy',
    'Musicoterapia • Neuroacústica • Privacidad',
    'Musicothérapie • Neuroacoustique • RGPD',
  ],
  'Musicoterapia Neurológica': [
    'Neurologic Music Therapy',
    'Musicoterapia Neurológica',
    'Musicothérapie Neurologique',
  ],
  'Início': ['Home', 'Inicio', 'Accueil'],
  'Clínico': ['Clinical', 'Clínico', 'Clinique'],
  'Modulação': ['Modulation', 'Modulación', 'Modulation'],
  'Prado Sensorial': ['Sensory Meadow', 'Prado Sensorial', 'Prairie Sensorielle'],
  'Cuidador': ['Caregiver', 'Cuidador', 'Aidant'],
  'Neuroavaliação': ['Neuroassessment', 'Neuroevaluación', 'Neuroévaluation'],
  'Módulos': ['Modules', 'Módulos', 'Modules'],
  'Módulos Complementares': [
    'Complementary Modules',
    'Módulos Complementarios',
    'Modules Complémentaires',
  ],
  'Escola & APAE': ['Special School & APAE', 'Escuela y APAE', 'École Spécialisée & APAE'],
  'Professor de Apoio (AEE) e Dashboard APAE': [
    'Support Teacher & Special Education Dashboard',
    'Profesor de Apoyo y Panel de Educación Especial',
    'Enseignant de Soutien et Tableau Scolaire',
  ],
  'Pesquisa Clínica': ['Clinical Research', 'Investigación Clínica', 'Recherche Clinique'],
  'Dataset Anonimizado e Export FHIR/REDCap': [
    'Anonymized Dataset & FHIR/REDCap Export',
    'Dataset Anonimizado y Exportación FHIR/REDCap',
    'Jeu de Données Anonymisé et Export FHIR/REDCap',
  ],
  'Laudo IA (Schema)': ['AI Report (Schema)', 'Informe IA (Schema)', 'Rapport IA (Schéma)'],
  'Laudo estruturado em JSON-LD e IA NMT': [
    'Structured JSON-LD & NMT AI Report',
    'Informe estructurado en JSON-LD e IA NMT',
    'Rapport structuré en JSON-LD et IA NMT',
  ],
  'Gestão de Usuários': ['User Management', 'Gestión de Usuarios', 'Gestion des Utilisateurs'],
  'Cadastro e importação de alunos, tutores e instituições': [
    'Registration & import of students, caregivers, and institutions',
    'Registro e importación de alumnos, tutores e instituciones',
    'Inscription et importation d’élèves, tuteurs et institutions',
  ],
  'Log de Eventos': ['Event Log', 'Registro de Eventos', 'Journal des Événements'],
  'Auditoria cronológica da telemetria acústica': [
    'Chronological audit of acoustic telemetry',
    'Auditoría cronológica de la telemetría acústica',
    'Audit chronologique de la télémétrie acoustique',
  ],
  'Plano Clínico Pro e Institucional APAE': [
    'Clinical Pro & Institutional Plans',
    'Plan Clínico Pro e Institucional APAE',
    'Forfait Clinique Pro et Institutionnel',
  ],
  'Pausa Suave': ['Gentle Pause', 'Pausa Suave', 'Pause Douce'],
  'Pausa Sensorial': ['Sensory Pause', 'Pausa Sensorial', 'Pause Sensorielle'],
  'Áudio em Pausa': ['Audio Paused', 'Audio en Pausa', 'Audio en Pause'],
  'Silenciado': ['Muted', 'Silenciado', 'En sourdine'],
  'Entrar': ['Sign In', 'Ingresar', 'Connexion'],
  'Sair da Conta': ['Sign Out', 'Cerrar Sesión', 'Se déconnecter'],
  'Terapeuta': ['Therapist', 'Terapeuta', 'Thérapeute'],
  'Tutor': ['Caregiver', 'Tutor', 'Tuteur'],
  'Aluno': ['Student', 'Alumno', 'Élève'],
  'Visitante': ['Guest', 'Visitante', 'Visiteur'],

  // ================= SELETOR DE IDIOMAS =================
  'Alterar idioma / Language': [
    'Change language / Idioma',
    'Cambiar idioma / Language',
    'Changer de langue / Language',
  ],
  'Você está no': ['You are on', 'Estás en', 'Vous êtes sur'],
  'Região ativa:': ['Active region:', 'Región activa:', 'Région active :'],

  // ================= HERO & LANDING PAGE =================
  'Ecossistema Digital de Musicoterapia Adaptativa • WCAG AAA': [
    'Adaptive Music Therapy Digital Ecosystem • WCAG AAA',
    'Ecosistema Digital de Musicoterapia Adaptativa • WCAG AAA',
    'Écosystème Numérique de Musicothérapie Adaptative • WCAG AAA',
  ],
  'Conectando desenvolvimento neurofuncional e sensibilidade sonora.': [
    'Connecting neurofunctional development and auditory sensitivity.',
    'Conectando el desarrollo neurofuncional y la sensibilidad sonora.',
    'Connecter le développement neurofonctionnel et la sensibilité sonore.',
  ],
  'O Sonikra é um ecossistema digital desenvolvido para': [
    'Sonikra is a digital ecosystem designed for',
    'Sonikra es un ecosistema digital desarrollado para',
    'Sonikra est un écosystème numérique conçu pour les',
  ],
  'musicoterapeutas': ['music therapists', 'musicoterapeutas', 'musicothérapeutes'],
  'instituições de educação especial': [
    'special education institutions',
    'instituciones de educación especial',
    'institutions d’éducation spécialisée',
  ],
  'cuidadores': ['caregivers', 'cuidadores', 'aidants'],
  'A plataforma disponibiliza trilhas interativas de estímulo sonoro calibradas para evitar sobrecarga sensorial, adaptando frequências, andamento e escalas harmônicas em tempo real, com interfaces sob medida para o aluno, o tutor e o profissional clínico.': [
    'The platform provides interactive sound stimulation tracks calibrated to prevent sensory overload, adapting frequencies, tempo, and harmonic scales in real time with tailored interfaces for students, caregivers, and clinicians.',
    'La plataforma ofrece pistas interactivas de estímulo sonoro calibradas para evitar la sobrecarga sensorial, adaptando frecuencias, tempo y escalas armónicas en tiempo real, con interfaces a medida para el alumno, el tutor y el profesional clínico.',
    'La plateforme propose des pistes interactives de stimulation sonore calibrées pour prévenir la surcharge sensorielle, en adaptant les fréquences, le tempo et les gammes harmoniques en temps réel avec des interfaces sur mesure pour l’élève, l’aidant et le clinicien.',
  ],
  'Entrar no Sistema (Login & Senha)': [
    'Sign In to Platform (Email & Password)',
    'Ingresar al Sistema (Usuario y Contraseña)',
    'Se Connecter au Système (Identifiant et Mot de passe)',
  ],
  'Solicitar Serviço / Demonstração': [
    'Request Service / Live Demo',
    'Solicitar Servicio / Demostración',
    'Demander un Service / Démo',
  ],
  'Experimentar Prado Sensorial': [
    'Try Sensory Meadow',
    'Probar Prado Sensorial',
    'Essayer la Prairie Sensorielle',
  ],
  'Limiter Fixo a ≤65 dBA': [
    'Fixed Safe Limiter ≤65 dBA',
    'Limitador Fijo a ≤65 dBA',
    'Limiteur Fixe ≤65 dBA',
  ],
  'Telemetria de Latência em Tempo Real': [
    'Real-Time Motor Latency Telemetry',
    'Telemetría de Latencia en Tiempo Real',
    'Télémétrie de Latence en Temps Réel',
  ],
  'Conformidade NMT • WFMT • LGPD': [
    'NMT • WFMT • Privacy Compliance',
    'Conformidad NMT • WFMT • Privacidad',
    'Conformité NMT • WFMT • RGPD',
  ],

  // ================= AMOSTRA SONORA AO VIVO =================
  'Amostra Sensorial Ao Vivo': [
    'Live Sensory Sound Sample',
    'Muestra Sensorial en Vivo',
    'Échantillon Sensoriel en Direct',
  ],
  'Zero Dissonância': ['Zero Dissonance', 'Cero Disonancia', 'Zéro Dissonance'],
  'Toque nos pads abaixo e sinta a ausência de notas erradas': [
    'Tap the pads below and experience the absence of wrong notes',
    'Toque los pads abajo y sienta la ausencia de notas incorrectas',
    'Touchez les pads ci-dessous et ressentez l’absence de fausses notes',
  ],
  'Escala pentatônica acústica em 64 BPM calibrada para autorregulação e conforto sensorial.': [
    'Acoustic pentatonic scale at 64 BPM calibrated for self-regulation and sensory comfort.',
    'Escala pentatónica acústica a 64 BPM calibrada para la autorregulación y el confort sensorial.',
    'Gamme pentatonique acoustique à 64 BPM calibrée pour l’autorégulation et le confort sensoriel.',
  ],
  '58 dBA Monitorado': ['58 dBA Monitored', '58 dBA Monitoreado', '58 dBA Surveillé'],
  'Toque em um pad para ouvir': [
    'Tap any pad to listen',
    'Toque un pad para escuchar',
    'Touchez un pad pour écouter',
  ],
  'Filtro ativo: corte de harmônicos estridentes acima de 4.2 kHz': [
    'Active filter: cuts harsh harmonics above 4.2 kHz',
    'Filtro activo: corte de armónicos estridentes por encima de 4.2 kHz',
    'Filtre actif : coupure des harmoniques stridentes au-dessus de 4.2 kHz',
  ],
  '10 Estilos Sonoros Terapêuticos': [
    '10 Therapeutic Sound Styles',
    '10 Estilos Sonoros Terapéuticos',
    '10 Styles Sonores Thérapeutiques',
  ],
  'Novo Catálogo NMT': ['New NMT Catalog', 'Nuevo Catálogo NMT', 'Nouveau Catalogue NMT'],
  'Experimente cada estilo sonoro com 1 toque': [
    'Experience each therapeutic sound style with 1 tap',
    'Experimente cada estilo sonoro con 1 toque',
    'Découvrez chaque style sonore en 1 touche',
  ],
  'Abrir Console de Modulação': [
    'Open Modulation Console',
    'Abrir Consola de Modulación',
    'Ouvrir la Console de Modulation',
  ],

  // ================= OS 4 PILARES =================
  'Fundamentos Neurocientíficos': [
    'Neuroscientific Foundations',
    'Fundamentos Neurocientíficos',
    'Fondements Neuroscientifiques',
  ],
  'Os 4 Pilares da Plataforma Sonikra': [
    'The 4 Pillars of the Sonikra Platform',
    'Los 4 Pilares de la Plataforma Sonikra',
    'Les 4 Piliers de la Plateforme Sonikra',
  ],
  'Arquitetada a partir de evidências clínicas de Musicoterapia Neurológica (NMT) e análise comportamental aplicada.': [
    'Built upon clinical evidence from Neurologic Music Therapy (NMT) and applied behavior analysis.',
    'Diseñada a partir de evidencias clínicas de Musicoterapia Neurológica (NMT) y análisis conductual aplicado.',
    'Conçue à partir de preuves cliniques de la Musicothérapie Neurologique (NMT) et de l’analyse comportementale appliquée.',
  ],
  '1. Estímulo Sensorial Seguro': [
    '1. Safe Sensory Stimulation',
    '1. Estímulo Sensorial Seguro',
    '1. Stimulation Sensorielle Sécurisée',
  ],
  'Zero notas erradas • Zero transientes agressivos': [
    'Zero wrong notes • Zero harsh transients',
    'Cero notas erróneas • Cero transitorios agresivos',
    'Zéro fausse note • Zéro transitoire agressif',
  ],
  '2. Telemetria de Resposta Motora': [
    '2. Motor Response Telemetry',
    '2. Telemetría de Respuesta Motora',
    '2. Télémétrie de Réponse Motrice',
  ],
  'Aferição contínua • Gráficos longitudinais Recharts': [
    'Continuous measurement • Longitudinal Recharts analytics',
    'Medición continua • Gráficos longitudinales Recharts',
    'Mesure continue • Graphiques longitudinaux Recharts',
  ],
  '3. Laudos Inteligentes com IA': [
    '3. Intelligent AI Clinical Reports',
    '3. Informes Inteligentes con IA',
    '3. Rapports Cliniques Intelligents par IA',
  ],
  'Linguagem afirmativa neurodivergente • Download em PDF': [
    'Neurodiversity-affirming language • PDF Export',
    'Lenguaje afirmativo neurodivergente • Descarga en PDF',
    'Langage affirmatif neurodivergent • Téléchargement PDF',
  ],
  '4. Ecossistema Integrado (RBAC)': [
    '4. Integrated Ecosystem (RBAC)',
    '4. Ecosistema Integrado (RBAC)',
    '4. Écosystème Intégré (RBAC)',
  ],
  '4 perfis sob medida • Dados protegidos em repouso': [
    '4 tailored role profiles • Encrypted data at rest',
    '4 perfiles a medida • Datos protegidos en reposo',
    '4 profils sur mesure • Données protégées au repos',
  ],

  // ================= SOBRE A PLATAFORMA & ATORES =================
  'Descrição Institucional Completa': [
    'Full Institutional Overview',
    'Descripción Institucional Completa',
    'Présentation Institutionnelle Complète',
  ],
  'Uma ponte contínua de dados entre a clínica e a rotina do lar': [
    'A continuous data bridge between the clinic and home routines',
    'Un puente continuo de datos entre la clínica y la rutina del hogar',
    'Un pont de données continu entre la clinique et la routine à domicile',
  ],
  'Na Clínica': ['In the Clinic', 'En la Clínica', 'À la Clinique'],
  'No Lar': ['At Home', 'En el Hogar', 'À la Maison'],
  'No Prontuário': ['In the Medical Record', 'En el Historial Clínico', 'Dans le Dossier Médical'],
  'Ambientes Sob Medida (RBAC)': [
    'Tailored Environments (RBAC)',
    'Entornos a Medida (RBAC)',
    'Environnements sur Mesure (RBAC)',
  ],
  'Projetado para cada ator do processo terapêutico': [
    'Designed for every participant in the therapeutic journey',
    'Diseñado para cada actor del proceso terapéutico',
    'Conçu pour chaque acteur du parcours thérapeutique',
  ],
  'Interfaces desenhadas com linguagem, contraste e ferramentas específicas para cada perfil.': [
    'Interfaces crafted with specific language, contrast, and tools for each role.',
    'Interfaces diseñadas con lenguaje, contraste y herramientas específicas para cada perfil.',
    'Des interfaces conçues avec un langage, un contraste et des outils adaptés à chaque profil.',
  ],
  'Musicoterapeutas': ['Music Therapists', 'Musicoterapeutas', 'Musicothérapeutes'],
  'Cuidadores & Família': ['Caregivers & Family', 'Cuidadores y Familia', 'Aidants & Famille'],
  'Alunos & Praticantes': ['Students & Practitioners', 'Alumnos y Practicantes', 'Élèves & Praticiens'],
  'Instituições & APAEs': ['Institutions & Special Schools', 'Instituciones y APAEs', 'Institutions & Écoles'],
  'Acessar Painel Clínico →': [
    'Open Clinical Dashboard →',
    'Acceder al Panel Clínico →',
    'Accéder au Tableau Clinique →',
  ],
  'Acessar Portal Cuidador →': [
    'Open Caregiver Portal →',
    'Acceder al Portal Cuidador →',
    'Accéder au Portail Aidant →',
  ],
  'Entrar no Prado Sensorial →': [
    'Enter Sensory Meadow →',
    'Entrar al Prado Sensorial →',
    'Entrer dans la Prairie Sensorielle →',
  ],
  'Gestão Institucional →': [
    'Institutional Governance →',
    'Gestión Institucional →',
    'Gestion Institutionnelle →',
  ],

  // ================= SERVIÇOS & FORMULÁRIO =================
  'Modalidades & Programas Especializados': [
    'Specialized Modalities & Programs',
    'Modalidades y Programas Especializados',
    'Modalités & Programmes Spécialisés',
  ],
  'Nossos Serviços em Musicoterapia Clínica': [
    'Our Clinical Music Therapy Services',
    'Nuestros Servicios en Musicoterapia Clínica',
    'Nos Services de Musicothérapie Clinique',
  ],
  'Destaques do Programa:': [
    'Program Highlights:',
    'Destacados del Programa:',
    'Points Forts du Programme :',
  ],
  'Ver Metodologia & Detalhes': [
    'View Methodology & Details',
    'Ver Metodología y Detalles',
    'Voir Méthodologie & Détails',
  ],
  'Solicitar Este Serviço': [
    'Request This Service',
    'Solicitar Este Servicio',
    'Demander ce Service',
  ],
  'Credenciamento & Parcerias Clínicas': [
    'Accreditation & Clinical Partnerships',
    'Acreditación y Alianzas Clínicas',
    'Accréditation & Partenariats Cliniques',
  ],
  'Solicite o Sonikra para sua Instituição ou Consultório': [
    'Request Sonikra for Your Institution or Practice',
    'Solicite Sonikra para su Institución o Consultorio',
    'Demandez Sonikra pour votre Institution ou Cabinet',
  ],
  'Canal Oficial de Atendimento da Clínica': [
    'Official Clinic Service Channel',
    'Canal Oficial de Atención de la Clínica',
    'Canal Officiel de Prise en Charge Clinique',
  ],

  // ================= MODAL DE LOGIN =================
  'Musicoterapia Neurológica • Controle de Acesso': [
    'Neurologic Music Therapy • Access Control',
    'Musicoterapia Neurológica • Control de Acceso',
    'Musicothérapie Neurologique • Contrôle d’Accès',
  ],
  'Modo Demonstração': ['Demo Mode', 'Modo Demostración', 'Mode Démonstration'],
  'Supabase Ativo': ['Supabase Active', 'Supabase Activo', 'Supabase Actif'],
  'Insira seu e-mail e senha para acessar os prontuários e a plataforma clínica.': [
    'Enter your email and password to access medical records and the clinical platform.',
    'Ingrese su correo y contraseña para acceder a los historiales y a la plataforma clínica.',
    'Saisissez votre e-mail et votre mot de passe pour accéder aux dossiers et à la plateforme clinique.',
  ],
  'E-mail ou Usuário do Autor': [
    'Email or Username',
    'Correo o Usuario',
    'E-mail ou Identifiant',
  ],
  'Senha de Acesso': ['Access Password', 'Contraseña de Acceso', 'Mot de Passe d’Accès'],
  'Digite sua senha...': [
    'Enter your password...',
    'Ingrese su contraseña...',
    'Saisissez votre mot de passe...',
  ],
  'Entrar no Sonikra': ['Sign In to Sonikra', 'Ingresar a Sonikra', 'Se connecter à Sonikra'],
  'Autenticando com segurança...': [
    'Authenticating securely...',
    'Autenticando con seguridad...',
    'Authentification sécurisée...',
  ],
  'Ambiente clínico protegido • Criptografia de ponta a ponta • LGPD Art. 11': [
    'Protected clinical environment • End-to-end encryption • Privacy compliant',
    'Entorno clínico protegido • Cifrado de extremo a extremo • LGPD Art. 11',
    'Environnement clinique protégé • Chiffrement de bout en bout • Conformité RGPD',
  ],

  // ================= SESSÃO PENTATÔNICA & PRADO SENSORIAL =================
  'Teclado Pentatônico Terapêutico (C4 – A4)': [
    'Therapeutic Pentatonic Keyboard (C4 – A4)',
    'Teclado Pentatónico Terapéutico (C4 – A4)',
    'Clavier Pentatonique Thérapeutique (C4 – A4)',
  ],
  'Synth suave com Reverb orgânico · Limiter seguro (≤ 65 dBA) · Sem dissonâncias': [
    'Soft Synth with organic Reverb · Safe Limiter (≤ 65 dBA) · Zero dissonance',
    'Synth suave con Reverb orgánico · Limitador seguro (≤ 65 dBA) · Sin disonancias',
    'Synthé doux avec Réverb organique · Limiteur sûr (≤ 65 dBA) · Sans dissonance',
  ],
  'Toque Suave': ['Gentle Tap', 'Toque Suave', 'Touche Douce'],
  'Última Latência Motora': [
    'Last Motor Latency',
    'Última Latencia Motora',
    'Dernière Latence Motrice',
  ],
  'Latência Média da Sessão': [
    'Session Average Latency',
    'Latencia Media de la Sesión',
    'Latence Moyenne de la Séance',
  ],
  'Toques Capturados': ['Captured Touches', 'Toques Capturados', 'Touches Capturées'],
  'Aguardando toque': ['Waiting for touch', 'Esperando toque', 'En attente de touche'],

  // ================= PAINEL CLÍNICO & TELEMETRIA =================
  'Coorte de Pacientes': ['Patient Cohort', 'Cohorte de Pacientes', 'Cohorte de Patients'],
  'Prontuário Ativo': ['Active Medical Record', 'Historial Activo', 'Dossier Médical Actif'],
  'Latência Motora Média': [
    'Mean Motor Latency',
    'Latencia Motora Media',
    'Latence Motrice Moyenne',
  ],
  'Desvio Padrão': ['Standard Deviation', 'Desviación Estándar', 'Écart-Type'],
  'Precisão de Sincronia': [
    'Synchronization Precision',
    'Precisión de Sincronía',
    'Précision de Synchronisation',
  ],
  'Aderência Semanal': ['Weekly Adherence', 'Adherencia Semanal', 'Adhésion Hebdomadaire'],
  'Gerar Laudo Clínico com IA': [
    'Generate AI Clinical Report',
    'Generar Informe Clínico con IA',
    'Générer le Rapport Clinique par IA',
  ],
  'Exportar Prontuário PDF': [
    'Export PDF Medical Record',
    'Exportar Historial en PDF',
    'Exporter le Dossier en PDF',
  ],
};

/**
 * Segmentos parciais e termos recorrentes ordenados por tamanho para tradução contextual
 * de textos compostos em qualquer tela do sistema.
 */
const SEGMENT_REPLACEMENTS: Array<{ pt: string; en: string; es: string; fr: string }> = [
  {
    pt: 'Cada serviço conta com metodologia própria de NMT, diretrizes sensoriais e página dedicada de documentação. Selecione para explorar ou solicitar diretamente.',
    en: 'Each service features its own NMT methodology, sensory guidelines, and dedicated documentation page. Select to explore or request directly.',
    es: 'Cada servicio cuenta con su propia metodología NMT, directrices sensoriales y página dedicada de documentación. Seleccione para explorar o solicitar directamente.',
    fr: 'Chaque service dispose de sa propre méthodologie NMT, de directives sensorielles et d’une page de documentation dédiée. Sélectionnez pour explorer ou demander directement.',
  },
  {
    pt: 'Preencha o formulário abaixo para agendar uma demonstração técnica guiada, piloto institucional ou suporte para credenciamento.',
    en: 'Fill out the form below to schedule a guided technical demo, institutional pilot, or accreditation support.',
    es: 'Complete el formulario a continuación para programar una demostración técnica guiada, piloto institucional o soporte de acreditación.',
    fr: 'Remplissez le formulaire ci-dessous pour planifier une démonstration technique guidée, un pilote institutionnel ou un support d’accréditation.',
  },
  {
    pt: 'Painel clínico completo, modulação de BPM e timbres ao vivo, histórico de coorte, telemetria de latência motora e geração de laudos em PDF.',
    en: 'Full clinical dashboard, live BPM and timbre modulation, cohort history, motor latency telemetry, and PDF report generation.',
    es: 'Panel clínico completo, modulación de BPM y timbres en vivo, historial de cohorte, telemetría de latencia motora y generación de informes en PDF.',
    fr: 'Tableau clinique complet, modulation en direct du BPM et des timbres, historique de cohorte, télémétrie de latence motrice et génération de rapports PDF.',
  },
  {
    pt: 'Portal com linguagem acolhedora, orientações diárias sem termos punitivos, registro de humor e início de sessões recomendadas.',
    en: 'Warm, supportive portal with daily guidance free of punitive terms, mood logging, and recommended home sessions.',
    es: 'Portal con lenguaje acogedor, orientaciones diarias sin términos punitivos, registro de estado de ánimo e inicio de sesiones recomendadas.',
    fr: 'Portail bienveillant avec conseils quotidiens sans termes punitifs, suivi de l’humeur et lancement de séances recommandées.',
  },
  {
    pt: 'Prado Sensorial com resposta tátil e visual orgânica, ausência de nota errada, flores e gotas suaves que respondem ao toque com alegria.',
    en: 'Sensory Meadow with organic tactile and visual response, zero wrong notes, and gentle flowers and droplets that respond joyfully to touch.',
    es: 'Prado Sensorial con respuesta táctil y visual orgánica, ausencia de notas erróneas, flores y gotas suaves que responden al toque con alegría.',
    fr: 'Prairie Sensorielle avec réponse tactile et visuelle organique, aucune fausse note, fleurs et gouttes douces qui répondent avec joie au toucher.',
  },
  {
    pt: 'Governança clínica, gestão de múltiplas salas de atendimento, auditoria e conformidade técnica para editais de saúde e impacto social.',
    en: 'Clinical governance, multi-room management, audit trails, and technical compliance for healthcare grants and social impact.',
    es: 'Gobernanza clínica, gestión de múltiples salas de atención, auditoría y conformidad técnica para convocatorias de salud e impacto social.',
    fr: 'Gouvernance clinique, gestion multi-salles, audit et conformité technique pour les programmes de santé et d’impact social.',
  },
  {
    pt: 'Calibração precisa de BPM, timbres acolhedores e mapeamento basal de latência motora.',
    en: 'Precise BPM calibration, welcoming timbres, and baseline motor latency mapping.',
    es: 'Calibración precisa de BPM, timbres acogedores y mapeo basal de latencia motora.',
    fr: 'Calibrage précis du BPM, timbres chaleureux et cartographie initiale de la latence motrice.',
  },
  {
    pt: 'Sessões curtas diárias de 5 a 8 minutos, sem estresse nem exigência rígida de desempenho.',
    en: 'Short daily sessions of 5 to 8 minutes, stress-free and without rigid performance demands.',
    es: 'Sesiones cortas diarias de 5 a 8 minutos, sin estrés ni exigencias rígidas de rendimiento.',
    fr: 'Courtes séances quotidiennes de 5 à 8 minutes, sans stress ni exigence rigide de performance.',
  },
  {
    pt: 'Laudos estruturados com IA, gráficos de evolução de latência e exportação oficial em PDF.',
    en: 'Structured AI clinical reports, latency evolution charts, and official PDF export.',
    es: 'Informes estructurados con IA, gráficos de evolución de latencia y exportación oficial en PDF.',
    fr: 'Rapports structurés par IA, graphiques d’évolution de la latence et exportation PDF officielle.',
  },
  {
    pt: 'Nome Completo do Solicitante',
    en: 'Applicant Full Name',
    es: 'Nombre Completo del Solicitante',
    fr: 'Nom Complet du Demandeur',
  },
  {
    pt: 'Cargo / Função',
    en: 'Role / Position',
    es: 'Cargo / Función',
    fr: 'Poste / Fonction',
  },
  {
    pt: 'Clínica, Escola ou Instituição',
    en: 'Clinic, School, or Institution',
    es: 'Clínica, Escuela o Institución',
    fr: 'Clinique, École ou Institution',
  },
  {
    pt: 'E-mail Institucional ou Profissional',
    en: 'Institutional or Professional Email',
    es: 'Correo Institucional o Profesional',
    fr: 'E-mail Institutionnel ou Professionnel',
  },
  {
    pt: 'Telefone Celular / WhatsApp',
    en: 'Mobile Phone / WhatsApp',
    es: 'Teléfono Móvil / WhatsApp',
    fr: 'Téléphone Mobile / WhatsApp',
  },
  {
    pt: 'Enviar Solicitação para a Clínica',
    en: 'Submit Request to Clinic',
    es: 'Enviar Solicitud a la Clínica',
    fr: 'Envoyer la Demande à la Clinique',
  },
  {
    pt: 'Musicoterapia Neurológica',
    en: 'Neurologic Music Therapy',
    es: 'Musicoterapia Neurológica',
    fr: 'Musicothérapie Neurologique',
  },
  {
    pt: 'Musicoterapia Adaptativa',
    en: 'Adaptive Music Therapy',
    es: 'Musicoterapia Adaptativa',
    fr: 'Musicothérapie Adaptative',
  },
  {
    pt: 'Prado Sensorial',
    en: 'Sensory Meadow',
    es: 'Prado Sensorial',
    fr: 'Prairie Sensorielle',
  },
  {
    pt: 'Latência Motora',
    en: 'Motor Latency',
    es: 'Latencia Motora',
    fr: 'Latence Motrice',
  },
  {
    pt: 'Escala Pentatônica',
    en: 'Pentatonic Scale',
    es: 'Escala Pentatónica',
    fr: 'Gamme Pentatonique',
  },
  {
    pt: 'Pentatônica Maior',
    en: 'Major Pentatonic',
    es: 'Pentatónica Mayor',
    fr: 'Pentatonique Majeure',
  },
  {
    pt: 'Dórico Suave',
    en: 'Soft Dorian',
    es: 'Dórico Suave',
    fr: 'Dorien Doux',
  },
  {
    pt: 'Madeira Macia',
    en: 'Soft Wood',
    es: 'Madera Suave',
    fr: 'Bois Doux',
  },
  {
    pt: 'Flauta Doce',
    en: 'Gentle Flute',
    es: 'Flauta Dulce',
    fr: 'Flûte Douce',
  },
  {
    pt: 'Gota de Chuva',
    en: 'Raindrop',
    es: 'Gota de Lluvia',
    fr: 'Goutte de Pluie',
  },
  {
    pt: 'Brisa Serena',
    en: 'Serene Breeze',
    es: 'Brisa Serena',
    fr: 'Brise Sereine',
  },
  {
    pt: 'Raio de Sol',
    en: 'Sunbeam',
    es: 'Rayo de Sol',
    fr: 'Rayon de Soleil',
  },
  {
    pt: 'Calmaria Noturna',
    en: 'Night Calm',
    es: 'Calma Nocturna',
    fr: 'Calme Nocturne',
  },
  {
    pt: 'Folha de Sálvia',
    en: 'Sage Leaf',
    es: 'Hoja de Salvia',
    fr: 'Feuille de Sauge',
  },
  {
    pt: 'Nível de Suporte',
    en: 'Support Level',
    es: 'Nivel de Apoyo',
    fr: 'Niveau de Soutien',
  },
  {
    pt: 'Em Sessão',
    en: 'In Session',
    es: 'En Sesión',
    fr: 'En Séance',
  },
  {
    pt: 'Aguardando',
    en: 'Waiting',
    es: 'En Espera',
    fr: 'En Attente',
  },
  {
    pt: 'Concluído',
    en: 'Completed',
    es: 'Completado',
    fr: 'Terminé',
  },
  {
    pt: 'Sessão',
    en: 'Session',
    es: 'Sesión',
    fr: 'Séance',
  },
  {
    pt: 'Paciente',
    en: 'Patient',
    es: 'Paciente',
    fr: 'Patient',
  },
  {
    pt: 'Prontuário',
    en: 'Medical Record',
    es: 'Historial',
    fr: 'Dossier',
  },
  {
    pt: 'Prescrição',
    en: 'Prescription',
    es: 'Prescripción',
    fr: 'Prescription',
  },
  {
    pt: 'Telemetria',
    en: 'Telemetry',
    es: 'Telemetría',
    fr: 'Télémétrie',
  },
  {
    pt: 'Configurações',
    en: 'Settings',
    es: 'Configuración',
    fr: 'Paramètres',
  },
  {
    pt: 'Acessibilidade',
    en: 'Accessibility',
    es: 'Accesibilidad',
    fr: 'Accessibilité',
  },
  {
    pt: 'Alto Contraste',
    en: 'High Contrast',
    es: 'Alto Contraste',
    fr: 'Contraste Élevé',
  },
  {
    pt: 'Tema Visual da Plataforma',
    en: 'Platform Visual Theme',
    es: 'Tema Visual de la Plataforma',
    fr: 'Thème Visuel de la Plateforme',
  },
  {
    pt: 'Escuro (Neuro-Friendly)',
    en: 'Dark (Neuro-Friendly)',
    es: 'Oscuro (Neuro-Friendly)',
    fr: 'Sombre (Neuro-Friendly)',
  },
  {
    pt: 'Claro Clínico (Padrão)',
    en: 'Clinical Light (Default)',
    es: 'Claro Clínico (Predeterminado)',
    fr: 'Clair Clinique (Par défaut)',
  },
  {
    pt: 'Soft Light Mode (Padrão)',
    en: 'Soft Light Mode (Default)',
    es: 'Modo Claro Suave (Predeterminado)',
    fr: 'Mode Clair Doux (Par défaut)',
  },
  {
    pt: 'Dark Mode',
    en: 'Dark Mode',
    es: 'Modo Oscuro',
    fr: 'Mode Sombre',
  },
  {
    pt: 'Alternar para Modo Claro',
    en: 'Switch to Light Mode',
    es: 'Cambiar a Modo Claro',
    fr: 'Passer en Mode Clair',
  },
  {
    pt: 'Alternar para Modo Escuro',
    en: 'Switch to Dark Mode',
    es: 'Cambiar a Modo Oscuro',
    fr: 'Passer en Mode Sombre',
  },
  {
    pt: 'Espaçamento Relaxado',
    en: 'Relaxed Spacing',
    es: 'Espaciado Relajado',
    fr: 'Espacement Détendu',
  },
  {
    pt: 'Tocando:',
    en: 'Playing:',
    es: 'Reproduciendo:',
    fr: 'Lecture :',
  },
];

const LOCALE_INDEX: Record<'en' | 'es' | 'fr', 0 | 1 | 2> = {
  en: 0,
  es: 1,
  fr: 2,
};

const COMBINED_PHRASE_DICTIONARY: Record<string, TranslationTuple> = {
  ...PHRASE_DICTIONARY,
  ...PANEL_PHRASE_DICTIONARY,
  ...EXTENDED_PHRASE_DICTIONARY,
};

const normalizeWhitespace = (value: string): string => value.replace(/\s+/g, ' ').trim();

const NORMALIZED_PHRASE_MAP = new Map<string, TranslationTuple>(
  Object.entries(COMBINED_PHRASE_DICTIONARY).map(([k, v]) => [normalizeWhitespace(k), v])
);

const LOWERCASE_PHRASE_MAP = new Map<string, TranslationTuple>(
  Object.entries(COMBINED_PHRASE_DICTIONARY).map(([k, v]) => [normalizeWhitespace(k).toLowerCase(), v])
);

const ALL_SEGMENT_REPLACEMENTS = [
  ...EXTENDED_SEGMENT_REPLACEMENTS,
  ...PANEL_SEGMENT_REPLACEMENTS,
  ...SEGMENT_REPLACEMENTS,
].sort((a, b) => b.pt.length - a.pt.length);

const DOCUMENT_TITLES: Record<SupportedLocale, string> = {
  pt: 'Sonikra — Musicoterapia Neurológica Adaptativa e NMT',
  en: 'Sonikra — Adaptive Neurologic Music Therapy (NMT)',
  es: 'Sonikra — Musicoterapia Neurológica Adaptativa y NMT',
  fr: 'Sonikra — Musicothérapie Neurologique Adaptative (NMT)',
};

/**
 * Traduz uma string em Português para o idioma selecionado (pt, en, es, fr)
 * preservando espaços periféricos e normalizando quebras de linha de JSX.
 */
export function translateString(rawText: string, locale: SupportedLocale): string {
  if (!rawText || locale === 'pt') return rawText;

  const leadingSpace = rawText.match(/^\s*/)?.[0] || '';
  const trailingSpace = rawText.match(/\s*$/)?.[0] || '';
  const trimmed = rawText.trim();

  if (!trimmed) return rawText;

  const normalized = normalizeWhitespace(trimmed);
  const tupleIdx = LOCALE_INDEX[locale];

  // 1. Correspondência exata (ou case-insensitive) no dicionário unificado (landing + painéis + laudos)
  const exact =
    NORMALIZED_PHRASE_MAP.get(normalized) || LOWERCASE_PHRASE_MAP.get(normalized.toLowerCase());
  if (exact) {
    return `${leadingSpace}${exact[tupleIdx]}${trailingSpace}`;
  }

  // 2. Padrões dinâmicos com números, contadores, nomes e datas
  const patternMatch =
    applyPatternReplacements(normalized, locale) ??
    applyExtendedPatternReplacements(normalized, locale);
  if (patternMatch !== null) {
    return `${leadingSpace}${patternMatch}${trailingSpace}`;
  }

  // 3. Substituição inteligente de frases/termos compostos + padrões inline (para fragmentos JSX)
  let result = applyInlinePatternReplacements(normalized, locale);
  for (const seg of ALL_SEGMENT_REPLACEMENTS) {
    if (result.includes(seg.pt)) {
      result = result.split(seg.pt).join(seg[locale]);
    }
  }

  return `${leadingSpace}${result}${trailingSpace}`;
}

interface NodeTranslationCache {
  originalPt: string;
  lastRendered: string;
}

const textNodeCache = new WeakMap<Node, NodeTranslationCache>();
const elementAttrCache = new WeakMap<Element, Record<string, NodeTranslationCache>>();
const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'] as const;

let isApplyingDomTranslation = false;

/**
 * Aplica a tradução em toda a árvore DOM a partir de `root` sem alterar a estrutura de elementos do React.
 */
export function applySystemTranslationToDom(
  locale: SupportedLocale,
  root: HTMLElement | null = typeof document !== 'undefined' ? document.body : null
): void {
  if (!root || typeof document === 'undefined' || isApplyingDomTranslation) return;

  isApplyingDomTranslation = true;
  try {
    document.documentElement.lang = locale;
    document.title = DOCUMENT_TITLES[locale] || DOCUMENT_TITLES.pt;

    // 1. Traduzir nós de texto visíveis (incluindo <option> e painéis internos)
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (
          tag === 'SCRIPT' ||
          tag === 'STYLE' ||
          tag === 'CODE' ||
          tag === 'PRE' ||
          tag === 'NOSCRIPT'
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest('[data-no-translate="true"]')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    let currentNode = walker.nextNode();
    while (currentNode) {
      const currentVal = currentNode.nodeValue || '';
      if (currentVal.trim().length > 1) {
        let cached = textNodeCache.get(currentNode);

        // Se o nó ainda não foi cacheado ou se o React atualizou o texto dinamicamente
        if (!cached || (currentVal !== cached.lastRendered && currentVal !== cached.originalPt)) {
          cached = {
            originalPt: currentVal,
            lastRendered: currentVal,
          };
          textNodeCache.set(currentNode, cached);
        }

        const nextVal =
          locale === 'pt' ? cached.originalPt : translateString(cached.originalPt, locale);

        if (currentNode.nodeValue !== nextVal) {
          currentNode.nodeValue = nextVal;
        }
        cached.lastRendered = nextVal;
      }
      currentNode = walker.nextNode();
    }

    // 2. Traduzir atributos de acessibilidade e formulários (placeholder, title, aria-label)
    const elements = root.querySelectorAll('[placeholder], [title], [aria-label]');
    elements.forEach((el) => {
      if (el.closest('[data-no-translate="true"]')) return;

      let attrMap = elementAttrCache.get(el);
      if (!attrMap) {
        attrMap = {};
        elementAttrCache.set(el, attrMap);
      }

      for (const attr of TRANSLATABLE_ATTRS) {
        const val = el.getAttribute(attr);
        if (!val || val.trim().length <= 1) continue;

        let cachedAttr = attrMap[attr];
        if (
          !cachedAttr ||
          (val !== cachedAttr.lastRendered && val !== cachedAttr.originalPt)
        ) {
          cachedAttr = {
            originalPt: val,
            lastRendered: val,
          };
          attrMap[attr] = cachedAttr;
        }

        const nextAttrVal =
          locale === 'pt'
            ? cachedAttr.originalPt
            : translateString(cachedAttr.originalPt, locale);

        if (val !== nextAttrVal) {
          el.setAttribute(attr, nextAttrVal);
        }
        cachedAttr.lastRendered = nextAttrVal;
      }
    });
  } finally {
    isApplyingDomTranslation = false;
  }
}
