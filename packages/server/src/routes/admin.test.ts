import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../app.js';
import { makeTestDb } from '../db/test-helpers.js';

describe('admin backup endpoints', () => {
  it('round-trips create + list + download', async () => {
    const backupDir = mkdtempSync(join(tmpdir(), 'mladmin-'));
    const cfg = { AUTH_PASSWORD: 'p', SESSION_SECRET: 'a'.repeat(64), PUBLIC_HOST: 'localhost', DATABASE_PATH: ':memory:', BACKUP_DIR: backupDir, PORT: 0, LOG_LEVEL: 'fatal' as const, BACKUP_RETENTION_DAYS: 14, NODE_ENV: 'test' as const };
    const db = makeTestDb();
    const app = createApp({ config: cfg, db });
    const login = await app.request('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'p' }),
    });
    const cookie = login.headers.get('set-cookie')!.split(';')[0];

    const post = await (await app.request('/api/admin/backup', { method: 'POST', headers: { cookie } })).json() as { filename: string };
    const list = await (await app.request('/api/admin/backups', { headers: { cookie } })).json() as Array<{ filename: string }>;
    expect(list.map(b => b.filename)).toContain(post.filename);
    const dl = await app.request(`/api/admin/backups/${post.filename}`, { headers: { cookie } });
    expect(dl.status).toBe(200);
    expect(dl.headers.get('content-disposition')).toContain('attachment');

    rmSync(backupDir, { recursive: true });
  });
});
