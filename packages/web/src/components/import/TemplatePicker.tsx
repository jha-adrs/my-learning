import * as icons from 'lucide-react';
import { Card } from '../ui/card';
import { useTemplates } from '../../hooks/useTemplates';

type T = NonNullable<ReturnType<typeof useTemplates>['data']>[number];

interface Props {
  onPick: (template: T | null) => void; // null = custom
}

function toPascal(kebab: string): string {
  return kebab.split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join('');
}

export function TemplatePicker({ onPick }: Props) {
  const q = useTemplates();
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Pick a starting template</h2>
      {q.isLoading && <p>Loading…</p>}
      {q.data && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {q.data.map((t) => {
            const Icon = (icons as unknown as Record<string, typeof icons.Activity>)[toPascal(t.icon)] ?? icons.Sparkles;
            return (
              <Card key={t.id} className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                    role="button" tabIndex={0}
                    onClick={() => onPick(t)}
                    onKeyDown={(e) => { if (e.key === 'Enter') onPick(t); }}>
                <Icon className="h-6 w-6 text-primary mb-2" />
                <h3 className="font-semibold">{t.title}</h3>
                <p className="text-sm text-muted-foreground">{t.description}</p>
              </Card>
            );
          })}
          <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow border-dashed"
                role="button" tabIndex={0}
                onClick={() => onPick(null)}
                onKeyDown={(e) => { if (e.key === 'Enter') onPick(null); }}>
            <icons.Edit3 className="h-6 w-6 text-primary mb-2" />
            <h3 className="font-semibold">Custom</h3>
            <p className="text-sm text-muted-foreground">Paste your own JSON or markdown.</p>
          </Card>
        </div>
      )}
    </div>
  );
}
