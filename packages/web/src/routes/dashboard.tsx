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

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-12 animate-fade-up">
      <header className="space-y-4 border-b border-border/60 pb-8">
        <div className="flex items-baseline justify-between">
          <div className="label-smallcaps">{today}</div>
          <Button asChild>
            <Link to="/tracks/new">New Track</Link>
          </Button>
        </div>
        <h1 className="font-display text-6xl font-medium tracking-[-0.03em] leading-[0.92]">
          Tracks
        </h1>
        <p className="kicker text-base max-w-xl">
          Your roadmaps, in flight and finished. Pick up where you left off, or start something new.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search tracks…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Recently active</SelectItem>
            <SelectItem value="alpha">Alphabetical</SelectItem>
            <SelectItem value="progress">% progress</SelectItem>
            <SelectItem value="newest">Newest first</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {tagsQuery.data && tagsQuery.data.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 -mt-6">
          <span className="label-smallcaps mr-2">Filter by tag</span>
          <Badge
            variant={tag === undefined ? 'default' : 'outline'}
            onClick={() => setTag(undefined)}
            className={cn('cursor-pointer transition-all', tag === undefined ? 'bg-primary text-primary-foreground' : 'hover:border-primary')}
          >All</Badge>
          {tagsQuery.data.map((t) => (
            <Badge
              key={t.tag}
              variant={tag === t.tag ? 'default' : 'outline'}
              className={cn('cursor-pointer transition-all', tag === t.tag ? '' : 'hover:border-primary')}
              onClick={() => setTag(t.tag === tag ? undefined : t.tag)}
            >
              {t.tag} <span className="ml-1.5 opacity-60 normal-case">({t.track_count})</span>
            </Badge>
          ))}
        </div>
      )}

      {tracksQuery.isLoading && <DashboardSkeleton />}
      {tracksQuery.data && tracksQuery.data.length === 0 && (
        <div className="text-center py-24 space-y-6">
          <div className="font-display text-3xl font-light italic text-muted-foreground">No tracks yet.</div>
          <p className="kicker max-w-md mx-auto">
            Begin with a template — or import one of the example roadmaps to see what's possible.
          </p>
          <Button asChild size="lg" className="font-display">
            <Link to="/tracks/new">Create your first track</Link>
          </Button>
        </div>
      )}
      {tracksQuery.data && tracksQuery.data.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tracksQuery.data.map((t, i) => <TrackCard key={t.id} track={t} index={i} />)}
        </div>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0,1,2].map((i) => <div key={i} className="h-32 rounded-lg bg-muted/50 animate-pulse" />)}
    </div>
  );
}
