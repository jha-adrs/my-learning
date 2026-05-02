import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';
import { makeTestDb } from '../db/test-helpers.js';

const cfg = {
  AUTH_PASSWORD: 'p',
  SESSION_SECRET: 'a'.repeat(64),
  PUBLIC_HOST: 'h',
  DATABASE_PATH: ':memory:',
  BACKUP_DIR: '',
  PORT: 0,
  LOG_LEVEL: 'fatal' as const,
  BACKUP_RETENTION_DAYS: 14,
  NODE_ENV: 'test' as const,
};

describe('GET /api/health', () => {
  it('returns 200 with ok=true', async () => {
    const app = createApp({ config: cfg, db: makeTestDb() });
    const res = await app.request('/api/health');
    expect(res.status).toBe(200);
    const body = await res.json() as { ok: boolean; version: string; uptime_s: number };
    expect(body.ok).toBe(true);
    expect(typeof body.uptime_s).toBe('number');
  });
});
