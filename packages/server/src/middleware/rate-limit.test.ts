import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { createRateLimiter } from './rate-limit.js';
import { errorHandler } from './error-handler.js';

describe('createRateLimiter', () => {
  it('allows up to N requests then blocks the (N+1)th', async () => {
    const app = new Hono();
    app.onError(errorHandler);
    app.use(createRateLimiter({ max: 3, windowMs: 60_000, keyer: () => 'x' }));
    app.post('/x', (c) => c.text('ok'));

    for (let i = 0; i < 3; i++) {
      const res = await app.request('/x', { method: 'POST' });
      expect(res.status).toBe(200);
    }
    const res = await app.request('/x', { method: 'POST' });
    expect(res.status).toBe(429);
  });

  it('uses separate buckets per key', async () => {
    let key = 'a';
    const app = new Hono();
    app.onError(errorHandler);
    app.use(createRateLimiter({ max: 1, windowMs: 60_000, keyer: () => key }));
    app.post('/x', (c) => c.text('ok'));

    expect((await app.request('/x', { method: 'POST' })).status).toBe(200);
    expect((await app.request('/x', { method: 'POST' })).status).toBe(429);
    key = 'b';
    expect((await app.request('/x', { method: 'POST' })).status).toBe(200);
  });

  it('reset() clears a specific key', async () => {
    const limiter = createRateLimiter({ max: 1, windowMs: 60_000, keyer: () => 'x' });
    const app = new Hono();
    app.onError(errorHandler);
    app.use(limiter);
    app.post('/x', (c) => c.text('ok'));

    expect((await app.request('/x', { method: 'POST' })).status).toBe(200);
    expect((await app.request('/x', { method: 'POST' })).status).toBe(429);
    limiter.reset('x');
    expect((await app.request('/x', { method: 'POST' })).status).toBe(200);
  });
});
