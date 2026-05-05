import { useQuery } from '@tanstack/react-query';
import { templates as api } from '../api/templates';

export function useTemplates() {
  return useQuery({ queryKey: ['prompt-templates'], queryFn: api.list, staleTime: 60_000 });
}
