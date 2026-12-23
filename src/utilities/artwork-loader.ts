import { readFile, readdir, stat } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { parseDocument } from 'yaml';
import { workColours } from './colour';
import { closeUp } from './close-up';
import { preview } from './deployment.mjs';

const techniques = ['huile', 'aquarelle', 'sanguine'] as const;
export const catalogueIdentifier = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
  error: ({ input }) => `Invalid catalogue identifier ${JSON.stringify(input)}. Use lowercase letters and digits separated by hyphens.`,
});
export const artworkMetadata = z.object({
  title: z.string().min(1),
  // What the image shows, for the visitors who cannot see it.
  description: z.string().min(1).optional(),
  title_english: z.string().min(1).optional(),
  description_english: z.string().min(1).optional(),
  // Centre of the close-up, as fractions of the image.
  detail: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]).optional(),
  technique: z.enum(techniques),
  series: catalogueIdentifier,
  size_cm: z.tuple([z.number().positive(), z.number().positive()]).nullable(),
  // Position of the work in the main gallery of its technique. For watercolours, the
  // position is in the gallery of the series.
  order: z.number().int().positive().optional(),
  // Keeps the work off every website.
  withheld: z.boolean().optional(),
});

export async function readCatalogue(root: string) {
  const repository = resolve(root, process.env.ARTWORK_CATALOGUE || '../oeuvres');
  const catalogue = join(repository, 'catalogue');
  const directory = await stat(catalogue).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
  });
  if (!directory?.isDirectory()) {
    throw new Error(`Catalogue directory not found: ${catalogue}. Set ARTWORK_CATALOGUE to the catalogue repository root.`);
  }
  const entries = await readdir(catalogue, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.yaml') && entry.parentPath !== catalogue)
    .map((entry) => join(entry.parentPath, entry.name));
  return { repository, files };
}

// Returns catalogue techniques by identifier. The artwork loader reports entries that cannot be
// read or parsed. Selection uses the basename even for entries without images, so two parsed
// files with the same basename cause an error that names both files.
export async function catalogueTechniques(files: string[]) {
  const techniques = new Map<string, string>();
  const filesByIdentifier = new Map<string, string>();
  for (const file of files) {
    let technique: unknown;
    try {
      const document = parseDocument(await readFile(file, 'utf8'));
      if (document.errors.length > 0) continue;
      const data: unknown = document.toJS();
      technique = typeof data === 'object' && data !== null && 'technique' in data
        ? data.technique
        : undefined;
    } catch {
      // The artwork loader reports entries that cannot be read or decoded.
      continue;
    }

    const identifier = basename(file, '.yaml');
    const previous = filesByIdentifier.get(identifier);
    if (previous !== undefined) {
      throw new Error(`Duplicate artwork slug: ${identifier} in both ${previous} and ${file}.`);
    }
    filesByIdentifier.set(identifier, file);
    if (typeof technique === 'string') techniques.set(identifier, technique);
  }
  return techniques;
}

async function isFile(path: string) {
  try {
    return (await stat(path)).isFile();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw error;
  }
}

async function findImage(directory: string, series: string, id: string) {
  for (const extension of ['avif', 'jpg']) {
    const path = join(directory, series, `${id}.${extension}`);
    if (await isFile(path)) return path;
  }
}

export function artworkLoader(): Loader {
  return {
    name: 'artwork-catalogue',
    async load({ config, logger, parseData, store }) {
      const root = fileURLToPath(config.root);
      const { repository, files } = await readCatalogue(root);
      const reviewImages = preview && import.meta.env.ARTWORK_REVIEW_ENABLED && process.env.ARTWORK_REVIEW_IMAGES
        ? resolve(root, process.env.ARTWORK_REVIEW_IMAGES)
        : undefined;
      const works = new Map<string, { data: Record<string, unknown>; filePath: string }>();

      for (const path of files) {
        try {
          const document = parseDocument(await readFile(path, 'utf8'));
          let documentData: unknown;
          try {
            if (document.errors.length > 0) throw document.errors[0];
            documentData = document.toJS();
          } catch (error) {
            if (document.get('valide') === true) throw error;
            logger.warn(`Skipping malformed draft ${path}: ${String(error)}`);
            continue;
          }

          const published = typeof documentData === 'object'
            && documentData !== null
            && 'valide' in documentData
            && documentData.valide === true;
          const entry = artworkMetadata.safeParse(documentData);
          const identifier = catalogueIdentifier.safeParse(basename(path, '.yaml'));
          if (!entry.success || !identifier.success) {
            const error = entry.error ?? identifier.error;
            if (published) throw error;
            logger.warn(`Skipping malformed or empty draft ${path}: ${error?.message}`);
            continue;
          }

          // For example, the image shows the address of a client.
          if (entry.data.withheld) {
            if (published) throw new Error('A withheld work cannot have valide: true.');
            continue;
          }

          const id = identifier.data;
          const { series } = entry.data;
          let source = published
            ? await findImage(join(repository, 'images'), series, id)
            : reviewImages && await findImage(reviewImages, series, id);
          if (!source && !published && preview) {
            const workingImage = join(repository, 'apercus', series, `${id}.avif`);
            if (await isFile(workingImage)) source = workingImage;
          }
          if (!source) {
            if (published) throw new Error(`Missing web source: expected images/${series}/${id}.avif or .jpg.`);
            continue;
          }

          if (works.has(id)) throw new Error(`Duplicate artwork slug: ${id}`);
          const filePath = relative(root, path);
          const image = relative(dirname(path), source);
          const colours = await workColours(source);
          const detail = entry.data.detail && await closeUp(source, entry.data.detail, join(root, '.astro/close-ups', `${id}.webp`));
          const data = await parseData({ id, filePath, data: {
            ...entry.data, image, colours, workingVersion: !published,
            detail: detail && relative(dirname(path), detail),
          } });
          works.set(id, { filePath, data });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          throw new Error(`Cannot load artwork file ${path}: ${message}`, { cause: error });
        }
      }

      // Each load replaces the collection, including after a review session.
      store.clear();
      for (const [id, work] of works) store.set({ id, ...work });
      logger.info(`Loaded ${works.size} works`);
    },
  };
}
