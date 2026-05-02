import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { loadConfig } from './lib/config.js';
import { log } from './lib/logger.js';
import { openDatabase } from './db/connection.js';

const config = loadConfig();
const db = openDatabase(config.DATABASE_PATH);
const app = createApp({ config, db });

serve({ fetch: app.fetch, port: config.PORT }, (info) => {
  log.info({ port: info.port }, 'server listening');
});
