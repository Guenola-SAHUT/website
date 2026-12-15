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
const identifierList = (key: string) => z.array(catalogueIdentifier).superRefine((identifiers, context) => {
  const seen = new Set<string>();
  for (const identifier of identifiers) {
    if (seen.has(identifier)) {
      context.addIssue({ code: 'custom', message: `Duplicate artwork identifier "${identifier}" for "${key}".` });
    }
    seen.add(identifier);
  }
});

const worksByTechnique = (prefix: string) => z.object({
  huile: identifierList(`${prefix}.huile`).optional(),
  aquarelle: identifierList(`${prefix}.aquarelle`).optional(),
  sanguine: identifierList(`${prefix}.sanguine`).optional(),
});

const selectedWorks = z.object({
  wall: identifierList('wall').optional(),
  walls: worksByTechnique('walls').optional(),
  planCardWorks: worksByTechnique('planCardWorks').optional(),
});

const pages = defineCollection({
  loader: {
    ...pageFiles,
    async load(context) {
      await pageFiles.load(context);
      // The home page reads "walls" and "planCardWorks" from the "accueil" entry: fail the
      // build when the page is absent, instead of building a site without a home page.
      if (!context.store.has('accueil')) {
        throw new Error('Missing home page src/content/pages/accueil.md: the home page reads "walls" and "planCardWorks" from it.');
      }
      const { files } = await readCatalogue(fileURLToPath(context.config.root));
      const identifiers = new Set(files.map((file) => basename(file, '.yaml')));
      const techniques = await catalogueTechniques(files);

      for (const { id, filePath, data } of context.store.values()) {
        const { wall, walls, planCardWorks } = selectedWorks.parse(data);
        const page = filePath ?? id;
        const [pageTechnique] = id.split('/');
        const selection = [
          ...(wall ?? []).map((identifier) => ({ key: 'wall', technique: pageTechnique, identifier })),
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
    seoTitle: z.string().optional(),
    heading: z.string().optional(),
    openerNote: z.string().optional(),
    description: z.string(),
    order: z.number().int(),
    galleryGroups: z.array(z.object({
      identifier: catalogueIdentifier,
      title: z.string(),
      series: z.array(catalogueIdentifier),
      cover: catalogueIdentifier.optional(),
    })).optional(),
    contactSubject: z.string().optional(),
    contactLabel: z.string().optional(),
  }),
});

const artwork = defineCollection({
  loader: artworkLoader(),
  schema: ({ image }) => artworkMetadata.extend({ image: image(), workingVersion: z.boolean() }),
});

export const collections = { pages, artwork };
