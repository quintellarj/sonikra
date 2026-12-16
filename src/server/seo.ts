import { Request } from 'express';

const DEFAULT_APP_URL = 'http://localhost:3000';

export function normalizeAppUrl(rawUrl?: string | null): string {
  const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_APP_URL;
  return trimmed;
}

export function resolveAppUrl(req?: Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) {
    return envUrl;
  }

  const vercelProdUrl = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim().replace(/\/+$/, '');
  if (vercelProdUrl) {
    return vercelProdUrl.startsWith('http') ? vercelProdUrl : `https://${vercelProdUrl}`;
  }

  if (req) {
    const forwardedProto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim();
    const proto = forwardedProto || req.protocol || 'http';
    const forwardedHost = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim();
    const host = forwardedHost || req.get('host');
    if (host) {
      return `${proto}://${host}`.replace(/\/+$/, '');
    }
  }

  return DEFAULT_APP_URL;
}

export function buildRobotsTxt(appUrl: string): string {
  const baseUrl = normalizeAppUrl(appUrl);
  return [
    '# Robots.txt oficial - Sonikra Musicoterapia Clínica',
    '# Conformidade com padrões de rastreamento do Google Search Central',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /clinical',
    'Disallow: /modulation',
    'Disallow: /laudo',
    'Disallow: /sessoes',
    'Disallow: /usuarios',
    'Disallow: /perfil-terapeuta',
    'Disallow: /avaliacao-neurofuncional',
    'Disallow: /escolas-apae',
    'Disallow: /pesquisa',
    '',
    '# Localização do Mapa do Site',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

const PUBLIC_SITEMAP_PATHS: Array<{ path: string; changefreq: string; priority: string }> = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/prado-sensorial', changefreq: 'monthly', priority: '0.8' },
  { path: '/servicos', changefreq: 'weekly', priority: '0.9' },
  { path: '/servicos/implantacao-clinica', changefreq: 'monthly', priority: '0.8' },
  { path: '/servicos/piloto-pedagogico', changefreq: 'monthly', priority: '0.8' },
  { path: '/servicos/acesso-domiciliar', changefreq: 'monthly', priority: '0.8' },
  { path: '/servicos/hospitalar-paliativo', changefreq: 'monthly', priority: '0.8' },
  { path: '/servicos/pesquisa-inovacao', changefreq: 'monthly', priority: '0.8' },
];

export function buildSitemapXml(appUrl: string, lastmod?: string): string {
  const baseUrl = normalizeAppUrl(appUrl);
  const dateStr = lastmod || new Date().toISOString().split('T')[0];

  const entries = PUBLIC_SITEMAP_PATHS.map(
    (entry) => `  <url>
    <loc>${baseUrl}${entry.path}</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${entries}
</urlset>
`;
}
