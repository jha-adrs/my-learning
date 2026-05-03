import type { TrackFullRow } from '../db/tracks.js';
import type { ImportPayload } from '@my-learning/shared';

export function trackToImportPayload(t: TrackFullRow): ImportPayload {
  return {
    schema_version: '1',
    track: {
      title: t.title,
      ...(t.description && { description: t.description }),
      tags: t.tags,
      sections: t.sections.map((s) => ({
        title: s.title,
        ...(s.description && { description: s.description }),
        items: s.items.map((i) => ({
          title: i.title,
          ...(i.type && { type: i.type }),
          ...(i.notes && { notes: i.notes }),
          ...(i.url && { url: i.url }),
          ...(i.due_date && { due_date: i.due_date }),
          ...(i.links.length && { links: i.links.map((l) => ({ url: l.url, ...(l.title && { title: l.title }) })) }),
        })),
      })),
    },
  };
}
