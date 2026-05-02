import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';
import { makeTestDb } from '../db/test-helpers.js';

const cfg = {
  AUTH_PASSWORD: 'hunter2',
  SESSION_SECRET: 'a'.repeat(64),
  PUBLIC_HOST: 'localhost',
  DATABASE_PATH: ':memory:',
  BACKUP_DIR: '',
  PORT: 0,
  LOG_LEVEL: 'fatal' as const,
  BACKUP_RETENTION_DAYS: 14,
  NODE_ENV: 'test' as const,
};

describe('auth routes', () => {
  it('rejects login with wrong password', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'wrong' }),
    });
    expect(res.status).toBe(401);
  });

  it('issues a Set-Cookie on correct password', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'hunter2' }),
    });
    expect(res.status).toBe(200);
    const cookie = res.headers.get('set-cookie');
    expect(cookie).toMatch(/__Host-mlsession=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
  });

  it('GET /api/auth/me reports unauthenticated when no cookie', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const res = await app.request('/api/auth/me');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ authenticated: false });
  });

  it('GET /api/auth/me reports authenticated with valid cookie', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const login = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'hunter2' }),
    });
    const cookie = login.headers.get('set-cookie')!.split(';')[0];
    const res = await app.request('/api/auth/me', { headers: { cookie } });
    expect(await res.json()).toEqual({ authenticated: true });
  });

  it('logout clears the cookie', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const login = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'hunter2' }),
    });
    const cookie = login.headers.get('set-cookie')!.split(';')[0];
    const res = await app.request('/api/auth/logout', { method: 'POST', headers: { cookie } });
    expect(res.status).toBe(204);
    expect(res.headers.get('set-cookie')).toMatch(/__Host-mlsession=;/);
    expect(res.headers.get('set-cookie')).toMatch(/Max-Age=0/);
  });
});
