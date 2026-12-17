-- =============================================================================
-- SONIKRA - ECOSSISTEMA DIGITAL DE MUSICOTERAPIA ADAPTATIVA
-- SCRIPT DDL COMPLETO PARA BANCO DE DADOS SUPABASE (POSTGRESQL 15+)
-- =============================================================================

-- 1. Habilitação de Extensões Essenciais
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Definição de Tipos e Enumeradores Clínicos
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('admin', 'terapeuta', 'tutor', 'aluno');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'patient_status') THEN
    CREATE TYPE patient_status AS ENUM ('Em Sessão', 'Aguardando', 'Concluído');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'scale_type') THEN
    CREATE TYPE scale_type AS ENUM (
      'Pentatônica Simplificada (3 Notas)',
      'Pentatônica Maior',
      'Dórico Suave',
      'Lídio Calmo',
      'Tríade Fundamental'
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'timbre_family') THEN
    CREATE TYPE timbre_family AS ENUM (
      'Madeira Macia',
      'Flauta Doce',
      'Percussão Suave',
      'Gotas de Água',
      'Sinos Tibetanos',
      'Handpan Tátil',
      'Cerâmica Serena'
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'humor_status') THEN
    CREATE TYPE humor_status AS ENUM (
      'Muito Calmo',
      'Tranquilo',
      'Neutro',
      'Agitado',
      'Desregulado'
    );
  END IF;
END $$;

-- =============================================================================
-- 3. TABELAS DE USUÁRIOS E CONTROLE DE ACESSO (RBAC)
-- =============================================================================

-- Tabela Central de Perfis de Usuários (Integrada ao auth.users do Supabase)
CREATE TABLE IF NOT EXISTS public.usuarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id UUID UNIQUE, -- Vínculo opcional direto com auth.users(id)
  email VARCHAR(255) NOT NULL UNIQUE,
  nome VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'terapeuta',
  avatar VARCHAR(10) NOT NULL DEFAULT 'BS',
  cargo VARCHAR(255),
  registro_profissional VARCHAR(100),
  telefone VARCHAR(50),
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela Específica de Detalhes e Credenciais dos Terapeutas (NMT / WFMT)
CREATE TABLE IF NOT EXISTS public.terapeutas_perfis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID NOT NULL UNIQUE REFERENCES public.usuarios(id) ON DELETE CASCADE,
  titulacao VARCHAR(255) NOT NULL,
  clinica VARCHAR(255) NOT NULL,
  registro_conselho VARCHAR(100) NOT NULL,
  anos_experiencia INT NOT NULL DEFAULT 5,
  linha_abordagem TEXT,
  biografia TEXT,
  especialidades TEXT[] DEFAULT ARRAY[]::TEXT[],
  certificacoes TEXT[] DEFAULT ARRAY[]::TEXT[],
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 4. TABELAS DE PACIENTES, ALUNOS E CUIDADORES
-- =============================================================================

-- Pacientes / Alunos em Acompanhamento Clínico
CREATE TABLE IF NOT EXISTS public.pacientes_alunos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prontuario VARCHAR(50) NOT NULL UNIQUE,
  nome VARCHAR(255) NOT NULL,
  idade INT NOT NULL,
  data_nascimento DATE,
  diagnostico_base VARCHAR(255) NOT NULL,
  nivel_suporte VARCHAR(100) NOT NULL, -- Ex: 'Nível 2 (Moderado)'
  perfil_sensorial TEXT NOT NULL,
  protocolo_ativo VARCHAR(255) NOT NULL,
  status patient_status NOT NULL DEFAULT 'Aguardando',
  terapeuta_responsavel_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  meta_latencia_ms INT NOT NULL DEFAULT 450,
  limiter_teto_dba INT NOT NULL DEFAULT 65,
  envelope_ataque_min_ms INT NOT NULL DEFAULT 60,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Vínculo entre Cuidadores/Familiares e Pacientes
CREATE TABLE IF NOT EXISTS public.cuidadores_vinculos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cuidador_usuario_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  paciente_id UUID NOT NULL REFERENCES public.pacientes_alunos(id) ON DELETE CASCADE,
  grau_parentesco VARCHAR(100) NOT NULL, -- Ex: 'Mãe e Tutora Legal'
  telefone_urgencia VARCHAR(50),
  observacoes_rotina TEXT,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(cuidador_usuario_id, paciente_id)
);

