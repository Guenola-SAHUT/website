import { resolve } from 'node:path';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { searchForWorkspaceRoot } from 'vite';
import { base, preview, site, sitePath } from './src/utilities/deployment.mjs';

const prefixMarkdownLinks = {
  name: 'prefix-website-links',
  link(node, context) {
    if (/^\/(?!\/)/.test(node.url)) context.setField(node, 'url', sitePath(node.url));
  },
};

export default defineConfig({
  site,
  base,
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [...(preview ? [] : [sitemap({
    filter: (url) => new URL(url).pathname.replace(/\/$/, '') !== '/terms',
    serialize: (entry) => ({ ...entry, url: new URL(entry.url).pathname === '/' ? entry.url : entry.url.replace(/\/$/, '') }),
  })]), {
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
