import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../server.ts';
import { resetMemoryRateLimitStore } from '../server/rateLimit.ts';

describe('Autorização das Rotas Clínicas e Healthcheck', () => {
  const app = createApp();

  beforeEach(() => {
    resetMemoryRateLimitStore();
  });

  it('GET /health retorna 200 com status operacional sem expor dados pessoais', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('resonare-nmt');
    expect(res.body.dependencies).toBeDefined();
    expect(['redis', 'memory']).toContain(res.body.dependencies.rateLimitStore);
    expect(typeof res.body.dependencies.geminiModel).toBe('string');
  });

  it('POST /api/gemini/analisar-telemetria sem token retorna 401', async () => {
    const res = await request(app).post('/api/gemini/analisar-telemetria').send({});
    expect([401, 403]).toContain(res.status);
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_TOKEN_REQUIRED');
  });

  it('POST /api/ai-assessment sem token retorna 401', async () => {
    const res = await request(app).post('/api/ai-assessment').send({});
    expect([401, 403]).toContain(res.status);
    expect(res.status).toBe(401);
  });

  it('POST /api/telemetry sem token retorna 401', async () => {
    const res = await request(app)
      .post('/api/telemetry')
      .send({ events: [{ id: '1', note: 'C4', timestamp: Date.now(), motorLatencyMs: 400, rhythmicDeviationMs: 20, targetBpm: 60 }] });
    expect([401, 403]).toContain(res.status);
    expect(res.status).toBe(401);
  });

  it('GET /api/telemetry sem token retorna 401', async () => {
    const res = await request(app).get('/api/telemetry');
    expect([401, 403]).toContain(res.status);
    expect(res.status).toBe(401);
  });

  it('ignora cabeçalho forjado x-resonare-role: admin e bloqueia com 401', async () => {
    const res = await request(app)
      .post('/api/gemini/analisar-telemetria')
      .set('x-resonare-role', 'admin')
      .send({});
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_TOKEN_REQUIRED');
  });

  it('rejeita token Bearer arbitrário não validado pelo Supabase', async () => {
    const res = await request(app)
      .get('/api/telemetry')
      .set('Authorization', 'Bearer token-arbitrario-forjado-123456');
    expect([401, 403]).toContain(res.status);
  });

  it('bloqueia mutações POST com origem CSRF forjada contendo substring localhost', async () => {
    const res = await request(app)
      .post('/api/solicitar-servico')
      .set('Origin', 'https://localhost.evil.example')
      .send({});
    expect(res.status).toBe(403);
  });
});
