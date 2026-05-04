import { apiFetch } from './client';
export const admin = {
  listBackups: () => apiFetch('/api/admin/backups') as Promise<Array<{ filename: string; size_bytes: number; created_at: string }>>,
  createBackup: () => apiFetch('/api/admin/backup', { method: 'POST' }) as Promise<{ filename: string; size_bytes: number }>,
  downloadUrl: (filename: string) => `/api/admin/backups/${encodeURIComponent(filename)}`,
};
