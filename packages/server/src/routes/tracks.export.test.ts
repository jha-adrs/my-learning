import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';
import { makeTestDb } from '../db/test-helpers.js';

const cfg = { AUTH_PASSWORD: 'p', SESSION_SECRET: 'a'.repeat(64), PUBLIC_HOST: 'localhost', DATABASE_PATH: ':memory:', BACKUP_DIR: '', PORT: 0, LOG_LEVEL: 'fatal' as const, BACKUP_RETENTION_DAYS: 14, NODE_ENV: 'test' as const };

async function setup() {
  const db = makeTestDb();
  const app = createApp({ config: cfg, db });
  const login = await app.request('/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'p' }),
  });
  const cookie = login.headers.get('set-cookie')!.split(';')[0];
  const created = await (await app.request('/api/tracks/import', {
    method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ format: 'json', payload: JSON.stringify({
      schema_version: '1', track: { title: 'T', sections: [{ title: 'S', items: [{ title: 'I' }] }] },
    }) }),
  })).json() as { id: number };
  return { app, cookie, id: created.id };
}

describe('GET /api/tracks/:id/export', () => {
  it('returns JSON when format=json', async () => {
    const { app, cookie, id } = await setup();
    const res = await app.request(`/api/tracks/${id}/export?format=json`, { headers: { cookie } });
    expect(res.headers.get('content-type')).toMatch(/application\/json/);
    expect(res.headers.get('content-disposition')).toMatch(/attachment/);
    const body = await res.json() as { schema_version: string; track: { title: string } };
    expect(body.schema_version).toBe('1');
    expect(body.track.title).toBe('T');
  });

  it('returns markdown when format=markdown', async () => {
    const { app, cookie, id } = await setup();
    const res = await app.request(`/api/tracks/${id}/export?format=markdown`, { headers: { cookie } });
    expect(res.headers.get('content-type')).toMatch(/text\/markdown/);
    const text = await res.text();
    expect(text).toContain('# T');
    expect(text).toContain('## S');
    expect(text).toContain('- [ ] I');
  });
});
