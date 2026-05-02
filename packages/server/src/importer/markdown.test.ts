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

  it('rejects H3 subheadings inside a section', () => {
    const md = `# T\n\n## S\n\n### Sub\n\n- [ ] x\n`;
    expect(() => parseMarkdown(md)).toThrow(/subsections \(H3\+\)/i);
  });

  it('handles empty section (no items, no description)', () => {
    const md = `# T\n\n## S1\n\n## S2\n\n- [ ] x\n`;
    const parsed = parseMarkdown(md);
    expect(parsed.track.sections[0].title).toBe('S1');
    expect(parsed.track.sections[0].description).toBeUndefined();
    expect(parsed.track.sections[0].items).toEqual([]);
  });
});

describe('parseMarkdown — items', () => {
  it('extracts plain task items', () => {
    const md = `# T\n\n## S\n\n- [ ] First\n- [x] Second\n`;
    const items = parseMarkdown(md).track.sections[0].items;
    expect(items.map(i => i.title)).toEqual(['First', 'Second']);
    expect(items.every(i => i.type === undefined)).toBe(true);
  });

  it('extracts type=resource when item title is a markdown link', () => {
    const md = `# T\n\n## S\n\n- [ ] [Watch this](https://x.test)\n`;
    const items = parseMarkdown(md).track.sections[0].items;
    expect(items[0].title).toBe('Watch this');
    expect(items[0].type).toBe('resource');
    expect(items[0].url).toBe('https://x.test');
  });

  it('parses inline-code metadata: type, due, url', () => {
    const md = `# T\n\n## S\n\n- [ ] Do thing \`type:milestone due:2026-05-01\`\n`;
    const items = parseMarkdown(md).track.sections[0].items;
    expect(items[0].title).toBe('Do thing');
    expect(items[0].type).toBe('milestone');
    expect(items[0].due_date).toBe('2026-05-01');
  });

  it('captures indented notes as markdown', () => {
    const md = [
      '# T',
      '',
      '## S',
      '',
      '- [ ] Read chapter 4',
      '',
      '  Take careful notes.',
      '',
      '  Multiple paragraphs allowed.',
      '',
    ].join('\n');
    const items = parseMarkdown(md).track.sections[0].items;
    expect(items[0].notes).toContain('Take careful notes.');
    expect(items[0].notes).toContain('Multiple paragraphs allowed.');
  });

  it('extracts supplementary links from `Reference:` lines in notes', () => {
    const md = [
      '# T',
      '',
      '## S',
      '',
      '- [ ] Read chapter 4',
      '',
      '  Some notes.',
      '',
      '  - Reference: https://a.test — Alpha',
      '  - Link: https://b.test',
      '',
    ].join('\n');
    const items = parseMarkdown(md).track.sections[0].items;
    expect(items[0].links).toEqual([
      { url: 'https://a.test', title: 'Alpha' },
      { url: 'https://b.test' },
    ]);
  });

  it('throws when an item has no title', () => {
    const md = `# T\n\n## S\n\n- [ ]   \n`;
    expect(() => parseMarkdown(md)).toThrow(/item is missing a title/i);
  });

  it('combines notes + links + metadata in one item', () => {
    const md = [
      '# T',
      '',
      '## S',
      '',
      '- [ ] Big task `type:milestone due:2026-06-01`',
      '',
      '  Detailed notes paragraph.',
      '',
      '  - Reference: https://ref.test — Ref title',
      '',
    ].join('\n');
    const items = parseMarkdown(md).track.sections[0].items;
    expect(items[0].title).toBe('Big task');
    expect(items[0].type).toBe('milestone');
    expect(items[0].due_date).toBe('2026-06-01');
    expect(items[0].notes).toContain('Detailed notes paragraph.');
    expect(items[0].links).toEqual([{ url: 'https://ref.test', title: 'Ref title' }]);
  });

  it('handles CRLF line endings', () => {
    const md = `# T\r\n\r\n## S\r\n\r\n- [ ] One\r\n- [ ] Two\r\n`;
    const items = parseMarkdown(md).track.sections[0].items;
    expect(items.map(i => i.title)).toEqual(['One', 'Two']);
  });
});
