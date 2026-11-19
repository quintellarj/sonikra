# Projeto Resonare - Diretrizes do Agente

- Aplicação: Plataforma de musicoterapia adaptativa com Next.js (App Router), TypeScript, Tailwind CSS e Tone.js.
- Idiomas (i18n): Português (pt), Inglês (en), Espanhol (es), Francês (fr).
- Banco: PostgreSQL (tabelas de usuários RBAC, sessões e telemetria).
- IA: Google Gemini via Google AI Studio (@google/genai SDK) com JSON estruturado.
- Acessibilidade: WCAG 2.1 AAA, hitboxes mínimos de 44x44px, cores suaves (slate, indigo, menta), sem sons/luzes estridentes.
- Execução: Sempre trabalhe de forma modular, criando um componente ou rota por vez.