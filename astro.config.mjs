import { resolve } from 'node:path';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { searchForWorkspaceRoot } from 'vite';
import { base, site, sitePath } from './src/utilities/deployment.mjs';

const prefixMarkdownLinks = {
  name: 'prefix-website-links',
  link(node, context) {
    if (/^\/(?!\/)/.test(node.url)) context.setField(node, 'url', sitePath(node.url));
  },
};

export default defineConfig({
  site,
  base,
  integrations: [sitemap(), {
    name: 'allow-local-artwork',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        if (command !== 'dev') return;

        updateConfig({
          vite: {
            server: {
              fs: {
                allow: [
                  searchForWorkspaceRoot(process.cwd()),
                  resolve(process.env.ARTWORK_CATALOGUE || '../oeuvres'),
                  ...(process.env.ARTWORK_REVIEW_IMAGES ? [resolve(process.env.ARTWORK_REVIEW_IMAGES)] : []),
                ],
              },
            },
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
