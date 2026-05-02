import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { toString as mdastToString } from 'mdast-util-to-string';
import type { Root, Heading, InlineCode } from 'mdast';
import { ParseError } from '../lib/errors.js';

const TAGS_REGEX = /^tags:\s*(.+)$/i;

interface RawLink { url: string; title?: string }
interface RawItem {
  title: string;
  type?: 'task' | 'resource' | 'milestone' | 'note';
  url?: string;
  notes?: string;
  due_date?: string;
  links?: RawLink[];
}
interface RawSection { title: string; description?: string; items: RawItem[] }
interface RawPayload {
  schema_version: '1';
  track: { title: string; description?: string; tags?: string[]; sections: RawSection[] };
}

const lineOf = (node: { position?: { start?: { line?: number } } } | undefined) => node?.position?.start?.line ?? 0;

function nodesToMarkdown(nodes: Root['children']): string {
  if (nodes.length === 0) return '';
  const fakeRoot: Root = { type: 'root', children: nodes };
  return unified().use(remarkStringify).stringify(fakeRoot).trim();
}

function extractTagsFromInlineCode(nodes: Root['children']): string[] | undefined {
  for (const node of nodes) {
    if (node.type === 'paragraph') {
      for (const child of node.children) {
        if (child.type === 'inlineCode') {
          const m = TAGS_REGEX.exec((child as InlineCode).value);
          if (m) return m[1].split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
        }
      }
    }
  }
  return undefined;
}

export function parseMarkdown(md: string): RawPayload {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(md) as Root;

  const h1s = tree.children.filter((n): n is Heading => n.type === 'heading' && n.depth === 1);
  if (h1s.length === 0) throw new ParseError('missing top-level heading (`# Title`)', { line: 1 });
  if (h1s.length > 1) throw new ParseError('expected exactly one top-level heading', { line: lineOf(h1s[1]) });

  const trackTitle = mdastToString(h1s[0]).trim();
  const h1Index = tree.children.indexOf(h1s[0]);

  const firstH2Index = tree.children.findIndex(
    (n, i) => i > h1Index && n.type === 'heading' && (n as Heading).depth === 2,
  );
  const descNodes = tree.children.slice(
    h1Index + 1,
    firstH2Index === -1 ? tree.children.length : firstH2Index,
  );

  const tags = extractTagsFromInlineCode(descNodes);
  const descNodesNoTags = descNodes.filter((node) => {
    if (node.type !== 'paragraph') return true;
    const onlyTags = node.children.length === 1
      && node.children[0].type === 'inlineCode'
      && TAGS_REGEX.test((node.children[0] as InlineCode).value);
    return !onlyTags;
  });
  const description = nodesToMarkdown(descNodesNoTags) || undefined;

  return {
    schema_version: '1',
    track: { title: trackTitle, description, tags, sections: [] },
  };
}
