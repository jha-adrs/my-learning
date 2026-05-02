import { describe, it, expect } from 'vitest';
import { createApp } from './app.js';
import { makeTestDb } from './db/test-helpers.js';

const cfg = {
  AUTH_PASSWORD: 'p',
  SESSION_SECRET: 'a'.repeat(64),
  PUBLIC_HOST: 'learn.example.com',
  DATABASE_PATH: ':memory:',
  BACKUP_DIR: '',
  PORT: 0,
  LOG_LEVEL: 'fatal' as const,
  BACKUP_RETENTION_DAYS: 14,
  NODE_ENV: 'test' as const,
};

describe('CSRF', () => {
  it('blocks POST with mismatched Origin', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example.com',
      },
      body: JSON.stringify({ password: 'p' }),
    });
    expect(res.status).toBe(403);
  });

  it('allows POST with matching Origin', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://learn.example.com',
      },
      body: JSON.stringify({ password: 'p' }),
    });
    // 200 (ok) for correct password; the point is it isn't 403
    expect(res.status).not.toBe(403);
  });

  it('allows POST when Origin header is missing (curl etc.)', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'p' }),
    });
    expect(res.status).not.toBe(403);
  });
});
