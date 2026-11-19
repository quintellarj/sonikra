# Changelog — Resonare Musicoterapia

Todas as alterações notáveis deste projeto são documentadas neste arquivo.
O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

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
