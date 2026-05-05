import type { Item } from '../../hooks/useTrack';
import { MarkdownView } from '../markdown/MarkdownView';
import { ExternalLink } from 'lucide-react';

export function ItemDetail({ item }: { item: Item }) {
  return (
    <div className="space-y-3 border-l-2 border-muted pl-4 py-2">
      {item.url && (
        <a href={item.url} target="_blank" rel="noopener noreferrer"
           className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          {item.url} <ExternalLink className="h-3 w-3" />
        </a>
      )}
      {item.notes && <MarkdownView content={item.notes} />}
      {item.links.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">References</h4>
          <ul className="space-y-1 text-sm">
            {item.links.map((l) => (
              <li key={l.id}>
                <a href={l.url} target="_blank" rel="noopener noreferrer"
                   className="inline-flex items-center gap-1 text-primary hover:underline">
                  {l.title ?? l.url} <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
