import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { slugifyTag } from './utils/taxonomy';

const categories = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/categories' }),
  schema: z.object({
    name: z.string().min(2).max(50),
    description: z.string().min(20).max(240),
    seoTitle: z.string().min(10).max(80),
    seoDescription: z.string().min(40).max(170),
    order: z.number().int().min(1),
    icon: z.enum(['brain-circuit', 'code-2', 'shield-check', 'cpu', 'sparkles', 'book-open-check']),
  }),
});

const authors = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/authors' }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(2).max(80),
      role: z.string().min(2).max(80),
      bio: z.string().min(15).max(320),
      avatar: image().optional(),
      social: z
        .object({
          x: z.url().optional(),
          github: z.url().optional(),
          linkedin: z.url().optional(),
          website: z.url().optional(),
        })
        .default({}),
      isSampleProfile: z.boolean().default(false),
    }),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(10).max(120),
        description: z.string().min(30).max(200),
        slug: z
          .string()
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
          .optional(),
        category: reference('categories'),
        tags: z
          .array(z.string().trim().min(2).max(40))
          .min(1)
          .max(6)
          .refine(
            (tags) => tags.every((tag) => slugifyTag(tag).length >= 2),
            'Each tag must contain at least two alphanumeric characters.'
          )
          .refine(
            (tags) => new Set(tags.map(slugifyTag)).size === tags.length,
            'Tags must be unique after lowercase kebab-case normalization.'
          ),
        author: reference('authors'),
        publishedAt: z.coerce.date(),
        updatedAt: z.coerce.date().optional(),
        featured: z.boolean().default(false),
        featuredOrder: z.number().int().min(1).max(10).optional(),
        draft: z.boolean().default(false),
        coverImage: image().optional(),
        coverImageAlt: z.string().min(5).max(180).optional(),
        coverImageCaption: z.string().max(220).optional(),
        readingTime: z.number().int().positive().optional(),
        toc: z.boolean().default(true),
        seoTitle: z.string().max(75).optional(),
        canonicalUrl: z.url().optional(),
        noindex: z.boolean().default(false),
        isSample: z.boolean().default(false),
      })
      .refine((data) => !data.updatedAt || data.updatedAt >= data.publishedAt, {
        message: 'updatedAt must be on or after publishedAt',
        path: ['updatedAt'],
      })
      .refine((data) => !data.coverImage || Boolean(data.coverImageAlt), {
        message: 'coverImageAlt is required whenever coverImage is provided',
        path: ['coverImageAlt'],
      }),
});

export const collections = { categories, authors, articles };
