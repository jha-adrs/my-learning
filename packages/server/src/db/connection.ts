import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { existsSync, readdirSync } from 'node:fs';
import { runMigrations } from './migrate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export type Db = Database.Database;

function findMigrationsDir(): string {
  // Try (in order):
  //   1. ../migrations relative to this file (bundled prod: /opt/my-learning/dist/.. = /opt/my-learning/migrations)
  //   2. ../../migrations relative to this file (dev: packages/server/src/db/.. = packages/server/migrations)
  //   3. ./migrations relative to cwd (manual override)
  const candidates = [
    resolve(__dirname, '../migrations'),
    resolve(__dirname, '../../migrations'),
    resolve(process.cwd(), 'migrations'),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      try {
        readdirSync(p);
        return p;
      } catch { /* try next */ }
    }
  }
  throw new Error(`migrations directory not found; tried: ${candidates.join(', ')}`);
}

export function openDatabase(path: string): Db {
  const db = new Database(path);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  runMigrations(db, findMigrationsDir());
  return db;
}
