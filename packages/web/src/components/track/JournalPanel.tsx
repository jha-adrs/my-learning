import { useState } from 'react';
import { useJournalEntries, useAddJournalEntry } from '../../hooks/useJournal';
import { JournalEntry } from './JournalEntry';
import { MarkdownEditor } from '../markdown/MarkdownEditor';
import { Button } from '../ui/button';
import { Plus, X } from 'lucide-react';

export function JournalPanel({ trackId }: { trackId: number }) {
  const q = useJournalEntries(trackId);
  const add = useAddJournalEntry(trackId);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState('');

  const submit = async () => {
    if (!draft.trim()) return;
    await add.mutateAsync(draft);
    setDraft('');
    setComposing(false);
  };

  return (
    <div className="space-y-4">
      <header className="flex items-baseline justify-between border-b border-border pb-3">
        <div>
          <h3 className="font-display text-xl font-medium tracking-tight">Journal</h3>
          <p className="label-smallcaps mt-1">Log what you did, what you learned</p>
        </div>
        {!composing && (
          <Button size="sm" variant="ghost" onClick={() => setComposing(true)}>
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </header>
      {composing && (
        <div className="space-y-2 rounded-md border border-border p-3 bg-card/40">
          <MarkdownEditor value={draft} onChange={setDraft} rows={4} placeholder="What did you work on?" />
          <div className="flex justify-end gap-1">
            <Button size="sm" variant="ghost" onClick={() => { setComposing(false); setDraft(''); }}>
              <X className="h-4 w-4" />
            </Button>
            <Button size="sm" onClick={submit} disabled={add.isPending || !draft.trim()}>
              {add.isPending ? 'Adding…' : 'Add'}
            </Button>
          </div>
        </div>
      )}
      {q.isLoading && <p className="kicker text-sm">Loading…</p>}
      {q.data && q.data.entries.length === 0 && !composing && (
        <p className="font-serif italic text-sm text-muted-foreground leading-relaxed">
          No entries yet. <span className="not-italic">Pen the first one — what brought you here today?</span>
        </p>
      )}
      {q.data && q.data.entries.length > 0 && (
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {q.data.entries.map((e) => <JournalEntry key={e.id} trackId={trackId} entry={e} />)}
        </div>
      )}
    </div>
  );
}
