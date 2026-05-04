import { apiFetch } from './client';
export const journal = {
  list: (trackId: number, q?: { cursor?: string; limit?: number }) =>
    apiFetch(`/api/tracks/${trackId}/log`, { query: q as never }),
  create: (trackId: number, body: string, ts?: string) =>
    apiFetch(`/api/tracks/${trackId}/log`, { method: 'POST', body: { body, ts } }),
  update: (id: number, patch: { body?: string; ts?: string }) =>
    apiFetch(`/api/log/${id}`, { method: 'PATCH', body: patch }),
  delete: (id: number) => apiFetch(`/api/log/${id}`, { method: 'DELETE' }),
};