-- =============================================================================
-- 5. BIBLIOTECA SONORA, ESCALAS E PRESETS NEUROACÚSTICOS
-- =============================================================================

-- Biblioteca de Timbres e Sons Calmantes Calibrados (Sem Transientes de Choque)
CREATE TABLE IF NOT EXISTS public.biblioteca_timbres_sons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome VARCHAR(100) NOT NULL UNIQUE,
  categoria VARCHAR(100) NOT NULL, -- 'Jardim Sensorial' ou 'Santuário Harmônico'
  familia timbre_family NOT NULL,
  nota_musical VARCHAR(10) NOT NULL,
  frequencia_base_hz NUMERIC(8,2) NOT NULL,
  tipo_sintese VARCHAR(100) NOT NULL DEFAULT 'Síntese Senoidal Suave com Filtro Passa-Baixas',
  envelope_ataque_ms INT NOT NULL DEFAULT 65,
  envelope_decaimento_ms INT NOT NULL DEFAULT 1600,
  limiter_dba INT NOT NULL DEFAULT 65,
  descricao_terapeutica TEXT NOT NULL,
  cor_identificacao VARCHAR(50),
  icone_identificacao VARCHAR(50),
  pad_index INT NOT NULL,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Escalas Harmônicas Consonantes (Eliminação de Dissonância e Nota Errada)
