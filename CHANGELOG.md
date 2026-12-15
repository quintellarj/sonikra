# Changelog — Resonare Musicoterapia

Todas as alterações notáveis deste projeto são documentadas neste arquivo.
O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [2.5.0] - 2026-12-15

### Segurança (LGPD Art. 11)
- **Autenticação JWT Real no Servidor:** `requireClinicalRole` (`src/server/auth.ts`) passou a validar o token JWT diretamente no Supabase (`supabase.auth.getUser`) e consultar o papel ativo em `public.usuarios`, operando em modo *fail-closed* (`401`/`403`) em todas as rotas clínicas (`/api/gemini/analisar-telemetria`, `/api/ai-assessment`, `POST /api/telemetry` e `GET /api/telemetry`), removendo confiança em cabeçalhos forjáveis (`x-resonare-role`).
- **Remoção de Credenciais e E-mails Pessoais:** removidas `PREDEFINED_ACCOUNTS`, senhas em código cliente, arquivo `Acesso Resonare.txt` e e-mail pessoal padrão de `VALIDACAO_EMAIL`/metadados; modo demonstração restrito a `import.meta.env.DEV` sem senhas.
- **Trilha de Auditoria Imutável:** criado `05_auditoria.sql` (`public.auditoria_clinica` *append-only* com RLS para `admin` e triggers de banco) integrado ao registro server-side (`recordClinicalAudit`).
- **Endurecimento de RLS:** revisão dos scripts `01_schema.sql`, `03_functions_views.sql` (`security_invoker = true`) e `04_lgpd_instituicoes_e_novos_pacientes.sql` para impedir leitura de dados de pacientes sem vínculo autorizado e eliminar recursão em políticas de `usuarios`.

### IA Clínica e Salvaguardas
- **Modelo Gemini Unificado e Server-Side:** centralização em `src/lib/gemini/config.ts` com variável `GEMINI_MODEL` (padrão `gemini-2.5-flash`) e remoção de chamadas/chaves do `@google/genai` no frontend.
- **Fluxo de Rascunho para Laudos IA:** todo laudo gerado por IA nasce como `rascunho` com aviso obrigatório na tela e no PDF exportado (`_RASCUNHO`), exigindo edição/revisão e confirmação com registro do profissional responsável antes de finalizar.
- **Transparência Acústica (65 dBA):** inclusão de aviso claro em toda a interface e PDFs informando que o limitador é uma referência digital e que o volume real depende do aparelho, volume do sistema e fone utilizado.

### Arquitetura, Limpeza e Qualidade
- **Eliminação de Legado e Duplicidades:** remoção da pasta `src/app/` (migrando `routes.ts` para `src/routes.ts`), unificação de `soundEngine` (`src/audio/`) e i18n (`src/i18n/`), remoção de SQL duplicado em `database/`, arquivos Firebase sem uso, `prisma`/`postinstall` e remoção de `server.js` do controle de versão (`.gitignore`).
- **Modularização:** divisão de `server.ts` em `src/server/` (`auth`, `security`, `rateLimit`, `logger`, `observability`, `email`, `seo`, `routes/`) e refatoração modular de `UserManagementView`, `ClinicalDashboard`, `PradoSensorial` e `LandingPage`.
- **Dependências Fixadas:** remoção de prefixos `^` no `package.json`.
- **Testes, CI e Observabilidade:** migração para Vitest + Supertest (`npm test`, 20 testes em 5 suítes), pipeline GitHub Actions (`.github/workflows/ci.yml`), endpoint `GET /health`, logs estruturados JSON sem PII, Sentry opcional (`SENTRY_DSN`) e rate limiter compartilhado com Redis (`REDIS_URL`) com fallback em memória.

### Experiência e Produto
- **React Router com URLs Reais:** mapeamento de todas as 14 vistas de `AppActiveView` para URLs reais com guarda RBAC (`ProtectedRouteGuard`), suporte ao botão Voltar e links diretos.
- **Telemetria Offline (IndexedDB):** armazenamento local em `src/lib/offlineTelemetryDb.ts` com sincronização automática via `POST /api/telemetry` ao restabelecer a conexão.
- **SEO Dinâmico via `APP_URL`:** remoção de domínio fixo em `index.html`, `robots.txt` e `sitemap.xml`, com substituição em build (`vite.config.ts`) e rotas dinâmicas no servidor (`server.ts`).

---

## [2.4.0] - 2026-10-08

### Adicionado
- **S7VEN Release Packaging:** Empacotamento para entrega ao cliente via `RESONARE-RELEASE.zip` com hash SHA-256 verificado.
- **Auditoria de Produção & Smoke Test:** Execução de suíte de testes de ponta a ponta (navegação, telemetria, autenticação RBAC, salvaguardas e conformidade técnica).
- **Documentação Operacional Integral:** README.md operacional com 20 seções, contemplando instalação, arquitetura, scripts, banco, APIs, testes, segurança, troubleshooting e manutenção.
- **Camada de Isolamento LGPD e Multi-Institucional:** Script `04_lgpd_instituicoes_e_novos_pacientes.sql` contendo estruturas de termos de consentimento, segregação por organização/clínica e políticas de auditoria.

### Modificado
- **Otimização de Performance:** Redução de bundle com code-splitting dinâmico de modais analíticos (`AdvancedAiAnalysisModal`, `ClinicalReportModal`, `SensoryProfileModal`, `LiveAcousticConsole`).
- **Acessibilidade WCAG 2.1 AA:** Ajuste de contraste semântico, inclusão de `sr-only` e atributos ARIA em todos os controles interativos e gráficos.
- **SEO & Metadados:** Inclusão de Canonical URLs, Open Graph com imagem vetorial dedicada, Twitter Card tags, Schema.org em JSON-LD (`MedicalBusiness`, `SoftwareApplication`), sitemap.xml e robots.txt configurados.
- **Backend TLS/SMTP:** Resiliência no disparo de e-mails de alerta e laudos com conexão direta TLS na porta 465, fallback assíncrono e sanitização rigorosa de cabeçalhos contra injeção SMTP.

### Corrigido
- Tratamento de exceção em `ClinicalContext.tsx` no método `generateAIReport` garantindo resiliência em caso de indisponibilidade momentânea da API GenAI.
- Correção de importação circular e bundle em módulos dinâmicos do Vite.
- Expurgadas senhas em texto puro de seeds e substituídas por hashes criptográficos bcrypt.

---

## [2.0.0] - 2026-10-06

### Adicionado
- **Prado Sensorial Musical:** Interface adaptada para crianças e pacientes no espectro autista com síntese em tempo real (Web Audio API) e salvaguardas de volume (< 65 dBA).
- **Telemetria Neuromotora em Tempo Real:** Captura de latência motora ao estímulo sonoro, variabilidade de toque e cálculo de consistência em milissegundos.
- **Portais Especiais:** Portal da Família com visualização simplificada de progresso e Portal para Escolas Especiais/APAEs com foco pedagógico.
- **Geração de Laudos Clínicos em PDF:** Exportação formatada em formato médico/multidisciplinar com curvas de evolução neuromotora.

---

## [1.0.0] - 2026-09-15

### Adicionado
- Versão inicial da plataforma Resonare.
- Dashboard clínico básico com histórico de sessões e perfis de pacientes.
- Console acústico com gerador de tons puros e estimulação rítmica auditiva (RAS).
- Suporte a autenticação local e integração com Supabase PostgreSQL.
