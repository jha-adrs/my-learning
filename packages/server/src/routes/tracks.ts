import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
  ImportRequestSchema, IdParamSchema, TracksListQuerySchema,
  TrackPatchSchema,
} from '@my-learning/shared';
import type { Db } from '../db/connection.js';
import { insertImportedTrack, listTracks, getFullTrack, updateTrackTags, deleteTrack } from '../db/tracks.js';
import { authMiddleware } from '../auth/middleware.js';
import type { AppConfig } from '../lib/config.js';
import { parsePayload } from '../importer/parse.js';
import { NotFoundError } from '../lib/errors.js';

export function createTracksRouter(config: AppConfig, db: Db) {
  return new Hono()
    .use('*', authMiddleware(config))
    .get('/', zValidator('query', TracksListQuerySchema), (c) => {
      const q = c.req.valid('query');
      return c.json(listTracks(db, q));
    })
    .get('/:id', zValidator('param', IdParamSchema), (c) => {
      const { id } = c.req.valid('param');
      const t = getFullTrack(db, id);
      if (!t) throw new NotFoundError(`track ${id}`);
      return c.json(t);
    })
    .patch('/:id', zValidator('param', IdParamSchema), zValidator('json', TrackPatchSchema), (c) => {
      const { id } = c.req.valid('param');
      const patch = c.req.valid('json');
      if (patch.tags) {
        const ok = updateTrackTags(db, id, patch.tags);
        if (!ok) throw new NotFoundError(`track ${id}`);
      }
      const t = getFullTrack(db, id);
      if (!t) throw new NotFoundError(`track ${id}`);
      return c.json(t);
    })
    .delete('/:id', zValidator('param', IdParamSchema), (c) => {
      const { id } = c.req.valid('param');
      if (!deleteTrack(db, id)) throw new NotFoundError(`track ${id}`);
      return c.body(null, 204);
    })
    .post('/import', zValidator('json', ImportRequestSchema), (c) => {
      const { format, payload } = c.req.valid('json');
      const parsed = parsePayload({ format, payload });
      const track = insertImportedTrack(db, parsed, { format, payload });
      return c.json(track, 201);
    });
}
