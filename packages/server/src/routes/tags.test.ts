import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';
import { makeTestDb } from '../db/test-helpers.js';

const cfg = { AUTH_PASSWORD: 'p', SESSION_SECRET: 'a'.repeat(64), PUBLIC_HOST: 'localhost', DATABASE_PATH: ':memory:', BACKUP_DIR: '', PORT: 0, LOG_LEVEL: 'fatal' as const, BACKUP_RETENTION_DAYS: 14, NODE_ENV: 'test' as const };

describe('GET /api/tags', () => {
  it('lists distinct tags with track counts', async () => {
    const db = makeTestDb();
    const app = createApp({ config: cfg, db });
    const login = await app.request('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'p' }),
    });
    const cookie = login.headers.get('set-cookie')!.split(';')[0];
    for (const tags of [['rust', 'lang'], ['rust'], ['cooking']]) {
      await app.request('/api/tracks/import', {
        method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({ format: 'json', payload: JSON.stringify({
          schema_version: '1', track: { title: 'X', tags, sections: [{ title: 'S', items: [] }] },
        }) }),
      });
    }
    const res = await app.request('/api/tags', { headers: { cookie } });
    const body = await res.json() as Array<{ tag: string; track_count: number }>;
    expect(body).toEqual(expect.arrayContaining([
      { tag: 'cooking', track_count: 1 },
      { tag: 'lang', track_count: 1 },
      { tag: 'rust', track_count: 2 },
    ]));
  });
});
