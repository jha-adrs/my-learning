import type { Section } from '../../hooks/useTrack';
import { ItemRow } from './ItemRow';
import { StatusPill } from './StatusPill';
import { MarkdownView } from '../markdown/MarkdownView';

export function SectionList({ sections, trackId }: { sections: Section[]; trackId: number }) {
  return (
    <div className="space-y-12">
      {sections.map((s, i) => (
        <section key={s.id} className="space-y-4">
          <header className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3 min-w-0">
                <span className="font-mono text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="font-display text-2xl font-medium tracking-tight leading-tight">{s.title}</h2>
              </div>
              <StatusPill status={s.status} size="sm" />
            </div>
          </header>
          {s.description && (
            <div className="prose prose-sm max-w-prose pl-9 border-l-2 border-border">
              <MarkdownView content={s.description} />
            </div>
          )}
          <div className="space-y-1.5 pl-9">
            {s.items.map((it) => <ItemRow key={it.id} item={it} trackId={trackId} />)}
            {s.items.length === 0 && <p className="kicker text-sm italic">Nothing here yet.</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
