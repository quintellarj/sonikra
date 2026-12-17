import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { createApp } from '../../server.ts';
import { resetMemoryRateLimitStore } from '../server/rateLimit.ts';
import { isValidStrictEmail, sanitizeHeaderValue, sendSmtpEmail } from '../server/email.ts';
import {
  validateTelemetryEvents,
  MAX_TELEMETRY_EVENTS_PER_BATCH,
  getScopedInMemoryTelemetry,
  resetInMemoryTelemetryStore,
} from '../server/routes/telemetry.ts';

describe('Security Hardening Onda 1 (C-01, C-02, C-03, H-07)', () => {
  const app = createApp();

  beforeEach(() => {
    resetMemoryRateLimitStore();
    resetInMemoryTelemetryStore();
  });

  describe('C-02: Proteção contra injeção SMTP / MIME em e-mails e /api/solicitar-servico', () => {
    it('rejeita endereços com CRLF, delimitadores SMTP (<, >) e múltiplos destinatários', () => {
      expect(isValidStrictEmail('clinica@sonikra.med.br')).toBe(true);
      expect(isValidStrictEmail('vitima@exemplo.com\r\nBcc: atacante@evil.test')).toBe(false);
      expect(isValidStrictEmail('a@b.com>\r\nRCPT TO:<c@d.com')).toBe(false);
      expect(isValidStrictEmail('a@b.com,c@d.com')).toBe(false);
      expect(isValidStrictEmail('<admin@sonikra.med.br>')).toBe(false);
      expect(isValidStrictEmail('nao-eh-email')).toBe(false);
    });

    it('sanitiza caracteres de controle em cabeçalhos de e-mail', () => {
      const cleaned = sanitizeHeaderValue('Clínica\r\nBcc: evil@test.com\0');
      expect(cleaned).not.toMatch(/[\r\n\0]/);
    });

    it('sendSmtpEmail recusa destinatário com CRLF sem abrir conexão', async () => {
      const ok = await sendSmtpEmail({
        user: 'notificacoes@sonikra.med.br',
        pass: 'fake-pass',
        from: 'Sonikra <notificacoes@sonikra.med.br>',
        to: 'user@example.com\r\nRCPT TO:<victim@example.com>',
        subject: 'Teste',
        html: '<p>ok</p>',
        text: 'ok',
      });
      expect(ok).toBe(false);
    });

    it('POST /api/solicitar-servico retorna 400 ao receber e-mail com tentativa de injeção CRLF', async () => {
      const res = await request(app)
        .post('/api/solicitar-servico')
        .send({
          nome: 'Solicitante Teste',
          email: 'user@example.com\r\nBcc: extra@example.com',
          instituicao: 'Clínica Teste',
          tipoServico: 'Implantação Clínica',
        });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe('INVALID_EMAIL');
    });
  });

  describe('C-03: Validação de payload e isolamento de telemetria (/api/telemetry)', () => {
    it('rejeita lotes vazios, acima do limite máximo ou com métricas inválidas', () => {
      expect(validateTelemetryEvents([]).valid).toBe(false);

      const oversized = Array.from({ length: MAX_TELEMETRY_EVENTS_PER_BATCH + 1 }, (_, i) => ({
        id: String(i),
        note: 'C4',
        timestamp: Date.now() + i,
        motorLatencyMs: 320,
        rhythmicDeviationMs: 12,
        targetBpm: 60,
      }));
      expect(validateTelemetryEvents(oversized).valid).toBe(false);

      expect(
        validateTelemetryEvents([
          { id: '1', note: 'C4', timestamp: Date.now(), motorLatencyMs: -50, rhythmicDeviationMs: 10 },
        ]).valid
      ).toBe(false);

      expect(
        validateTelemetryEvents([
          { id: '1', note: 'C4', timestamp: Date.now(), motorLatencyMs: 320, rhythmicDeviationMs: 12, targetBpm: 68 },
        ]).valid
      ).toBe(true);
    });

    it('getScopedInMemoryTelemetry retorna lista vazia sem vazamento entre terapeutas', () => {
      expect(getScopedInMemoryTelemetry('user-a', 'terapeuta')).toEqual([]);
      expect(getScopedInMemoryTelemetry('user-b', 'terapeuta', 'NH-48291')).toEqual([]);
    });
  });

  describe('C-01 e H-07: Verificação estrutural de hardening SQL e .gitignore', () => {
    it('06_security_hardening.sql e scripts base protegem colunas de usuarios e removem match RT por nome/email', () => {
      const root = path.resolve(process.cwd());
      const hardeningSql = fs.readFileSync(path.join(root, '06_security_hardening.sql'), 'utf-8');
      const schemaSql = fs.readFileSync(path.join(root, '01_schema.sql'), 'utf-8');
      const lgpdSql = fs.readFileSync(
        path.join(root, '04_lgpd_instituicoes_e_novos_pacientes.sql'),
        'utf-8'
      );

      expect(hardeningSql).toContain('trg_proteger_colunas_privilegiadas_usuarios');
      expect(schemaSql).toContain('trg_proteger_colunas_privilegiadas_usuarios');
      expect(hardeningSql).not.toContain('LOWER(TRIM(u.email)) = LOWER(TRIM(inst.email))');
      expect(lgpdSql).not.toContain('LOWER(TRIM(u.email)) = LOWER(TRIM(inst.email))');
      expect(lgpdSql).not.toContain('LOWER(u.email) = ANY(p.profissionais_autorizados_ids)');
    });

    it('.gitignore bloqueia Acesso*.txt e arquivos de credenciais', () => {
      const gitignore = fs.readFileSync(path.resolve(process.cwd(), '.gitignore'), 'utf-8');
      expect(gitignore).toContain('Acesso*.txt');
      expect(gitignore).toContain('*credenciais*');
    });
  });
});
