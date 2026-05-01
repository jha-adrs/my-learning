import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import type { AppConfig } from '../lib/config.js';
import { issueSessionCookie, clearSessionCookie, checkAuthOptional, authMiddleware } from '../auth/middleware.js';
import { UnauthorizedError } from '../lib/errors.js';

const LoginBodySchema = z.object({ password: z.string().min(1) });

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export function createAuthRouter(config: AppConfig) {
  return new Hono()
    .post('/login', zValidator('json', LoginBodySchema), async (c) => {
      const { password } = c.req.valid('json');
      if (!safeEqual(password, config.AUTH_PASSWORD)) throw new UnauthorizedError();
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
