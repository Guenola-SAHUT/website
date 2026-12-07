import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { artworkLoader, artworkMetadata, catalogueIdentifier } from './utilities/artwork-loader';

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
      cover: catalogueIdentifier.optional(),
    })).optional(),
    contactSubject: z.string().optional(),
  }),
});

const artwork = defineCollection({
  loader: artworkLoader(),
  schema: ({ image }) => artworkMetadata.extend({ image: image(), workingVersion: z.boolean() }),
});

export const collections = { pages, artwork };
