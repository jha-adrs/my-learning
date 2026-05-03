import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';
import { makeTestDb } from '../db/test-helpers.js';

const cfg = {
  AUTH_PASSWORD: 'p', SESSION_SECRET: 'a'.repeat(64), PUBLIC_HOST: 'localhost',
  DATABASE_PATH: ':memory:', BACKUP_DIR: '', PORT: 0,
  LOG_LEVEL: 'fatal' as const, BACKUP_RETENTION_DAYS: 14, NODE_ENV: 'test' as const,
};

async function setup() {
  const db = makeTestDb();
  const app = createApp({ config: cfg, db });
  const login = await app.request('/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'p' }),
  });
  const cookie = login.headers.get('set-cookie')!.split(';')[0];
  const t = await (await app.request('/api/tracks/import', {
    method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ format: 'json', payload: JSON.stringify({
      schema_version: '1', track: { title: 'T', sections: [{ title: 'S', items: [] }] },
    }) }),
  })).json() as { id: number };
  return { app, cookie, trackId: t.id };
}

describe('journal endpoints', () => {
  it('creates, lists, edits, deletes', async () => {
    const { app, cookie, trackId } = await setup();
    const created = await (await app.request(`/api/tracks/${trackId}/log`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ body: 'first entry' }),
    })).json() as { id: number; body: string };
    expect(created.body).toBe('first entry');

    const listed = await (await app.request(`/api/tracks/${trackId}/log`, { headers: { cookie } })).json() as { entries: Array<{ id: number; body: string }> };
    expect(listed.entries).toHaveLength(1);

    const patched = await (await app.request(`/api/log/${created.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ body: 'edited' }),
    })).json() as { body: string };
    expect(patched.body).toBe('edited');

    const del = await app.request(`/api/log/${created.id}`, { method: 'DELETE', headers: { cookie } });
    expect(del.status).toBe(204);
  });
});
