import type { ErrorHandler } from 'hono';
import { AppError } from '../lib/errors.js';
import { log } from '../lib/logger.js';

export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof AppError) {
    return c.json(
      { error: { code: err.code, message: err.message, ...(err.details !== undefined && { details: err.details }) } },
      err.status as never,
    );
  }
  log.error({ err }, 'unhandled error');
  return c.json({ error: { code: 'INTERNAL', message: 'Internal server error' } }, 500);
};
