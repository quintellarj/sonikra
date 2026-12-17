-- =============================================================================
-- SONIKRA - ECOSSISTEMA DIGITAL DE MUSICOTERAPIA ADAPTATIVA
-- SCRIPT SQL: SECURITY HARDENING ONDA 1 (C-01: RLS E PROTEÇÃO DE COLUNAS LGPD)
-- ARQUIVO: 06_security_hardening.sql
-- =============================================================================
-- Script 100% idempotente para aplicar diretamente no SQL Editor do Supabase
-- em bases já existentes, sem necessidade de recriar tabelas:
-- 1. Impede que usuários não-admin alterem colunas privilegiadas em public.usuarios
--    (role, email, nome, ativo, auth_user_id, registro_profissional).
-- 2. Vincula responsavel_tecnico_id (UUID) nas instituições já cadastradas.
-- 3. Remove correspondência textual insegura por nome/e-mail em
--    fn_usuario_rt_instituicao e fn_usuario_autorizado_paciente, exigindo UUID.
-- =============================================================================

-- 1. PROTEÇÃO EM NÍVEL DE COLUNA EM public.usuarios
CREATE OR REPLACE FUNCTION public.fn_proteger_colunas_privilegiadas_usuarios()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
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

-- 2. BACKFILL IDEMPOTENTE DE responsavel_tecnico_id (UUID) NAS INSTITUIÇÕES
UPDATE public.instituicoes inst
SET responsavel_tecnico_id = u.id,
    atualizado_em = NOW()
FROM public.usuarios u
WHERE inst.responsavel_tecnico_id IS NULL
  AND inst.responsavel_tecnico_nome IS NOT NULL
  AND LOWER(TRIM(u.nome)) = LOWER(TRIM(inst.responsavel_tecnico_nome))
  AND u.ativo = TRUE;

-- 3. ENDURECIMENTO DE fn_usuario_rt_instituicao (APENAS UUID IMUTÁVEL)
CREATE OR REPLACE FUNCTION public.fn_usuario_rt_instituicao(p_instituicao_id VARCHAR)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.instituicoes inst
    JOIN public.usuarios u ON u.auth_user_id = auth.uid() AND u.ativo = TRUE
    WHERE inst.id = p_instituicao_id
      AND u.role = 'terapeuta'::user_role
      AND inst.responsavel_tecnico_id IS NOT NULL
      AND inst.responsavel_tecnico_id = u.id
  );
$$;

-- 4. ENDURECIMENTO DE fn_usuario_autorizado_paciente (APENAS UUID IMUTÁVEL)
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
      JOIN public.usuarios u ON u.auth_user_id = auth.uid() AND u.ativo = TRUE
      WHERE p.id = p_paciente_id
        AND u.role = 'terapeuta'::user_role
        AND (
          (p.instituicao_id IS NOT NULL AND public.fn_usuario_rt_instituicao(p.instituicao_id))
          OR p.terapeuta_responsavel_id = u.id
          OR u.id::TEXT = ANY(p.profissionais_autorizados_ids)
          OR EXISTS (
            SELECT 1
            FROM public.paciente_profissionais_autorizados ppa
            WHERE ppa.paciente_id = p.id
              AND (ppa.profissional_usuario_id = u.id OR ppa.profissional_id = u.id)
              AND ppa.ativo = TRUE
          )
        )
    );
$$;

-- 5. BLOQUEIO DE INSERT PÚBLICO IRRESTRITO VIA ANON EM solicitacoes_servico_piloto (H-06)
-- Todo envio público passa exclusivamente pelo backend (/api/solicitar-servico) com CSRF, rate limit e service_role.
DROP POLICY IF EXISTS "Qualquer visitante pode enviar solicitação de serviço" ON public.solicitacoes_servico_piloto;
DROP POLICY IF EXISTS "Apenas admin insere solicitacoes de servico diretamente" ON public.solicitacoes_servico_piloto;
CREATE POLICY "Apenas admin insere solicitacoes de servico diretamente" ON public.solicitacoes_servico_piloto
  FOR INSERT TO authenticated
  WITH CHECK (public.fn_is_admin());

-- 6. PROTEÇÃO DE COLUNAS DE VÍNCULO E INSTITUIÇÃO EM public.pacientes_alunos (M-06)
-- Apenas admin ou o Responsável Técnico (RT) da instituição pode alterar instituicao_id,
-- terapeuta_responsavel_id, responsavel_tecnico_nome ou profissionais_autorizados_ids.
CREATE OR REPLACE FUNCTION public.fn_proteger_vinculos_pacientes_alunos()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.fn_is_admin() THEN
    RETURN NEW;
  END IF;

  IF (
    NEW.instituicao_id IS DISTINCT FROM OLD.instituicao_id
    OR NEW.terapeuta_responsavel_id IS DISTINCT FROM OLD.terapeuta_responsavel_id
    OR NEW.responsavel_tecnico_nome IS DISTINCT FROM OLD.responsavel_tecnico_nome
    OR NEW.profissionais_autorizados_ids IS DISTINCT FROM OLD.profissionais_autorizados_ids
  ) THEN
    IF OLD.instituicao_id IS NULL OR NOT public.fn_usuario_rt_instituicao(OLD.instituicao_id) THEN
      RAISE EXCEPTION 'Alteração de instituição ou profissionais autorizados do prontuário é restrita ao Administrador ou Responsável Técnico (LGPD Art. 11).';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_proteger_vinculos_pacientes_alunos ON public.pacientes_alunos;
CREATE TRIGGER trg_proteger_vinculos_pacientes_alunos
  BEFORE UPDATE ON public.pacientes_alunos
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_proteger_vinculos_pacientes_alunos();

DO $$
BEGIN
  RAISE NOTICE '✓ SONIKRA SECURITY HARDENING (ONDAS 1, 2 & 3 / C-01 + H-06 + M-06): Proteção de colunas em usuarios/pacientes_alunos, autorização por UUID e bloqueio de INSERT anon aplicados com sucesso.';
END $$;
