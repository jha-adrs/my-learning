import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { IdParamSchema, ItemPatchSchema } from '@my-learning/shared';
import type { Db } from '../db/connection.js';
import type { AppConfig } from '../lib/config.js';
import { authMiddleware } from '../auth/middleware.js';
import { updateItemStatus } from '../db/items.js';
import { NotFoundError } from '../lib/errors.js';

export function createItemsRouter(config: AppConfig, db: Db) {
  return new Hono()
    .use('*', authMiddleware(config))
    .patch('/:id', zValidator('param', IdParamSchema), zValidator('json', ItemPatchSchema), (c) => {
      const { id } = c.req.valid('param');
      const { status } = c.req.valid('json');
      const updated = updateItemStatus(db, id, status);
      if (!updated) throw new NotFoundError(`item ${id}`);
      return c.json(updated);
    });
}
