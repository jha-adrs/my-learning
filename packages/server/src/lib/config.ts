import { z } from 'zod';

const schema = z.object({
  AUTH_PASSWORD: z.string({ required_error: 'AUTH_PASSWORD is required' }).min(1, 'AUTH_PASSWORD is required'),
  SESSION_SECRET: z.string({ required_error: 'SESSION_SECRET is required' }).min(32, 'SESSION_SECRET must be at least 32 chars (use `openssl rand -hex 32`)'),
  PUBLIC_HOST: z.string({ required_error: 'PUBLIC_HOST is required' }).min(1, 'PUBLIC_HOST is required'),
  DATABASE_PATH: z.string().default(':memory:'),
  BACKUP_DIR: z.string().default('./backups'),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  BACKUP_RETENTION_DAYS: z.coerce.number().int().positive().default(14),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export type AppConfig = z.infer<typeof schema>;

export function loadConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  const result = schema.safeParse(env);
  if (!result.success) {
    const messages = result.error.issues.map(i => i.message).join('; ');
    throw new Error(`Invalid configuration: ${messages}`);
  }
  return result.data;
}
