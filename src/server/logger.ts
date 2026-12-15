import { Request, Response } from 'express';

export type LogLevel = 'info' | 'warn' | 'error';

const SENSITIVE_KEY_PATTERN =
  /(email|e-mail|phone|telefone|celular|cpf|cnpj|password|senha|token|authorization|secret|cookie|nome|paciente|endereco|cep|ip_origem)/i;

const EMAIL_INLINE_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const CPF_INLINE_REGEX = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g;

function sanitizeString(value: string): string {
  return value.replace(EMAIL_INLINE_REGEX, '[REDACTED_EMAIL]').replace(CPF_INLINE_REGEX, '[REDACTED_CPF]');
}

export function redactSensitiveData(value: unknown, depth = 0): unknown {
  if (depth > 5 || value === null || value === undefined) return value;
  if (typeof value === 'string') return sanitizeString(value);
  if (typeof value === 'number' || typeof value === 'boolean') return value;

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, depth + 1));
  }

  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(k)) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = redactSensitiveData(v, depth + 1);
      }
    }
    return out;
  }

  return String(value);
}

export function emitStructuredLog(
  level: LogLevel,
  event: string,
  meta: Record<string, unknown> = {}
): void {
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: 'resonare-nmt',
    event,
    ...(redactSensitiveData(meta) as Record<string, unknown>),
  };

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (event: string, meta?: Record<string, unknown>) => emitStructuredLog('info', event, meta),
  warn: (event: string, meta?: Record<string, unknown>) => emitStructuredLog('warn', event, meta),
  error: (event: string, meta?: Record<string, unknown>) => emitStructuredLog('error', event, meta),
};

export function requestLoggerMiddleware(req: Request, res: Response, next: () => void) {
  const start = Date.now();
  res.on('finish', () => {
    // Registra apenas metadados operacionais (sem IP bruto, query PII ou corpo)
    logger.info('http_request', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - start,
    });
  });
  next();
}
