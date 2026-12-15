import { logger } from './logger.ts';

let sentryInitialized = false;
let sentryModule: typeof import('@sentry/node') | null = null;

export function isSentryEnabled(): boolean {
  const dsn = (process.env.SENTRY_DSN || '').trim();
  return Boolean(dsn) && !dsn.includes('seu-dsn');
}

export async function initSentry(): Promise<boolean> {
  if (sentryInitialized) return true;
  if (!isSentryEnabled()) return false;

  try {
    const Sentry = await import('@sentry/node');
    Sentry.init({
      dsn: process.env.SENTRY_DSN!.trim(),
      environment: process.env.NODE_ENV || 'development',
      tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE || '0.1'),
      beforeSend(event) {
        // LGPD Art. 11: expurgar cabeçalhos e identificadores pessoais antes do envio
        if (event.request) {
          delete event.request.cookies;
          delete event.request.data;
          if (event.request.headers) {
            delete event.request.headers.authorization;
            delete event.request.headers.Authorization;
            delete event.request.headers.cookie;
            delete event.request.headers.Cookie;
          }
        }
        if (event.user) {
          delete event.user.email;
          delete event.user.ip_address;
          delete event.user.username;
        }
        return event;
      },
    });
    sentryModule = Sentry;
    sentryInitialized = true;
    logger.info('sentry_initialized', { environment: process.env.NODE_ENV || 'development' });
    return true;
  } catch (err: any) {
    logger.warn('sentry_init_failed', { reason: err?.message || 'unknown' });
    return false;
  }
}

export function captureServerException(err: unknown, context?: Record<string, unknown>): void {
  logger.error('server_exception', {
    message: err instanceof Error ? err.message : String(err),
    ...context,
  });

  if (sentryInitialized && sentryModule) {
    sentryModule.withScope((scope) => {
      if (context) {
        scope.setContext('resonare', context);
      }
      sentryModule!.captureException(err);
    });
  }
}
