import { useQuery } from '@tanstack/react-query';
import { tags } from '../api/tags';

export function useTags() {
  return useQuery({ queryKey: ['tags'], queryFn: tags.list, staleTime: 60_000 });
}
