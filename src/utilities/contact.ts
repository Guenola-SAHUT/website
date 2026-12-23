import type { Language } from './language.ts';

export const contactEmail = 'guenola@guenola-sahut.fr';
export const contactTelephone = '06 79 64 48 80';
export const internationalTelephone = '+33 6 79 64 48 80';
export const contactTelephoneLink = 'tel:+33679644880';
export const instagram = 'https://www.instagram.com/guenolasahut/';
export const pinterest = 'https://www.pinterest.fr/guenolasahut/';

// The questions of a commission. The message opens in the mail application of the visitor,
// who can attach photographs.
const commissionQuestions = {
  fr: ['Format souhaité', 'Pour quelle date', 'Ce que j’aimerais voir dans l’œuvre', 'Ville de livraison', 'Photos jointes'],
  en: ['Size', 'Date needed', 'What I would like to see in the work', 'Town of delivery', 'Photographs attached'],
};
export const messageQuestions: Record<string, Record<Language, string[]>> = {
  'portraits-de-maison': commissionQuestions,
  'portraits-de-vie': commissionQuestions,
  'villes-et-paysages': commissionQuestions,
  sanguine: {
    fr: ['Prénom et âge de l’enfant', 'Format souhaité', 'Pour quelle date', 'Ville de livraison', 'Photos jointes'],
    en: ['First name and age of the child', 'Size', 'Date needed', 'Town of delivery', 'Photographs attached'],
  },
};

// Message about a painting. The address of its page tells the artist which one it is.
export function paintingLink(title: string, address: string, language: Language) {
  const [subject, body] = language === 'fr'
    ? [`Prix et disponibilité : « ${title} »`, `Bonjour Guénola,\n\nVotre tableau « ${title} » me plaît. Est-il encore disponible, et quel est son prix ?\n\n${address}\n\n`]
    : [`Price and availability: “${title}”`, `Hello Guénola,\n\nI like your painting “${title}”. Is it still available, and what is its price?\n\n${address}\n\n`];
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replaceAll('\n', '\r\n'))}`;
}

// Address of a new message. The questions give the visitor a start.
export function emailLink(subject: string, questions: string[] = [], language: Language = 'fr') {
  const [greeting, colon] = language === 'fr' ? ['Bonjour Guénola,', ' : '] : ['Hello Guénola,', ': '];
  const body = questions.length > 0
    ? `&body=${encodeURIComponent([greeting, '', ...questions.map((question) => `${question}${colon}`), '', ''].join('\r\n'))}`
    : '';
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}${body}`;
}
