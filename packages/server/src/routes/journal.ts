import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { IdParamSchema, LogPostSchema, LogPatchSchema, LogQuerySchema } from '@my-learning/shared';
import type { Db } from '../db/connection.js';
import type { AppConfig } from '../lib/config.js';
import { authMiddleware } from '../auth/middleware.js';
import { listEntries, createEntry, updateEntry, deleteEntry, trackExists } from '../db/journal.js';
import { NotFoundError } from '../lib/errors.js';

export function createTrackJournalRouter(config: AppConfig, db: Db) {
  return new Hono()
    .use('*', authMiddleware(config))
    .get('/:id/log',
      zValidator('param', IdParamSchema), zValidator('query', LogQuerySchema),
      (c) => {
        const { id } = c.req.valid('param');
        if (!trackExists(db, id)) throw new NotFoundError(`track ${id}`);
        return c.json(listEntries(db, id, c.req.valid('query')));
      })
    .post('/:id/log',
      zValidator('param', IdParamSchema), zValidator('json', LogPostSchema),
      (c) => {
        const { id } = c.req.valid('param');
        const { body, ts } = c.req.valid('json');
        if (!trackExists(db, id)) throw new NotFoundError(`track ${id}`);
        return c.json(createEntry(db, id, body, ts), 201);
      });
}

export function createLogEntryRouter(config: AppConfig, db: Db) {
  return new Hono()
    .use('*', authMiddleware(config))
    .patch('/:id', zValidator('param', IdParamSchema), zValidator('json', LogPatchSchema), (c) => {
      const { id } = c.req.valid('param');
      const updated = updateEntry(db, id, c.req.valid('json'));
      if (!updated) throw new NotFoundError(`log entry ${id}`);
      return c.json(updated);
    })
    .delete('/:id', zValidator('param', IdParamSchema), (c) => {
      if (!deleteEntry(db, c.req.valid('param').id)) throw new NotFoundError('log entry');
      return c.body(null, 204);
    });
}
