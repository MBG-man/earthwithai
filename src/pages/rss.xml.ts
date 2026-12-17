import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { EDITORIAL_CONFIG } from '../config/editorial';
import { SITE_CONFIG } from '../config/site';
import { getPublishedArticles } from '../utils/articles';

export const GET: APIRoute = async (context) => {
  const articles = await getPublishedArticles();

  return rss({
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    site: context.site ?? SITE_CONFIG.url,
    items: articles.slice(0, EDITORIAL_CONFIG.rssLimit).map((item) => ({
      title: item.entry.data.title,
      pubDate: item.entry.data.publishedAt,
      description: item.entry.data.description,
      link: item.url,
      categories: [item.category.data.name, ...item.normalizedTags.map((t) => t.label)],
      author: item.author.data.name,
    })),
    customData: `<language>${SITE_CONFIG.language}</language>`,
  });
};
