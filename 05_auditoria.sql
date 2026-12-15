-- =============================================================================
-- RESONARE - ECOSSISTEMA DIGITAL DE MUSICOTERAPIA ADAPTATIVA
-- SCRIPT SQL: AUDITORIA CLÍNICA IMUTÁVEL (LGPD ART. 11 & ART. 37) E ENDURECIMENTO RLS
-- ARQUIVO: 05_auditoria.sql
-- =============================================================================
-- Este script executa:
-- 1. Criação da tabela `public.auditoria_clinica` (append-only) com índices.
-- 2. Políticas RLS estritas na tabela de auditoria (leitura apenas admin; sem UPDATE/DELETE).
-- 3. Triggers automáticos de auditoria para alterações em prontuários, sessões e laudos.
-- 4. Consolidação idempotente do RLS restrito por vínculo de paciente em tabelas clínicas.
-- =============================================================================

-- 1. TABELA DE AUDITORIA CLÍNICA (LGPD)
CREATE TABLE IF NOT EXISTS public.auditoria_clinica (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  auth_user_id UUID,
  usuario_role user_role,
  acao VARCHAR(50) NOT NULL CHECK (
    acao IN ('READ', 'CREATE', 'UPDATE', 'DELETE', 'EXPORT_PDF', 'AI_ANALYSIS', 'ACCESS_DENIED')
  ),
  recurso_tipo VARCHAR(60) NOT NULL CHECK (
    recurso_tipo IN ('prontuario', 'sessao_clinica', 'telemetria', 'laudo_ia', 'diario_cuidador')
  ),
  recurso_id VARCHAR(120),
  paciente_prontuario VARCHAR(50),
  rota_api VARCHAR(150),
  metodo_http VARCHAR(10),
  status_http INT,
  ip_origem VARCHAR(64),
  user_agent VARCHAR(255),
  metadados JSONB NOT NULL DEFAULT '{}'::JSONB,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para consulta de trilha de auditoria e relatórios regulatórios
CREATE INDEX IF NOT EXISTS idx_auditoria_criado_em ON public.auditoria_clinica(criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON public.auditoria_clinica(usuario_id, criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_auditoria_prontuario ON public.auditoria_clinica(paciente_prontuario, criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_auditoria_recurso_acao ON public.auditoria_clinica(recurso_tipo, acao, criado_em DESC);

-- 2. IMUTABILIDADE E RLS NA TABELA DE AUDITORIA
ALTER TABLE public.auditoria_clinica ENABLE ROW LEVEL SECURITY;

-- Revoga qualquer permissão de alteração ou exclusão direta por papéis de cliente
REVOKE UPDATE, DELETE ON public.auditoria_clinica FROM anon, authenticated;

-- Somente administradores ativos (governança LGPD) podem consultar a trilha de auditoria
DROP POLICY IF EXISTS "Apenas admin consulta auditoria clinica" ON public.auditoria_clinica;
CREATE POLICY "Apenas admin consulta auditoria clinica" ON public.auditoria_clinica
  FOR SELECT TO authenticated
  USING (public.fn_is_admin());

-- Bloqueio explícito contra UPDATE/DELETE mesmo em nível de gatilho (trilha append-only)
CREATE OR REPLACE FUNCTION public.fn_bloquear_mutacao_auditoria()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Registros de auditoria_clinica são imutáveis (LGPD Art. 37).';
END;
$$;

DROP TRIGGER IF EXISTS trg_auditoria_clinica_imutavel ON public.auditoria_clinica;
CREATE TRIGGER trg_auditoria_clinica_imutavel
  BEFORE UPDATE OR DELETE ON public.auditoria_clinica
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_bloquear_mutacao_auditoria();

-- 3. GATILHOS AUTOMÁTICOS PARA MUTAÇÕES EM PRONTUÁRIOS, SESSÕES E LAUDOS
-- (Complementa os eventos gravados pelo servidor Express em leituras/rotas de IA e telemetria)
CREATE OR REPLACE FUNCTION public.fn_registrar_auditoria_clinica_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_acao VARCHAR(50);
  v_recurso_tipo VARCHAR(60);
  v_recurso_id VARCHAR(120);
  v_prontuario VARCHAR(50);
  v_usuario_id UUID;
  v_role user_role;
  v_auth_uid UUID;
BEGIN
  v_auth_uid := auth.uid();

  SELECT u.id, u.role
    INTO v_usuario_id, v_role
  FROM public.usuarios u
  WHERE u.auth_user_id = v_auth_uid
  LIMIT 1;

  IF TG_OP = 'INSERT' THEN
    v_acao := 'CREATE';
  ELSIF TG_OP = 'UPDATE' THEN
    v_acao := 'UPDATE';
  ELSE
    v_acao := 'DELETE';
  END IF;

  IF TG_TABLE_NAME = 'pacientes_alunos' THEN
    v_recurso_tipo := 'prontuario';
    v_recurso_id := COALESCE(NEW.id, OLD.id)::TEXT;
    v_prontuario := COALESCE(NEW.prontuario, OLD.prontuario);
  ELSIF TG_TABLE_NAME = 'sessoes_clinicas' THEN
    v_recurso_tipo := 'sessao_clinica';
    v_recurso_id := COALESCE(NEW.id, OLD.id)::TEXT;
    SELECT p.prontuario INTO v_prontuario
    FROM public.pacientes_alunos p
    WHERE p.id = COALESCE(NEW.paciente_id, OLD.paciente_id)
    LIMIT 1;
  ELSIF TG_TABLE_NAME = 'laudos_clinicos_ia' THEN
    v_recurso_tipo := 'laudo_ia';
    v_recurso_id := COALESCE(NEW.id, OLD.id)::TEXT;
    v_prontuario := COALESCE(NEW.prontuario, OLD.prontuario);
  ELSE
    RETURN COALESCE(NEW, OLD);
  END IF;

  INSERT INTO public.auditoria_clinica (
    usuario_id,
    auth_user_id,
    usuario_role,
    acao,
    recurso_tipo,
    recurso_id,
    paciente_prontuario,
    rota_api,
    metodo_http,
    metadados
  ) VALUES (
    v_usuario_id,
    v_auth_uid,
    v_role,
    v_acao,
    v_recurso_tipo,
    v_recurso_id,
    v_prontuario,
    'db.trigger.' || TG_TABLE_NAME,
    TG_OP,
    jsonb_build_object('origem', 'postgres_trigger', 'tabela', TG_TABLE_NAME)
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_pacientes_alunos ON public.pacientes_alunos;
CREATE TRIGGER trg_audit_pacientes_alunos
  AFTER INSERT OR UPDATE OR DELETE ON public.pacientes_alunos
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_registrar_auditoria_clinica_trigger();

DROP TRIGGER IF EXISTS trg_audit_sessoes_clinicas ON public.sessoes_clinicas;
CREATE TRIGGER trg_audit_sessoes_clinicas
  AFTER INSERT OR UPDATE OR DELETE ON public.sessoes_clinicas
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_registrar_auditoria_clinica_trigger();

DROP TRIGGER IF EXISTS trg_audit_laudos_clinicos_ia ON public.laudos_clinicos_ia;
CREATE TRIGGER trg_audit_laudos_clinicos_ia
  AFTER INSERT OR UPDATE OR DELETE ON public.laudos_clinicos_ia
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_registrar_auditoria_clinica_trigger();

-- 4. GARANTIA IDEMPOTENTE DE RLS RESTRITO NAS TABELAS CLÍNICAS (PARA BASES JÁ EXISTENTES)
DROP POLICY IF EXISTS "Profissionais autorizados gerenciam sessoes clinicas" ON public.sessoes_clinicas;
CREATE POLICY "Profissionais autorizados gerenciam sessoes clinicas" ON public.sessoes_clinicas
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_paciente(paciente_id))
  WITH CHECK (public.fn_usuario_autorizado_paciente(paciente_id));

DROP POLICY IF EXISTS "Profissionais autorizados gerenciam telemetria" ON public.telemetria_toques;
CREATE POLICY "Profissionais autorizados gerenciam telemetria" ON public.telemetria_toques
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_paciente(paciente_id))
  WITH CHECK (public.fn_usuario_autorizado_paciente(paciente_id));

DROP POLICY IF EXISTS "Profissionais autorizados visualizam historico longitudinal" ON public.historico_latencia_longitudinal;
CREATE POLICY "Profissionais autorizados visualizam historico longitudinal" ON public.historico_latencia_longitudinal
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_prontuario(prontuario))
  WITH CHECK (public.fn_usuario_autorizado_prontuario(prontuario));

DROP POLICY IF EXISTS "Profissionais autorizados gerenciam laudos de IA" ON public.laudos_clinicos_ia;
CREATE POLICY "Profissionais autorizados gerenciam laudos de IA" ON public.laudos_clinicos_ia
  FOR ALL TO authenticated
  USING (public.fn_usuario_autorizado_prontuario(prontuario))
  WITH CHECK (public.fn_usuario_autorizado_prontuario(prontuario));

DO $$
BEGIN
  RAISE NOTICE '✓ RESONARE AUDITORIA: Tabela public.auditoria_clinica, triggers e políticas RLS LGPD aplicados com sucesso.';
END $$;
