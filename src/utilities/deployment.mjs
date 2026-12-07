const previewOrigin = 'https://guenola-sahut.github.io';
export const site = new URL(process.env.WEBSITE_ORIGIN || previewOrigin).origin;
export const preview = site === previewOrigin;
export const base = preview ? '/website' : '/';
export const umamiScriptUrl = 'https://s.guenola-sahut.fr/script.js';
export const umamiWebsiteId = '147bd6a2-0416-4d72-8069-70b7416a0bf9';
export const umamiDomain = new URL(site).hostname;

export function sitePath(path) {
  return `${base.replace(/\/$/, '')}${path}`;
}
