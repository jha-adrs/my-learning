import { useNavigate } from 'react-router-dom';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { useExamples, useImportExample } from '../../hooks/useExamples';
import { ApiError } from '../../api/client';
import { toast } from 'sonner';
import { Layers } from 'lucide-react';

export function ExamplePicker() {
  const q = useExamples();
  const importMut = useImportExample();
  const nav = useNavigate();

  const onImport = async (id: string) => {
    try {
      const track = await importMut.mutateAsync(id);
      toast.success(`Imported "${track.title}"`);
      nav(`/tracks/${track.id}`);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Import failed';
      toast.error(msg);
    }
  };

  if (q.isLoading) return <p className="text-sm text-muted-foreground">Loading examples…</p>;
  if (!q.data || q.data.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {q.data.map((ex) => (
          <Card key={ex.id} className="p-4 flex flex-col gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">{ex.title}</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                {ex.section_count} sections · {ex.item_count} items
              </p>
            </div>
            {ex.description && (
              <p className="text-sm text-muted-foreground line-clamp-3">{ex.description}</p>
            )}
            {ex.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {ex.tags.map((t) => <Badge key={t} variant="secondary" className="text-xs">#{t}</Badge>)}
              </div>
            )}
            <Button
              size="sm"
              className="mt-auto"
              onClick={() => onImport(ex.id)}
              disabled={importMut.isPending}
            >
              {importMut.isPending && importMut.variables === ex.id ? 'Importing…' : 'Import this example'}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
