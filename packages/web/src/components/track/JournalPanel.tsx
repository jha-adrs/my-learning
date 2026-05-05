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
    <div className="rounded-lg border p-4 space-y-3">
      <header className="flex items-center justify-between">
        <h3 className="font-semibold">Journal</h3>
        {!composing && (
          <Button size="sm" variant="ghost" onClick={() => setComposing(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add entry
          </Button>
        )}
      </header>
      {composing && (
        <div className="space-y-2">
          <MarkdownEditor value={draft} onChange={setDraft} rows={4} placeholder="What did you work on?" />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => { setComposing(false); setDraft(''); }}>
              <X className="h-4 w-4" />
            </Button>
            <Button size="sm" onClick={submit} disabled={add.isPending || !draft.trim()}>
              {add.isPending ? 'Adding…' : 'Add'}
            </Button>
          </div>
        </div>
      )}
      {q.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {q.data && q.data.entries.length === 0 && !composing && (
        <p className="text-sm text-muted-foreground italic">No entries yet. Start a journal of your progress.</p>
      )}
      {q.data && q.data.entries.length > 0 && (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          {q.data.entries.map((e) => <JournalEntry key={e.id} trackId={trackId} entry={e} />)}
        </div>
      )}
    </div>
  );
}
