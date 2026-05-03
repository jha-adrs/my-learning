import { schemaTextFor } from './schema-text.js';

export interface RenderInput {
  variables: Record<string, string | number | boolean>;
}

export function renderTemplate(body: string, input: RenderInput, outputFormat: 'json' | 'markdown'): string {
  return body.replace(/\{\{(\w+)\}\}/g, (_match, key) => {
    if (key === 'schema') return schemaTextFor(outputFormat);
    if (key in input.variables) return String(input.variables[key]);
    throw new Error(`template references undefined variable: ${key}`);
  });
}
