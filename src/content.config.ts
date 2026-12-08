import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { artworkLoader, artworkMetadata, catalogueIdentifier, catalogueTechniques, readCatalogue } from './utilities/artwork-loader';

const pageFiles = glob({
  base: './src/content/pages',
  pattern: '**/*.md',
  generateId: ({ entry }) => entry.replace(/\.md$/, ''),
});

// A list of catalogue identifiers, without duplicates. Astro reports the entry of the page in
// the error, and the key of the list is the path of the issue.
const identifierList = z.array(catalogueIdentifier).superRefine((identifiers, context) => {
  const seen = new Set<string>();
  for (const identifier of identifiers) {
    if (seen.has(identifier)) {
      context.addIssue({ code: 'custom', message: `Duplicate artwork identifier "${identifier}" in the same list.` });
    }
    seen.add(identifier);
  }
});

const worksByTechnique = z.object({
  huile: identifierList.optional(),
  aquarelle: identifierList.optional(),
  sanguine: identifierList.optional(),
});

const selectedWorks = z.object({
  wall: identifierList.optional(),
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
      const techniques = await catalogueTechniques(files);

      for (const { id, filePath, data } of context.store.values()) {
        const { wall, walls, planCardWorks } = selectedWorks.parse(data);
        const page = filePath ?? id;
        // The `wall` key is the oil wall of the page `/huile`.
        const selection = [
          ...(wall ?? []).map((identifier) => ({ key: 'wall', technique: 'huile', identifier })),
          ...Object.entries(walls ?? {}).flatMap(([technique, list]) =>
            (list ?? []).map((identifier) => ({ key: `walls.${technique}`, technique, identifier }))),
          ...Object.entries(planCardWorks ?? {}).flatMap(([technique, list]) =>
            (list ?? []).map((identifier) => ({ key: `planCardWorks.${technique}`, technique, identifier }))),
        ];
        for (const { key, technique, identifier } of selection) {
          if (!identifiers.has(identifier)) {
            throw new Error(`Unknown artwork identifier "${identifier}" for "${key}" in ${page}.`);
          }
          const catalogueTechnique = techniques.get(identifier);
          if (catalogueTechnique !== undefined && catalogueTechnique !== technique) {
            throw new Error(`Artwork identifier "${identifier}" for "${key}" in ${page} has technique "${catalogueTechnique}", expected "${technique}".`);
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
