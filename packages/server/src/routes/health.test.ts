import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';

describe('GET /api/health', () => {
  it('returns 200 with ok=true', async () => {
    const app = createApp();
    const res = await app.request('/api/health');
    expect(res.status).toBe(200);
    const body = await res.json() as { ok: boolean; version: string; uptime_s: number };
    expect(body.ok).toBe(true);
    expect(typeof body.uptime_s).toBe('number');
  });
});
