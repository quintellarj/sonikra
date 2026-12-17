import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { createApp } from '../../server.ts';
import { resetMemoryRateLimitStore } from '../server/rateLimit.ts';
import { sanitizeCsvCell } from '../utils/formatters.ts';
import {
  clearOfflineTelemetryQueue,
  createInMemoryTelemetryStore,
  enqueueTelemetryBatch,
  getPendingTelemetryEventCount,
} from '../lib/offlineTelemetryDb.ts';

describe('Security Hardening Onda 3 (M-01..M-06 e L-01..L-04)', () => {
  const app = createApp();
  const originalNodeEnv = process.env.NODE_ENV;
  const originalValidacaoEmail = process.env.VALIDACAO_EMAIL;

  beforeEach(() => {
    resetMemoryRateLimitStore();
  });

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
    if (originalValidacaoEmail === undefined) {
      delete process.env.VALIDACAO_EMAIL;
    } else {
      process.env.VALIDACAO_EMAIL = originalValidacaoEmail;
    }
  });

  describe('M-01: Proteção contra Formula Injection (CWE-1236) em CSV e XLS', () => {
    it('neutraliza fórmulas iniciadas por =, +, -, @ e espaços precedentes', () => {
      expect(sanitizeCsvCell('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
      expect(sanitizeCsvCell('  =HYPERLINK("http://evil")')).toBe('\'  =HYPERLINK("http://evil")');
      expect(sanitizeCsvCell('+cmd|calc')).toBe("'+cmd|calc");
      expect(sanitizeCsvCell('-2+3')).toBe("'-2+3");
      expect(sanitizeCsvCell('@SUM(1,2)')).toBe("'@SUM(1,2)");
      expect(sanitizeCsvCell('Lucas Mendonça')).toBe('Lucas Mendonça');
    });

    it('exportToXls aplica sanitizeCsvCell antes de escapeHtmlEntities', () => {
      const formatters = fs.readFileSync(
        path.resolve(process.cwd(), 'src', 'utils', 'formatters.ts'),
        'utf-8'
      );
      expect(formatters).toContain('escapeHtmlEntities(sanitizeCsvCell(val))');
    });
  });

  describe('M-04 e L-03: Ocultação de VALIDACAO_EMAIL e entropia criptográfica no protocolo', () => {
    it('POST /api/solicitar-servico não expõe VALIDACAO_EMAIL e gera protocolo hexadecimal criptográfico', async () => {
      process.env.VALIDACAO_EMAIL = 'interno-secreto@sonikra.med.br';
      const res = await request(app)
        .post('/api/solicitar-servico')
        .send({
          nome: 'Dra. Ana Paula',
          email: 'ana@clinica-exemplo.org.br',
          instituicao: 'Instituto Exemplo',
          tipoServico: 'Implantação Clínica',
        });

      expect(res.status).toBe(200);
      expect(res.body.emailClinica).toBeNull();
      expect(JSON.stringify(res.body)).not.toContain('interno-secreto@sonikra.med.br');
      expect(res.body.protocolTicket).toMatch(/^REQ-\d{6}-[A-F0-9]{8}$/);
    });
  });

  describe('M-05 e M-06: Verificação de e-mail confirmado e proteção de vínculos em pacientes_alunos', () => {
    it('requireClinicalRole exige email_confirmed_at e SQL protege colunas de vínculo', () => {
      const root = path.resolve(process.cwd());
      const authTs = fs.readFileSync(path.join(root, 'src', 'server', 'auth.ts'), 'utf-8');
      const lgpdSql = fs.readFileSync(
        path.join(root, '04_lgpd_instituicoes_e_novos_pacientes.sql'),
        'utf-8'
      );
      const hardeningSql = fs.readFileSync(path.join(root, '06_security_hardening.sql'), 'utf-8');

      expect(authTs).toContain('EMAIL_NOT_CONFIRMED');
      expect(lgpdSql).toContain('trg_proteger_vinculos_pacientes_alunos');
      expect(hardeningSql).toContain('trg_proteger_vinculos_pacientes_alunos');
    });
  });

  describe('L-01 e L-04: /health enxuto em produção e limpeza de telemetria offline no logout', () => {
    it('GET /health em produção omite uptimeSeconds, rateLimitStore, geminiModel e sentryEnabled', async () => {
      process.env.NODE_ENV = 'production';
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.uptimeSeconds).toBeUndefined();
      expect(res.body.dependencies.rateLimitStore).toBeUndefined();
      expect(res.body.dependencies.geminiModel).toBeUndefined();
      expect(res.body.dependencies.sentryEnabled).toBeUndefined();
    });

    it('clearOfflineTelemetryQueue remove todos os lotes pendentes do store', async () => {
      const store = createInMemoryTelemetryStore();
      await enqueueTelemetryBatch(
        {
          sessionId: 'sess-1',
          patientId: 'NH-48291',
          targetBpm: 60,
          events: [
            {
              id: 'ev-1',
              note: 'C4',
              timestamp: Date.now(),
              motorLatencyMs: 320,
              rhythmicDeviationMs: 12,
              targetBpm: 60,
            },
          ],
        },
        store
      );

      expect(await getPendingTelemetryEventCount(store)).toBe(1);
      await clearOfflineTelemetryQueue(store);
      expect(await getPendingTelemetryEventCount(store)).toBe(0);
    });
  });
});
