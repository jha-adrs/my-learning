import type { Status } from '@my-learning/shared';
import { cn } from '@/lib/cn';

const labels: Record<Status, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};
const styles: Record<Status, string> = {
  not_started: 'bg-muted text-muted-foreground',
  in_progress: 'bg-yellow-100 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-200',
  completed: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
};

interface Props {
  status: Status;
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function StatusPill({ status, onClick, size = 'md' }: Props) {
  const interactive = !!onClick;
  return (
    <span
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={`Status: ${labels[status]}${interactive ? '. Click to cycle.' : ''}`}
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        size === 'sm' ? 'h-5 px-2 text-xs' : 'h-6 px-3 text-sm',
        styles[status],
        interactive && 'cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-ring/40',
      )}
      onClick={onClick}
      onKeyDown={(e) => { if (interactive && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); onClick?.(); } }}
    >
      {labels[status]}
    </span>
  );
}

export function nextStatus(s: Status): Status {
  return s === 'not_started' ? 'in_progress' : s === 'in_progress' ? 'completed' : 'not_started';
}
