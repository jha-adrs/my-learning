import { Link } from 'react-router-dom';
import type { Status } from '@my-learning/shared';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { StatusPill } from './StatusPill';
import { ProgressBar } from './ProgressBar';
import { relativeTime } from '../../lib/format';

export interface TrackSummary {
  id: number;
  title: string;
  tags: string[];
  status: Status;
  progress_pct: number;
  last_activity_at?: string;
}

export function TrackCard({ track, index = 0 }: { track: TrackSummary; index?: number }) {
  return (
    <Link to={`/tracks/${track.id}`} className="block group" style={{ animationDelay: `${index * 60}ms` }}>
      <Card className="p-5 h-full hover:shadow-[0_2px_0_0_hsl(var(--ink)/0.05),0_8px_24px_-8px_hsl(var(--ink)/0.12)] hover:-translate-y-0.5 transition-all duration-300 animate-fade-up">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="space-y-1.5 min-w-0">
            <h3 className="font-display text-xl font-semibold leading-tight tracking-tight group-hover:text-primary transition-colors">
              {track.title}
            </h3>
            {track.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {track.tags.map((t) => <Badge key={t} variant="outline" className="text-[9px]">{t}</Badge>)}
              </div>
            )}
          </div>
          <StatusPill status={track.status} size="sm" />
        </div>
        <ProgressBar value={track.progress_pct} label={`${track.progress_pct}% · ${relativeTime(track.last_activity_at)}`} />
      </Card>
    </Link>
  );
}
