import { Hono } from 'hono';
import type { Db } from '../db/connection.js';
import type { AppConfig } from '../lib/config.js';
import { authMiddleware } from '../auth/middleware.js';
import { listTags } from '../db/tags.js';

export function createTagsRouter(config: AppConfig, db: Db) {
  return new Hono()
    .use('*', authMiddleware(config))
    .get('/', (c) => c.json(listTags(db)));
}
