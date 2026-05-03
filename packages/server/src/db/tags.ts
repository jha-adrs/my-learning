import type { Database } from 'better-sqlite3';

export function listTags(db: Database): Array<{ tag: string; track_count: number }> {
  return db.prepare(
    `SELECT tag, COUNT(*) as track_count FROM track_tags GROUP BY tag ORDER BY tag`
  ).all() as Array<{ tag: string; track_count: number }>;
}
