import { describe, it, expect } from 'vitest';
import { renderTemplate } from './render.js';

describe('renderTemplate', () => {
  it('substitutes {{vars}}', () => {
    const out = renderTemplate('Hello {{name}}', { variables: { name: 'world' } }, 'json');
    expect(out).toBe('Hello world');
  });

  it('substitutes {{schema}} based on output_format', () => {
    const json = renderTemplate('Schema: {{schema}}', { variables: { output_format: 'json' } }, 'json');
    expect(json).toContain('schema_version');
    const md = renderTemplate('Schema: {{schema}}', { variables: { output_format: 'markdown' } }, 'markdown');
    expect(md).toContain('# Track Title');
  });

  it('throws when an unknown variable is referenced', () => {
    expect(() => renderTemplate('Hi {{missing}}', { variables: {} }, 'json')).toThrow(/missing/);
  });
});
