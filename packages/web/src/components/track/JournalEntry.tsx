import { useState } from 'react';
import type { JournalEntry as Entry } from '../../hooks/useJournal';
import { useUpdateJournalEntry, useDeleteJournalEntry } from '../../hooks/useJournal';
import { MarkdownView } from '../markdown/MarkdownView';
import { MarkdownEditor } from '../markdown/MarkdownEditor';
import { Button } from '../ui/button';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import { relativeTime } from '../../lib/format';

export function JournalEntry({ trackId, entry }: { trackId: number; entry: Entry }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.body);
  const update = useUpdateJournalEntry(trackId);
  const del = useDeleteJournalEntry(trackId);

  return (
    <article className="rounded-md border border-border/60 p-4 bg-card/30 group transition-colors hover:bg-card/60">
      <header className="flex items-center justify-between mb-2">
        <time className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground" title={entry.ts}>
          {relativeTime(entry.ts)}
        </time>
        {!editing && (
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setDraft(entry.body); setEditing(true); }} aria-label="Edit">
              <Pencil className="h-3 w-3" />
            </Button>
            <Button
              size="icon" variant="ghost" className="h-7 w-7" aria-label="Delete"
              onClick={() => { if (confirm('Delete this entry?')) del.mutate(entry.id); }}
            >
              <Trash2 className="h-3 w-3 text-destructive" />
            </Button>
          </div>
        )}
      </header>
      {editing ? (
        <div className="space-y-2">
          <MarkdownEditor value={draft} onChange={setDraft} rows={4} />
          <div className="flex justify-end gap-1">
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditing(false)} aria-label="Cancel">
              <X className="h-4 w-4" />
            </Button>
            <Button
              size="icon" className="h-7 w-7"
              onClick={async () => { await update.mutateAsync({ id: entry.id, body: draft }); setEditing(false); }}
              disabled={update.isPending || draft.trim().length === 0}
              aria-label="Save"
            >
              <Check className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-sm leading-relaxed">
          <MarkdownView content={entry.body} />
        </div>
      )}
    </article>
  );
}
