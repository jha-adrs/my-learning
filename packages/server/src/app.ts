import { Hono } from 'hono';
import { healthRouter } from './routes/health.js';

export function createApp() {
  const app = new Hono();
  app.route('/api/health', healthRouter);
  return app;
}
