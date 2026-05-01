import { describe, it, expect } from 'vitest';
import Database from 'better-sqlite3';
import { runMigrations } from './migrate.js';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const migrationsDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../migrations');

describe('0001_init schema', () => {
  it('creates all expected tables', () => {
    const db = new Database(':memory:');
    runMigrations(db, migrationsDir);
    const tables = (db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    ).all() as Array<{ name: string }>).map(t => t.name);
    expect(tables).toEqual([
      '_migrations',
      'item_links',
      'items',
      'sections',
      'sqlite_sequence',
      'track_log_entries',
      'track_tags',
      'tracks',
    ]);
  });

  it('enforces foreign key cascade on track delete', () => {
    const db = new Database(':memory:');
    db.pragma('foreign_keys = ON');
    runMigrations(db, migrationsDir);
    db.prepare('INSERT INTO tracks (title) VALUES (?)').run('t');
    db.prepare('INSERT INTO sections (track_id, title, sort_order) VALUES (1, ?, 1.0)').run('s');
    db.prepare('INSERT INTO items (section_id, title, sort_order) VALUES (1, ?, 1.0)').run('i');
    db.prepare('DELETE FROM tracks WHERE id = 1').run();
    expect((db.prepare('SELECT COUNT(*) as c FROM sections').get() as { c: number }).c).toBe(0);
    expect((db.prepare('SELECT COUNT(*) as c FROM items').get() as { c: number }).c).toBe(0);
  });

  it('rejects items with invalid status', () => {
    const db = new Database(':memory:');
    runMigrations(db, migrationsDir);
    db.prepare('INSERT INTO tracks (title) VALUES (?)').run('t');
    db.prepare('INSERT INTO sections (track_id, title, sort_order) VALUES (1, ?, 1.0)').run('s');
    expect(() => {
      db.prepare("INSERT INTO items (section_id, title, status, sort_order) VALUES (1, 'x', 'bogus', 1.0)").run();
    }).toThrow(/CHECK constraint/);
  });
});
