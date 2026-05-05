import { useState } from 'react';
import type { Item } from '../../hooks/useTrack';
import { StatusPill, nextStatus } from './StatusPill';
import { useUpdateItemStatus } from '../../hooks/useUpdateItemStatus';
import { ChevronDown, ChevronRight, Book, Flag, Link2, FileText } from 'lucide-react';
import { ItemDetail } from './ItemDetail';
import { cn } from '@/lib/cn';

const TYPE_ICON = {
  resource: Link2,
  milestone: Flag,
  note: FileText,
  task: Book,
} as const;

export function ItemRow({ item, trackId }: { item: Item; trackId: number }) {
  const [open, setOpen] = useState(false);
  const mut = useUpdateItemStatus(trackId);
  const Icon = TYPE_ICON[item.type ?? 'task'];
  const hasDetail = !!(item.notes || item.url || item.links.length);

  return (
    <div id={`item-${item.id}`} className="rounded-md border bg-card">
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          onClick={() => hasDetail && setOpen((o) => !o)}
          className={cn('grid place-items-center h-6 w-6 rounded hover:bg-accent', !hasDetail && 'invisible')}
          aria-label={open ? 'Collapse' : 'Expand'}
        >
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className={cn('flex-1 truncate', item.status === 'completed' && 'line-through text-muted-foreground')}>{item.title}</span>
        {item.due_date && <span className="text-xs text-muted-foreground shrink-0">due {item.due_date}</span>}
        <StatusPill
          status={item.status}
          size="sm"
          onClick={() => mut.mutate({ id: item.id, status: nextStatus(item.status) })}
        />
      </div>
      {open && hasDetail && (
        <div className="px-3 pb-3"><ItemDetail item={item} /></div>
      )}
    </div>
  );
}
