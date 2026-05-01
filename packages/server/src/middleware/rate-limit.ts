import type { Context, MiddlewareHandler } from 'hono';
import { RateLimitedError } from '../lib/errors.js';

interface Bucket { count: number; resetAt: number; }

export interface RateLimiter extends MiddlewareHandler {
  reset(key: string): void;
}

export function createRateLimiter(opts: {
  max: number;
  windowMs: number;
  keyer: (c: Context) => string;
}): RateLimiter {
  const buckets = new Map<string, Bucket>();
  const middleware: MiddlewareHandler = async (c, next) => {
    const key = opts.keyer(c);
    const now = Date.now();
    let b = buckets.get(key);
    if (!b || b.resetAt <= now) {
      b = { count: 0, resetAt: now + opts.windowMs };
      buckets.set(key, b);
    }
    b.count++;
    if (b.count > opts.max) throw new RateLimitedError();
    await next();
  };
  return Object.assign(middleware, {
    reset(key: string) { buckets.delete(key); },
  });
}
