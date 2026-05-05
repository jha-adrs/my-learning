import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Status } from '@my-learning/shared';
import { items as itemsApi } from '../api/items';
import { toast } from 'sonner';
import type { Item, Section, TrackFull } from './useTrack';

export function useUpdateItemStatus(trackId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: Status }) => itemsApi.patch(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['track', trackId] });
      const prev = qc.getQueryData<TrackFull>(['track', trackId]);
      if (prev) {
        qc.setQueryData<TrackFull>(['track', trackId], {
          ...prev,
          sections: prev.sections.map((s: Section) => ({
            ...s,
            items: s.items.map((it: Item) => it.id === id ? { ...it, status } : it),
          })),
        });
      }
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['track', trackId], ctx.prev);
      toast.error('Failed to update status. Reverted.');
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['track', trackId] }),
  });
}
