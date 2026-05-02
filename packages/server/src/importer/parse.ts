import { ImportPayloadSchema, type ImportPayload } from '@my-learning/shared';
import { ParseError, ValidationError } from '../lib/errors.js';
import { parseMarkdown } from './markdown.js';

export function parsePayload(input: { format: 'json' | 'markdown'; payload: string }): ImportPayload {
  let raw: unknown;
  if (input.format === 'json') {
    try {
      raw = JSON.parse(input.payload);
    } catch (e) {
      throw new ParseError(`invalid JSON: ${(e as Error).message}`);
    }
  } else {
    raw = parseMarkdown(input.payload);
  }
  const result = ImportPayloadSchema.safeParse(raw);
  if (!result.success) {
    throw new ValidationError('payload failed schema validation', {
      issues: result.error.issues.map(i => ({ path: i.path, message: i.message })),
    });
  }
  return result.data;
}
