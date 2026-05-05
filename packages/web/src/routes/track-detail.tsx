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

  if (q.isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (q.isError || !q.data) return <p className="text-destructive">Track not found.</p>;
  const t = q.data;
  const firstActiveItem = t.sections.flatMap((s) => s.items).find((i) => i.status === 'in_progress')
    ?? t.sections.flatMap((s) => s.items).find((i) => i.status === 'not_started');

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <header className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl font-bold">{t.title}</h1>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <a href={tracksApi.exportUrl(t.id, 'json')} download>
                  <Download className="h-4 w-4 mr-1" /> JSON
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={tracksApi.exportUrl(t.id, 'markdown')} download>
                  <Download className="h-4 w-4 mr-1" /> MD
                </a>
              </Button>
              <Button
                variant="ghost" size="sm"
                onClick={() => { if (confirm(`Delete "${t.title}"?`)) del.mutate(); }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <StatusPill status={t.status} size="sm" />
            {t.tags.map((tag) => <Badge key={tag} variant="secondary" className="text-xs">#{tag}</Badge>)}
          </div>
          <ProgressBar value={t.progress_pct} label={`${t.progress_pct}% complete · ${t.sections.flatMap(s => s.items).length} items across ${t.sections.length} sections`} />
          {firstActiveItem && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => document.getElementById(`item-${firstActiveItem.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            >
              Resume → {firstActiveItem.title}
            </Button>
          )}
        </header>

        {t.description && <MarkdownView content={t.description} />}

        <SectionList sections={t.sections} trackId={t.id} />
      </div>

      <aside className="lg:sticky lg:top-4 self-start">
        <div className="rounded-lg border p-4 space-y-2">
          <h3 className="font-semibold">Journal</h3>
          <p className="text-sm text-muted-foreground">Coming in M7.</p>
        </div>
      </aside>
    </div>
  );
}
