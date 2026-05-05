import { serve } from '@hono/node-server';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createApp } from './app.js';
import { loadConfig } from './lib/config.js';
import { log } from './lib/logger.js';
import { openDatabase } from './db/connection.js';
import { startScheduler } from './backup/backup.js';

const config = loadConfig();
mkdirSync(config.BACKUP_DIR, { recursive: true });
const db = openDatabase(config.DATABASE_PATH);

// Production layout: /opt/my-learning/{dist,web,migrations,prompt-templates}
// process.cwd() is /opt/my-learning when started by systemd; web/ sits next to dist/.
const candidateWebDist = resolve(process.cwd(), 'web');
const webDistDir = existsSync(candidateWebDist) ? candidateWebDist : undefined;

const app = createApp({ config, db, webDistDir });
startScheduler({
  db, dir: config.BACKUP_DIR, retentionDays: config.BACKUP_RETENTION_DAYS,
  logger: (msg, err) => log.error({ err }, msg),
});

serve({ fetch: app.fetch, port: config.PORT }, (info) => {
  log.info({ port: info.port, webDistDir }, 'server listening');
});
