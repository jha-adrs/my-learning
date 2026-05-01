import { describe, it, expect } from 'vitest';
import Database from 'better-sqlite3';
import { runMigrations } from './migrate.js';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

function makeMigrationsDir(files: Record<string, string>) {
  const dir = join(tmpdir(), `mig-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(dir, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dir, name), content);
  }
  return dir;
}

describe('runMigrations', () => {
  it('applies migrations in order and records them', () => {
    const db = new Database(':memory:');
    const dir = makeMigrationsDir({
      '0001_init.sql': 'CREATE TABLE foo (id INTEGER);',
      '0002_add.sql': 'CREATE TABLE bar (id INTEGER);',
    });

    runMigrations(db, dir);

    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    ).all() as Array<{ name: string }>;
    expect(tables.map(t => t.name)).toEqual(['_migrations', 'bar', 'foo']);

    const applied = db.prepare('SELECT filename FROM _migrations ORDER BY filename').all() as Array<{ filename: string }>;
    expect(applied.map(a => a.filename)).toEqual(['0001_init.sql', '0002_add.sql']);

    rmSync(dir, { recursive: true });
  });

  it('is idempotent: re-running applies nothing', () => {
    const db = new Database(':memory:');
    const dir = makeMigrationsDir({
      '0001_init.sql': 'CREATE TABLE foo (id INTEGER);',
    });
    runMigrations(db, dir);
    runMigrations(db, dir); // should not throw or duplicate
    const count = db.prepare('SELECT COUNT(*) as c FROM _migrations').get() as { c: number };
    expect(count.c).toBe(1);
    rmSync(dir, { recursive: true });
  });

  it('rolls back on failed migration: no DDL applied, no _migrations row', () => {
    const db = new Database(':memory:');
    const dir = makeMigrationsDir({
      '0001_bad.sql': 'CREATE TABLE foo (;',
    });
    expect(() => runMigrations(db, dir)).toThrow();
    const tables = (db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    ).all() as Array<{ name: string }>).map(t => t.name);
    expect(tables).toEqual(['_migrations']);
    const applied = db.prepare('SELECT COUNT(*) as c FROM _migrations').get() as { c: number };
    expect(applied.c).toBe(0);
    rmSync(dir, { recursive: true });
  });

  it('picks up files added between calls', () => {
    const db = new Database(':memory:');
    const dir = makeMigrationsDir({
      '0001_first.sql': 'CREATE TABLE foo (id INTEGER);',
    });
    runMigrations(db, dir);
    writeFileSync(`${dir}/0002_second.sql`, 'CREATE TABLE bar (id INTEGER);');
    runMigrations(db, dir);
    const tables = (db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    ).all() as Array<{ name: string }>).map(t => t.name);
    expect(tables).toEqual(['_migrations', 'bar', 'foo']);
    const applied = db.prepare('SELECT COUNT(*) as c FROM _migrations').get() as { c: number };
    expect(applied.c).toBe(2);
    rmSync(dir, { recursive: true });
  });
});
