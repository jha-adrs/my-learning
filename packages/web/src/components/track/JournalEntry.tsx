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
    <article className="rounded-md border p-3 group">
      <header className="flex items-center justify-between mb-1">
        <time className="text-xs text-muted-foreground" title={entry.ts}>{relativeTime(entry.ts)}</time>
        {!editing && (
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
            <Button size="icon" variant="ghost" onClick={() => { setDraft(entry.body); setEditing(true); }} aria-label="Edit">
              <Pencil className="h-3 w-3" />
            </Button>
            <Button
              size="icon" variant="ghost" aria-label="Delete"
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
            <Button size="icon" variant="ghost" onClick={() => setEditing(false)} aria-label="Cancel">
              <X className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              onClick={async () => { await update.mutateAsync({ id: entry.id, body: draft }); setEditing(false); }}
              disabled={update.isPending || draft.trim().length === 0}
              aria-label="Save"
            >
              <Check className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <MarkdownView content={entry.body} />
      )}
    </article>
  );
}
