import type { SupportedLocale } from './index.ts';
import type { PatternTranslationRule } from './panelTranslations.ts';

type TranslationTuple = [en: string, es: string, fr: string];

/**
 * Dicionário estendido completo de cobertura i18n (EN / ES / FR) para:
 * - Landing Page, Solicitação de Serviço, Rodapé e Detalhes de Serviços
 * - Painel Clínico, Gráficos Recharts, Perfil Sensorial, Modulação, Logs, Notificações e Configurações
 * - Laudos Clínicos, IA Preditiva, Central de Laudos Periciais e Exportação PDF
 */
export const EXTENDED_PHRASE_DICTIONARY: Record<string, TranslationTuple> = {
  // ===========================================================================
  // 1. LANDING PAGE, RODAPÉ & DETALHES DE SERVIÇOS
  // ===========================================================================
  'Musicoterapia • Neuroacústica • LGPD': [
    'Music Therapy • Neuroacoustics • LGPD',
    'Musicoterapia • Neuroacústica • LGPD',
    'Musicothérapie • Neuroacoustique • RGPD',
  ],
  '. A plataforma disponibiliza trilhas interativas de estímulo sonoro calibradas para evitar sobrecarga sensorial, adaptando frequências, andamento e escalas harmônicas em tempo real, com interfaces sob medida para o aluno, o tutor e o profissional clínico.': [
    '. The platform delivers interactive sound-stimulation tracks calibrated to prevent sensory overload, adapting frequencies, tempo, and harmonic scales in real time, with tailored interfaces for the learner, caregiver, and clinician.',
    '. La plataforma ofrece pistas interactivas de estímulo sonoro calibradas para evitar sobrecarga sensorial, adaptando frecuencias, tempo y escalas armónicas en tiempo real, con interfaces a medida para el alumno, el tutor y el profesional clínico.',
    '. La plateforme propose des pistes interactives de stimulation sonore calibrées pour éviter la surcharge sensorielle, adaptant fréquences, tempo et gammes harmoniques en temps réel, avec des interfaces sur mesure pour l’apprenant, l’aidant et le clinicien.',
  ],
  'escalas pentatônicas': [
    'pentatonic scales',
    'escalas pentatónicas',
    'gammes pentatoniques',
  ],
  '(madeira macia, flauta doce, handpan), desenhadas para estimular o neurodesenvolvimento sem desencadear crises de hipersensibilidade auditiva. Conta com limiter fixo em ≤65 dBA e envelopes anti-sobressalto.': [
    '(soft wood, gentle flute, handpan), designed to stimulate neurodevelopment without triggering auditory hypersensitivity crises. Includes a fixed ≤65 dBA limiter and anti-startle envelopes.',
    '(madera suave, flauta dulce, handpan), diseñadas para estimular el neurodesarrollo sin desencadenar crisis de hipersensibilidad auditiva. Cuenta con limitador fijo en ≤65 dBA y envolventes antisobresalto.',
    '(bois doux, flûte douce, handpan), conçues pour stimuler le neurodéveloppement sans déclencher de crises d’hypersensibilité auditive. Inclut un limiteur fixe à ≤65 dBA et des enveloppes anti-sursaut.',
  ],
  'Registro automático de': [
    'Automatic logging of',
    'Registro automático de',
    'Enregistrement automatique de',
  ],
  'tempo de reação (latência em ms)': [
    'reaction time (latency in ms)',
    'tiempo de reacción (latencia en ms)',
    'temps de réaction (latence en ms)',
  ],
  'desvio padrão de consistência (σ)': [
    'consistency standard deviation (σ)',
    'desviación estándar de consistencia (σ)',
    'écart-type de régularité (σ)',
  ],
  ', precisão de ritmo ao metrônomo e engajamento temporal a cada interação física ou ao toque. Permite demonstrar avanços reais de velocidade de resposta.': [
    ', metronome rhythmic accuracy, and temporal engagement on every physical or touch interaction. Demonstrates real progress in response speed.',
    ', precisión rítmica al metrónomo y compromiso temporal en cada interacción física o táctil. Permite demostrar avances reales en la velocidad de respuesta.',
    ', précision rythmique au métronome et engagement temporel à chaque interaction physique ou tactile. Permet de démontrer de réels progrès de vitesse de réponse.',
  ],
  'Aferição contínua • Gráficos longitudinais Recharts': [
    'Continuous measurement • Longitudinal Recharts graphs',
    'Medición continua • Gráficos longitudinales Recharts',
    'Mesure continue • Graphiques longitudinaux Recharts',
  ],
  'Conversão instantânea de dados técnicos brutos em': [
    'Instant conversion of raw technical data into',
    'Conversión instantánea de datos técnicos brutos en',
    'Conversion instantanée de données techniques brutes en',
  ],
  'relatórios legíveis para o prontuário do terapeuta': [
    'readable reports for the therapist’s clinical record',
    'informes legibles para el historial del terapeuta',
    'rapports lisibles pour le dossier clinique du thérapeute',
  ],
  'orientações acolhedoras para os tutores': [
    'supportive guidance for caregivers',
    'orientaciones cercanas para los tutores',
    'conseils bienveillants pour les aidants',
  ],
  '. Suporta exportação vetorial de laudos oficiais em PDF estruturado, com assinatura e conformidade técnica NMT.': [
    '. Supports vector export of official structured PDF reports, with clinical signature and NMT technical compliance.',
    '. Admite exportación vectorial de informes oficiales en PDF estructurado, con firma y conformidad técnica NMT.',
    '. Prend en charge l’exportation vectorielle de rapports officiels en PDF structuré, avec signature et conformité technique NMT.',
  ],
  'Espaços exclusivos e sob medida com controle de acesso para': [
    'Dedicated, tailored spaces with role-based access control for',
    'Espacios exclusivos y a medida con control de acceso para',
    'Espaces dédiés sur mesure avec contrôle d’accès pour',
  ],
  '. Cada participante acessa exatamente as ferramentas que precisa, mantendo a privacidade e a segurança LGPD.': [
    '. Each participant accesses only the tools they need, preserving privacy and data-protection compliance.',
    '. Cada participante accede exactamente a las herramientas que necesita, manteniendo la privacidad y seguridad LGPD.',
    '. Chaque participant accède uniquement aux outils dont il a besoin, préservant la confidentialité et la sécurité RGPD.',
  ],
  'é uma plataforma clínica-pedagógica desenvolvida para transformar a interação sonora em um instrumento objetivo de desenvolvimento, inclusão e autorregulação para pessoas com deficiência intelectual e condições do neurodesenvolvimento.': [
    'is a clinical-educational platform built to turn sound interaction into an objective instrument of development, inclusion, and self-regulation for people with intellectual disabilities and neurodevelopmental conditions.',
    'es una plataforma clínico-pedagógica desarrollada para transformar la interacción sonora en un instrumento objetivo de desarrollo, inclusión y autorregulación para personas con discapacidad intelectual y condiciones del neurodesarrollo.',
    'est une plateforme clinico-pédagogique conçue pour transformer l’interaction sonore en un outil objectif de développement, d’inclusion et d’autorégulation pour les personnes présentant une déficience intellectuelle ou des troubles du neurodéveloppement.',
  ],
  'Unindo princípios de': [
    'Combining principles of',
    'Uniendo principios de',
    'Alliant les principes de',
  ],
  'neuroacústica': ['neuroacoustics', 'neuroacústica', 'neuroacoustique'],
  'design universal acessível (WCAG AAA)': [
    'accessible universal design (WCAG AAA)',
    'diseño universal accesible (WCAG AAA)',
    'design universel accessible (WCAG AAA)',
  ],
  'inteligência artificial': [
    'artificial intelligence',
    'inteligencia artificial',
    'intelligence artificielle',
  ],
  ', o sistema disponibiliza trilhas musicais interativas calibradas para respeitar a tolerância sensorial de cada indivíduo. Por meio de escalas harmônicas que eliminam a dissonância e a sensação de erro, o praticante desenvolve coordenação motora, foco e percepção temporal em um ambiente seguro e acolhedor.': [
    ', the system delivers interactive musical tracks calibrated to respect each individual’s sensory tolerance. Through harmonic scales that eliminate dissonance and the feeling of error, the learner develops motor coordination, focus, and temporal perception in a safe, welcoming environment.',
    ', el sistema ofrece pistas musicales interactivas calibradas para respetar la tolerancia sensorial de cada persona. Mediante escalas armónicas que eliminan la disonancia y la sensación de error, el practicante desarrolla coordinación motora, enfoque y percepción temporal en un entorno seguro y acogedor.',
    ', le système propose des pistes musicales interactives calibrées pour respecter la tolérance sensorielle de chacun. Grâce à des gammes harmoniques qui éliminent la dissonance et le sentiment d’erreur, l’apprenant développe sa coordination motrice, sa concentration et sa perception temporelle dans un cadre sûr et apaisant.',
  ],
  'Para musicoterapeutas e instituições especializadas, o Sonikra atua como uma ponte de dados contínua entre a clínica e a rotina do lar. Sua engine de telemetria registra parâmetros precisos de resposta motora e sincronismo rítmico, enquanto modelos de inteligência artificial sintetizam essas interações em laudos analíticos objetivos — permitindo que o profissional acompanhe a evolução longitudinal do paciente, ajuste parâmetros sonoros em tempo real e integre cuidadores e familiares no processo terapêutico.': [
    'For music therapists and specialized institutions, Sonikra acts as a continuous data bridge between the clinic and home routine. Its telemetry engine records precise motor-response and rhythmic-synchrony parameters, while AI models synthesize those interactions into objective analytical reports—enabling clinicians to track longitudinal progress, adjust acoustic parameters in real time, and engage families in therapy.',
    'Para musicoterapeutas e instituciones especializadas, Sonikra actúa como un puente de datos continuo entre la clínica y la rutina del hogar. Su motor de telemetría registra parámetros precisos de respuesta motora y sincronismo rítmico, mientras los modelos de IA sintetizan estas interacciones en informes analíticos objetivos, permitiendo seguir la evolución longitudinal, ajustar parámetros sonoros en tiempo real e integrar a la familia.',
    'Pour les musicothérapeutes et établissements spécialisés, Sonikra agit comme un pont de données continu entre la clinique et le quotidien familial. Son moteur de télémétrie enregistre avec précision la réponse motrice et la synchronie rythmique, tandis que l’IA synthétise ces interactions en rapports analytiques objectifs, permettant de suivre l’évolution longitudinale, d’ajuster les paramètres sonores en temps réel et d’associer les familles.',
  ],
  'Cuidadores & Família': ['Caregivers & Family', 'Cuidadores y Familia', 'Aidants & Famille'],
  'Acessar Portal Cuidador →': [
    'Open Caregiver Portal →',
    'Acceder al Portal Cuidador →',
    'Accéder au Portail Aidant →',
  ],
  'Instituições & APAEs': [
    'Institutions & Special Schools',
    'Instituciones y Escuelas Especiales',
    'Établissements & Écoles Spécialisées',
  ],
  'Gestão Institucional →': [
    'Institutional Management →',
    'Gestión Institucional →',
    'Gestion Institutionnelle →',
  ],
  'Acessar o sistema com e-mail e senha cadastrados': [
    'Sign in with registered email and password',
    'Acceder al sistema con correo y contraseña registrados',
    'Se connecter avec l’e-mail et le mot de passe enregistrés',
  ],
  'Abrir o Prado Sensorial com estímulos visuais e sonoros': [
    'Open Sensory Meadow with visual and acoustic stimuli',
    'Abrir el Prado Sensorial con estímulos visuales y sonoros',
    'Ouvrir la Prairie Sensorielle avec stimuli visuels et sonores',
  ],

  // ServiceRequestSection.tsx
  'Credenciamento & Parcerias Clínicas': [
    'Accreditation & Clinical Partnerships',
    'Acreditación y Alianzas Clínicas',
    'Accréditation & Partenariats Cliniques',
  ],
  'Pedido de Serviço Recebido com Sucesso!': [
    'Service Request Received Successfully!',
    '¡Solicitud de Servicio Recibida con Éxito!',
    'Demande de Service Reçue avec Succès !',
  ],
  'Confirmação para o Solicitante': [
    'Confirmation for the Requester',
    'Confirmación para el Solicitante',
    'Confirmation pour le Demandeur',
  ],
  'Um e-mail formal de confirmação do pedido foi direcionado para': [
    'A formal request confirmation email has been sent to',
    'Se envió un correo formal de confirmación de la solicitud a',
    'Un e-mail officiel de confirmation de la demande a été envoyé à',
  ],
  '. Nossa equipe entrará em contato em até': [
    '. Our team will contact you within',
    '. Nuestro equipo se pondrá en contacto en un plazo de',
    '. Notre équipe vous contactera sous',
  ],
  '24 horas úteis': ['24 business hours', '24 horas hábiles', '24 heures ouvrées'],
  'pelo e-mail ou WhatsApp (': [
    'via email or WhatsApp (',
    'por correo electrónico o WhatsApp (',
    'par e-mail ou WhatsApp (',
  ],
  'Atenção:': ['Notice:', 'Atención:', 'Attention :'],
  'O servidor local requer uma credencial (Senha de App do Gmail) no': [
    'The local server requires a credential (Gmail App Password) in',
    'El servidor local requiere una credencial (Contraseña de App de Gmail) en',
    'Le serveur local nécessite un identifiant (Mot de passe d’application Gmail) dans',
  ],
  'para entrega automática direta. Utilize os botões abaixo para enviar e validar pelo seu cliente de e-mail agora mesmo.': [
    'for direct automatic delivery. Use the buttons below to send and validate through your email client right away.',
    'para la entrega automática directa. Utilice los botones abajo para enviar y validar desde su cliente de correo ahora mismo.',
    'pour un envoi automatique direct. Utilisez les boutons ci-dessous pour envoyer et valider depuis votre messagerie dès maintenant.',
  ],
  'Entrar com Login Clínico': [
    'Sign in with Clinical Login',
    'Entrar con Acceso Clínico',
    'Se Connecter (Accès Clinique)',
  ],
  'Nova Solicitação': ['New Request', 'Nueva Solicitud', 'Nouvelle Demande'],
  'Ao concluir o cadastro, o pedido é encaminhado ao e-mail oficial de validação da clínica (configurado no servidor) e uma confirmação oficial é enviada para o seu e-mail de contato.': [
    'Upon completing registration, your request is forwarded to the clinic’s official validation email (configured on the server) and an official confirmation is sent to your contact email.',
    'Al completar el registro, la solicitud se envía al correo oficial de validación de la clínica (configurado en el servidor) y se envía una confirmación oficial a su correo de contacto.',
    'Une fois l’inscription terminée, la demande est transmise à l’e-mail officiel de validation de la clinique (configuré sur le serveur) et une confirmation officielle est envoyée à votre adresse.',
  ],
  'Solicitação Institucional e Clínica': [
    'Institutional & Clinical Request',
    'Solicitud Institucional y Clínica',
    'Demande Institutionnelle et Clinique',
  ],
  '* Campos obrigatórios': [
    '* Required fields',
    '* Campos obligatorios',
    '* Champs obligatoires',
  ],
  'Nome Completo do Responsável *': [
    'Full Name of Responsible Person *',
    'Nombre Completo del Responsable *',
    'Nom Complet du Responsable *',
  ],
  'Função / Cargo': ['Role / Title', 'Función / Cargo', 'Fonction / Poste'],
  'Musicoterapeuta Clínico(a)': [
    'Clinical Music Therapist',
    'Musicoterapeuta Clínico(a)',
    'Musicothérapeute Clinicien(ne)',
  ],
  'Diretor(a) Clínico(a) / Coordenador(a)': [
    'Clinical Director / Coordinator',
    'Director(a) Clínico(a) / Coordinador(a)',
    'Directeur(rice) Clinique / Coordinateur(rice)',
  ],
  'Terapeuta Ocupacional / Fonoaudiólogo(a)': [
    'Occupational Therapist / Speech Therapist',
    'Terapeuta Ocupacional / Fonoaudiólogo(a)',
    'Ergothérapeute / Orthophoniste',
  ],
  'Familiar / Cuidador Responsável': [
    'Family Member / Primary Caregiver',
    'Familiar / Cuidador Responsable',
    'Membre de la Famille / Aidant Principal',
  ],
  'Pesquisador(a) Acadêmico(a)': [
    'Academic Researcher',
    'Investigador(a) Académico(a)',
    'Chercheur(se) Universitaire',
  ],
  'Instituição / Clínica / Família *': [
    'Institution / Clinic / Family *',
    'Institución / Clínica / Familia *',
    'Établissement / Clinique / Famille *',
  ],
  'CEP (Busca Automática)': [
    'Postal Code (Auto-Lookup)',
    'Código Postal (Búsqueda Automática)',
    'Code Postal (Recherche Auto)',
  ],
  'Endereço Completo': ['Full Address', 'Dirección Completa', 'Adresse Complète'],
  'Tipo de Serviço Solicitado *': [
    'Requested Service Type *',
    'Tipo de Servicio Solicitado *',
    'Type de Service Demandé *',
  ],
  'Implantação Clínica Completa (Clínicas e Consultórios)': [
    'Full Clinical Deployment (Clinics & Practices)',
    'Implantación Clínica Completa (Clínicas y Consultorios)',
    'Déploiement Clinique Complet (Cliniques et Cabinets)',
  ],
  'Piloto Pedagógico Institucional (APAEs e Escolas Especiais)': [
    'Institutional Educational Pilot (Special Schools & Centers)',
    'Piloto Pedagógico Institucional (Escuelas Especiales y Centros)',
    'Pilote Pédagogique Institutionnel (Écoles Spécialisées)',
  ],
  'Acesso Terapêutico Domiciliar (Famílias e Terapeutas Autônomos)': [
    'Home Therapeutic Access (Families & Independent Therapists)',
    'Acceso Terapéutico Domiciliario (Familias y Terapeutas Autónomos)',
    'Accès Thérapeutique à Domicile (Familles et Thérapeutes Libéraux)',
  ],
  'Projeto de Pesquisa / Edital de Inovação em Saúde': [
    'Research Project / Health Innovation Grant',
    'Proyecto de Investigación / Convocatoria de Innovación en Salud',
    'Projet de Recherche / Appel à Projets Innovation Santé',
  ],
  'Número Estimado de Praticantes / Pacientes': [
    'Estimated Number of Learners / Patients',
    'Número Estimado de Practicantes / Pacientes',
    'Nombre Estimé d’Apprenants / Patients',
  ],
  '1 a 5 praticantes (Consultório / Home Care)': [
    '1 to 5 learners (Private Practice / Home Care)',
    '1 a 5 practicantes (Consultorio / Home Care)',
    '1 à 5 apprenants (Cabinet / Soins à Domicile)',
  ],
  '6 a 20 praticantes (Clínica / Turma Inclusiva)': [
    '6 to 20 learners (Clinic / Inclusive Classroom)',
    '6 a 20 practicantes (Clínica / Aula Inclusiva)',
    '6 à 20 apprenants (Clinique / Classe Inclusive)',
  ],
  'Condições e Perfis Atendidos (Selecione todos que se aplicam)': [
    'Conditions & Profiles Served (Select all that apply)',
    'Condiciones y Perfiles Atendidos (Seleccione todos los que apliquen)',
    'Conditions et Profils Accompagnés (Sélectionnez tout ce qui s’applique)',
  ],
  'Mensagem Adicional ou Necessidades Específicas': [
    'Additional Message or Specific Needs',
    'Mensaje Adicional o Necesidades Específicas',
    'Message Complémentaire ou Besoins Spécifiques',
  ],
  'Proteção de dados em conformidade com a LGPD e sigilo clínico.': [
    'Data protection compliant with LGPD and clinical confidentiality.',
    'Protección de datos conforme a la LGPD y secreto clínico.',
    'Protection des données conforme au RGPD/LGPD et au secret clinique.',
  ],
  'Ex.: Centro de Neuroreabilitação Integrar': [
    'e.g., Integrar Neurorehabilitation Center',
    'Ej.: Centro de Neurorrehabilitación Integrar',
    'Ex. : Centre de Neurorééducation Integrar',
  ],
  'contato@suaclinica.com.br': [
    'contact@yourclinic.com',
    'contacto@tuclinica.com',
    'contact@votreclinique.fr',
  ],
  'Logradouro, número, bairro': [
    'Street address, number, neighborhood',
    'Calle, número, barrio',
    'Rue, numéro, quartier',
  ],
  'Conte um pouco sobre sua equipe, estrutura atual de atendimento ou dúvidas técnicas...': [
    'Tell us about your team, current care structure, or technical questions...',
    'Cuéntenos sobre su equipo, estructura actual de atención o dudas técnicas...',
    'Parlez-nous de votre équipe, de votre structure actuelle ou de vos questions techniques...',
  ],

  // LandingFooter.tsx
  'Já possui credenciais de acesso ao Sonikra?': [
    'Already have Sonikra access credentials?',
    '¿Ya cuenta con credenciales de acceso a Sonikra?',
    'Vous disposez déjà d’identifiants Sonikra ?',
  ],
  'Acesse diretamente seu espaço clínico ou familiar utilizando e-mail e senha cadastrados.': [
    'Access your clinical or family workspace directly using your registered email and password.',
    'Acceda directamente a su espacio clínico o familiar utilizando su correo y contraseña registrados.',
    'Accédez directement à votre espace clinique ou familial avec votre e-mail et mot de passe enregistrés.',
  ],
  'Entrar com Login e Senha': [
    'Sign in with Email & Password',
    'Ingresar con Correo y Contraseña',
    'Connexion par E-mail et Mot de Passe',
  ],
  'Em conformidade com a LGPD': [
    'LGPD & Data Privacy Compliant',
    'En conformidad con la LGPD',
    'Conforme au RGPD / LGPD',
  ],
  'Padrão Internacional': [
    'International Standard',
    'Estándar Internacional',
    'Standard International',
  ],
  'Acessar o portal oficial da Lei Geral de Proteção de Dados (LGPD - ANPD)': [
    'Open the official General Data Protection Law portal (LGPD - ANPD)',
    'Acceder al portal oficial de la Ley General de Protección de Datos (LGPD - ANPD)',
    'Accéder au portail officiel de la Loi Générale de Protection des Données (LGPD - ANPD)',
  ],
  'Academy of Neurological Music Therapy (NMT Academy) - Diretrizes Clínicas': [
    'Academy of Neurologic Music Therapy (NMT Academy) - Clinical Guidelines',
    'Academy of Neurologic Music Therapy (NMT Academy) - Directrices Clínicas',
    'Academy of Neurologic Music Therapy (NMT Academy) - Directives Cliniques',
  ],
  'World Federation of Music Therapy (WFMT) - Padrões Internacionais': [
    'World Federation of Music Therapy (WFMT) - International Standards',
    'World Federation of Music Therapy (WFMT) - Estándares Internacionales',
    'World Federation of Music Therapy (WFMT) - Standards Internationaux',
  ],
  'Diretrizes de Acessibilidade para Conteúdo Web (W3C WCAG 2.2 AAA)': [
    'Web Content Accessibility Guidelines (W3C WCAG 2.2 AAA)',
    'Pautas de Accesibilidad para el Contenido Web (W3C WCAG 2.2 AAA)',
    'Règles pour l’Accessibilité des Contenus Web (W3C WCAG 2.2 AAA)',
  ],

  // ServiceDetailView.tsx & servicesData.ts
  'Solicitação Oficial': ['Official Request', 'Solicitud Oficial', 'Demande Officielle'],
  'Disponibilize este serviço para sua instituição ou família.': [
    'Make this service available to your institution or family.',
    'Ponga este servicio a disposición de su institución o familia.',
    'Rendez ce service disponible pour votre établissement ou votre famille.',
  ],
  'Resposta formal e validação em até 24h úteis.': [
    'Formal response and validation within 24 business hours.',
    'Respuesta formal y validación en hasta 24 h hábiles.',
    'Réponse officielle et validation sous 24 h ouvrées.',
  ],
  'Objetivos Clínicos & Terapêuticos': [
    'Clinical & Therapeutic Objectives',
    'Objetivos Clínicos y Terapéuticos',
    'Objectifs Cliniques & Thérapeutiques',
  ],
  'Público-Alvo & Instituições Atendidas': [
    'Target Audience & Institutions Served',
    'Público Objetivo e Instituciones Atendidas',
    'Public Cible & Établissements Accompagnés',
  ],
  'Técnicas Neurocientíficas (NMT)': [
    'Neuroscientific Techniques (NMT)',
    'Técnicas Neurocientíficas (NMT)',
    'Techniques Neuroscientifiques (NMT)',
  ],
  'O Que Está Incluído no Programa': [
    'What Is Included in the Program',
    'Qué Incluye el Programa',
    'Ce Qui Est Inclus dans le Programme',
  ],
  'Base em Evidências Neurocientíficas': [
    'Neuroscientific Evidence Base',
    'Base en Evidencia Neurocientífica',
    'Base de Preuves Neuroscientifiques',
  ],
  'Requisitos Técnicos Básicos': [
    'Basic Technical Requirements',
    'Requisitos Técnicos Básicos',
    'Prérequis Techniques de Base',
  ],
  'Preencha o formulário e nossa equipe clínica configurará seu protocolo sob medida.': [
    'Complete the form and our clinical team will configure your tailored protocol.',
    'Complete el formulario y nuestro equipo clínico configurará su protocolo a medida.',
    'Remplissez le formulaire et notre équipe clinique configurera votre protocole sur mesure.',
  ],
  'Preencher Solicitação de Serviço': [
    'Complete Service Request',
    'Completar Solicitud de Servicio',
    'Remplir la Demande de Service',
  ],
  'Implantação Clínica Completa': [
    'Full Clinical Deployment',
    'Implantación Clínica Completa',
    'Déploiement Clinique Complet',
  ],
  'Clínicas & Consultórios': [
    'Clinics & Practices',
    'Clínicas y Consultorios',
    'Cliniques & Cabinets',
  ],
  'NMT Nível Ouro': ['Gold-Standard NMT', 'NMT Nivel Oro', 'NMT Niveau Or'],
  'Estruturação tecnológica e metodológica de ponta para centros de neuroreabilitação.': [
    'Cutting-edge technological and methodological deployment for neurorehabilitation centers.',
    'Estructuración tecnológica y metodológica de vanguardia para centros de neurorrehabilitación.',
    'Déploiement technologique et méthodologique de pointe pour centres de neurorééducation.',
  ],
  'Solução integrada para clínicas de neurodesenvolvimento, integrando telemetria de latência motora, console acústico adaptativo em tempo real e laudos clínicos automatizados com IA.': [
    'Integrated solution for neurodevelopmental clinics combining motor latency telemetry, a real-time adaptive acoustic console, and AI-assisted clinical reports.',
    'Solución integral para clínicas de neurodesarrollo que combina telemetría de latencia motora, consola acústica adaptativa en tiempo real e informes clínicos asistidos por IA.',
    'Solution intégrée pour cliniques du neurodéveloppement réunissant télémétrie de latence motrice, console acoustique adaptative en temps réel et rapports cliniques assistés par IA.',
  ],
  'A Implantação Clínica Completa do Sonikra transforma consultórios e centros de reabilitação neuropediátrica e adulta. Nossa metodologia capacita musicoterapeutas, terapeutas ocupacionais e fonoaudiólogos com ferramentas de biofísica sonora quantitativa, garantindo aferição precisa de sincronia rítmica, modulação espectral anti-sobrecarga sensorial e documentação clínica rastreável em conformidade com a LGPD.': [
    'Sonikra’s Full Clinical Deployment transforms pediatric and adult neurorehabilitation clinics. Our methodology equips music therapists, occupational therapists, and speech-language pathologists with quantitative acoustic-biophysics tools, ensuring precise rhythmic-synchrony measurement, anti-overload spectral modulation, and traceable privacy-compliant clinical documentation.',
    'La Implantación Clínica Completa de Sonikra transforma consultorios y centros de rehabilitación neuropediátrica y adulta. Nuestra metodología capacita a musicoterapeutas, terapeutas ocupacionales y fonoaudiólogos con herramientas de biofísica sonora cuantitativa, garantizando medición precisa de sincronía rítmica, modulación espectral antisobrecarga y documentación clínica trazable conforme a la LGPD.',
    'Le Déploiement Clinique Complet de Sonikra transforme les cabinets et centres de neurorééducation pédiatrique et adulte. Notre méthodologie dote les musicothérapeutes, ergothérapeutes et orthophonistes d’outils de biophysique sonore quantitative, assurant une mesure précise de la synchronie rythmique, une modulation spectrale anti-surcharge et une documentation clinique traçable conforme au RGPD.',
  ],
  'Clínicas de Reabilitação Neurológica e Motora': [
    'Neurological & Motor Rehabilitation Clinics',
    'Clínicas de Rehabilitación Neurológica y Motora',
    'Cliniques de Rééducation Neurologique et Motrice',
  ],
  'Consultórios de Musicoterapia Clínica e Neurodesenvolvimento': [
    'Clinical Music Therapy & Neurodevelopment Practices',
    'Consultorios de Musicoterapia Clínica y Neurodesarrollo',
    'Cabinets de Musicothérapie Clinique et Neurodéveloppement',
  ],
  'Redução quantificável da latência motora e ganho de coordenação bilateral.': [
    'Quantifiable reduction in motor latency and improved bilateral coordination.',
    'Reducción cuantificable de la latencia motora y mejora de la coordinación bilateral.',
    'Réduction quantifiable de la latence motrice et gain de coordination bilatérale.',
  ],
  'Sustentação de atenção compartilhada e auto-regulação do tônus neurovegetativo.': [
    'Sustained joint attention and neurovegetative tone self-regulation.',
    'Sostenimiento de la atención compartida y autorregulación del tono neurovegetativo.',
    'Maintien de l’attention conjointe et autorégulation du tonus neurovégétatif.',
  ],
  'Automatização de laudos clínicos com validação de métricas de dispersão rítmica.': [
    'Automated clinical reporting with validated rhythmic-dispersion metrics.',
    'Automatización de informes clínicos con validación de métricas de dispersión rítmica.',
    'Automatisation des rapports cliniques avec validation des métriques de dispersion rythmique.',
  ],
  'Monitoramento longitudinal de progresso com gráficos comparativos de 10 sessões.': [
    'Longitudinal progress monitoring with 10-session comparative charts.',
    'Seguimiento longitudinal del progreso con gráficos comparativos de 10 sesiones.',
    'Suivi longitudinal des progrès avec graphiques comparatifs sur 10 séances.',
  ],
  'Uso de pads hápticos e instrumentos calibrados para reeducação sensório-motora e alcance funcional.': [
    'Use of haptic pads and calibrated instruments for sensorimotor retraining and functional reach.',
    'Uso de pads hápticos e instrumentos calibrados para reeducación sensoriomotora y alcance funcional.',
    'Utilisation de pads haptiques et d’instruments calibrés pour la rééducation sensorimotrice et l’atteinte fonctionnelle.',
  ],
  'Pistas rítmicas com andamento estabilizado para cadência articulatória e fluência verbal.': [
    'Stabilized rhythmic cues for articulatory cadence and speech fluency.',
    'Pistas rítmicas con tempo estabilizado para cadencia articulatoria y fluidez verbal.',
    'Indices rythmiques à tempo stabilisé pour la cadence articulatoire et la fluence verbale.',
  ],
  'Exercícios melódicos de resposta a estímulos consonantes para treino de foco e alternância atencional.': [
    'Melodic response exercises to consonant stimuli for focus and attentional shifting.',
    'Ejercicios melódicos de respuesta a estímulos consonantes para entrenamiento de enfoque y alternancia atencional.',
    'Exercices mélodiques en réponse à des stimuli consonants pour entraîner la concentration et la flexibilité attentionnelle.',
  ],
  'Acesso integral ao Painel Clínico Sonikra com telemetria milissegundo a milissegundo.': [
    'Full access to the Sonikra Clinical Dashboard with millisecond-level telemetry.',
    'Acceso integral al Panel Clínico Sonikra con telemetría milisegundo a milisegundo.',
    'Accès intégral au Tableau Clinique Sonikra avec télémétrie à la milliseconde.',
  ],
  'Console de Modulação Acústica com filtros de corte anti-fadiga e limiter estrito.': [
    'Acoustic Modulation Console with anti-fatigue cutoff filters and strict limiter.',
    'Consola de Modulación Acústica con filtros de corte antifatiga y limitador estricto.',
    'Console de Modulation Acoustique avec filtres anti-fatigue et limiteur strict.',
  ],
  'Gerador de Laudos Clínicos com Inteligência Artificial estruturado em Schema JSON-LD.': [
    'AI-assisted Clinical Report Generator structured in JSON-LD Schema.',
    'Generador de Informes Clínicos con Inteligencia Artificial estructurado en Schema JSON-LD.',
    'Générateur de Rapports Cliniques assisté par IA structuré en JSON-LD Schema.',
  ],
  'Treinamento imersivo da equipe técnica com certificação de protocolo NMT.': [
    'Immersive clinical-team training with NMT protocol certification.',
    'Capacitación inmersiva del equipo técnico con certificación de protocolo NMT.',
    'Formation immersive de l’équipe clinique avec certification au protocole NMT.',
  ],
  'Computador ou Tablet (iPad / Android / Windows) com navegador moderno.': [
    'Computer or Tablet (iPad / Android / Windows) with a modern browser.',
    'Computadora o Tablet (iPad / Android / Windows) con navegador moderno.',
    'Ordinateur ou Tablette (iPad / Android / Windows) avec navigateur moderne.',
  ],
  'Superfície de toque ou teclado MIDI USB (opcional para praticantes táteis).': [
    'Touch surface or USB MIDI keyboard (optional for tactile learners).',
    'Superficie táctil o teclado MIDI USB (opcional para practicantes táctiles).',
    'Surface tactile ou clavier MIDI USB (optionnel pour les apprenants tactiles).',
  ],
  'Fones de ouvido confortáveis de campo aberto ou caixas acústicas estéreo calibradas.': [
    'Comfortable open-back headphones or calibrated stereo speakers.',
    'Auriculares cómodos de campo abierto o altavoces estéreo calibrados.',
    'Casque confortable à champ ouvert ou enceintes stéréo calibrées.',
  ],
  'Estudos em NMT demonstram que o arrastamento auditivo-motor (auditory-motor entrainment) sincroniza os disparos dos gânglios da base e córtex motor suplementar, reduzindo o tempo de resposta em até 46% em crianças atípicas.': [
    'NMT studies show that auditory-motor entrainment synchronizes basal ganglia and supplementary motor cortex firing, reducing reaction time by up to 46% in neurodivergent children.',
    'Estudios en NMT demuestran que el arrastre auditivo-motor sincroniza los disparos de los ganglios basales y la corteza motora suplementaria, reduciendo el tiempo de respuesta hasta en un 46% en niños atípicos.',
    'Les études NMT démontrent que l’entraînement auditivo-moteur synchronise les ganglions de la base et le cortex moteur supplémentaire, réduisant le temps de réponse jusqu’à 46 % chez les enfants neuroatypiques.',
  ],
  'Piloto Pedagógico Institucional': [
    'Institutional Educational Pilot',
    'Piloto Pedagógico Institucional',
    'Pilote Pédagogique Institutionnel',
  ],
  'Inclusão Educacional': [
    'Educational Inclusion',
    'Inclusión Educativa',
    'Inclusion Éducative',
  ],
  'Música adaptativa e regulação sensorial coletiva para salas de aula e educação especial.': [
    'Adaptive music and collective sensory regulation for classrooms and special education.',
    'Música adaptativa y regulación sensorial colectiva para aulas y educación especial.',
    'Musique adaptative et régulation sensorielle collective pour classes et éducation spécialisée.',
  ],
  'Programa para APAEs, escolas especiais e redes municipais para promover engajamento socioemocional, foco em sala de aula e inclusão participativa através do som.': [
    'Program for special-education centers, inclusive schools, and school districts to foster socio-emotional engagement, classroom focus, and participatory inclusion through sound.',
    'Programa para escuelas especiales y redes municipales para promover el compromiso socioemocional, el enfoque en el aula y la inclusión participativa a través del sonido.',
    'Programme pour écoles spécialisées et réseaux éducatifs favorisant l’engagement socio-émotionnel, la concentration en classe et l’inclusion participative par le son.',
  ],
  'O Piloto Pedagógico Institucional foi desenvolvido especificamente para o contexto educacional inclusivo. Ele fornece aos educadores e mediadores pedagógicos dinâmicas musicais descomplicadas que atuam como âncoras de transição entre atividades curriculares, diminuindo crises de desregulação sensorial em sala de aula e promovendo a colaboração espontânea entre alunos neurodivergentes e típicos.': [
    'The Institutional Educational Pilot was designed specifically for inclusive educational settings. It equips educators and support aides with simple musical activities that act as transition anchors between lessons, reducing classroom sensory dysregulation and fostering spontaneous collaboration between neurodivergent and neurotypical students.',
    'El Piloto Pedagógico Institucional fue desarrollado específicamente para el contexto educativo inclusivo. Brinda a educadores y mediadores dinámicas musicales sencillas que actúan como anclas de transición entre actividades, reduciendo crisis de desregulación sensorial en el aula y fomentando la colaboración espontánea.',
    'Le Pilote Pédagogique Institutionnel a été conçu spécifiquement pour l’éducation inclusive. Il offre aux enseignants et accompagnants des dynamiques musicales simples servant d’ancrages de transition entre activités, réduisant les crises sensorielles en classe et encourageant la coopération spontanée.',
  ],
  'APAEs e Associações Pestalozzi': [
    'Special-Needs Associations & Centers (APAE / Pestalozzi)',
    'Asociaciones de Educación Especial (APAE / Pestalozzi)',
    'Associations et Centres d’Éducation Spécialisée',
  ],
  'Escolas de Educação Infantil e Ensino Fundamental Inclusivo': [
    'Inclusive Early-Childhood & Elementary Schools',
    'Escuelas de Educación Infantil y Primaria Inclusiva',
    'Écoles Maternelles et Primaires Inclusives',
  ],
  'Organizações Sociais de Apoio à Pessoa com Deficiência': [
    'Non-Profit Organizations Supporting People with Disabilities',
    'Organizaciones Sociales de Apoyo a Personas con Discapacidad',
    'Associations d’Accompagnement du Handicap',
  ],
  'Transição suave entre atividades pedagógicas sem desregulação comportamental.': [
    'Smooth transitions between classroom activities without behavioral dysregulation.',
    'Transición fluida entre actividades pedagógicas sin desregulación conductual.',
    'Transition douce entre activités pédagogiques sans dérégulation comportementale.',
  ],
  'Desenvolvimento de causa e efeito sonoro em praticantes não verbais.': [
    'Development of sonic cause-and-effect skills in non-speaking learners.',
    'Desarrollo de causa y efecto sonoro en practicantes no verbales.',
    'Développement de la relation cause-effet sonore chez les apprenants non verbaux.',
  ],
  'Socialização e sincronização interindividual em rodas de música adaptada.': [
    'Socialization and interpersonal synchronization in adapted music circles.',
    'Socialización y sincronización interpersonal en rondas de música adaptada.',
    'Socialisation et synchronisation interpersonnelle en cercles de musique adaptée.',
  ],
  'Relatórios simplificados de evolução comportamental para reuniões de tutores.': [
    'Simplified behavioral-progress reports for parent-teacher meetings.',
    'Informes simplificados de evolución conductual para reuniones con familias.',
    'Rapports simplifiés d’évolution comportementale pour les réunions familles-école.',
  ],
  'Imitação e pareamento sonoro imediato para estímulo de linguagem e intenção comunicativa.': [
    'Immediate vocal/sound imitation and matching to stimulate language and communicative intent.',
    'Imitación y emparejamiento sonoro inmediato para estimular el lenguaje y la intención comunicativa.',
    'Imitation et appariement sonore immédiat pour stimuler le langage et l’intention communicative.',
  ],
  'Exercícios musicais respiratórios para controle do fluxo aéreo e modulação do estresse.': [
    'Musical breathing exercises for airflow control and stress modulation.',
    'Ejercicios musicales respiratorios para control del flujo aéreo y modulación del estrés.',
    'Exercices musicaux respiratoires pour le contrôle du souffle et la gestion du stress.',
  ],
  'Plataforma simplificada de atividades em grupo acessível por projetores e lousas digitais.': [
    'Simplified group-activity platform accessible on projectors and interactive whiteboards.',
    'Plataforma simplificada de actividades grupales accesible en proyectores y pizarras digitales.',
    'Plateforme simplifiée d’activités collectives accessible sur projecteurs et tableaux numériques.',
  ],
  'Guia de intervenções sonoras para salas de aula com cartões visuais para autistas.': [
    'Classroom sound-intervention guide with visual communication cards for autistic learners.',
    'Guía de intervenciones sonoras para aulas con tarjetas visuales para alumnos autistas.',
    'Guide d’interventions sonores en classe avec pictogrammes visuels pour élèves autistes.',
  ],
  'Painel de acompanhamento de turmas e frequência participativa.': [
    'Classroom monitoring dashboard and participation-frequency tracking.',
    'Panel de seguimiento de grupos y frecuencia participativa.',
    'Tableau de suivi des classes et de la fréquence de participation.',
  ],
  'Oficina de sensibilização acústica para o corpo docente e mediadores.': [
    'Acoustic-awareness workshop for teachers and educational support staff.',
    'Taller de sensibilización acústica para el cuerpo docente y mediadores.',
    'Atelier de sensibilisation acoustique pour les enseignants et accompagnants.',
  ],
  'Computador ou notebook conectado a projetor/smart TV ou caixa de som portátil.': [
    'Computer or laptop connected to a projector/smart TV or portable speaker.',
    'Computadora o portátil conectado a proyector/smart TV o altavoz portátil.',
    'Ordinateur portable connecté à un projecteur/TV connectée ou une enceinte portable.',
  ],
  'Tablets para interação individualizada dos alunos durante as oficinas.': [
    'Tablets for individualized student interaction during workshops.',
    'Tablets para interacción individualizada de los alumnos durante los talleres.',
    'Tablettes pour l’interaction individualisée des élèves pendant les ateliers.',
  ],
  'A aplicação de ritmos isócronos de andamento calmo (60 a 70 BPM) em ambientes educacionais atípicos diminui comportamentos opositivos e acelera em 35% o retorno à calma pós-recreio.': [
    'Applying calm isochronous rhythms (60–70 BPM) in special-education settings reduces oppositional behaviors and speeds post-recess return to calm by 35%.',
    'La aplicación de ritmos isócronos de tempo calmado (60 a 70 BPM) en entornos educativos atípicos disminuye conductas oposicionistas y acelera en un 35% el retorno a la calma tras el recreo.',
    'L’application de rythmes isochrones calmes (60 à 70 BPM) en milieu éducatif spécialisé réduit les comportements d’opposition et accélère de 35 % le retour au calme après la récréation.',
  ],
  'Acesso Terapêutico Domiciliar': [
    'Home Therapeutic Access',
    'Acceso Terapéutico Domiciliario',
    'Accès Thérapeutique à Domicile',
  ],
  'Famílias & Cuidadores': ['Families & Caregivers', 'Familias y Cuidadores', 'Familles & Aidants'],
  'Continuidade do cuidado terapêutico no aconchego do lar com segurança sensorial.': [
    'Continuity of therapeutic care in the comfort of home with sensory safety.',
    'Continuidad del cuidado terapéutico en el confort del hogar con seguridad sensorial.',
    'Continuité des soins thérapeutiques dans le confort du foyer en toute sécurité sensorielle.',
  ],
  'O Portal do Cuidador e o Prado Sensorial oferecem um refúgio musical antiestresse em casa, com acompanhamento remoto e orientações práticas de estimulação pelo terapeuta.': [
    'The Caregiver Portal and Sensory Meadow provide an anti-stress musical refuge at home, with remote follow-up and practical stimulation guidance from the therapist.',
    'El Portal del Cuidador y el Prado Sensorial ofrecen un refugio musical antiestrés en casa, con acompañamiento remoto y orientaciones prácticas de estimulación del terapeuta.',
    'Le Portail de l’Aidant et la Prairie Sensorielle offrent un refuge musical anti-stress à la maison, avec suivi à distance et conseils pratiques du thérapeute.',
  ],
  'O cuidado com a pessoa com deficiência não termina na porta da clínica. O Acesso Terapêutico Domiciliar capacita pais e cuidadores com o Prado Sensorial — uma interface afetiva livre de anúncios, telas piscantes ou sons estridentes. O cuidador tem acesso a um diário de bordo digital onde registra a evolução diária da criança, permitindo que o musicoterapeuta ajuste a prescrição acústica à distância.': [
    'Care for people with disabilities does not end at the clinic door. Home Therapeutic Access empowers parents and caregivers with the Sensory Meadow—a warm, ad-free interface with no flashing screens or harsh sounds. Caregivers get a digital logbook to record daily progress so the music therapist can adjust the acoustic prescription remotely.',
    'El cuidado de la persona con discapacidad no termina en la puerta de la clínica. El Acceso Terapéutico Domiciliario capacita a padres y cuidadores con el Prado Sensorial: una interfaz afectiva sin anuncios, pantallas parpadeantes ni sonidos estridentes. El cuidador cuenta con un diario digital donde registra la evolución diaria, permitiendo que el musicoterapeuta ajuste la prescripción a distancia.',
    'L’accompagnement des personnes en situation de handicap ne s’arrête pas à la porte de la clinique. L’Accès Thérapeutique à Domicile équipe les parents et aidants de la Prairie Sensorielle — une interface bienveillante sans publicités, écrans clignotants ni sons stridents — accompagnée d’un journal numérique synchronisé pour permettre au thérapeute d’ajuster la prescription à distance.',
  ],
  'Famílias com crianças, jovens ou adultos com TEA e TDAH': [
    'Families with children, teens, or adults with ASD and ADHD',
    'Familias con niños, jóvenes o adultos con TEA y TDAH',
    'Familles d’enfants, d’adolescents ou d’adultes avec TSA et TDAH',
  ],
  'Cuidadores de pessoas com paralisia cerebral ou mobilidade reduzida': [
    'Caregivers of people with cerebral palsy or reduced mobility',
    'Cuidadores de personas con parálisis cerebral o movilidad reducida',
    'Aidants de personnes atteintes de paralysie cérébrale ou à mobilité réduite',
  ],
  'Ambiente doméstico previsível para desaceleração antes do sono ou pós-crises.': [
    'Predictable home environment for winding down before sleep or after sensory crises.',
    'Ambiente doméstico previsible para desaceleración antes del sueño o tras crisis.',
    'Environnement domestique prévisible pour l’apaisement avant le coucher ou après une crise.',
  ],
  'Fortalecimento do vínculo afetivo entre cuidador e praticante através da co-escuta.': [
    'Strengthening the emotional bond between caregiver and learner through shared listening.',
    'Fortalecimiento del vínculo afectivo entre cuidador y practicante mediante la coescucha.',
    'Renforcement du lien affectif entre l’aidant et l’apprenant grâce à l’écoute partagée.',
  ],
  'Registro prático da rotina domiciliar para validação clínica periódica.': [
    'Practical logging of the home routine for periodic clinical validation.',
    'Registro práctico de la rutina domiciliaria para validación clínica periódica.',
    'Suivi pratique de la routine à domicile pour validation clinique périodique.',
  ],
  'Prevenção de sobrecarga sensorial com limitação sonora de 65 dBA.': [
    'Prevention of sensory overload with a 65 dBA digital reference ceiling.',
    'Prevención de sobrecarga sensorial con limitación sonora de 65 dBA.',
    'Prévention de la surcharge sensorielle avec plafond sonore de référence à 65 dBA.',
  ],
  'Estimulação sensorial receptiva calma para orientação temporo-espacial e relaxamento.': [
    'Calm receptive sensory stimulation for spatiotemporal orientation and relaxation.',
    'Estimulación sensorial receptiva calmada para orientación temporo-espacial y relajación.',
    'Stimulation sensorielle réceptive apaisante pour l’orientation spatio-temporelle et la détente.',
  ],
  'Diário de Bordo do Cuidador com sincronização direta para o prontuário do terapeuta.': [
    'Caregiver Logbook with direct synchronization to the therapist’s clinical record.',
    'Diario del Cuidador con sincronización directa al historial del terapeuta.',
    'Journal de l’Aidant synchronisé directement avec le dossier du thérapeute.',
  ],
  'Biblioteca de timbres suaves: Marimba de madeira, Harpa Starlight e Cerâmica Pebble.': [
    'Soft timbre library: Wooden Marimba, Starlight Harp, and River Pebble Ceramic.',
    'Biblioteca de timbres suaves: Marimba de madera, Arpa Starlight y Cerámica Pebble.',
    'Bibliothèque de timbres doux : Marimba en bois, Harpe Starlight et Céramique Pebble.',
  ],
  'Suporte humanizado por WhatsApp para esclarecimento de dúvidas da família.': [
    'Humanized WhatsApp support for family questions and onboarding.',
    'Soporte humanizado por WhatsApp para resolver dudas de la familia.',
    'Assistance bienveillante via WhatsApp pour répondre aux questions des familles.',
  ],
  'Qualquer smartphone, tablet ou computador conectado à internet.': [
    'Any internet-connected smartphone, tablet, or computer.',
    'Cualquier smartphone, tablet o computadora conectada a internet.',
    'Tout smartphone, tablette ou ordinateur connecté à Internet.',
  ],
  'Sem necessidade de comprar instrumentos caros ou periféricos adicionais.': [
    'No need to purchase expensive instruments or extra peripherals.',
    'Sin necesidad de comprar instrumentos costosos ni periféricos adicionales.',
    'Aucun besoin d’acheter d’instruments coûteux ou de périphériques supplémentaires.',
  ],
  'Rotinas musicais consistentes no domicílio reduzem os níveis de cortisol salivar noturno em cuidadores e crianças atípicas, melhorando a latência de início de sono em mais de 40 minutos.': [
    'Consistent home musical routines lower evening salivary cortisol in caregivers and neurodivergent children, improving sleep-onset latency by over 40 minutes.',
    'Las rutinas musicales constantes en casa reducen el cortisol salival nocturno en cuidadores y niños atípicos, mejorando la latencia de inicio del sueño en más de 40 minutos.',
    'Des routines musicales régulières à domicile réduisent le cortisol salivaire nocturne chez les aidants et enfants neuroatypiques, améliorant l’endormissement de plus de 40 minutes.',
  ],
  '5 a 10 minutos (diariamente ou conforme necessidade de regulação)': [
    '5 to 10 minutes (daily or as needed for regulation)',
    '5 a 10 minutos (diariamente o según necesidad de regulación)',
    '5 à 10 minutes (quotidiennement ou selon le besoin de régulation)',
  ],
  'Hospitais & Clínicas Médicas': [
    'Hospitals & Medical Clinics',
    'Hospitales y Clínicas Médicas',
    'Hôpitaux & Cliniques Médicales',
  ],
  'Humanização & Conforto': [
    'Humanization & Comfort',
    'Humanización y Confort',
    'Humanisation & Confort',
  ],
  'Intervenção sonora não farmacológica para analgesia, conforto e alívio do estresse hospitalar.': [
    'Non-pharmacological sound intervention for analgesia, comfort, and hospital stress relief.',
    'Intervención sonora no farmacológica para analgesia, confort y alivio del estrés hospitalario.',
    'Intervention sonore non pharmacologique pour l’analgésie, le confort et l’apaisement du stress hospitalier.',
  ],
  'Protocolos acústicos para leitos hospitalares, UTIs e cuidados paliativos para modulação de dor, regulação autonômica de batimentos cardíacos e respiração.': [
    'Acoustic protocols for hospital beds, ICUs, and palliative care targeting pain modulation and autonomic heart-rate and breathing regulation.',
    'Protocolos acústicos para camas hospitalarias, UCI y cuidados paliativos para modulación del dolor y regulación autonómica cardíaca y respiratoria.',
    'Protocoles acoustiques pour lits d’hôpital, soins intensifs et soins palliatifs visant la modulation de la douleur et la régulation autonome cardiaque et respiratoire.',
  ],
  'Em ambientes hospitalares e de cuidados continuados, o ruído constante de monitores e alarmes gera intoxicação acústica. O programa de Musicoterapia Hospitalar do Sonikra introduz envelopes sonoros ultra-amortecidos (ataque > 80ms) e cadências harmônicas que atuam no sistema nervoso parassimpático, aliviando a percepção dolorosa e proporcionando conforto biofísico ao paciente e seus entes queridos.': [
    'In hospital and long-term care environments, constant monitor and alarm noise creates acoustic fatigue. Sonikra’s Hospital Music Therapy program introduces ultra-damped sound envelopes (>80ms attack) and harmonic cadences that activate the parasympathetic nervous system, easing pain perception and providing biophysical comfort to patients and loved ones.',
    'En entornos hospitalarios y de cuidados continuados, el ruido constante de monitores y alarmas genera fatiga acústica. El programa de Musicoterapia Hospitalaria de Sonikra introduce envolventes ultraamortiguadas (ataque > 80ms) y cadencias armónicas que actúan en el sistema parasimpático, aliviando el dolor y brindando confort biofísico al paciente y su familia.',
    'En milieu hospitalier et de soins continus, le bruit constant des moniteurs et alarmes crée une fatigue acoustique. Le programme de Musicothérapie Hospitalière de Sonikra utilise des enveloppes sonores ultra-amorties (attaque > 80ms) et des cadences harmoniques activant le système parasympathique pour apaiser la douleur et offrir un confort biophysique.',
  ],
  'Unidades de Terapia Intensiva (UTI Pediátrica e Adulto)': [
    'Intensive Care Units (Pediatric & Adult ICU)',
    'Unidades de Cuidados Intensivos (UCI Pediátrica y Adulto)',
    'Unités de Soins Intensifs (Réanimation Pédiatrique et Adulte)',
  ],
  'Hospitais Gerais com Programas de Humanização do SUS e Saúde Suplementar': [
    'General Hospitals with Public & Private Humanization Programs',
    'Hospitales Generales con Programas de Humanización Públicos y Privados',
    'Hôpitaux Généraux dotés de Programmes d’Humanisation des Soins',
  ],
  'Clínicas de Transição e Geriatria': [
    'Transitional Care & Geriatric Clinics',
    'Clínicas de Transición y Geriatría',
    'Cliniques de Soins de Suite et Gériatrie',
  ],
  'Desaceleração da frequência respiratória e estabilização de saturação de O2.': [
    'Deceleration of respiratory rate and stabilization of O2 saturation.',
    'Desaceleración de la frecuencia respiratoria y estabilización de la saturación de O2.',
    'Ralentissement de la fréquence respiratoire et stabilisation de la saturation en O2.',
  ],
  'Alívio subjetivo de dor e redução de ansiedade pré e pós-procedimentos invasivos.': [
    'Subjective pain relief and anxiety reduction before and after invasive procedures.',
    'Alivio subjetivo del dolor y reducción de ansiedad antes y después de procedimientos invasivos.',
    'Soulagement subjectif de la douleur et réduction de l’anxiété avant et après des gestes invasifs.',
  ],
  'Acolhimento humanizado para familiares e profissionais de saúde em estresse agudo.': [
    'Compassionate support for families and healthcare staff experiencing acute stress.',
    'Acogimiento humanizado para familiares y profesionales de salud bajo estrés agudo.',
    'Soutien bienveillant pour les familles et soignants confrontés à un stress aigu.',
  ],
  'Controle absoluto de ruídos com corte estrito de frequências acima de 4 kHz.': [
    'Strict acoustic control with high-frequency cutoff above 4 kHz.',
    'Control estricto del ruido con corte de frecuencias por encima de 4 kHz.',
    'Contrôle acoustique strict avec coupure des fréquences supérieures à 4 kHz.',
  ],
  'Entoação melódica calma para ativação do hemisfério direito e reconexão afetiva.': [
    'Calm melodic intonation to engage the right hemisphere and restore emotional connection.',
    'Entonación melódica calmada para activación del hemisferio derecho y reconexión afectiva.',
    'Intonation mélodique apaisée pour activer l’hémisphère droit et la reconnexion affective.',
  ],
  'Gradual redução de BPM para conduzir o ciclo cardíaco/respiratório à zona de repouso.': [
    'Gradual BPM reduction to guide cardiac and respiratory cycles toward a resting state.',
    'Reducción gradual de BPM para conducir el ciclo cardíaco/respiratorio a la zona de reposo.',
    'Réduction progressive du BPM pour guider le rythme cardiaque et respiratoire vers le repos.',
  ],
  'Modo Hospitalar com interface escura de baixa emissão de luz para quartos de internação.': [
    'Hospital Mode with low-light dark interface for inpatient rooms.',
    'Modo Hospitalario con interfaz oscura de baja emisión de luz para habitaciones.',
    'Mode Hôpital avec interface sombre à faible émission lumineuse pour chambres d’hospitalisation.',
  ],
  'Presets clínicos certificados para analgesia sonora e relaxamento profundo.': [
    'Certified clinical presets for sonic analgesia and deep relaxation.',
    'Ajustes clínicos certificados para analgesia sonora y relajación profunda.',
    'Préréglages cliniques certifiés pour l’analgésie sonore et la relaxation profonde.',
  ],
  'Relatórios de desfecho clínico com telemetria para anexação ao prontuário hospitalar (PEP).': [
    'Clinical outcome reports with telemetry ready for EHR attachment.',
    'Informes de resultados clínicos con telemetría para anexar al historial hospitalario (PEP).',
    'Rapports d’évolution clinique avec télémétrie prêts pour le dossier hospitalier (DPI).',
  ],
  'Treinamento de biossegurança acústica para equipes de enfermagem e psicologia hospitalar.': [
    'Acoustic-biosafety training for nursing and hospital psychology teams.',
    'Capacitación en bioseguridad acústica para equipos de enfermería y psicología hospitalaria.',
    'Formation à la biosécurité acoustique pour les équipes infirmières et de psychologie hospitalière.',
  ],
  'Dispositivo móvel com proteção antibacteriana ou higienizável.': [
    'Mobile device with antibacterial or sanitizable case.',
    'Dispositivo móvil con protección antibacteriana o higienizable.',
    'Appareil mobile doté d’une protection antibactérienne ou désinfectable.',
  ],
  'Fones descartáveis ou caixas com membrana lavável para isolamento hospitalar.': [
    'Disposable headphones or washable-membrane speakers for hospital isolation.',
    'Auriculares desechables o altavoces con membrana lavable para aislamiento hospitalario.',
    'Casques jetables ou enceintes à membrane lavable pour l’isolement hospitalier.',
  ],
  'Meta-análises da Biblioteca Cochrane comprovam redução média de 1,4 pontos na escala visual analógica de dor (EVA) e diminuição no consumo de sedativos durante sessões de musicoterapia hospitalar.': [
    'Cochrane Library meta-analyses confirm an average 1.4-point reduction on the Visual Analog Pain Scale (VAS) and reduced sedative use during hospital music therapy sessions.',
    'Metaanálisis de la Biblioteca Cochrane demuestran una reducción media de 1,4 puntos en la escala visual analógica del dolor (EVA) y menor uso de sedantes en musicoterapia hospitalaria.',
    'Les méta-analyses Cochrane confirment une réduction moyenne de 1,4 point sur l’échelle visuelle analogique de la douleur (EVA) et une baisse des sédatifs en musicothérapie hospitalière.',
  ],
  '15 a 25 minutos sob supervisão da equipe': [
    '15 to 25 minutes under clinical team supervision',
    '15 a 25 minutos bajo supervisión del equipo',
    '15 à 25 minutes sous supervision de l’équipe',
  ],
  'Pesquisa & Editais de Inovação': [
    'Research & Innovation Grants',
    'Investigación y Convocatorias de Innovación',
    'Recherche & Appels à Projets d’Innovation',
  ],
  'Ciência & Evidência': ['Science & Evidence', 'Ciencia y Evidencia', 'Science & Preuves'],
  'Infraestrutura de dados e biofísica sonora para teses, ensaios clínicos e editais FINEP/FAPESP.': [
    'Data infrastructure and acoustic biophysics for theses, clinical trials, and research grants.',
    'Infraestructura de datos y biofísica sonora para tesis, ensayos clínicos y convocatorias de innovación.',
    'Infrastructure de données et biophysique sonore pour thèses, essais cliniques et appels à projets.',
  ],
  'Ambiente completo de pesquisa científica para pesquisadores, núcleos acadêmicos e laboratórios de neurociência com exportação de datasets em conformidade ética e LGPD.': [
    'Complete scientific research environment for investigators, academic groups, and neuroscience labs with ethics- and privacy-compliant dataset exports.',
    'Entorno completo de investigación científica para investigadores, núcleos académicos y laboratorios de neurociencia con exportación de datasets conforme a ética y LGPD.',
    'Environnement complet de recherche scientifique pour chercheurs et laboratoires de neurosciences avec exportation de jeux de données conformes à l’éthique et au RGPD.',
  ],
  'Para universidades, programas de pós-graduação e startups de saúde digital, o Sonikra oferece sua infraestrutura completa de telemetria. Colete dados milimétricos de offsets rítmicos, latências motoras pré e pós-intervenção, parâmetros espectrais de áudio e gere conjuntos de dados padronizados prontos para análise estatística em Python, R ou SPSS.': [
    'For universities, graduate programs, and digital-health startups, Sonikra offers its complete telemetry infrastructure. Capture fine-grained rhythmic offsets, pre/post motor latencies, and spectral audio parameters to generate standardized datasets ready for statistical analysis in Python, R, or SPSS.',
    'Para universidades, programas de posgrado y startups de salud digital, Sonikra ofrece su infraestructura completa de telemetría. Recopile datos precisos de desfases rítmicos, latencias motoras pre/post intervención y parámetros espectrales listos para análisis en Python, R o SPSS.',
    'Pour les universités, programmes doctoraux et startups de santé numérique, Sonikra fournit son infrastructure complète de télémétrie : décalages rythmiques, latences motrices pré/post intervention et paramètres spectraux prêts pour l’analyse statistique sous Python, R ou SPSS.',
  ],
  'Grupos de Pesquisa em Neurociência, Música e Reabilitação': [
    'Neuroscience, Music & Rehabilitation Research Groups',
    'Grupos de Investigación en Neurociencia, Música y Rehabilitación',
    'Groupes de Recherche en Neurosciences, Musique et Rééducation',
  ],
  'Programas de Mestrado e Doutorado em Saúde, Engenharia Biomédica e Artes': [
    'Master’s & PhD Programs in Health, Biomedical Engineering & Arts',
    'Programas de Maestría y Doctorado en Salud, Ingeniería Biomédica y Artes',
    'Programmes de Master et Doctorat en Santé, Génie Biomédical et Arts',
  ],
  'Hospitais Universitários e Comitês de Ética em Pesquisa (CEP/CONEP)': [
    'University Hospitals & Research Ethics Committees (IRB/CEP)',
    'Hospitales Universitarios y Comités de Ética en Investigación',
    'Hôpitaux Universitaires et Comités d’Éthique de la Recherche',
  ],
  'Mensuração objetiva e quantitativa do efeito da intervenção musical adaptativa.': [
    'Objective quantitative measurement of adaptive musical-intervention effects.',
    'Medición objetiva y cuantitativa del efecto de la intervención musical adaptativa.',
    'Mesure objective et quantitative de l’effet de l’intervention musicale adaptative.',
  ],
  'Armazenamento de dados anonimizados em nuvem com criptografia de ponta a ponta.': [
    'Anonymized cloud data storage with end-to-end encryption.',
    'Almacenamiento en la nube de datos anonimizados con cifrado de extremo a extremo.',
    'Stockage cloud de données anonymisées avec chiffrement de bout en bout.',
  ],
  'Geração de curvas ROC, análises de regressão e índices de correlação estatística.': [
    'Generation of ROC curves, regression analyses, and statistical correlation indices.',
    'Generación de curvas ROC, análisis de regresión e índices de correlación estadística.',
    'Génération de courbes ROC, analyses de régression et indices de corrélation statistique.',
  ],
  'Publicação de artigos com metodologia de NMT auditável e reprodutível.': [
    'Publication of papers with auditable, reproducible NMT methodology.',
    'Publicación de artículos con metodología NMT auditable y reproducible.',
    'Publication d’articles fondés sur une méthodologie NMT auditable et reproductible.',
  ],
  'Estimulação auditiva rítmica com controle milimétrico de jitter e variabilidade de pulso.': [
    'Rhythmic auditory stimulation with sub-millisecond jitter and pulse-variability control.',
    'Estimulación auditiva rítmica con control milimétrico de jitter y variabilidad de pulso.',
    'Stimulation auditive rythmique avec contrôle fin du jitter et de la variabilité de pulsation.',
  ],
  'Módulo de exportação de dados brutos (CSV/JSON) com marcação temporal precisa.': [
    'Raw data export module (CSV/JSON) with high-precision timestamps.',
    'Módulo de exportación de datos brutos (CSV/JSON) con marcas temporales precisas.',
    'Module d’exportation de données brutes (CSV/JSON) avec horodatage précis.',
  ],
  'Acesso à API REST para integração com sensores externos (EEG, EMG, acelerômetros).': [
    'REST API access for integration with external sensors (EEG, EMG, accelerometers).',
    'Acceso a API REST para integración con sensores externos (EEG, EMG, acelerómetros).',
    'Accès API REST pour l’intégration de capteurs externes (EEG, EMG, accéléromètres).',
  ],
  'Documento de arquitetura técnica e conformidade ética para submissão na Plataforma Brasil.': [
    'Technical architecture and ethics-compliance dossier for IRB/research-ethics submission.',
    'Documento de arquitectura técnica y conformidad ética para comités de ética.',
    'Dossier d’architecture technique et de conformité éthique pour soumission aux comités d’éthique.',
  ],
  'Suporte técnico e consultoria de cientistas de dados especializados em bioacústica.': [
    'Technical support and consulting from data scientists specializing in bioacoustics.',
    'Soporte técnico y consultoría de científicos de datos especializados en bioacústica.',
    'Support technique et conseil par des data scientists spécialisés en bioacoustique.',
  ],
  'Computador com conexão à internet para painel de controle analítico.': [
    'Internet-connected computer for the analytical control panel.',
    'Computadora con conexión a internet para el panel de control analítico.',
    'Ordinateur connecté à Internet pour le tableau de contrôle analytique.',
  ],
  'Sensores biomecânicos ou interfaces de áudio compatíveis com o protocolo do estudo.': [
    'Biomechanical sensors or audio interfaces compatible with the study protocol.',
    'Sensores biomecánicos o interfaces de audio compatibles con el protocolo del estudio.',
    'Capteurs biomécaniques ou interfaces audio compatibles avec le protocole de l’étude.',
  ],
  'A digitalização quantitativa de parâmetros sonoros eleva o nível de evidência dos estudos de musicoterapia de observacional (Nível IV) para ensaios controlados randomizados de alta replicabilidade (Nível I).': [
    'Quantitative digitization of acoustic parameters elevates music therapy studies from observational evidence (Level IV) to highly replicable randomized controlled trials (Level I).',
    'La digitalización cuantitativa de parámetros sonoros eleva la evidencia de la musicoterapia de observacional (Nivel IV) a ensayos controlados aleatorizados de alta replicabilidad (Nivel I).',
    'La numérisation quantitative des paramètres sonores élève le niveau de preuve en musicothérapie de l’observationnel (Niveau IV) vers des essais contrôlés randomisés hautement reproductibles (Niveau I).',
  ],
  'Customizado de acordo com o delineamento experimental': [
    'Customized according to the experimental design',
    'Personalizado según el diseño experimental',
    'Personnalisé selon le protocole expérimental',
  ],

  // Therapeutic tones names (therapeuticTonesData.ts)
  'Harpa Gaélica Celta': ['Celtic Gaelic Harp', 'Arpa Gaélica Celta', 'Harpe Gaélique Celte'],
  'Sintetizador Aurora Cósmica': [
    'Cosmic Aurora Synthesizer',
    'Sintetizador Aurora Cósmica',
    'Synthétiseur Aurore Cosmique',
  ],
  'Udu Cerâmico & Mbira': ['Ceramic Udu & Mbira', 'Udu Cerámico y Mbira', 'Udu Céramique & Mbira'],
  'Hang Drum Nórdico 528Hz': ['Nordic Hang Drum 528Hz', 'Hang Drum Nórdico 528Hz', 'Hang Drum Nordique 528Hz'],
  'Xilofone Lúdico Waldorf': ['Playful Waldorf Xylophone', 'Xilófono Lúdico Waldorf', 'Xylophone Ludique Waldorf'],
  'Cítara Indiana Raga Bhairav': [
    'Indian Sitar Raga Bhairav',
    'Sitar Indio Raga Bhairav',
    'Sitar Indien Raga Bhairav',
  ],
  'Violoncelo Romântico Dolce': [
    'Romantic Dolce Cello',
    'Violonchelo Romántico Dolce',
    'Violoncelle Romantique Dolce',
  ],
  'Taiko Japonês Amortecido': [
    'Damped Japanese Taiko',
    'Taiko Japonés Amortiguado',
    'Taiko Japonais Amorti',
  ],
  'Campanário Zen Tibetano': [
    'Tibetan Zen Bell Tower',
    'Campanario Zen Tibetano',
    'Carillon Zen Tibétain',
  ],
  'Violão Nylon Bossa Serenata': [
    'Nylon Bossa Serenade Guitar',
    'Guitarra Nylon Bossa Serenata',
    'Guitare Nylon Bossa Sérénade',
  ],
  'Balafon Africano de Cabaças': [
    'African Gourd Balafon',
    'Balafón Africano de Calabazas',
    'Balafon Africain à Calebasses',
  ],
  'Caixa de Música Nostálgica': [
    'Nostalgic Music Box',
    'Caja de Música Nostálgica',
    'Boîte à Musique Nostalgique',
  ],
  'Gamelan Javanês de Bronze': [
    'Javanese Bronze Gamelan',
    'Gamelán Javanés de Bronce',
    'Gamelan Javanais en Bronze',
  ],
  'Oud Árabe & Alaúde Andaluz': [
    'Arabic Oud & Andalusian Lute',
    'Oud Árabe y Laúd Andaluz',
    'Oud Arabe & Luth Andalou',
  ],
  'Órgão Positivo Renascentista': [
    'Renaissance Positive Organ',
    'Órgano Positivo Renacentista',
    'Orgue Positif Renaissance',
  ],
  'Handpan Cósmico 417Hz': ['Cosmic Handpan 417Hz', 'Handpan Cósmico 417Hz', 'Handpan Cosmique 417Hz'],
  'Tambor Xamânico Aveludado': [
    'Velvet Shamanic Drum',
    'Tambor Chamánico Aterciopelado',
    'Tambour Chamanique Velouté',
  ],
  'Handpan Harmônico 639Hz': [
    'Harmonic Handpan 639Hz',
    'Handpan Armónico 639Hz',
    'Handpan Harmonique 639Hz',
  ],

  // ===========================================================================
  // 2. PAINEL CLÍNICO, HEADER, GRÁFICOS, PERFIL SENSORIAL, CONSOLE & CONFIGS
  // ===========================================================================
  'Página Inicial do Sonikra': ['Sonikra Home Page', 'Página de Inicio de Sonikra', 'Page d’Accueil Sonikra'],
  'Prado Sensorial Tátil e Tablet Musical': [
    'Tactile Sensory Meadow & Musical Tablet',
    'Prado Sensorial Táctil y Tableta Musical',
    'Prairie Sensorielle Tactile et Tablette Musicale',
  ],
  'Portal do Cuidador e Família (Home Edition)': [
    'Caregiver & Family Portal (Home Edition)',
    'Portal del Cuidador y Familia (Home Edition)',
    'Portail Aidant & Famille (Édition Domicile)',
  ],
  'Ir para a Página Inicial do Sonikra': [
    'Go to Sonikra Home Page',
    'Ir a la Página de Inicio de Sonikra',
    'Aller à la Page d’Accueil Sonikra',
  ],
  'Navegação Principal': ['Primary Navigation', 'Navegación Principal', 'Navigation Principale'],
  'Acessar módulos complementares e institucionais': [
    'Open additional and institutional modules',
    'Acceder a módulos complementarios e institucionales',
    'Accéder aux modules complémentaires et institutionnels',
  ],
  'Acessar módulos institucionais, pesquisa e gestão de usuários': [
    'Open institutional, research, and user-management modules',
    'Acceder a módulos institucionales, investigación y gestión de usuarios',
    'Accéder aux modules institutionnels, recherche et gestion des utilisateurs',
  ],
  'Estimativa digital de saída (referência ≤65 dBA). O volume real depende do aparelho, do volume do sistema e do fone utilizado.': [
    'Digital output estimate (≤65 dBA reference). Actual loudness depends on the device, OS volume, and headphones used.',
    'Estimación digital de salida (referencia ≤65 dBA). El volumen real depende del dispositivo, del volumen del sistema y de los auriculares.',
    'Estimation numérique de sortie (référence ≤65 dBA). Le volume réel dépend de l’appareil, du volume système et du casque utilisé.',
  ],
  'Trocar usuário ou credenciais': [
    'Switch user or credentials',
    'Cambiar de usuario o credenciales',
    'Changer d’utilisateur ou d’identifiants',
  ],

  // ClinicalDashboard.tsx & CohortSidebar.tsx & AssessmentAndPrescriberSection.tsx
  'Salvaguarda Ética e Sigilo em Saúde (LGPD Art. 11, II, "a")': [
    'Ethical Safeguard & Health Confidentiality (LGPD Art. 11, II, "a")',
    'Salvaguarda Ética y Secreto en Salud (LGPD Art. 11, II, "a")',
    'Garantie Éthique et Secret Médical (LGPD Art. 11, II, « a »)',
  ],
  'Ver 7 domínios acústicos →': [
    'View 7 acoustic domains →',
    'Ver 7 dominios acústicos →',
    'Voir les 7 domaines acoustiques →',
  ],
  'Visualização Gráfica Vetorial com Recharts • NMT Standard': [
    'Vector Chart Visualization with Recharts • NMT Standard',
    'Visualización Gráfica Vectorial con Recharts • Estándar NMT',
    'Visualisation Graphique Vectorielle Recharts • Standard NMT',
  ],
  'Excelente autorregulação motora e engajamento autônomo consistente.': [
    'Excellent motor self-regulation and consistent autonomous engagement.',
    'Excelente autorregulación motora y compromiso autónomo constante.',
    'Excellente autorégulation motrice et engagement autonome constant.',
  ],
  'Avaliação Sensorial Estruturada integrada ao Prontuário (SSP e SPM - 7 Domínios Acústicos)': [
    'Structured Sensory Assessment integrated into the Record (SSP & SPM - 7 Acoustic Domains)',
    'Evaluación Sensorial Estructurada integrada al Historial (SSP y SPM - 7 Dominios Acústicos)',
    'Évaluation Sensorielle Structurée intégrée au Dossier (SSP et SPM - 7 Domaines Acoustiques)',
  ],
  'Bateria de Avaliação Neurofuncional Longitudinal: Entrainment Rítmico (Thaut RAS), Discriminação Tonal e IREM': [
    'Longitudinal Neurofunctional Assessment Battery: Rhythmic Entrainment (Thaut RAS), Tonal Discrimination, and IREM',
    'Batería de Evaluación Neurofuncional Longitudinal: Entrainment Rítmico (Thaut RAS), Discriminación Tonal e IREM',
    'Batterie d’Évaluation Neurofonctionnelle Longitudinale : Entraînement Rythmique (Thaut RAS), Discrimination Tonale et IREM',
  ],
  'Visualizar gráfico longitudinal com Recharts': [
    'View longitudinal Recharts graph',
    'Visualizar gráfico longitudinal con Recharts',
    'Afficher le graphique longitudinal Recharts',
  ],
  'Acessar Módulo Escolar e APAE: Painel do Professor de Apoio e Dashboard Institucional': [
    'Open School & Special-Ed Module: Support Teacher Panel & Institutional Dashboard',
    'Acceder al Módulo Escolar y Educación Especial: Panel Docente y Tablero Institucional',
    'Accéder au Module Scolaire & Spécialisé : Espace Enseignant et Tableau Institutionnel',
  ],
  'Acessar Módulo de Pesquisa Clínica, Anonimização LGPD e Export FHIR/REDCap': [
    'Open Clinical Research Module, Privacy Anonymization & FHIR/REDCap Export',
    'Acceder al Módulo de Investigación Clínica, Anonimización LGPD y Exportación FHIR/REDCap',
    'Accéder au Module Recherche Clinique, Anonymisation RGPD et Export FHIR/REDCap',
  ],
  'Abrir Módulo Avançado do Gemini Clinical NMT: Projeção de Metas, Regressão de Fatores e Transcrição Whisper': [
    'Open Advanced Gemini Clinical NMT Module: Goal Projection, Factor Regression & Whisper Transcription',
    'Abrir Módulo Avanzado Gemini Clinical NMT: Proyección de Metas, Regresión de Factores y Transcripción Whisper',
    'Ouvrir le Module Avancé Gemini Clinical NMT : Projection d’Objectifs, Régression et Transcription Whisper',
  ],
  'Central de Laudos Periciais: Padrão ANS/Planos de Saúde, INSS/BPC (LOAS), Escolar AEE e CRAS/CREAS': [
    'Expert Reports Hub: Health Plans (ANS), Disability Benefit (INSS/BPC), School Special-Ed (AEE) & Social Support',
    'Central de Informes Periciales: Seguros (ANS), Discapacidad (INSS/BPC), Escolar AEE y Asistencia Social',
    'Centre de Rapports d’Expertise : Assurances (ANS), Invalidité (INSS), Scolaire (AEE) et Aide Sociale',
  ],
  'Clique para visualizar o Perfil Sensorial Estruturado (SSP/SPM)': [
    'Click to view the Structured Sensory Profile (SSP/SPM)',
    'Haga clic para ver el Perfil Sensorial Estructurado (SSP/SPM)',
    'Cliquez pour afficher le Profil Sensoriel Structuré (SSP/SPM)',
  ],
  'Clique para abrir visualização detalhada de Latência Motora em pop-up': [
    'Click to open detailed Motor Latency view in a popup',
    'Haga clic para abrir la vista detallada de Latencia Motora',
    'Cliquez pour ouvrir la vue détaillée de Latence Motrice',
  ],
  'Ampliar gráfico': ['Expand chart', 'Ampliar gráfico', 'Agrandir le graphique'],
  'Rolar até o gráfico de evolução histórica multissessões': [
    'Scroll to the multi-session historical progress chart',
    'Desplazarse al gráfico de evolución histórica multisesión',
    'Défiler vers le graphique d’évolution historique multi-séances',
  ],
  'Clique para abrir visualização detalhada de Precisão Rítmica em pop-up': [
    'Click to open detailed Rhythmic Accuracy view in a popup',
    'Haga clic para abrir la vista detallada de Precisión Rítmica',
    'Cliquez pour ouvrir la vue détaillée de Précision Rythmique',
  ],
  'Clique para abrir visualização detalhada de Engajamento Semanal em pop-up': [
    'Click to open detailed Weekly Engagement view in a popup',
    'Haga clic para abrir la vista detallada de Compromiso Semanal',
    'Cliquez pour ouvrir la vue détaillée d’Engagement Hebdomadaire',
  ],
  'Templates NMT Rápidos': ['Quick NMT Templates', 'Plantillas NMT Rápidas', 'Modèles NMT Rapides'],
  'Atenção Auditiva Sustentada': [
    'Sustained Auditory Attention',
    'Atención Auditiva Sostenida',
    'Attention Auditive Soutenue',
  ],
  'Regulação Tonal Noturna': [
    'Evening Tonal Regulation',
    'Regulación Tonal Nocturna',
    'Régulation Tonale Nocturne',
  ],
  'Acesso autorizado ao prontuário': [
    'Authorized access to clinical record',
    'Acceso autorizado al historial clínico',
    'Accès autorisé au dossier clinique',
  ],
  'Prontuário sob sigilo ético LGPD': [
    'Clinical record under LGPD ethical confidentiality',
    'Historial bajo secreto ético LGPD',
    'Dossier sous confidentialité éthique RGPD/LGPD',
  ],
  'Atenção Sustentada & Foco': [
    'Sustained Attention & Focus',
    'Atención Sostenida y Enfoque',
    'Attention Soutenue & Concentration',
  ],
  'Regulação Emocional & Humor': [
    'Emotional Regulation & Mood',
    'Regulación Emocional y Ánimo',
    'Régulation Émotionnelle & Humeur',
  ],
  'Percussão Suave': ['Soft Percussion', 'Percusión Suave', 'Percussion Douce'],
  'Gotas de Água': ['Water Droplets', 'Gotas de Agua', 'Gouttes d’Eau'],

  // ClinicalChartModal.tsx
  'Auditoria Clínica NMT': ['NMT Clinical Audit', 'Auditoría Clínica NMT', 'Audit Clinique NMT'],
  'Visualização Expandida para Análise Diagnóstica': [
    'Expanded View for Diagnostic Analysis',
    'Vista Expandida para Análisis Diagnóstico',
    'Vue Étendue pour Analyse Diagnostique',
  ],
  'Histórico Longitudinal (14 Sessões)': [
    'Longitudinal History (14 Sessions)',
    'Historial Longitudinal (14 Sesiones)',
    'Historique Longitudinal (14 Séances)',
  ],
  'Offset Rítmico:': ['Rhythmic Offset:', 'Desfase Rítmico:', 'Décalage Rythmique :'],
  'Parecer Clínico Neuromotor (NMT - Rhythmic Auditory Stimulation)': [
    'Neuromotor Clinical Assessment (NMT - Rhythmic Auditory Stimulation)',
    'Concepto Clínico Neuromotor (NMT - Estimulación Auditiva Rítmica)',
    'Avis Clinique Neuromoteur (NMT - Stimulation Auditive Rythmique)',
  ],
  'A latência motora mensura o intervalo neurofisiológico entre a percepção da pista rítmica e o acionamento tátil intencional. A queda sustentada de': [
    'Motor latency measures the neurophysiological interval between rhythmic-cue perception and intentional tactile touch. The sustained drop from',
    'La latencia motora mide el intervalo neurofisiológico entre la percepción de la pista rítmica y el toque táctil intencional. La caída sostenida de',
    'La latence motrice mesure l’intervalle neurophysiologique entre la perception du repère rythmique et le toucher intentionnel. La baisse soutenue de',
  ],
  'para': ['to', 'a', 'à'],
  'ao longo de 14 sessões com desvio padrão contido em': [
    'over 14 sessions with standard deviation contained within',
    'a lo largo de 14 sesiones con desviación estándar contenida en',
    'sur 14 séances avec un écart-type contenu à',
  ],
  'comprova consolidação da via córtico-espinhal e diminuição drástica de hesitação, sem induzir rigidez ou fadiga atencional.': [
    'confirms corticospinal pathway consolidation and a marked reduction in hesitation without inducing rigidity or attentional fatigue.',
    'confirma la consolidación de la vía corticoespinal y una notable reducción de la vacilación, sin inducir rigidez ni fatiga atencional.',
    'confirme la consolidation de la voie corticospinale et une forte diminution de l’hésitation, sans rigidité ni fatigue attentionnelle.',
  ],
  'Registro Granular dos Toques da Sessão Atual': [
    'Granular Touch Log for Current Session',
    'Registro Granular de Toques de la Sesión Actual',
    'Journal Granulaire des Touches de la Séance Actuelle',
  ],
  'Pad Sonoro': ['Sound Pad', 'Pad Sonoro', 'Pad Sonore'],
  'Sincronia no Compasso': ['On-Beat Synchrony', 'Sincronía en el Compás', 'Synchronie en Mesure'],
  'Estabilidade de Cadência Alta': [
    'High Tempo Stability',
    'Alta Estabilidad de Cadencia',
    'Haute Stabilité du Tempo',
  ],
  'Tolerância neurosensorial': [
    'Neurosensory tolerance',
    'Tolerancia neurosensorial',
    'Tolérance neurosensorielle',
  ],
  'Dispersão dos Toques em Relação ao Pulso do Metrônomo (0ms)': [
    'Touch Dispersion Relative to Metronome Pulse (0ms)',
    'Dispersión de los Toques Respecto al Pulso del Metrónomo (0ms)',
    'Dispersion des Touches par Rapport à la Pulsation Métronomique (0ms)',
  ],
  'Valores negativos indicam antecipação (lead); valores positivos indicam atraso (lag).': [
    'Negative values indicate anticipation (lead); positive values indicate delay (lag).',
    'Los valores negativos indican anticipación (lead); los positivos indican retraso (lag).',
    'Les valeurs négatives indiquent une anticipation (avance) ; les valeurs positives un retard.',
  ],
  'Antecipação Fisiológica': [
    'Physiological Anticipation',
    'Anticipación Fisiológica',
    'Anticipation Physiologique',
  ],
  'Desvio entre -150ms e -30ms. Indica prontidão atenta ao pulso auditivo e expectativa motora positiva.': [
    'Deviation between -150ms and -30ms. Indicates attentive readiness to the auditory pulse and positive motor expectation.',
    'Desviación entre -150ms y -30ms. Indica disposición atenta al pulso auditivo y expectativa motora positiva.',
    'Écart entre -150ms et -30ms. Indique une disponibilité attentive à la pulsation auditive et une anticipation motrice positive.',
  ],
  'Sincronia Estável (Centro)': [
    'Stable Synchrony (Center)',
    'Sincronía Estable (Centro)',
    'Synchronie Stable (Centre)',
  ],
  'Desvio estrito entre -30ms e +20ms. Zona de acoplamento neural máximo com o andamento de 64 BPM.': [
    'Strict deviation between -30ms and +20ms. Peak neural-coupling zone at 64 BPM.',
    'Desviación estricta entre -30ms y +20ms. Zona de acoplamiento neural máximo a 64 BPM.',
    'Écart strict entre -30ms et +20ms. Zone de couplage neuronal maximal à 64 BPM.',
  ],
  'Hesitação / Atraso': ['Hesitation / Delay', 'Vacilación / Retraso', 'Hésitation / Retard'],
  'Desvio acima de +20ms. Dispersão transitória de atenção, corrigida prontamente sem desregulação.': [
    'Deviation above +20ms. Transient attentional drift, promptly corrected without dysregulation.',
    'Desviación superior a +20ms. Dispersión transitoria de la atención, corregida rápidamente sin desregulación.',
    'Écart supérieur à +20ms. Dispersion attentionnelle transitoire, corrigée rapidement sans dérégulation.',
  ],
  'Sem sobrecarga ou aversão': [
    'No overload or aversion',
    'Sin sobrecarga ni aversión',
    'Sans surcharge ni aversion',
  ],
  'Clínica + Domiciliar': ['Clinic + Home', 'Clínica + Domiciliario', 'Clinique + Domicile'],
  'Distribuição Diária de Atividade (Toque Ativo vs Escuta Sensorial)': [
    'Daily Activity Distribution (Active Touch vs. Sensory Listening)',
    'Distribución Diaria de Actividad (Toque Activo vs. Escucha Sensorial)',
    'Répartition Quotidienne d’Activité (Toucher Actif vs Écoute Sensorielle)',
  ],
  'Comparativo de minutos de interação motora ativa no Prado vs momentos de escuta receptiva.': [
    'Comparison of active motor-interaction minutes in the Meadow vs. receptive listening periods.',
    'Comparativo de minutos de interacción motora activa en el Prado frente a escucha receptiva.',
    'Comparatif des minutes d’interaction motrice active dans la Prairie vs écoute réceptive.',
  ],
  'Alinhamento com Tutora (Marina Mendonça)': [
    'Caregiver Alignment (Marina Mendonça)',
    'Alineación con Tutora (Marina Mendonça)',
    'Alignement avec l’Aidante (Marina Mendonça)',
  ],
  'A tutora relata que as sessões domiciliares com o timbre de Marimba Suave têm sido espontaneamente solicitadas pelo paciente antes do jantar. O pico de engajamento na sexta-feira (10 minutos) coincidiu com a transição escolar para o fim de semana, servindo como ancoragem de descompressão sem estresse sensorial.': [
    'The caregiver reports that home sessions with the Soft Marimba timbre are spontaneously requested by the patient before dinner. Friday’s engagement peak (10 minutes) coincided with the school-to-weekend transition, acting as a stress-free decompression anchor.',
    'La tutora relata que las sesiones en casa con Marimba Suave son solicitadas espontáneamente antes de la cena. El pico de compromiso del viernes (10 minutos) coincidió con la transición escolar al fin de semana, actuando como anclaje de descompresión sin estrés sensorial.',
    'L’aidante signale que les séances à domicile avec le timbre Marimba Doux sont demandées spontanément avant le dîner. Le pic d’engagement du vendredi (10 minutes) a accompagné la transition école–week-end comme ancrage d’apaisement sans stress sensoriel.',
  ],
  'Recomendação de Manutenção Semanal': [
    'Weekly Maintenance Recommendation',
    'Recomendación de Mantenimiento Semanal',
    'Recommandation de Maintien Hebdomadaire',
  ],
  'Manter o protocolo híbrido de 3 sessões clínicas semanais associadas a 4 micro-intervenções domiciliares de 4 a 6 minutos. Esse modelo consolidou 96% de aderência na meta semanal de 50 minutos, sem nenhum registro de aversão ou sobrecarga auditiva.': [
    'Maintain the hybrid protocol of 3 weekly clinic sessions combined with 4 home micro-interventions of 4–6 minutes. This model consolidated 96% adherence to the 50-minute weekly goal with zero aversion or auditory overload events.',
    'Mantener el protocolo híbrido de 3 sesiones clínicas semanales junto a 4 microintervenciones en casa de 4 a 6 minutos. Este modelo consolidó un 96% de adherencia a la meta semanal de 50 minutos sin aversión ni sobrecarga auditiva.',
    'Maintenir le protocole hybride de 3 séances cliniques hebdomadaires associées à 4 micro-interventions à domicile de 4 à 6 minutes. Ce modèle a consolidé 96 % d’adhésion à l’objectif hebdomadaire de 50 minutes sans aversion ni surcharge auditive.',
  ],
  'Sonikra Musicoterapia Neurológica • Telemetria em Alta Resolução': [
    'Sonikra Neurologic Music Therapy • High-Resolution Telemetry',
    'Sonikra Musicoterapia Neurológica • Telemetría en Alta Resolución',
    'Sonikra Musicothérapie Neurologique • Télémétrie Haute Résolution',
  ],
  'Fechar Visualização': ['Close View', 'Cerrar Vista', 'Fermer la Vue'],
  'Copiar resumo clínico': ['Copy clinical summary', 'Copiar resumen clínico', 'Copier le résumé clinique'],
  'Fechar janela (Esc)': ['Close window (Esc)', 'Cerrar ventana (Esc)', 'Fermer la fenêtre (Échap)'],
  'Sincronizado': ['Synchronized', 'Sincronizado', 'Synchronisé'],
  'Antecipação Moderada': ['Moderate Anticipation', 'Anticipación Moderada', 'Anticipation Modérée'],
  'Atraso / Hesitação': ['Delay / Hesitation', 'Retraso / Vacilación', 'Retard / Hésitation'],
  'Pulso Ideal (RAS)': ['Ideal Pulse (RAS)', 'Pulso Ideal (RAS)', 'Pulsation Idéale (RAS)'],

  // MotorLatencyHistoryChart.tsx & TenSessionsComparisonChart.tsx
  'Latência Média:': ['Mean Latency:', 'Latencia Media:', 'Latence Moyenne :'],
  'Redução vs Basal:': ['Reduction vs Baseline:', 'Reducción vs Basal:', 'Réduction vs Base :'],
  'Dispersão / Desvio:': ['Dispersion / Std Dev:', 'Dispersión / Desviación:', 'Dispersion / Écart-type :'],
  'Sincronia Rítmica:': ['Rhythmic Synchrony:', 'Sincronía Rítmica:', 'Synchronie Rythmique :'],
  'Parâmetros:': ['Parameters:', 'Parámetros:', 'Paramètres :'],
  'Marco Clínico:': ['Clinical Milestone:', 'Hito Clínico:', 'Jalon Clinique :'],
  'Evolução Histórica da Redução de Latência Motora': [
    'Historical Motor Latency Reduction Curve',
    'Evolución Histórica de la Reducción de Latencia Motora',
    'Évolution Historique de la Réduction de Latence Motrice',
  ],
  'Tempo de resposta psicomotora entre o estímulo harmônico ancorado e o toque voluntário no tablet.': [
    'Psychomotor response time between the anchored harmonic cue and voluntary touch on the tablet.',
    'Tiempo de respuesta psicomotora entre el estímulo armónico anclado y el toque voluntario en la tableta.',
    'Temps de réponse psychomotrice entre le stimulus harmonique ancré et le toucher volontaire sur la tablette.',
  ],
  'Latência Basal Inicial': [
    'Initial Baseline Latency',
    'Latencia Basal Inicial',
    'Latence Basale Initiale',
  ],
  'Meta Terapêutica (NMT)': ['Therapeutic Target (NMT)', 'Meta Terapéutica (NMT)', 'Objectif Thérapeutique (NMT)'],
  'Consistência Motora (Dispersão)': [
    'Motor Consistency (Dispersion)',
    'Consistencia Motora (Dispersión)',
    'Régularité Motrice (Dispersion)',
  ],
  'Curva de Latência (ms)': ['Latency Curve (ms)', 'Curva de Latencia (ms)', 'Courbe de Latence (ms)'],
  'Redução Cumulativa (%)': ['Cumulative Reduction (%)', 'Reducción Acumulada (%)', 'Réduction Cumulée (%)'],
  'Visão Integrada (Latência × Sincronia)': [
    'Integrated View (Latency × Synchrony)',
    'Vista Integrada (Latencia × Sincronía)',
    'Vue Intégrée (Latence × Synchronie)',
  ],
  'Período:': ['Period:', 'Período:', 'Période :'],
  'Dispersão (±σ)': ['Dispersion (±σ)', 'Dispersión (±σ)', 'Dispersion (±σ)'],
  'Redução vs Basal': ['Reduction vs Baseline', 'Reducción vs Basal', 'Réduction vs Base'],
  'Sincronia Rítmica': ['Rhythmic Synchrony', 'Sincronía Rítmica', 'Synchronie Rythmique'],
  'Sincronia Rítmica (%)': ['Rhythmic Synchrony (%)', 'Sincronía Rítmica (%)', 'Synchronie Rythmique (%)'],
  'Estágio:': ['Stage:', 'Etapa:', 'Phase :'],
  'Redução Líquida': ['Net Reduction', 'Reducción Neta', 'Réduction Nette'],
  'Parâmetros Acústicos Aplicados:': [
    'Applied Acoustic Parameters:',
    'Parámetros Acústicos Aplicados:',
    'Paramètres Acoustiques Appliqués :',
  ],
  'Métricas Psicomotoras:': [
    'Psychomotor Metrics:',
    'Métricas Psicomotoras:',
    'Métriques Psychomotrices :',
  ],
  '• Dispersão / Desvio:': ['• Dispersion / Std Dev:', '• Dispersión / Desviación:', '• Dispersion / Écart-type :'],
  '• Faixa de Latência:': ['• Latency Range:', '• Rango de Latencia:', '• Plage de Latence :'],
  '• Sincronia Rítmica:': ['• Rhythmic Synchrony:', '• Sincronía Rítmica:', '• Synchronie Rythmique :'],
  'Marco de Intervenção NMT:': [
    'NMT Intervention Milestone:',
    'Hito de Intervención NMT:',
    'Jalon d’Intervention NMT :',
  ],
  'Observação Terapêutica Registrada em Prontuário:': [
    'Therapeutic Observation Logged in Record:',
    'Observación Terapéutica Registrada en Historial:',
    'Observation Thérapeutique Consignée au Dossier :',
  ],
  'Marcos Terapêuticos da Intervenção ao Longo das Sessões': [
    'Therapeutic Intervention Milestones Across Sessions',
    'Hitos Terapéuticos de la Intervención a lo Largo de las Sesiones',
    'Jalons Thérapeutiques de l’Intervention au Fil des Séances',
  ],
  'Sessões 1–2': ['Sessions 1–2', 'Sesiones 1–2', 'Séances 1–2'],
  'Sessões 3–6': ['Sessions 3–6', 'Sesiones 3–6', 'Séances 3–6'],
  'Sessões 7–10': ['Sessions 7–10', 'Sesiones 7–10', 'Séances 7–10'],
  'Sessões 11–14': ['Sessions 11–14', 'Sesiones 11–14', 'Séances 11–14'],
  'Média de': ['Average of', 'Media de', 'Moyenne de'],
  '. Alta hesitação inicial e sensibilidade a sons estridentes.': [
    '. High initial hesitation and sensitivity to harsh sounds.',
    '. Alta vacilación inicial y sensibilidad a sonidos estridentes.',
    '. Forte hésitation initiale et sensibilité aux sons stridents.',
  ],
  'Introdução de': ['Introduction of', 'Introducción de', 'Introduction de'],
  'e 68 BPM. Latência reduz para': [
    'and 68 BPM. Latency drops to',
    'y 68 BPM. La latencia baja a',
    'et 68 BPM. La latence descend à',
  ],
  'Fase 3: Consolidação': ['Phase 3: Consolidation', 'Fase 3: Consolidación', 'Phase 3 : Consolidation'],
  'Modo Dórico em 64 BPM. Quebra da barreira dos 500ms na Sessão 10': [
    'Dorian Mode at 64 BPM. Broke the 500ms barrier in Session 10',
    'Modo Dórico a 64 BPM. Ruptura de la barrera de 500ms en la Sesión 10',
    'Mode Dorien à 64 BPM. Franchissement de la barre des 500ms à la Séance 10',
  ],
  'Simplificação para': ['Simplification to', 'Simplificación a', 'Simplification vers'],
  'e estabilização em': ['and stabilization at', 'y estabilización en', 'et stabilisation à'],
  'com alta precisão.': ['with high precision.', 'con alta precisión.', 'avec une grande précision.'],
  'Exportar dados brutos para planilha CSV': [
    'Export raw data to CSV spreadsheet',
    'Exportar datos brutos a hoja CSV',
    'Exporter les données brutes au format CSV',
  ],
  'Engajamento Rítmico:': ['Rhythmic Engagement:', 'Compromiso Rítmico:', 'Engagement Rythmique :'],
  'Cadência & Timbre:': ['Tempo & Timbre:', 'Cadencia y Timbre:', 'Tempo & Timbre :'],
  'Evolução Neurofuncional Comparativa': [
    'Comparative Neurofunctional Evolution',
    'Evolución Neurofuncional Comparativa',
    'Évolution Neurofonctionnelle Comparative',
  ],
  'Últimas 10 Sessões': ['Last 10 Sessions', 'Últimas 10 Sesiones', '10 Dernières Séances'],
  'Latência Motora vs. Engajamento Rítmico': [
    'Motor Latency vs. Rhythmic Engagement',
    'Latencia Motora vs. Compromiso Rítmico',
    'Latence Motrice vs Engagement Rythmique',
  ],
  'Estágio Clínico:': ['Clinical Stage:', 'Etapa Clínica:', 'Phase Clinique :'],
  'Observação Clínica do Terapeuta:': [
    'Therapist Clinical Observation:',
    'Observación Clínica del Terapeuta:',
    'Observation Clinique du Thérapeute :',
  ],
  'Copiar parecer comparativo para prontuário clínico': [
    'Copy comparative assessment to clinical record',
    'Copiar concepto comparativo al historial clínico',
    'Copier l’avis comparatif dans le dossier clinique',
  ],
  'Baixar laudo clínico completo em PDF com histórico das 10 sessões': [
    'Download complete clinical PDF report with 10-session history',
    'Descargar informe clínico completo en PDF con historial de 10 sesiones',
    'Télécharger le rapport clinique PDF complet avec l’historique des 10 séances',
  ],

  // SensoryProfileModal.tsx
  'Avaliação Sensorial Estruturada (SSP / SPM)': [
    'Structured Sensory Assessment (SSP / SPM)',
    'Evaluación Sensorial Estructurada (SSP / SPM)',
    'Évaluation Sensorielle Structurée (SSP / SPM)',
  ],
  'Mapeamento Neuroacústico Central': [
    'Central Neuroacoustic Mapping',
    'Mapeo Neuroacústico Central',
    'Cartographie Neuroacoustique Centrale',
  ],
  '1. Tolerância a Agudos (Frequência de Corte)': [
    '1. High-Frequency Tolerance (Cutoff Frequency)',
    '1. Tolerancia a Agudos (Frecuencia de Corte)',
    '1. Tolérance aux Aigus (Fréquence de Coupure)',
  ],
  '2. Tolerância a Variações de Amplitude': [
    '2. Amplitude Variation Tolerance',
    '2. Tolerancia a Variaciones de Amplitud',
    '2. Tolérance aux Variations d’Amplitude',
  ],
  'Margem dinâmica segura para evitar choques acústicos por transientes.': [
    'Safe dynamic margin to avoid acoustic shocks from sudden transients.',
    'Margen dinámico seguro para evitar choques acústicos por transitorios.',
    'Marge dynamique sûre pour éviter les chocs acoustiques dus aux transitoires.',
  ],
  '3. Latência de Sobrecarga Auditiva': [
    '3. Auditory Overload Latency',
    '3. Latencia de Sobrecarga Auditiva',
    '3. Latence de Surcharge Auditive',
  ],
  'Tempo médio antes do disparo de desconforto sob estímulo contínuo.': [
    'Average duration before discomfort triggers under continuous stimulation.',
    'Tiempo medio antes de desencadenarse malestar bajo estímulo continuo.',
    'Durée moyenne avant l’apparition d’un inconfort sous stimulus continu.',
  ],
  'Teto máximo de pressão sonora tolerada antes de dor/desregulação.': [
    'Maximum tolerated sound pressure ceiling before pain or dysregulation.',
    'Tope máximo de presión sonora tolerada antes de dolor o desregulación.',
    'Plafond maximal de pression sonore toléré avant douleur ou dérégulation.',
  ],
  '5. Resposta Rítmica vs. Melódica': [
    '5. Rhythmic vs. Melodic Response',
    '5. Respuesta Rítmica vs. Melódica',
    '5. Réponse Rythmique vs Mélodique',
  ],
  '100% Melódico': ['100% Melodic', '100% Melódico', '100 % Mélodique'],
  '6 e 7. Preferência Tonal & Dinâmica': [
    '6 & 7. Tonal & Dynamic Preference',
    '6 y 7. Preferencia Tonal y Dinámica',
    '6 et 7. Préférence Tonale & Dynamique',
  ],
  'Gera maior receptividade auditiva sem indução de hipervigilância.': [
    'Produces higher auditory receptivity without inducing hypervigilance.',
    'Genera mayor receptividad auditiva sin inducir hipervigilancia.',
    'Favorise la réceptivité auditive sans induire d’hypervigilance.',
  ],
  'Via Somatossensorial & Vibroacústica': [
    'Somatosensory & Vibroacoustic Pathway',
    'Vía Somatosensorial y Vibroacústica',
    'Voie Somatosensorielle & Vibroacoustique',
  ],
  'Fundamental em TEA nível 3 para complementar ou substituir a via auditiva sobrecarregada': [
    'Essential in Level 3 ASD to complement or relieve an overloaded auditory pathway',
    'Fundamental en TEA nivel 3 para complementar o sustituir la vía auditiva sobrecargada',
    'Essentielle dans le TSA niveau 3 pour compléter ou soulager une voie auditive surchargée',
  ],
  'Aceitação Vibroacústica Corporal': [
    'Body Vibroacoustic Acceptance',
    'Aceptación Vibroacústica Corporal',
    'Acceptation Vibroacoustique Corporelle',
  ],
  'Alta resposta a frequências entre 40 e 80 Hz aplicadas ao tórax e membros.': [
    'Strong response to 40–80 Hz frequencies applied to the torso and limbs.',
    'Alta respuesta a frecuencias entre 40 y 80 Hz aplicadas en tórax y extremidades.',
    'Forte réponse aux fréquences de 40 à 80 Hz appliquées au thorax et aux membres.',
  ],
  'Condução Óssea vs. Via Aérea': [
    'Bone Conduction vs. Air Conduction',
    'Conducción Ósea vs. Vía Aérea',
    'Conduction Osseuse vs Voie Aérienne',
  ],
  'A condução óssea desvia do tímpano hipersensível, estimulando diretamente a cóclea e o sistema límbico.': [
    'Bone conduction bypasses the hypersensitive eardrum, directly stimulating the cochlea and limbic system.',
    'La conducción ósea evita el tímpano hipersensible y estimula directamente la cóclea y el sistema límbico.',
    'La conduction osseuse contourne le tympan hypersensible et stimule directement la cochlée et le système limbique.',
  ],
  'Necessidade de Pressão Profunda': [
    'Deep Pressure Need',
    'Necesidad de Presión Profunda',
    'Besoin de Pression Profonde',
  ],
  'Recomenda-se colete proprioceptivo ponderado durante sessões musicais de foco.': [
    'A weighted proprioceptive vest is recommended during focused music sessions.',
    'Se recomienda chaleco propioceptivo con peso durante sesiones musicales de enfoque.',
    'Un gilet proprioceptif lesté est recommandé durant les séances musicales de concentration.',
  ],
  'Decaimento Tátil Sustentado': [
    'Sustained Tactile Decay',
    'Decaimiento Táctil Sostenido',
    'Décroissance Tactile Soutenue',
  ],
  'Tempo em segundos de ressonância mecânica que o paciente tolera sem sobrecarga.': [
    'Duration in seconds of mechanical resonance tolerated by the patient without overload.',
    'Tiempo en segundos de resonancia mecánica que el paciente tolera sin sobrecarga.',
    'Durée en secondes de résonance mécanique tolérée par le patient sans surcharge.',
  ],
  'Regulação Vestibular & Frequência Cardíaca': [
    'Vestibular Regulation & Heart Rate',
    'Regulación Vestibular y Frecuencia Cardíaca',
    'Régulation Vestibulaire & Fréquence Cardiaque',
  ],
  'Ritmo musical como acoplador neurovegetativo com base no andamento basal': [
    'Musical rhythm as a neurovegetative coupler anchored to resting heart rate',
    'Ritmo musical como acoplador neurovegetativo según la frecuencia basal',
    'Rythme musical comme coupleur neurovégétatif basé sur la fréquence de repos',
  ],
  'O andamento musical calibrado com 10-15% abaixo da FC em repouso induz naturalmente a desaceleração autonômica e estabilização vagal.': [
    'Musical tempo calibrated 10–15% below resting HR naturally induces autonomic deceleration and vagal stabilization.',
    'El tempo musical calibrado un 10-15% por debajo de la FC en reposo induce naturalmente desaceleración autonómica y estabilización vagal.',
    'Un tempo musical calibré 10 à 15 % sous la FC de repos induit naturellement un ralentissement autonome et une stabilisation vagale.',
  ],
  'Recomendação Automatizada da IA (SSP / SPM → Prescritor)': [
    'Automated AI Recommendation (SSP / SPM → Prescriber)',
    'Recomendación Automatizada de la IA (SSP / SPM → Prescriptor)',
    'Recommandation Automatisée de l’IA (SSP / SPM → Prescripteur)',
  ],
  'Acurácia: 97.4%': ['Accuracy: 97.4%', 'Precisión: 97.4%', 'Précision : 97,4 %'],
  'Justificativa Neurocientífica NMT:': [
    'NMT Neuroscientific Rationale:',
    'Justificación Neurocientífica NMT:',
    'Justification Neuroscientifique NMT :',
  ],
  'Avaliação vinculada ao prontuário eletrônico conforme a LGPD e normas do NMT.': [
    'Assessment linked to the electronic health record in compliance with LGPD and NMT standards.',
    'Evaluación vinculada al historial electrónico conforme a la LGPD y normas NMT.',
    'Évaluation liée au dossier électronique conformément au RGPD/LGPD et aux normes NMT.',
  ],
  'Hipersensibilidade Severa': [
    'Severe Hypersensitivity',
    'Hipersensibilidad Severa',
    'Hypersensibilité Sévère',
  ],
  'Filtragem passa-baixa em 4.2 kHz impede ativação da via do medo na amígdala basolateral. Envelope de 85ms elimina reflexo de sobressalto acústico (startle reflex).': [
    'Low-pass filtering at 4.2 kHz prevents basolateral amygdala fear-pathway activation. An 85ms attack envelope eliminates the acoustic startle reflex.',
    'El filtrado paso bajo en 4.2 kHz impide la activación de la vía del miedo en la amígdala basolateral. La envolvente de 85ms elimina el reflejo de sobresalto acústico.',
    'Le filtrage passe-bas à 4,2 kHz empêche l’activation de la voie de la peur dans l’amygdale basolatérale. Une enveloppe de 85 ms élimine le réflexe de sursaut acoustique.',
  ],
  'Filtragem passa-baixa em 4.2 kHz protege vias cocleares e vestibulares. Modo Dórico gera sensação de estabilidade sem tensão harmônica.': [
    'Low-pass filtering at 4.2 kHz protects cochlear and vestibular pathways. Dorian Mode creates stability without harmonic tension.',
    'El filtrado paso bajo en 4.2 kHz protege las vías cocleares y vestibulares. El Modo Dórico aporta estabilidad sin tensión armónica.',
    'Le filtrage passe-bas à 4,2 kHz protège les voies cochléaires et vestibulaires. Le Mode Dorien procure une stabilité sans tension harmonique.',
  ],

  // TherapistNotificationCenter.tsx, LatencyAlertBanner.tsx, LiveAcousticConsole.tsx, SessionLogViewer.tsx
  'Limpar todas': ['Clear all', 'Limpiar todas', 'Tout effacer'],
  'Laudo de Análise de IA Concluído': [
    'AI Analysis Report Completed',
    'Informe de Análisis de IA Completado',
    'Rapport d’Analyse IA Terminé',
  ],
  'Abrir central de notificações': [
    'Open notification center',
    'Abrir centro de notificaciones',
    'Ouvrir le centre de notifications',
  ],
  'Central de Notificações do Terapeuta': [
    'Therapist Notification Center',
    'Centro de Notificaciones del Terapeuta',
    'Centre de Notifications du Thérapeute',
  ],
  'Marcar todas como lidas': ['Mark all as read', 'Marcar todas como leídas', 'Tout marquer comme lu'],
  'Não lida': ['Unread', 'No leída', 'Non lue'],
  'Simula alerta de novo agendamento de sessão': [
    'Simulates a new session-booking alert',
    'Simula una alerta de nueva sesión agendada',
    'Simule une alerte de nouvelle séance programmée',
  ],
  'Simula alerta de conclusão de laudo da IA': [
    'Simulates an AI report completion alert',
    'Simula una alerta de finalización de informe IA',
    'Simule une alerte de fin de rapport IA',
  ],
  'Nova Sessão Agendada pela Tutora': [
    'New Session Scheduled by Caregiver',
    'Nueva Sesión Agendada por la Tutora',
    'Nouvelle Séance Planifiée par l’Aidante',
  ],
  'Nova Sessão Clínica Agendada': [
    'New Clinical Session Scheduled',
    'Nueva Sesión Clínica Agendada',
    'Nouvelle Séance Clinique Planifiée',
  ],
  'Relatório Longitudinal de IA Atualizado': [
    'Longitudinal AI Report Updated',
    'Informe Longitudinal de IA Actualizado',
    'Rapport Longitudinal IA Mis à Jour',
  ],
  'Limiares Recomendados por Perfil Clínico:': [
    'Recommended Thresholds by Clinical Profile:',
    'Umbrales Recomendados por Perfil Clínico:',
    'Seuils Recommandés par Profil Clinique :',
  ],
  'Migrar para Pentatônica de 3 Notas (Alívio Cognitivo)': [
    'Switch to 3-Note Pentatonic (Cognitive Relief)',
    'Cambiar a Pentatónica de 3 Notas (Alivio Cognitivo)',
    'Passer en Pentatonique 3 Notes (Allègement Cognitif)',
  ],
  'Acionar pausa sensorial de áudio': [
    'Trigger sensory audio pause',
    'Activar pausa sensorial de audio',
    'Déclencher une pause audio sensorielle',
  ],
  'Simular disparo de latência crítica de 690ms': [
    'Simulate 690ms critical latency alert',
    'Simular disparo de latencia crítica de 690ms',
    'Simuler un pic de latence critique à 690 ms',
  ],
  'Autonomia motora avançada': [
    'Advanced motor autonomy',
    'Autonomía motora avanzada',
    'Autonomie motrice avancée',
  ],
  'Recomendado para Lucas': ['Recommended for Lucas', 'Recomendado para Lucas', 'Recommandé pour Lucas'],
  'Fase de consolidação': ['Consolidation phase', 'Fase de consolidación', 'Phase de consolidation'],
  'Nível 3 ou início de intervenção': [
    'Level 3 or early intervention',
    'Nivel 3 o inicio de intervención',
    'Niveau 3 ou début d’intervention',
  ],
  'Família de Timbre Global': ['Global Timbre Family', 'Familia de Timbre Global', 'Famille de Timbre Globale'],
  'Cada tom musical possui propriedades psicoacústicas projetadas para diferentes respostas clínicas (foco cognitivo, sincronização motora RAS, relaxamento vagal parassimpático e engajamento afetivo).': [
    'Each musical tone has psychoacoustic properties engineered for distinct clinical responses (cognitive focus, RAS motor synchronization, parasympathetic vagal relaxation, and affective engagement).',
    'Cada tono musical posee propiedades psicoacústicas diseñadas para distintas respuestas clínicas (enfoque cognitivo, sincronización motora RAS, relajación vagal y vínculo afectivo).',
    'Chaque timbre musical possède des propriétés psychoacoustiques conçues pour des réponses cliniques ciblées (concentration, synchronisation motrice RAS, relaxation vagale et engagement affectif).',
  ],
  'Benefício Clínico NMT:': ['NMT Clinical Benefit:', 'Beneficio Clínico NMT:', 'Bénéfice Clinique NMT :'],
  'Adaptação Acústica em Loop Fechado': [
    'Closed-Loop Acoustic Adaptation',
    'Adaptación Acústica en Bucle Cerrado',
    'Adaptation Acoustique en Boucle Fermée',
  ],
  'Pipeline inteligente de detecção de sobrecarga sensorial e intervenção com 1 toque': [
    'Smart pipeline for sensory-overload detection and 1-tap intervention',
    'Flujo inteligente de detección de sobrecarga sensorial e intervención en 1 toque',
    'Pipeline intelligent de détection de surcharge sensorielle et intervention en 1 clic',
  ],
  'Simulação de Gatilho Clínico / Telemetria': [
    'Clinical / Telemetry Trigger Simulation',
    'Simulación de Detonante Clínico / Telemetría',
    'Simulation de Déclencheur Clinique / Télémétrie',
  ],
  'Cuidador marcou "Disperso / Agitado"': [
    'Caregiver marked "Distracted / Agitated"',
    'El cuidador marcó "Disperso / Agitado"',
    'L’aidant a signalé « Distrait / Agité »',
  ],
  'Restaurar Linha Basal Estável': [
    'Restore Stable Baseline',
    'Restaurar Línea Basal Estable',
    'Restaurer la Ligne de Base Stable',
  ],
  'Ação Recomendada': ['Recommended Action', 'Acción Recomendada', 'Action Recommandée'],
  'Os parâmetros acústicos atuais (': [
    'Current acoustic parameters (',
    'Los parámetros acústicos actuales (',
    'Les paramètres acoustiques actuels (',
  ],
  'Reduzir andamento para': ['Reduce tempo to', 'Reducir el tempo a', 'Réduire le tempo à'],
  ', diminuir o teto digital de referência para': [
    ', lower the digital reference ceiling to',
    ', reducir el tope digital de referencia a',
    ', abaisser le plafond numérique de référence à',
  ],
  '(o volume real depende do aparelho e do fone) e aumentar o envelope de ataque para': [
    '(actual volume depends on device and headphones) and lengthen the attack envelope to',
    '(el volumen real depende del dispositivo y auriculares) y aumentar la envolvente de ataque a',
    '(le volume réel dépend de l’appareil et du casque) et allonger l’enveloppe d’attaque à',
  ],
  '(atenuação de transientes).': [
    '(transient softening).',
    '(atenuación de transitorios).',
    '(atténuation des transitoires).',
  ],
  'Nenhum sinal de sobrecarga sensorial detectado. Parâmetros acústicos em estabilidade homeostática.': [
    'No signs of sensory overload detected. Acoustic parameters are in homeostatic stability.',
    'No se detectaron signos de sobrecarga sensorial. Parámetros acústicos en estabilidad homeostática.',
    'Aucun signe de surcharge sensorielle détecté. Paramètres acoustiques en stabilité homéostatique.',
  ],
  'Warm-up (Acolhimento) → Activation (Engajamento) → Peak (Pico Motor) → Cool-down (Desaceleração)': [
    'Warm-up (Welcoming) → Activation (Engagement) → Peak (Motor Peak) → Cool-down (Deceleration)',
    'Warm-up (Acogida) → Activation (Compromiso) → Peak (Pico Motor) → Cool-down (Desaceleración)',
    'Échauffement (Accueil) → Activation (Engagement) → Pic (Pic Moteur) → Retour au calme',
  ],
  'Improvisação Guiada (GIM — Guided Imagery & Music)': [
    'Guided Improvisation (GIM — Guided Imagery & Music)',
    'Improvisación Guiada (GIM — Imaginería Guiada y Música)',
    'Improvisation Guidée (GIM — Imagerie Guidée et Musique)',
  ],
  'Defina a intenção clínica para gerar progressões harmônicas estruturadas. O paciente explora e o sistema registra preferências afetivas.': [
    'Select the clinical intent to generate structured harmonic progressions. The patient explores while the system logs affective preferences.',
    'Defina la intención clínica para generar progresiones armónicas estructuradas. El paciente explora y el sistema registra preferencias afectivas.',
    'Définissez l’intention clinique pour générer des progressions harmoniques structurées. Le patient explore et le système enregistre ses préférences affectives.',
  ],
  '1. Selecione a Intenção Clínica Terapêutica:': [
    '1. Select Therapeutic Clinical Intent:',
    '1. Seleccione la Intención Clínica Terapéutica:',
    '1. Sélectionnez l’Intention Clinique Thérapeutique :',
  ],
  'Toque para Ouvir': ['Tap to Listen', 'Toque para Escuchar', 'Touchez pour Écouter'],
  'Loop Fechado: Adaptação Acústica Aplicada': [
    'Closed Loop: Acoustic Adaptation Applied',
    'Bucle Cerrado: Adaptación Acústica Aplicada',
    'Boucle Fermée : Adaptation Acoustique Appliquée',
  ],
  'Ouvir pulso rítmico suave de fone': [
    'Hear soft rhythmic cue in headphones',
    'Escuchar pulso rítmico suave en auriculares',
    'Écouter une pulsation rythmique douce au casque',
  ],
  '⚡ Coordenação Motora': ['⚡ Motor Coordination', '⚡ Coordinación Motora', '⚡ Coordination Motrice'],
  '🧸 Engajamento Lúdico': ['🧸 Playful Engagement', '🧸 Compromiso Lúdico', '🧸 Engagement Ludique'],
  'Histórico cronológico de parâmetros (BPM, timbres, escalas) e telemetria de latência.': [
    'Chronological log of parameters (BPM, timbres, scales) and latency telemetry.',
    'Historial cronológico de parámetros (BPM, timbres, escalas) y telemetría de latencia.',
    'Journal chronologique des paramètres (BPM, timbres, gammes) et de la télémétrie de latence.',
  ],
  'Os parâmetros modificados no prescritor e os toques do tablet serão registrados aqui automaticamente.': [
    'Parameters adjusted in the prescriber and tablet touches are logged here automatically.',
    'Los parámetros modificados en el prescriptor y los toques de la tableta se registrarán aquí automáticamente.',
    'Les paramètres modifiés dans le prescripteur et les touches de la tablette sont enregistrés ici automatiquement.',
  ],
  'Latência:': ['Latency:', 'Latencia:', 'Latence :'],
  'eventos registrados nesta sessão': [
    'events logged in this session',
    'eventos registrados en esta sesión',
    'événements enregistrés dans cette séance',
  ],
  'Copiar resumo estruturado para o prontuário do paciente': [
    'Copy structured summary to patient record',
    'Copiar resumen estructurado al historial del paciente',
    'Copier le résumé structuré dans le dossier du patient',
  ],
  'Baixar planilha CSV para auditoria': [
    'Download CSV spreadsheet for audit',
    'Descargar hoja CSV para auditoría',
    'Télécharger le fichier CSV pour audit',
  ],

  // TherapistProfilePanel.tsx, LoginModal.tsx, SettingsModal.tsx
  '100% com telemetria ativa': ['100% with active telemetry', '100% con telemetría activa', '100 % avec télémétrie active'],
  'Ganhos neuromotores rápidos': [
    'Rapid neuromotor gains',
    'Avances neuromotores rápidos',
    'Gains neuromoteurs rapides',
  ],
  'Credenciais Oficiais e Identificação Clínica': [
    'Official Credentials & Clinical Identification',
    'Credenciales Oficiales e Identificación Clínica',
    'Qualifications Officielles et Identification Clinique',
  ],
  'Estas informações são utilizadas na emissão e assinatura digital de Laudos Clínicos Estruturados em conformidade com o NMT e LGPD.': [
    'This information is used when issuing and digitally signing Structured Clinical Reports in compliance with NMT and LGPD.',
    'Esta información se utiliza en la emisión y firma digital de Informes Clínicos Estructurados conforme a NMT y LGPD.',
    'Ces informations sont utilisées pour l’émission et la signature numérique des Rapports Cliniques Structurés conformes NMT et RGPD.',
  ],
  'Titulação / Cargo Profissional': ['Title / Professional Role', 'Titulación / Cargo Profesional', 'Titre / Fonction Professionnelle'],
  'Anos de Prática Clínica NMT': ['Years of NMT Clinical Practice', 'Años de Práctica Clínica NMT', 'Années de Pratique Clinique NMT'],
  'Telefone / Ramal da Clínica': ['Clinic Phone / Extension', 'Teléfono / Extensión de la Clínica', 'Téléphone / Poste de la Clinique'],
  'Clínica / Instituição de Atendimento': ['Clinic / Care Institution', 'Clínica / Institución de Atención', 'Clinique / Établissement de Soins'],
  'Linha de Abordagem Clínica': ['Clinical Approach', 'Línea de Enfoque Clínico', 'Approche Clinique'],
  'Biografia e Apresentação para Famílias & Prontuário': [
    'Biography & Introduction for Families & Clinical Record',
    'Biografía y Presentación para Familias e Historial',
    'Biographie et Présentation pour les Familles & le Dossier',
  ],
  'Salvar Credenciais': ['Save Credentials', 'Guardar Credenciales', 'Enregistrer les Identifiants'],
  'Especialidades Clínicas Ativas': [
    'Active Clinical Specialties',
    'Especialidades Clínicas Activas',
    'Spécialités Cliniques Actives',
  ],
  'Defina as áreas de expertise clínica para vinculação nos relatórios e prontuários.': [
    'Define clinical expertise areas to attach to reports and records.',
    'Defina las áreas de experiencia clínica para vincular en informes e historiales.',
    'Définissez les domaines d’expertise clinique à associer aux rapports et dossiers.',
  ],
  'Certificações & Titulações Internacionais': [
    'International Certifications & Credentials',
    'Certificaciones y Titulaciones Internacionales',
    'Certifications & Qualifications Internationales',
  ],
  'Membros, fellowships e títulos validados por sociedades científicas de musicoterapia.': [
    'Memberships, fellowships, and credentials validated by music therapy scientific societies.',
    'Membresías, fellowships y títulos validados por sociedades científicas de musicoterapia.',
    'Adhésions, fellowships et titres validés par les sociétés scientifiques de musicothérapie.',
  ],
  'Baixar Laudo Estruturado em PDF deste paciente': [
    'Download Structured PDF Report for this patient',
    'Descargar Informe Estructurado en PDF de este paciente',
    'Télécharger le Rapport Structuré PDF de ce patient',
  ],
  'Carregar paciente e abrir o Painel Clínico': [
    'Load patient and open Clinical Dashboard',
    'Cargar paciente y abrir el Panel Clínico',
    'Charger le patient et ouvrir le Tableau Clinique',
  ],
  'Ex.: Reabilitação Cognitiva Rítmica...': [
    'e.g., Rhythmic Cognitive Rehabilitation...',
    'Ej.: Rehabilitación Cognitiva Rítmica...',
    'Ex. : Rééducation Cognitive Rythmique...',
  ],
  'Ex.: Certificação Internacional WFMT...': [
    'e.g., WFMT International Certification...',
    'Ej.: Certificación Internacional WFMT...',
    'Ex. : Certification Internationale WFMT...',
  ],
  'Modo Demonstração (DEV)': ['Demo Mode (DEV)', 'Modo Demostración (DEV)', 'Mode Démo (DEV)'],
  'Supabase não configurado': ['Supabase not configured', 'Supabase no configurado', 'Supabase non configuré'],
  'Acesso Demonstração Local (Somente DEV — sem credenciais)': [
    'Local Demo Access (DEV only — no credentials)',
    'Acceso de Demostración Local (Solo DEV — sin credenciales)',
    'Accès Démo Local (DEV uniquement — sans identifiants)',
  ],
  'Ambiente clínico protegido • Criptografia de ponta a ponta • LGPD Art. 11': [
    'Protected clinical environment • End-to-end encryption • LGPD Art. 11',
    'Entorno clínico protegido • Cifrado de extremo a extremo • LGPD Art. 11',
    'Environnement clinique protégé • Chiffrement de bout en bout • RGPD / LGPD Art. 11',
  ],
  'Fechar janela de login': ['Close login modal', 'Cerrar ventana de acceso', 'Fermer la fenêtre de connexion'],
  'Personalize o contraste visual, espaçamento de interface e salvaguardas da sessão.': [
    'Customize visual contrast, interface spacing, and session safeguards.',
    'Personalice el contraste visual, espaciado de interfaz y salvaguardas de la sesión.',
    'Personnalisez le contraste visuel, l’espacement de l’interface et les garanties de séance.',
  ],
  'O Modo Claro Clínico Acolhedor (fundo névoa #F7F9FA + Teal Clínico) prioriza conforto sensorial e leitura prolongada sem branco ofuscante. Alterne para o Modo Escuro quando preferir.': [
    'Soft Clinical Light Mode (mist background #F7F9FA + Clinical Teal) prioritizes sensory comfort and extended reading without harsh white glare. Switch to Dark Mode anytime.',
    'El Modo Claro Clínico Acogedor (fondo niebla #F7F9FA + Teal Clínico) prioriza el confort sensorial y la lectura prolongada sin blanco deslumbrante. Cambie a Modo Oscuro cuando prefiera.',
    'Le Mode Clair Clinique Apaisant (fond brume #F7F9FA + Sarcelle Clinique) privilégie le confort sensoriel et la lecture prolongée sans blanc éblouissant. Passez en Mode Sombre à tout moment.',
  ],
  'Reforça o contraste de bordas, botões e tipografia para máxima legibilidade e menor fadiga ocular, preservando a identidade visual do Sonikra em qualquer tema.': [
    'Boosts border, button, and typography contrast for maximum readability and reduced eye strain while preserving Sonikra’s visual identity in any theme.',
    'Refuerza el contraste de bordes, botones y tipografía para máxima legibilidad y menor fatiga ocular, preservando la identidad visual de Sonikra en cualquier tema.',
    'Renforce le contraste des bordures, boutons et typographies pour une lisibilité maximale et une fatigue oculaire réduite dans tous les thèmes.',
  ],
  'Amplia a distância e o acolhimento entre botões, tabelas e métricas. Reduz a densidade de elementos na tela e aumenta a área de toque (≥ 44px) para maior conforto motor.': [
    'Increases spacing around buttons, tables, and metrics. Reduces visual density and expands touch targets (≥ 44px) for motor comfort.',
    'Amplía la distancia entre botones, tablas y métricas. Reduce la densidad visual y aumenta el área táctil (≥ 44px) para mayor confort motor.',
    'Augmente l’espacement entre boutons, tableaux et indicateurs. Réduit la densité visuelle et élargit les zones tactiles (≥ 44px) pour le confort moteur.',
  ],
  'Escala Tipográfica do Sistema': [
    'System Typography Scale',
    'Escala Tipográfica del Sistema',
    'Échelle Typographique du Système',
  ],
  'Salvaguardas & Feedback Acústico': [
    'Safeguards & Acoustic Feedback',
    'Salvaguardas y Retroalimentación Acústica',
    'Garanties & Retour Acoustique',
  ],
  'Sino Suave de Alerta do Terapeuta': [
    'Gentle Therapist Alert Chime',
    'Campana Suave de Alerta del Terapeuta',
    'Carillon Doux d’Alerte du Thérapeute',
  ],
  'Limiter Digital de Referência (≤65 dBA)': [
    'Reference Digital Limiter (≤65 dBA)',
    'Limitador Digital de Referencia (≤65 dBA)',
    'Limiteur Numérique de Référence (≤65 dBA)',
  ],
  'Atenuação digital contra picos abruptos. O volume real em dBA depende do aparelho, do volume do sistema operacional e do fone de ouvido utilizado — o software não substitui calibração física de SPL.': [
    'Digital attenuation against sudden peaks. Actual loudness in dBA depends on the device, OS volume, and headphones—software does not replace physical SPL calibration.',
    'Atenuación digital frente a picos abruptos. El volumen real en dBA depende del dispositivo, volumen del sistema y auriculares; el software no sustituye la calibración física de SPL.',
    'Atténuation numérique contre les pics brusques. Le volume réel en dBA dépend de l’appareil, du volume système et du casque — le logiciel ne remplace pas un calibrage SPL physique.',
  ],
  'Conexão com Banco de Dados Supabase': [
    'Supabase Database Connection',
    'Conexión con Base de Datos Supabase',
    'Connexion à la Base de Données Supabase',
  ],
  'Conecte a instância do': ['Connect your', 'Conecte la instancia de', 'Connectez votre instance'],
  'para sincronizar prontuários, laudos de IA, telemetria motora e registros de cuidadores em tempo real.': [
    'to synchronize clinical records, AI reports, motor telemetry, and caregiver logs in real time.',
    'para sincronizar historiales, informes de IA, telemetría motora y registros de cuidadores en tiempo real.',
    'pour synchroniser dossiers cliniques, rapports IA, télémétrie motrice et journaux des aidants en temps réel.',
  ],
  'Chave Pública Anônima (anon public key)': [
    'Anonymous Public Key (anon public key)',
    'Clave Pública Anónima (anon public key)',
    'Clé Publique Anonyme (anon public key)',
  ],
  'Criação de tabelas, tipos e regras RLS': [
    'Tables, types, and RLS policy creation',
    'Creación de tablas, tipos y reglas RLS',
    'Création des tables, types et règles RLS',
  ],
  '14 sessões de telemetria e biblioteca musical': [
    '14 telemetry sessions & music library',
    '14 sesiones de telemetría y biblioteca musical',
    '14 séances de télémétrie et bibliothèque musicale',
  ],
  'Métricas e views clínicas de coorte': [
    'Cohort metrics and clinical views',
    'Métricas y vistas clínicas de cohorte',
    'Métriques et vues cliniques de cohorte',
  ],
  'Gerenciar Perfil do Terapeuta': [
    'Manage Therapist Profile',
    'Gestionar Perfil del Terapeuta',
    'Gérer le Profil du Thérapeute',
  ],
  'Fechar configurações': ['Close settings', 'Cerrar configuración', 'Fermer les paramètres'],
  'Redefinir configurações para os valores originais': [
    'Reset settings to default values',
    'Restablecer configuración a valores originales',
    'Réinitialiser les paramètres par défaut',
  ],

  // ===========================================================================
  // 3. LAUDOS CLÍNICOS, IA PREDITIVA, CENTRAL PERICIAL & EXPORTAÇÃO PDF
  // ===========================================================================
  'Conformidade Técnica NMT • Monitoramento Dinâmico em Tempo Real • LGPD • Interoperabilidade PEP': [
    'NMT Technical Compliance • Real-Time Dynamic Monitoring • LGPD • EHR Interoperability',
    'Conformidad Técnica NMT • Monitoreo Dinámico en Tiempo Real • LGPD • Interoperabilidad PEP',
    'Conformité Technique NMT • Suivi Dynamique en Temps Réel • RGPD • Interopérabilité DPI',
  ],
  'RASCUNHO — Gerado com apoio de IA; requer revisão e assinatura do profissional responsável.': [
    'DRAFT — Generated with AI support; requires review and signature by the responsible clinician.',
    'BORRADOR — Generado con apoyo de IA; requiere revisión y firma del profesional responsable.',
    'BROUILLON — Généré avec l’aide de l’IA ; nécessite la révision et la signature du professionnel responsable.',
  ],
  'Laudo Revisado e Confirmado pelo Profissional Responsável': [
    'Report Reviewed and Confirmed by the Responsible Clinician',
    'Informe Revisado y Confirmado por el Profesional Responsable',
    'Rapport Révisé et Confirmé par le Professionnel Responsable',
  ],
  'Laudo Clínico Estruturado gerado e baixado com sucesso!': [
    'Structured Clinical Report generated and downloaded successfully!',
    '¡Informe Clínico Estructurado generado y descargado con éxito!',
    'Rapport Clinique Structuré généré et téléchargé avec succès !',
  ],
  'foi salvo para compartilhamento com a equipe multidisciplinar e prontuário.': [
    'has been saved for sharing with the multidisciplinary team and clinical record.',
    'se ha guardado para compartir con el equipo multidisciplinario y el historial.',
    'a été enregistré pour partage avec l’équipe pluridisciplinaire et le dossier clinique.',
  ],
  'Desaceleração do tônus respiratório': [
    'Respiratory tone deceleration',
    'Desaceleración del tono respiratorio',
    'Ralentissement du tonus respiratoire',
  ],
  'Pentatônica / Dórico de alta consonância': [
    'High-consonance Pentatonic / Dorian',
    'Pentatónica / Dórico de alta consonancia',
    'Pentatonique / Dorien à haute consonance',
  ],
  '*Teto digital de referência; o volume real depende do aparelho e do fone': [
    '*Digital reference ceiling; actual volume depends on device and headphones',
    '*Tope digital de referencia; el volumen real depende del dispositivo y auriculares',
    '*Plafond numérique de référence ; le volume réel dépend de l’appareil et du casque',
  ],
  'Timbres Indicados para a Sessão:': [
    'Recommended Timbres for the Session:',
    'Timbres Indicados para la Sesión:',
    'Timbres Recommandés pour la Séance :',
  ],
  '4. Orientações Práticas para Família e Terapeuta': [
    '4. Practical Guidance for Family & Therapist',
    '4. Orientaciones Prácticas para Familia y Terapeuta',
    '4. Recommandations Pratiques pour la Famille et le Thérapeute',
  ],
  'Orientação para o Cuidador (Marina):': [
    'Guidance for Caregiver (Marina):',
    'Orientación para el Cuidador (Marina):',
    'Conseils pour l’Aidante (Marina) :',
  ],
  'Parecer para a Terapeuta (Dra. Beatriz Santos):': [
    'Assessment for Therapist (Dr. Beatriz Santos):',
    'Concepto para la Terapeuta (Dra. Beatriz Santos):',
    'Avis pour la Thérapeute (Dre Beatriz Santos) :',
  ],
  '5. Revisão Clínica e Confirmação do Profissional Responsável': [
    '5. Clinical Review & Responsible Clinician Sign-Off',
    '5. Revisión Clínica y Confirmación del Profesional Responsable',
    '5. Révision Clinique et Validation du Professionnel Responsable',
  ],
  'Reabrir para Edição (Voltar a Rascunho)': [
    'Reopen for Editing (Return to Draft)',
    'Reabrir para Edición (Volver a Borrador)',
    'Rouvrir pour Édition (Revenir en Brouillon)',
  ],
  'Parecer Clínico do Terapeuta (editável)': [
    'Therapist Clinical Assessment (editable)',
    'Concepto Clínico del Terapeuta (editable)',
    'Avis Clinique du Thérapeute (modifiable)',
  ],
  'Orientação para Cuidador/Família (editável)': [
    'Caregiver/Family Guidance (editable)',
    'Orientación para Cuidador/Familia (editable)',
    'Conseils Aidant/Famille (modifiable)',
  ],
  'Justificativa Técnica NMT (editável)': [
    'NMT Technical Rationale (editable)',
    'Justificación Técnica NMT (editable)',
    'Justification Technique NMT (modifiable)',
  ],
  'Nome do Profissional Responsável *': [
    'Responsible Clinician Full Name *',
    'Nombre del Profesional Responsable *',
    'Nom du Professionnel Responsable *',
  ],
  'Registro Profissional (CRMT / CREFITO / CRP / CRM) *': [
    'Professional License / Registry Number *',
    'Registro Profesional (CRMT / CREFITO / CRP / CRM) *',
    'Numéro d’Enregistrement Professionnel *',
  ],
  'Observações adicionais da revisão (opcional)': [
    'Additional review notes (optional)',
    'Observaciones adicionales de la revisión (opcional)',
    'Remarques complémentaires de révision (optionnel)',
  ],
  'Notas complementares do profissional revisor...': [
    'Additional notes from the reviewing clinician...',
    'Notas complementarias del profesional revisor...',
    'Notes complémentaires du clinicien réviseur...',
  ],
  'Declaro que revisei integralmente o conteúdo gerado com apoio de IA, ajustei os parâmetros clínicos conforme necessário e assino este laudo como profissional responsável.': [
    'I declare that I have thoroughly reviewed the AI-assisted content, adjusted clinical parameters as needed, and sign this report as the responsible clinician.',
    'Declaro que revisé íntegramente el contenido generado con apoyo de IA, ajusté los parámetros clínicos según fue necesario y firmo este informe como profesional responsable.',
    'Je déclare avoir intégralement révisé le contenu généré avec l’aide de l’IA, ajusté les paramètres cliniques si nécessaire et signer ce rapport en tant que professionnel responsable.',
  ],
  'Salvar Edições no Rascunho': [
    'Save Draft Edits',
    'Guardar Cambios en el Borrador',
    'Enregistrer les Modifications du Brouillon',
  ],
  'Exportar Rascunho em PDF (Aguardando Revisão)': [
    'Export Draft PDF (Pending Review)',
    'Exportar Borrador en PDF (Pendiente de Revisión)',
    'Exporter le Brouillon PDF (En Attente de Révision)',
  ],
  'Exportar Laudo Oficial Revisado para o Prontuário ou Família': [
    'Export Official Reviewed Report for Record or Family',
    'Exportar Informe Oficial Revisado para Historial o Familia',
    'Exporter le Rapport Officiel Révisé pour le Dossier ou la Famille',
  ],
  'O PDF será marcado como RASCUNHO gerado com apoio de IA até a confirmação e assinatura acima.': [
    'The PDF will remain watermarked as an AI-assisted DRAFT until confirmed and signed above.',
    'El PDF quedará marcado como BORRADOR generado con apoyo de IA hasta su confirmación y firma.',
    'Le PDF restera marqué comme BROUILLON assisté par IA jusqu’à la confirmation et signature ci-dessus.',
  ],
  'Documento revisado com telemetria completa, recomendações NMT e assinatura do profissional responsável.': [
    'Reviewed document with full telemetry, NMT recommendations, and responsible clinician signature.',
    'Documento revisado con telemetría completa, recomendaciones NMT y firma del profesional responsable.',
    'Document révisé avec télémétrie complète, recommandations NMT et signature du professionnel responsable.',
  ],
  'Baixar Rascunho (PDF)': ['Download Draft (PDF)', 'Descargar Borrador (PDF)', 'Télécharger Brouillon (PDF)'],
  'Baixar Laudo Finalizado (PDF)': [
    'Download Finalized Report (PDF)',
    'Descargar Informe Finalizado (PDF)',
    'Télécharger le Rapport Finalisé (PDF)',
  ],
  'Gerando Laudo PDF...': ['Generating PDF Report...', 'Generando Informe PDF...', 'Génération du Rapport PDF...'],
  'Payload de Telemetria Terapêutica Estruturada': [
    'Structured Therapeutic Telemetry Payload',
    'Payload de Telemetría Terapéutica Estructurada',
    'Charge Utile de Télémétrie Thérapeutique Structurée',
  ],
  'Objeto normalizado com overall_progress_status, metrics_summary, clinical_insights, recommended_audio_adjustments e therapist_brief_summary.': [
    'Normalized object containing overall_progress_status, metrics_summary, clinical_insights, recommended_audio_adjustments, and therapist_brief_summary.',
    'Objeto normalizado con overall_progress_status, metrics_summary, clinical_insights, recommended_audio_adjustments y therapist_brief_summary.',
    'Objet normalisé incluant overall_progress_status, metrics_summary, clinical_insights, recommended_audio_adjustments et therapist_brief_summary.',
  ],
  'Conformidade com JSON Schema do Sistema Dinâmico (ClinicalReportSchema)': [
    'Dynamic System JSON Schema Compliance (ClinicalReportSchema)',
    'Conformidad con JSON Schema del Sistema Dinámico (ClinicalReportSchema)',
    'Conformité JSON Schema du Système Dynamique (ClinicalReportSchema)',
  ],
  'Payload validado estruturalmente para ingestão automática no prontuário eletrônico.': [
    'Structurally validated payload ready for automatic EHR ingestion.',
    'Payload validado estructuralmente para ingesta automática en el historial electrónico.',
    'Charge utile validée structurellement pour l’intégration automatique dans le DPI.',
  ],
  'Imprimir visualização formatada': [
    'Print formatted view',
    'Imprimir vista formateada',
    'Imprimer la vue formatée',
  ],
  'Gera e baixa o Laudo Clínico estruturado em PDF formatado': [
    'Generate and download the formatted Structured Clinical Report PDF',
    'Genera y descarga el Informe Clínico estructurado en PDF formateado',
    'Génère et télécharge le Rapport Clinique Structuré au format PDF',
  ],
  'Informe o nome completo e o registro profissional (CRMT/CREFITO/CRP/CRM) para confirmar.': [
    'Please enter your full name and professional license number to confirm.',
    'Ingrese su nombre completo y número de registro profesional para confirmar.',
    'Veuillez saisir votre nom complet et votre numéro d’enregistrement professionnel pour confirmer.',
  ],
  'Marque a declaração de revisão clínica antes de finalizar o laudo.': [
    'Please check the clinical review declaration before finalizing the report.',
    'Marque la declaración de revisión clínica antes de finalizar el informe.',
    'Veuillez cocher la déclaration de révision clinique avant de finaliser le rapport.',
  ],
  // Initial Clinical Report default narratives (ClinicalContext.tsx)
  'Lucas responde 2,3x melhor a escalas pentatônicas com decaimento prolongado. Demonstrou prontidão exploratória serena, sem condutas de sobressalto motor.': [
    'Lucas responds 2.3x better to pentatonic scales with prolonged decay. Demonstrated calm exploratory readiness with no motor startle behaviors.',
    'Lucas responde 2,3x mejor a escalas pentatónicas con decaimiento prolongado. Demostró disposición exploratoria serena sin sobresaltos motores.',
    'Lucas répond 2,3× mieux aux gammes pentatoniques à décroissance prolongée. Il a montré une exploration sereine sans réflexe de sursaut moteur.',
  ],
  'Tempo de resposta reduziu de 820 ms para 440 ms (-46,3%), consolidando coordenação sensório-motora bilateral consistente.': [
    'Response time dropped from 820 ms to 440 ms (-46.3%), consolidating consistent bilateral sensorimotor coordination.',
    'El tiempo de respuesta se redujo de 820 ms a 440 ms (-46,3%), consolidando una coordinación sensoriomotora bilateral constante.',
    'Le temps de réponse est passé de 820 ms à 440 ms (-46,3 %), consolidant une coordination sensorimotrice bilatérale stable.',
  ],
  'Manter sessões curtas e prazerosas (5 a 8 minutos) no período vespertino, celebrando cada iniciativa motora autônoma.': [
    'Maintain short, enjoyable sessions (5 to 8 minutes) in the afternoon, celebrating every autonomous motor initiative.',
    'Mantener sesiones cortas y placenteras (5 a 8 minutos) por la tarde, celebrando cada iniciativa motora autónoma.',
    'Maintenir des séances courtes et agréables (5 à 8 minutes) l’après-midi, en valorisant chaque initiative motrice autonome.',
  ],
  'Paciente manteve contato visual por mais de 2 minutos durante o trecho pentatônico suave. Observou-se sorriso social ao acionar o pad Raio de Sol.': [
    'Patient sustained eye contact for over 2 minutes during the soft pentatonic passage. Social smile observed upon tapping the Sunbeam pad.',
    'El paciente mantuvo contacto visual durante más de 2 minutos en el pasaje pentatónico suave. Se observó sonrisa social al tocar el pad Rayo de Sol.',
    'Le patient a maintenu le contact visuel pendant plus de 2 minutes durant le passage pentatonique doux. Un sourire social a été observé en touchant le pad Rayon de Soleil.',
  ],

  // AdvancedAiAnalysisModal.tsx & aiAndPricingData.ts
  'Gemini Clinical NMT — Inteligência Preditiva & Voz': [
    'Gemini Clinical NMT — Predictive Intelligence & Voice',
    'Gemini Clinical NMT — Inteligencia Predictiva y Voz',
    'Gemini Clinical NMT — Intelligence Prédictive & Voix',
  ],
  'Meta de 300ms estimada em aproximadamente 6 a 8 sessões': [
    '300ms target estimated in approximately 6 to 8 sessions',
    'Meta de 300ms estimada en aproximadamente 6 a 8 sesiones',
    'Objectif de 300 ms estimé en environ 6 à 8 séances',
  ],
  'Taxa média de ganho neuromotor:': [
    'Average neuromotor gain rate:',
    'Tasa media de ganancia neuromotora:',
    'Taux moyen de gain neuromoteur :',
  ],
  '2 sessões semanais': ['2 sessions per week', '2 sesiones semanales', '2 séances par semaine'],
  'Curva de Latência Motora: Histórico (S1–S14) vs. Projeção Neural (S15–S21)': [
    'Motor Latency Curve: Historical (S1–S14) vs. Neural Projection (S15–S21)',
    'Curva de Latencia Motora: Histórico (S1–S14) vs. Proyección Neural (S15–S21)',
    'Courbe de Latence Motrice : Historique (S1–S14) vs Projection Neuronale (S15–S21)',
  ],
  'Linha sólida verde: dados reais coletados • Linha pontilhada azul: modelo preditivo': [
    'Solid green line: observed clinical data • Dashed blue line: predictive model',
    'Línea verde continua: datos reales recopilados • Línea azul punteada: modelo predictivo',
    'Ligne verte pleine : données réelles collectées • Ligne bleue pointillée : modèle prédictif',
  ],
  'Análise Fisiológica Narrativa:': [
    'Narrative Physiological Analysis:',
    'Análisis Fisiológico Narrativo:',
    'Analyse Physiologique Narrative :',
  ],
  'Gestão de Expectativas com a Família:': [
    'Family Expectation Management:',
    'Gestión de Expectativas con la Familia:',
    'Gestion des Attentes avec la Famille :',
  ],
  'Regressão Linear Múltipla (Log de 14 Sessões)': [
    'Multiple Linear Regression (14-Session Log)',
    'Regresión Lineal Múltiple (Registro de 14 Sesiones)',
    'Régression Linéaire Multiple (Journal de 14 Séances)',
  ],
  'Qual variável sonora exerce maior impacto na latência do Lucas?': [
    'Which acoustic variable has the greatest impact on Lucas’s latency?',
    '¿Qué variable sonora ejerce mayor impacto en la latencia de Lucas?',
    'Quelle variable sonore a le plus grand impact sur la latence de Lucas ?',
  ],
  'A IA calcula o peso relativo (R² = 0.81) de cada parâmetro acústico isolado na resposta motora.': [
    'AI computes the relative weight (R² = 0.81) of each isolated acoustic parameter on motor response.',
    'La IA calcula el peso relativo (R² = 0.81) de cada parámetro acústico aislado en la respuesta motora.',
    'L’IA calcule le poids relatif (R² = 0,81) de chaque paramètre acoustique isolé sur la réponse motrice.',
  ],
  'Algoritmo de Detecção de Acomodação': [
    'Accommodation Detection Algorithm',
    'Algoritmo de Detección de Acomodación',
    'Algorithme de Détection d’Accommodation',
  ],
  'Monitoramento de Plateau Terapêutico (Variação <5% em 3 sessões)': [
    'Therapeutic Plateau Monitoring (Variation <5% over 3 sessions)',
    'Monitoreo de Meseta Terapéutica (Variación <5% en 3 sesiones)',
    'Suivi de Plateau Thérapeutique (Variation <5 % sur 3 séances)',
  ],
  'A acomodação sináptica pode estar limitando novos ganhos. Recomenda-se reciclagem do protocolo sonoro conforme condutas abaixo.': [
    'Synaptic accommodation may be limiting further gains. Acoustic protocol refresh is recommended per the steps below.',
    'La acomodación sináptica puede limitar nuevos avances. Se recomienda renovar el protocolo sonoro según las pautas siguientes.',
    'L’accommodation synaptique peut limiter de nouveaux gains. Un renouvellement du protocole sonore est recommandé ci-dessous.',
  ],
  'Lucas mantém taxa de evolução acima do limiar crítico de 5%. Nenhuma estagnação detectada no momento.': [
    'Lucas maintains a progression rate above the 5% critical threshold. No stagnation detected at this time.',
    'Lucas mantiene una tasa de evolución por encima del umbral crítico del 5%. No se detecta estancamiento.',
    'Lucas maintient un rythme d’évolution supérieur au seuil critique de 5 %. Aucune stagnation détectée.',
  ],
  'Hipóteses Etiológicas Mapeadas pela IA:': [
    'Etiological Hypotheses Mapped by AI:',
    'Hipótesis Etiológicas Mapeadas por la IA:',
    'Hypothèses Étiologiques Cartographiées par l’IA :',
  ],
  'Condutas NMT Sugeridas para Destravar o Ganho Motor:': [
    'Suggested NMT Actions to Unlock Motor Gains:',
    'Conductas NMT Sugeridas para Desbloquear la Ganancia Motora:',
    'Actions NMT Suggérées pour Relancer le Gain Moteur :',
  ],
  'Voz para Texto (Whisper API) • Processamento de Linguagem Natural': [
    'Speech-to-Text (Whisper API) • Natural Language Processing',
    'Voz a Texto (Whisper API) • Procesamiento de Lenguaje Natural',
    'Voix vers Texte (Whisper API) • Traitement du Langage Naturel',
  ],
  'Transcrição, Análise de Sentimento & Triagem de Anotações': [
    'Transcription, Sentiment Analysis & Note Triage',
    'Transcripción, Análisis de Sentimiento y Triaje de Notas',
    'Transcription, Analyse de Sentiment & Tri des Notes',
  ],
  'Áudio 1 (Evolução Positiva)': ['Audio 1 (Positive Progress)', 'Audio 1 (Evolución Positiva)', 'Audio 1 (Évolution Positive)'],
  'Áudio 2 (Alerta Sobrecarga)': ['Audio 2 (Overload Alert)', 'Audio 2 (Alerta Sobrecarga)', 'Audio 2 (Alerte Surcharge)'],
  'Classificação de Sentimento:': ['Sentiment Classification:', 'Clasificación de Sentimiento:', 'Classification du Sentiment :'],
  'Marcadores Clínicos Extraídos pelo Gemini NMT:': [
    'Clinical Markers Extracted by Gemini NMT:',
    'Marcadores Clínicos Extraídos por Gemini NMT:',
    'Marqueurs Cliniques Extraits par Gemini NMT :',
  ],
  'Triagem Automática para a Dra. Beatriz Santos:': [
    'Automated Triage for Dr. Beatriz Santos:',
    'Triaje Automático para la Dra. Beatriz Santos:',
    'Tri Automatique pour la Dre Beatriz Santos :',
  ],
  'Validação Algorítmica • Protocolo Thaut NMT • LGPD Art. 11': [
    'Algorithmic Validation • Thaut NMT Protocol • LGPD Art. 11',
    'Validación Algorítmica • Protocolo Thaut NMT • LGPD Art. 11',
    'Validation Algorithmique • Protocole Thaut NMT • RGPD / LGPD Art. 11',
  ],
  'Concluir Análise': ['Finish Analysis', 'Finalizar Análisis', 'Terminer l’Analyse'],
  'Fechar modal': ['Close modal', 'Cerrar ventana', 'Fermer la fenêtre'],

  // aiAndPricingData.ts — Predictive & Multivariate & Plateau & Whisper
  'Com base na análise linear e de atenuação das últimas 14 sessões, Lucas apresenta uma trajetória estável de acomodação sensório-motora. A taxa média de redução é de ~11,8ms por sessão. Atingirá a faixa funcional alvo de 300ms entre as sessões 20 e 22.': [
    'Based on linear and decay analysis of the last 14 sessions, Lucas shows a steady sensorimotor accommodation trajectory. Average reduction is ~11.8ms per session, reaching the 300ms functional target between sessions 20 and 22.',
    'Según el análisis lineal y de atenuación de las últimas 14 sesiones, Lucas muestra una trayectoria estable de acomodación sensoriomotora (~11,8ms por sesión), alcanzando la meta funcional de 300ms entre las sesiones 20 y 22.',
    'D’après l’analyse linéaire et d’atténuation des 14 dernières séances, Lucas suit une trajectoire stable d’accommodation sensorimotrice (~11,8 ms/séance), atteignant la cible fonctionnelle de 300 ms entre les séances 20 et 22.',
  ],
  'Comunicar à família que ganhos de velocidade motora tendem a desacelerar próximo ao limiar fisiológico (280-300ms). O foco a partir da 20ª sessão migrará de "velocidade bruta" para "variabilidade e persistência em tarefas complexas".': [
    'Inform the family that motor-speed gains naturally taper near the physiological floor (280–300ms). From session 20 onward, focus shifts from raw speed to variability and persistence in complex tasks.',
    'Comunicar a la familia que las ganancias de velocidad motora desaceleran cerca del umbral fisiológico (280-300ms). Desde la sesión 20 el enfoque pasará de velocidad bruta a variabilidad y persistencia en tareas complejas.',
    'Informer la famille que les gains de vitesse motrice ralentissent près du seuil physiologique (280–300 ms). À partir de la 20e séance, l’accent passera de la vitesse brute à la variabilité et à la persévérance sur tâches complexes.',
  ],
  'Estabilidade do BPM (60 a 64)': ['BPM Stability (60 to 64)', 'Estabilidad del BPM (60 a 64)', 'Stabilité du BPM (60 à 64)'],
  'É a variável de maior relevância estatística (p < 0.001). Batimentos entre 60 e 64 BPM sincronizam diretamente com a modulação autonômica do paciente, reduzindo o tempo de reação em até 84ms.': [
    'Highest statistical relevance variable (p < 0.001). Tempos between 60 and 64 BPM synchronize directly with the patient’s autonomic modulation, cutting reaction time by up to 84ms.',
    'Variable de mayor relevancia estadística (p < 0.001). Los pulsos entre 60 y 64 BPM se sincronizan con la modulación autonómica del paciente, reduciendo la reacción hasta 84ms.',
    'Variable la plus significative statistiquement (p < 0,001). Les tempos de 60 à 64 BPM se synchronisent avec la modulation autonome du patient, réduisant le temps de réaction jusqu’à 84 ms.',
  ],
  'Família Tímbrica (Madeira Macia / Flauta)': [
    'Timbre Family (Soft Wood / Flute)',
    'Familia Tímbrica (Madera Suave / Flauta)',
    'Famille de Timbre (Bois Doux / Flûte)',
  ],
  'Timbres sem transiente de ataque estridente evitam o reflexo protetivo de sobressalto no tronco encefálico, liberando a via piramidal para o toque motor voluntário.': [
    'Timbres without harsh attack transients avoid the brainstem startle reflex, freeing the pyramidal tract for voluntary motor touch.',
    'Timbres sin transitorios de ataque estridentes evitan el reflejo de sobresalto en el tronco encefálico, liberando la vía piramidal para el toque voluntario.',
    'Des timbres sans transitoire d’attaque strident évitent le réflexe de sursaut du tronc cérébral et libèrent la voie pyramidale pour le toucher volontaire.',
  ],
  'Densidade da Escala (3 vs 5 Notas)': [
    'Scale Density (3 vs 5 Notes)',
    'Densidad de la Escala (3 vs 5 Notas)',
    'Densité de Gamme (3 vs 5 Notes)',
  ],
  'O aumento de opções tonais (5 notas) eleva a carga cognitiva de escolha em 26ms nas fases iniciais da sessão. Deve ser introduzida apenas após o 10º minuto.': [
    'Increasing tonal choices (5 notes) raises choice cognitive load by 26ms early in the session. Introduce only after minute 10.',
    'Aumentar las opciones tonales (5 notas) eleva la carga cognitiva de elección en 26ms al inicio de la sesión. Introducir solo tras el minuto 10.',
    'Augmenter les choix tonals (5 notes) accroît la charge cognitive de 26 ms en début de séance. À introduire seulement après la 10e minute.',
  ],
  'Alerta Preventivo de Plateau Terapêutico: Quando o paciente passar 3 sessões consecutivas com variação <5%, o sistema orientará a reciclagem da matriz acústica.': [
    'Preventive Therapeutic Plateau Alert: When a patient logs 3 consecutive sessions with <5% variation, the system recommends refreshing the acoustic matrix.',
    'Alerta Preventiva de Meseta Terapéutica: Cuando el paciente acumule 3 sesiones seguidas con variación <5%, el sistema recomendará renovar la matriz acústica.',
    'Alerte Préventive de Plateau Thérapeutique : Si le patient enchaîne 3 séances avec une variation <5 %, le système recommande de renouveler la matrice acoustique.',
  ],
  'Acomodação neuro-acústica ao mesmo conjunto harmônico pentatônico.': [
    'Neuro-acoustic habituation to the same pentatonic harmonic set.',
    'Acomodación neuroacústica al mismo conjunto armónico pentatónico.',
    'Habituation neuro-acoustique au même ensemble harmonique pentatonique.',
  ],
  'Saturação da rotina motora unidirecional no tablet.': [
    'Saturation of the unidirectional motor routine on the tablet.',
    'Saturación de la rutina motora unidireccional en la tableta.',
    'Saturation de la routine motrice unidirectionnelle sur la tablette.',
  ],
  'Fatores externos (mudança na medicação, rotina escolar ou privação de sono).': [
    'External factors (medication change, school routine shift, or sleep deprivation).',
    'Factores externos (cambio de medicación, rutina escolar o privación del sueño).',
    'Facteurs externes (changement de traitement, rythme scolaire ou manque de sommeil).',
  ],
  'Modulação de Escala: Alternar de Pentatônica Maior para Modo Dórico Suave': [
    'Scale Modulation: Switch from Major Pentatonic to Soft Dorian Mode',
    'Modulación de Escala: Cambiar de Pentatónica Mayor a Modo Dórico Suave',
    'Modulation de Gamme : Passer de Pentatonique Majeure au Mode Dorien Doux',
  ],
  'A introdução do intervalo de sexta maior dórica estimula a re-atenção do córtex auditivo primário sem gerar ansiedade harmônica.': [
    'Introducing the Dorian major sixth interval re-engages primary auditory cortex attention without harmonic anxiety.',
    'La introducción de la sexta mayor dórica estimula la reatención de la corteza auditiva primaria sin generar ansiedad armónica.',
    'L’introduction de la sixte majeure dorienne réactive l’attention du cortex auditif primaire sans anxiété harmonique.',
  ],
  'Estímulo Contralateral: Posicionar os pads táteis no hemicorpo esquerdo': [
    'Contralateral Stimulus: Position tactile pads on the left hemibody',
    'Estímulo Contralateral: Posicionar los pads táctiles en el hemicuerpo izquierdo',
    'Stimulus Controlatéral : Positionner les pads tactiles sur l’hémicorps gauche',
  ],
  'Estimula a neuroplasticidade inter-hemisférica via corpo caloso, destravando novos circuitos motores.': [
    'Stimulates inter-hemispheric neuroplasticity via the corpus callosum, unlocking new motor pathways.',
    'Estimula la neuroplasticidad interhemisférica a través del cuerpo calloso, desbloqueando nuevos circuitos motores.',
    'Stimule la neuroplasticité interhémisphérique via le corps calleux, débloquant de nouveaux circuits moteurs.',
  ],
  'Protocolo de Biofeedback em Loop Fechado com Pausa Vagal de 60s': [
    'Closed-Loop Biofeedback Protocol with 60s Vagal Pause',
    'Protocolo de Biofeedback en Bucle Cerrado con Pausa Vagal de 60s',
    'Protocole de Biofeedback en Boucle Fermée avec Pause Vagale de 60s',
  ],
  'Diminui a fadiga sináptica e restaura o potencial de resposta antes de um novo ciclo de toques.': [
    'Reduces synaptic fatigue and restores response potential before a new touch cycle.',
    'Disminuye la fatiga sináptica y restaura el potencial de respuesta antes de un nuevo ciclo de toques.',
    'Réduit la fatigue synaptique et restaure le potentiel de réponse avant un nouveau cycle de touches.',
  ],
  'Oi doutora Beatriz, hoje o Lucas ficou bem calmo no banho ouvindo a música de gotas. Ele sorriu bastante no tom grave de madeira e tocou sozinho três vezes na marimba.': [
    'Hi Dr. Beatriz, today Lucas stayed really calm during his bath listening to the water-droplet track. He smiled a lot at the deep wooden tone and tapped the marimba three times on his own.',
    'Hola doctora Beatriz, hoy Lucas estuvo muy tranquilo en el baño escuchando la música de gotas. Sonrió mucho con el tono grave de madera y tocó solo tres veces en la marimba.',
    'Bonjour docteure Beatriz, aujourd’hui Lucas est resté très calme pendant le bain en écoutant la musique de gouttes. Il a beaucoup souri au son grave de bois et a joué seul trois fois sur le marimba.',
  ],
  'Afeto altamente positivo, segurança e orgulho nas conquistas do filho.': [
    'Highly positive affect, confidence, and pride in the child’s progress.',
    'Afecto altamente positivo, seguridad y orgullo por los logros de su hijo.',
    'Affect très positif, confiance et fierté face aux progrès de l’enfant.',
  ],
  'calmo no banho com música de gotas': [
    'calm in bath with water-droplet music',
    'tranquilo en el baño con música de gotas',
    'calme au bain avec musique de gouttes',
  ],
  'Generalização bem-sucedida da trilha domiciliar para rotina aversiva.': [
    'Successful generalization of home acoustic track to an aversive daily routine.',
    'Generalización exitosa de la pista domiciliaria hacia una rutina aversiva.',
    'Généralisation réussie de la piste à domicile vers une routine aversive.',
  ],
  'sorriu no tom grave de madeira': [
    'smiled at deep wood tone',
    'sonrió con el tono grave de madera',
    'a souri au timbre grave de bois',
  ],
  'Validação da preferência tonal por frequências fundamentais sem agudos.': [
    'Validation of tonal preference for fundamental frequencies without harsh highs.',
    'Validación de la preferencia tonal por frecuencias fundamentales sin agudos.',
    'Validation de la préférence tonale pour les fréquences fondamentales sans aigus.',
  ],
  'tocou sozinho três vezes': ['tapped independently three times', 'tocó solo tres veces', 'a joué seul trois fois'],
  'Iniciação motora voluntária com autonomia (sem apoio físico total).': [
    'Autonomous voluntary motor initiation (without full physical prompting).',
    'Iniciación motora voluntaria con autonomía (sin apoyo físico total).',
    'Initiation motrice volontaire autonome (sans guidance physique totale).',
  ],
  'Evolução domiciliar excelente. Recomenda-se registrar como evidência qualitativa no relatório trimestral para o plano de saúde.': [
    'Excellent home progress. Recommended to document as qualitative evidence in the quarterly health-plan report.',
    'Evolución domiciliaria excelente. Se recomienda registrar como evidencia cualitativa en el informe trimestral para el seguro médico.',
    'Excellente évolution à domicile. Recommandé comme preuve qualitative dans le rapport trimestriel destiné à l’assurance santé.',
  ],
  'Beatriz, hoje o Lucas cobriu os ouvidos assim que o aplicativo tocou a terceira nota mais aguda. Ele jogou o tablet no sofá e começou a morder a mãozinha. Tive que desligar tudo na hora.': [
    'Beatriz, today Lucas covered his ears as soon as the app played the third higher note. He threw the tablet onto the sofa and started biting his hand. I had to turn everything off right away.',
    'Beatriz, hoy Lucas se tapó los oídos en cuanto la app tocó la tercera nota más aguda. Lanzó la tableta al sofá y empezó a morderse la mano. Tuve que apagar todo de inmediato.',
    'Beatriz, aujourd’hui Lucas s’est bouché les oreilles dès que l’application a joué la troisième note aiguë. Il a jeté la tablette sur le canapé et a commencé à se mordre la main. J’ai dû tout éteindre immédiatement.',
  ],
  'Angústia do cuidador diante de comportamento disruptivo agudo pós-estímulo.': [
    'Caregiver distress following acute post-stimulus disruptive behavior.',
    'Angustia del cuidador ante conducta disruptiva aguda posestímulo.',
    'Détresse de l’aidant face à un comportement perturbateur aigu post-stimulus.',
  ],
  'cobriu os ouvidos com nota aguda': [
    'covered ears at high-pitched note',
    'se tapó los oídos con nota aguda',
    's’est bouché les oreilles sur une note aiguë',
  ],
  'Gatilho de hiperacusia aguda. Provável ultrapassagem do limiar UCL (>68dBA).': [
    'Acute hyperacusis trigger. Likely exceeded UCL discomfort threshold (>68 dBA).',
    'Detonante de hiperacusia aguda. Probable superación del umbral UCL (>68 dBA).',
    'Déclencheur d’hyperacousie aiguë. Dépassement probable du seuil UCL (>68 dBA).',
  ],
  'morder a mãozinha / jogar o tablet': [
    'hand biting / throwing tablet',
    'morderse la mano / lanzar la tableta',
    'se mordre la main / jeter la tablette',
  ],
  'Resposta de desregulação sensorial secundária com autoagressão reflexa.': [
    'Secondary sensory-dysregulation response with reflexive self-injury.',
    'Respuesta de desregulación sensorial secundaria con autoagresión refleja.',
    'Réponse de dérégulation sensorielle secondaire avec automutilation réflexe.',
  ],
  '⚠️ Alerta de Sobrecarga Aguda: Rebaixar filtro passa-baixas para 3.500Hz e verificar calibragem de volume do tablet domiciliar antes da próxima sessão.': [
    '⚠️ Acute Overload Alert: Lower low-pass filter to 3,500 Hz and verify home tablet volume calibration before the next session.',
    '⚠️ Alerta de Sobrecarga Aguda: Bajar filtro paso bajo a 3.500 Hz y verificar calibración de volumen de la tableta antes de la próxima sesión.',
    '⚠️ Alerte de Surcharge Aiguë : Abaisser le filtre passe-bas à 3 500 Hz et vérifier le calibrage du volume de la tablette avant la prochaine séance.',
  ],

  // SpecializedReportsModal.tsx & SPECIALIZED_REPORTS (aiAndPricingData.ts)
  'Central de Laudos & Relatórios Periciais': [
    'Expert & Official Clinical Reports Hub',
    'Central de Informes y Peritajes Clínicos',
    'Centre de Rapports & Expertises Cliniques',
  ],
  'Destinatário Oficial': ['Official Recipient', 'Destinatario Oficial', 'Destinataire Officiel'],
  'Instituto Sonora Neurodesenvolvimento • Unidade São Paulo': [
    'Sonora Neurodevelopment Institute • São Paulo Unit',
    'Instituto Sonora Neurodesarrollo • Unidad São Paulo',
    'Institut Sonora Neurodéveloppement • Unité São Paulo',
  ],
  'Setor de Musicoterapia Neurológica e Neurorreabilitação (NMT)': [
    'Department of Neurologic Music Therapy & Neurorehabilitation (NMT)',
    'Departamento de Musicoterapia Neurológica y Neurorrehabilitación (NMT)',
    'Service de Musicothérapie Neurologique et Neurorééducation (NMT)',
  ],
  'Documento Assinado Digitalmente (ICP-Brasil / Medida Provisória 2.200-2)': [
    'Digitally Signed Document (ICP-Brasil / Legal Digital Signature Standard)',
    'Documento Firmado Digitalmente (ICP-Brasil / Medida Provisional 2.200-2)',
    'Document Signé Numériquement (ICP-Brasil / Norme de Signature Électronique)',
  ],
  'Hash de Verificação: SHA256:7F82A9C0E2B4419D': [
    'Verification Hash: SHA256:7F82A9C0E2B4419D',
    'Hash de Verificación: SHA256:7F82A9C0E2B4419D',
    'Empreinte de Vérification : SHA256:7F82A9C0E2B4419D',
  ],
  'Musicoterapeuta Clínica (CRMT 0482)': [
    'Clinical Music Therapist (CRMT 0482)',
    'Musicoterapeuta Clínica (CRMT 0482)',
    'Musicothérapeute Clinicienne (CRMT 0482)',
  ],
  'Válido em todo o território nacional para instrução processual e administrativa': [
    'Valid nationwide for administrative, insurance, and legal proceedings',
    'Válido en todo el territorio nacional para trámites procesales y administrativos',
    'Valide sur tout le territoire pour les démarches administratives et juridiques',
  ],
  'Fechar Central': ['Close Hub', 'Cerrar Central', 'Fermer le Centre'],
  'Relatório Trimestral de Eficácia Terapêutica (Padrão ANS / Operadoras)': [
    'Quarterly Therapeutic Efficacy Report (Health-Plan / ANS Standard)',
    'Informe Trimestral de Eficacia Terapéutica (Estándar ANS / Aseguradoras)',
    'Rapport Trimestriel d’Efficacité Thérapeutique (Standard Assurances / ANS)',
  ],
  'Auditoria Médica de Planos de Saúde e Operadoras (ANS RN 465/2021)': [
    'Health Insurance Medical Audit & Payers (ANS RN 465/2021)',
    'Auditoría Médica de Planes de Salud y Aseguradoras (ANS RN 465/2021)',
    'Audit Médical des Assurances Santé et Mutuelles (ANS RN 465/2021)',
  ],
  'Justificativa técnica de continuidade do plano terapêutico singular em NMT.': [
    'Technical justification for continuity of the individualized NMT care plan.',
    'Justificación técnica de continuidad del plan terapéutico individual en NMT.',
    'Justification technique de poursuite du projet thérapeutique individualisé NMT.',
  ],
  'Rol de Procedimentos ANS • Lei 14.454/2022 • Resolução CFP/CREFITO/UBAM': [
    'ANS Procedure Coverage List • Law 14.454/2022 • Clinical Council Guidelines',
    'Lista de Procedimientos ANS • Ley 14.454/2022 • Resoluciones CFP/CREFITO/UBAM',
    'Nomenclature ANS • Loi 14.454/2022 • Directives des Conseils Cliniques',
  ],
  '1. Identificação Clínica e Diagnóstico Nosológico': [
    '1. Clinical Identification & Nosological Diagnosis',
    '1. Identificación Clínica y Diagnóstico Nosológico',
    '1. Identification Clinique et Diagnostic Nosologique',
  ],
  'Paciente: Lucas Mendonça | Idade: 7 anos | Diagnóstico: Transtorno do Espectro Autista (CID-10: F84.0 / CID-11: 6A02.0) | Nível de Suporte 2 | Terapeuta Responsável: Dra. Beatriz Santos (CRMT 0482).': [
    'Patient: Lucas Mendonça | Age: 7 yrs | Diagnosis: Autism Spectrum Disorder (ICD-10: F84.0 / ICD-11: 6A02.0) | Support Level 2 | Responsible Therapist: Dr. Beatriz Santos (CRMT 0482).',
    'Paciente: Lucas Mendonça | Edad: 7 años | Diagnóstico: Trastorno del Espectro Autista (CIE-10: F84.0 / CIE-11: 6A02.0) | Nivel de Apoyo 2 | Terapeuta Responsable: Dra. Beatriz Santos (CRMT 0482).',
    'Patient : Lucas Mendonça | Âge : 7 ans | Diagnostic : Trouble du Spectre de l’Autisme (CIM-10 : F84.0 / CIM-11 : 6A02.0) | Niveau de Soutien 2 | Thérapeute Responsable : Dre Beatriz Santos (CRMT 0482).',
  ],
  '2. Códigos de Funcionalidade (Classificação Internacional de Funcionalidade - CIF)': [
    '2. Functioning Codes (International Classification of Functioning - WHO ICF)',
    '2. Códigos de Funcionalidad (Clasificación Internacional del Funcionamiento - CIF)',
    '2. Codes de Fonctionnement (Classification Internationale du Fonctionnement - CIF)',
  ],
  '• b140 (Funções da Atenção): Ganho de 12 minutos em foco sustentado. • b147 (Funções Psicomotoras): Redução quantificada da latência motora de 482ms para 382ms (-20.7%). • d115 (Ouvir): Acomodação sensorial e tolerância a espectros de 4.200Hz sem recusa. • d330 (Falar/Comunicação Alternativa): Aumento de 35% na intenção comunicativa mediada por pads táteis.': [
    '• b140 (Attention Functions): +12-minute gain in sustained focus.\n• b147 (Psychomotor Functions): Quantified motor latency reduction from 482ms to 382ms (-20.7%).\n• d115 (Listening): Sensory accommodation and tolerance up to 4,200 Hz without refusal.\n• d330 (Speaking/AAC): 35% increase in communicative intent mediated by tactile pads.',
    '• b140 (Funciones de la Atención): Ganancia de 12 minutos en enfoque sostenido.\n• b147 (Funciones Psicomotoras): Reducción cuantificada de latencia motora de 482ms a 382ms (-20.7%).\n• d115 (Escuchar): Acomodación sensorial y tolerancia a espectros de 4.200Hz sin rechazo.\n• d330 (Hablar/CAA): Aumento del 35% en la intención comunicativa mediante pads táctiles.',
    '• b140 (Fonctions de l’Attention) : Gain de 12 minutes en attention soutenue.\n• b147 (Fonctions Psychomotrices) : Réduction quantifiée de la latence motrice de 482 ms à 382 ms (-20,7 %).\n• d115 (Écouter) : Accommodation sensorielle et tolérance jusqu’à 4 200 Hz sans refus.\n• d330 (Parler/CAA) : Hausse de 35 % de l’intention communicative via pads tactiles.',
  ],
  '3. Telemetria Quantitativa e Curva de Resposta': [
    '3. Quantitative Telemetry & Response Curve',
    '3. Telemetría Cuantitativa y Curva de Respuesta',
    '3. Télémétrie Quantitative et Courbe de Réponse',
  ],
  'Durante o trimestre de 24 sessões, a aderência atingiu 92%. A taxa de sucesso em tarefas de sincronização sensório-motora (RAS) evoluiu de 58% para 82%. Não foram registrados eventos adversos de sobrecarga após a implementação do limitador de 65 dBA.': [
    'Over the 24-session quarter, adherence reached 92%. Success in sensorimotor synchronization (RAS) tasks rose from 58% to 82%. Zero sensory-overload adverse events occurred after enabling the 65 dBA limiter.',
    'Durante el trimestre de 24 sesiones, la adherencia alcanzó el 92%. El éxito en tareas de sincronización sensoriomotora (RAS) pasó del 58% al 82%. No se registraron eventos adversos de sobrecarga tras activar el limitador de 65 dBA.',
    'Au cours du trimestre de 24 séances, l’adhésion a atteint 92 %. Le taux de réussite en synchronisation sensorimotrice (RAS) est passé de 58 % à 82 %. Aucun événement de surcharge n’a été observé après l’activation du limiteur 65 dBA.',
  ],
  '4. Justificativa de Continuidade e Prognóstico': [
    '4. Continuity Justification & Prognosis',
    '4. Justificación de Continuidad y Pronóstico',
    '4. Justification de Poursuite et Pronostic',
  ],
  'A interrupção precoce acarretará regressão motora e desorganização sensorial, prejudicando o desempenho pedagógico. Recomenda-se a continuidade em regime de 2 sessões semanais de 45 minutos pelo próximo ciclo de 6 meses.': [
    'Premature interruption risks motor regression and sensory disorganization, impairing school performance. Continued care of two 45-minute weekly sessions is recommended for the next 6-month cycle.',
    'La interrupción temprana provocaría regresión motora y desorganización sensorial, afectando el rendimiento escolar. Se recomienda continuar con 2 sesiones semanales de 45 minutos durante los próximos 6 meses.',
    'Une interruption prématurée entraînerait une régression motrice et une désorganisation sensorielle nuisant au parcours scolaire. La poursuite à raison de 2 séances hebdomadaires de 45 minutes est recommandée pour 6 mois.',
  ],
  'Laudo Pericial Funcional Biopsicossocial (INSS / BPC Lei Orgânica LOAS)': [
    'Biopsychosocial Functional Expert Report (Social Security / Disability Benefit)',
    'Informe Pericial Funcional Biopsicosocial (INSS / Beneficio por Discapacidad LOAS)',
    'Rapport d’Expertise Fonctionnelle Biopsychosociale (Sécurité Sociale / Allocation Handicap)',
  ],
  'Perícia Médica Federal e Serviço Social do INSS': [
    'Federal Medical Review Board & Social Security Services (INSS)',
    'Peritaje Médico Federal y Servicio Social del INSS',
    'Commission Médicale Fédérale et Service Social (INSS)',
  ],
  'Comprovação de impedimentos de longo prazo de natureza sensorial, motora e cognitiva.': [
    'Documentation of long-term sensory, motor, and cognitive impairments.',
    'Comprobación de impedimentos a largo plazo de naturaleza sensorial, motora y cognitiva.',
    'Attestation d’incapacités durables de nature sensorielle, motrice et cognitive.',
  ],
  'Lei nº 8.742/1993 (LOAS) • Lei Brasileira de Inclusão nº 13.146/2015': [
    'Social Assistance Law 8.742/1993 (LOAS) • Brazilian Inclusion Law 13.146/2015',
    'Ley 8.742/1993 (LOAS) • Ley Brasileña de Inclusión 13.146/2015',
    'Loi d’Assistance Sociale 8.742/1993 (LOAS) • Loi d’Inclusion 13.146/2015',
  ],
  '1. Avaliação das Barreiras Sensoriais e Ambientais': [
    '1. Assessment of Sensory & Environmental Barriers',
    '1. Evaluación de Barreras Sensoriales y Ambientales',
    '1. Évaluation des Barrières Sensorielles et Environnementales',
  ],
  'O periciando apresenta hipersensibilidade auditiva grave a ruídos urbanos acima de 68dBA e trocas bruscas de ambiente, resultando em sobrecarga paroxística com episódios de fuga e desregulação motora, necessitando de mediador contínuo.': [
    'The examinee exhibits severe auditory hypersensitivity to urban noise above 68 dBA and abrupt environmental changes, causing paroxysmal overload with escape episodes and motor dysregulation requiring continuous support.',
    'El evaluado presenta hipersensibilidad auditiva grave a ruidos urbanos superiores a 68 dBA y cambios bruscos de entorno, generando sobrecarga paroxística con episodios de fuga y desregulación motora que requieren mediador continuo.',
    'La personne évaluée présente une hypersensibilité auditive sévère aux bruits urbains >68 dBA et aux transitions brusques, entraînant une surcharge paroxystique avec épisodes de fuite et dérégulation motrice nécessitant un accompagnant continu.',
  ],
  '2. Limitação no Desempenho de Atividades e Participação': [
    '2. Activity Performance & Participation Limitations',
    '2. Limitación en el Desempeño de Actividades y Participación',
    '2. Limitations d’Activité et de Participation',
  ],
  'Dependência moderada a grave para atividades da vida diária (AVDs). Incapacidade de orientar-se e locomover-se com segurança em ambientes comunitários ruidosos sem suporte humano especializado e instrumentos de ancoragem neuro-acústica.': [
    'Moderate-to-severe dependence in activities of daily living (ADLs). Unable to orient or move safely in noisy community environments without specialized human support and neuro-acoustic anchoring tools.',
    'Dependencia moderada a grave para actividades de la vida diaria (AVD). Incapacidad para orientarse y desplazarse con seguridad en entornos comunitarios ruidosos sin apoyo especializado y herramientas neuroacústicas.',
    'Dépendance modérée à sévère pour les activités de la vie quotidienne (AVQ). Incapacité à s’orienter et se déplacer en sécurité dans des lieux bruyants sans soutien spécialisé ni outils d’ancrage neuro-acoustique.',
  ],
  '3. Evidência Instrumental Telemetrada': [
    '3. Instrumented Telemetry Evidence',
    '3. Evidencia Instrumental Telemetrada',
    '3. Preuve Instrumentale par Télémétrie',
  ],
  'O sistema Sonikra documenta latência de reação inicial de 482ms (indicativa de lentificação do processamento sensório-motor central) e variância de fase que requer acompanhamento terapêutico prolongado.': [
    'The Sonikra system documents an initial reaction latency of 482ms (indicating slowed central sensorimotor processing) and phase variance requiring long-term therapeutic follow-up.',
    'El sistema Sonikra documenta una latencia inicial de 482ms (indicativa de enlentecimiento del procesamiento sensoriomotor central) y varianza de fase que requiere seguimiento terapéutico prolongado.',
    'Le système Sonikra documente une latence initiale de 482 ms (révélatrice d’un ralentissement du traitement sensorimoteur central) et une variance de phase nécessitant un suivi thérapeutique prolongé.',
  ],
  '4. Conclusão Pericial': ['4. Expert Conclusion', '4. Conclusión Pericial', '4. Conclusion d’Expertise'],
  'Caracteriza-se impedimento de longo prazo superior a 2 anos, demandando acompanhamento terapêutico permanente e gerando impacto socioeconômico sobre a cuidadora principal.': [
    'A long-term impairment exceeding 2 years is established, requiring ongoing therapeutic care and creating socioeconomic impact on the primary caregiver.',
    'Se configura un impedimento a largo plazo superior a 2 años, que demanda acompañamiento terapéutico permanente y genera impacto socioeconómico sobre la cuidadora principal.',
    'Une incapacité durable supérieure à 2 ans est caractérisée, nécessitant un suivi thérapeutique permanent et générant un impact socio-économique sur l’aidante principale.',
  ],
  'Relatório de Adaptação Pedagógica & AEE (Equipe Escolar e Mediadores)': [
    'Pedagogical Adaptation & Special-Ed Report (School Team & Aides)',
    'Informe de Adaptación Pedagógica y AEE (Equipo Escolar y Mediadores)',
    'Rapport d’Adaptation Pédagogique & Éducation Spécialisée (Équipe Scolaire)',
  ],
  'Coordenação Pedagógica, Professor de Apoio e Sala de Recursos Multifuncionais (AEE)': [
    'Pedagogical Coordination, Support Teacher & Special-Education Resource Room (AEE)',
    'Coordinación Pedagógica, Docente de Apoyo y Sala de Recursos Multifuncionales (AEE)',
    'Coordination Pédagogique, Enseignant Référent et Salle de Ressources Spécialisées',
  ],
  'Orientações práticas de manejo sensorial e estratégias de inclusão em sala de aula.': [
    'Practical sensory-management guidelines and classroom inclusion strategies.',
    'Orientaciones prácticas de manejo sensorial y estrategias de inclusión en el aula.',
    'Conseils pratiques de gestion sensorielle et stratégies d’inclusion en classe.',
  ],
  'Lei Berenice Piana nº 12.764/2012 • Diretrizes Nacionais da Educação Especial': [
    'Autism Rights Law 12.764/2012 • National Special Education Guidelines',
    'Ley Berenice Piana 12.764/2012 • Directrices Nacionales de Educación Especial',
    'Loi Autisme 12.764/2012 • Directives Nationales d’Éducation Spécialisée',
  ],
  '1. Perfil Sensorial em Sala de Aula': [
    '1. Classroom Sensory Profile',
    '1. Perfil Sensorial en el Aula',
    '1. Profil Sensoriel en Classe',
  ],
  'Lucas responde de maneira muito favorável a estímulos amadeirados e música em 64 BPM. O ruído simultâneo do recreio ou sinal de intervalo deve ser antecipado com fones abafadores e música pré-calibrada.': [
    'Lucas responds very favorably to warm wooden timbres and 64 BPM music. Recess noise or school bells should be anticipated using noise-reducing earmuffs and pre-calibrated music.',
    'Lucas responde muy favorablemente a timbres amaderados y música a 64 BPM. El ruido del recreo o timbre debe anticiparse con auriculares atenuadores y música precalibrada.',
    'Lucas répond très favorablement aux timbres boisés et à la musique à 64 BPM. Le bruit de la récréation ou de la sonnerie doit être anticipé avec un casque anti-bruit et une piste pré-calibrée.',
  ],
  '2. Sugestão de Manejo em Momentos de Crise ou Desatenção': [
    '2. Recommended Management During Crises or Distraction',
    '2. Sugerencia de Manejo en Momentos de Crisis o Desatención',
    '2. Conduite à Tenir en Cas de Crise ou d’Inattention',
  ],
  'Se Lucas levar as mãos aos ouvidos ou balançar os pés rapidamente, acionar a Trilha de Foco Individual (Gotas de Água em 64 BPM) por 3 minutos antes de reiniciar a tarefa escrita.': [
    'If Lucas covers his ears or rocks his feet rapidly, play the Individual Focus Track (Water Droplets at 64 BPM) for 3 minutes before resuming written tasks.',
    'Si Lucas se lleva las manos a los oídos o mueve los pies rápidamente, activar la Pista de Enfoque Individual (Gotas de Agua a 64 BPM) durante 3 minutos antes de retomar la tarea escrita.',
    'Si Lucas porte les mains aux oreilles ou agite rapidement les pieds, lancer la Piste de Concentration Individuelle (Gouttes d’Eau à 64 BPM) pendant 3 minutes avant de reprendre l’exercice écrit.',
  ],
  '3. Posicionamento e Adaptações de Materiais': [
    '3. Seating & Material Adaptations',
    '3. Ubicación y Adaptaciones de Materiales',
    '3. Placement et Adaptations Matérielles',
  ],
  'Evitar carteiras ao lado da caixa de som ou com incidência solar direta. Permitir uso de pranchas de comunicação visual e pausas motoras a cada 20 minutos de lição.': [
    'Avoid desks next to speakers or in direct sunlight. Allow visual communication boards and short motor breaks every 20 minutes of coursework.',
    'Evitar pupitres junto a altavoces o con luz solar directa. Permitir tableros de comunicación visual y pausas motoras cada 20 minutos de clase.',
    'Éviter les bureaux proches des enceintes ou en plein soleil. Autoriser les tableaux de communication visuelle et des pauses motrices toutes les 20 minutes.',
  ],
  'Relatório de Acompanhamento Social e Suporte Familiar (CRAS / CREAS)': [
    'Social Follow-Up & Family Support Report (Social Services / CRAS-CREAS)',
    'Informe de Acompañamiento Social y Soporte Familiar (CRAS / CREAS)',
    'Rapport de Suivi Social et de Soutien Familial (Services Sociaux / CRAS-CREAS)',
  ],
  'Centro de Referência de Assistência Social (CRAS / CREAS) e Conselho Tutelar': [
    'Social Assistance Reference Center (CRAS / CREAS) & Child Welfare Council',
    'Centro de Referencia de Asistencia Social (CRAS / CREAS) y Protección de Menores',
    'Centre de Référence d’Aide Sociale (CRAS / CREAS) et Protection de l’Enfance',
  ],
  'Documentação da rotina de cuidado, sobrecarga da mãe e benefícios das tecnologias assistivas.': [
    'Documentation of caregiving routine, maternal caregiver burden, and assistive-technology benefits.',
    'Documentación de la rutina de cuidado, sobrecarga materna y beneficios de tecnologías de apoyo.',
    'Documentation de la routine de soin, de la charge de l’aidante et des bénéfices des technologies d’assistance.',
  ],
  'Sistema Único de Assistência Social (SUAS) • Estatuto da Criança e do Adolescente (ECA)': [
    'Unified Social Assistance System (SUAS) • Child & Adolescent Protection Statute (ECA)',
    'Sistema Único de Asistencia Social (SUAS) • Estatuto del Niño y Adolescente (ECA)',
    'Système Unifié d’Aide Sociale (SUAS) • Statut de l’Enfant et de l’Adolescent (ECA)',
  ],
  '1. Situação da Dinâmica Familiar e Cuidados': [
    '1. Family Dynamics & Caregiving Situation',
    '1. Situación de la Dinámica Familiar y Cuidados',
    '1. Dynamique Familiale et Organisation des Soins',
  ],
  'A mãe (Marina Mendonça) é a cuidadora exclusiva. Mantém adesão exemplar às atividades domiciliares através do Diário Sensorial Familiar, demonstrando dedicação integral ao desenvolvimento do menor.': [
    'The mother (Marina Mendonça) is the sole caregiver. She maintains exemplary adherence to home activities via the Family Sensory Diary, showing full dedication to the child’s development.',
    'La madre (Marina Mendonça) es la cuidadora exclusiva. Mantiene una adhesión ejemplar a las actividades en casa mediante el Diario Sensorial Familiar, demostrando dedicación integral.',
    'La mère (Marina Mendonça) est l’aidante exclusive. Elle maintient une adhésion exemplaire aux activités à domicile via le Journal Sensoriel Familial, témoignant d’un engagement total.',
  ],
  '2. Indicadores de Vulnerabilidade e Sobrecarga Materna': [
    '2. Vulnerability & Maternal Caregiver Burden Indicators',
    '2. Indicadores de Vulnerabilidad y Sobrecarga Materna',
    '2. Indicateurs de Vulnérabilité et de Charge Maternelle',
  ],
  'Identifica-se sobrecarga física e mental decorrente da demanda ininterrupta de atenção. As rotinas acústicas do Sonikra (especialmente o protocolo noturno de sono) reduziram as noites insones da família.': [
    'Physical and mental strain is identified due to continuous caregiving demands. Sonikra acoustic routines (especially the evening sleep protocol) have reduced sleepless nights for the family.',
    'Se identifica sobrecarga física y mental derivada de la atención ininterrumpida. Las rutinas acústicas de Sonikra (en especial el protocolo nocturno) redujeron las noches de insomnio familiar.',
    'Une surcharge physique et mentale est identifiée du fait d’une vigilance continue. Les routines acoustiques Sonikra (notamment le protocole nocturne) ont réduit les nuits sans sommeil de la famille.',
  ],
  '3. Encaminhamentos e Recomendações da Rede': [
    '3. Network Referrals & Recommendations',
    '3. Derivaciones y Recomendaciones de la Red',
    '3. Orientations et Recommandations du Réseau',
  ],
  'Recomenda-se inserção da genitora em grupos de acolhimento psicológico do CRAS e manutenção dos benefícios de transporte adaptado para comparecimento regular às terapias clínicas.': [
    'Referral of the mother to community psychological support groups and continued adapted-transport benefits are recommended to maintain regular clinical therapy attendance.',
    'Se recomienda incluir a la madre en grupos de apoyo psicológico comunitario y mantener el transporte adaptado para la asistencia regular a las terapias clínicas.',
    'L’orientation de la mère vers des groupes de soutien psychologique et le maintien du transport adapté sont recommandés pour garantir l’assiduité aux séances cliniques.',
  ],

  // ===========================================================================
  // 4. PDF EXPORT (clinicalPdfExport.ts)
  // ===========================================================================
  'RASCUNHO · GERADO COM APOIO DE IA - REQUER REVISÃO E ASSINATURA DO PROFISSIONAL RESPONSÁVEL': [
    'DRAFT · AI-ASSISTED - REQUIRES REVIEW AND SIGNATURE BY THE RESPONSIBLE CLINICIAN',
    'BORRADOR · GENERADO CON IA - REQUIERE REVISIÓN Y FIRMA DEL PROFESIONAL RESPONSABLE',
    'BROUILLON · ASSISTÉ PAR IA - NÉCESSITE RÉVISION ET SIGNATURE DU CLINICIEN RESPONSABLE',
  ],
  'SONIKRA · MUSICOTERAPIA NEUROLÓGICA (NMT)': [
    'SONIKRA · NEUROLOGIC MUSIC THERAPY (NMT)',
    'SONIKRA · MUSICOTERAPIA NEUROLÓGICA (NMT)',
    'SONIKRA · MUSICOTHÉRAPIE NEUROLOGIQUE (NMT)',
  ],
  'Centro Clínico de Neuroreabilitação · Telemetria em Tempo Real & Salvaguardas Acústicas (LGPD Art. 11)': [
    'Clinical Neurorehabilitation Center · Real-Time Telemetry & Acoustic Safeguards (LGPD Art. 11)',
    'Centro Clínico de Neurorrehabilitación · Telemetría en Tiempo Real y Salvaguardas Acústicas (LGPD Art. 11)',
    'Centre Clinique de Neurorééducation · Télémétrie en Temps Réel & Garanties Acoustiques (RGPD / LGPD Art. 11)',
  ],
  'RASCUNHO DE LAUDO DE AVALIAÇÃO NEUROMUSICAL (IA)': [
    'DRAFT NEUROMUSICAL ASSESSMENT REPORT (AI-ASSISTED)',
    'BORRADOR DE INFORME DE EVALUACIÓN NEUROMUSICAL (IA)',
    'BROUILLON DE RAPPORT D’ÉVALUATION NEUROMUSICALE (IA)',
  ],
  'PRONTUÁRIO CLÍNICO E LAUDO DE AVALIAÇÃO NEUROMUSICAL': [
    'CLINICAL RECORD & NEUROMUSICAL ASSESSMENT REPORT',
    'HISTORIAL CLÍNICO E INFORME DE EVALUACIÓN NEUROMUSICAL',
    'DOSSIER CLINIQUE ET RAPPORT D’ÉVALUATION NEUROMUSICALE',
  ],
  'Protocolos de Rhythmic Auditory Stimulation (RAS) & TIMP · Conformidade Ética e CIF-OMS': [
    'Rhythmic Auditory Stimulation (RAS) & TIMP Protocols · Ethical & WHO-ICF Compliance',
    'Protocolos de Estimulación Auditiva Rítmica (RAS) y TIMP · Conformidad Ética y CIF-OMS',
    'Protocoles de Stimulation Auditive Rythmique (RAS) & TIMP · Conformité Éthique et CIF-OMS',
  ],
  'SONIKRA · RASCUNHO DE LAUDO NMT (CONTINUAÇÃO)': [
    'SONIKRA · DRAFT NMT REPORT (CONTINUED)',
    'SONIKRA · BORRADOR DE INFORME NMT (CONTINUACIÓN)',
    'SONIKRA · BROUILLON DE RAPPORT NMT (SUITE)',
  ],
  'SONIKRA · PRONTUÁRIO CLÍNICO NMT (CONTINUAÇÃO)': [
    'SONIKRA · NMT CLINICAL RECORD (CONTINUED)',
    'SONIKRA · HISTORIAL CLÍNICO NMT (CONTINUACIÓN)',
    'SONIKRA · DOSSIER CLINIQUE NMT (SUITE)',
  ],
  'STATUS: GANHO SIGNIFICATIVO DE RESPOSTA MOTORA (SIGNIFICANT_GAIN)': [
    'STATUS: SIGNIFICANT MOTOR RESPONSE GAIN (SIGNIFICANT_GAIN)',
    'ESTADO: GANANCIA SIGNIFICATIVA DE RESPUESTA MOTORA (SIGNIFICANT_GAIN)',
    'STATUT : GAIN SIGNIFICATIF DE RÉPONSE MOTRICE (SIGNIFICANT_GAIN)',
  ],
  'Redução expressiva e consolidada da latência motora, com ganho consistente na sincronia auditivo-motora bilateral.': [
    'Significant, consolidated reduction in motor latency with consistent gain in bilateral auditory-motor synchrony.',
    'Reducción expresiva y consolidada de la latencia motora con ganancia constante en sincronía auditivo-motora bilateral.',
    'Réduction significative et consolidée de la latence motrice avec gain constant de synchronie auditivo-motrice bilatérale.',
  ],
  'STATUS: PROGRESSO CONSTANTE E ESTÁVEL (STEADY_PROGRESS)': [
    'STATUS: STEADY CLINICAL PROGRESS (STEADY_PROGRESS)',
    'ESTADO: PROGRESO CONSTANTE Y ESTABLE (STEADY_PROGRESS)',
    'STATUT : PROGRESSION CONSTANTE ET STABLE (STEADY_PROGRESS)',
  ],
  'Evolução clínica favorável com respostas neuromotoras progressivas sem sinais de saturação perceptiva.': [
    'Favorable clinical evolution with progressive neuromotor responses and no signs of perceptual saturation.',
    'Evolución clínica favorable con respuestas neuromotoras progresivas sin signos de saturación perceptiva.',
    'Évolution clinique favorable avec réponses neuromotrices progressives sans signe de saturation perceptive.',
  ],
  '1. Telemetria Quantitativa Consolidada & Resposta Motora': [
    '1. Consolidated Quantitative Telemetry & Motor Response',
    '1. Telemetría Cuantitativa Consolidada y Respuesta Motora',
    '1. Télémétrie Quantitative Consolidée & Réponse Motrice',
  ],
  'Evolução da Latência': ['Latency Evolution', 'Evolución de Latencia', 'Évolution de la Latence'],
  'Ganho neuromotor real': ['Real neuromotor gain', 'Ganancia neuromotora real', 'Gain neuromoteur réel'],
  'Análise Clínica da Curva de Latência Motora:': [
    'Clinical Analysis of Motor Latency Curve:',
    'Análisis Clínico de la Curva de Latencia Motora:',
    'Analyse Clinique de la Courbe de Latence Motrice :',
  ],
  '2. Análise Comportamental, Autorregulação & Fadiga Sensorial': [
    '2. Behavioral Analysis, Self-Regulation & Sensory Fatigue',
    '2. Análisis Conductual, Autorregulación y Fatiga Sensorial',
    '2. Analyse Comportementale, Autorégulation & Fatigue Sensorielle',
  ],
  'Ganhos de Autorregulação e Engajamento Positivo:': [
    'Self-Regulation Gains & Positive Engagement:',
    'Logros de Autorregulación y Compromiso Positivo:',
    'Gains d’Autorégulation et Engagement Positif :',
  ],
  '3. Prescrição Musical Dinâmica & Salvaguardas Acústicas': [
    '3. Dynamic Musical Prescription & Acoustic Safeguards',
    '3. Prescripción Musical Dinámica y Salvaguardas Acústicas',
    '3. Prescription Musicale Dynamique & Garanties Acoustiques',
  ],
  '4. Diretrizes e Orientações para a Família e Tutores': [
    '4. Guidelines & Guidance for Family and Caregivers',
    '4. Directrices y Orientaciones para Familia y Tutores',
    '4. Directives et Conseils pour la Famille et les Aidants',
  ],
  'Orientações Práticas para a Família e Cuidadores:': [
    'Practical Guidance for Family & Caregivers:',
    'Orientaciones Prácticas para Familia y Cuidadores:',
    'Conseils Pratiques pour la Famille et les Aidants :',
  ],
  '5. Parecer Oficial para Registro em Prontuário (PEP / TISS)': [
    '5. Official Assessment for Electronic Health Record (EHR / TISS)',
    '5. Concepto Oficial para Registro en Historial Clínico (PEP / TISS)',
    '5. Avis Officiel pour le Dossier Patient Électronique (DPI / TISS)',
  ],
  '6. Síntese de Evidências Clínicas (Qualitativa & Sensório-Motora)': [
    '6. Clinical Evidence Summary (Qualitative & Sensorimotor)',
    '6. Síntesis de Evidencias Clínicas (Cualitativa y Sensoriomotora)',
    '6. Synthèse des Preuves Cliniques (Qualitative & Sensorimotrice)',
  ],
  '7. Estrutura de Interoperabilidade Digital (TherapeuticTelemetryReport Schema)': [
    '7. Digital Interoperability Structure (TherapeuticTelemetryReport Schema)',
    '7. Estructura de Interoperabilidad Digital (TherapeuticTelemetryReport Schema)',
    '7. Structure d’Interopérabilité Numérique (TherapeuticTelemetryReport Schema)',
  ],
  'CERTIFICAÇÃO TÉCNICA CLÍNICA NMT': [
    'NMT CLINICAL TECHNICAL CERTIFICATION',
    'CERTIFICACIÓN TÉCNICA CLÍNICA NMT',
    'CERTIFICATION TECHNIQUE CLINIQUE NMT',
  ],
  'Diretriz 1: Linguagem afirmativa neurodivergente.': [
    'Guideline 1: Neurodiversity-affirming clinical language.',
    'Directriz 1: Lenguaje afirmativo neurodivergente.',
    'Directive 1 : Langage clinique affirmatif neurodivergent.',
  ],
  'Diretriz 2: Mapeamento precoce de fadiga sensorial.': [
    'Guideline 2: Early sensory-fatigue detection.',
    'Directriz 2: Detección temprana de fatiga sensorial.',
    'Directive 2 : Détection précoce de la fatigue sensorielle.',
  ],
  'Diretriz 3: Limiter digital de ref. <=65 dBA (volume real depende do aparelho e fone).': [
    'Guideline 3: Digital ref. limiter <=65 dBA (actual volume depends on device & headphones).',
    'Directriz 3: Limitador digital ref. <=65 dBA (el volumen real depende del dispositivo y auriculares).',
    'Directive 3 : Limiteur numérique réf. <=65 dBA (volume réel selon appareil et casque).',
  ],
  'Padrão Internacional: NMT-CBMT / WFMT': [
    'International Standard: NMT-CBMT / WFMT',
    'Estándar Internacional: NMT-CBMT / WFMT',
    'Standard International : NMT-CBMT / WFMT',
  ],
  'RASCUNHO - SEM ASSINATURA DEFINITIVA': [
    'DRAFT - NOT YET FINALLY SIGNED',
    'BORRADOR - SIN FIRMA DEFINITIVA',
    'BROUILLON - SANS SIGNATURE DÉFINITIVE',
  ],
  'Requer revisão e assinatura do profissional responsável': [
    'Requires review and signature by the responsible clinician',
    'Requiere revisión y firma del profesional responsable',
    'Nécessite la révision et la signature du professionnel responsable',
  ],
  'Nome / CRMT / Carimbo do Profissional': [
    'Clinician Name / License / Stamp',
    'Nombre / Registro / Sello del Profesional',
    'Nom / Enregistrement / Cachet du Professionnel',
  ],
  'RASCUNHO (Apoio de IA - requer revisão e assinatura profissional) · LGPD Art. 11 · Confidencial': [
    'DRAFT (AI-assisted - requires clinician review & signature) · LGPD Art. 11 · Confidential',
    'BORRADOR (Apoyo IA - requiere revisión y firma profesional) · LGPD Art. 11 · Confidencial',
    'BROUILLON (Assisté IA - révision et signature requises) · RGPD / LGPD Art. 11 · Confidentiel',
  ],
  'Sonikra Clínica · Gerado com apoio de IA e revisado pelo profissional · LGPD Art. 11 · Confidencial': [
    'Sonikra Clinic · AI-assisted & clinician-reviewed · LGPD Art. 11 · Confidential',
    'Sonikra Clínica · Generado con IA y revisado por el profesional · LGPD Art. 11 · Confidencial',
    'Sonikra Clinique · Assisté par IA et révisé par le clinicien · RGPD / LGPD Art. 11 · Confidentiel',
  ],

  // ===========================================================================
  // 5. PORTAL DA FAMÍLIA, PRADO SENSORIAL, NEUROAVALIAÇÃO, ESCOLA, PESQUISA & GESTÃO
  // ===========================================================================
  'Sincronização com o Relógio Biológico': [
    'Biological Clock Synchronization',
    'Sincronización con el Reloj Biológico',
    'Synchronisation avec l’Horloge Biologique',
  ],
  'A modulação acústica se adapta automaticamente ao momento do dia do Lucas, facilitando o despertar, a concentração escolar ou o relaxamento para o sono.': [
    'Acoustic modulation adapts automatically to Lucas’s time of day, supporting waking up, school focus, or bedtime relaxation.',
    'La modulación acústica se adapta automáticamente al momento del día de Lucas, facilitando el despertar, la concentración escolar o la relajación para dormir.',
    'La modulation acoustique s’adapte automatiquement au moment de la journée de Lucas, facilitant le réveil, la concentration scolaire ou la détente avant le sommeil.',
  ],
  '💡 Dicas de Co-regulação para a Família:': [
    '💡 Family Co-Regulation Tips:',
    '💡 Consejos de Corregulación para la Familia:',
    '💡 Conseils de Co-régulation pour la Famille :',
  ],
  'Tablet Musical Sensorial (Modo Criança)': [
    'Sensory Musical Tablet (Child Mode)',
    'Tableta Musical Sensorial (Modo Niño)',
    'Tablette Musicale Sensorielle (Mode Enfant)',
  ],
  'Ambiente sem distrações com botões táteis grandes calibrados em ≤65 dBA.': [
    'Distraction-free environment with large tactile buttons calibrated at ≤65 dBA.',
    'Entorno sin distracciones con botones táctiles grandes calibrados en ≤65 dBA.',
    'Environnement sans distraction avec grands boutons tactiles calibrés à ≤65 dBA.',
  ],
  'Biblioteca de Momentos Críticos (SOS)': [
    'Critical Moments Library (SOS)',
    'Biblioteca de Momentos Críticos (SOS)',
    'Bibliothèque des Moments Critiques (SOS)',
  ],
  'Guia Rápido de Desescalada Sensorial': [
    'Quick Sensory De-Escalation Guide',
    'Guía Rápida de Desescalada Sensorial',
    'Guide Rapide de Désescalade Sensorielle',
  ],
  'Em momentos difíceis de sobrecarga ou transição, você não precisa pensar em músicas. Escolha a situação abaixo e siga o passo a passo com áudio acolhedor.': [
    'During difficult overload or transition moments, you don’t need to search for music. Choose the situation below and follow step-by-step calming audio.',
    'En momentos difíciles de sobrecarga o transición, no necesita buscar música. Elija la situación abajo y siga el paso a paso con audio acogedor.',
    'Lors des moments difficiles de surcharge ou de transition, inutile de chercher une musique. Choisissez la situation ci-dessous et suivez le guide audio apaisant.',
  ],
  'Registro Rápido do Dia': ['Quick Daily Log', 'Registro Rápido del Día', 'Journal Rapide du Jour'],
  'Como foi a interação musical com o Lucas hoje?': [
    'How was today’s musical interaction with Lucas?',
    '¿Cómo fue la interacción musical con Lucas hoy?',
    'Comment s’est passée l’interaction musicale avec Lucas aujourd’hui ?',
  ],
  '1. Humor e Disposição:': ['1. Mood & Disposition:', '1. Ánimo y Disposición:', '1. Humeur et Disposition :'],
  '2. Nível de Apoio Físico/Verbal:': [
    '2. Physical/Verbal Support Level:',
    '2. Nivel de Apoyo Físico/Verbal:',
    '2. Niveau de Soutien Physique/Verbal :',
  ],
  '3. Observação do Cuidador:': ['3. Caregiver Note:', '3. Observación del Cuidador:', '3. Observation de l’Aidant :'],
  'Padrões Detectados Automaticamente pela IA': [
    'Patterns Automatically Detected by AI',
    'Patrones Detectados Automáticamente por la IA',
    'Tendances Détectées Automatiquement par l’IA',
  ],
  'Últimas 3 semanas': ['Last 3 weeks', 'Últimas 3 semanas', '3 dernières semaines'],
  'Relatório Mensal do Lucas': ['Lucas’s Monthly Report', 'Informe Mensual de Lucas', 'Rapport Mensuel de Lucas'],
  'Preparado com afeto pela Dra. Beatriz Santos (CRMT 0482)': [
    'Prepared with care by Dr. Beatriz Santos (CRMT 0482)',
    'Preparado con afecto por la Dra. Beatriz Santos (CRMT 0482)',
    'Préparé avec attention par la Dre Beatriz Santos (CRMT 0482)',
  ],
  'Imprimir / Salvar PDF': ['Print / Save PDF', 'Imprimir / Guardar PDF', 'Imprimer / Enregistrer PDF'],
  'no mês inteiro': ['across the entire month', 'en todo el mes', 'sur tout le mois'],
  'Mensagem da Dra. Beatriz Santos para a Família:': [
    'Message from Dr. Beatriz Santos to the Family:',
    'Mensaje de la Dra. Beatriz Santos para la Familia:',
    'Message de la Dre Beatriz Santos à la Famille :',
  ],
  'Abrir o Tablet Musical em tela inteira para o Lucas': [
    'Open the Musical Tablet full screen for Lucas',
    'Abrir la Tableta Musical en pantalla completa para Lucas',
    'Ouvrir la Tablette Musicale en plein écran pour Lucas',
  ],
  'Tons Rápidos:': ['Quick Tones:', 'Tonos Rápidos:', 'Sons Rapides :'],
  'Santuário (5)': ['Sanctuary (5)', 'Santuario (5)', 'Sanctuaire (5)'],
  'Sua Vez de Tocar': ['Your Turn to Play', 'Tu Turno de Tocar', 'À Toi de Jouer'],
  'Não existem notas erradas.': ['There are no wrong notes.', 'No existen notas equivocadas.', 'Il n’y a aucune fausse note.'],
  'Farmacologia Acústica NMT • 30 Estilos Terapêuticos': [
    'NMT Acoustic Pharmacology • 30 Therapeutic Styles',
    'Farmacología Acústica NMT • 30 Estilos Terapéuticos',
    'Pharmacologie Acoustique NMT • 30 Styles Thérapeutiques',
  ],
  'Catálogo de Tons & Estilos Musicais': [
    'Therapeutic Tones & Musical Styles Catalog',
    'Catálogo de Tonos y Estilos Musicales',
    'Catalogue des Timbres & Styles Musicaux',
  ],
  '30 instrumentos e timbres sintetizados em tempo real via Web Audio API. Cada tom conta com afinação consonantal estrita, envelopes anti-sobressalto e corte seguro de agudos (≤4.2 kHz) para pacientes neurodivergentes.': [
    '30 instruments and timbres synthesized in real time via Web Audio API. Every tone uses strict consonant tuning, anti-startle envelopes, and a safe high-frequency cutoff (≤4.2 kHz) for neurodivergent learners.',
    '30 instrumentos y timbres sintetizados en tiempo real mediante Web Audio API. Cada tono cuenta con afinación consonante estricta, envolventes antisobresalto y corte seguro de agudos (≤4.2 kHz).',
    '30 instruments et timbres synthétisés en temps réel via Web Audio API. Chaque timbre offre un accordage consonant strict, des enveloppes anti-sursaut et une coupure des aigus (≤4,2 kHz).',
  ],
  'Benefício NMT:': ['NMT Benefit:', 'Beneficio NMT:', 'Bénéfice NMT :'],
  'Indicação:': ['Indication:', 'Indicación:', 'Indication :'],
  'Guia Farmacológico Acústico': [
    'Acoustic Pharmacology Guide',
    'Guía de Farmacología Acústica',
    'Guide de Pharmacologie Acoustique',
  ],
  'Catálogo Clínico dos 20 Sons Terapêuticos': [
    'Clinical Catalog of 20 Therapeutic Sounds',
    'Catálogo Clínico de los 20 Sonidos Terapéuticos',
    'Catalogue Clinique des 20 Sons Thérapeutiques',
  ],
  'Cada som foi modelado acusticamente com envelopes anti-sobressalto (>30ms attack), corte seguro de agudos (<4.2 kHz) e consonância harmônica estrita para segurança neuroceptiva.': [
    'Each sound is acoustically modeled with anti-startle envelopes (>30ms attack), safe high-frequency cutoff (<4.2 kHz), and strict harmonic consonance for neuroceptive safety.',
    'Cada sonido ha sido modelado con envolventes antisobresalto (ataque >30ms), corte seguro de agudos (<4.2 kHz) y consonancia armónica estricta para seguridad neuroceptiva.',
    'Chaque son est modélisé avec des enveloppes anti-sursaut (attaque >30ms), une coupure sûre des aigus (<4,2 kHz) et une consonance harmonique stricte pour la sécurité neuroceptive.',
  ],
  'Clique para alternar entre os 30 tons terapêuticos': [
    'Click to switch among the 30 therapeutic tones',
    'Haga clic para alternar entre los 30 tonos terapéuticos',
    'Cliquez pour choisir parmi les 30 timbres thérapeutiques',
  ],
  'Catálogo dos 30 Tons Terapêuticos': [
    'Catalog of 30 Therapeutic Tones',
    'Catálogo de los 30 Tonos Terapéuticos',
    'Catalogue des 30 Timbres Thérapeutiques',
  ],
  'Prancha de Comunicação Visual Aumentativa e Alternativa (CAA)': [
    'Augmentative & Alternative Visual Communication Board (AAC)',
    'Tablero de Comunicación Visual Aumentativa y Alternativa (CAA)',
    'Tableau de Communication Visuelle Augmentative et Alternative (CAA)',
  ],
  'Momento de Respiração & Acolhimento': [
    'Breathing & Calming Moment',
    'Momento de Respiración y Calma',
    'Moment de Respiration & Apaisement',
  ],
  'Diminua o ritmo. Sem sons fortes, sem telas piscando. Apenas sincronize a sua respiração com o círculo suave abaixo.': [
    'Slow down. No loud sounds, no flashing screens. Simply match your breathing to the gentle circle below.',
    'Baje el ritmo. Sin sonidos fuertes ni pantallas parpadeantes. Solo sincronice su respiración con el círculo suave.',
    'Ralentissez. Sans sons forts ni écrans clignotants. Synchronisez simplement votre respiration avec le cercle doux ci-dessous.',
  ],
  '14 Dias Seguidos • Broto em floração': [
    '14-Day Streak • Blooming Sprout',
    '14 Días Seguidos • Brote en floración',
    '14 Jours de Suite • Pousse en floraison',
  ],
  'Você tocou por 8 minutos hoje!': [
    'You played for 8 minutes today!',
    '¡Tocaste durante 8 minutos hoy!',
    'Tu as joué pendant 8 minutes aujourd’hui !',
  ],
  'Parabéns! Sua constância musical está florescendo.': [
    'Well done! Your musical consistency is blossoming.',
    '¡Felicidades! Tu constancia musical está floreciendo.',
    'Bravo ! Ta régularité musicale est en pleine floraison.',
  ],
  'Toque para expressar sentimentos ou necessidades com som e feedback.': [
    'Tap to express feelings or needs with gentle sound and feedback.',
    'Toca para expresar sentimientos o necesidades con sonido y respuesta.',
    'Touche pour exprimer des émotions ou des besoins avec un son doux.',
  ],
  'Celebrar conquista com som de sino': [
    'Celebrate achievement with bell chime',
    'Celebrar logro con sonido de campana',
    'Célébrer la réussite avec un carillon',
  ],
  'Escolher Tom Terapêutico': ['Choose Therapeutic Tone', 'Elegir Tono Terapéutico', 'Choisir un Timbre Thérapeutique'],
  'Nenhum tom encontrado para esta busca.': [
    'No tones found for this search.',
    'No se encontraron tonos para esta búsqueda.',
    'Aucun timbre trouvé pour cette recherche.',
  ],
  'Abrir Catálogo Completo →': ['Open Full Catalog →', 'Abrir Catálogo Completo →', 'Ouvrir le Catalogue Complet →'],
  'Fechar seletor de tons': ['Close tone selector', 'Cerrar selector de tonos', 'Fermer le sélecteur de timbres'],
  'Filtrar por estilo, instrumento ou indicação...': [
    'Filter by style, instrument, or clinical indication...',
    'Filtrar por estilo, instrumento o indicación...',
    'Filtrer par style, instrument ou indication...',
  ],
  'a) Entrainment Rítmico (RAS - Thaut et al.)': [
    'a) Rhythmic Entrainment (RAS - Thaut et al.)',
    'a) Entrainment Rítmico (RAS - Thaut et al.)',
    'a) Entraînement Rythmique (RAS - Thaut et al.)',
  ],
  'b) Discriminação Tonal Funcional': [
    'b) Functional Tonal Discrimination',
    'b) Discriminación Tonal Funcional',
    'b) Discrimination Tonale Fonctionnelle',
  ],
  'c) Índice de Regulação Emocional (IREM)': [
    'c) Emotional Regulation Index (IREM)',
    'c) Índice de Regulación Emocional (IREM)',
    'c) Indice de Régulation Émotionnelle (IREM)',
  ],
  'Ensaio Clínico de Toques': ['Clinical Tap Trial', 'Ensayo Clínico de Toques', 'Essai Clinique de Touches'],
  'Sincronização Sensório-Motora': [
    'Sensorimotor Synchronization',
    'Sincronización Sensoriomotora',
    'Synchronisation Sensorimotrice',
  ],
  'Mede a capacidade de antecipação e sincronização com o metrônomo auditivo (Thaut et al., 2014).': [
    'Measures anticipation and synchronization accuracy with the auditory metronome (Thaut et al., 2014).',
    'Mide la capacidad de anticipación y sincronización con el metrónomo auditivo (Thaut et al., 2014).',
    'Mesure la capacité d’anticipation et de synchronisation avec le métronome auditif (Thaut et al., 2014).',
  ],
  'Índice Parcial de Sincronização': [
    'Partial Synchronization Index',
    'Índice Parcial de Sincronización',
    'Indice Partiel de Synchronisation',
  ],
  'Iniciar Sequência de 20 Toques': [
    'Start 20-Tap Sequence',
    'Iniciar Secuencia de 20 Toques',
    'Démarrer la Séquence de 20 Touches',
  ],
  'Relatório de Eficácia do Entrainment Rítmico (RAS)': [
    'Rhythmic Entrainment (RAS) Efficacy Report',
    'Informe de Eficacia del Entrainment Rítmico (RAS)',
    'Rapport d’Efficacité de l’Entraînement Rythmique (RAS)',
  ],
  'Parecer Científico do Entrainment': [
    'Scientific Entrainment Summary',
    'Concepto Científico del Entrainment',
    'Avis Scientifique sur l’Entraînement',
  ],
  'Base Teórica: Thaut, M. H., et al. (2014). Rhythmic Auditory Stimulation.': [
    'Theoretical Basis: Thaut, M. H., et al. (2014). Rhythmic Auditory Stimulation.',
    'Base Teórica: Thaut, M. H., et al. (2014). Rhythmic Auditory Stimulation.',
    'Base Théorique : Thaut, M. H., et al. (2014). Rhythmic Auditory Stimulation.',
  ],
  'Comparação de Pares Sonoros': [
    'Sound-Pair Comparison',
    'Comparación de Pares Sonoros',
    'Comparaison de Paires Sonores',
  ],
  'Avalia a capacidade cortical de discriminação de frequência e micro-deslocamento (relevante em TEA e DPAC).': [
    'Assesses cortical frequency-discrimination and micro-shift acuity (relevant in ASD and APD).',
    'Evalúa la capacidad cortical de discriminación de frecuencia y microdesplazamiento (relevante en TEA y TPAC).',
    'Évalue la capacité corticale de discrimination fréquentielle et de micro-décalage (pertinente dans le TSA et le TPA).',
  ],
  'Sons São IGUAS': ['Sounds Are EQUAL', 'Los Sonidos Son IGUALES', 'Les Sons Sont IDENTIQUES'],
  'Sons São IGUAIS': ['Sounds Are EQUAL', 'Los Sonidos Son IGUALES', 'Les Sons Sont IDENTIQUES'],
  'Sons São DIFERENTES': ['Sounds Are DIFFERENT', 'Los Sonidos Son DIFERENTES', 'Les Sons Sont DIFFÉRENTS'],
  'Diferença do item atual:': ['Current item difference:', 'Diferencia del ítem actual:', 'Différence de l’item actuel :'],
  'Resultado da Discriminação Tonal Central': [
    'Central Tonal Discrimination Result',
    'Resultado de Discriminación Tonal Central',
    'Résultat de Discrimination Tonale Centrale',
  ],
  'Classificação:': ['Classification:', 'Clasificación:', 'Classification :'],
  '• Limiar Mínimo:': ['• Minimum Threshold:', '• Umbral Mínimo:', '• Seuil Minimal :'],
  'Interpretação Neuroacústica:': [
    'Neuroacoustic Interpretation:',
    'Interpretación Neuroacústica:',
    'Interprétation Neuroacoustique :',
  ],
  'A capacidade de distinguir intervalos tão reduzidos quanto 25 cents indica integridade do córtex auditivo primário (área de Heschl), sugerindo que a hipersensibilidade observada é de ordem talâmica ou límbica (afetiva/reativa) e não déficit de acuidade mecano-coclear.': [
    'Distinguishing intervals as narrow as 25 cents indicates primary auditory cortex integrity (Heschl’s gyrus), suggesting observed hypersensitivity is thalamic/limbic (affective/reactive) rather than a cochlear acuity deficit.',
    'Distinguir intervalos de 25 cents indica integridad de la corteza auditiva primaria (área de Heschl), sugiriendo hipersensibilidad talámica o límbica y no déficit coclear.',
    'Distinguer des intervalles de 25 cents indique l’intégrité du cortex auditif primaire (gyrus de Heschl), suggérant une hypersensibilité thalamique ou limbique plutôt qu’un déficit cochléaire.',
  ],
  'Avaliação não substitui audiometria tonal liminar médica': [
    'This assessment does not replace medical pure-tone audiometry',
    'Esta evaluación no sustituye la audiometría tonal médica',
    'Cette évaluation ne remplace pas une audiométrie tonale médicale',
  ],
  'Índice derivado do cruzamento entre humor pré/pós relatado pelo cuidador + estabilidade vagal + tempo de foco autônomo': [
    'Index derived from caregiver-reported pre/post mood + vagal stability + autonomous focus duration',
    'Índice derivado del cruce entre ánimo pre/post del cuidador + estabilidad vagal + tiempo de enfoque autónomo',
    'Indice issu du croisement entre humeur pré/post rapportée par l’aidant + stabilité vagale + durée de concentration autonome',
  ],
  'Regulação consolidada e estável': [
    'Consolidated, stable regulation',
    'Regulación consolidada y estable',
    'Régulation consolidée et stable',
  ],
  'Ganho Médio de Humor': ['Average Mood Gain', 'Ganancia Media de Ánimo', 'Gain Moyen d’Humeur'],
  'Transição de "Agitado" para "Sereno/Participativo"': [
    'Shift from "Agitated" to "Calm/Engaged"',
    'Transición de "Agitado" a "Sereno/Participativo"',
    'Transition de « Agité » vers « Serein/Participatif »',
  ],
  'Aderência Semanal Acumulada': [
    'Cumulative Weekly Adherence',
    'Adherencia Semanal Acumulada',
    'Adhésion Hebdomadaire Cumulée',
  ],
  '98% da meta clínica prescrita': [
    '98% of prescribed clinical target',
    '98% de la meta clínica prescrita',
    '98 % de l’objectif clinique prescrit',
  ],
  'Módulo Escolar & APAE': ['School & Special-Ed Module', 'Módulo Escolar y Educación Especial', 'Module Scolaire & Spécialisé'],
  'Educação Especial Inclusiva': [
    'Inclusive Special Education',
    'Educación Especial Inclusiva',
    'Éducation Spécialisée Inclusive',
  ],
  'Ponte clínica-pedagógica para mediadores, professores de AEE e coordenações institucionais.': [
    'Clinical-educational bridge for support aides, special-ed teachers, and school coordinators.',
    'Puente clínico-pedagógico para mediadores, docentes de AEE y coordinaciones institucionales.',
    'Passerelle clinico-pédagogique pour accompagnants, enseignants spécialisés et coordinateurs.',
  ],
  'Consentimento dos Pais Ativo (LGPD Art. 14)': [
    'Active Parental Consent (LGPD Art. 14)',
    'Consentimiento Parental Activo (LGPD Art. 14)',
    'Consentement Parental Actif (LGPD Art. 14)',
  ],
  'Evitar frequências >4.5kHz': ['Avoid frequencies >4.5 kHz', 'Evitar frecuencias >4.5 kHz', 'Éviter les fréquences >4,5 kHz'],
  'Biblioteca de Trilhas Acústicas para a Sala de Aula': [
    'Classroom Acoustic Track Library',
    'Biblioteca de Pistas Acústicas para el Aula',
    'Bibliothèque de Pistes Acoustiques pour la Classe',
  ],
  'Reproduza diretamente no computador da sala ou nos fones de ouvido do aluno.': [
    'Play directly on the classroom computer or through the student’s headphones.',
    'Reproduzca directamente en el equipo del aula o en los auriculares del alumno.',
    'Lancez directement sur l’ordinateur de la classe ou dans le casque de l’élève.',
  ],
  'Visão Geral Anonimizada da População': [
    'Anonymized Cohort Overview',
    'Visión General Anonimizada de la Población',
    'Vue d’Ensemble Anonymisée de la Cohorte',
  ],
  'Diagnósticos Atendidos:': ['Diagnoses Served:', 'Diagnósticos Atendidos:', 'Diagnostics Accompagnés :'],
  'Média geral de resposta ao estímulo sonoro de 460ms para 362ms (-21.3%)': [
    'Overall mean response to acoustic stimulus improved from 460ms to 362ms (-21.3%)',
    'Media general de respuesta al estímulo sonoro de 460ms a 362ms (-21.3%)',
    'Réponse moyenne globale au stimulus sonore passée de 460 ms à 362 ms (-21,3 %)',
  ],
  'Módulo de Pesquisa & Bioética': [
    'Research & Bioethics Module',
    'Módulo de Investigación y Bioética',
    'Module Recherche & Bioéthique',
  ],
  'Dataset pioneiro de resposta neuromotora à música em TEA e condições do neurodesenvolvimento.': [
    'Pioneering dataset of neuromotor response to music in ASD and neurodevelopmental conditions.',
    'Dataset pionero de respuesta neuromotora a la música en TEA y condiciones del neurodesarrollo.',
    'Jeu de données pionnier de réponse neuromotrice à la musique dans le TSA et le neurodéveloppement.',
  ],
  'Dataset Multicêntrico de Resposta Neuromotora (Sonikra Coorte BR)': [
    'Multicenter Neuromotor Response Dataset (Sonikra Cohort BR)',
    'Dataset Multicéntrico de Respuesta Neuromotora (Cohorte Sonikra BR)',
    'Jeu de Données Multicentrique de Réponse Neuromotrice (Cohorte Sonikra BR)',
  ],
  'Padrões acústicos calibrados (BPM, timbres, harmônicos) correlacionados com latência motora e sincronização RAS.': [
    'Calibrated acoustic patterns (BPM, timbres, harmonics) correlated with motor latency and RAS synchronization.',
    'Patrones acústicos calibrados (BPM, timbres, armónicos) correlacionados con latencia motora y sincronización RAS.',
    'Modèles acoustiques calibrés (BPM, timbres, harmoniques) corrélés à la latence motrice et à la synchronisation RAS.',
  ],
  'Interoperabilidade Médica Internacional': [
    'International Medical Interoperability',
    'Interoperabilidad Médica Internacional',
    'Interopérabilité Médicale Internationale',
  ],
  'Exportador Padrão FHIR R4 & REDCap CSV': [
    'Standard FHIR R4 & REDCap CSV Exporter',
    'Exportador Estándar FHIR R4 y REDCap CSV',
    'Exportateur Standard FHIR R4 & REDCap CSV',
  ],
  'Gere bundles compatíveis com sistemas hospitalares, OpenClinica e REDCap universitário.': [
    'Generate bundles compatible with hospital EHRs, OpenClinica, and academic REDCap.',
    'Genere paquetes compatibles con sistemas hospitalarios, OpenClinica y REDCap universitario.',
    'Générez des lots compatibles avec les DPI hospitaliers, OpenClinica et REDCap universitaire.',
  ],
  'Comitê de Ética em Pesquisa (CEP / CONEP • Resolução CNS 466/12)': [
    'Research Ethics Committee (IRB / CEP-CONEP • CNS Resolution 466/12)',
    'Comité de Ética en Investigación (CEP / CONEP • Resolución CNS 466/12)',
    'Comité d’Éthique de la Recherche (CEP / CONEP • Résolution CNS 466/12)',
  ],
  'Assinatura Digital Válida': ['Valid Digital Signature', 'Firma Digital Válida', 'Signature Numérique Valide'],
  'Garantia de Anonimização (LGPD Art. 11 e Art. 13):': [
    'Anonymization Guarantee (LGPD Art. 11 & Art. 13):',
    'Garantía de Anonimización (LGPD Art. 11 y Art. 13):',
    'Garantie d’Anonymisation (RGPD / LGPD Art. 11 & 13) :',
  ],
  'Todos os dados coletados pelo ecossistema Sonikra são convertidos em identificadores pseudonimizados por algoritmo irreversível (SHA-256). Nenhum nome completo, documento, endereço ou dado diretamente identificável é compartilhado com a base científica pública ou parceiros acadêmicos.': [
    'All data collected by the Sonikra ecosystem is converted into pseudonymized identifiers via an irreversible algorithm (SHA-256). No full name, ID document, address, or direct PII is ever shared with public scientific datasets or academic partners.',
    'Todos los datos recopilados por Sonikra se convierten en identificadores seudonimizados mediante un algoritmo irreversible (SHA-256). Ningún nombre, documento o dato identificable se comparte con bases científicas.',
    'Toutes les données collectées par Sonikra sont pseudonymisées par un algorithme irréversible (SHA-256). Aucun nom complet, document ou donnée directement identifiable n’est partagé avec la recherche.',
  ],
  'Direito de Revogação:': ['Right to Revoke:', 'Derecho de Revocación:', 'Droit de Révocation :'],
  'O responsável legal poderá solicitar a qualquer momento a exclusão de seus registros do banco de pesquisa, sem qualquer prejuízo ao atendimento clínico continuado do paciente na instituição.': [
    'The legal guardian may request deletion of records from the research database at any time, with zero impact on the patient’s ongoing clinical care.',
    'El responsable legal puede solicitar en cualquier momento la eliminación de sus registros de la base de investigación, sin perjuicio alguno para la atención clínica continua.',
    'Le représentant légal peut demander à tout moment la suppression des dossiers de la base de recherche, sans aucun impact sur la continuité des soins cliniques.',
  ],
  'Módulo Administrativo & Clínico': [
    'Administrative & Clinical Module',
    'Módulo Administrativo y Clínico',
    'Module Administratif & Clinique',
  ],
  'Cadastre e gerencie alunos/pacientes, tutores familiares e instituições parceiras com suporte a importação e exportação de dados.': [
    'Register and manage students/patients, family caregivers, and partner institutions with data import and export.',
    'Registre y gestione alumnos/pacientes, tutores familiares e instituciones asociadas con importación y exportación de datos.',
    'Enregistrez et gérez élèves/patients, aidants familiaux et établissements partenaires avec import et export de données.',
  ],
  'Cadastrar novo Tutor, Mãe, Pai ou Responsável Legal': [
    'Register new Caregiver, Mother, Father, or Legal Guardian',
    'Registrar nuevo Tutor, Madre, Padre o Responsable Legal',
    'Enregistrer un nouvel Aidant, Parent ou Tuteur Légal',
  ],
  'Cadastrar nova Instituição Parceira, Escola ou APAE': [
    'Register new Partner Institution, School, or Special-Ed Center',
    'Registrar nueva Institución Asociada, Escuela o Centro Especial',
    'Enregistrer un nouvel Établissement Partenaire ou École Spécialisée',
  ],
  'Baixar planilha modelo de exemplo para preenchimento': [
    'Download sample template spreadsheet',
    'Descargar hoja de cálculo modelo de ejemplo',
    'Télécharger le modèle de tableur d’exemple',
  ],
  'Exportar registros filtrados para .CSV (Excel)': [
    'Export filtered records to .CSV (Excel)',
    'Exportar registros filtrados a .CSV (Excel)',
    'Exporter les dossiers filtrés en .CSV (Excel)',
  ],
  'Exportar registros para formato .XLS do Excel': [
    'Export records to Excel .XLS format',
    'Exportar registros a formato .XLS de Excel',
    'Exporter les dossiers au format Excel .XLS',
  ],
  'Preencha os dados estruturados com validação automática': [
    'Fill in structured fields with automatic validation',
    'Complete los datos estructurados con validación automática',
    'Renseignez les données structurées avec validation automatique',
  ],
  'Diagnóstico / Condição NMT *': [
    'Diagnosis / NMT Condition *',
    'Diagnóstico / Condición NMT *',
    'Diagnostic / Condition NMT *',
  ],
  'Tutor ou Familiar Responsável': [
    'Caregiver or Responsible Family Member',
    'Tutor o Familiar Responsable',
    'Aidant ou Membre de la Famille Responsable',
  ],
  'Instituição Vinculada': ['Linked Institution', 'Institución Vinculada', 'Établissement Rattaché'],
  'Status Clínico': ['Clinical Status', 'Estado Clínico', 'Statut Clinique'],
  'Em Avaliação': ['Under Evaluation', 'En Evaluación', 'En Évaluation'],
  'Observações Clínicas e Hipersensibilidades Sonoras': [
    'Clinical Notes & Auditory Hypersensitivities',
    'Observaciones Clínicas e Hipersensibilidades Sonoras',
    'Notes Cliniques et Hypersensibilités Sonores',
  ],
  'Nome do Tutor / Cuidador *': ['Caregiver / Guardian Name *', 'Nombre del Tutor / Cuidador *', 'Nom de l’Aidant / Tuteur *'],
  'Parentesco / Relação': ['Relationship', 'Parentesco / Relación', 'Lien de Parenté'],
  'Mãe': ['Mother', 'Madre', 'Mère'],
  'Avó / Avô': ['Grandparent', 'Abuela / Abuelo', 'Grand-parent'],
  'Irmão / Irmã': ['Sibling', 'Hermano / Hermana', 'Frère / Sœur'],
  'Cuidador(a) Profissional': ['Professional Caregiver', 'Cuidador(a) Profesional', 'Aidant(e) Professionnel(le)'],
  'Outro Responsável Legal': ['Other Legal Guardian', 'Otro Responsable Legal', 'Autre Représentant Légal'],
  'Endereço': ['Address', 'Dirección', 'Adresse'],
  'Razão Social *': ['Legal Corporate Name *', 'Razón Social *', 'Raison Sociale *'],
  'Tipo de Instituição': ['Institution Type', 'Tipo de Institución', 'Type d’Établissement'],
  'Clínica': ['Clinic', 'Clínica', 'Clinique'],
  'Consultório': ['Private Practice', 'Consultorio', 'Cabinet'],
  'Responsável Técnico ou Contato': [
    'Technical Lead or Contact',
    'Responsable Técnico o Contacto',
    'Responsable Technique ou Contact',
  ],
  'Serviço Contratado': ['Contracted Service', 'Servicio Contratado', 'Service Souscrit'],
  'Salvar Cadastro': ['Save Record', 'Guardar Registro', 'Enregistrer le Dossier'],
  'Ex.: TEA Nível 2 / Paralisia Cerebral': [
    'e.g., Level 2 ASD / Cerebral Palsy',
    'Ej.: TEA Nivel 2 / Parálisis Cerebral',
    'Ex. : TSA Niveau 2 / Paralysie Cérébrale',
  ],
  'Ex.: Mariana Vasconcelos (Mãe)': [
    'e.g., Mariana Vasconcelos (Mother)',
    'Ej.: Mariana Vasconcelos (Madre)',
    'Ex. : Mariana Vasconcelos (Mère)',
  ],
  'contato@familia.com': ['contact@family.com', 'contacto@familia.com', 'contact@famille.fr'],
  'Ex.: Clínica Sonikra / APAE': [
    'e.g., Sonikra Clinic / Special-Ed Center',
    'Ej.: Clínica Sonikra / Escuela Especial',
    'Ex. : Clinique Sonikra / Centre Spécialisé',
  ],
  'Rua, número, complemento e bairro': [
    'Street, number, suite, and district',
    'Calle, número, departamento y barrio',
    'Rue, numéro, complément et quartier',
  ],
  'Timbres indicados, aversões auditivas, metas da semana...': [
    'Recommended timbres, auditory aversions, weekly goals...',
    'Timbres indicados, aversiones auditivas, metas de la semana...',
    'Timbres recommandés, aversions auditives, objectifs de la semaine...',
  ],
  'Logradouro, número': ['Street, number', 'Calle, número', 'Rue, numéro'],
  'Clínica Exemplo Ltda': ['Example Clinic LLC', 'Clínica Ejemplo Ltda', 'Clinique Exemple SAS'],
  'Clínica Exemplo': ['Example Clinic', 'Clínica Ejemplo', 'Clinique Exemple'],
  'contato@instituicao.org.br': [
    'contact@institution.org',
    'contacto@institucion.org',
    'contact@etablissement.org',
  ],
  'Logradouro, número, conjunto': ['Street, number, suite', 'Calle, número, oficina', 'Rue, numéro, bureau'],
  'Nenhum aluno ou paciente encontrado com os filtros atuais.': [
    'No students or patients found with the current filters.',
    'No se encontraron alumnos ni pacientes con los filtros actuales.',
    'Aucun élève ou patient trouvé avec les filtres actuels.',
  ],
  'Diagnóstico / Demanda NMT:': ['Diagnosis / NMT Need:', 'Diagnóstico / Demanda NMT:', 'Diagnostic / Besoin NMT :'],
  'Nenhum tutor encontrado com os filtros atuais.': [
    'No caregivers found with the current filters.',
    'No se encontraron tutores con los filtros actuales.',
    'Aucun aidant trouvé avec les filtres actuels.',
  ],
  'Nenhuma instituição encontrada com os filtros atuais.': [
    'No institutions found with the current filters.',
    'No se encontraron instituciones con los filtros actuales.',
    'Aucun établissement trouvé avec les filtres actuels.',
  ],
  'Serviço Contratado:': ['Contracted Service:', 'Servicio Contratado:', 'Service Souscrit :'],
  'Editar instituição': ['Edit institution', 'Editar institución', 'Modifier l’établissement'],
  'Excluir instituição': ['Delete institution', 'Eliminar institución', 'Supprimer l’établissement'],
};

