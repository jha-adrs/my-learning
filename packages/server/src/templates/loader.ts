import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';

export const VariableSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: z.enum(['text', 'longtext', 'select', 'number']),
  placeholder: z.string().optional(),
  options: z.array(z.string()).optional(),
  default: z.union([z.string(), z.number()]).optional(),
  required: z.boolean().default(false),
});
export type Variable = z.infer<typeof VariableSchema>;

export const TemplateMetaSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  icon: z.string(),
  variables: z.array(VariableSchema),
});
export type TemplateMeta = z.infer<typeof TemplateMetaSchema>;

export interface LoadedTemplate { meta: TemplateMeta; body: string; }

export function loadTemplates(dir: string): Map<string, LoadedTemplate> {
  const out = new Map<string, LoadedTemplate>();
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    const raw = readFileSync(join(dir, file), 'utf-8');
    const { data, content } = matter(raw);
    const meta = TemplateMetaSchema.parse(data);
    out.set(meta.id, { meta, body: content });
  }
  return out;
}

export function templatesDir(): string {
  // Try ./prompt-templates, then ../../prompt-templates (monorepo from server dir)
  const tryPaths = [
    resolve(process.cwd(), 'prompt-templates'),
    resolve(process.cwd(), '../../prompt-templates'),
  ];
  for (const p of tryPaths) {
    try {
      readdirSync(p);
      return p;
    } catch { /* try next */ }
  }
  throw new Error('prompt-templates directory not found');
}
