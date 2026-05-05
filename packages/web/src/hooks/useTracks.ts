import { useQuery } from '@tanstack/react-query';
import { tracks } from '../api/tracks';
import type { TrackSummary } from '../components/track/TrackCard';

export function useTracks(filters: { tag?: string; status?: string; sort?: string; q?: string }) {
  return useQuery({
    queryKey: ['tracks', filters],
    queryFn: () => tracks.list(filters) as Promise<TrackSummary[]>,
    staleTime: 30_000,
  });
}
