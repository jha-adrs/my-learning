import { z } from 'zod';

export const ItemTypeSchema = z.enum(['task', 'resource', 'milestone', 'note']);
export type ItemType = z.infer<typeof ItemTypeSchema>;

const ItemLinkSchema = z.object({
  url: z.string().url().max(2000),
  title: z.string().max(300).optional(),
});

const RawItemSchema = z.object({
  title: z.string().trim().min(1).max(300),
  type: ItemTypeSchema.optional(),
  notes: z.string().max(50_000).optional(),
  url: z.string().url().max(2000).optional(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  links: z.array(ItemLinkSchema).max(50).optional(),
});

export const ItemSchema = RawItemSchema.refine(
  (i) => i.type !== 'resource' || (typeof i.url === 'string' && i.url.length > 0),
  { message: "items with type='resource' require a url", path: ['url'] },
);
export type Item = z.infer<typeof ItemSchema>;

export const SectionSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(50_000).optional(),
  items: z.array(ItemSchema).max(500),
});
export type Section = z.infer<typeof SectionSchema>;

export const TrackSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(50_000).optional(),
  tags: z.array(z.string().min(1).max(40)).max(50).transform((arr) => arr.map((t) => t.toLowerCase())).default([]),
  sections: z.array(SectionSchema).min(1).max(100),
});
export type TrackInput = z.infer<typeof TrackSchema>;

export const ImportPayloadSchema = z.object({
  schema_version: z.literal('1'),
  track: TrackSchema,
});
export type ImportPayload = z.infer<typeof ImportPayloadSchema>;
