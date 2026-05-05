import type { Section } from '../../hooks/useTrack';
import { ItemRow } from './ItemRow';
import { StatusPill } from './StatusPill';
import { MarkdownView } from '../markdown/MarkdownView';

export function SectionList({ sections, trackId }: { sections: Section[]; trackId: number }) {
  return (
    <div className="space-y-6">
      {sections.map((s) => (
        <section key={s.id} className="space-y-3">
          <header className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{s.title}</h2>
            <StatusPill status={s.status} size="sm" />
          </header>
          {s.description && <MarkdownView content={s.description} />}
          <div className="space-y-2">
            {s.items.map((it) => <ItemRow key={it.id} item={it} trackId={trackId} />)}
            {s.items.length === 0 && <p className="text-sm text-muted-foreground italic">No items in this section.</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
