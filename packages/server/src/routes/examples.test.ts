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
  return { app, cookie: login.headers.get('set-cookie')!.split(';')[0] };
}

describe('examples endpoints', () => {
  it('lists all 5 shipped examples', async () => {
    const { app, cookie } = await setup();
    const res = await app.request('/api/examples', { headers: { cookie } });
    expect(res.status).toBe(200);
    const body = await res.json() as Array<{ id: string; title: string; section_count: number; item_count: number }>;
    expect(body.map((e) => e.id).sort()).toEqual([
      '2026-reading-list', 'build-habit-tracker', 'couch-to-5k', 'find-new-job', 'learn-rust',
    ]);
    // Sanity: each example has a non-empty title and at least one section + one item
    for (const e of body) {
      expect(e.title.length).toBeGreaterThan(0);
      expect(e.section_count).toBeGreaterThan(0);
      expect(e.item_count).toBeGreaterThan(0);
    }
  });

  it('imports an example as a new track', async () => {
    const { app, cookie } = await setup();
    const res = await app.request('/api/examples/learn-rust/import', {
      method: 'POST', headers: { cookie },
    });
    expect(res.status).toBe(201);
    const body = await res.json() as { id: number; title: string; sections: Array<unknown> };
    expect(body.id).toBeGreaterThan(0);
    expect(body.title).toContain('Rust');
    expect(body.sections.length).toBeGreaterThan(0);

    // The imported track should now appear in the tracks list
    const list = await (await app.request('/api/tracks', { headers: { cookie } })).json() as Array<{ title: string }>;
    expect(list).toHaveLength(1);
    expect(list[0].title).toContain('Rust');
  });

  it('returns 404 for unknown example id', async () => {
    const { app, cookie } = await setup();
    const res = await app.request('/api/examples/no-such-thing/import', {
      method: 'POST', headers: { cookie },
    });
    expect(res.status).toBe(404);
  });
});
