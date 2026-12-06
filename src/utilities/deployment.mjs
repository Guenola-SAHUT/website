export const site = process.env.WEBSITE_ORIGIN || 'https://guenola-sahut.github.io';
export const base = process.env.WEBSITE_BASE || '/website';
export const preview = new URL(site).hostname.endsWith('.github.io');

export function sitePath(path) {
  return `${base.replace(/\/$/, '')}${path}`;
}
