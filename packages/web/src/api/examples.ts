import { apiFetch } from './client';

export interface ExampleMeta {
  id: string;
  title: string;
  description?: string;
  tags: string[];
  section_count: number;
  item_count: number;
}

export const examples = {
  list: () => apiFetch('/api/examples') as Promise<ExampleMeta[]>,
  import: (id: string) => apiFetch(`/api/examples/${id}/import`, { method: 'POST' }) as Promise<{ id: number; title: string }>,
};
