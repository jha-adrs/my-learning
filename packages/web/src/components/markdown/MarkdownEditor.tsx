import { useState } from 'react';
import { Textarea } from '../ui/textarea';
import { MarkdownView } from './MarkdownView';
import { cn } from '@/lib/cn';

interface Props {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export function MarkdownEditor({ value, onChange, placeholder, rows = 8, className }: Props) {
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  return (
    <div className={cn('space-y-2', className)}>
      <div className="md:hidden flex gap-2 text-sm">
        <button
          type="button"
          onClick={() => setTab('edit')}
          className={cn('px-2 py-1 rounded', tab === 'edit' ? 'bg-secondary' : 'text-muted-foreground')}
        >Edit</button>
        <button
          type="button"
          onClick={() => setTab('preview')}
          className={cn('px-2 py-1 rounded', tab === 'preview' ? 'bg-secondary' : 'text-muted-foreground')}
        >Preview</button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className={cn(tab === 'edit' || 'hidden md:block')}>
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder ?? 'Write markdown…'}
            rows={rows}
            className="font-mono text-sm"
          />
        </div>
        <div className={cn('rounded-md border p-3 bg-background min-h-[8rem]', tab === 'preview' || 'hidden md:block')}>
          {value ? <MarkdownView content={value} /> : <p className="text-sm text-muted-foreground italic">Preview…</p>}
        </div>
      </div>
    </div>
  );
}
