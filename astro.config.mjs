import { URL } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadSitemapMetadata } from './src/utils/sitemap-meta';

const { articleLastMod, excludedTagPaths, excludedArticlePaths } = loadSitemapMetadata();

export default defineConfig({
  site: 'https://earthwithai.com',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        if (
          pathname === '/404/' ||
          pathname === '/404.html' ||
          pathname === '/search/'
        ) {
          return false;
        }
        return !excludedTagPaths.has(pathname) && !excludedArticlePaths.has(pathname);
      },
      serialize: (item) => {
        const pathname = new URL(item.url).pathname;
        const lastmod = articleLastMod.get(pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: false,
    },
  },
});
