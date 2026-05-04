import { apiFetch } from './client';
export const tags = {
  list: () => apiFetch('/api/tags') as Promise<Array<{ tag: string; track_count: number }>>,
};
