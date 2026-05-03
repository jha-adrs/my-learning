import type { Database } from 'better-sqlite3';
import type { ImportPayload, Status } from '@my-learning/shared';

export interface ItemLinkRow { id: number; url: string; title?: string }
export interface ItemRow {
  id: number; section_id: number; title: string; notes?: string;
  type?: 'task' | 'resource' | 'milestone' | 'note';
  url?: string; due_date?: string; status: Status;
  started_at?: string; completed_at?: string;
  sort_order: number; created_at: string; updated_at: string;
  links: ItemLinkRow[];
}
export interface SectionRow {
  id: number; track_id: number; title: string; description?: string;
  sort_order: number; status: Status; items: ItemRow[];
}
export interface TrackFullRow {
  id: number; title: string; description?: string;
  source_format?: 'json' | 'markdown' | 'manual';
  status: Status; progress_pct: number;
  started_at?: string; completed_at?: string;
  created_at: string; updated_at: string;
  tags: string[]; sections: SectionRow[];
}
export interface TrackSummary {
  id: number; title: string; tags: string[];
  status: Status; progress_pct: number;
  last_activity_at?: string;
  created_at: string; updated_at: string;
}

function rollupStatus(items: { status: Status }[]): Status {
  if (items.length === 0) return 'not_started';
  const completed = items.filter(i => i.status === 'completed').length;
  const inProg = items.some(i => i.status === 'in_progress');
  if (completed === items.length) return 'completed';
  if (inProg || completed > 0) return 'in_progress';
  return 'not_started';
}

function strip<T extends Record<string, unknown>>(row: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) if (v !== null) out[k] = v;
  return out as T;
}

export function insertImportedTrack(
  db: Database,
  payload: ImportPayload,
  source: { format: 'json' | 'markdown'; payload: string },
): TrackFullRow {
  const tx = db.transaction((p: ImportPayload) => {
    const trackInsert = db.prepare(
      'INSERT INTO tracks (title, description, source_format, source_payload) VALUES (?, ?, ?, ?)',
    );
    const r = trackInsert.run(p.track.title, p.track.description ?? null, source.format, source.payload);
    const trackId = Number(r.lastInsertRowid);

    if (p.track.tags?.length) {
      const tagInsert = db.prepare('INSERT INTO track_tags (track_id, tag) VALUES (?, ?)');
      for (const t of p.track.tags) tagInsert.run(trackId, t);
    }

    const sectionInsert = db.prepare(
      'INSERT INTO sections (track_id, title, description, sort_order) VALUES (?, ?, ?, ?)',
    );
    const itemInsert = db.prepare(
      'INSERT INTO items (section_id, title, notes, type, url, due_date, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
    );
    const linkInsert = db.prepare(
      'INSERT INTO item_links (item_id, url, title, sort_order) VALUES (?, ?, ?, ?)',
    );

    for (let si = 0; si < p.track.sections.length; si++) {
      const sec = p.track.sections[si];
      const sr = sectionInsert.run(trackId, sec.title, sec.description ?? null, si + 1);
      const sectionId = Number(sr.lastInsertRowid);
      for (let ii = 0; ii < sec.items.length; ii++) {
        const it = sec.items[ii];
        const ir = itemInsert.run(
          sectionId, it.title, it.notes ?? null, it.type ?? null,
          it.url ?? null, it.due_date ?? null, ii + 1,
        );
        const itemId = Number(ir.lastInsertRowid);
        if (it.links?.length) {
          for (let li = 0; li < it.links.length; li++) {
            linkInsert.run(itemId, it.links[li].url, it.links[li].title ?? null, li + 1);
          }
        }
      }
    }
    return trackId;
  });

  const id = tx(payload);
  const full = getFullTrack(db, id);
  if (!full) throw new Error('failed to load just-inserted track');
  return full;
}

export function getFullTrack(db: Database, id: number): TrackFullRow | null {
  const row = db.prepare('SELECT * FROM tracks WHERE id = ?').get(id) as
    | { id: number; title: string; description: string | null; source_format: string | null; created_at: string; updated_at: string }
    | undefined;
  if (!row) return null;

  const tags = (db.prepare('SELECT tag FROM track_tags WHERE track_id = ? ORDER BY tag').all(id) as Array<{ tag: string }>).map(t => t.tag);
  const sections = (db.prepare('SELECT * FROM sections WHERE track_id = ? ORDER BY sort_order').all(id) as Array<{
    id: number; track_id: number; title: string; description: string | null; sort_order: number;
  }>).map((sec) => {
    const items = (db.prepare('SELECT * FROM items WHERE section_id = ? ORDER BY sort_order').all(sec.id) as Array<ItemRow & { description?: never }>).map((it) => {
      const links = db.prepare('SELECT id, url, title FROM item_links WHERE item_id = ? ORDER BY sort_order').all(it.id) as Array<ItemLinkRow>;
      const strippedLinks = links.map((l) => strip(l as unknown as Record<string, unknown>)) as unknown as ItemLinkRow[];
      return strip({ ...it, links: strippedLinks }) as ItemRow;
    });
    return strip({ ...sec, status: rollupStatus(items), items }) as SectionRow;
  });

  const allItems = sections.flatMap(s => s.items);
  const completed = allItems.filter(i => i.status === 'completed').length;
  const progress_pct = allItems.length === 0 ? 0 : Math.round((completed / allItems.length) * 100);
  const status = rollupStatus(allItems);
  const startedTimes = allItems.map(i => i.started_at).filter((x): x is string => !!x);
  const completedTimes = allItems.map(i => i.completed_at).filter((x): x is string => !!x);
  const started_at = startedTimes.length ? startedTimes.sort()[0] : undefined;
  const completed_at = (status === 'completed' && completedTimes.length === allItems.length)
    ? completedTimes.sort().slice(-1)[0] : undefined;

  return strip({
    id: row.id, title: row.title,
    description: row.description ?? undefined,
    source_format: (row.source_format as TrackFullRow['source_format']) ?? undefined,
    status, progress_pct, started_at, completed_at,
    created_at: row.created_at, updated_at: row.updated_at,
    tags, sections,
  }) as TrackFullRow;
}

