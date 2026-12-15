-- =============================================================================
-- RESONARE - ECOSSISTEMA DIGITAL DE MUSICOTERAPIA ADAPTATIVA
-- VIEWS ANALÍTICAS E FUNÇÕES DE AUDITORIA CLÍNICA (SUPABASE / POSTGRESQL)
-- ARQUIVO: 03_functions_views.sql
-- =============================================================================

-- 1. View Consolidada de Progresso da Coorte Clínica (respeita RLS do chamador)
CREATE OR REPLACE VIEW public.vw_coorte_progresso_clinico
WITH (security_invoker = true) AS
WITH sessoes_ordenadas AS (
  SELECT
    h.prontuario,
    h.sessao_numero,
    h.latencia_media_ms,
    h.desvio_padrao_ms,
    h.sincronia_ritmica_pct,
    h.reducao_percentual,
    h.data_completa,
    ROW_NUMBER() OVER (PARTITION BY h.prontuario ORDER BY h.sessao_numero ASC) AS ordem_asc,
    ROW_NUMBER() OVER (PARTITION BY h.prontuario ORDER BY h.sessao_numero DESC) AS ordem_desc
  FROM public.historico_latencia_longitudinal h
),
basal AS (
  SELECT prontuario, latencia_media_ms AS latencia_basal_ms
  FROM sessoes_ordenadas WHERE ordem_asc = 1
),
atual AS (
  SELECT
    prontuario,
    sessao_numero AS total_sessoes_realizadas,
    latencia_media_ms AS latencia_atual_ms,
    desvio_padrao_ms AS desvio_padrao_atual_ms,
    sincronia_ritmica_pct AS sincronia_atual_pct,
    reducao_percentual AS ganho_total_percentual,
    data_completa AS data_ultima_sessao
  FROM sessoes_ordenadas WHERE ordem_desc = 1
)
SELECT
  p.id AS paciente_id,
  p.prontuario,
  p.nome AS paciente_nome,
  p.idade,
  p.diagnostico_base,
  p.nivel_suporte,
  p.protocolo_ativo,
  p.status,
  u.nome AS terapeuta_responsavel,
  COALESCE(b.latencia_basal_ms, 820) AS latencia_basal_ms,
  COALESCE(a.latencia_atual_ms, p.meta_latencia_ms) AS latencia_atual_ms,
  COALESCE(a.desvio_padrao_atual_ms, 26) AS desvio_padrao_atual_ms,
  COALESCE(a.ganho_total_percentual, 0.0) AS reducao_latencia_pct,
  COALESCE(a.sincronia_atual_pct, 86) AS precisao_sincronia_pct,
  COALESCE(a.total_sessoes_realizadas, 0) AS total_sessoes_realizadas,
  a.data_ultima_sessao
FROM public.pacientes_alunos p
LEFT JOIN public.usuarios u ON p.terapeuta_responsavel_id = u.id
LEFT JOIN basal b ON p.prontuario = b.prontuario
LEFT JOIN atual a ON p.prontuario = a.prontuario;

-- 2. View de Resumo da Prática do Terapeuta (respeita RLS do chamador)
CREATE OR REPLACE VIEW public.vw_painel_terapeuta_resumo
WITH (security_invoker = true) AS
SELECT
  u.id AS terapeuta_id,
  u.nome AS terapeuta_nome,
  u.registro_profissional,
  COUNT(DISTINCT p.id) AS total_pacientes_atendidos,
  COALESCE(SUM(c.total_sessoes_realizadas), 0) AS total_sessoes_acumuladas,
  COALESCE(ROUND(AVG(c.reducao_latencia_pct), 1), 0.0) AS media_reducao_latencia_coorte_pct,
  COALESCE(ROUND(AVG(c.precisao_sincronia_pct), 1), 0.0) AS media_sincronia_ritmica_pct
FROM public.usuarios u
LEFT JOIN public.pacientes_alunos p ON p.terapeuta_responsavel_id = u.id
LEFT JOIN public.vw_coorte_progresso_clinico c ON c.prontuario = p.prontuario
WHERE u.role = 'terapeuta'
GROUP BY u.id, u.nome, u.registro_profissional;

-- 3. Função SQL para Cálculo Instantâneo de Ganho Neuromotor (SECURITY INVOKER: respeita RLS)
CREATE OR REPLACE FUNCTION public.fn_calcular_ganho_latencia(p_prontuario VARCHAR)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_basal INT;
  v_atual INT;
  v_reducao NUMERIC;
  v_desvio INT;
  v_total INT;
BEGIN
  SELECT latencia_media_ms INTO v_basal
  FROM public.historico_latencia_longitudinal
  WHERE prontuario = p_prontuario
  ORDER BY sessao_numero ASC LIMIT 1;

  SELECT latencia_media_ms, desvio_padrao_ms, reducao_percentual, sessao_numero
  INTO v_atual, v_desvio, v_reducao, v_total
  FROM public.historico_latencia_longitudinal
  WHERE prontuario = p_prontuario
  ORDER BY sessao_numero DESC LIMIT 1;

  RETURN jsonb_build_object(
    'prontuario', p_prontuario,
    'latencia_basal_ms', COALESCE(v_basal, 820),
    'latencia_atual_ms', COALESCE(v_atual, 440),
    'reducao_ms', COALESCE(v_basal - v_atual, 0),
    'reducao_percentual', COALESCE(v_reducao, 0.0),
    'desvio_padrao_ms', COALESCE(v_desvio, 26),
    'total_sessoes', COALESCE(v_total, 0),
    'estabilidade_alta', (COALESCE(v_desvio, 99) <= 30)
  );
END;
$$;
