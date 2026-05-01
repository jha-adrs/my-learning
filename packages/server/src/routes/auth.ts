import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import type { Context } from 'hono';
import type { AppConfig } from '../lib/config.js';
import { issueSessionCookie, clearSessionCookie, checkAuthOptional, authMiddleware } from '../auth/middleware.js';
import { UnauthorizedError } from '../lib/errors.js';
import { createRateLimiter } from '../middleware/rate-limit.js';

const LoginBodySchema = z.object({ password: z.string().min(1) });

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

function clientIp(c: Context): string {
  const fwd = c.req.header('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  // Hono on Node exposes the underlying request via c.env
  const env = c.env as { incoming?: { socket?: { remoteAddress?: string } } } | undefined;
  return env?.incoming?.socket?.remoteAddress ?? 'unknown';
}

export function createAuthRouter(config: AppConfig) {
  const loginLimiter = createRateLimiter({
    max: 5,
    windowMs: 15 * 60 * 1000,
    keyer: (c) => clientIp(c),
  });

  return new Hono()
    .post('/login', loginLimiter, zValidator('json', LoginBodySchema), async (c) => {
      const { password } = c.req.valid('json');
      if (!safeEqual(password, config.AUTH_PASSWORD)) throw new UnauthorizedError();
      loginLimiter.reset(clientIp(c));
      await issueSessionCookie(c, config);
      return c.json({ ok: true });
    })
    .get('/me', async (c) => {
      const authed = await checkAuthOptional(c, config);
      return c.json({ authenticated: authed });
    })
    .post('/logout', authMiddleware(config), (c) => {
      clearSessionCookie(c);
      return c.body(null, 204);
    });
}
