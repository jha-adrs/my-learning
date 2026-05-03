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

describe('prompt template routes', () => {
  it('lists all 5 shipped templates', async () => {
    const { app, cookie } = await setup();
    const res = await app.request('/api/prompt-templates', { headers: { cookie } });
    const body = await res.json() as Array<{ id: string }>;
    expect(body.map(t => t.id).sort()).toEqual([
      'fitness-program', 'learning-skill', 'life-goal', 'reading-list', 'side-project',
    ]);
  });

  it('renders learning-skill with substitutions', async () => {
    const { app, cookie } = await setup();
    const res = await app.request('/api/prompt-templates/learning-skill/render', {
      method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ variables: {
        topic: 'Rust', duration: '6 weeks', depth: 'intermediate',
        audience: 'backend dev', output_format: 'json',
      } }),
    });
    expect(res.status).toBe(200);
    const body = await res.json() as { prompt: string };
    expect(body.prompt).toContain('Rust');
    expect(body.prompt).toContain('6 weeks');
    expect(body.prompt).toContain('schema_version');
  });
});
