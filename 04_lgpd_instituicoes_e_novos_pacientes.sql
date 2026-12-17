-- =============================================================================
-- SONIKRA - ECOSSISTEMA DIGITAL DE MUSICOTERAPIA ADAPTATIVA
-- SCRIPT SQL: ATUALIZAÇÃO LGPD, INSTITUIÇÕES, PROFISSIONAIS E 30 PACIENTES
-- ARQUIVO: 04_lgpd_instituicoes_e_novos_pacientes.sql
-- =============================================================================
-- Este script executa:
-- 1. Criação da tabela de Instituições parceiras com identificação do RT (Responsável Técnico).
-- 2. Expansão da tabela de pacientes com salvaguardas LGPD e campos completos.
-- 3. Criação da tabela associativa de profissionais cadastrados para cada paciente.
-- 4. Políticas RLS (Row Level Security) estritas em conformidade com a LGPD (Art. 11, II, "a").
-- 5. Povoamento das 6 instituições, novos profissionais e 30 pacientes nas 6 condições clínicas.
-- =============================================================================

-- 1. TABELA DE INSTITUIÇÕES (CLÍNICAS, APAES, HOSPITAIS, ESCOLAS)
CREATE TABLE IF NOT EXISTS public.instituicoes (
  id VARCHAR(100) PRIMARY KEY,
  razao_social VARCHAR(255) NOT NULL,
  nome_fantasia VARCHAR(255) NOT NULL,
  cnpj VARCHAR(30) UNIQUE NOT NULL,
  tipo VARCHAR(50) NOT NULL,
  responsavel_tecnico_nome VARCHAR(255) NOT NULL,
  responsavel_tecnico_registro VARCHAR(100) NOT NULL,
  responsavel_tecnico_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  telefone VARCHAR(50),
  email VARCHAR(255),
  cep VARCHAR(20),
  endereco TEXT,
  cidade VARCHAR(100),
  uf VARCHAR(10),
  status VARCHAR(50) DEFAULT 'Ativa',
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Garante coluna responsavel_tecnico_id caso a tabela instituicoes já exista de versão anterior
ALTER TABLE public.instituicoes
  ADD COLUMN IF NOT EXISTS responsavel_tecnico_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL;

-- 2. ATUALIZAÇÃO DA TABELA DE PACIENTES PARA CONFORMIDADE LGPD
ALTER TABLE public.pacientes_alunos
  ADD COLUMN IF NOT EXISTS condicao_perfil VARCHAR(100),
  ADD COLUMN IF NOT EXISTS cid VARCHAR(50),
  ADD COLUMN IF NOT EXISTS instituicao_id VARCHAR(100) REFERENCES public.instituicoes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS instituicao_nome VARCHAR(255),
  ADD COLUMN IF NOT EXISTS responsavel_tecnico_nome VARCHAR(255),
  ADD COLUMN IF NOT EXISTS profissionais_autorizados_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS tutor_nome VARCHAR(255),
  ADD COLUMN IF NOT EXISTS tutor_parentesco VARCHAR(50),
  ADD COLUMN IF NOT EXISTS tutor_telefone VARCHAR(50),
  ADD COLUMN IF NOT EXISTS tutor_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS cep VARCHAR(20),
  ADD COLUMN IF NOT EXISTS endereco TEXT,
  ADD COLUMN IF NOT EXISTS cidade VARCHAR(100),
  ADD COLUMN IF NOT EXISTS uf VARCHAR(10),
  ADD COLUMN IF NOT EXISTS observacoes_clinicas_lgpd TEXT;

-- 3. TABELA DE EQUIPE MULTIPROFISSIONAL VINCULADA AO PACIENTE (LGPD)
CREATE TABLE IF NOT EXISTS public.paciente_profissionais_autorizados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paciente_id UUID REFERENCES public.pacientes_alunos(id) ON DELETE CASCADE,
  prontuario VARCHAR(50) NOT NULL,
  profissional_usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE,
  profissional_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE,
  papel_clinico VARCHAR(100) NOT NULL DEFAULT 'Musicoterapeuta Designado',
  data_atribuicao TIMESTAMPTZ DEFAULT NOW(),
  ativo BOOLEAN DEFAULT TRUE,
  UNIQUE(paciente_id, profissional_usuario_id)
);

-- Garante coluna profissional_id caso a tabela já exista de versão anterior
ALTER TABLE public.paciente_profissionais_autorizados
  ADD COLUMN IF NOT EXISTS profissional_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE;

-- 4. POLÍTICAS DE ROW LEVEL SECURITY (RLS) - LGPD ESTRITA (ART. 11, II, "A")
-- "Os prontuários só devem ser visualizados e tratados pelos profissionais
--  cadastrados para aquele paciente e o profissional responsável-técnico pela instituição"
ALTER TABLE public.instituicoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paciente_profissionais_autorizados ENABLE ROW LEVEL SECURITY;

-- Função centralizada de autorização LGPD (exclusivamente por UUID imutável; sem match por nome/e-mail)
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
          -- Responsável Técnico (RT) exclusivo da instituição do paciente (por UUID)
          (p.instituicao_id IS NOT NULL AND public.fn_usuario_rt_instituicao(p.instituicao_id))
          -- Profissional designado diretamente ao paciente (exclusivamente por UUID)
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

-- Visualização restrita de instituições (admin, RT ou profissionais vinculados à instituição)
DROP POLICY IF EXISTS "Instituicoes visiveis para usuarios autenticados" ON public.instituicoes;
DROP POLICY IF EXISTS "Instituicoes visiveis para usuarios vinculados ou admin" ON public.instituicoes;
CREATE POLICY "Instituicoes visiveis para usuarios vinculados ou admin" ON public.instituicoes
  FOR SELECT TO authenticated
  USING (
    public.fn_is_admin()
    OR public.fn_usuario_rt_instituicao(id)
    OR EXISTS (
      SELECT 1
      FROM public.pacientes_alunos p
      WHERE p.instituicao_id = public.instituicoes.id
        AND (
          public.fn_usuario_autorizado_paciente(p.id)
          OR public.fn_cuidador_vinculado_paciente(p.id)
        )
    )
  );

DROP POLICY IF EXISTS "Apenas admin gerencia instituicoes" ON public.instituicoes;
CREATE POLICY "Apenas admin gerencia instituicoes" ON public.instituicoes
  FOR ALL TO authenticated
  USING (public.fn_is_admin())
  WITH CHECK (public.fn_is_admin());

-- Políticas RLS para equipe multiprofissional autorizada por paciente
DROP POLICY IF EXISTS "Equipe autorizada visualiza vinculos profissionais" ON public.paciente_profissionais_autorizados;
CREATE POLICY "Equipe autorizada visualiza vinculos profissionais" ON public.paciente_profissionais_autorizados
  FOR SELECT TO authenticated
  USING (
    public.fn_is_admin()
    OR profissional_usuario_id = public.fn_current_usuario_id()
    OR profissional_id = public.fn_current_usuario_id()
    OR public.fn_usuario_autorizado_paciente(paciente_id)
  );

