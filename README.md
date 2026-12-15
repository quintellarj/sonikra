# Resonare — Sistema de Telemetria e Modulação Acústica em Musicoterapia Neurológica (NMT)

Plataforma integrada de tecnologia em saúde (*HealthTech / Neuroreabilitação*) desenvolvida para acompanhamento clínico, modulação acústica em tempo real, rascunhos de laudos assistidos por IA com revisão profissional obrigatória e salvaguardas sensoriais para pacientes neurodivergentes (TEA, TDAH, Síndrome de Down, Paralisia Cerebral e Transtornos do Processamento Auditivo).

---

## 1. Visão Geral

**Resonare — Telemetria e Modulação Acústica NMT** (*v2.5.0*)

- **Telemetria neuromotora e resiliência offline:** captura de latência motora (ms), desvio rítmico e precisão de sincronia, com fila local em **IndexedDB** e sincronização automática via `POST /api/telemetry` quando a conexão retorna.
- **Salvaguardas acústicas transparentes:** limitador digital de referência configurado para teto de 65 dBA (com aviso explícito de que o volume real depende do dispositivo, volume do sistema operacional e fone de ouvido), envelope de ataque suave e botão de **Pausa Suave** imediata.
- **Prado Sensorial Musical:** interface tátil acessível (WCAG, alvos mínimos de 44×44 px, alto contraste e modo espaçamento relaxado) com escalas pentatônicas, timbres terapêuticos, respiração guiada e comunicador CAA.
- **IA clínica server-side com revisão profissional:** integração exclusiva pelo backend com Google Gemini (`GEMINI_MODEL` configurável), gerando todo laudo inicialmente como **RASCUNHO** sujeito à edição, revisão e confirmação do profissional responsável antes da finalização e exportação em PDF.
- **Conformidade LGPD (Art. 11):** autenticação por JWT do Supabase validada no servidor, controle de acesso baseado em papéis (RBAC), políticas RLS restritivas por vínculo autorizado, trilha de auditoria clínica imutável (`05_auditoria.sql`) e logs estruturados com redação automática de dados pessoais.

---

## 2. Stack Tecnológica Real

### Frontend
- **Bundler e Dev Server:** Vite 8 (`vite`)
- **UI & Roteamento:** React 19 (`react`, `react-dom`) + React Router 7 (`react-router-dom`) com URLs reais e guarda RBAC
- **Linguagem:** TypeScript 7 (`tsc --noEmit`)
- **Estilização & Acessibilidade:** Tailwind CSS v4 (`@tailwindcss/vite`), design system *Harmonic Sanctuary* e fontes *Atkinson Hyperlegible* / *Lexend*
- **Áudio & Síntese:** Web Audio API (`src/audio/soundEngine.ts`) e Tone.js (`tone`)
- **Visualização & Documentos:** Recharts 3 (`recharts`), Motion (`motion`), Lucide React (`lucide-react`), jsPDF (`jspdf`)
- **Armazenamento Offline:** IndexedDB nativo (`src/lib/offlineTelemetryDb.ts`)

### Backend / Servidor de Aplicação
- **Runtime:** Node.js 20+ (CI validado em Node 22)
- **Servidor HTTP:** Express 4 (`server.ts`, empacotado para produção em `server.js` via `esbuild` — não versionado no Git)
- **Execução em Desenvolvimento:** `tsx server.ts` (API Express + middleware Vite HMR na mesma porta)
- **Inteligência Artificial:** `@google/genai` (exclusivo no servidor; a chave `GEMINI_API_KEY` nunca é exposta ao navegador)
- **Rate Limit & Observabilidade:** Redis via `ioredis` (quando `REDIS_URL` estiver configurada) com fallback automático em memória; logs estruturados JSON sem PII; integração opcional com Sentry (`@sentry/node`) via `SENTRY_DSN`
- **E-mail Transacional:** SMTP TLS direto (Gmail), Resend API ou Brevo API (`src/server/email.ts`)
- **Testes Automatizados:** Vitest 5 (`vitest`) + Supertest (`supertest`)

