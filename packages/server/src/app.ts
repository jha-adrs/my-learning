import { Hono } from 'hono';
import { healthRouter } from './routes/health.js';
import { errorHandler } from './middleware/error-handler.js';

export function createApp() {
  const app = new Hono();
  app.onError(errorHandler);
  app.route('/api/health', healthRouter);
  return app;
}
