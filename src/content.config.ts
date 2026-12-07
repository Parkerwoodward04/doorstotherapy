import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { sectionIds } from './site.config';
import { imageKeys } from './data/images';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    // Shown in search results. Aim for 140 to 160 characters.
    description: z.string().max(170),
    section: z.enum(sectionIds as [string, ...string[]]),
    targetKeyword: z.string().optional(),
    published: z.coerce.date().optional(),
    updated: z.coerce.date(),
    // true = not ready. Drafts never appear on the live site.
    draft: z.boolean().default(true),
    // Medical guides need a clinical review before they can go live.
    medical: z.boolean().default(true),
    review: z
      .object({
        status: z.enum(['pending', 'reviewed']),
        reviewerId: z.string().optional(),
        date: z.coerce.date().optional(),
      })
      .default({ status: 'pending' }),
    // Optional: show the Serenity call to action after the guide, for this service
    // (must be listed in serenity.services in site.config.ts). Never "Spravato".
    serenityCta: z.string().optional(),
    // Stock photo for the top of the guide and its card (a key in src/data/images.ts).
    image: z.enum(imageKeys).optional(),
    // Two or three lines from the guide that work on their own as Instagram quote cards.
    quoteCards: z.array(z.string()).default([]),
    sources: z
      .array(z.object({ title: z.string(), url: z.string().url(), verified: z.boolean().default(false) }))
      .default([]),
  }),
});

export const collections = { guides };
