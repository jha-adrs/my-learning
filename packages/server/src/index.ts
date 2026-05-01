import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { loadConfig } from './lib/config.js';
import { log } from './lib/logger.js';

const config = loadConfig();
const app = createApp({ config });

serve({ fetch: app.fetch, port: config.PORT }, (info) => {
  log.info({ port: info.port }, 'server listening');
});
