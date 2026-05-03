import { serve } from '@hono/node-server';
import { mkdirSync } from 'node:fs';
import { createApp } from './app.js';
import { loadConfig } from './lib/config.js';
import { log } from './lib/logger.js';
import { openDatabase } from './db/connection.js';
import { startScheduler } from './backup/backup.js';

const config = loadConfig();
mkdirSync(config.BACKUP_DIR, { recursive: true });
const db = openDatabase(config.DATABASE_PATH);
const app = createApp({ config, db });

startScheduler({
  db, dir: config.BACKUP_DIR, retentionDays: config.BACKUP_RETENTION_DAYS,
  logger: (msg, err) => log.error({ err }, msg),
});

serve({ fetch: app.fetch, port: config.PORT }, (info) => {
  log.info({ port: info.port }, 'server listening');
});