CREATE TABLE IF NOT EXISTS public.escalas_musicais (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome scale_type NOT NULL UNIQUE,
  bpm_padrao INT NOT NULL DEFAULT 64,
  notas_permitidas TEXT[] NOT NULL,
  justificativa_nmt TEXT NOT NULL,
  indicacao_clinica TEXT NOT NULL,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 6. TELEMETRIA EM TEMPO REAL E SESSÕES CLÍNICAS
-- =============================================================================

-- Sessões Clínicas Realizadas
CREATE TABLE IF NOT EXISTS public.sessoes_clinicas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  paciente_id UUID NOT NULL REFERENCES public.pacientes_alunos(id) ON DELETE CASCADE,
  terapeuta_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  sessao_numero INT NOT NULL,
  data_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duracao_segundos INT NOT NULL DEFAULT 1080,
  bpm_configurado INT NOT NULL DEFAULT 64,
  escala_utilizada scale_type NOT NULL DEFAULT 'Pentatônica Maior',
  timbre_utilizado VARCHAR(100) NOT NULL DEFAULT 'Madeira Macia',
  pressao_sonora_media_dba NUMERIC(4,1) NOT NULL DEFAULT 58.0,
  limiter_teto_dba INT NOT NULL DEFAULT 65,
  notas_terapeuta JSONB DEFAULT '{}'::JSONB, -- {atencao: 85, regulacao: 90, parecer: "..."}
  concluida BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Telemetria Fina de Toques e Resposta Motora
CREATE TABLE IF NOT EXISTS public.telemetria_toques (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sessao_id UUID REFERENCES public.sessoes_clinicas(id) ON DELETE CASCADE,
  paciente_id UUID NOT NULL REFERENCES public.pacientes_alunos(id) ON DELETE CASCADE,
  timestamp_ms BIGINT NOT NULL,
  pad_index INT NOT NULL,
  pad_name VARCHAR(100) NOT NULL,
  latencia_ms INT NOT NULL,
  offset_ritmico_ms INT NOT NULL,
  sincronia_alcancada BOOLEAN NOT NULL DEFAULT TRUE,
  pressao_sonora_dba NUMERIC(4,1) NOT NULL DEFAULT 58.0,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Histórico Longitudinal de Latência (Utilizado nos gráficos Recharts do Prontuário)
CREATE TABLE IF NOT EXISTS public.historico_latencia_longitudinal (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prontuario VARCHAR(50) NOT NULL REFERENCES public.pacientes_alunos(prontuario) ON DELETE CASCADE,
  sessao_numero INT NOT NULL,
  data_curta VARCHAR(20) NOT NULL,
  data_completa VARCHAR(100) NOT NULL,
  latencia_media_ms INT NOT NULL,
  desvio_padrao_ms INT NOT NULL,
  latencia_min_ms INT NOT NULL,
  latencia_max_ms INT NOT NULL,
  reducao_percentual NUMERIC(5,2) NOT NULL,
  sincronia_ritmica_pct INT NOT NULL,
  bpm INT NOT NULL,
  escala VARCHAR(100) NOT NULL,
  timbre VARCHAR(100) NOT NULL,
  duracao_min INT NOT NULL,
  toques_totais INT NOT NULL,
  estagio VARCHAR(100) NOT NULL,
  intervencao_marcos TEXT,
  observacao_clinica TEXT NOT NULL,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(prontuario, sessao_numero)
);

-- =============================================================================
-- 7. LAUDOS CLÍNICOS IA, DIÁRIO DO CUIDADOR E SOLICITAÇÕES
-- =============================================================================

-- Laudos Clínicos Estruturados Gerados por IA (JSON Schema NMT & PDF)
CREATE TABLE IF NOT EXISTS public.laudos_clinicos_ia (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prontuario VARCHAR(50) NOT NULL REFERENCES public.pacientes_alunos(prontuario) ON DELETE CASCADE,
  sessao_numero INT NOT NULL,
  terapeuta_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  laudo_completo_json JSONB NOT NULL,
  resumo_executivo TEXT,
  ganhos_autorregulacao TEXT,
  pdf_storage_path VARCHAR(255),
  assinado_digitalmente BOOLEAN DEFAULT TRUE,
  hash_seguranca VARCHAR(128),
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Diário de Humor e Acompanhamento Domiciliar do Cuidador
CREATE TABLE IF NOT EXISTS public.diario_cuidador_humor (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  paciente_id UUID NOT NULL REFERENCES public.pacientes_alunos(id) ON DELETE CASCADE,
  cuidador_usuario_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  data_registro DATE NOT NULL DEFAULT CURRENT_DATE,
  humor_observado humor_status NOT NULL DEFAULT 'Tranquilo',
  nota_autorregulacao INT CHECK (nota_autorregulacao BETWEEN 1 AND 10),
  nivel_engajamento VARCHAR(50) DEFAULT 'Alto',
  sono_pos_sessao VARCHAR(50) DEFAULT 'Repousante',
  observacoes TEXT,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Solicitações de Credenciamento, Piloto e Parcerias Institucionais
CREATE TABLE IF NOT EXISTS public.solicitacoes_servico_piloto (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  protocolo VARCHAR(50) NOT NULL UNIQUE,
  nome_responsavel VARCHAR(255) NOT NULL,
  cargo VARCHAR(100) NOT NULL,
  instituicao VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  telefone VARCHAR(50) NOT NULL,
  tipo_servico VARCHAR(255) NOT NULL,
  num_pacientes VARCHAR(100) NOT NULL,
  condicoes_atendidas TEXT[] NOT NULL,
  mensagem TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'Pendente',
  atendido_por UUID REFERENCES public.usuarios(id),
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 8. ÍNDICES DE PERFORMANCE E INTEGRIDADE
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_usuarios_role ON public.usuarios(role);
CREATE INDEX IF NOT EXISTS idx_pacientes_prontuario ON public.pacientes_alunos(prontuario);
CREATE INDEX IF NOT EXISTS idx_pacientes_terapeuta ON public.pacientes_alunos(terapeuta_responsavel_id);
CREATE INDEX IF NOT EXISTS idx_telemetria_paciente_timestamp ON public.telemetria_toques(paciente_id, timestamp_ms DESC);
CREATE INDEX IF NOT EXISTS idx_historico_prontuario_sessao ON public.historico_latencia_longitudinal(prontuario, sessao_numero);
CREATE INDEX IF NOT EXISTS idx_laudos_prontuario ON public.laudos_clinicos_ia(prontuario);
CREATE INDEX IF NOT EXISTS idx_diario_paciente_data ON public.diario_cuidador_humor(paciente_id, data_registro DESC);

-- =============================================================================
-- 9. SEGURANÇA E POLÍTICAS DE ROW LEVEL SECURITY (RLS) - LGPD COMPLIANT
-- =============================================================================
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.terapeutas_perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pacientes_alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cuidadores_vinculos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biblioteca_timbres_sons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escalas_musicais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessoes_clinicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetria_toques ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_latencia_longitudinal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laudos_clinicos_ia ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diario_cuidador_humor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitacoes_servico_piloto ENABLE ROW LEVEL SECURITY;

-- Funções auxiliares SECURITY DEFINER (evitam recursão infinita em public.usuarios)
CREATE OR REPLACE FUNCTION public.fn_current_usuario_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.id
  FROM public.usuarios u
  WHERE u.auth_user_id = auth.uid()
    AND u.ativo = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.fn_current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.role
  FROM public.usuarios u
  WHERE u.auth_user_id = auth.uid()
    AND u.ativo = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.fn_is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.fn_current_user_role() = 'admin'::user_role, FALSE);
$$;

CREATE OR REPLACE FUNCTION public.fn_cuidador_vinculado_paciente(p_paciente_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.cuidadores_vinculos cv
    WHERE cv.paciente_id = p_paciente_id
      AND cv.cuidador_usuario_id = public.fn_current_usuario_id()
  );
$$;

CREATE OR REPLACE FUNCTION public.fn_usuario_autorizado_paciente(p_paciente_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.fn_is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.pacientes_alunos p
      WHERE p.id = p_paciente_id
        AND public.fn_current_user_role() = 'terapeuta'::user_role
        AND p.terapeuta_responsavel_id = public.fn_current_usuario_id()
    );
$$;

CREATE OR REPLACE FUNCTION public.fn_usuario_autorizado_prontuario(p_prontuario VARCHAR)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.pacientes_alunos p
    WHERE p.prontuario = p_prontuario
      AND public.fn_usuario_autorizado_paciente(p.id)
  );
$$;

-- Políticas de Consulta para Biblioteca Sonora (Catálogo clínico para autenticados)
DROP POLICY IF EXISTS "Sons visíveis para usuários autenticados" ON public.biblioteca_timbres_sons;
CREATE POLICY "Sons visíveis para usuários autenticados" ON public.biblioteca_timbres_sons
  FOR SELECT TO authenticated USING (ativo = TRUE);

DROP POLICY IF EXISTS "Escalas visíveis para usuários autenticados" ON public.escalas_musicais;
CREATE POLICY "Escalas visíveis para usuários autenticados" ON public.escalas_musicais
  FOR SELECT TO authenticated USING (ativo = TRUE);

-- Políticas RLS para Usuários (sem recursão e sem escalação de papel)
DROP POLICY IF EXISTS "Usuarios visualizam seu proprio perfil ou admin" ON public.usuarios;
CREATE POLICY "Usuarios visualizam seu proprio perfil ou admin" ON public.usuarios
  FOR SELECT TO authenticated
  USING (auth_user_id = auth.uid() OR public.fn_is_admin());

DROP POLICY IF EXISTS "Usuarios atualizam apenas dados proprios sem alterar papel" ON public.usuarios;
CREATE POLICY "Usuarios atualizam apenas dados proprios sem alterar papel" ON public.usuarios
  FOR UPDATE TO authenticated
  USING (auth_user_id = auth.uid() OR public.fn_is_admin())
  WITH CHECK (
    public.fn_is_admin()
    OR (
      auth_user_id = auth.uid()
      AND role = public.fn_current_user_role()
    )
  );

-- Proteção em nível de coluna contra auto-alteração de atributos privilegiados (C-01 / LGPD Art. 11)
CREATE OR REPLACE FUNCTION public.fn_proteger_colunas_privilegiadas_usuarios()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Permite execuções administrativas diretas (SQL Editor / service_role) ou administradores ativos
  IF auth.uid() IS NULL OR public.fn_is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role
     OR NEW.email IS DISTINCT FROM OLD.email
     OR NEW.nome IS DISTINCT FROM OLD.nome
     OR NEW.ativo IS DISTINCT FROM OLD.ativo
     OR NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id
     OR NEW.registro_profissional IS DISTINCT FROM OLD.registro_profissional THEN
    RAISE EXCEPTION 'Alteração de colunas privilegiadas em usuarios (role, email, nome, ativo, auth_user_id, registro_profissional) é restrita a administradores (LGPD Art. 11).';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_proteger_colunas_privilegiadas_usuarios ON public.usuarios;
CREATE TRIGGER trg_proteger_colunas_privilegiadas_usuarios
  BEFORE UPDATE ON public.usuarios
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_proteger_colunas_privilegiadas_usuarios();

DROP POLICY IF EXISTS "Apenas admin gerencia cadastro e exclusao de usuarios" ON public.usuarios;
CREATE POLICY "Apenas admin gerencia cadastro e exclusao de usuarios" ON public.usuarios
  FOR INSERT TO authenticated
  WITH CHECK (public.fn_is_admin());

DROP POLICY IF EXISTS "Apenas admin remove usuarios" ON public.usuarios;
CREATE POLICY "Apenas admin remove usuarios" ON public.usuarios
  FOR DELETE TO authenticated
  USING (public.fn_is_admin());

-- Políticas RLS para Perfis de Terapeutas
DROP POLICY IF EXISTS "Terapeutas gerenciam proprio perfil ou admin" ON public.terapeutas_perfis;
CREATE POLICY "Terapeutas gerenciam proprio perfil ou admin" ON public.terapeutas_perfis
  FOR ALL TO authenticated
  USING (usuario_id = public.fn_current_usuario_id() OR public.fn_is_admin())
  WITH CHECK (usuario_id = public.fn_current_usuario_id() OR public.fn_is_admin());

DROP POLICY IF EXISTS "Cuidadores visualizam perfil do terapeuta do dependente" ON public.terapeutas_perfis;
CREATE POLICY "Cuidadores visualizam perfil do terapeuta do dependente" ON public.terapeutas_perfis
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.pacientes_alunos p
      WHERE p.terapeuta_responsavel_id = public.terapeutas_perfis.usuario_id
        AND public.fn_cuidador_vinculado_paciente(p.id)
    )
  );

-- Políticas RLS para Pacientes (apenas vínculo autorizado; cuidadores somente leitura)
DROP POLICY IF EXISTS "Terapeutas visualizam pacientes sob seus cuidados" ON public.pacientes_alunos;
CREATE POLICY "Terapeutas visualizam pacientes sob seus cuidados" ON public.pacientes_alunos
  FOR SELECT TO authenticated
  USING (public.fn_usuario_autorizado_paciente(id));

DROP POLICY IF EXISTS "Profissionais autorizados inserem pacientes" ON public.pacientes_alunos;
CREATE POLICY "Profissionais autorizados inserem pacientes" ON public.pacientes_alunos
  FOR INSERT TO authenticated
  WITH CHECK (
    public.fn_is_admin()
    OR (
      public.fn_current_user_role() = 'terapeuta'::user_role
      AND terapeuta_responsavel_id = public.fn_current_usuario_id()
    )
  );

DROP POLICY IF EXISTS "Profissionais autorizados atualizam pacientes vinculados" ON public.pacientes_alunos;
CREATE POLICY "Profissionais autorizados atualizam pacientes vinculados" ON public.pacientes_alunos
  FOR UPDATE TO authenticated
  USING (public.fn_usuario_autorizado_paciente(id))
  WITH CHECK (public.fn_usuario_autorizado_paciente(id));

DROP POLICY IF EXISTS "Apenas admin exclui prontuario de paciente" ON public.pacientes_alunos;
CREATE POLICY "Apenas admin exclui prontuario de paciente" ON public.pacientes_alunos
  FOR DELETE TO authenticated
  USING (public.fn_is_admin());

DROP POLICY IF EXISTS "Cuidadores visualizam apenas dependentes vinculados" ON public.pacientes_alunos;
CREATE POLICY "Cuidadores visualizam apenas dependentes vinculados" ON public.pacientes_alunos
  FOR SELECT TO authenticated
  USING (public.fn_cuidador_vinculado_paciente(id));

-- Políticas RLS para Vínculos de Cuidadores
DROP POLICY IF EXISTS "Cuidadores e equipe vinculada visualizam vinculos" ON public.cuidadores_vinculos;
CREATE POLICY "Cuidadores e equipe vinculada visualizam vinculos" ON public.cuidadores_vinculos
  FOR SELECT TO authenticated
  USING (
    cuidador_usuario_id = public.fn_current_usuario_id()
    OR public.fn_usuario_autorizado_paciente(paciente_id)
  );

DROP POLICY IF EXISTS "Equipe autorizada gerencia vinculos de cuidadores" ON public.cuidadores_vinculos;
CREATE POLICY "Equipe autorizada gerencia vinculos de cuidadores" ON public.cuidadores_vinculos
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_paciente(paciente_id))
  WITH CHECK (public.fn_usuario_autorizado_paciente(paciente_id));

