import { describe, it, expect } from 'vitest';
import { makeTestDb } from './test-helpers.js';
import { insertImportedTrack, getFullTrack, listTracks, deleteTrack } from './tracks.js';
import type { ImportPayload } from '@my-learning/shared';

const sample: ImportPayload = {
  schema_version: '1',
  track: {
    title: 'Learn Rust',
    description: 'A tour.',
    tags: ['learning', 'rust'],
    sections: [
      {
        title: 'Ownership',
        description: 'Heart of Rust.',
        items: [
          { title: 'Read ch4', notes: 'Take notes.', links: [{ url: 'https://a.test', title: 'A' }] },
          { title: 'Watch video', type: 'resource', url: 'https://b.test' },
        ],
      },
    ],
  },
};

describe('insertImportedTrack', () => {
  it('persists the full graph atomically and returns the new track', () => {
    const db = makeTestDb();
    const track = insertImportedTrack(db, sample, { format: 'json', payload: JSON.stringify(sample) });
    expect(track.id).toBeGreaterThan(0);
    expect(track.title).toBe('Learn Rust');
    expect(track.tags).toEqual(['learning', 'rust']);
    expect(track.sections).toHaveLength(1);
    expect(track.sections[0].items).toHaveLength(2);
    expect(track.sections[0].items[0].links).toEqual([{ id: expect.any(Number), url: 'https://a.test', title: 'A' }]);
    expect(track.sections[0].items[1].type).toBe('resource');
    expect(track.sections[0].items[1].url).toBe('https://b.test');
  });

  it('listTracks returns summary rows', () => {
    const db = makeTestDb();
    insertImportedTrack(db, sample, { format: 'json', payload: '' });
    const list = listTracks(db);
    expect(list).toHaveLength(1);
    expect(list[0].title).toBe('Learn Rust');
    expect(list[0].progress_pct).toBe(0);
    expect(list[0].status).toBe('not_started');
    expect(list[0].tags).toEqual(['learning', 'rust']);
  });

  it('deleteTrack cascades sections, items, links, tags', () => {
    const db = makeTestDb();
    const t = insertImportedTrack(db, sample, { format: 'json', payload: '' });
    deleteTrack(db, t.id);
    expect(listTracks(db)).toHaveLength(0);
    expect((db.prepare('SELECT COUNT(*) as c FROM sections').get() as { c: number }).c).toBe(0);
    expect((db.prepare('SELECT COUNT(*) as c FROM items').get() as { c: number }).c).toBe(0);
    expect((db.prepare('SELECT COUNT(*) as c FROM item_links').get() as { c: number }).c).toBe(0);
    expect((db.prepare('SELECT COUNT(*) as c FROM track_tags').get() as { c: number }).c).toBe(0);
  });

  it('getFullTrack returns null for unknown id', () => {
    const db = makeTestDb();
    expect(getFullTrack(db, 999)).toBeNull();
  });
});
