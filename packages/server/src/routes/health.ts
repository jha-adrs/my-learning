import { Hono } from 'hono';

const startedAt = Date.now();

export const healthRouter = new Hono().get('/', (c) => {
  return c.json({
    ok: true,
    version: process.env.npm_package_version ?? '0.0.0',
    uptime_s: Math.floor((Date.now() - startedAt) / 1000),
  });
});
