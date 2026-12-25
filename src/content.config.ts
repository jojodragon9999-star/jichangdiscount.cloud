import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articleSchema = z.object({
  title: z.string(),
  seoTitle: z.string(),
  description: z.string(),
  canonicalPath: z.string(),
  grade: z.enum(['S++', 'S+', 'S', 'A', 'B', 'C']),
  topicLevel: z.number().int().min(1).max(4),
  primaryKeyword: z.string(),
  secondaryKeywords: z.array(z.string()),
  answerFirst: z.string(),
  publishedAt: z.string(),
  updatedAt: z.string(),
  evidenceIds: z.array(z.string()).default(['EV-20261225-V22']),
  faqs: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    )
    .default([]),
});

const pillars = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pillars' }),
  schema: articleSchema,
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: articleSchema,
});

export const collections = { pillars, guides };
