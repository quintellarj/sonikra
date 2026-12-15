import { describe, it, expect, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../server.ts';
import {
  APP_ROUTES,
  canRoleAccessView,
  getDefaultViewForRole,
  getPathForView,
  resolveViewFromPath,
} from '../routes.ts';
import { translateString } from '../i18n/systemTranslator.ts';

describe('Rotas reais com RBAC (src/routes.ts)', () => {
  it('mapeia ida e volta entre AppActiveView e URLs reais', () => {
    for (const route of APP_ROUTES) {
      const path = getPathForView(route.id);
      const resolved = resolveViewFromPath(path);
      expect(resolved.view).toBe(route.id);
    }

    const detailPath = getPathForView('service_detail', 'piloto-pedagogico');
    expect(detailPath).toBe('/servicos/piloto-pedagogico');
    expect(resolveViewFromPath(detailPath)).toEqual({
      view: 'service_detail',
      serviceId: 'piloto-pedagogico',
    });
  });

  it('aplica regras de papel (RBAC) corretamente para cada perfil e visitante', () => {
    // Visitante (não autenticado)
    expect(canRoleAccessView('landing', null)).toBe(true);
    expect(canRoleAccessView('service_detail', null)).toBe(true);
    expect(canRoleAccessView('prado', null)).toBe(true);
    expect(canRoleAccessView('clinical', null)).toBe(false);
    expect(canRoleAccessView('modulation', null)).toBe(false);
    expect(canRoleAccessView('family', null)).toBe(false);
    expect(canRoleAccessView('report_schema', null)).toBe(false);

    // Aluno
    expect(canRoleAccessView('prado', 'aluno')).toBe(true);
    expect(canRoleAccessView('family', 'aluno')).toBe(false);
    expect(canRoleAccessView('clinical', 'aluno')).toBe(false);
    expect(getDefaultViewForRole('aluno')).toBe('prado');

    // Tutor
    expect(canRoleAccessView('family', 'tutor')).toBe(true);
    expect(canRoleAccessView('prado', 'tutor')).toBe(true);
    expect(canRoleAccessView('clinical', 'tutor')).toBe(false);
    expect(canRoleAccessView('user_management', 'tutor')).toBe(false);
    expect(getDefaultViewForRole('tutor')).toBe('family');

    // Terapeuta e Admin
    expect(canRoleAccessView('clinical', 'terapeuta')).toBe(true);
    expect(canRoleAccessView('modulation', 'terapeuta')).toBe(true);
    expect(canRoleAccessView('report_schema', 'terapeuta')).toBe(true);
    expect(canRoleAccessView('clinical', 'admin')).toBe(true);
    expect(getDefaultViewForRole('terapeuta')).toBe('clinical');
    expect(getDefaultViewForRole('admin')).toBe('clinical');
  });
});

describe('SEO dinâmico com APP_URL (robots.txt e sitemap.xml)', () => {
  const originalAppUrl = process.env.APP_URL;

  afterEach(() => {
    if (originalAppUrl === undefined) {
      delete process.env.APP_URL;
    } else {
      process.env.APP_URL = originalAppUrl;
    }
  });

  it('serve /robots.txt e /sitemap.xml usando APP_URL do ambiente sem domínio fixo', async () => {
    process.env.APP_URL = 'https://clinica-exemplo.org.br/';
    const app = createApp();

    const robotsRes = await request(app).get('/robots.txt');
    expect(robotsRes.status).toBe(200);
    expect(robotsRes.text).toContain('Sitemap: https://clinica-exemplo.org.br/sitemap.xml');
    expect(robotsRes.text).not.toContain('resonare.com.br');

    const sitemapRes = await request(app).get('/sitemap.xml');
    expect(sitemapRes.status).toBe(200);
    expect(sitemapRes.text).toContain('<loc>https://clinica-exemplo.org.br/</loc>');
    expect(sitemapRes.text).toContain('<loc>https://clinica-exemplo.org.br/prado-sensorial</loc>');
    expect(sitemapRes.text).not.toContain('/planos');
    expect(sitemapRes.text).not.toContain('resonare.com.br');
  });
});

describe('Tradução global do painel (pt / en / es / fr)', () => {
  it('traduz rótulos exatos, padrões dinâmicos com contadores e frases compostas dos painéis internos', () => {
    expect(translateString('Central de Notificações', 'en')).toBe('Notification Center');
    expect(translateString('Central de Notificações', 'es')).toBe('Centro de Notificaciones');
    expect(translateString('Central de Notificações', 'fr')).toBe('Centre de Notifications');

    expect(translateString('Log da Sessão (7)', 'en')).toBe('Session Log (7)');
    expect(translateString('3 alerta(s) não lido(s)', 'en')).toBe('3 unread alert(s)');
    expect(translateString('30 de 30', 'fr')).toBe('30 sur 30');
    expect(translateString('9 anos', 'en')).toBe('9 yrs');
    expect(translateString('Ganho de Engajamento Rítmico', 'en')).toBe('Rhythmic Engagement Gain');
    expect(translateString('RASCUNHO · APOIO DE IA', 'fr')).toBe('BROUILLON · ASSISTÉ IA');
    expect(translateString('Ativos: 18 Pacientes', 'en')).toBe('Active: 18 Patients');

    // Strings do painel clínico e monitor de latência (EN / ES / FR)
    expect(translateString('Perfil Sensorial Estruturado', 'fr')).toBe('Profil Sensoriel Structuré');
    expect(translateString('Trilha Prescrita em Andamento', 'en')).toBe('Active Prescribed Track');
    expect(translateString('Exposição Acústica Segura', 'es')).toBe('Exposición Acústica Segura');
    expect(translateString('18m / máx 25m', 'fr')).toBe('18m / max 25m');
    expect(translateString('Monitor de Latência em Tempo Real', 'fr')).toBe('Moniteur de Latence en Temps Réel');
    expect(translateString('1 eventos de alerta registrados na sessão', 'fr')).toBe('1 événement(s) d’alerte enregistrés dans la séance');
    expect(translateString('Ajustar Limite Crítico', 'en')).toBe('Adjust Critical Limit');
    expect(translateString('Marina M. (Mãe): "Calmo & Participativo" há 3 horas', 'en')).toBe(
      'Marina M. (Mother): "Calm & Engaged" 3 hours ago'
    );
    expect(translateString('Causa e Efeito Melódico (', 'fr')).toBe('Cause à Effet Mélodique (');
    expect(translateString('Nível Sonoro Médio: ', 'en')).toBe('Average Sound Level: ');
  });
});
