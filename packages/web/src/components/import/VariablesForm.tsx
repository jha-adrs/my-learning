import { useForm } from 'react-hook-form';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface Variable {
  id: string; label: string; type: 'text' | 'longtext' | 'select' | 'number';
  placeholder?: string; options?: string[]; default?: string | number; required: boolean;
}

interface Props {
  variables: Variable[];
  onSubmit: (values: Record<string, string | number>) => void;
  onBack: () => void;
}

export function VariablesForm({ variables, onSubmit, onBack }: Props) {
  const defaults: Record<string, string | number> = {};
  for (const v of variables) if (v.default !== undefined) defaults[v.id] = v.default;
  const form = useForm<Record<string, string | number>>({ defaultValues: defaults });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <h2 className="text-2xl font-semibold">Fill in details</h2>
      {variables.map((v) => (
        <div key={v.id} className="space-y-1.5">
          <Label htmlFor={v.id}>
            {v.label}{v.required && <span className="text-destructive ml-0.5">*</span>}
          </Label>
          {v.type === 'text' && (
            <Input id={v.id} {...form.register(v.id, { required: v.required })} placeholder={v.placeholder} />
          )}
          {v.type === 'longtext' && (
            <Textarea id={v.id} rows={3} {...form.register(v.id, { required: v.required })} placeholder={v.placeholder} />
          )}
          {v.type === 'number' && (
            <Input id={v.id} type="number" {...form.register(v.id, { required: v.required, valueAsNumber: true })} placeholder={v.placeholder} />
          )}
          {v.type === 'select' && (
            <Select
              defaultValue={String(v.default ?? '')}
              onValueChange={(val) => form.setValue(v.id, val)}
            >
              <SelectTrigger><SelectValue placeholder={v.placeholder ?? 'Choose…'} /></SelectTrigger>
              <SelectContent>
                {(v.options ?? []).map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        </div>
      ))}
      <div className="flex justify-between">
        <Button type="button" variant="ghost" onClick={onBack}>Back</Button>
        <Button type="submit">Generate prompt →</Button>
      </div>
    </form>
  );
}
