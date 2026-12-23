import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { colourFamilies } from './utilities/colour';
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

const selectedWorks = z.object({
  // Works of the first wall of the page.
  wall: identifierList('wall').optional(),
  // Oil paintings of the stripes of the home page. The first one opens the page.
  stripes: identifierList('stripes').optional(),
  // Work of the opening of the page. The page takes its colour.
  opener: catalogueIdentifier.optional(),
});

const galleryGroups = z.array(z.object({
  identifier: catalogueIdentifier,
  title: z.string(),
  series: z.array(catalogueIdentifier),
  // Work of the card of the group. The room of the group takes its colour.
  cover: catalogueIdentifier.optional(),
  // Works that close the room, for example the boards on white paper.
  last: identifierList('last').optional(),
}));

const pages = defineCollection({
  loader: {
    ...pageFiles,
    async load(context) {
      await pageFiles.load(context);
      // The home page reads "stripes" and "wall" from the "accueil" entry: fail the
      // build when the page is absent, instead of building a site without a home page.
      if (!context.store.has('accueil')) {
        throw new Error('Missing home page src/content/pages/accueil.md: the home page reads "stripes" and "wall" from it.');
      }
      const { files } = await readCatalogue(fileURLToPath(context.config.root));
      const identifiers = new Set(files.map((file) => basename(file, '.yaml')));
      const techniques = await catalogueTechniques(files);

      for (const { id, filePath, data } of context.store.values()) {
        const { wall, stripes, opener } = selectedWorks.parse(data);
        const page = filePath ?? id;
        // The cover and the last works of a room are works of this room. The directory of a work is its series.
        for (const { cover, last = [], series } of galleryGroups.parse(data.galleryGroups ?? [])) {
          for (const [key, identifier] of [...(cover ? [['cover', cover]] : []), ...last.map((identifier) => ['last', identifier])]) {
            if (!files.some((file) => basename(file, '.yaml') === identifier && series.includes(basename(dirname(file))))) {
              throw new Error(`Unknown artwork identifier "${identifier}" for "${key}" in ${page}: expected a work of the series ${series.join(', ')}.`);
            }
          }
        }
        // The home page shows oil paintings.
        const technique = id === 'accueil' ? 'huile' : id.split('/')[0];
        const selection = [
          ...(wall ?? []).map((identifier) => ({ key: 'wall', identifier })),
          ...(stripes ?? []).map((identifier) => ({ key: 'stripes', identifier })),
          ...(opener ? [{ key: 'opener', identifier: opener }] : []),
        ];
        for (const { key, identifier } of selection) {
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
    description: z.string(),
    order: z.number().int(),
    galleryGroups: galleryGroups.optional(),
    contactSubject: z.string().optional(),
  }),
});

// The English text of each page of src/content/pages, under the same name. The works, the prices
// and the order of the pages come from the French page.
const englishPages = defineCollection({
  loader: glob({
    base: './src/content/english',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.strictObject({
    title: z.string(),
    seoTitle: z.string().optional(),
    heading: z.string(),
    description: z.string(),
    contactSubject: z.string().optional(),
  }),
});

const artwork = defineCollection({
  loader: artworkLoader(),
  schema: ({ image }) => artworkMetadata.extend({
    image: image(),
    workingVersion: z.boolean(),
    colours: z.object({
      accent: z.string(),
      wall: z.string(),
      wash: z.string(),
      families: z.array(z.enum(colourFamilies)),
    }),
  }),
});

export const collections = { pages, englishPages, artwork };
