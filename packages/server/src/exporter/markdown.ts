import type { TrackFullRow } from '../db/tracks.js';

function indent(s: string, prefix: string): string {
  return s.split('\n').map((line) => (line ? prefix + line : line)).join('\n');
}

export function trackToMarkdown(t: TrackFullRow): string {
  const lines: string[] = ['<!-- my-learning v1 -->', '', `# ${t.title}`, ''];
  if (t.description) lines.push(t.description, '');
  if (t.tags.length) lines.push('`tags: ' + t.tags.join(', ') + '`', '');
  for (const s of t.sections) {
    lines.push(`## ${s.title}`, '');
    if (s.description) lines.push(s.description, '');
    for (const i of s.items) {
      const meta: string[] = [];
      if (i.type && i.type !== 'resource') meta.push(`type:${i.type}`);
      if (i.due_date) meta.push(`due:${i.due_date}`);
      const metaStr = meta.length ? ' `' + meta.join(' ') + '`' : '';
      const checkbox = i.status === 'completed' ? '- [x]' : '- [ ]';
      const titleLine = (i.type === 'resource' && i.url)
        ? `${checkbox} [${i.title}](${i.url})${metaStr}`
        : `${checkbox} ${i.title}${metaStr}`;
      lines.push(titleLine);
      if (i.notes) {
        lines.push('');
        lines.push(indent(i.notes, '  '));
      }
      if (i.links.length) {
        lines.push('');
        for (const l of i.links) {
          lines.push(`  - Reference: ${l.url}${l.title ? ` — ${l.title}` : ''}`);
        }
      }
      lines.push('');
    }
  }
  return lines.join('\n');
}
