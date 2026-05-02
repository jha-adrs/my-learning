import Database from 'better-sqlite3';
import { runMigrations } from './migrate.js';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const migrationsDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../migrations');

export function makeTestDb() {
  const db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  runMigrations(db, migrationsDir);
  return db;
}
