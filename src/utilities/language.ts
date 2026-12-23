import { sitePath } from './deployment.mjs';

// The site is in French, and in English under /en. The code names each page by its French path:
// `localPath` gives the address of the same page in the language of the visitor.
export type Language = 'fr' | 'en';

// The English word for each part of a French path. A part without an entry stays as it is.
const englishParts: Record<string, string> = {
  huile: 'oil',
  galerie: 'gallery',
  aquarelle: 'watercolour',
  'portraits-de-maison': 'house-portraits',
  'portraits-de-vie': 'life-portraits',
  'villes-et-paysages': 'towns-and-landscapes',
  stages: 'workshops',
  moi: 'about',
  commander: 'commission',
  'mentions-legales': 'legal-notice',
  confidentialite: 'privacy',
  interieurs: 'interiors',
  enfance: 'childhood',
  campagne: 'countryside',
  jardins: 'gardens',
  mer: 'sea',
  bateaux: 'boats',
  plages: 'beaches',
  voiliers: 'sailing-boats',
  sud: 'south',
  orientalisme: 'orientalism',
  maroc: 'morocco',
  atelier: 'studio',
};
const frenchParts = Object.fromEntries(Object.entries(englishParts).map(([french, english]) => [english, french]));

export function languageOf(locale: string | undefined): Language {
  return locale === 'en' ? 'en' : 'fr';
}

// The identifier of a work is the same in both languages: only the first part of its path changes.
export function translatePath(path: string, language: Language) {
  if (language === 'fr') return path;
  const [pathname, fragment] = path.split('#', 2);
  const [first, ...others] = pathname.split('/').filter(Boolean);
  const parts = first === 'oeuvres'
    ? ['works', ...others]
    : [first, ...others].filter(Boolean).map((part) => englishParts[part] ?? part);
  return `/${['en', ...parts].join('/')}${fragment ? `#${fragment}` : ''}`;
}

export function frenchPath(path: string) {
  const [language, first, ...others] = path.split('/').filter(Boolean);
  if (language !== 'en') return path;
  if (!first) return '/';
  return `/${(first === 'works' ? ['oeuvres', ...others] : [first, ...others].map((part) => frenchParts[part] ?? part)).join('/')}`;
}

export function localPath(path: string, language: Language) {
  return sitePath(translatePath(path, language));
}

// "1 000 €" in French, "€1,000" in English.
export function formatPrice(price: number, language: Language) {
  return language === 'fr'
    ? `${new Intl.NumberFormat('fr').format(price)}\u00a0€`
    : `€${new Intl.NumberFormat('en').format(price)}`;
}

export function formatSize([width, height]: [number, number], language: Language) {
  const format = new Intl.NumberFormat(language);
  return `${format.format(width)} x ${format.format(height)}\u00a0cm`;
}
