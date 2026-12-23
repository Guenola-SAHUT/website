import { getEntry, type CollectionEntry } from 'astro:content';
import type { Language } from './language';

export function pagePath(id: string) {
  if (id === 'accueil') return '/';
  return `/${id.replace(/\/index$/, '')}`;
}

// The lowest price of the price list of a Markdown page.
export function startingPrice(body: string | undefined) {
  const prices = [...(body ?? '').matchAll(/\s:\s(\d[\d\s]*)€ TTC$/gm)].map(([, price]) => Number(price.replaceAll(/\s/g, '')));
  return prices.length > 0 ? Math.min(...prices) : undefined;
}

// The text of a page in the language of the visitor. Each French page has an English page.
export async function pageText(page: CollectionEntry<'pages'>, language: Language) {
  if (language === 'fr') return page;
  const text = await getEntry('englishPages', page.id);
  if (!text) throw new Error(`Missing English page: src/content/english/${page.id}.md.`);
  return text;
}