-- Inserção restrita ao backend (service_role) ou administradores (H-06: impede flooding direto via anon PostgREST)
DROP POLICY IF EXISTS "Qualquer visitante pode enviar solicitação de serviço" ON public.solicitacoes_servico_piloto;
DROP POLICY IF EXISTS "Apenas admin insere solicitacoes de servico diretamente" ON public.solicitacoes_servico_piloto;
CREATE POLICY "Apenas admin insere solicitacoes de servico diretamente" ON public.solicitacoes_servico_piloto
  FOR INSERT TO authenticated WITH CHECK (public.fn_is_admin());

DROP POLICY IF EXISTS "Apenas admins e terapeutas visualizam solicitações de serviço" ON public.solicitacoes_servico_piloto;
DROP POLICY IF EXISTS "Apenas admins visualizam e gerenciam solicitacoes de servico" ON public.solicitacoes_servico_piloto;
CREATE POLICY "Apenas admins visualizam e gerenciam solicitacoes de servico" ON public.solicitacoes_servico_piloto
  FOR SELECT TO authenticated
  USING (public.fn_is_admin());

DROP POLICY IF EXISTS "Apenas admins atualizam solicitacoes de servico" ON public.solicitacoes_servico_piloto;
CREATE POLICY "Apenas admins atualizam solicitacoes de servico" ON public.solicitacoes_servico_piloto
  FOR UPDATE TO authenticated
  USING (public.fn_is_admin())
  WITH CHECK (public.fn_is_admin());

