import { useState } from 'react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { ApiError } from '../../api/client';
import { tracks as tracksApi } from '../../api/tracks';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface Props { defaultFormat: 'json' | 'markdown'; onBack: () => void; }

export function ResponsePaster({ defaultFormat, onBack }: Props) {
  const [format, setFormat] = useState<'json' | 'markdown'>(defaultFormat);
  const [payload, setPayload] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ code: string; message: string; details?: unknown } | null>(null);
  const nav = useNavigate();
  const qc = useQueryClient();

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await tracksApi.import({ format, payload }) as { id: number; title: string };
      qc.invalidateQueries({ queryKey: ['tracks'] });
      toast.success(`Imported "${result.title}"`);
      nav(`/tracks/${result.id}`);
    } catch (e) {
      if (e instanceof ApiError) setError({ code: e.code, message: e.message, details: e.details });
      else setError({ code: 'INTERNAL', message: 'Unknown error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Paste the AI response</h2>
      <Tabs value={format} onValueChange={(v: string) => setFormat(v as 'json' | 'markdown')}>
        <TabsList><TabsTrigger value="json">JSON</TabsTrigger><TabsTrigger value="markdown">Markdown</TabsTrigger></TabsList>
        <TabsContent value="json" className="mt-3">
          <Textarea rows={16} value={format === 'json' ? payload : ''} onChange={(e) => setPayload(e.target.value)}
                    placeholder='Paste JSON: {"schema_version":"1","track":{...}}' className="font-mono text-xs" />
        </TabsContent>
        <TabsContent value="markdown" className="mt-3">
          <Textarea rows={16} value={format === 'markdown' ? payload : ''} onChange={(e) => setPayload(e.target.value)}
                    placeholder={'Paste markdown: # Track title\n\n## Section\n\n- [ ] Item'} className="font-mono text-xs" />
        </TabsContent>
      </Tabs>

      {error && <ImportErrorView error={error} />}

      <div className="flex justify-between">
        <Button type="button" variant="ghost" onClick={onBack}>Back</Button>
        <Button type="button" onClick={submit} disabled={busy || payload.trim().length === 0}>
          {busy ? 'Importing…' : 'Import'}
        </Button>
      </div>
    </div>
  );
}

function ImportErrorView({ error }: { error: { code: string; message: string; details?: unknown } }) {
  if (error.code === 'PARSE_FAILED') {
    const line = (error.details as { line?: number } | undefined)?.line;
    return <p className="text-sm text-destructive">Parse error{line ? ` on line ${line}` : ''}: {error.message}</p>;
  }
  if (error.code === 'VALIDATION_FAILED') {
    const issues = (error.details as { issues?: Array<{ path: (string | number)[]; message: string }> } | undefined)?.issues ?? [];
    return (
      <div className="text-sm text-destructive space-y-1">
        <p>Validation failed:</p>
        <ul className="list-disc pl-5">
          {issues.map((i, idx) => <li key={idx}><code>{i.path.join('.')}</code>: {i.message}</li>)}
        </ul>
      </div>
    );
  }
  return <p className="text-sm text-destructive">Error: {error.message}</p>;
}
