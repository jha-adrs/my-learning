import { describe, it, expect } from 'vitest';
import { mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runBackup, pruneOldBackups, hasBackupToday } from './backup.js';
import { makeTestDb } from '../db/test-helpers.js';

describe('backup', () => {
  it('creates a snapshot file', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mlb-'));
    const db = makeTestDb();
    db.prepare('INSERT INTO tracks (title) VALUES (?)').run('snap');
    const file = await runBackup(db, dir);
    expect(file.endsWith('.bak')).toBe(true);
    expect(statSync(file).size).toBeGreaterThan(0);
    rmSync(dir, { recursive: true });
  });

  it('pruneOldBackups removes files older than retention', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mlp-'));
    const stale = join(dir, 'data.sqlite3.20200101-000000.bak');
    const fresh = join(dir, `data.sqlite3.${new Date().toISOString().replace(/[-:.]/g,'').slice(0,15)}.bak`);
    writeFileSync(stale, '');
    writeFileSync(fresh, '');
    pruneOldBackups(dir, 1);
    const remaining = readdirSync(dir);
    expect(remaining).not.toContain('data.sqlite3.20200101-000000.bak');
    rmSync(dir, { recursive: true });
  });

  it('hasBackupToday is false in an empty dir', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mlh-'));
    expect(hasBackupToday(dir)).toBe(false);
    rmSync(dir, { recursive: true });
  });
});
