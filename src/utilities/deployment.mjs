const projectOrigin = 'https://guenola-sahut.github.io';
const productionOrigin = 'https://www.guenola-sahut.fr';
export const site = new URL(process.env.WEBSITE_ORIGIN || projectOrigin).origin;
// Every origin other than the production origin is a preview: no indexing, no sitemap, no statistics.
// This includes the test domain test.guenola-sahut.fr.
export const preview = site !== productionOrigin;
// GitHub Pages serves the project address under /website and a custom domain at the root.
export const base = site === projectOrigin ? '/website' : '/';
export const umamiScriptUrl = 'https://s.guenola-sahut.fr/script.js';
export const umamiWebsiteId = '147bd6a2-0416-4d72-8069-70b7416a0bf9';
export const umamiDomain = new URL(site).hostname;

export function sitePath(path) {
  return `${base.replace(/\/$/, '')}${path}`;
}
