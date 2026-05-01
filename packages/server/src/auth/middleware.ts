import type { Context, MiddlewareHandler } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { signSession, verifySession } from './session.js';
import { UnauthorizedError } from '../lib/errors.js';
import type { AppConfig } from '../lib/config.js';

declare module 'hono' {
  interface ContextVariableMap {
    session: { authenticated: boolean };
  }
}

const COOKIE_NAME = '__Host-mlsession';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const REFRESH_WITHIN_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function getSessionCookieName() { return COOKIE_NAME; }

export async function issueSessionCookie(c: Context, config: AppConfig) {
  const token = await signSession({ secret: config.SESSION_SECRET, ttlSeconds: SESSION_TTL_SECONDS });
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(c: Context) {
  deleteCookie(c, COOKIE_NAME, { path: '/', secure: true });
}

export function authMiddleware(config: AppConfig): MiddlewareHandler {
  return async (c, next) => {
    const token = getCookie(c, COOKIE_NAME);
    if (!token) throw new UnauthorizedError();
    const result = await verifySession(token, config.SESSION_SECRET, { refreshWithinSeconds: REFRESH_WITHIN_SECONDS });
    if (!result.valid) throw new UnauthorizedError();
    if (result.needsRefresh) await issueSessionCookie(c, config);
    c.set('session', { authenticated: true });
    await next();
  };
}

export async function checkAuthOptional(c: Context, config: AppConfig): Promise<boolean> {
  const token = getCookie(c, COOKIE_NAME);
  if (!token) return false;
  const result = await verifySession(token, config.SESSION_SECRET);
  return result.valid;
}
