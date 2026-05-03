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
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'p' }),
  });
  const cookie = login.headers.get('set-cookie')!.split(';')[0];

  async function importTrack(payload: object) {
    return app.request('/api/tracks/import', {
      method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ format: 'json', payload: JSON.stringify(payload) }),
    });
  }
  return { app, cookie, db, importTrack };
}

describe('GET /api/tracks', () => {
  it('lists imported tracks', async () => {
    const { app, cookie, importTrack } = await setup();
    await importTrack({ schema_version: '1', track: { title: 'A', tags: ['x'], sections: [{ title: 'S', items: [{ title: 'I' }] }] } });
    await importTrack({ schema_version: '1', track: { title: 'B', sections: [{ title: 'S', items: [] }] } });
    const res = await app.request('/api/tracks', { headers: { cookie } });
    expect(res.status).toBe(200);
    const body = await res.json() as Array<{ title: string }>;
    expect(body).toHaveLength(2);
    expect(body.map(t => t.title).sort()).toEqual(['A', 'B']);
  });

  it('filters by tag', async () => {
    const { app, cookie, importTrack } = await setup();
    await importTrack({ schema_version: '1', track: { title: 'A', tags: ['rust'], sections: [{ title: 'S', items: [] }] } });
    await importTrack({ schema_version: '1', track: { title: 'B', tags: ['fitness'], sections: [{ title: 'S', items: [] }] } });
    const res = await app.request('/api/tracks?tag=rust', { headers: { cookie } });
    const body = await res.json() as Array<{ title: string }>;
    expect(body.map(t => t.title)).toEqual(['A']);
  });

  it('search by q matches title prefix/substring', async () => {
    const { app, cookie, importTrack } = await setup();
    await importTrack({ schema_version: '1', track: { title: 'Learn Rust', sections: [{ title: 'S', items: [] }] } });
    await importTrack({ schema_version: '1', track: { title: 'Read books', sections: [{ title: 'S', items: [] }] } });
    const res = await app.request('/api/tracks?q=rust', { headers: { cookie } });
    const body = await res.json() as Array<{ title: string }>;
    expect(body.map(t => t.title)).toEqual(['Learn Rust']);
  });
});

describe('GET /api/tracks/:id', () => {
  it('returns full detail', async () => {
    const { app, cookie, importTrack } = await setup();
    const created = await (await importTrack({ schema_version: '1', track: { title: 'A', sections: [{ title: 'S', items: [{ title: 'I' }] }] } })).json() as { id: number };
    const res = await app.request(`/api/tracks/${created.id}`, { headers: { cookie } });
    expect(res.status).toBe(200);
    const body = await res.json() as { title: string; sections: Array<{ items: Array<{ title: string }> }> };
    expect(body.title).toBe('A');
    expect(body.sections[0].items[0].title).toBe('I');
  });

  it('returns 404 for unknown id', async () => {
    const { app, cookie } = await setup();
    const res = await app.request('/api/tracks/9999', { headers: { cookie } });
    expect(res.status).toBe(404);
  });
});