export interface ListFilters {
  tag?: string;
  status?: Status;
  q?: string;
  sort?: 'recent' | 'alpha' | 'progress' | 'newest';
}

export function listTracks(db: Database, filters: ListFilters = {}): TrackSummary[] {
  const tracks = db.prepare('SELECT id, title, created_at, updated_at FROM tracks ORDER BY updated_at DESC').all() as Array<{
    id: number; title: string; created_at: string; updated_at: string;
  }>;
  const allTags = db.prepare('SELECT track_id, tag FROM track_tags').all() as Array<{ track_id: number; tag: string }>;
  const tagsByTrack = new Map<number, string[]>();
  for (const t of allTags) {
    if (!tagsByTrack.has(t.track_id)) tagsByTrack.set(t.track_id, []);
    tagsByTrack.get(t.track_id)!.push(t.tag);
  }
  const stats = db.prepare(`
    SELECT s.track_id,
      COUNT(i.id) as total,
      SUM(CASE WHEN i.status = 'completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN i.status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
      MAX(i.updated_at) as last_item_update
    FROM sections s
    LEFT JOIN items i ON i.section_id = s.id
    GROUP BY s.track_id
  `).all() as Array<{ track_id: number; total: number; completed: number; in_progress: number; last_item_update: string | null }>;
  const lastJournal = db.prepare(`
    SELECT track_id, MAX(ts) as last_ts FROM track_log_entries GROUP BY track_id
  `).all() as Array<{ track_id: number; last_ts: string | null }>;
  const lastJournalByTrack = new Map(lastJournal.map(r => [r.track_id, r.last_ts]));
  const statByTrack = new Map(stats.map(s => [s.track_id, s]));

  let result = tracks.map((t) => {
    const s = statByTrack.get(t.id);
    const total = s?.total ?? 0;
    const completed = s?.completed ?? 0;
    const inProg = s?.in_progress ?? 0;
    const status: Status = total === 0 ? 'not_started'
      : completed === total ? 'completed'
      : (inProg > 0 || completed > 0) ? 'in_progress' : 'not_started';
    const progress_pct = total === 0 ? 0 : Math.round((completed / total) * 100);
    const lastItem = s?.last_item_update;
    const lastLog = lastJournalByTrack.get(t.id) ?? null;
    const last_activity_at = [lastItem, lastLog, t.updated_at].filter(Boolean).sort().slice(-1)[0] ?? undefined;
    return strip({
      id: t.id, title: t.title,
      tags: tagsByTrack.get(t.id) ?? [],
      status, progress_pct,
      last_activity_at,
      created_at: t.created_at, updated_at: t.updated_at,
    }) as TrackSummary;
  });

  if (filters.tag) result = result.filter(r => r.tags.includes(filters.tag!));
  if (filters.status) result = result.filter(r => r.status === filters.status);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    result = result.filter(r => r.title.toLowerCase().includes(q));
  }
  switch (filters.sort ?? 'recent') {
    case 'alpha':    result.sort((a, b) => a.title.localeCompare(b.title)); break;
    case 'newest':   result.sort((a, b) => b.created_at.localeCompare(a.created_at)); break;
    case 'progress': result.sort((a, b) => b.progress_pct - a.progress_pct); break;
    case 'recent':
    default: result.sort((a, b) => (b.last_activity_at ?? '').localeCompare(a.last_activity_at ?? '')); break;
  }
  return result;
}

export function deleteTrack(db: Database, id: number): boolean {
  const r = db.prepare('DELETE FROM tracks WHERE id = ?').run(id);
  return r.changes > 0;
}

export function updateTrackTags(db: Database, id: number, tags: string[]): boolean {
  const exists = db.prepare('SELECT 1 FROM tracks WHERE id = ?').get(id);
  if (!exists) return false;
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM track_tags WHERE track_id = ?').run(id);
    const ins = db.prepare('INSERT INTO track_tags (track_id, tag) VALUES (?, ?)');
    for (const t of tags) ins.run(id, t.toLowerCase());
    db.prepare(`UPDATE tracks SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`).run(id);
  });
  tx();
  return true;
}
