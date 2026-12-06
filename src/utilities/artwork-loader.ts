import { readFile, readdir, stat } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

export const techniques = ['huile', 'aquarelle', 'sanguine'] as const;
export const catalogueIdentifier = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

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
    async load({ config, logger, parseData, store, watcher }) {
      const root = fileURLToPath(config.root);
      const repository = resolve(root, process.env.ARTWORK_CATALOGUE || '../oeuvres');
      const catalogue = join(repository, 'catalogue');
      const reviewImages = watcher && process.env.ARTWORK_REVIEW_IMAGES
        ? resolve(root, process.env.ARTWORK_REVIEW_IMAGES)
        : undefined;
      const files = await readdir(catalogue, { recursive: true, withFileTypes: true });
      const works = new Map<string, { data: Record<string, unknown>; filePath: string }>();

      for (const file of files) {
        if (!file.isFile() || !file.name.endsWith('.yaml') || file.parentPath === catalogue) continue;

        const path = join(file.parentPath, file.name);
        const entry = parse(await readFile(path, 'utf8'));
        if (entry.valide !== true && !reviewImages) continue;

        const id = catalogueIdentifier.parse(basename(file.name, '.yaml'));
        const series = catalogueIdentifier.parse(entry.series);
        const publishedImage = entry.valide === true
          ? await findImage(join(repository, 'images'), series, id)
          : undefined;
        const source = publishedImage ?? (reviewImages && await findImage(reviewImages, series, id));

        if (!source) {
          if (entry.valide === true) logger.warn(`Missing web source for ${series}/${id}`);
          continue;
        }

        if (works.has(id)) throw new Error(`Duplicate artwork slug: ${id} (${path})`);
        const filePath = relative(root, path);
        const image = relative(dirname(path), source);
        const data = await parseData({ id, filePath, data: { ...entry, image } });
        works.set(id, { filePath, data });
      }

      // Each load replaces the collection, including after a review session.
      store.clear();
      for (const [id, work] of works) store.set({ id, ...work });
      logger.info(`Loaded ${works.size} works`);
    },
  };
}
