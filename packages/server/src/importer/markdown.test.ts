import { describe, it, expect } from 'vitest';
import { parseMarkdown } from './markdown.js';

describe('parseMarkdown — track + description', () => {
  it('extracts title from a single H1', () => {
    const md = `# Learn Rust\n\nA 6-week tour.\n\n## Section 1\n\n- [ ] item\n`;
    const parsed = parseMarkdown(md);
    expect(parsed.track.title).toBe('Learn Rust');
    expect(parsed.track.description).toBe('A 6-week tour.');
  });

  it('throws if H1 is missing', () => {
    const md = `## Section\n\n- [ ] item\n`;
    expect(() => parseMarkdown(md)).toThrow(/missing top-level heading/i);
  });

  it('throws if multiple H1s', () => {
    const md = `# A\n\n# B\n`;
    expect(() => parseMarkdown(md)).toThrow(/exactly one top-level heading/i);
  });

  it('extracts tags from `tags: a, b` inline-code line in description', () => {
    const md = '# Learn Rust\n\nIntro.\n\n`tags: learning, rust`\n\n## S\n\n- [ ] x\n';
    const parsed = parseMarkdown(md);
    expect(parsed.track.tags).toEqual(['learning', 'rust']);
  });

  it('does not extract tags from prose containing inline code', () => {
    const md = '# T\n\nUse the `tags: optional` flag.\n\n## S\n\n- [ ] x\n';
    const parsed = parseMarkdown(md);
    expect(parsed.track.tags).toBeUndefined();
    expect(parsed.track.description).toContain('tags: optional');
  });

  it('dedupes tags', () => {
    const md = '# T\n\n`tags: rust, Rust, RUST, learning`\n\n## S\n\n- [ ] x\n';
    const parsed = parseMarkdown(md);
    expect(parsed.track.tags).toEqual(['rust', 'learning']);
  });
});

describe('parseMarkdown — sections', () => {
  it('extracts H2 sections in order', () => {
    const md = `# T\n\n## A\n\nIntro A.\n\n- [ ] x\n\n## B\n\n- [ ] y\n`;
    const parsed = parseMarkdown(md);
    expect(parsed.track.sections.map(s => s.title)).toEqual(['A', 'B']);
    expect(parsed.track.sections[0].description).toBe('Intro A.');
    expect(parsed.track.sections[1].description).toBeUndefined();
  });

  it('throws if no sections present', () => {
    const md = `# T\n\nDescription only.\n`;
    expect(() => parseMarkdown(md)).toThrow(/at least one section/i);
  });
});
