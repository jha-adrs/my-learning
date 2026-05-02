import { describe, it, expect } from 'vitest';
import { ImportPayloadSchema } from './import.js';

describe('ImportPayloadSchema', () => {
  const validMin = {
    schema_version: '1',
    track: { title: 'Learn Rust', sections: [{ title: 'A', items: [] }] },
  };

  it('accepts a minimal valid payload', () => {
    const r = ImportPayloadSchema.safeParse(validMin);
    expect(r.success).toBe(true);
  });

  it('rejects when schema_version is wrong', () => {
    const r = ImportPayloadSchema.safeParse({ ...validMin, schema_version: '2' });
    expect(r.success).toBe(false);
  });

  it('rejects when track.title is missing', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { sections: [{ title: 'A', items: [] }] },
    });
    expect(r.success).toBe(false);
  });

  it('rejects sections array of length 0', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: 't', sections: [] },
    });
    expect(r.success).toBe(false);
  });

  it('requires url when item.type is "resource"', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: 't', sections: [{ title: 's', items: [
        { title: 'i', type: 'resource' },
      ] }] },
    });
    expect(r.success).toBe(false);
  });

  it('accepts a resource item with a url', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: 't', sections: [{ title: 's', items: [
        { title: 'i', type: 'resource', url: 'https://example.com' },
      ] }] },
    });
    expect(r.success).toBe(true);
  });

  it('lowercases tags on parse', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: 't', tags: ['Learning', 'PROG'], sections: [{ title: 's', items: [] }] },
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.track.tags).toEqual(['learning', 'prog']);
  });

  it('rejects due_date that is not YYYY-MM-DD', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: 't', sections: [{ title: 's', items: [
        { title: 'i', due_date: '2026/01/01' },
      ] }] },
    });
    expect(r.success).toBe(false);
  });

  it('caps tag length to 40', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: 't', tags: ['x'.repeat(41)], sections: [{ title: 's', items: [] }] },
    });
    expect(r.success).toBe(false);
  });

  it('rejects whitespace-only track title', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: '   ', sections: [{ title: 's', items: [] }] },
    });
    expect(r.success).toBe(false);
  });

  it('defaults tags to empty array when omitted', () => {
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: 't', sections: [{ title: 's', items: [] }] },
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.track.tags).toEqual([]);
  });

  it('rejects > 100 sections', () => {
    const sections = Array.from({ length: 101 }, (_, i) => ({ title: `s${i}`, items: [] }));
    const r = ImportPayloadSchema.safeParse({
      schema_version: '1',
      track: { title: 't', sections },
    });
    expect(r.success).toBe(false);
  });
});
