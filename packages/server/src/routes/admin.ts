import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { FilenameParamSchema } from '@my-learning/shared';
import type { Db } from '../db/connection.js';
import type { AppConfig } from '../lib/config.js';
import { authMiddleware } from '../auth/middleware.js';
import { runBackup, listBackups } from '../backup/backup.js';
import { join } from 'node:path';
import { existsSync, statSync, createReadStream } from 'node:fs';
import { NotFoundError } from '../lib/errors.js';
import { Readable } from 'node:stream';

export function createAdminRouter(config: AppConfig, db: Db) {
  return new Hono()
    .use('*', authMiddleware(config))
    .post('/backup', async (c) => {
      const file = await runBackup(db, config.BACKUP_DIR);
      return c.json({ filename: file.split(/[/\\]/).pop()!, size_bytes: statSync(file).size });
    })
    .get('/backups', (c) => c.json(listBackups(config.BACKUP_DIR)))
    .get('/backups/:filename', zValidator('param', FilenameParamSchema), (c) => {
      const { filename } = c.req.valid('param');
      if (filename.includes('..') || filename.includes('/')) throw new NotFoundError('invalid filename');
      const full = join(config.BACKUP_DIR, filename);
      if (!existsSync(full)) throw new NotFoundError(`backup ${filename}`);
      const node = createReadStream(full);
      return new Response(Readable.toWeb(node) as ReadableStream, {
        headers: {
          'content-type': 'application/octet-stream',
          'content-disposition': `attachment; filename="${filename}"`,
          'content-length': String(statSync(full).size),
        },
      });
    });
}
