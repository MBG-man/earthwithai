import type { APIRoute } from 'astro';
import { getPublishedArticles } from '../utils/articles';
import { formatDisplayDate } from '../utils/date';

export const GET: APIRoute = async () => {
  const articles = await getPublishedArticles();

  const index = articles.map((item) => ({
    title: item.entry.data.title,
    description: item.entry.data.description,
    url: item.url,
    category: item.category.data.name,
    categorySlug: item.category.id,
    tags: item.normalizedTags.map((t) => t.label),
    tagSlugs: item.normalizedTags.map((t) => t.slug),
    author: item.author.data.name,
    publishedAt: item.entry.data.publishedAt.toISOString(),
    formattedDate: formatDisplayDate(item.entry.data.publishedAt),
    readingTime: item.readingTime,
  }));

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