DROP POLICY IF EXISTS "Admin ou RT gerencia vinculos profissionais do paciente" ON public.paciente_profissionais_autorizados;
CREATE POLICY "Admin ou RT gerencia vinculos profissionais do paciente" ON public.paciente_profissionais_autorizados
  FOR ALL TO authenticated
  USING (
    public.fn_is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.pacientes_alunos p
      WHERE p.id = public.paciente_profissionais_autorizados.paciente_id
        AND p.instituicao_id IS NOT NULL
        AND public.fn_usuario_rt_instituicao(p.instituicao_id)
    )
  )
  WITH CHECK (
    public.fn_is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.pacientes_alunos p
      WHERE p.id = public.paciente_profissionais_autorizados.paciente_id
        AND p.instituicao_id IS NOT NULL
        AND public.fn_usuario_rt_instituicao(p.instituicao_id)
    )
  );

-- Remoção da política genérica antiga de pacientes (se existir) e separação estrita por ação
DROP POLICY IF EXISTS "Terapeutas visualizam pacientes sob seus cuidados" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "LGPD_Prontuario_Restrito_Profissional_e_RT" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "Profissionais autorizados inserem pacientes" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "Profissionais autorizados atualizam pacientes vinculados" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "Apenas admin exclui prontuario de paciente" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "Cuidadores visualizam apenas dependentes vinculados" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "LGPD_Prontuario_Select_Autorizado" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "LGPD_Prontuario_Insert_Profissional_e_RT" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "LGPD_Prontuario_Update_Profissional_e_RT" ON public.pacientes_alunos;
DROP POLICY IF EXISTS "LGPD_Prontuario_Delete_Admin" ON public.pacientes_alunos;

-- Leitura de prontuário: profissional autorizado/RT/admin OU cuidador vinculado (somente SELECT)
CREATE POLICY "LGPD_Prontuario_Select_Autorizado" ON public.pacientes_alunos
  FOR SELECT TO authenticated
  USING (
    public.fn_usuario_autorizado_paciente(id)
    OR public.fn_cuidador_vinculado_paciente(id)
  );

-- Inserção de prontuário: admin, RT da instituição ou terapeuta responsável
CREATE POLICY "LGPD_Prontuario_Insert_Profissional_e_RT" ON public.pacientes_alunos
  FOR INSERT TO authenticated
  WITH CHECK (
    public.fn_is_admin()
    OR (
      public.fn_current_user_role() = 'terapeuta'::user_role
      AND (
        terapeuta_responsavel_id = public.fn_current_usuario_id()
        OR (instituicao_id IS NOT NULL AND public.fn_usuario_rt_instituicao(instituicao_id))
      )
    )
  );

-- Atualização de prontuário: exclusivamente profissionais autorizados, RT da instituição ou admin
CREATE POLICY "LGPD_Prontuario_Update_Profissional_e_RT" ON public.pacientes_alunos
  FOR UPDATE TO authenticated
  USING (public.fn_usuario_autorizado_paciente(id))
  WITH CHECK (public.fn_usuario_autorizado_paciente(id));

-- Exclusão de prontuário: exclusivamente administrador (governança)
CREATE POLICY "LGPD_Prontuario_Delete_Admin" ON public.pacientes_alunos
  FOR DELETE TO authenticated
  USING (public.fn_is_admin());

-- M-06: Proteção em nível de coluna em pacientes_alunos (apenas admin ou RT da instituição pode alterar vínculos/instituição)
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

-- =============================================================================
-- 5. POVOAMENTO DAS INSTITUIÇÕES (IDEMPOTENTE POR ID OU CNPJ)
-- =============================================================================
DO $$
DECLARE
  v_inst RECORD;
  v_existing_id VARCHAR(100);
BEGIN
  FOR v_inst IN
    SELECT *
    FROM (
      VALUES
        (
          'inst-sonikra',
          'Centro Clínico Sonikra de Neuroreabilitação e Pesquisa Ltda',
          'Sonikra Clinical Music Care (Matriz SP)',
          '45.123.789/0001-80',
          'Clínica',
          'Dra. Helena Valente',
          'CRM 149.204/SP · RT Clínica',
          '(11) 3456-7800',
          'diretoria@sonikra.med.br',
          '01310-100',
          'Av. Paulista, 1000 - Cerqueira César',
          'São Paulo',
          'SP',
          'Ativa'
        ),
        (
          'inst-apae-sp',
          'Associação de Pais e Amigos dos Excepcionais de São Paulo',
          'APAE Regional São Paulo - Unidade Inclusiva',
          '12.345.678/0001-90',
          'APAE',
          'Dr. Roberto Silva',
          'CRMT 0398/SP · RT Multidisciplinar',
          '(11) 5080-7000',
          'saude.inclusiva@apaesp.org.br',
          '04038-001',
          'Rua Loefgren, 2109 - Vila Clementino',
          'São Paulo',
          'SP',
          'Ativa'
        ),
        (
          'inst-neuroaprender',
          'Instituto NeuroAprender de Apoio Pedagógico e Terapêutico Ltda',
          'Instituto NeuroAprender',
          '23.456.789/0001-01',
          'Instituto',
          'Dra. Camila Figueiredo',
          'CRMT 0621/SP · CRP 06/98214',
          '(11) 3812-4500',
          'contato@neuroaprender.com.br',
          '05425-070',
          'Rua dos Pinheiros, 850 - Pinheiros',
          'São Paulo',
          'SP',
          'Ativa'
        ),
        (
          'inst-hosp-sta-catarina',
          'Hospital Infantil e Maternidade Santa Catarina S/A',
          'Hospital Infantil Santa Catarina (Ala Neurofuncional)',
          '34.567.890/0001-12',
          'Hospital',
          'Dr. Thiago Albuquerque',
          'CRMT 0512/SP · Crefito 3/14022',
          '(11) 3016-4000',
          'pediatria.nmt@santacatarina.org.br',
          '01414-001',
          'Av. Brigadeiro Luís Antônio, 2800 - Jardim Paulista',
          'São Paulo',
          'SP',
          'Ativa'
        ),
        (
          'inst-esperanca-down',
          'Associação Esperança Down de Desenvolvimento e Reabilitação',
          'Associação Esperança Down',
          '56.789.012/0001-23',
          'Escola Inclusiva',
          'Dra. Beatriz Santos',
          'CRMT 0482/SP · Crefito 3/10892',
          '(11) 2295-8800',
          'atendimento@esperancadown.org.br',
          '03080-000',
          'Rua Tuiuti, 1420 - Tatuapé',
          'São Paulo',
          'SP',
          'Ativa'
        ),
        (
          'inst-colibri',
          'Clínica Colibri de Desenvolvimento Neurofuncional Integrado Ltda',
          'Clínica Colibri de Neuroterapias',
          '67.890.123/0001-34',
          'Clínica',
          'Dr. Marcelo Prado',
          'CRMT 0734/SP · Neuroreabilitação',
          '(11) 4125-9000',
          'clinico@clinicacolibri.com.br',
          '09750-000',
          'Rua Marechal Deodoro, 1800 - Centro',
          'São Bernardo do Campo',
          'SP',
          'Ativa'
        )
    ) AS t(
      id, razao_social, nome_fantasia, cnpj, tipo,
      responsavel_tecnico_nome, responsavel_tecnico_registro,
      telefone, email, cep, endereco, cidade, uf, status
    )
  LOOP
    SELECT i.id
      INTO v_existing_id
    FROM public.instituicoes i
    WHERE i.id = v_inst.id OR i.cnpj = v_inst.cnpj
    ORDER BY (i.id = v_inst.id) DESC
    LIMIT 1;

    IF v_existing_id IS NOT NULL THEN
      UPDATE public.instituicoes
      SET
        responsavel_tecnico_nome = v_inst.responsavel_tecnico_nome,
        responsavel_tecnico_registro = v_inst.responsavel_tecnico_registro,
        telefone = v_inst.telefone,
        email = v_inst.email,
        atualizado_em = NOW()
      WHERE id = v_existing_id;
    ELSE
      INSERT INTO public.instituicoes (
        id, razao_social, nome_fantasia, cnpj, tipo,
        responsavel_tecnico_nome, responsavel_tecnico_registro,
        telefone, email, cep, endereco, cidade, uf, status
      ) VALUES (
        v_inst.id, v_inst.razao_social, v_inst.nome_fantasia, v_inst.cnpj, v_inst.tipo,
        v_inst.responsavel_tecnico_nome, v_inst.responsavel_tecnico_registro,
        v_inst.telefone, v_inst.email, v_inst.cep, v_inst.endereco, v_inst.cidade, v_inst.uf, v_inst.status
      );
    END IF;
  END LOOP;
