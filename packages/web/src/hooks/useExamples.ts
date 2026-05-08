import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { examples as api } from '../api/examples';

export function useExamples() {
  return useQuery({ queryKey: ['examples'], queryFn: api.list, staleTime: 60_000 });
}

export function useImportExample() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.import(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tracks'] });
      qc.invalidateQueries({ queryKey: ['tags'] });
    },
  });
}
