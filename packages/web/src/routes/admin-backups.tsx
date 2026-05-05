import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { admin } from '../api/admin';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';

export default function BackupsPage() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['backups'], queryFn: admin.listBackups });
  const create = useMutation({
    mutationFn: () => admin.createBackup(),
    onSuccess: () => {
      toast.success('Backup created.');
      qc.invalidateQueries({ queryKey: ['backups'] });
    },
    onError: () => toast.error('Failed to create backup.'),
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Backups</h1>
        <Button onClick={() => create.mutate()} disabled={create.isPending}>
          {create.isPending ? 'Creating…' : 'Create backup now'}
        </Button>
      </div>
      {list.data && (
        <Card className="divide-y">
          {list.data.length === 0 && <p className="p-4 text-sm text-muted-foreground italic">No backups yet.</p>}
          {list.data.map((b) => (
            <div key={b.filename} className="flex items-center justify-between p-3 text-sm">
              <div>
                <div className="font-mono">{b.filename}</div>
                <div className="text-xs text-muted-foreground">
                  {new Date(b.created_at).toLocaleString()} · {Math.round(b.size_bytes / 1024)} KB
                </div>
              </div>
              <a href={admin.downloadUrl(b.filename)} download>
                <Button variant="outline" size="sm">Download</Button>
              </a>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
