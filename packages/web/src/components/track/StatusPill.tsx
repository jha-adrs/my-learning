import type { Status } from '@my-learning/shared';
import { cn } from '@/lib/cn';

const labels: Record<Status, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};
const styles: Record<Status, string> = {
  not_started: 'bg-muted text-muted-foreground border border-border',
  in_progress: 'bg-[hsl(var(--ochre)/0.18)] text-[hsl(var(--ochre))] border border-[hsl(var(--ochre)/0.4)]',
  completed: 'bg-[hsl(var(--sage)/0.18)] text-[hsl(var(--sage))] border border-[hsl(var(--sage)/0.4)]',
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
        'inline-flex items-center rounded-full font-mono uppercase tracking-[0.12em] transition-all duration-200',
        size === 'sm' ? 'h-5 px-2.5 text-[10px]' : 'h-6 px-3 text-[11px]',
        styles[status],
        interactive && 'cursor-pointer hover:scale-[1.04] active:scale-[0.98]',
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
