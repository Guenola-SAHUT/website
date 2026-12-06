import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { artworkLoader, catalogueIdentifier, techniques } from './utilities/artwork-loader';

const pages = defineCollection({
  loader: glob({
    base: './src/content/pages',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    heading: z.string().optional(),
    description: z.string(),
    order: z.number().int(),
    galleryGroups: z.array(z.object({
      identifier: catalogueIdentifier,
      title: z.string(),
      series: z.array(catalogueIdentifier),
    })).optional(),
    courses: z.array(z.object({
      name: z.string(),
      description: z.string(),
    })).optional(),
  }),
});

const artwork = defineCollection({
  loader: artworkLoader(),
  schema: ({ image }) => z.object({
    title: z.string().min(1),
    technique: z.enum(techniques),
    series: catalogueIdentifier,
    size_cm: z.tuple([z.number().positive(), z.number().positive()]).nullable(),
    image: image(),
  }),
});

export const collections = { pages, artwork };
