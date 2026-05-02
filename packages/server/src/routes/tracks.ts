import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { ImportRequestSchema } from '@my-learning/shared';
import type { Db } from '../db/connection.js';
import { insertImportedTrack } from '../db/tracks.js';
import { authMiddleware } from '../auth/middleware.js';
import type { AppConfig } from '../lib/config.js';
import { parsePayload } from '../importer/parse.js';

export function createTracksRouter(config: AppConfig, db: Db) {
  return new Hono()
    .use('*', authMiddleware(config))
    .post('/import', zValidator('json', ImportRequestSchema), (c) => {
      const { format, payload } = c.req.valid('json');
      const parsed = parsePayload({ format, payload });
      const track = insertImportedTrack(db, parsed, { format, payload });
      return c.json(track, 201);
    });
}
