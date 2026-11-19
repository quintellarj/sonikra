-- =============================================================================
-- RESONARE - ECOSSISTEMA DIGITAL DE MUSICOTERAPIA ADAPTATIVA
-- SCRIPT DE POVOAMENTO COMPLETO (SEED DATA) PARA SUPABASE / POSTGRESQL
-- ARQUIVO: 02_seed.sql
-- =============================================================================

-- 1. Inserção de Usuários Principais
INSERT INTO public.usuarios (id, email, nome, role, avatar, cargo, registro_profissional, telefone)
VALUES
  (
    'a1111111-1111-1111-1111-111111111111',
    'beatriz.santos@resonare.med.br',
    'Dra. Beatriz Santos',
    'terapeuta',
    'BS',
    'Musicoterapeuta Neurológica Sênior',
    'CRMT 0482/SP · Crefito 3/10892',
    '(11) 3456-7890 · Ramal 104'
  ),
  (
    'a2222222-2222-2222-2222-222222222222',
    'marina.mendonca@cuidador.com',
    'Marina Mendonça',
    'tutor',
    'MM',
    'Mãe e Tutora Legal de Lucas',
    NULL,
    '(11) 98765-4321'
  ),
  (
    'a3333333-3333-3333-3333-333333333333',
    'lucas.mendonca@aluno.resonare.com',
    'Lucas Mendonça',
    'aluno',
    'LM',
    'Praticante Clínico (8 anos)',
    NULL,
    NULL
  ),
  (
    'a4444444-4444-4444-4444-444444444444',
    'admin@resonare.med.br',
    'Dra. Helena Valente',
    'admin',
    'HV',
    'Diretora Clínico e Gestora Geral',
    'CRM 149.204/SP · PhD Neurociências',
    '(11) 3456-7800'
  )
ON CONFLICT (email) DO NOTHING;

-- 2. Perfil e Credenciais da Terapeuta Dra. Beatriz Santos
INSERT INTO public.terapeutas_perfis (
  usuario_id,
  titulacao,
  clinica,
  registro_conselho,
  anos_experiencia,
  linha_abordagem,
  biografia,
  especialidades,
  certificacoes
)
VALUES (
  'a1111111-1111-1111-1111-111111111111',
  'Musicoterapeuta Neurológica Sênior · Fellow NMT',
  'Centro Clínico Resonare de Neuroreabilitação',
  'CRMT 0482/SP · Crefito 3/10892',
  11,
  'Neuroafirmação, regulação vagal e estimulação auditiva rítmica (RAS)',
  'Musicoterapeuta Neurológica com 11 anos de prática clínica dedicada ao atendimento de crianças e adolescentes com TEA, TDAH e desafios sensório-motores. Especialista em calibração acústica adaptativa e integração familiar.',
  ARRAY[
    'Musicoterapia Neurológica (NMT)',
    'Transtorno do Espectro Autista (TEA)',
    'Técnicas de Estimulação Auditivo-Rítmica (RAS)',
    'Modulação Sensorial & Hipersensibilidade Auditiva',
    'Coordenação Motora Bimanual e Propriocepção',
    'Comunicação Social e Melódica'
  ],
  ARRAY[
    'Fellow of the Academy of Neurological Music Therapy (NMT)',
    'World Federation of Music Therapy (WFMT Professional Member)',
    'Certificação em Avaliação de Fadiga Sensorial e TEA (DSM-5)',
    'Salvaguardas Acústicas em Ambientes Pediátricos (ISO/ABNT)'
  ]
)
ON CONFLICT (usuario_id) DO NOTHING;

