import { useQuery } from '@tanstack/react-query';
import { tracks } from '../api/tracks';
import type { Status } from '@my-learning/shared';

export interface ItemLink { id: number; url: string; title?: string; }
export interface Item {
  id: number; section_id: number; title: string;
  type?: 'task' | 'resource' | 'milestone' | 'note';
  notes?: string; url?: string; due_date?: string;
  status: Status; started_at?: string; completed_at?: string;
  sort_order: number; links: ItemLink[];
}
export interface Section {
  id: number; title: string; description?: string;
  status: Status; items: Item[];
}
export interface TrackFull {
  id: number; title: string; description?: string;
  status: Status; progress_pct: number;
  started_at?: string; completed_at?: string;
  tags: string[]; sections: Section[];
}

export function useTrack(id: number | undefined) {
  return useQuery({
    enabled: id !== undefined,
    queryKey: ['track', id],
    queryFn: () => tracks.get(id!) as Promise<TrackFull>,
    staleTime: 0,
  });
}
