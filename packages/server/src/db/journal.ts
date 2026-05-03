import type { Database } from 'better-sqlite3';

export interface JournalEntry {
  id: number; track_id: number; ts: string; body: string;
  created_at: string; updated_at: string;
}

export function listEntries(db: Database, trackId: number, opts: { cursor?: string; limit: number }) {
  const rows = db.prepare(
    `SELECT * FROM track_log_entries
     WHERE track_id = ? AND (? IS NULL OR ts < ?)
     ORDER BY ts DESC LIMIT ?`
  ).all(trackId, opts.cursor ?? null, opts.cursor ?? null, opts.limit + 1) as JournalEntry[];
  const next_cursor = rows.length > opts.limit ? rows[opts.limit - 1].ts : null;
  return { entries: rows.slice(0, opts.limit), next_cursor };
}

export function createEntry(db: Database, trackId: number, body: string, ts?: string): JournalEntry {
  const stmt = ts
    ? db.prepare('INSERT INTO track_log_entries (track_id, ts, body) VALUES (?, ?, ?)')
    : db.prepare('INSERT INTO track_log_entries (track_id, body) VALUES (?, ?)');
  const r = ts ? stmt.run(trackId, ts, body) : stmt.run(trackId, body);
  return db.prepare('SELECT * FROM track_log_entries WHERE id = ?').get(Number(r.lastInsertRowid)) as JournalEntry;
}

export function updateEntry(db: Database, id: number, patch: { body?: string; ts?: string }): JournalEntry | null {
  const exists = db.prepare('SELECT 1 FROM track_log_entries WHERE id = ?').get(id);
  if (!exists) return null;
  const fields: string[] = [];
  const params: unknown[] = [];
  if (patch.body !== undefined) { fields.push('body = ?'); params.push(patch.body); }
  if (patch.ts !== undefined) { fields.push('ts = ?'); params.push(patch.ts); }
  fields.push(`updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`);
  db.prepare(`UPDATE track_log_entries SET ${fields.join(', ')} WHERE id = ?`).run(...params, id);
  return db.prepare('SELECT * FROM track_log_entries WHERE id = ?').get(id) as JournalEntry;
}

export function deleteEntry(db: Database, id: number): boolean {
  const r = db.prepare('DELETE FROM track_log_entries WHERE id = ?').run(id);
  return r.changes > 0;
}

export function trackExists(db: Database, id: number): boolean {
  return !!db.prepare('SELECT 1 FROM tracks WHERE id = ?').get(id);
}