-- 3. Inserção de Pacientes da Coorte Clínica
INSERT INTO public.pacientes_alunos (
  id,
  prontuario,
  nome,
  idade,
  data_nascimento,
  diagnostico_base,
  nivel_suporte,
  perfil_sensorial,
  protocolo_ativo,
  status,
  terapeuta_responsavel_id,
  meta_latencia_ms,
  limiter_teto_dba,
  envelope_ataque_min_ms
)
VALUES
  (
    'b1111111-1111-1111-1111-111111111111',
    'NH-48291',
    'Lucas Mendonça',
    8,
    '2018-04-12',
    'Transtorno do Espectro Autista (TEA F84.0)',
    'Nível 2 (Moderado)',
    'Hipersensibilidade a sons agudos (>4.5 kHz), busca proprioceptiva por batidas graves, tempo de reação inicial de 820ms.',
    'Estimulação Auditivo-Rítmica (RAS) Adaptativa',
    'Em Sessão',
    'a1111111-1111-1111-1111-111111111111',
    440,
    65,
    65
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'NH-39201',
    'Sofia Ramos',
    6,
    '2020-02-18',
    'TEA Nível 1 & Transtorno do Processamento Sensorial',
    'Nível 1 (Leve)',
    'Sensível a sobrecargas visuais intensas; resposta tátil excelente com timbres de flauta doce e sons de água.',
    'Harmonização de Atenção e Foco Melódico',
    'Aguardando',
    'a1111111-1111-1111-1111-111111111111',
    480,
    62,
    70
  ),
  (
    'b3333333-3333-3333-3333-333333333333',
    'NH-51829',
    'Matheus Silva',
    11,
    '2015-09-30',
    'TEA Nível 3 com Atraso Motor Significativo',
    'Nível 3 (Basal)',
    'Necessita de envelopes de ataque muito suaves (>80ms) e andamentos lentos (54-60 BPM). Evitar trocas bruscas de timbre.',
    'Regulação Neuromotora e Aterramento Tátil',
    'Aguardando',
    'a1111111-1111-1111-1111-111111111111',
    520,
    60,
    85
  ),
  (
    'b4444444-4444-4444-4444-444444444444',
    'NH-29104',
    'Camila Duarte',
    9,
    '2017-07-22',
    'TEA Nível 2 & Dispraxia Motora Bilateral',
    'Nível 2 (Moderado)',
    'Prefere handpan e cerâmica; responde bem a metrônomo visual pulsante com iluminação suave em verde esmeralda.',
    'Coordenação Bimanual e Entrainment Rítmico',
    'Concluído',
    'a1111111-1111-1111-1111-111111111111',
    460,
    65,
    60
  )
ON CONFLICT (prontuario) DO NOTHING;

-- 4. Vínculo Familiar entre Marina Mendonça e Lucas Mendonça
INSERT INTO public.cuidadores_vinculos (
  cuidador_usuario_id,
  paciente_id,
  grau_parentesco,
  telefone_urgencia,
  observacoes_rotina
)
VALUES (
  'a2222222-2222-2222-2222-222222222222',
  'b1111111-1111-1111-1111-111111111111',
  'Mãe e Tutora Legal',
  '(11) 98765-4321',
  'Realiza sessões de relaxamento após o banho às 19h30. Lucas adora sons de gotas d água e handpan antes de dormir.'
)
ON CONFLICT (cuidador_usuario_id, paciente_id) DO NOTHING;

