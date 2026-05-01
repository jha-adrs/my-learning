import { describe, it, expect } from 'vitest';
import { loadConfig } from './config.js';

describe('loadConfig', () => {
  it('throws when AUTH_PASSWORD is missing', () => {
    expect(() => loadConfig({ SESSION_SECRET: 'x'.repeat(64), PUBLIC_HOST: 'h' })).toThrow(/AUTH_PASSWORD/);
  });

  it('throws when SESSION_SECRET is too short', () => {
    expect(() => loadConfig({ AUTH_PASSWORD: 'p', SESSION_SECRET: 'short', PUBLIC_HOST: 'h' }))
      .toThrow(/SESSION_SECRET/);
  });

  it('returns defaults for optional vars', () => {
    const cfg = loadConfig({
      AUTH_PASSWORD: 'p', SESSION_SECRET: 'x'.repeat(64), PUBLIC_HOST: 'h',
    });
    expect(cfg.PORT).toBe(3000);
    expect(cfg.BACKUP_RETENTION_DAYS).toBe(14);
    expect(cfg.NODE_ENV).toBe('development');
  });
});