### Banco de Dados
- **Banco:** Supabase (PostgreSQL com Row Level Security — RLS)
- **Scripts SQL oficiais (raiz do repositório):** `01_schema.sql` a `05_auditoria.sql`

> **Nota:** Este projeto **não** utiliza Next.js nem Prisma. Toda a interface é servida como SPA React via Vite e as rotas de API são atendidas pelo servidor Express em `server.ts`.

---

## 3. Estrutura do Projeto

```text
Resonare Release/
├── 01_schema.sql                               # Tabelas principais, enums, índices e RLS
├── 02_seed.sql                                 # Carga inicial de referência
├── 03_functions_views.sql                      # Views (security_invoker) e funções analíticas
├── 04_lgpd_instituicoes_e_novos_pacientes.sql  # Isolamento multi-institucional e RLS LGPD
├── 05_auditoria.sql                            # Tabela imutável auditoria_clinica + triggers + RLS
├── .github/workflows/ci.yml                    # Pipeline GitHub Actions (lint, test, build)
├── app.js                                      # Ponto de entrada para hospedagem cPanel / Node
├── server.ts                                   # Bootstrap Express, /health, /robots.txt, /sitemap.xml e SPA
├── vite.config.ts                              # Build Vite 8, code-splitting e injeção dinâmica de APP_URL
├── vitest.config.ts                            # Configuração da suíte de testes Vitest
├── index.html                                  # HTML principal com SEO/OG/JSON-LD dinâmico via APP_URL
├── public/                                     # Assets estáticos (favicon.svg, og-image.svg, templates SEO)
└── src/
    ├── main.tsx                                # Montagem React com BrowserRouter
    ├── App.tsx                                 # Rotas React Router, ProtectedRouteGuard (RBAC) e modais
    ├── routes.ts                               # Mapa central de URLs reais e permissões por papel
    ├── audio/soundEngine.ts                    # Motor único de síntese Web Audio API e limitador
    ├── i18n/                                   # Sistema único de internacionalização (pt, en, es, fr)
    ├── context/
    │   ├── AuthContext.tsx                     # Sessão Supabase + modo demo restrito a DEV
    │   ├── ClinicalContext.tsx                 # Estado clínico, URL sync, telemetria offline e laudos
    │   └── AccessibilityContext.tsx            # Alto contraste, espaçamento relaxado e escala
    ├── lib/
    │   ├── supabaseClient.ts                   # Cliente Supabase + getAuthHeaders()
    │   ├── offlineTelemetryDb.ts               # Fila IndexedDB e sincronização automática de telemetria
    │   └── gemini/                             # Config unificada (GEMINI_MODEL) e proxy client → server
    ├── services/geminiService.ts               # Proxy cliente para /api/gemini/analisar-telemetria
    ├── server/
    │   ├── auth.ts                             # requireClinicalRole (JWT Supabase) + recordClinicalAudit
    │   ├── security.ts                         # Headers HTTP, compressão Brotli/Gzip, CORS e CSRF
    │   ├── rateLimit.ts                        # Rate limiter Redis (REDIS_URL) com fallback em memória
    │   ├── logger.ts                           # Logger JSON estruturado com redação de PII
    │   ├── observability.ts                    # Inicialização condicional do Sentry com filtro LGPD
    │   ├── email.ts                            # Templates sanitizados e envio SMTP / Resend / Brevo
    │   ├── seo.ts                              # Geração dinâmica de robots.txt e sitemap.xml via APP_URL
    │   └── routes/                             # serviceRequest.ts, clinicalAi.ts, telemetry.ts
    ├── components/                             # Vistas modulares (clinical-dashboard/, prado-sensorial/, landing/, user-management/, etc.)
    ├── utils/clinicalPdfExport.ts              # Exportação PDF (com marca d'água/aviso de RASCUNHO IA)
    └── tests/                                  # Suítes Vitest (clinicalAuth, clinicalSuite, telemetryAndAcoustic, offlineTelemetry, routesAndSeo)
```

---

## 4. Instalação e Desenvolvimento Local

### Pré-requisitos
- **Node.js:** v20+ (recomendado v22 LTS)
- **npm:** v9+

