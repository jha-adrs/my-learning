import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
  ImportRequestSchema, IdParamSchema, TracksListQuerySchema,
  TrackPatchSchema, ExportQuerySchema,
} from '@my-learning/shared';
import type { Db } from '../db/connection.js';
import { insertImportedTrack, listTracks, getFullTrack, updateTrackTags, deleteTrack } from '../db/tracks.js';
import { authMiddleware } from '../auth/middleware.js';
import type { AppConfig } from '../lib/config.js';
import { parsePayload } from '../importer/parse.js';
import { NotFoundError } from '../lib/errors.js';
import { trackToImportPayload } from '../exporter/json.js';
import { trackToMarkdown } from '../exporter/markdown.js';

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
    .get('/:id/export', zValidator('param', IdParamSchema), zValidator('query', ExportQuerySchema), (c) => {
      const { id } = c.req.valid('param');
      const { format } = c.req.valid('query');
      const t = getFullTrack(db, id);
      if (!t) throw new NotFoundError(`track ${id}`);
      if (format === 'json') {
        const body = JSON.stringify(trackToImportPayload(t), null, 2);
        return new Response(body, {
          status: 200,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'content-disposition': `attachment; filename="${t.title.replace(/[^a-z0-9-]/gi, '_')}.json"`,
          },
        });
      }
      const md = trackToMarkdown(t);
      return new Response(md, {
        status: 200,
        headers: {
          'content-type': 'text/markdown; charset=utf-8',
          'content-disposition': `attachment; filename="${t.title.replace(/[^a-z0-9-]/gi, '_')}.md"`,
        },
      });
    })
    .post('/import', zValidator('json', ImportRequestSchema), (c) => {
      const { format, payload } = c.req.valid('json');
      const parsed = parsePayload({ format, payload });
      const track = insertImportedTrack(db, parsed, { format, payload });
      return c.json(track, 201);
    });
}
