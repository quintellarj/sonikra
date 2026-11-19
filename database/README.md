# Resonare - Guias de Instalação e Banco de Dados (Supabase & Firebase)

Este diretório contém os scripts completos de DDL, regras de segurança (RLS / Firestore Rules), esquemas e dados de povoamento (*seed data*) para o **Supabase (PostgreSQL 15+)** e para o **Firebase Firestore**.

---

## 1. Estrutura dos Arquivos Gerados

```
database/
├── supabase/
│   ├── 01_schema.sql          # Definição de tabelas, relacionamentos, enums, índices e políticas RLS (LGPD)
│   ├── 02_seed.sql            # Povoamento com clientes, terapeutas, alunos, histórico de sessões e biblioteca sonora
│   └── 03_functions_views.sql # Views analíticas de progresso de coorte e funções de cálculo de latência
├── firebase/
│   ├── firestore.rules        # Regras de segurança granulares com validação RBAC e proteção de dados sensíveis
│   ├── firestore_seed_data.json # Arquivo JSON consolidado com todas as coleções e documentos para importação
│   └── seed_firestore.js      # Script Node.js para importação direta via Firebase Admin SDK ou Emulador
└── README.md                  # Este guia de instruções técnicas
```

---

## 2. Instruções para o Supabase (PostgreSQL)

O Supabase utiliza PostgreSQL relacional com suporte nativo a Row Level Security (RLS) e extensões criptográficas.

### Opção A: Pelo Painel Web do Supabase (SQL Editor)
1. Acesse o painel do seu projeto no [Supabase](https://supabase.com/dashboard).
2. No menu lateral esquerdo, clique no ícone **SQL Editor**.
3. Crie uma nova query (`New Query`) e cole o conteúdo de `database/supabase/01_schema.sql`. Clique em **Run** para criar todas as tabelas e políticas.
4. Crie outra query, cole o conteúdo de `database/supabase/02_seed.sql` e clique em **Run** para carregar os dados de pacientes, terapeutas, histórico de 14 sessões de Lucas Mendonça e biblioteca de timbres.
5. Cole o conteúdo de `database/supabase/03_functions_views.sql` e clique em **Run** para habilitar as views analíticas da coorte clínica.

### Opção B: Pelo Supabase CLI ou Terminal `psql`
```bash
# Conectando diretamente ao banco de dados Supabase via connection string
psql "postgresql://postgres:[SUA_SENHA]@db.[SEU_PROJETO].supabase.co:5432/postgres" -f database/supabase/01_schema.sql
psql "postgresql://postgres:[SUA_SENHA]@db.[SEU_PROJETO].supabase.co:5432/postgres" -f database/supabase/02_seed.sql
psql "postgresql://postgres:[SUA_SENHA]@db.[SEU_PROJETO].supabase.co:5432/postgres" -f database/supabase/03_functions_views.sql
```

---

## 3. Instruções para o Firebase Firestore

O Firestore armazena os dados em documentos e coleções com segurança declarativa via `firestore.rules`.

### Passo 1: Aplicar as Regras de Segurança (`firestore.rules`)
- **Pelo Firebase Console**:
  1. Acesse o [Firebase Console](https://console.firebase.google.com/).
  2. Navegue até **Firestore Database** > aba **Rules**.
  3. Substitua o conteúdo pelo arquivo `database/firebase/firestore.rules` e clique em **Publish**.
- **Pela Firebase CLI**:
  ```bash
  firebase deploy --only firestore:rules
  ```

### Passo 2: Importar os Dados do Seed (`firestore_seed_data.json`)
Você pode executar o script automatizado `seed_firestore.js`:

```bash
# 1. Instale a biblioteca admin caso ainda não tenha no ambiente
npm install firebase-admin

# 2. Defina o caminho para a chave privada da sua conta de serviço do Firebase
# (Obtida no Firebase Console > Configurações do Projeto > Contas de Serviço > Gerar nova chave privada)
export GOOGLE_APPLICATION_CREDENTIALS="./serviceAccountKey.json"
export FIREBASE_PROJECT_ID="seu-projeto-firebase"

# 3. Execute o script de importação
node database/firebase/seed_firestore.js
```

---

## 4. Relação das Coleções e Tabelas Mapeadas

| Entidade / Coleção | Descrição Clínica e Técnica |
|---|---|
| `usuarios` / `users` | Contas de Administradores, Musicoterapeutas, Cuidadores e Alunos (RBAC) |
| `terapeutas_perfis` / `therapists` | Credenciais oficiais (CRMT/Crefito), clínica vinculada, especialidades e certificações NMT/WFMT |
| `pacientes_alunos` / `patients` | Prontuário, diagnóstico (TEA), nível de suporte, perfil sensorial e meta de latência motora |
| `cuidadores_vinculos` | Vínculo legal entre pais/tutores e praticantes |
| `biblioteca_timbres_sons` / `sound_library` | 10 sons calmantes (madeira macia, handpan, flauta, etc.) com parâmetros de síntese senoidal |
| `escalas_musicais` / `musical_scales` | 5 escalas harmônicas sem dissonância (Pentatônica, Dórico, Lídio, Tríade) |
| `sessoes_clinicas` / `clinical_sessions` | Registro de sessões realizadas com BPM, escala, dBA médio e parecer clínico |
| `historico_latencia_longitudinal` | Evolução multi-sessões (latência basal de 820ms até 440ms, desvio padrão e sincronia) |
| `laudos_clinicos_ia` / `clinical_reports` | Laudos estruturados JSON Schema NMT com parecer técnico e assinatura digital |
| `diario_cuidador_humor` / `caregiver_logs` | Diário de acompanhamento familiar (humor, autorregulação e sono pós-sessão) |
| `solicitacoes_servico_piloto` / `service_requests` | Protocolos de solicitações de credenciamento e pilotos gerados na landing page |

---

## 5. Conformidade com LGPD e Salvaguardas Éticas
- **Row Level Security (RLS)**: Cuidadores visualizam estritamente os prontuários de seus dependentes vinculados; terapeutas acessam apenas pacientes sob seus cuidados ou coortes autorizadas.
- **Proteção Acústica**: Todos os registros sonoros respeitam o limiter teto de $\le 65\text{ dBA}$ e envelopes de ataque amortecidos ($\ge 60\text{ ms}$) contra sobressaltos sensoriais.