### Passos
```bash
# 1. Instalar dependências
npm install

# 2. Copiar o modelo de variáveis de ambiente e preencher os valores
cp .env.example .env

# 3. Iniciar servidor Express + Vite HMR em http://localhost:3000
npm run dev
```

---

## 5. Variáveis de Ambiente

Todas as credenciais, e-mails de destino e URLs devem ser configurados exclusivamente via `.env` ou painel de variáveis do ambiente de deploy (nunca commitados no repositório):

| Variável | Obrigatória | Padrão | Descrição |
| :--- | :---: | :--- | :--- |
| `PORT` | Não | `3000` | Porta HTTP do servidor Express. |
| `NODE_ENV` | Não | `development` | Ambiente de execução (`development`, `production` ou `test`). |
| `APP_URL` | Recomendada | `http://localhost:3000` | URL base pública usada em `canonical`, `og:url`, `og:image`, JSON-LD, `/robots.txt` e `/sitemap.xml`. |
| `GEMINI_API_KEY` | Sim (p/ IA) | — | Chave da API Google Gemini (uso exclusivo no servidor). |
| `GEMINI_MODEL` | Não | `gemini-2.5-flash` | Modelo único do Gemini utilizado em todas as rotas de IA clínica. |
| `VALIDACAO_EMAIL` | Opcional | — | E-mail institucional da clínica que recebe solicitações de implantação. |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | Opcional | — | Credenciais SMTP TLS (senha de aplicativo) para envio de e-mails. |
| `RESEND_API_KEY` / `BREVO_API_KEY` | Opcional | — | Chaves opcionais para provedores transacionais de e-mail. |
| `VITE_SUPABASE_URL` | Prod | — | URL do projeto Supabase usada no frontend. |
| `VITE_SUPABASE_ANON_KEY` | Prod | — | Chave pública `anon` do Supabase usada no frontend. |
| `SUPABASE_URL` | Prod | — | URL do projeto Supabase usada no servidor Express. |
| `SUPABASE_ANON_KEY` | Prod | — | Chave `anon` usada no servidor quando aplicável. |
| `SUPABASE_SERVICE_ROLE_KEY` | Prod | — | Chave `service_role` (exclusiva do backend) para validação de papéis, gravação de auditoria e telemetria. |
| `REDIS_URL` | Opcional | — | Conexão Redis para rate limiting compartilhado entre instâncias (se ausente, usa fallback em memória). |
| `SENTRY_DSN` | Opcional | — | DSN do Sentry para rastreamento de erros no servidor (com sanitização LGPD no `beforeSend`). |
| `SENTRY_TRACES_SAMPLE_RATE` | Opcional | `0.1` | Taxa de amostragem de traces no Sentry (entre `0` e `1`). |

---

## 6. Fluxo de Autenticação, RBAC e Auditoria

1. **Autenticação em Produção:** realizada exclusivamente via Supabase Auth (`POST /auth/v1/token`). O frontend armazena o token de sessão e envia `Authorization: Bearer <jwt>` nas chamadas clínicas por meio de `getAuthHeaders()`.
2. **Modo Demonstração:** disponível **somente** em desenvolvimento (`import.meta.env.DEV`), sem contas pré-cadastradas ou senhas embutidas no código do navegador, e nunca utilizado como fallback em produção.
3. **Autorização Server-Side (`requireClinicalRole`):**
   - Valida o JWT diretamente junto ao Supabase (`supabase.auth.getUser(token)`).
   - Consulta o papel (`role`) e status ativo do usuário na tabela `public.usuarios`.
   - Libera acesso apenas para `admin` e `terapeuta` em todas as rotas clínicas (`POST /api/gemini/analisar-telemetria`, `POST /api/ai-assessment`, `POST /api/telemetry` e `GET /api/telemetry`).
   - Opera em modo *fail-closed* (`401`/`403`) sem token válido e ignora cabeçalhos de papel enviados pelo cliente.
4. **Roteamento Frontend com RBAC (`src/routes.ts` + `ProtectedRouteGuard`):**
   - Rotas públicas: `/`, `/planos`, `/servicos/:serviceId`, `/prado-sensorial`.
   - Rotas de cuidador/família: `/family` (`admin`, `terapeuta`, `tutor`).
   - Rotas clínicas restritas: `/clinical`, `/modulation`, `/laudo`, `/sessoes`, `/perfil-terapeuta`, `/usuarios`, `/avaliacao-neurofuncional`, `/escolas-apae`, `/pesquisa` (`admin`, `terapeuta`).
