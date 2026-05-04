import { apiFetch } from './client';
import type { ImportRequest } from '@my-learning/shared';

export const tracks = {
  list: (q?: { tag?: string; status?: string; sort?: string; q?: string }) =>
    apiFetch('/api/tracks', { query: q as never }) as Promise<unknown[]>,
  get: (id: number) => apiFetch(`/api/tracks/${id}`),
  import: (req: ImportRequest) => apiFetch('/api/tracks/import', { method: 'POST', body: req }),
  patchTags: (id: number, tags: string[]) => apiFetch(`/api/tracks/${id}`, { method: 'PATCH', body: { tags } }),
  delete: (id: number) => apiFetch(`/api/tracks/${id}`, { method: 'DELETE' }),
  exportUrl: (id: number, format: 'json' | 'markdown') => `/api/tracks/${id}/export?format=${format}`,
};