-- 5. Povoamento da Biblioteca Sonora e Timbres Calmantes
INSERT INTO public.biblioteca_timbres_sons (
  nome,
  categoria,
  familia,
  nota_musical,
  frequencia_base_hz,
  tipo_sintese,
  envelope_ataque_ms,
  envelope_decaimento_ms,
  descricao_terapeutica,
  cor_identificacao,
  icone_identificacao,
  pad_index
)
VALUES
  ('Folha ao Vento', 'Jardim Sensorial', 'Madeira Macia', 'C4', 261.63, 'Síntese de Marimba Orgânica', 65, 1400, 'Ressonância amadeirada com atenuação de harmônicos superiores', '#E2F1E6', 'Leaf', 0),
  ('Chuva Suave', 'Jardim Sensorial', 'Gotas de Água', 'D4', 293.66, 'Gota d Água Acústica', 55, 1100, 'Impacto líquido puro sem estalido agudo', '#E4F1FA', 'Droplets', 1),
  ('Luz Estelar', 'Jardim Sensorial', 'Percussão Suave', 'E4', 329.63, 'Harpa Dedilhada Acolhedora', 70, 1900, 'Sustentação harmônica envolvente para foco e atenção', '#EEE8F9', 'Star', 2),
  ('Raio de Sol', 'Jardim Sensorial', 'Sinos Tibetanos', 'G4', 392.00, 'Sino Solar Filtrado', 60, 1800, 'Chime meditativo com corte em 4.2 kHz para conforto auditivo', '#FDF4E5', 'Sun', 3),
  ('Pedra de Rio', 'Jardim Sensorial', 'Cerâmica Serena', 'C3', 130.81, 'Toque de Cerâmica Térmica', 80, 2100, 'Grave proprioceptivo para aterramento e regulação vagal', '#F4EDE5', 'Bell', 4),
  ('Brisa da Tarde', 'Santuário Harmônico', 'Flauta Doce', 'D4', 293.66, 'Sopro Etéreo de Bambu', 75, 1700, 'Flauta contínua sem transientes de ar percussivo', '#E0F4F2', 'Wind', 5),
  ('Tambor Oceânico', 'Santuário Harmônico', 'Handpan Tátil', 'G3', 196.00, 'Handpan Lunar Amortecido', 50, 1600, 'Vibração tátil profunda que estimula a percepção rítmica', '#E3EDF7', 'Waves', 6),
  ('Canto dos Pássaros', 'Santuário Harmônico', 'Flauta Doce', 'G4', 392.00, 'Pio Melódico Suave', 55, 1300, 'Micro-variação harmônica que capta a atenção compartilhada', '#F5EBE6', 'Feather', 7),
  ('Chama Serena', 'Santuário Harmônico', 'Madeira Macia', 'C3', 130.81, 'Ressonância Térmica Grave', 70, 2000, 'Aquecimento proprioceptivo com reforço de graves acolhedores', '#FBF0E4', 'Flame', 8),
  ('Cristal de Quartzo', 'Santuário Harmônico', 'Sinos Tibetanos', 'C5', 523.25, 'Sino Cristalino Binaural', 65, 1850, 'Batimento binaural suave que induz estados de calma', '#F7EEF8', 'Gem', 9)
ON CONFLICT (nome) DO NOTHING;