5. **Trilha de Auditoria (`05_auditoria.sql`):**
   - Registra acessos e mutações em prontuários, sessões, telemetria e laudos tanto via triggers de banco quanto via servidor (`recordClinicalAudit`), em tabela *append-only* legível apenas por `admin`.

---

## 7. Banco de Dados (Supabase PostgreSQL)

Execute os scripts no **SQL Editor** do Supabase nesta ordem:

1. `01_schema.sql` — tabelas base, relacionamentos e RLS inicial.
2. `02_seed.sql` — dados iniciais de referência.
3. `03_functions_views.sql` — views com `security_invoker = true` e funções analíticas.
4. `04_lgpd_instituicoes_e_novos_pacientes.sql` — isolamento multi-institucional e funções auxiliares de RLS sem recursão.
5. `05_auditoria.sql` — tabela imutável `public.auditoria_clinica`, triggers automáticos de auditoria e política RLS restrita a administradores.

---

## 8. Endpoints do Servidor

| Método | Rota | Autenticação | Finalidade |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Pública | Healthcheck operacional (uptime, ambiente, status de dependências, store de rate limit e Sentry; sem PII). |
| `GET` | `/robots.txt` | Pública | Diretivas de rastreamento geradas dinamicamente com `APP_URL`. |
| `GET` | `/sitemap.xml` | Pública | Mapa XML das rotas públicas gerado dinamicamente com `APP_URL`. |
| `POST` | `/api/solicitar-servico` | Pública (CSRF + Rate Limit) | Recebe solicitações institucionais, gera protocolo e notifica `VALIDACAO_EMAIL`. |
| `POST` | `/api/gemini/analisar-telemetria` | JWT (`admin` / `terapeuta`) | Gera rascunho de laudo clínico NMT estruturado via Gemini (`GEMINI_MODEL`). |
| `POST` | `/api/ai-assessment` | JWT (`admin` / `terapeuta`) | Gera rascunho de avaliação clínica assistida por IA via Gemini (`GEMINI_MODEL`). |
| `POST` | `/api/telemetry` | JWT (`admin` / `terapeuta`) | Ingere lotes de telemetria motora (online ou sincronizados do IndexedDB) e grava auditoria. |
| `GET` | `/api/telemetry` | JWT (`admin` / `terapeuta`) | Consulta eventos recentes de telemetria com registro de auditoria. |

---

## 9. Scripts Disponíveis, Testes e CI

```bash
npm run dev           # Servidor Express + Vite HMR (http://localhost:3000)
npm run lint          # Verificação estática de tipos TypeScript (tsc --noEmit)
npm test              # Executa a suíte de testes Vitest + Supertest
npm run build         # Compila frontend (dist/) e bundle do servidor (server.js)
npm run build:client  # Apenas build do frontend Vite
npm run build:server  # Apenas bundle do servidor com esbuild
npm start             # Inicia a aplicação em produção (node app.js)
npm run preview       # Pré-visualização local do build estático
npm run clean         # Remove dist/ e server.js
```

### Integração Contínua (GitHub Actions)
O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executa automaticamente em cada `push` e `pull_request`:
1. `npm ci`
2. `npm run lint`
3. `npm test`
4. `npm run build`

---

## 10. Build e Deploy em Produção

`dist/` e `server.js` são artefatos gerados no build e estão listados no `.gitignore`.

```bash
npm ci
npm run build
NODE_ENV=production npm start
```

- **cPanel / Node.js App:** aponte o *startup file* para `app.js`, configure as variáveis de ambiente no painel, execute `npm ci && npm run build` e reinicie a aplicação.
- **VPS / Container:** defina as variáveis de ambiente (incluindo `APP_URL`, `SUPABASE_*`, `GEMINI_API_KEY` e, opcionalmente, `REDIS_URL` e `SENTRY_DSN`) e execute `node server.js` ou `npm start`.
