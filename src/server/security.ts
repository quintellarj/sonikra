import { Request, Response } from 'express';
import zlib from 'zlib';

// -----------------------------------------------------------------------------
// 1. CABEÇALHOS DE SEGURANÇA DEFENSIVOS (OWASP / LGPD)
// -----------------------------------------------------------------------------
export function securityHeadersMiddleware(_req: Request, res: Response, next: () => void) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}

// -----------------------------------------------------------------------------
// 2. COMPRESSÃO DE REDE BROTLI & GZIP
// -----------------------------------------------------------------------------
export function compressionMiddleware(req: Request, res: Response, next: () => void) {
  const acceptEncoding = (req.headers['accept-encoding'] as string) || '';
  const canBrotli = acceptEncoding.includes('br');
  const canGzip = acceptEncoding.includes('gzip');

  if ((!canBrotli && !canGzip) || req.method === 'HEAD') {
    return next();
  }

  const originalWrite = res.write.bind(res);
  const originalEnd = res.end.bind(res);
  let compressStream: (zlib.BrotliCompress | zlib.Gzip) | null = null;

  const initCompress = () => {
    if (compressStream || res.headersSent) return;
    const contentType = (res.getHeader('Content-Type') as string) || '';
    if (!contentType || /text|javascript|json|css|svg|xml/.test(contentType)) {
      res.removeHeader('Content-Length');
      if (canBrotli) {
        res.setHeader('Content-Encoding', 'br');
        compressStream = zlib.createBrotliCompress({
          params: {
            [zlib.constants.BROTLI_PARAM_QUALITY]: 4,
          },
        });
      } else {
        res.setHeader('Content-Encoding', 'gzip');
        compressStream = zlib.createGzip({ level: zlib.constants.Z_BEST_SPEED });
      }
      compressStream.on('data', (chunk) => originalWrite(chunk));
      compressStream.on('end', () => originalEnd());
    }
  };

  res.write = function (chunk: any, encoding?: any, callback?: any): boolean {
    initCompress();
    if (compressStream) {
      return compressStream.write(chunk, encoding, callback);
    }
    return originalWrite(chunk, encoding, callback);
  } as any;

  res.end = function (chunk?: any, encoding?: any, callback?: any): any {
    initCompress();
    if (compressStream) {
      if (chunk) {
        compressStream.write(chunk, encoding);
      }
      return compressStream.end(callback);
    }
    return originalEnd(chunk, encoding, callback);
  } as any;

  next();
}

// -----------------------------------------------------------------------------
// 3. CORS CONTROLADO
// -----------------------------------------------------------------------------
export function corsMiddleware(req: Request, res: Response, next: () => void) {
  const origin = req.headers.origin;
  if (origin) {
    try {
      const parsedOrigin = new URL(origin);
      const isLocal = parsedOrigin.hostname === 'localhost' || parsedOrigin.hostname === '127.0.0.1';
      const effectiveHost =
        (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.headers.host;
      const isAllowedHost = Boolean(effectiveHost) && parsedOrigin.host === effectiveHost;
      if (isLocal || isAllowedHost) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    } catch {
      // Formato de origem inválido
    }
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
}

// -----------------------------------------------------------------------------
// 4. PROTEÇÃO CSRF PARA REQUISIÇÕES DE MUTAÇÃO
// -----------------------------------------------------------------------------
export function csrfProtection(req: Request, res: Response, next: () => void) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  const origin = req.headers.origin;
  const host =
    (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.headers.host;

  if (origin && host) {
    try {
      const parsedOrigin = new URL(origin);
      const isSameHost = parsedOrigin.host === host;
      const isDevLocalhost =
        process.env.NODE_ENV !== 'production' &&
        (parsedOrigin.hostname === 'localhost' || parsedOrigin.hostname === '127.0.0.1');

      if (!isSameHost && !isDevLocalhost) {
        return res.status(403).json({ success: false, error: 'Origem da requisição não autorizada.' });
      }
    } catch {
      return res.status(403).json({ success: false, error: 'Cabeçalho Origin malformado.' });
    }
  }
  next();
}

// -----------------------------------------------------------------------------
// 5. RATE LIMITING (REDIS QUANDO REDIS_URL EXISTIR, COM FALLBACK EM MEMÓRIA)
// -----------------------------------------------------------------------------
export { createRateLimiter } from './rateLimit.ts';

export function getClientIp(req: Request): string {
  return (
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'ip-desconhecido'
  );
}

// -----------------------------------------------------------------------------
// 6. SANITIZAÇÃO E MASCARAMENTO LGPD
// -----------------------------------------------------------------------------
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function maskEmail(email: string): string {
  if (!email || !email.includes('@')) return '***';
  const [user, domain] = email.split('@');
  return `${user.slice(0, 2)}***@${domain}`;
}

export function maskPhone(phone: string): string {
  if (!phone) return '***';
  return phone.replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) *****-$3');
}
