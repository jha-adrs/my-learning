import { z } from 'zod';

export const IdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const FilenameParamSchema = z.object({ filename: z.string().min(1) });

export const StatusEnum = z.enum(['not_started', 'in_progress', 'completed']);
export type Status = z.infer<typeof StatusEnum>;

export const ImportRequestSchema = z.object({
  format: z.enum(['json', 'markdown']),
  payload: z.string().min(1).max(2_000_000),
});
export type ImportRequest = z.infer<typeof ImportRequestSchema>;

export const TrackPatchSchema = z.object({
  tags: z.array(z.string().min(1).max(40)).max(50).optional(),
});

export const ItemPatchSchema = z.object({
  status: StatusEnum,
});

export const TracksListQuerySchema = z.object({
  tag: z.string().optional(),
  status: StatusEnum.optional(),
  sort: z.enum(['recent', 'alpha', 'progress', 'newest']).default('recent'),
  q: z.string().max(200).optional(),
});

export const LogPostSchema = z.object({
  body: z.string().min(1).max(50_000),
  ts: z.string().datetime().optional(),
});

export const LogPatchSchema = z.object({
  body: z.string().min(1).max(50_000).optional(),
  ts: z.string().datetime().optional(),
});

export const LogQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const ExportQuerySchema = z.object({
  format: z.enum(['json', 'markdown']).default('json'),
});

export const TemplateRenderSchema = z.object({
  variables: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
});

export const LoginBodySchema = z.object({ password: z.string().min(1) });
