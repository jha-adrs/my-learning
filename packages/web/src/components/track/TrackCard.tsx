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

export function TrackCard({ track }: { track: TrackSummary }) {
  return (
    <Link to={`/tracks/${track.id}`} className="block">
      <Card className="p-4 transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h3 className="font-semibold truncate">{track.title}</h3>
            <div className="flex flex-wrap gap-1">
              {track.tags.map((t) => <Badge key={t} variant="secondary" className="text-xs">#{t}</Badge>)}
            </div>
          </div>
          <StatusPill status={track.status} size="sm" />
        </div>
        <div className="mt-3">
          <ProgressBar value={track.progress_pct} label={`${track.progress_pct}% · last activity ${relativeTime(track.last_activity_at)}`} />
        </div>
      </Card>
    </Link>
  );
}
