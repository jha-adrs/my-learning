import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { TemplateRenderSchema } from '@my-learning/shared';
import type { AppConfig } from '../lib/config.js';
import { authMiddleware } from '../auth/middleware.js';
import { renderTemplate } from '../templates/render.js';
import type { LoadedTemplate } from '../templates/loader.js';
import { NotFoundError, ValidationError } from '../lib/errors.js';

export function createTemplatesRouter(config: AppConfig, templates: Map<string, LoadedTemplate>) {
  return new Hono()
    .use('*', authMiddleware(config))
    .get('/', (c) =>
      c.json(Array.from(templates.values()).map(t => t.meta)),
    )
    .post('/:id/render', zValidator('json', TemplateRenderSchema), (c) => {
      const id = c.req.param('id');
      const tmpl = templates.get(id);
      if (!tmpl) throw new NotFoundError(`template ${id}`);
      const { variables } = c.req.valid('json');
      const fmt = variables.output_format;
      if (fmt !== 'json' && fmt !== 'markdown') {
        throw new ValidationError('output_format variable must be "json" or "markdown"');
      }
      const prompt = renderTemplate(tmpl.body, { variables }, fmt);
      return c.json({ prompt });
    });
}
