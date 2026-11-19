-- =============================================================================
-- PROJETO RESONARE — DDL POSTGRESQL (8 TABELAS CORE COM RBAC E TELEMETRIA)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabela de Instituições Clínicas e Escolas Especiais (Multi-tenant)
CREATE TABLE IF NOT EXISTS institutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(180) NOT NULL,
  type VARCHAR(60) NOT NULL DEFAULT 'clinic', -- 'clinic', 'school_apae', 'research_center'
  technical_director VARCHAR(150),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabela de Usuários com Controle de Acesso Baseado em Papéis (RBAC)
CREATE TABLE IF NOT EXISTS users_rbac (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_id UUID REFERENCES institutions(id) ON DELETE SET NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(180) NOT NULL,
  role VARCHAR(32) NOT NULL CHECK (role IN ('admin', 'therapist', 'caregiver', 'patient')),
  professional_license VARCHAR(80),
  preferred_locale VARCHAR(5) NOT NULL DEFAULT 'pt' CHECK (preferred_locale IN ('pt', 'en', 'es', 'fr')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabela de Praticantes / Pacientes e Perfil Neurofuncional
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users_rbac(id) ON DELETE SET NULL,
  institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
  primary_therapist_id UUID REFERENCES users_rbac(id) ON DELETE SET NULL,
  caregiver_user_id UUID REFERENCES users_rbac(id) ON DELETE SET NULL,
  medical_record_code VARCHAR(40) UNIQUE NOT NULL,
  full_name VARCHAR(180) NOT NULL,
  birth_date DATE,
  primary_diagnosis VARCHAR(255) NOT NULL,
  support_level VARCHAR(60) NOT NULL DEFAULT 'Level 2',
  baseline_latency_ms INTEGER NOT NULL DEFAULT 820,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabela de Perfis Sensoriais e Salvaguardas Acústicas (WCAG AAA / NMT)
CREATE TABLE IF NOT EXISTS sensory_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  auditory_cutoff_hz INTEGER NOT NULL DEFAULT 3200 CHECK (auditory_cutoff_hz BETWEEN 400 AND 4200),
  safe_ceiling_dba NUMERIC(4,1) NOT NULL DEFAULT 65.0 CHECK (safe_ceiling_dba <= 65.0),
  anti_startle_attack_ms INTEGER NOT NULL DEFAULT 80 CHECK (anti_startle_attack_ms >= 45),
  preferred_scale VARCHAR(80) NOT NULL DEFAULT 'Pentatônica Maior (C4-A4)',
  preferred_timbre VARCHAR(80) NOT NULL DEFAULT 'Synth Senoidal com Reverb',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabela de Prescrições Musicais Adaptativas
CREATE TABLE IF NOT EXISTS musical_prescriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  therapist_id UUID REFERENCES users_rbac(id) ON DELETE SET NULL,
  target_bpm INTEGER NOT NULL DEFAULT 60 CHECK (target_bpm BETWEEN 40 AND 120),
  musical_scale VARCHAR(80) NOT NULL DEFAULT 'Pentatônica C4-A4',
  timbre_preset VARCHAR(80) NOT NULL DEFAULT 'Madeira Macia',
  reverb_wet NUMERIC(3,2) NOT NULL DEFAULT 0.35,
  nmt_clinical_rationale TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tabela de Sessões Terapêuticas (Clínicas e Domiciliares)
CREATE TABLE IF NOT EXISTS therapy_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  therapist_id UUID REFERENCES users_rbac(id) ON DELETE SET NULL,
  prescription_id UUID REFERENCES musical_prescriptions(id) ON DELETE SET NULL,
  session_number INTEGER NOT NULL DEFAULT 1,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  mean_latency_ms NUMERIC(7,2),
  stddev_latency_ms NUMERIC(7,2),
  sync_precision_pct NUMERIC(5,2),
  average_spl_dba NUMERIC(4,1) DEFAULT 58.0
);

-- 7. Tabela de Telemetria Temporal (Toques, Latência Motora e Sincronismo)
CREATE TABLE IF NOT EXISTS session_telemetry_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES therapy_sessions(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  note_triggered VARCHAR(10) NOT NULL CHECK (note_triggered IN ('C4', 'D4', 'E4', 'G4', 'A4')),
  motor_latency_ms INTEGER NOT NULL CHECK (motor_latency_ms >= 0),
  rhythmic_deviation_ms INTEGER NOT NULL DEFAULT 0,
  target_bpm INTEGER NOT NULL DEFAULT 60,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Tabela de Avaliações Clínicas Estruturadas por IA (Google Gemini JSON)
CREATE TABLE IF NOT EXISTS ai_clinical_assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES therapy_sessions(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  model_version VARCHAR(80) NOT NULL DEFAULT 'gemini-2.5-flash',
  locale VARCHAR(5) NOT NULL DEFAULT 'pt',
  structured_report_json JSONB NOT NULL,
  sensory_overload_detected BOOLEAN NOT NULL DEFAULT FALSE,
  recommended_bpm INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_telemetry_session_time ON session_telemetry_events(session_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_patient ON therapy_sessions(patient_id, session_number DESC);

