import { describe, it, expect } from 'vitest';
import { signSession, verifySession } from './session.js';

const SECRET = 'a'.repeat(64);

describe('session token', () => {
  it('round-trips a signed session', async () => {
    const token = await signSession({ secret: SECRET, ttlSeconds: 60 });
    const result = await verifySession(token, SECRET);
    expect(result.valid).toBe(true);
    expect(result.payload?.exp).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it('rejects a token with a wrong secret', async () => {
    const token = await signSession({ secret: SECRET, ttlSeconds: 60 });
    const result = await verifySession(token, 'b'.repeat(64));
    expect(result.valid).toBe(false);
  });

  it('rejects an expired token', async () => {
    const token = await signSession({ secret: SECRET, ttlSeconds: -1 });
    const result = await verifySession(token, SECRET);
    expect(result.valid).toBe(false);
  });

  it('reports needsRefresh when within refresh window', async () => {
    const token = await signSession({ secret: SECRET, ttlSeconds: 60 });
    const result = await verifySession(token, SECRET, { refreshWithinSeconds: 120 });
    expect(result.valid).toBe(true);
    expect(result.needsRefresh).toBe(true);
  });
});
