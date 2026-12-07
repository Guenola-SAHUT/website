const previewOrigin = 'https://guenola-sahut.github.io';
export const site = new URL(process.env.WEBSITE_ORIGIN || previewOrigin).origin;
export const preview = site === previewOrigin;
export const base = preview ? '/website' : '/';

export function sitePath(path) {
  return `${base.replace(/\/$/, '')}${path}`;
}
