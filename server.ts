import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import fs from 'fs';
import {
  securityHeadersMiddleware,
  compressionMiddleware,
  corsMiddleware,
  csrfProtection,
} from './src/server/security.ts';
import { getServerSupabaseConfig } from './src/server/auth.ts';
import { getGeminiModel } from './src/lib/gemini/config.ts';
import { logger, requestLoggerMiddleware } from './src/server/logger.ts';
import { initSentry, isSentryEnabled, captureServerException } from './src/server/observability.ts';
import { getRateLimitBackendStatus } from './src/server/rateLimit.ts';
import { serviceRequestRouter } from './src/server/routes/serviceRequest.ts';
import { clinicalAiRouter } from './src/server/routes/clinicalAi.ts';
import { telemetryRouter } from './src/server/routes/telemetry.ts';
import { buildRobotsTxt, buildSitemapXml, resolveAppUrl } from './src/server/seo.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_START_TIME = Date.now();

export function createApp() {
  const app = express();

  app.use(securityHeadersMiddleware);
  app.use(compressionMiddleware);
  app.use(corsMiddleware);
  app.use(csrfProtection);
  app.use(requestLoggerMiddleware);
  app.use(express.json({ limit: '256kb' }));

  // Healthcheck operacional (mínimo em produção para evitar reconhecimento — L-01)
  app.get('/health', (_req: Request, res: Response) => {
    const supabaseCfg = getServerSupabaseConfig();
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    const geminiConfigured = Boolean(geminiKey) && geminiKey !== 'MY_GEMINI_API_KEY';

    if (process.env.NODE_ENV === 'production') {
      return res.status(200).json({
        status: 'ok',
        service: 'sonikra-nmt',
        timestamp: new Date().toISOString(),
        dependencies: {
          supabaseConfigured: supabaseCfg.isConfigured,
          geminiConfigured,
        },
      });
    }

    return res.status(200).json({
      status: 'ok',
      service: 'sonikra-nmt',
      environment: process.env.NODE_ENV || 'development',
      uptimeSeconds: Math.floor((Date.now() - SERVER_START_TIME) / 1000),
      timestamp: new Date().toISOString(),
      dependencies: {
        supabaseConfigured: supabaseCfg.isConfigured,
        geminiConfigured,
        geminiModel: getGeminiModel(),
        rateLimitStore: getRateLimitBackendStatus(),
        sentryEnabled: isSentryEnabled(),
      },
    });
  });

  // SEO dinâmico baseado na variável APP_URL do ambiente (sem domínio fixo)
  app.get('/robots.txt', (req: Request, res: Response) => {
    const appUrl = resolveAppUrl(req);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(buildRobotsTxt(appUrl));
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const appUrl = resolveAppUrl(req);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(buildSitemapXml(appUrl));
  });

  // Rotas de API
  app.use(serviceRequestRouter);
  app.use(clinicalAiRouter);
  app.use(telemetryRouter);

  // Tratamento global de erros com Sentry opcional (sem expor stack em produção)
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    captureServerException(err, { path: req.path, method: req.method });
    if (res.headersSent) return;
    res.status(500).json({
      success: false,
      error: 'Erro interno inesperado no servidor.',
    });
  });

  return app;
}

const app = createApp();
const PORT = process.env.PORT || 3000;

async function startServer() {
  await initSentry();

  const isProduction = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');
  const distIndex = path.resolve(distPath, 'index.html');

  const staticOptions = {
    maxAge: '1y',
    immutable: true,
    setHeaders: (res: Response, filePath: string) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      } else if (filePath.includes(path.sep + 'assets' + path.sep) || filePath.includes('/assets/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  };

  if (isProduction && fs.existsSync(distIndex)) {
    app.use(express.static(distPath, staticOptions));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(distIndex);
    });
  } else {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch (e: any) {
      if (fs.existsSync(distIndex)) {
        app.use(express.static(distPath, staticOptions));
        app.get('*', (_req, res) => {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.sendFile(distIndex);
        });
      } else {
        logger.warn('vite_and_dist_unavailable', { reason: e?.message || 'unknown' });
        app.get('*', (_req, res) => {
          res
            .status(404)
            .send("Aplicação não encontrada: certifique-se de que a pasta 'dist' foi gerada.");
        });
      }
    }
  }

  app.listen(PORT, () => {
    logger.info('server_started', {
      port: Number(PORT),
      environment: process.env.NODE_ENV || 'development',
      rateLimitStore: getRateLimitBackendStatus(),
      sentryEnabled: isSentryEnabled(),
    });
    console.log(`\n  ➜  Local:   http://localhost:${PORT}/`);
    console.log(`  ➜  Servidor Sonikra NMT ativo na porta ${PORT}\n`);
  });
}

// Evita abrir porta automaticamente quando importado em suítes de teste (Vitest) ou Serverless (Vercel)
if (process.env.NODE_ENV !== 'test' && !process.env.VITEST && !process.env.VERCEL) {
  startServer();
}

export default app;
