import type { Database } from 'better-sqlite3';
import type { Status } from '@my-learning/shared';
import type { ItemRow } from './tracks.js';

export function getItem(db: Database, id: number): ItemRow | null {
  const row = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const links = db.prepare('SELECT id, url, title FROM item_links WHERE item_id = ? ORDER BY sort_order').all(id);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) if (v !== null) out[k] = v;
  out.links = links;
  return out as unknown as ItemRow;
}

export function updateItemStatus(db: Database, id: number, next: Status): ItemRow | null {
  const current = db.prepare('SELECT status, started_at, completed_at FROM items WHERE id = ?').get(id) as
    | { status: Status; started_at: string | null; completed_at: string | null }
    | undefined;
  if (!current) return null;
  const nowIso = new Date().toISOString();
  let started_at = current.started_at;
  let completed_at = current.completed_at;

  if (next === 'in_progress' && !started_at) started_at = nowIso;
  if (next === 'completed') {
    if (!started_at) started_at = nowIso;
    if (!completed_at) completed_at = nowIso;
  }
  if (next === 'not_started') {
    started_at = null;
    completed_at = null;
  }
  if (next === 'in_progress') completed_at = null;

  db.prepare(
    `UPDATE items SET status = ?, started_at = ?, completed_at = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`,
  ).run(next, started_at, completed_at, id);
  return getItem(db, id);
}
