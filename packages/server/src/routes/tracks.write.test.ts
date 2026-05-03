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
  const created = await (await app.request('/api/tracks/import', {
    method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ format: 'json', payload: JSON.stringify({
      schema_version: '1',
      track: { title: 'T', tags: ['old'], sections: [{ title: 'S', items: [] }] },
    }) }),
  })).json() as { id: number };
  return { app, cookie, db, trackId: created.id };
}

describe('PATCH /api/tracks/:id', () => {
  it('replaces tags', async () => {
    const { app, cookie, trackId } = await setup();
    const res = await app.request(`/api/tracks/${trackId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ tags: ['new', 'shiny'] }),
    });
    expect(res.status).toBe(200);
    const body = await res.json() as { tags: string[] };
    expect(body.tags).toEqual(['new', 'shiny']);
  });
});

describe('DELETE /api/tracks/:id', () => {
  it('deletes the track and returns 204', async () => {
    const { app, cookie, trackId } = await setup();
    const res = await app.request(`/api/tracks/${trackId}`, { method: 'DELETE', headers: { cookie } });
    expect(res.status).toBe(204);
    const list = await (await app.request('/api/tracks', { headers: { cookie } })).json() as Array<unknown>;
    expect(list).toHaveLength(0);
  });

  it('returns 404 for unknown id', async () => {
    const { app, cookie } = await setup();
    const res = await app.request('/api/tracks/9999', { method: 'DELETE', headers: { cookie } });
    expect(res.status).toBe(404);
  });
});
