import { getCollection, type CollectionEntry } from 'astro:content';

export type Artwork = CollectionEntry<'artwork'>;
export type Technique = Artwork['data']['technique'];

export const techniqueNames: Record<Technique, string> = {
  huile: 'Huile',
  aquarelle: 'Aquarelle',
  sanguine: 'Sanguine',
};

const seriesNames: Record<string, string> = {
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
  return works.sort((first, second) => first.data.title.localeCompare(second.data.title, 'fr'));
}

export function artworkAlt(work: Artwork) {
  return `${work.data.title}, ${techniqueNames[work.data.technique].toLowerCase()}`;
}