/**
 * Regras regex completas para frases dinâmicas com números, nomes ou variáveis.
 */
export const EXTENDED_PATTERN_REPLACEMENTS: PatternTranslationRule[] = [
  {
    regex: /^Página (\d+) de (\d+)$/i,
    en: 'Page $1 of $2',
    es: 'Página $1 de $2',
    fr: 'Page $1 sur $2',
  },
  {
    regex: /^Sessões (\d+)[–-](\d+)$/i,
    en: 'Sessions $1–$2',
    es: 'Sesiones $1–$2',
    fr: 'Séances $1–$2',
  },
  {
    regex: /^Acurácia:\s*([\d.,]+%)$/i,
    en: 'Accuracy: $1',
    es: 'Precisión: $1',
    fr: 'Précision : $1',
  },
  {
    regex: /^Meta de (\d+)ms estimada em aproximadamente (\d+) a (\d+) sessões$/i,
    en: '$1ms goal estimated in approximately $2 to $3 sessions',
    es: 'Meta de $1ms estimada en aproximadamente $2 a $3 sesiones',
    fr: 'Objectif de $1 ms estimé en environ $2 à $3 séances',
  },
  {
    regex: /^Sobrecarga Sensorial Identificada \(Aos ([\d.,]+) minutos\):$/i,
    en: 'Sensory Overload Identified (At $1 minutes):',
    es: 'Sobrecarga Sensorial Identificada (A los $1 minutos):',
    fr: 'Surcharge Sensorielle Identifiée (À $1 minutes) :',
  },
  {
    regex: /^Alerta de Fadiga Sensorial Detectada \(Aos ([\d.,]+) minutos de intervenção contínua\):$/i,
    en: 'Sensory Fatigue Alert Detected (At $1 minutes of continuous intervention):',
    es: 'Alerta de Fatiga Sensorial Detectada (A los $1 minutos de intervención continua):',
    fr: 'Alerte de Fatigue Sensorielle Détectée (À $1 minutes d’intervention continue) :',
  },
  {
    regex: /^Orientação para o Cuidador \((.+)\):$/i,
    en: 'Guidance for Caregiver ($1):',
    es: 'Orientación para el Cuidador ($1):',
    fr: 'Conseils pour l’Aidant ($1) :',
  },
  {
    regex: /^Parecer para a Terapeuta \((.+)\):$/i,
    en: 'Assessment for Therapist ($1):',
    es: 'Concepto para la Terapeuta ($1):',
    fr: 'Avis pour la Thérapeute ($1) :',
  },
  {
    regex: /^Orientações Práticas para (.+) \((.+)\):$/i,
    en: 'Practical Guidance for $1 ($2):',
    es: 'Orientaciones Prácticas para $1 ($2):',
    fr: 'Conseils Pratiques pour $1 ($2) :',
  },
  {
    regex: /^Registro Clínico NMT \((.+)\):$/i,
    en: 'NMT Clinical Note ($1):',
    es: 'Registro Clínico NMT ($1):',
    fr: 'Note Clinique NMT ($1) :',
  },
  {
    regex: /^Assinatura Técnica Confirmada:\s*(.+)$/i,
    en: 'Confirmed Technical Signature: $1',
    es: 'Firma Técnica Confirmada: $1',
    fr: 'Signature Technique Confirmée : $1',
  },
  {
    regex: /^Confirmado em (.+)$/i,
    en: 'Confirmed on $1',
    es: 'Confirmado el $1',
    fr: 'Confirmé le $1',
  },
  {
    regex: /^Emissão:\s*(.+)\s+às\s+(.+)$/i,
    en: 'Issued: $1 at $2',
    es: 'Emisión: $1 a las $2',
    fr: 'Émis le : $1 à $2',
  },
  {
    regex: /^Gerado em:\s*(.+)\s+às\s+(.+)$/i,
    en: 'Generated on: $1 at $2',
    es: 'Generado el: $1 a las $2',
    fr: 'Généré le : $1 à $2',
  },
  {
    regex: /^✓ Laudo Clínico PDF baixado com sucesso:\s*(.+)$/i,
    en: '✓ Clinical PDF Report downloaded successfully: $1',
    es: '✓ Informe Clínico PDF descargado con éxito: $1',
    fr: '✓ Rapport Clinique PDF téléchargé avec succès : $1',
  },
  {
    regex: /^Paciente:\s*(.+)\s+\((\d+)\s+anos\)$/i,
    en: 'Patient: $1 ($2 yrs)',
    es: 'Paciente: $1 ($2 años)',
    fr: 'Patient : $1 ($2 ans)',
  },
  {
    regex: /^Sessão Analisada:\s*Sessão #(\d+)\s*\((\d+)\s+min de telemetria\)$/i,
    en: 'Analyzed Session: Session #$1 ($2 min of telemetry)',
    es: 'Sesión Analizada: Sesión #$1 ($2 min de telemetría)',
    fr: 'Séance Analysée : Séance #$1 ($2 min de télémétrie)',
  },
  {
    regex: /^Andamento:\s*(\d+)\s*BPM \(desaceleração regulatória\)$/i,
    en: 'Tempo: $1 BPM (regulatory deceleration)',
    es: 'Tempo: $1 BPM (desaceleración regulatoria)',
    fr: 'Tempo : $1 BPM (ralentissement régulateur)',
  },
  {
    regex: /^Linha Basal:\s*(\d+)\s*ms$/i,
    en: 'Baseline: $1 ms',
    es: 'Línea Basal: $1 ms',
    fr: 'Ligne de Base : $1 ms',
  },
  {
    regex: /^Redução da latência motora de (\d+)ms para (\d+)ms \(-([\d.,]+)%\)\.$/i,
    en: 'Motor latency reduced from $1ms to $2ms (-$3%).',
    es: 'Reducción de latencia motora de $1ms a $2ms (-$3%).',
    fr: 'Réduction de la latence motrice de $1 ms à $2 ms (-$3 %).',
  },
];

