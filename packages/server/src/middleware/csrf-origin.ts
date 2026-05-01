import type { MiddlewareHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';

const STATE_CHANGING = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

export function originCheck(opts: { allowedOrigins: string[] }): MiddlewareHandler {
  const allowed = new Set(opts.allowedOrigins);
  return async (c, next) => {
    if (STATE_CHANGING.has(c.req.method)) {
      const origin = c.req.header('origin');
      if (origin && !allowed.has(origin)) {
        throw new HTTPException(403, { message: 'CSRF: Origin not allowed' });
      }
    }
    await next();
  };
}
