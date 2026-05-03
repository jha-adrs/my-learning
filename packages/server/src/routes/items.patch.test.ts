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
      track: { title: 'T', sections: [{ title: 'S', items: [{ title: 'I' }] }] },
    }) }),
  })).json() as { sections: Array<{ items: Array<{ id: number }> }> };
  const itemId = created.sections[0].items[0].id;
  return { app, cookie, itemId };
}

async function patchStatus(app: ReturnType<typeof createApp>, cookie: string, itemId: number, status: string) {
  return app.request(`/api/items/${itemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ status }),
  });
}

describe('PATCH /api/items/:id', () => {
  it('not_started → in_progress sets started_at, leaves completed_at null', async () => {
    const { app, cookie, itemId } = await setup();
    const res = await patchStatus(app, cookie, itemId, 'in_progress');
    expect(res.status).toBe(200);
    const body = await res.json() as { status: string; started_at?: string; completed_at?: string };
    expect(body.status).toBe('in_progress');
    expect(body.started_at).toBeDefined();
    expect(body.completed_at).toBeUndefined();
  });

  it('in_progress → completed sets completed_at, preserves started_at', async () => {
    const { app, cookie, itemId } = await setup();
    await patchStatus(app, cookie, itemId, 'in_progress');
    const res = await patchStatus(app, cookie, itemId, 'completed');
    const body = await res.json() as { status: string; started_at?: string; completed_at?: string };
    expect(body.status).toBe('completed');
    expect(body.started_at).toBeDefined();
    expect(body.completed_at).toBeDefined();
  });

  it('completed → not_started clears both timestamps', async () => {
    const { app, cookie, itemId } = await setup();
    await patchStatus(app, cookie, itemId, 'in_progress');
    await patchStatus(app, cookie, itemId, 'completed');
    const res = await patchStatus(app, cookie, itemId, 'not_started');
    const body = await res.json() as { status: string; started_at?: string; completed_at?: string };
    expect(body.status).toBe('not_started');
    expect(body.started_at).toBeUndefined();
    expect(body.completed_at).toBeUndefined();
  });

  it('not_started → completed (skipping in_progress) sets both timestamps', async () => {
    const { app, cookie, itemId } = await setup();
    const res = await patchStatus(app, cookie, itemId, 'completed');
    const body = await res.json() as { started_at?: string; completed_at?: string };
    expect(body.started_at).toBeDefined();
    expect(body.completed_at).toBeDefined();
  });

  it('returns 404 for unknown item', async () => {
    const { app, cookie } = await setup();
    const res = await patchStatus(app, cookie, 9999, 'completed');
    expect(res.status).toBe(404);
  });
});
