import { Hono } from 'hono';
import { healthRouter } from './routes/health.js';
import { errorHandler } from './middleware/error-handler.js';
import { createAuthRouter } from './routes/auth.js';
import { originCheck } from './middleware/csrf-origin.js';
import type { AppConfig } from './lib/config.js';

export function createApp(opts: { config: AppConfig }) {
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
  return app;
}
