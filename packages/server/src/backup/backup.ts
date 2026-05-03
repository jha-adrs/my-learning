import type { Database } from 'better-sqlite3';
import { readdirSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const FILE_RE = /^data\.sqlite3\.(\d{8}-\d{6})\.bak$/;

function timestamp(d = new Date()): string {
  const iso = d.toISOString();
  return iso.slice(0, 4) + iso.slice(5, 7) + iso.slice(8, 10) + '-' + iso.slice(11, 13) + iso.slice(14, 16) + iso.slice(17, 19);
}

export async function runBackup(db: Database, dir: string): Promise<string> {
  const filename = `data.sqlite3.${timestamp()}.bak`;
  const dest = join(dir, filename);
  await db.backup(dest);
  return dest;
}

function parseTimestamp(stamp: string): number {
  // YYYYMMDD-HHMMSS
  const y = Number(stamp.slice(0, 4));
  const mo = Number(stamp.slice(4, 6));
  const d = Number(stamp.slice(6, 8));
  const h = Number(stamp.slice(9, 11));
  const mi = Number(stamp.slice(11, 13));
  const s = Number(stamp.slice(13, 15));
  return Date.UTC(y, mo - 1, d, h, mi, s);
}

export function pruneOldBackups(dir: string, retentionDays: number): void {
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  for (const f of readdirSync(dir)) {
    const m = FILE_RE.exec(f);
    if (!m) continue;
    const ts = parseTimestamp(m[1]!);
    if (ts < cutoff) unlinkSync(join(dir, f));
  }
}

export function hasBackupToday(dir: string): boolean {
  let entries: string[];
  try { entries = readdirSync(dir); } catch { return false; }
  const today = timestamp().slice(0, 8); // YYYYMMDD
  return entries.some((f) => f.startsWith(`data.sqlite3.${today}-`));
}

export function listBackups(dir: string): Array<{ filename: string; size_bytes: number; created_at: string }> {
  let entries: string[];
  try { entries = readdirSync(dir); } catch { return []; }
  return entries.filter(f => FILE_RE.test(f)).map((filename) => {
    const st = statSync(join(dir, filename));
    return { filename, size_bytes: st.size, created_at: new Date(st.mtimeMs).toISOString() };
  }).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function startScheduler(opts: { db: Database; dir: string; retentionDays: number; logger?: (msg: string, err?: unknown) => void }) {
  const tick = async () => {
    try {
      await runBackup(opts.db, opts.dir);
      pruneOldBackups(opts.dir, opts.retentionDays);
    } catch (err) {
      opts.logger?.('backup failed', err);
    }
  };
  if (!hasBackupToday(opts.dir)) tick();
  const handle = setInterval(tick, 24 * 60 * 60 * 1000);
  return () => clearInterval(handle);
}
