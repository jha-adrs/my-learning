import { Hono } from 'hono';
import { serveStatic } from '@hono/node-server/serve-static';
import { healthRouter } from './routes/health.js';
import { errorHandler } from './middleware/error-handler.js';
import { createAuthRouter } from './routes/auth.js';
import { createTracksRouter } from './routes/tracks.js';
import { createTrackJournalRouter, createLogEntryRouter } from './routes/journal.js';
import { createItemsRouter } from './routes/items.js';
import { createTagsRouter } from './routes/tags.js';
import { createAdminRouter } from './routes/admin.js';
import { createTemplatesRouter } from './routes/templates.js';
import { loadTemplates, templatesDir } from './templates/loader.js';
import { loadExamples, examplesDir } from './examples/loader.js';
import { createExamplesRouter } from './routes/examples.js';
import { originCheck } from './middleware/csrf-origin.js';
import type { AppConfig } from './lib/config.js';
import type { Db } from './db/connection.js';

export interface AppOpts {
  config: AppConfig;
  db: Db;
  templatesDir?: string;
  examplesDir?: string;
  webDistDir?: string;
}

export function createApp(opts: AppOpts) {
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
  app.route('/api/tracks', createTrackJournalRouter(opts.config, opts.db));
  app.route('/api/log', createLogEntryRouter(opts.config, opts.db));
  app.route('/api/items', createItemsRouter(opts.config, opts.db));
  app.route('/api/tags', createTagsRouter(opts.config, opts.db));
  app.route('/api/admin', createAdminRouter(opts.config, opts.db));

  const templates = loadTemplates(opts.templatesDir ?? templatesDir());
  app.route('/api/prompt-templates', createTemplatesRouter(opts.config, templates));

  const examples = loadExamples(opts.examplesDir ?? examplesDir());
  app.route('/api/examples', createExamplesRouter(opts.config, opts.db, examples));

  if (opts.webDistDir) {
    app.use('/*', serveStatic({ root: opts.webDistDir }));
    // SPA fallback: serve index.html for non-asset paths
    app.get('/*', serveStatic({ path: `${opts.webDistDir}/index.html` }));
  }
  return app;
}