/**
 * Segmentos parciais adicionais para fragmentos JSX compostos ou textos dinâmicos.
 */
export const EXTENDED_SEGMENT_REPLACEMENTS: Array<{
  pt: string;
  en: string;
  es: string;
  fr: string;
}> = [
  {
    pt: 'Revise, edite os campos clínicos abaixo se necessário e confirme a assinatura profissional antes de finalizar ou emitir a versão definitiva.',
    en: 'Review and edit the clinical fields below if needed, then confirm your professional signature before finalizing or issuing the official version.',
    es: 'Revise y edite los campos clínicos abajo si es necesario y confirme su firma profesional antes de emitir la versión definitiva.',
    fr: 'Révisez et modifiez les champs cliniques ci-dessous si nécessaire, puis confirmez votre signature professionnelle avant de finaliser la version officielle.',
  },
  {
    pt: 'Revisado e assinado por ',
    en: 'Reviewed and signed by ',
    es: 'Revisado y firmado por ',
    fr: 'Révisé et signé par ',
  },
  {
    pt: 'Revisado e confirmado por ',
    en: 'Reviewed and confirmed by ',
    es: 'Revisado y confirmado por ',
    fr: 'Révisé et confirmé par ',
  },
  {
    pt: 'RASCUNHO (APOIO DE IA):',
    en: 'DRAFT (AI-ASSISTED):',
    es: 'BORRADOR (APOYO IA):',
    fr: 'BROUILLON (ASSISTÉ IA) :',
  },
  {
    pt: 'TRANSPARÊNCIA DE IA:',
    en: 'AI TRANSPARENCY:',
    es: 'TRANSPARENCIA DE IA:',
    fr: 'TRANSPARENCE IA :',
  },
  {
    pt: 'Registro Profissional:',
    en: 'Professional License:',
    es: 'Registro Profesional:',
    fr: 'Numéro Professionnel :',
  },
  {
    pt: 'Data/Hora da Confirmação:',
    en: 'Confirmation Date/Time:',
    es: 'Fecha/Hora de Confirmación:',
    fr: 'Date/Heure de Confirmation :',
  },
  {
    pt: 'Nota do revisor:',
    en: 'Reviewer note:',
    es: 'Nota del revisor:',
    fr: 'Note du réviseur :',
  },
  {
    pt: 'Justificativa NMT:',
    en: 'NMT Rationale:',
    es: 'Justificación NMT:',
    fr: 'Justification NMT :',
  },
  {
    pt: 'Timbres Indicados:',
    en: 'Recommended Timbres:',
    es: 'Timbres Indicados:',
    fr: 'Timbres Recommandés :',
  },
  {
    pt: 'Salvaguardas Acústicas:',
    en: 'Acoustic Safeguards:',
    es: 'Salvaguardas Acústicas:',
    fr: 'Garanties Acoustiques :',
  },
  {
    pt: 'Gatilho Acústico:',
    en: 'Acoustic Trigger:',
    es: 'Detonante Acústico:',
    fr: 'Déclencheur Acoustique :',
  },
  {
    pt: 'Terapeuta Resp.:',
    en: 'Resp. Therapist:',
    es: 'Terapeuta Resp.:',
    fr: 'Thérapeute Resp. :',
  },
  {
    pt: 'Diagnóstico:',
    en: 'Diagnosis:',
    es: 'Diagnóstico:',
    fr: 'Diagnostic :',
  },
  {
    pt: 'Nível de Suporte:',
    en: 'Support Level:',
    es: 'Nivel de Apoyo:',
    fr: 'Niveau de Soutien :',
  },
  {
    pt: 'Perfil Sensorial:',
    en: 'Sensory Profile:',
    es: 'Perfil Sensorial:',
    fr: 'Profil Sensoriel :',
  },
  {
    pt: 'O arquivo',
    en: 'The file',
    es: 'El archivo',
    fr: 'Le fichier',
  },
];

export function applyExtendedPatternReplacements(
  text: string,
  locale: Exclude<SupportedLocale, 'pt'>
): string | null {
  for (const rule of EXTENDED_PATTERN_REPLACEMENTS) {
    if (rule.regex.test(text)) {
      return text.replace(rule.regex, rule[locale]);
    }
  }
  return null;
}
