import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { errorHandler } from './error-handler.js';
import { NotFoundError, ValidationError } from '../lib/errors.js';

describe('errorHandler', () => {
  it('returns structured 404 for NotFoundError', async () => {
    const app = new Hono();
    app.onError(errorHandler);
    app.get('/x', () => { throw new NotFoundError('track 5'); });
    const res = await app.request('/x');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: { code: 'NOT_FOUND', message: 'track 5' },
    });
  });

  it('returns structured 400 with details for ValidationError', async () => {
    const app = new Hono();
    app.onError(errorHandler);
    app.get('/x', () => { throw new ValidationError('bad input', { field: 'x' }); });
    const res = await app.request('/x');
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: { code: 'VALIDATION_FAILED', message: 'bad input', details: { field: 'x' } },
    });
  });

  it('returns structured 500 for unknown errors', async () => {
    const app = new Hono();
    app.onError(errorHandler);
    app.get('/x', () => { throw new Error('boom'); });
    const res = await app.request('/x');
    expect(res.status).toBe(500);
    const body = await res.json() as { error: { code: string } };
    expect(body.error.code).toBe('INTERNAL');
  });

  it('returns structured 403 for HTTPException', async () => {
    const { HTTPException } = await import('hono/http-exception');
    const app = new Hono();
    app.onError(errorHandler);
    app.get('/x', () => { throw new HTTPException(403, { message: 'forbidden' }); });
    const res = await app.request('/x');
    expect(res.status).toBe(403);
    const body = await res.json() as { error: { code: string; message: string } };
    expect(body.error.code).toBe('FORBIDDEN');
    expect(body.error.message).toBe('forbidden');
  });
});
