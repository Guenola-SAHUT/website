import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { artworkLoader, artworkMetadata, catalogueIdentifier, readCatalogue } from './utilities/artwork-loader';

const pageFiles = glob({
  base: './src/content/pages',
  pattern: '**/*.md',
  generateId: ({ entry }) => entry.replace(/\.md$/, ''),
});

const worksByTechnique = z.object({
  huile: z.array(catalogueIdentifier).optional(),
  aquarelle: z.array(catalogueIdentifier).optional(),
  sanguine: z.array(catalogueIdentifier).optional(),
});

const selectedWorks = z.object({
  wall: z.array(catalogueIdentifier).optional(),
  walls: worksByTechnique.optional(),
  planCardWorks: worksByTechnique.optional(),
});

const pages = defineCollection({
  loader: {
    ...pageFiles,
    async load(context) {
      await pageFiles.load(context);
      const { files } = await readCatalogue(fileURLToPath(context.config.root));
      const identifiers = new Set(files.map((file) => basename(file, '.yaml')));

      for (const { id, filePath, data } of context.store.values()) {
        const { wall, walls, planCardWorks } = selectedWorks.parse(data);
        const selection = [
          ...(wall ?? []),
          ...Object.values(walls ?? {}).flat(),
          ...Object.values(planCardWorks ?? {}).flat(),
        ];
        for (const identifier of selection) {
          if (identifier !== undefined && !identifiers.has(identifier)) {
            throw new Error(`Unknown artwork identifier "${identifier}" in ${filePath ?? id}.`);
          }
        }
      }
    },
  },
  schema: selectedWorks.extend({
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
