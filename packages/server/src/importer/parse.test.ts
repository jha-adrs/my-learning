import { describe, it, expect } from 'vitest';
import { parsePayload } from './parse.js';

describe('parsePayload', () => {
  const validJson = JSON.stringify({
    schema_version: '1',
    track: { title: 'T', sections: [{ title: 'S', items: [{ title: 'I' }] }] },
  });

  it('parses valid JSON', () => {
    const r = parsePayload({ format: 'json', payload: validJson });
    expect(r.track.title).toBe('T');
  });

  it('rejects malformed JSON with a clear message', () => {
    expect(() => parsePayload({ format: 'json', payload: '{not json' })).toThrow(/invalid JSON/i);
  });

  it('parses valid markdown', () => {
    const md = `# T\n\n## S\n\n- [ ] I\n`;
    const r = parsePayload({ format: 'markdown', payload: md });
    expect(r.track.title).toBe('T');
  });
});