END $$;

-- =============================================================================
-- 6. POVOAMENTO DOS PROFISSIONAIS CLÍNICOS
-- =============================================================================
INSERT INTO public.usuarios (id, email, nome, role, avatar, cargo, registro_profissional, telefone)
VALUES
  (
    'a5555555-5555-5555-5555-555555555555',
    'thiago.albuquerque@sonikra.med.br',
    'Dr. Thiago Albuquerque',
    'terapeuta',
    'TA',
    'Musicoterapeuta Neurológico Hospitalar (RT Hospital Sta. Catarina)',
    'CRMT 0512/SP · Crefito 3/14022',
    '(11) 3016-4000'
  ),
  (
    'a6666666-6666-6666-6666-666666666666',
    'camila.figueiredo@neuroaprender.com.br',
    'Dra. Camila Figueiredo',
    'terapeuta',
    'CF',
    'Musicoterapeuta & Neuropsicóloga (RT NeuroAprender)',
    'CRMT 0621/SP · CRP 06/98214',
    '(11) 3812-4500'
  ),
  (
    'a7777777-7777-7777-7777-777777777777',
    'marcelo.prado@clinicacolibri.com.br',
    'Dr. Marcelo Prado',
    'terapeuta',
    'MP',
    'Musicoterapeuta Clínico Sensorial (RT Clínica Colibri)',
    'CRMT 0734/SP',
    '(11) 4125-9000'
  ),
  (
    'a8888888-8888-8888-8888-888888888888',
    'roberto.silva@apaesp.org.br',
    'Dr. Roberto Silva',
    'terapeuta',
    'RS',
    'Musicoterapeuta Responsável Técnico da APAE SP',
    'CRMT 0398/SP · RT Multidisciplinar',
    '(11) 5080-7000'
  )
ON CONFLICT (email) DO UPDATE SET
  nome = EXCLUDED.nome,
  cargo = EXCLUDED.cargo,
  registro_profissional = EXCLUDED.registro_profissional;

-- =============================================================================
-- 7. POVOAMENTO DOS 30 PACIENTES FICTÍCIOS NAS 6 CONDIÇÕES CLÍNICAS
-- =============================================================================
INSERT INTO public.pacientes_alunos (
  prontuario, nome, idade, data_nascimento, condicao_perfil,
  diagnostico_base, cid, nivel_suporte, perfil_sensorial, protocolo_ativo,
  meta_latencia_ms, status, instituicao_id, instituicao_nome, responsavel_tecnico_nome,
  profissionais_autorizados_ids, tutor_nome, tutor_parentesco, tutor_telefone, tutor_email,
  cep, endereco, cidade, uf, observacoes_clinicas_lgpd
)
SELECT
  v.prontuario,
  v.nome,
  v.idade::INT,
  v.data_nascimento::DATE,
  v.condicao_perfil,
  v.diagnostico_base,
  v.cid,
  v.nivel_suporte,
  v.perfil_sensorial,
  v.protocolo_ativo,
  v.meta_latencia_ms::INT,
  v.status::patient_status,
  (
    SELECT i.id
    FROM public.instituicoes i
    WHERE i.id = v.instituicao_id
       OR i.cnpj = CASE v.instituicao_id
         WHEN 'inst-sonikra' THEN '45.123.789/0001-80'
         WHEN 'inst-apae-sp' THEN '12.345.678/0001-90'
         WHEN 'inst-neuroaprender' THEN '23.456.789/0001-01'
         WHEN 'inst-hosp-sta-catarina' THEN '34.567.890/0001-12'
         WHEN 'inst-esperanca-down' THEN '56.789.012/0001-23'
         WHEN 'inst-colibri' THEN '67.890.123/0001-34'
         ELSE NULL
       END
    ORDER BY (i.id = v.instituicao_id) DESC
    LIMIT 1
  ),
  v.instituicao_nome,
  v.responsavel_tecnico_nome,
  v.profissionais_autorizados_ids,
  v.tutor_nome,
  v.tutor_parentesco,
  v.tutor_telefone,
  v.tutor_email,
  v.cep,
  v.endereco,
  v.cidade,
  v.uf,
  v.observacoes_clinicas_lgpd
