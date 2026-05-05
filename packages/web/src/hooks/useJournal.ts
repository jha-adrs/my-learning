import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { journal as journalApi } from '../api/journal';
import { toast } from 'sonner';

export interface JournalEntry { id: number; track_id: number; ts: string; body: string; }
interface ListResponse { entries: JournalEntry[]; next_cursor: string | null; }

export function useJournalEntries(trackId: number) {
  return useQuery({
    queryKey: ['track', trackId, 'log'],
    queryFn: () => journalApi.list(trackId, { limit: 100 }) as Promise<ListResponse>,
    staleTime: 0,
  });
}

export function useAddJournalEntry(trackId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => journalApi.create(trackId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['track', trackId, 'log'] });
      qc.invalidateQueries({ queryKey: ['tracks'] });
    },
    onError: () => toast.error('Failed to add entry.'),
  });
}

export function useUpdateJournalEntry(trackId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: string }) => journalApi.update(id, { body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['track', trackId, 'log'] }),
    onError: () => toast.error('Failed to update entry.'),
  });
}

export function useDeleteJournalEntry(trackId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => journalApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['track', trackId, 'log'] }),
    onError: () => toast.error('Failed to delete entry.'),
  });
}