-- 6. Povoamento das Escalas Harmônicas Consonantes
INSERT INTO public.escalas_musicais (
  nome,
  bpm_padrao,
  notas_permitidas,
  justificativa_nmt,
  indicacao_clinica
)
VALUES
  (
    'Pentatônica Simplificada (3 Notas)',
    60,
    ARRAY['C4', 'E4', 'G4'],
    'Estrutura triádica com zero dissonância física; perfeita para fases iniciais de acolhimento sensório-motor.',
    'Indicada para hipersensibilidade aguda e pacientes em avaliação inicial.'
  ),
  (
    'Pentatônica Maior',
    64,
    ARRAY['C4', 'D4', 'E4', 'G4', 'A4'],
    'Elimina os semitons que geram tensão harmônica. Permite qualquer combinação sonora com harmonia perfeita.',
    'Padrão ouro em neuroreabilitação e entrainment psicomotor.'
  ),
  (
    'Dórico Suave',
    66,
    ARRAY['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    'Modo menor com sexta maior que transmite sensação de esperança, resiliência e foco cognitivo prolongado.',
    'Indicado para treino de atenção dividida e transição de humor.'
  ),
  (
    'Lídio Calmo',
    62,
    ARRAY['F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4'],
    'A quarta aumentada lídia cria sensação de expansão espacial e flutuação não-ameaçadora.',
    'Indicada para redução de ansiedade e exploração tátil segura.'
  ),
  (
    'Tríade Fundamental',
    58,
    ARRAY['C3', 'G3', 'C4', 'E4'],
    'Máxima estabilidade física e aterramento perceptual. Foco na cadência rítmica e controle motor primário.',
    'Indicada para regulação de crises e desaceleração autonômica.'
  )
ON CONFLICT (nome) DO NOTHING;

-- 7. Histórico Longitudinal de Sessões Clínicas de Lucas Mendonça (NH-48291)
INSERT INTO public.historico_latencia_longitudinal (
  prontuario,
  sessao_numero,
  data_curta,
  data_completa,
  latencia_media_ms,
  desvio_padrao_ms,
  latencia_min_ms,
  latencia_max_ms,
  reducao_percentual,
  sincronia_ritmica_pct,
  bpm,
  escala,
  timbre,
  duracao_min,
  toques_totais,
  estagio,
  intervencao_marcos,
  observacao_clinica
)
VALUES
  ('NH-48291', 1, '06/08', '06 de Agosto de 2026', 820, 68, 710, 960, 0.00, 38, 72, 'Pentatônica Maior', 'Harpa Sintética', 15, 42, 'Avaliação Basal', 'Aferição de Linha Basal Inicial (820ms)', 'Alta hesitação motora pré-toque, tempo de reação prolongado e resposta dispersa aos estímulos sonoros agudos.'),
  ('NH-48291', 2, '10/08', '10 de Agosto de 2026', 785, 64, 680, 910, 4.27, 42, 72, 'Pentatônica Maior', 'Harpa Sintética', 16, 48, 'Avaliação Basal', NULL, 'Familiarização gradual com o display tátil, mantendo padrão de cautela motora e busca por previsibilidade visual.'),
  ('NH-48291', 3, '13/08', '13 de Agosto de 2026', 750, 59, 640, 870, 8.54, 46, 70, 'Pentatônica Maior', 'Harpa Sintética', 16, 52, 'Intervenção Inicial', 'Introdução do Limiter de Pressão Acústica (65 dBA)', 'Queda perceptível no sobressalto auditivo após ajuste do envelope de ataque suave para 65ms.'),
  ('NH-48291', 4, '17/08', '17 de Agosto de 2026', 710, 52, 610, 820, 13.41, 51, 68, 'Pentatônica Maior', 'Madeira Macia', 18, 56, 'Intervenção Inicial', NULL, 'Transição para timbre orgânico de marimba suave facilitou o foco sustentado e reduziu movimentos estereotipados pré-toque.'),
  ('NH-48291', 5, '20/08', '20 de Agosto de 2026', 675, 48, 590, 780, 17.68, 57, 68, 'Pentatônica Maior', 'Madeira Macia', 18, 62, 'Intervenção Inicial', 'Início da Estimulação Rítmica Contínua (RAS)', 'Primeira evidência de antecipação do pulso sonoro através do metrônomo suave.'),
  ('NH-48291', 6, '24/08', '24 de Agosto de 2026', 640, 44, 560, 730, 21.95, 63, 66, 'Pentatônica Maior', 'Madeira Macia', 20, 68, 'Consolidação Intermediária', NULL, 'Aumento expressivo do engajamento voluntário; menor dependência de direcionamento verbal do terapeuta.'),
  ('NH-48291', 7, '27/08', '27 de Agosto de 2026', 610, 41, 530, 700, 25.61, 68, 66, 'Pentatônica Maior', 'Madeira Macia', 20, 74, 'Consolidação Intermediária', 'Marco: Redução de 25% na Latência Basal', 'Apresentou alternância motora bimanual espontânea pela primeira vez durante o ciclo melódico.'),
  ('NH-48291', 8, '31/08', '31 de Agosto de 2026', 580, 38, 510, 660, 29.27, 72, 64, 'Pentatônica Maior', 'Madeira Macia', 20, 78, 'Consolidação Intermediária', NULL, 'Excelente sincronização rítmica em andamento de 64 BPM, mantendo postura ereta e relaxada.'),
  ('NH-48291', 9, '03/09', '03 de Setembro de 2026', 550, 35, 480, 620, 32.93, 75, 64, 'Pentatônica Maior', 'Madeira Macia', 20, 82, 'Consolidação Intermediária', NULL, 'Generalização comportamental positiva relatada pela mãe em ambiente escolar (menor tempo de resposta em comandos verbais).'),
  ('NH-48291', 10, '08/09', '08 de Setembro de 2026', 525, 33, 460, 590, 35.98, 78, 64, 'Pentatônica Maior', 'Madeira Macia', 22, 88, 'Avanço Funcional', 'Integração do Protocolo Dórico Suave', 'Exploração de variações tímbricas com resposta emocional serena e ausência total de sobrecarga sensorial.'),
  ('NH-48291', 11, '12/09', '12 de Setembro de 2026', 500, 30, 440, 560, 39.02, 81, 64, 'Dórico Suave', 'Madeira Macia', 22, 92, 'Avanço Funcional', 'Marco: Barreira dos 500ms Ultrapassada', 'Controle motor fino aperfeiçoado, demonstrando precisão no centro dos pads táteis.'),
  ('NH-48291', 12, '16/09', '16 de Setembro de 2026', 480, 29, 420, 540, 41.46, 83, 64, 'Dórico Suave', 'Madeira Macia', 22, 94, 'Avanço Funcional', NULL, 'Padrão rítmico mantido mesmo com leve aumento do ruído de fundo da sala (ótima resiliência perceptual).'),
  ('NH-48291', 13, '20/09', '20 de Setembro de 2026', 460, 27, 410, 520, 43.90, 85, 64, 'Pentatônica Maior', 'Madeira Macia', 22, 96, 'Avanço Funcional', NULL, 'Sessão com alta autonomia executiva; paciente escolheu a trilha de gotas de chuva de forma independente.'),
  ('NH-48291', 14, '24/09', '24 de Setembro de 2026', 440, 26, 390, 490, 46.34, 86, 64, 'Pentatônica Maior', 'Madeira Macia', 24, 102, 'Consolidação Atual', 'Marco: Estabilização em 440ms (Redução de 46,3%)', 'Autonomia e regulação neuromotora consolidadas. Latência motora caiu de 820ms para 440ms com desvio padrão reduzido a 26ms.')
ON CONFLICT (prontuario, sessao_numero) DO NOTHING;

-- 8. Diário de Humor e Acompanhamento da Cuidadora Marina Mendonça
INSERT INTO public.diario_cuidador_humor (
  paciente_id,
  cuidador_usuario_id,
  data_registro,
  humor_observado,
  nota_autorregulacao,
  nivel_engajamento,
  sono_pos_sessao,
  observacoes
)
VALUES
  ('b1111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222', CURRENT_DATE - INTERVAL '1 day', 'Muito Calmo', 9, 'Alto', 'Repousante', 'Lucas dormiu sem necessidade de ruído branco externo após a sessão com sons de gotas.'),
  ('b1111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222', CURRENT_DATE - INTERVAL '3 days', 'Tranquilo', 8, 'Alto', 'Tranquilo', 'Focou durante 10 minutos seguidos sem interrupções.'),
  ('b1111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222', CURRENT_DATE - INTERVAL '5 days', 'Tranquilo', 9, 'Muito Alto', 'Repousante', 'Excelente disposição após o almoço, cantando os intervalos pentatônicos espontaneamente.')
ON CONFLICT DO NOTHING;

-- 9. Solicitação de Demonstração / Piloto Institucional
INSERT INTO public.solicitacoes_servico_piloto (
  protocolo,
  nome_responsavel,
  cargo,
  instituicao,
  email,
  telefone,
  tipo_servico,
  num_pacientes,
  condicoes_atendidas,
  mensagem,
  status
)
VALUES (
  'REQ-202610-8492',
  'Dr. Alexandre Fontes',
  'Diretor Clínico',
  'Instituto APAE de Reabilitação Neurológica',
  'alexandre.fontes@institutoapae.org.br',
  '(11) 98123-4567',
  'Piloto Pedagógico Institucional (APAEs e Escolas Especiais)',
  '21 a 50 praticantes',
  ARRAY['TEA (Níveis 1, 2 ou 3)', 'Deficiência Intelectual', 'Atraso Motor / Coordenação'],
  'Temos interesse em implementar o Resonare em nossas 4 salas de estimulação multissensorial para atender crianças autistas e com deficiência intelectual.',
  'Pendente'
)
ON CONFLICT (protocolo) DO NOTHING;
