import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTracks } from '../hooks/useTracks';
import { useTags } from '../hooks/useTags';
import { TrackCard } from '../components/track/TrackCard';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { cn } from '@/lib/cn';

type SortKey = 'recent' | 'alpha' | 'progress' | 'newest';

export default function DashboardPage() {
  const [tag, setTag] = useState<string | undefined>();
  const [sort, setSort] = useState<SortKey>('recent');
  const [q, setQ] = useState('');
  const tracksQuery = useTracks({ tag, sort, q: q || undefined });
  const tagsQuery = useTags();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Tracks</h1>
        <Button asChild><Link to="/tracks/new">New Track</Link></Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search tracks…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Recently active</SelectItem>
            <SelectItem value="alpha">Alphabetical</SelectItem>
            <SelectItem value="progress">% progress</SelectItem>
            <SelectItem value="newest">Newest first</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {tagsQuery.data && tagsQuery.data.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Filter by tag:</span>
          <Badge
            variant={tag === undefined ? 'default' : 'outline'}
            onClick={() => setTag(undefined)}
            className={cn('cursor-pointer', tag === undefined && 'bg-primary text-primary-foreground')}
          >All</Badge>
          {tagsQuery.data.map((t) => (
            <Badge
              key={t.tag}
              variant={tag === t.tag ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setTag(t.tag === tag ? undefined : t.tag)}
            >
              #{t.tag} <span className="ml-1 text-xs opacity-70">{t.track_count}</span>
            </Badge>
          ))}
        </div>
      )}

      {tracksQuery.isLoading && <DashboardSkeleton />}
      {tracksQuery.data && tracksQuery.data.length === 0 && (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-muted-foreground mb-4">No tracks yet.</p>
          <Button asChild><Link to="/tracks/new">Create your first track</Link></Button>
        </div>
      )}
      {tracksQuery.data && tracksQuery.data.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tracksQuery.data.map((t) => <TrackCard key={t.id} track={t} />)}
        </div>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {[0,1,2].map((i) => <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />)}
    </div>
  );
}