FROM (
VALUES
  -- GRUPO 1: TEA (5 Pacientes)
  (
    '#NH-TEA01', 'Lucas Mendonça', 9, '2017-04-12', 'TEA (Níveis 1, 2 ou 3)',
    'TEA Nível 2 de Suporte (DSM-5 / CID-11 6A02.1)', 'CID-11 6A02.1 / F84.0', 'Nível 2 (Moderado)',
    'Hipersensibilidade auditiva acima de 4.5 kHz; resposta imediata a marimba em modo pentatônico.',
    'NMT Intervenção Sensório-Motora Adaptada (RAS + TIMP)', 440, 'Em Sessão',
    'inst-sonikra', 'Centro Clínico Sonikra (Matriz SP)', 'Dra. Helena Valente',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Marina Mendonça', 'Mãe', '(11) 9 8765-4321', 'marina.mendonca@email.com',
    '01310-100', 'Av. Paulista, 1200 - Cerqueira César', 'São Paulo', 'SP',
    'Redução sustentada de latência de 820ms para 438ms. Autorização de prontuário sob protocolo LGPD-RES-2024.'
  ),
  (
    '#NH-TEA02', 'Gabriel Pires Castilho', 6, '2020-03-15', 'TEA (Níveis 1, 2 ou 3)',
    'TEA Nível 1 • Linguagem Preservada com Rigidez Cognitiva', 'CID-11 6A02.0 / F84.5', 'Nível 1 (Leve)',
    'Interesse fixo em escalas ascendentes; boa modulação em 68 BPM.',
    'Flexibilização Cognitiva por Variação Rítmica MACT', 410, 'Aguardando',
    'inst-sonikra', 'Centro Clínico Sonikra (Matriz SP)', 'Dra. Helena Valente',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Priscila Castilho', 'Mãe', '(11) 9 9123-4567', 'priscila.castilho@email.com',
    '04530-001', 'Rua Joaquim Floriano, 460 - Itaim Bibi', 'São Paulo', 'SP',
    'Treino de transição com metrônomo visual suave. Resposta tátil estável no Prado Sensorial.'
  ),
  (
    '#NH-TEA03', 'Matheus Silva Vasconcelos', 12, '2014-08-20', 'TEA (Níveis 1, 2 ou 3)',
    'TEA Nível 3 de Suporte com Não-Verbalidade', 'CID-11 6A02.2 / F84.0', 'Nível 3 (Basal)',
    'Busca proprioceptiva intensa por graves; aversão a agudos estridentes.',
    'Comunicação Musical Aumentativa e Ancoragem Proprioceptiva', 540, 'Aguardando',
    'inst-sonikra', 'Centro Clínico Sonikra (Matriz SP)', 'Dra. Helena Valente',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Eduardo Vasconcelos', 'Pai', '(11) 9 8234-5678', 'eduardo.vasconcelos@email.com',
    '02012-000', 'Rua Voluntários da Pátria, 1100 - Santana', 'São Paulo', 'SP',
    'Acompanhamento com co-terapia e fonoaudiologia integrada. Envelopes de ataque em 90ms.'
  ),
  (
    '#NH-TEA04', 'Lara Bittencourt', 8, '2018-06-11', 'TEA (Níveis 1, 2 ou 3)',
    'TEA Nível 2 • Dificuldade em Atenção Compartilhada', 'CID-11 6A02.1 / F84.0', 'Nível 2 (Moderado)',
    'Resposta relaxante a handpan e sinos tibetanos afinados em 432 Hz.',
    'Regulação Tonal em Modo Dórico e Contato Ocular Guiado', 470, 'Em Sessão',
    'inst-sonikra', 'Centro Clínico Sonikra (Matriz SP)', 'Dra. Helena Valente',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Juliana Bittencourt', 'Mãe', '(11) 9 7345-6789', 'juliana.bittencourt@email.com',
    '05001-000', 'Av. Francisco Matarazzo, 750 - Água Branca', 'São Paulo', 'SP',
    'Ganho no tempo de permanência sentado de 4min para 16min consecutivos.'
  ),
  (
    '#NH-TEA05', 'Enzo Rodrigues Neves', 10, '2016-11-04', 'TEA (Níveis 1, 2 ou 3)',
    'TEA Nível 2 com Apraxia de Fala Infantil', 'CID-11 6A02.1 / F80.0', 'Nível 2 (Moderado)',
    'Excelente imitação rítmica quando acompanhado de entonação melódica prévia (MIT).',
    'Terapia de Entonação Melódica (MIT) + Estimulação Rítmica Oral', 450, 'Concluído',
    'inst-sonikra', 'Centro Clínico Sonikra (Matriz SP)', 'Dra. Helena Valente',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Claudia Neves', 'Mãe', '(11) 9 6456-7890', 'claudia.neves@email.com',
    '03102-000', 'Rua da Mooca, 1850 - Mooca', 'São Paulo', 'SP',
    'Concluiu ciclo de 20 sessões com ampliação do repertório vocal e produção espontânea de dissílabos.'
  ),

  -- GRUPO 2: DEFICIÊNCIA INTELECTUAL (5 Pacientes)
  (
    '#NH-DI01', 'Felipe Augusto Antunes', 14, '2012-02-18', 'Deficiência Intelectual',
    'Deficiência Intelectual Moderada com Déficit Adaptativo', 'CID-11 6A00.1 / F71', 'Nível 2 (Moderado)',
    'Necessidade de instruções com apoio sonoro contínuo e repetição cadenciada.',
    'Treino de Funções Executivas e Sequenciamento Sonoro', 510, 'Em Sessão',
    'inst-apae-sp', 'APAE Regional São Paulo', 'Dr. Roberto Silva',
    ARRAY['a8888888-8888-8888-8888-888888888888', 'roberto.silva@apaesp.org.br', 'user-admin'],
    'Marta Antunes', 'Mãe', '(11) 9 9567-8901', 'marta.antunes@email.com',
    '04038-001', 'Rua Domingos de Morais, 2200 - Vila Mariana', 'São Paulo', 'SP',
    'Protocolo de causa e efeito melódico para consolidação de noções de ordem e causalidade.'
  ),
  (
    '#NH-DI02', 'Beatriz Fagundes Lima', 11, '2015-05-22', 'Deficiência Intelectual',
    'Deficiência Intelectual Leve • Atraso na Aprendizagem Escolar', 'CID-11 6A00.0 / F70', 'Nível 1 (Leve)',
    'Motivação elevada com instrumentos de percussão melódica (xilofone macio).',
    'Associação Mnemônica Rítmica para Alfabetização', 430, 'Aguardando',
    'inst-apae-sp', 'APAE Regional São Paulo', 'Dr. Roberto Silva',
    ARRAY['a8888888-8888-8888-8888-888888888888', 'roberto.silva@apaesp.org.br', 'user-admin'],
    'Silvia Fagundes', 'Tia / Tutora Legal', '(11) 9 8678-9012', 'silvia.fagundes@email.com',
    '04111-000', 'Rua Vergueiro, 3100 - Chácara Klabin', 'São Paulo', 'SP',
    'Excelente adesão ao aplicativo de treino em casa supervisionado pela tutora.'
  ),
  (
    '#NH-DI03', 'Thiago Nogueira Ramos', 16, '2010-09-08', 'Deficiência Intelectual',
    'Deficiência Intelectual Grave com Limitação Expressiva', 'CID-11 6A00.2 / F72', 'Nível 3 (Basal)',
    'Responde prioritariamente a vibração física (estímulo somatossensorial).',
    'Estimulação Vibroacústica e Conexão Interpessoal Segura', 590, 'Em Sessão',
    'inst-apae-sp', 'APAE Regional São Paulo', 'Dr. Roberto Silva',
    ARRAY['a8888888-8888-8888-8888-888888888888', 'roberto.silva@apaesp.org.br', 'user-admin'],
    'Jorge Ramos', 'Pai', '(11) 9 7789-0123', 'jorge.ramos@email.com',
    '04208-000', 'Rua Silva Bueno, 1500 - Ipiranga', 'São Paulo', 'SP',
    'Trabalho focado em redução de estresse e relaxamento neuromuscular com frequências graves.'
  ),
  (
    '#NH-DI04', 'Yasmin Correia Santos', 13, '2013-10-30', 'Deficiência Intelectual',
    'Deficiência Intelectual Moderada Associada a Microcefalia', 'CID-11 6A00.1 / Q02', 'Nível 2 (Moderado)',
    'Interesse vivo por cantigas tradicionais com modulação harmônica simples.',
    'Estruturação Melódica Diária e Socialização Grupal', 480, 'Aguardando',
    'inst-apae-sp', 'APAE Regional São Paulo', 'Dr. Roberto Silva',
    ARRAY['a8888888-8888-8888-8888-888888888888', 'roberto.silva@apaesp.org.br', 'user-admin'],
    'Daniela Correia', 'Mãe', '(11) 9 6890-1234', 'daniela.correia@email.com',
    '04304-000', 'Av. Jabaquara, 1900 - Mirandópolis', 'São Paulo', 'SP',
    'Ganhos na iniciativa de cumprimentar e participar do coral terapêutico da APAE.'
  ),
  (
    '#NH-DI05', 'Otávio Martins Prado', 15, '2011-04-14', 'Deficiência Intelectual',
    'Deficiência Intelectual Leve com Dificuldades de Regulação Emocional', 'CID-11 6A00.0 / F70', 'Nível 1 (Leve)',
    'Agitação transitória em ambientes ruidosos; excelente regulação em 60 BPM.',
    'Autonomia Emocional por Ancoragem Rítmica Respiratória', 440, 'Concluído',
    'inst-apae-sp', 'APAE Regional São Paulo', 'Dr. Roberto Silva',
    ARRAY['a8888888-8888-8888-8888-888888888888', 'roberto.silva@apaesp.org.br', 'user-admin'],
    'Luciana Martins', 'Mãe', '(11) 9 5901-2345', 'luciana.martins@email.com',
    '04143-000', 'Rua Carneiro da Silva, 250 - Saúde', 'São Paulo', 'SP',
    'Alta do módulo intensivo; encaminhado para grupo de manutenção e vivências musicais.'
  ),

  -- GRUPO 3: ATRASO MOTOR / COORDENAÇÃO (5 Pacientes)
  (
    '#NH-MOT01', 'Arthur Brandão Ribeiro', 7, '2019-07-03', 'Atraso Motor / Coordenação',
    'Transtorno do Desenvolvimento da Coordenação (TDC / Dispraxia)', 'CID-11 6A04 / F82', 'Nível 2 (Moderado)',
    'Dificuldade na preensão palmar; ritmo auditivo fornece pista compensatória precisa.',
    'TIMP (Treinamento Musical de Padrões Motores) Bimanual', 420, 'Em Sessão',
    'inst-hosp-sta-catarina', 'Hospital Infantil Santa Catarina', 'Dr. Thiago Albuquerque',
    ARRAY['a5555555-5555-5555-5555-555555555555', 'thiago.albuquerque@sonikra.med.br', 'user-admin'],
    'Carla Brandão', 'Mãe', '(11) 9 9012-3456', 'carla.brandao@email.com',
    '01414-001', 'Al. Campinas, 950 - Jardim Paulista', 'São Paulo', 'SP',
    'Melhora de 32% no tempo de alcance e toque sincrônico nos pads laterais.'
  ),
  (
    '#NH-MOT02', 'Helena Costa Meirelles', 10, '2016-08-25', 'Atraso Motor / Coordenação',
    'Paralisia Cerebral Espástica Diparética • GMFCS Nível II', 'CID-11 8D20 / G80.1', 'Nível 2 (Moderado)',
    'Espasticidade moderada de membros superiores com encurtamento de flexores.',
    'Treinamento de Extensão Guiada por Feedback Auditivo Sincronizado', 490, 'Em Sessão',
    'inst-hosp-sta-catarina', 'Hospital Infantil Santa Catarina', 'Dr. Thiago Albuquerque',
    ARRAY['a5555555-5555-5555-5555-555555555555', 'thiago.albuquerque@sonikra.med.br', 'user-admin'],
    'Marcelo Meirelles', 'Pai', '(11) 9 8123-4560', 'marcelo.meirelles@email.com',
    '01402-000', 'Rua Bela Cintra, 1400 - Consolação', 'São Paulo', 'SP',
    'Ganho na amplitude articular de punho direito em 18 graus monitorado pela telemetria.'
  ),
  (
    '#NH-MOT03', 'Rodrigo Bueno Faria', 8, '2018-09-17', 'Atraso Motor / Coordenação',
    'Hipotonia Congênita Benigna com Atraso nos Marcos Motores', 'CID-11 8C70 / P94.2', 'Nível 1 (Leve)',
    'Necessidade de estímulos rítmicos marcados com andamento moderado (72 BPM).',
    'Tonificação Neuromuscular por Resposta Percussiva', 460, 'Aguardando',
    'inst-hosp-sta-catarina', 'Hospital Infantil Santa Catarina', 'Dr. Thiago Albuquerque',
    ARRAY['a5555555-5555-5555-5555-555555555555', 'thiago.albuquerque@sonikra.med.br', 'user-admin'],
    'Fabiana Faria', 'Mãe', '(11) 9 7234-5671', 'fabiana.faria@email.com',
    '04505-001', 'Rua Pamplona, 1600 - Jardim Paulista', 'São Paulo', 'SP',
    'Postura de tronco estabilizada durante sessões de 15 minutos sentada.'
  ),
  (
    '#NH-MOT04', 'Laura Nery Peixoto', 6, '2020-04-09', 'Atraso Motor / Coordenação',
    'Hemiparesia Direita Pós-AVC Pediátrico Perinatal', 'CID-11 8B20 / I69.8', 'Nível 2 (Moderado)',
    'Negligência parcial do hemicorpo direito; facilitação bimanual por sons emparelhados.',
    'Reabilitação Motora Induzida por Restrição com Suporte Sonoro', 520, 'Em Sessão',
    'inst-hosp-sta-catarina', 'Hospital Infantil Santa Catarina', 'Dr. Thiago Albuquerque',
    ARRAY['a5555555-5555-5555-5555-555555555555', 'thiago.albuquerque@sonikra.med.br', 'user-admin'],
    'Guilherme Peixoto', 'Pai', '(11) 9 6345-6782', 'guilherme.peixoto@email.com',
    '01308-000', 'Rua Augusta, 1800 - Consolação', 'São Paulo', 'SP',
    'Reativação de reflexo de alcance com a mão parética ao buscar o pad sonoro correspondente.'
  ),
  (
    '#NH-MOT05', 'Caio Junqueira Lima', 11, '2015-12-14', 'Atraso Motor / Coordenação',
    'Ataxia Cerebelar Leve • Instabilidade Postural e Dismetria', 'CID-11 8A03 / G11.9', 'Nível 2 (Moderado)',
    'Dificuldade de desaceleração motora; metrônomo melódico atua como balizador espacial.',
    'Estabilização de Dismetria por Calibração Auditivo-Motora', 470, 'Concluído',
    'inst-hosp-sta-catarina', 'Hospital Infantil Santa Catarina', 'Dr. Thiago Albuquerque',
    ARRAY['a5555555-5555-5555-5555-555555555555', 'thiago.albuquerque@sonikra.med.br', 'user-admin'],
    'Lucia Junqueira', 'Mãe', '(11) 9 5456-7893', 'lucia.junqueira@email.com',
    '01423-000', 'Rua Oscar Freire, 1100 - Cerqueira César', 'São Paulo', 'SP',
    'Atingiu redução de tremores intencionais no toque terminal em 45%, consolidando autonomia.'
  ),

  -- GRUPO 4: HIPERSENSIBILIDADE AUDITIVA (5 Pacientes)
  (
    '#NH-HIP01', 'Manuela Rezende Viana', 8, '2018-01-29', 'Hipersensibilidade Auditiva',
    'Hiperacusia Pediátrica & Transtorno do Processamento Auditivo Central (TPAC)', 'CID-11 AB51 / H93.2', 'Nível 2 (Moderado)',
    'Desconforto com sons súbitos (>58 dBA); corte passa-baixas ativo em 3.8 kHz obrigatório.',
    'Dessensibilização Sonora Progressiva Gradual em Modo Lídio', 460, 'Em Sessão',
    'inst-colibri', 'Clínica Colibri de Neuroterapias', 'Dr. Marcelo Prado',
    ARRAY['a7777777-7777-7777-7777-777777777777', 'marcelo.prado@clinicacolibri.com.br', 'user-admin'],
    'Renata Viana', 'Mãe', '(11) 9 9112-2334', 'renata.viana@email.com',
    '09750-000', 'Rua Jurubatuba, 700 - Centro', 'São Bernardo do Campo', 'SP',
    'Limiter ativado a 58 dBA. Tolerou aumento progressivo de 2 dBA a cada 4 sessões.'
  ),
  (
    '#NH-HIP02', 'Davi Lucca Sampaio', 5, '2021-06-18', 'Hipersensibilidade Auditiva',
    'Misofonia Infantil Associada a Sobrecarga Auditiva Escolar', 'CID-11 AB51.Y / F45.8', 'Nível 1 (Leve)',
    'Reatividade a ruídos de mastigação e atrito; conforto com sons de chuva filtrada.',
    'Mascaramento Positivo com Timbres Naturais Suaves', 430, 'Aguardando',
    'inst-colibri', 'Clínica Colibri de Neuroterapias', 'Dr. Marcelo Prado',
    ARRAY['a7777777-7777-7777-7777-777777777777', 'marcelo.prado@clinicacolibri.com.br', 'user-admin'],
    'Carolina Sampaio', 'Mãe', '(11) 9 8223-3445', 'carolina.sampaio@email.com',
    '09720-000', 'Av. Kennedy, 1200 - Anchieta', 'São Bernardo do Campo', 'SP',
    'Recomenda-se uso de protetor atenuador nas aulas de recreio e treino sensorial em casa.'
  ),
  (
    '#NH-HIP03', 'Isabela Monteiro Diniz', 9, '2017-09-12', 'Hipersensibilidade Auditiva',
    'Hipersensibilidade Auditiva no TEA com Resposta de Luta/Fuga', 'CID-11 6A02.1 & AB51', 'Nível 3 (Basal)',
    'Pânico com alarmes ou palmas; ataques lentos (>80ms) essenciais para evitar sobressaltos.',
    'Condicionamento de Segurança Vagal com Tons Puros Graves', 530, 'Em Sessão',
    'inst-colibri', 'Clínica Colibri de Neuroterapias', 'Dr. Marcelo Prado',
    ARRAY['a7777777-7777-7777-7777-777777777777', 'marcelo.prado@clinicacolibri.com.br', 'user-admin'],
    'Thiago Diniz', 'Pai', '(11) 9 7334-4556', 'thiago.diniz@email.com',
    '09080-000', 'Rua das Figueiras, 800 - Jardim', 'Santo André', 'SP',
    'Queda de frequência cardíaca de 14 bpm durante reprodução de escala lídia a 55 dBA.'
  ),
  (
    '#NH-HIP04', 'Murilo Tavares Barreto', 7, '2019-03-08', 'Hipersensibilidade Auditiva',
    'Recrutamento Auditivo por Síndrome Pós-Otite Recorrente', 'CID-11 AB51.0 / H93.2', 'Nível 2 (Moderado)',
    'Faixa dinâmica auditiva estreita (sensação de volume dobra a cada pequeno incremento).',
    'Equalização Dinâmica e Compressão Multibanda Personalizada', 450, 'Aguardando',
    'inst-colibri', 'Clínica Colibri de Neuroterapias', 'Dr. Marcelo Prado',
    ARRAY['a7777777-7777-7777-7777-777777777777', 'marcelo.prado@clinicacolibri.com.br', 'user-admin'],
    'Vanessa Barreto', 'Mãe', '(11) 9 6445-5667', 'vanessa.barreto@email.com',
    '09540-000', 'Rua Goitacazes, 300 - Centro', 'São Caetano do Sul', 'SP',
    'Parecer audiológico em anexo no prontuário. Utilizar perfil acústico 2 (filtro suave).'
  ),
  (
    '#NH-HIP05', 'Clara Meireles Gomes', 11, '2015-11-20', 'Hipersensibilidade Auditiva',
    'Hipersensibilidade Auditiva Seletiva com Bloqueio de Fala', 'CID-11 AB51 / F94.0', 'Nível 1 (Leve)',
    'Permite vocalização quando mascarada com som de chuva suave e marimba quente.',
    'Desbloqueio Vocal com Monitoramento de Retorno Protegido', 420, 'Concluído',
    'inst-colibri', 'Clínica Colibri de Neuroterapias', 'Dr. Marcelo Prado',
    ARRAY['a7777777-7777-7777-7777-777777777777', 'marcelo.prado@clinicacolibri.com.br', 'user-admin'],
    'Sandra Gomes', 'Mãe', '(11) 9 5556-6778', 'sandra.gomes@email.com',
    '09710-000', 'Rua Frei Gaspar, 500 - Rudge Ramos', 'São Bernardo do Campo', 'SP',
    'Alcançou estabilidade de audição em sala de aula comum sem fone de isolamento.'
  ),

  -- GRUPO 5: SÍNDROME DE DOWN (5 Pacientes)
  (
    '#NH-DOW01', 'Benjamin Cardoso Duarte', 6, '2020-05-14', 'Síndrome de Down',
    'Síndrome de Down (Trissomia 21) • Hipotonia e Atraso na Fala', 'CID-11 LD40.0 / Q90.9', 'Nível 2 (Moderado)',
    'Alta responsividade a canções com gestos motores e resposta visual colorida.',
    'Estimulação Global do Neurodesenvolvimento (Fala + Motricidade Oral OMREX)', 480, 'Em Sessão',
    'inst-esperanca-down', 'Associação Esperança Down', 'Dra. Beatriz Santos',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Fernanda Cardoso', 'Mãe', '(11) 9 9667-7889', 'fernanda.cardoso@email.com',
    '03080-000', 'Rua Apucarana, 900 - Tatuapé', 'São Paulo', 'SP',
    'Evolução evidente na coordenação de sopro e vocalização melódica sincronizada.'
  ),
  (
    '#NH-DOW02', 'Alice Vasconcellos Melo', 9, '2017-02-27', 'Síndrome de Down',
    'Síndrome de Down • Foco em Atenção e Dissociação de Membros', 'CID-11 LD40.0 / Q90.9', 'Nível 1 (Leve)',
    'Sociável, aprende com rapidez sequências rítmicas com palmas e passos.',
    'Coordenação Rítmica e Expressão Corporal com Estímulo Sonoro', 440, 'Em Sessão',
    'inst-esperanca-down', 'Associação Esperança Down', 'Dra. Beatriz Santos',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Ricardo Melo', 'Pai', '(11) 9 8778-8990', 'ricardo.melo@email.com',
    '03310-000', 'Rua Cantagalo, 1200 - Tatuapé', 'São Paulo', 'SP',
    'Precisão de batida sincronizada no tempo forte melhorou de 40% para 78%.'
  ),
  (
    '#NH-DOW03', 'Theo Magalhães Costa', 12, '2014-07-19', 'Síndrome de Down',
    'Síndrome de Down com Frouxidão Ligamentar e Atraso Articulatório', 'CID-11 LD40.0 / Q90.9', 'Nível 2 (Moderado)',
    'Necessidade de feedback tátil reforçado ao tocar os pads virtuais.',
    'Exercícios Rítmico-Vocais e Postura Estabilizada', 510, 'Aguardando',
    'inst-esperanca-down', 'Associação Esperança Down', 'Dra. Beatriz Santos',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Patrícia Magalhães', 'Mãe', '(11) 9 7889-9001', 'patricia.magalhaes@email.com',
    '03333-000', 'Rua Emílio Mallet, 850 - Vila Gomes Cardim', 'São Paulo', 'SP',
    'Excelente interação com o tutor nas sessões recomendadas do Portal Cuidador.'
  ),
  (
    '#NH-DOW04', 'Heloísa Figueira Bueno', 4, '2022-09-02', 'Síndrome de Down',
    'Síndrome de Down • Intervenção Precoce (0 a 4 anos)', 'CID-11 LD40.0 / Q90.9', 'Nível 2 (Moderado)',
    'Exploração sensorial lúdica com texturas e timbres suaves de água.',
    'Intervenção Neuroauditiva Precoce e Causa/Efeito Tátil', 550, 'Em Sessão',
    'inst-esperanca-down', 'Associação Esperança Down', 'Dra. Beatriz Santos',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Mariana Figueira', 'Mãe', '(11) 9 6990-0112', 'mariana.figueira@email.com',
    '03120-000', 'Rua Juventus, 400 - Mooca', 'São Paulo', 'SP',
    'Primeiro ciclo de estimulação motora fina com resposta tátil positiva sem aversão.'
  ),
  (
    '#NH-DOW05', 'Pedro Henrique Antunes', 15, '2011-03-25', 'Síndrome de Down',
    'Síndrome de Down • Transição para Autonomia Jovem', 'CID-11 LD40.0 / Q90.9', 'Nível 1 (Leve)',
    'Gosto apurado por percussão; alta motivação em acompanhar batidas constantes.',
    'Prática Instrumental Terapêutica em Conjunto e Regulação', 420, 'Concluído',
    'inst-esperanca-down', 'Associação Esperança Down', 'Dra. Beatriz Santos',
    ARRAY['user-terapeuta', 'user-admin', 'beatriz.santos@sonikra.med.br'],
    'Marcos Antunes', 'Pai', '(11) 9 5101-1223', 'marcos.antunes@email.com',
    '03088-000', 'Rua Serra de Bragança, 1300 - Vila Gomes Cardim', 'São Paulo', 'SP',
    'Autonomia plena alcançada para navegar no Prado Sensorial e iniciar treinos autônomos.'
  ),

  -- GRUPO 6: TDAH / DESREGULAÇÃO VAGAL (5 Pacientes)
  (
    '#NH-TDA01', 'Sofia Ramos Albuquerque', 7, '2019-02-18', 'TDAH / Desregulação Vagal',
    'TDAH Tipo Combinado com Desregulação do Tônus Vagal Autonômico', 'CID-11 6A05.2 / F90.2', 'Nível 1 (Leve)',
    'Dificuldade em desacelerar; hiperreatividade a silêncios bruscos; relaxa com modo dórico.',
    'Regulação do Tônus Vagal por Arrastamento Acústico (60 BPM)', 390, 'Em Sessão',
    'inst-neuroaprender', 'Instituto NeuroAprender', 'Dra. Camila Figueiredo',
    ARRAY['a6666666-6666-6666-6666-666666666666', 'camila.figueiredo@neuroaprender.com.br', 'user-admin'],
    'Renata Ramos', 'Mãe', '(11) 9 9234-5678', 'renata.ramos@email.com',
    '05425-070', 'Rua Fradique Coutinho, 900 - Pinheiros', 'São Paulo', 'SP',
    'Aumento do tempo de foco em tarefas escolares de 7 para 22 minutos após 8 sessões.'
  ),
  (
    '#NH-TDA02', 'Bernardo Guimarães Rocha', 10, '2016-10-12', 'TDAH / Desregulação Vagal',
    'TDAH Predominantemente Desatento • Sobrecarga Sensorial Escolar', 'CID-11 6A05.0 / F90.0', 'Nível 1 (Leve)',
    'Fadiga cognitiva rápida; beneficia-se de andamentos constantes com transições previsíveis.',
    'MACT (Musical Attention Control Training) para Sustentação de Foco', 410, 'Aguardando',
    'inst-neuroaprender', 'Instituto NeuroAprender', 'Dra. Camila Figueiredo',
    ARRAY['a6666666-6666-6666-6666-666666666666', 'camila.figueiredo@neuroaprender.com.br', 'user-admin'],
    'Fábio Rocha', 'Pai', '(11) 9 8345-6789', 'fabio.rocha@email.com',
    '05414-000', 'Rua Teodoro Sampaio, 1400 - Pinheiros', 'São Paulo', 'SP',
    'Uso de fones confortáveis calibrados em 62 dBA. Redução expressiva de erros por impulsividade.'
  ),
  (
    '#NH-TDA03', 'Nicolas Paiva Silveira', 8, '2018-05-07', 'TDAH / Desregulação Vagal',
    'Transtorno Opositor Desafiante (TOD) Secundário a TDAH e Desregulação', 'CID-11 6C90 / F91.3', 'Nível 2 (Moderado)',
    'Resistência a limites verbais diretos; aceitação plena de limites estruturados pela música.',
    'Mediação Comportamental por Dinâmica Sonora e Turn-Taking', 450, 'Em Sessão',
    'inst-neuroaprender', 'Instituto NeuroAprender', 'Dra. Camila Figueiredo',
    ARRAY['a6666666-6666-6666-6666-666666666666', 'camila.figueiredo@neuroaprender.com.br', 'user-admin'],
    'Tatiane Silveira', 'Mãe', '(11) 9 7456-7890', 'tatiane.silveira@email.com',
    '05432-000', 'Rua Mourato Coelho, 1100 - Vila Madalena', 'São Paulo', 'SP',
    'Zero episódios de oposição durante as práticas com o Prado Sensorial com respeito à vez.'
  ),
  (
    '#NH-TDA04', 'Maria Eduarda Brandão', 11, '2015-08-30', 'TDAH / Desregulação Vagal',
    'Ansiedade Generalizada Infantil com Crises de Taquicardia e TDAH', 'CID-11 6B00 / F41.1', 'Nível 1 (Leve)',
    'Respiração curta e superficial; sincronização auditivo-respiratória com metrônomo 56 BPM.',
    'Biofeedback Rítmico Respiratório e Indução Vagal Noturna', 380, 'Aguardando',
    'inst-neuroaprender', 'Instituto NeuroAprender', 'Dra. Camila Figueiredo',
    ARRAY['a6666666-6666-6666-6666-666666666666', 'camila.figueiredo@neuroaprender.com.br', 'user-admin'],
    'Rodrigo Brandão', 'Pai', '(11) 9 6567-8901', 'rodrigo.brandao@email.com',
    '05440-000', 'Rua Harmonia, 600 - Vila Madalena', 'São Paulo', 'SP',
    'Variabilidade da frequência cardíaca (VFC) aumentou em 28%, indicando regulação vagal eficaz.'
  ),
  (
    '#NH-TDA05', 'Lucas Vinicius Dorneles', 12, '2014-12-05', 'TDAH / Desregulação Vagal',
    'TDAH Hiperativo-Impulsivo com Distúrbio Severo de Início do Sono', 'CID-11 6A05.1 / 7A00', 'Nível 1 (Leve)',
    'Agitação psicomotora pré-sono; desliga estímulos com sonoridade de água e sopro.',
    'Desaceleração Psicomotora Crepuscular por Andamento Decrescente', 400, 'Concluído',
    'inst-neuroaprender', 'Instituto NeuroAprender', 'Dra. Camila Figueiredo',
    ARRAY['a6666666-6666-6666-6666-666666666666', 'camila.figueiredo@neuroaprender.com.br', 'user-admin'],
    'Sabrina Dorneles', 'Mãe', '(11) 9 5678-9012', 'sabrina.dorneles@email.com',
    '05406-000', 'Rua Cardeal Arcoverde, 1700 - Pinheiros', 'São Paulo', 'SP',
    'Latência de início do sono caiu de 90min para 22min com rotina de áudio do Sonikra.'
  )
) AS v(
  prontuario, nome, idade, data_nascimento, condicao_perfil,
  diagnostico_base, cid, nivel_suporte, perfil_sensorial, protocolo_ativo,
  meta_latencia_ms, status, instituicao_id, instituicao_nome, responsavel_tecnico_nome,
  profissionais_autorizados_ids, tutor_nome, tutor_parentesco, tutor_telefone, tutor_email,
  cep, endereco, cidade, uf, observacoes_clinicas_lgpd
)
ON CONFLICT (prontuario) DO UPDATE SET
  nome = EXCLUDED.nome,
  condicao_perfil = EXCLUDED.condicao_perfil,
  diagnostico_base = EXCLUDED.diagnostico_base,
  cid = EXCLUDED.cid,
  instituicao_id = EXCLUDED.instituicao_id,
  instituicao_nome = EXCLUDED.instituicao_nome,
  responsavel_tecnico_nome = EXCLUDED.responsavel_tecnico_nome,
  profissionais_autorizados_ids = EXCLUDED.profissionais_autorizados_ids,
  tutor_nome = EXCLUDED.tutor_nome,
  tutor_telefone = EXCLUDED.tutor_telefone,
  tutor_email = EXCLUDED.tutor_email,
  observacoes_clinicas_lgpd = EXCLUDED.observacoes_clinicas_lgpd;

