import { Hono } from 'hono';
import type { Db } from '../db/connection.js';
import type { AppConfig } from '../lib/config.js';
import { authMiddleware } from '../auth/middleware.js';
import type { LoadedExample } from '../examples/loader.js';
import { insertImportedTrack } from '../db/tracks.js';
import { NotFoundError } from '../lib/errors.js';

export function createExamplesRouter(config: AppConfig, db: Db, examples: Map<string, LoadedExample>) {
  return new Hono()
    .use('*', authMiddleware(config))
    .get('/', (c) =>
      c.json(Array.from(examples.values()).map((e) => e.meta)),
    )
    .post('/:id/import', (c) => {
      const id = c.req.param('id');
      const ex = examples.get(id);
      if (!ex) throw new NotFoundError(`example ${id}`);
      const track = insertImportedTrack(db, ex.payload, { format: 'json', payload: ex.rawJson });
      return c.json(track, 201);
    });
}
