# Projeto Resonare — Diretrizes Técnicas e do Agente

## Stack Real
- **Frontend:** Vite 8 + React 19 + React Router 7 + TypeScript + Tailwind CSS v4 + Web Audio API / Tone.js + Recharts + jsPDF.
- **Backend:** Node.js + Express 4 em `server.ts` (módulos em `src/server/`, empacotado em `server.js` via `esbuild` no build). **Não é Next.js** e **não usa Prisma**.
- **Banco de Dados:** Supabase (PostgreSQL com RLS) definido nos scripts `01_schema.sql` a `05_auditoria.sql`.
- **IA Clínica:** Google Gemini (`@google/genai`) chamado exclusivamente pelo servidor Express, com modelo único configurável via `GEMINI_MODEL` (`src/lib/gemini/config.ts`).
- **Testes & CI:** Vitest + Supertest (`npm test`) e GitHub Actions (`.github/workflows/ci.yml`).

## Regras de Segurança e LGPD (Art. 11)
- Toda rota clínica (`/api/gemini/analisar-telemetria`, `/api/ai-assessment`, `/api/telemetry`) deve passar por `requireClinicalRole` (`src/server/auth.ts`), validando o JWT do Supabase e o papel (`admin` ou `terapeuta`) em `public.usuarios` (modo *fail-closed*).
- Nunca exponha chaves de API, senhas, credenciais ou e-mails pessoais no código ou em commits; utilize variáveis de ambiente.
- Nunca inclua contas pré-definidas com senha no bundle do navegador; o modo demonstração é restrito a `import.meta.env.DEV`.
- Todo laudo gerado por IA deve iniciar como **RASCUNHO** com aviso visível na interface e no PDF, exigindo revisão e confirmação do profissional responsável.
- Registre eventos clínicos relevantes em `public.auditoria_clinica` e use `src/server/logger.ts` para logs estruturados sem dados pessoais (PII).

## Diretrizes de Produto, Acessibilidade e Código
- **Idiomas (i18n):** Português (`pt`), Inglês (`en`), Espanhol (`es`) e Francês (`fr`) em `src/i18n/`.
- **Acessibilidade:** WCAG 2.1 AA/AAA, alvos clicáveis mínimos de 44×44 px, alto contraste, foco visível e salvaguardas acústicas transparentes (referência de 65 dBA dependente de hardware/fone + Pausa Suave imediata).
- **Roteamento:** URLs reais definidas em `src/routes.ts` com guarda RBAC em `src/App.tsx`.
- **Telemetria Offline:** eventos capturados sem conexão devem ser enfileirados em IndexedDB (`src/lib/offlineTelemetryDb.ts`) e sincronizados automaticamente ao reconectar.
- **Qualidade:** trabalhe de forma modular e valide alterações com `npm run lint`, `npm test` e `npm run build`.