-- =============================================================================
-- 8. VÍNCULOS DE AUTORIZAÇÃO CLÍNICA MULTIDISCIPLINAR (LGPD)
-- =============================================================================
INSERT INTO public.paciente_profissionais_autorizados (
  paciente_id, prontuario, profissional_usuario_id, papel_clinico
)
SELECT 
  p.id, 
  p.prontuario, 
  u.id,
  CASE 
    WHEN u.role = 'admin' THEN 'Supervisão Geral de Governança'
    ELSE 'Musicoterapeuta Clínico Designado'
  END
FROM public.pacientes_alunos p
LEFT JOIN public.instituicoes inst ON inst.id = p.instituicao_id
CROSS JOIN public.usuarios u
WHERE (
  ((p.instituicao_id = 'inst-sonikra' OR inst.cnpj = '45.123.789/0001-80') AND u.email IN ('beatriz.santos@sonikra.med.br', 'admin@sonikra.med.br'))
  OR ((p.instituicao_id = 'inst-apae-sp' OR inst.cnpj = '12.345.678/0001-90') AND u.email IN ('roberto.silva@apaesp.org.br', 'admin@sonikra.med.br'))
  OR ((p.instituicao_id = 'inst-neuroaprender' OR inst.cnpj = '23.456.789/0001-01') AND u.email IN ('camila.figueiredo@neuroaprender.com.br', 'admin@sonikra.med.br'))
  OR ((p.instituicao_id = 'inst-hosp-sta-catarina' OR inst.cnpj = '34.567.890/0001-12') AND u.email IN ('thiago.albuquerque@sonikra.med.br', 'admin@sonikra.med.br'))
  OR ((p.instituicao_id = 'inst-esperanca-down' OR inst.cnpj = '56.789.012/0001-23') AND u.email IN ('beatriz.santos@sonikra.med.br', 'admin@sonikra.med.br'))
  OR ((p.instituicao_id = 'inst-colibri' OR inst.cnpj = '67.890.123/0001-34') AND u.email IN ('marcelo.prado@clinicacolibri.com.br', 'admin@sonikra.med.br'))
)
ON CONFLICT (paciente_id, profissional_usuario_id) DO NOTHING;

-- Vincula responsavel_tecnico_id (UUID) nas instituições existentes de forma idempotente (C-01)
UPDATE public.instituicoes inst
SET responsavel_tecnico_id = u.id,
    atualizado_em = NOW()
FROM public.usuarios u
WHERE inst.responsavel_tecnico_id IS NULL
  AND inst.responsavel_tecnico_nome IS NOT NULL
  AND LOWER(TRIM(u.nome)) = LOWER(TRIM(inst.responsavel_tecnico_nome))
  AND u.ativo = TRUE;

-- Mensagem de confirmação da transação
DO $$
BEGIN
  RAISE NOTICE '✓ SONIKRA LGPD: Atualização concluída com sucesso!';
  RAISE NOTICE '✓ 6 Instituições registradas com seus Responsáveis Técnicos (RT).';
  RAISE NOTICE '✓ Políticas RLS estritas aplicadas aos prontuários em conformidade com o Art. 11 da LGPD.';
  RAISE NOTICE '✓ 30 Pacientes cadastrados e distribuídos nas 6 condições clínicas atendidas.';
END $$;
