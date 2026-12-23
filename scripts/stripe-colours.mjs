// Prints the liveliest colour of each work of the home stripes, for scripts/make-brand-images.sh.
// ARTWORK_CATALOGUE is the oeuvres repository, with the images of its `apercus` branch for the works that are not validated.
import { readFile, readdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { parse } from 'yaml';
import { workColours } from '../src/utilities/colour.ts';

// A validated work is in `images`, the other works are in `apercus`.
const catalogue = process.env.ARTWORK_CATALOGUE ?? '../oeuvres';
const files = (await Promise.all(['images', 'apercus'].map(async (name) => {
  const directory = join(catalogue, name);
  return (await readdir(directory, { recursive: true }).catch(() => [])).map((file) => join(directory, file));
}))).flat();
const page = await readFile(new URL('../src/content/pages/accueil.md', import.meta.url), 'utf8');
for (const work of parse(page.split('---')[1]).stripes) {
  const file = files.find((name) => [`${work}.avif`, `${work}.jpg`].includes(basename(name)));
  if (!file) throw new Error(`No image for ${work} in ${catalogue}.`);
  console.log((await workColours(file)).accent);
}