-- Políticas RLS para Sessões Clínicas (vinculadas ao paciente autorizado)
DROP POLICY IF EXISTS "Profissionais autorizados gerenciam sessoes clinicas" ON public.sessoes_clinicas;
CREATE POLICY "Profissionais autorizados gerenciam sessoes clinicas" ON public.sessoes_clinicas
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_paciente(paciente_id))
  WITH CHECK (public.fn_usuario_autorizado_paciente(paciente_id));

DROP POLICY IF EXISTS "Cuidadores visualizam sessoes de dependentes vinculados" ON public.sessoes_clinicas;
CREATE POLICY "Cuidadores visualizam sessoes de dependentes vinculados" ON public.sessoes_clinicas
  FOR SELECT TO authenticated
  USING (public.fn_cuidador_vinculado_paciente(paciente_id));

-- Políticas RLS para Telemetria de Toques (vinculada ao paciente autorizado)
DROP POLICY IF EXISTS "Profissionais autorizados gerenciam telemetria" ON public.telemetria_toques;
CREATE POLICY "Profissionais autorizados gerenciam telemetria" ON public.telemetria_toques
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_paciente(paciente_id))
  WITH CHECK (public.fn_usuario_autorizado_paciente(paciente_id));

-- Políticas RLS para Histórico Longitudinal de Latência (vinculado ao prontuário autorizado)
DROP POLICY IF EXISTS "Profissionais autorizados visualizam historico longitudinal" ON public.historico_latencia_longitudinal;
CREATE POLICY "Profissionais autorizados visualizam historico longitudinal" ON public.historico_latencia_longitudinal
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_prontuario(prontuario))
  WITH CHECK (public.fn_usuario_autorizado_prontuario(prontuario));

