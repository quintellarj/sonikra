import { Request, Response } from 'express';
import Redis from 'ioredis';
import { logger } from './logger.ts';

interface MemoryRateLimitEntry {
  count: number;
  resetTime: number;
}

const memoryStore = new Map<string, MemoryRateLimitEntry>();
let redisClient: Redis | null = null;
let redisReady = false;
let redisInitAttempted = false;

function getRedisUrl(): string {
  const url = (process.env.REDIS_URL || '').trim();
  return url && !url.includes('seu-redis') ? url : '';
}

function getOrInitRedisClient(): Redis | null {
  const url = getRedisUrl();
  if (!url) return null;

  if (!redisInitAttempted) {
    redisInitAttempted = true;
    try {
      redisClient = new Redis(url, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        connectTimeout: 2000,
      });

      redisClient.on('ready', () => {
        redisReady = true;
        logger.info('rate_limit_redis_ready');
      });

      redisClient.on('error', (err) => {
        if (redisReady) {
          logger.warn('rate_limit_redis_fallback_memory', { reason: err.message });
        }
        redisReady = false;
      });

      redisClient.on('end', () => {
        redisReady = false;
      });

      redisClient.connect().catch(() => {
        redisReady = false;
      });
    } catch {
      redisClient = null;
      redisReady = false;
    }
  }

  return redisClient && redisReady ? redisClient : null;
}

export function getRateLimitBackendStatus(): 'redis' | 'memory' {
  return getOrInitRedisClient() ? 'redis' : 'memory';
}

export function resetMemoryRateLimitStore(): void {
  memoryStore.clear();
}

function extractClientIp(req: Request): string {
  return (
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'ip-desconhecido'
  );
}

function checkMemoryRateLimit(key: string, maxRequests: number, windowMs: number) {
  const now = Date.now();
  const entry = memoryStore.get(key);

  if (!entry || now > entry.resetTime) {
    memoryStore.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetTime - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

async function checkRedisRateLimit(
  client: Redis,
  key: string,
  maxRequests: number,
  windowMs: number
) {
  const redisKey = `resonare:rl:${key}`;
  const count = await client.incr(redisKey);
  if (count === 1) {
    await client.pexpire(redisKey, windowMs);
  }
  if (count > maxRequests) {
    const ttlMs = await client.pttl(redisKey);
    const retryAfterSeconds = Math.max(1, Math.ceil((ttlMs > 0 ? ttlMs : windowMs) / 1000));
    return { allowed: false, retryAfterSeconds };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function createRateLimiter(maxRequests: number, windowMs: number) {
  return async (req: Request, res: Response, next: () => void) => {
    const clientIp = extractClientIp(req);
    const key = `${req.path}:${clientIp}`;

    let result: { allowed: boolean; retryAfterSeconds: number };
    const client = getOrInitRedisClient();

    if (client) {
      try {
        result = await checkRedisRateLimit(client, key, maxRequests, windowMs);
      } catch {
        result = checkMemoryRateLimit(key, maxRequests, windowMs);
      }
    } else {
      result = checkMemoryRateLimit(key, maxRequests, windowMs);
    }

    if (!result.allowed) {
      res.setHeader('Retry-After', result.retryAfterSeconds);
      return res.status(429).json({
        success: false,
        error: `Muitas requisições. Aguarde ${result.retryAfterSeconds} segundos antes de tentar novamente.`,
        code: 'TOO_MANY_REQUESTS',
      });
    }

    return next();
  };
}
