import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { toString as mdastToString } from 'mdast-util-to-string';
import type { Root, Heading, Paragraph, List, ListItem, InlineCode } from 'mdast';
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
    if (node.type !== 'paragraph') continue;
    if (node.children.length !== 1) continue;
    const only = node.children[0];
    if (only.type !== 'inlineCode') continue;
    const m = TAGS_REGEX.exec(only.value);
    if (m) {
      const seen = new Set<string>();
      const out: string[] = [];
      for (const t of m[1].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)) {
        if (!seen.has(t)) { seen.add(t); out.push(t); }
      }
      return out;
    }
  }
  return undefined;
}

const META_REGEX = /(?:^|\s)`((?:type|due|url):[^\s`]+(?:\s+(?:type|due|url):[^\s`]+)*)`/;
const REFERENCE_LINE = /^(?:Reference|Link):\s*(\S+)(?:\s+(?:—|-)\s+(.+))?$/;

function parseItems(list: List): RawItem[] {
  const out: RawItem[] = [];
  for (const li of list.children) {
    if (li.type !== 'listItem') continue;
    out.push(parseSingleItem(li as ListItem));
  }
  return out;
}

function parseSingleItem(li: ListItem): RawItem {
  // First child paragraph is the item label
  const firstPara = li.children.find((n) => n.type === 'paragraph') as Paragraph | undefined;
  if (!firstPara) throw new ParseError('item is missing a title', { line: lineOf(li) });

  // Reconstruct the label string by walking children
  let labelText = '';
  let resourceUrl: string | undefined;
  for (const child of firstPara.children) {
    if (child.type === 'text') labelText += child.value;
    else if (child.type === 'link') {
      const linkText = mdastToString(child).trim();
      labelText += linkText;
      resourceUrl = child.url;
    } else if (child.type === 'inlineCode') {
      labelText += '`' + child.value + '`';
    } else {
      labelText += mdastToString(child);
    }
  }
  // Strip the leading checkbox prefix if remark-gfm didn't already consume it
  labelText = labelText.replace(/^\[[ xX]\]\s*/, '').trim();

  // Extract metadata `key:value key:value`
  const meta: Record<string, string> = {};
  const metaMatch = META_REGEX.exec(labelText);
  if (metaMatch) {
    for (const pair of metaMatch[1].split(/\s+/)) {
      const [k, ...rest] = pair.split(':');
      meta[k] = rest.join(':');
    }
    labelText = labelText.replace(metaMatch[0], '').trim();
  }
  if (!labelText) throw new ParseError('item is missing a title', { line: lineOf(li) });

  // Notes = everything after the first paragraph, with Reference: lines extracted
  const notesNodes = li.children.filter((n) => n !== firstPara);
  const links: RawLink[] = [];

  // Walk lists in notesNodes for Reference: lines
  function harvestReferences(nodes: Root['children']): Root['children'] {
    const out: Root['children'] = [];
    for (const node of nodes) {
      if (node.type !== 'list') {
        out.push(node);
        continue;
      }
      const list = node as List;
      const survivors: List['children'] = [];
      for (const sub of list.children) {
        if (sub.type !== 'listItem') { survivors.push(sub); continue; }
        const subText = mdastToString(sub).trim();
        const m = REFERENCE_LINE.exec(subText);
        if (m) {
          links.push({ url: m[1], ...(m[2] ? { title: m[2].trim() } : {}) });
        } else {
          survivors.push(sub);
        }
      }
      if (survivors.length > 0) {
        out.push({ ...list, children: survivors } as List);
      }
    }
    return out;
  }

  const cleanedNotesNodes = harvestReferences(notesNodes as Root['children']);
  const notes = nodesToMarkdown(cleanedNotesNodes) || undefined;

  const item: RawItem = { title: labelText };
  if (resourceUrl) { item.type = 'resource'; item.url = resourceUrl; }
  if (meta.type && ['task', 'resource', 'milestone', 'note'].includes(meta.type)) {
    item.type = meta.type as RawItem['type'];
  }
  if (meta.due) item.due_date = meta.due;
  if (meta.url) item.url = meta.url;
  if (notes) item.notes = notes;
  if (links.length) item.links = links;
  return item;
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

  // Find each H2 and the slab of nodes following it (until next H2)
  const sections: RawSection[] = [];
  for (let i = 0; i < tree.children.length; i++) {
    const node = tree.children[i];
    if (node.type !== 'heading' || (node as Heading).depth !== 2) continue;
    const nextIdx = tree.children.findIndex(
      (n, j) => j > i && n.type === 'heading' && (n as Heading).depth === 2,
    );
    const slab = tree.children.slice(i + 1, nextIdx === -1 ? tree.children.length : nextIdx);
    const sectionTitle = mdastToString(node).trim();
    const subHeading = slab.find((n) => n.type === 'heading' && (n as Heading).depth > 2);
    if (subHeading) {
      throw new ParseError(
        `subsections (H3+) are not supported, found "${mdastToString(subHeading).trim()}" at line ${lineOf(subHeading)}`,
        { line: lineOf(subHeading) },
      );
    }
    // Section description: leading non-list nodes
    const firstListIdx = slab.findIndex((n) => n.type === 'list');
    const descSlab = firstListIdx === -1 ? slab : slab.slice(0, firstListIdx);
    const itemsList = firstListIdx === -1 ? null : (slab[firstListIdx] as List);
    sections.push({
      title: sectionTitle,
      description: nodesToMarkdown(descSlab) || undefined,
      items: itemsList ? parseItems(itemsList) : [],
    });
  }
  if (sections.length === 0) throw new ParseError('document must contain at least one section (`## Heading`)', { line: 1 });

  return {
    schema_version: '1',
    track: { title: trackTitle, description, tags, sections },
  };
}