DROP POLICY IF EXISTS "Cuidadores visualizam historico longitudinal de dependentes vinculados" ON public.historico_latencia_longitudinal;
CREATE POLICY "Cuidadores visualizam historico longitudinal de dependentes vinculados" ON public.historico_latencia_longitudinal
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.pacientes_alunos p
      WHERE p.prontuario = public.historico_latencia_longitudinal.prontuario
        AND public.fn_cuidador_vinculado_paciente(p.id)
    )
  );

-- Políticas RLS para Laudos Clínicos IA (restritos a profissionais vinculados ao prontuário)
DROP POLICY IF EXISTS "Profissionais autorizados gerenciam laudos de IA" ON public.laudos_clinicos_ia;
CREATE POLICY "Profissionais autorizados gerenciam laudos de IA" ON public.laudos_clinicos_ia
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_prontuario(prontuario))
  WITH CHECK (public.fn_usuario_autorizado_prontuario(prontuario));

-- Políticas RLS para Diário do Cuidador
DROP POLICY IF EXISTS "Cuidadores gerenciam diario de dependentes vinculados" ON public.diario_cuidador_humor;
CREATE POLICY "Cuidadores gerenciam diario de dependentes vinculados" ON public.diario_cuidador_humor
  FOR ALL TO authenticated
  USING (
    cuidador_usuario_id = public.fn_current_usuario_id()
    AND public.fn_cuidador_vinculado_paciente(paciente_id)
  )
  WITH CHECK (
    cuidador_usuario_id = public.fn_current_usuario_id()
    AND public.fn_cuidador_vinculado_paciente(paciente_id)
  );

DROP POLICY IF EXISTS "Profissionais autorizados visualizam diario do cuidador" ON public.diario_cuidador_humor;
CREATE POLICY "Profissionais autorizados visualizam diario do cuidador" ON public.diario_cuidador_humor
  FOR SELECT TO authenticated
  USING (public.fn_usuario_autorizado_paciente(paciente_id));
