import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { DomUtils, parseDocument } from 'htmlparser2';
import { searchForWorkspaceRoot } from 'vite';
import { base, preview, site, sitePath } from './src/utilities/deployment.mjs';

const prefixMarkdownLinks = {
  name: 'prefix-website-links',
  link(node, context) {
    if (/^\/(?!\/)/.test(node.url)) context.setField(node, 'url', sitePath(node.url));
  },
};

function sitemapPath(url) {
  return new URL(url).pathname.replace(/\/$/, '') || '/';
}

const noIndexPaths = new Set();
const collectNoIndexPaths = {
  name: 'collect-noindex-paths',
  hooks: {
    'astro:build:done': async ({ dir, pages }) => {
      noIndexPaths.clear();
      for (const { pathname } of pages) {
        const path = pathname.replace(/^\/|\/$/g, '');
        const html = await readFile(new URL(`./${path || 'index'}.html`, dir), 'utf8');
        const document = parseDocument(html);
        const noIndex = DomUtils.getElementsByTagName('meta', document).some(({ attribs }) =>
          attribs.name?.toLowerCase() === 'robots'
          && attribs.content?.toLowerCase().split(/[\s,]+/).some((directive) =>
            directive === 'noindex' || directive === 'none'),
        );
        if (noIndex) {
          noIndexPaths.add(sitePath(`/${path}`));
        }
      }
    },
  },
};

async function sitemapLocations(file) {
  const document = parseDocument(await readFile(file, 'utf8'), { xmlMode: true });
  return DomUtils.getElementsByTagName('loc', document).map((node) => DomUtils.textContent(node).trim());
}

const validateSitemap = {
  name: 'validate-sitemap',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const sitemaps = await sitemapLocations(new URL('./sitemap-index.xml', dir));
      for (const sitemapUrl of sitemaps) {
        const urls = await sitemapLocations(new URL(`./${basename(new URL(sitemapUrl).pathname)}`, dir));
        for (const url of urls) {
          if (noIndexPaths.has(sitemapPath(url))) {
            throw new Error(`The sitemap contains a page with a noindex directive: ${url}`);
          }
        }
      }
    },
  },
};

export default defineConfig({
  site,
  base,
  trailingSlash: 'never',
  i18n: { locales: ['fr', 'en'], defaultLocale: 'fr' },
  build: { format: 'file' },
  // Keep this order: collectNoIndexPaths reads the robots directives of the rendered pages
  // before sitemap() filters them, and validateSitemap checks the written sitemap after it.
  integrations: [...(preview ? [] : [collectNoIndexPaths, sitemap({
    filter: (url) => !noIndexPaths.has(sitemapPath(url)),
    serialize: (entry) => ({ ...entry, url: new URL(entry.url).pathname === '/' ? entry.url : entry.url.replace(/\/$/, '') }),
  }), validateSitemap]), {
    name: 'allow-local-artwork',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        updateConfig({
          vite: {
            define: { 'import.meta.env.ARTWORK_REVIEW_ENABLED': JSON.stringify(command === 'dev') },
            server: command === 'dev' ? {
              fs: {
                allow: [
                  searchForWorkspaceRoot(process.cwd()),
                  resolve(process.env.ARTWORK_CATALOGUE || '../oeuvres'),
                  ...(process.env.ARTWORK_REVIEW_IMAGES ? [resolve(process.env.ARTWORK_REVIEW_IMAGES)] : []),
                ],
              },
            } : undefined,
          },
        });
      },
    },
  }],
  markdown: {
    processor: satteri({
      features: { smartPunctuation: false },
      mdastPlugins: [prefixMarkdownLinks],
    }),
  },
});
