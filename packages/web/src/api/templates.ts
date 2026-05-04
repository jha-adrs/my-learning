import { apiFetch } from './client';
export const templates = {
  list: () => apiFetch('/api/prompt-templates') as Promise<Array<{
    id: string; title: string; description: string; icon: string;
    variables: Array<{ id: string; label: string; type: string; placeholder?: string; options?: string[]; default?: string | number; required: boolean }>;
  }>>,
  render: (id: string, variables: Record<string, string | number>) =>
    apiFetch(`/api/prompt-templates/${id}/render`, { method: 'POST', body: { variables } }) as Promise<{ prompt: string }>,
};
