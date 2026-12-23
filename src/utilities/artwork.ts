import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { preview } from './deployment.mjs';
import type { Language } from './language';

export type Artwork = CollectionEntry<'artwork'>;
export type Technique = Artwork['data']['technique'];

export const techniqueNames: Record<Language, Record<Technique, string>> = {
  fr: { huile: 'Huile', aquarelle: 'Aquarelle', sanguine: 'Sanguine' },
  en: { huile: 'Oil painting', aquarelle: 'Watercolour', sanguine: 'Sanguine' },
};
export const techniquePlurals: Record<Language, Record<Technique, string>> = {
  fr: { huile: 'Huiles', aquarelle: 'Aquarelles', sanguine: 'Sanguines' },
  en: { huile: 'Oil paintings', aquarelle: 'Watercolours', sanguine: 'Sanguine portraits' },
};

// The names that differ from the identifier of the series.
const seriesNames: Record<Language, Record<string, string>> = {
  fr: {
    interieurs: 'Intérieurs',
    'portraits-de-maison': 'Portraits de maison',
    'portraits-de-vie': 'Portraits de vie',
    'villes-et-paysages': 'Villes & paysages',
  },
  en: {
    interieurs: 'Interiors',
    enfance: 'Childhood',
    campagne: 'Countryside',
    jardins: 'Gardens',
    mer: 'Sea',
    bateaux: 'Boats',
    plages: 'Beaches',
    voiliers: 'Sailing boats',
    sud: 'The South',
    orientalisme: 'Orientalism',
    maroc: 'Morocco',
    atelier: 'Studio',
    'portraits-de-maison': 'House portraits',
    'portraits-de-vie': 'Life portraits',
    'villes-et-paysages': 'Towns & landscapes',
  },
};

export function seriesName(identifier: string, language: Language) {
  return seriesNames[language][identifier] ?? identifier.charAt(0).toUpperCase() + identifier.slice(1).replaceAll('-', ' ');
}

// The title of a work. An English page falls back to the French title.
export function workTitle(work: Artwork, language: Language) {
  return (language === 'en' && work.data.title_english) || work.data.title;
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

export function artworkAlt(work: Artwork, language: Language) {
  const name = `${workTitle(work, language)}, ${techniqueNames[language][work.data.technique].toLowerCase()}`;
  const description = language === 'en' ? work.data.description_english : work.data.description;
  return description ? `${name}. ${description}` : name;
}

export function countLabel(works: Artwork[] | number, language: Language) {
  const number = typeof works === 'number' ? works : works.length;
  const [one, several] = language === 'fr' ? ['œuvre', 'œuvres'] : ['work', 'works'];
  return `${number} ${number > 1 ? several : one}`;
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

// The portraits of the same person as a child and later, when both works are available.
export async function portraitPairs() {
  const works = await getArtwork();
  const find = (id: string) => works.find((work) => work.id === id);
  const page = await getEntry('pages', 'sanguine');
  return (page?.data.pairs ?? []).flatMap(({ child, grown, year }) => {
    const [first, second] = [find(child), find(grown)];
    return first && second ? [{ child: first, grown: second, year }] : [];
  });
}

export interface Room {
  series: string[];
  hang?: string[];
  last?: string[];
}

// The works of a room of the gallery, in the order of its hang. A work that the hang of another
// room holds is in that room only.
export function roomWorks(works: Artwork[], room: Room, rooms: Room[]) {
  const listed = ({ hang = [], last = [] }: Room) => [...hang, ...last];
  const elsewhere = new Set(rooms.filter((other) => other !== room).flatMap(listed));
  const find = (ids: string[]) => ids.map((id) => works.find((work) => work.id === id)).filter((work) => work !== undefined);
  return [
    ...find(room.hang ?? []),
    ...works.filter((work) => room.series.includes(work.data.series) && !listed(room).includes(work.id) && !elsewhere.has(work.id)),
    ...find(room.last ?? []),
  ];
}
