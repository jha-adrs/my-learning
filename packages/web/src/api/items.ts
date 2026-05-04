import { apiFetch } from './client';
import type { Status } from '@my-learning/shared';
export const items = {
  patch: (id: number, status: Status) => apiFetch(`/api/items/${id}`, { method: 'PATCH', body: { status } }),
};
