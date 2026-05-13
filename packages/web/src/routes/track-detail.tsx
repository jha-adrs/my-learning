import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTrack } from '../hooks/useTrack';
import { tracks as tracksApi } from '../api/tracks';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ProgressBar } from '../components/track/ProgressBar';
import { StatusPill } from '../components/track/StatusPill';
import { SectionList } from '../components/track/SectionList';
import { MarkdownView } from '../components/markdown/MarkdownView';
import { JournalPanel } from '../components/track/JournalPanel';
import { toast } from 'sonner';
import { Trash2, Download } from 'lucide-react';

export default function TrackDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const nav = useNavigate();
  const qc = useQueryClient();
  const q = useTrack(id);
  const del = useMutation({
    mutationFn: () => tracksApi.delete(id),
    onSuccess: () => {
      toast.success('Track deleted.');
      qc.invalidateQueries({ queryKey: ['tracks'] });
      nav('/');
    },
  });

  if (q.isLoading) return <p className="kicker">Loading…</p>;
  if (q.isError || !q.data) return <p className="text-destructive font-serif italic">Track not found.</p>;
  const t = q.data;
  const allItems = t.sections.flatMap((s) => s.items);
  const firstActiveItem = allItems.find((i) => i.status === 'in_progress')
    ?? allItems.find((i) => i.status === 'not_started');

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] animate-fade-up">
      <div className="space-y-10 min-w-0">
        <header className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="label-smallcaps">A track</div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" asChild>
                <a href={tracksApi.exportUrl(t.id, 'json')} download>
                  <Download className="h-3.5 w-3.5 mr-1" /> JSON
                </a>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <a href={tracksApi.exportUrl(t.id, 'markdown')} download>
                  <Download className="h-3.5 w-3.5 mr-1" /> MD
                </a>
              </Button>
              <Button
                variant="ghost" size="icon" aria-label="Delete track"
                onClick={() => { if (confirm(`Delete "${t.title}"?`)) del.mutate(); }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>

          <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-[-0.03em] leading-[0.95]">
            {t.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={t.status} size="sm" />
            {t.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
          </div>

          <ProgressBar
            value={t.progress_pct}
            label={`${t.progress_pct}% complete · ${allItems.length} items across ${t.sections.length} sections`}
          />

          {firstActiveItem && (
            <div className="flex items-baseline gap-3 pt-2">
              <span className="kicker text-sm">resume</span>
              <button
                className="font-display text-lg italic text-primary hover:underline underline-offset-4 text-left"
                onClick={() => document.getElementById(`item-${firstActiveItem.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              >
                {firstActiveItem.title} →
              </button>
            </div>
          )}
        </header>

        {t.description && (
          <div className="prose prose-lg max-w-prose">
            <MarkdownView content={t.description} />
          </div>
        )}

        <div className="rule-fancy" />

        <SectionList sections={t.sections} trackId={t.id} />
      </div>

      <aside className="lg:sticky lg:top-24 self-start">
        <JournalPanel trackId={t.id} />
      </aside>
    </div>
  );
}
