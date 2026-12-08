import { getCollection, type CollectionEntry } from 'astro:content';
import { preview } from './deployment.mjs';

export type Artwork = CollectionEntry<'artwork'>;
export type Technique = Artwork['data']['technique'];

export const techniqueNames: Record<Technique, string> = {
  huile: 'Huile',
  aquarelle: 'Aquarelle',
  sanguine: 'Sanguine',
};

const seriesNames: Record<string, string> = {
  interieurs: 'Intérieurs',
  'portraits-de-maison': 'Portraits de maison',
  'portraits-de-vie': 'Portraits de vie',
  'villes-et-paysages': 'Villes & paysages',
};

export function seriesName(identifier: string) {
  return seriesNames[identifier] ?? identifier.charAt(0).toUpperCase() + identifier.slice(1).replaceAll('-', ' ');
}

export function seriesPath(technique: Technique, series: string) {
  if (technique === series) return `/${technique}`;
  if (technique === 'huile') return `/huile/galerie/${series}`;
  return `/${technique}/${series}`;
}

export async function getArtwork() {
  const works = await getCollection('artwork');
  if (!preview) {
    const workingVersion = works.find((work) => work.data.workingVersion !== false);
    if (workingVersion) throw new Error(`Production requires a validated image for ${workingVersion.id}.`);
  }
  // Works with an `order` come first, in that order. The others follow, by title.
  return works.sort((first, second) =>
    (first.data.order ?? Infinity) - (second.data.order ?? Infinity)
    || first.data.title.localeCompare(second.data.title, 'fr'));
}

export function artworkAlt(work: Artwork) {
  return `${work.data.title}, ${techniqueNames[work.data.technique].toLowerCase()}`;
}

// Returns the first available work of the preferred list that matches, else the first work that matches.
export function pickWork(works: Artwork[], preferred: string[], matches: (work: Artwork) => boolean = () => true) {
  return preferred.map((id) => works.find((work) => work.id === id)).find((work) => work !== undefined && matches(work))
    ?? works.find(matches);
}

// Returns `count` works at most: the available works of the preferred list that match, in the
// list order, then the other works that match, in the order of the catalogue.
export function pickWorks(works: Artwork[], preferred: string[], count: number, matches: (work: Artwork) => boolean) {
  const chosen = preferred
    .map((id) => works.find((work) => work.id === id))
    .filter((work): work is Artwork => work !== undefined && matches(work));
  return [...chosen, ...works.filter((work) => matches(work) && !chosen.includes(work))].slice(0, count);
}
