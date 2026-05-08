import { readdirSync, readFileSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { ImportPayloadSchema, type ImportPayload } from '@my-learning/shared';

export interface LoadedExample {
  id: string;
  meta: {
    id: string;
    title: string;
    description?: string;
    tags: string[];
    section_count: number;
    item_count: number;
  };
  payload: ImportPayload;
  rawJson: string;
}

export function loadExamples(dir: string): Map<string, LoadedExample> {
  const out = new Map<string, LoadedExample>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const raw = readFileSync(join(dir, file), 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    const result = ImportPayloadSchema.safeParse(parsed);
    if (!result.success) {
      const msgs = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
      throw new Error(`example ${file} failed schema validation: ${msgs}`);
    }
    const id = basename(file, '.json');
    const item_count = result.data.track.sections.reduce((s, sec) => s + sec.items.length, 0);
    out.set(id, {
      id,
      meta: {
        id,
        title: result.data.track.title,
        description: result.data.track.description,
        tags: result.data.track.tags ?? [],
        section_count: result.data.track.sections.length,
        item_count,
      },
      payload: result.data,
      rawJson: raw,
    });
  }
  return out;
}

export function examplesDir(): string {
  // Try ./examples (prod: /opt/my-learning/examples) then ../../examples (dev: monorepo root from server pkg)
  const tryPaths = [
    resolve(process.cwd(), 'examples'),
    resolve(process.cwd(), '../../examples'),
  ];
  for (const p of tryPaths) {
    try {
      readdirSync(p);
      return p;
    } catch { /* try next */ }
  }
  throw new Error('examples directory not found');
}
