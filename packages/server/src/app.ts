import { Hono } from 'hono';
import { healthRouter } from './routes/health.js';
import { errorHandler } from './middleware/error-handler.js';
import { createAuthRouter } from './routes/auth.js';
import { createTracksRouter } from './routes/tracks.js';
import { createItemsRouter } from './routes/items.js';
import { createTrackJournalRouter, createLogEntryRouter } from './routes/journal.js';
import { createTagsRouter } from './routes/tags.js';
import { originCheck } from './middleware/csrf-origin.js';
import type { AppConfig } from './lib/config.js';
import type { Db } from './db/connection.js';
import { loadTemplates, templatesDir } from './templates/loader.js';
import { createTemplatesRouter } from './routes/templates.js';
import { createAdminRouter } from './routes/admin.js';

export function createApp(opts: { config: AppConfig; db: Db; templatesDir?: string }) {
  const app = new Hono();
  app.onError(errorHandler);
  app.use('*', originCheck({
    allowedOrigins: [
      `https://${opts.config.PUBLIC_HOST}`,
      `http://${opts.config.PUBLIC_HOST}`,
    ],
  }));
  app.route('/api/health', healthRouter);
  app.route('/api/auth', createAuthRouter(opts.config));
  app.route('/api/tracks', createTracksRouter(opts.config, opts.db));
  app.route('/api/items', createItemsRouter(opts.config, opts.db));
  app.route('/api/tracks', createTrackJournalRouter(opts.config, opts.db));
  app.route('/api/log', createLogEntryRouter(opts.config, opts.db));
  app.route('/api/tags', createTagsRouter(opts.config, opts.db));
  const templates = loadTemplates(opts.templatesDir ?? templatesDir());
  app.route('/api/prompt-templates', createTemplatesRouter(opts.config, templates));
  app.route('/api/admin', createAdminRouter(opts.config, opts.db));
  return app;
}
