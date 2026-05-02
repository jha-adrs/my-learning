import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';
import { makeTestDb } from '../db/test-helpers.js';
import type { Db } from '../db/connection.js';

const cfg = {
  AUTH_PASSWORD: 'p',
  SESSION_SECRET: 'a'.repeat(64),
  PUBLIC_HOST: 'localhost',
  DATABASE_PATH: ':memory:',
  BACKUP_DIR: '',
  PORT: 0,
  LOG_LEVEL: 'fatal' as const,
  BACKUP_RETENTION_DAYS: 14,
  NODE_ENV: 'test' as const,
};

async function authedApp() {
  const db: Db = makeTestDb();
  const app = createApp({ config: cfg, db });
  const login = await app.request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'p' }),
  });
  const cookie = login.headers.get('set-cookie')!.split(';')[0];
  return { app, cookie, db };
}

describe('POST /api/tracks/import', () => {
  it('rejects when unauthenticated', async () => {
    const db: Db = makeTestDb();
    const app = createApp({ config: cfg, db });
    const res = await app.request('/api/tracks/import', { method: 'POST' });
    expect(res.status).toBe(401);
  });

  it('imports a JSON payload', async () => {
    const { app, cookie } = await authedApp();
    const payload = JSON.stringify({
      schema_version: '1',
      track: { title: 'T', sections: [{ title: 'S', items: [{ title: 'I' }] }] },
    });
    const res = await app.request('/api/tracks/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ format: 'json', payload }),
    });
    expect(res.status).toBe(201);
    const body = await res.json() as { title: string; sections: Array<{ items: Array<{ title: string }> }> };
    expect(body.title).toBe('T');
    expect(body.sections[0].items[0].title).toBe('I');
  });

  it('imports a markdown payload', async () => {
    const { app, cookie } = await authedApp();
    const md = `# T\n\n## S\n\n- [ ] I\n`;
    const res = await app.request('/api/tracks/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ format: 'markdown', payload: md }),
    });
    expect(res.status).toBe(201);
    const body = await res.json() as { title: string };
    expect(body.title).toBe('T');
  });

  it('returns 400 with VALIDATION_FAILED for invalid JSON payload structure', async () => {
    const { app, cookie } = await authedApp();
    const payload = JSON.stringify({ schema_version: '1', track: { sections: [] } });
    const res = await app.request('/api/tracks/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ format: 'json', payload }),
    });
    expect(res.status).toBe(400);
    const body = await res.json() as { error: { code: string } };
    expect(body.error.code).toBe('VALIDATION_FAILED');
  });

  it('returns 400 with PARSE_FAILED for malformed JSON', async () => {
    const { app, cookie } = await authedApp();
    const res = await app.request('/api/tracks/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ format: 'json', payload: '{not json' }),
    });
    expect(res.status).toBe(400);
    const body = await res.json() as { error: { code: string } };
    expect(body.error.code).toBe('PARSE_FAILED');
  });
});
