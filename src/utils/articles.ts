import { getCollection, type CollectionEntry } from 'astro:content';
import { calculateReadingTime } from './reading-time';
import { formatTagLabel, slugifyTag } from './taxonomy';

export interface EnrichedArticle {
  entry: CollectionEntry<'articles'>;
  slug: string;
  url: string;
  category: CollectionEntry<'categories'>;
  author: CollectionEntry<'authors'>;
  readingTime: number;
  normalizedTags: Array<{ slug: string; label: string }>;
}

/**
 * Resolves permanent article URL slug, stripping any leading year folder prefix (e.g., "2026/").
 */
export function resolveArticleSlug(entry: CollectionEntry<'articles'>): string {
  if (entry.data.slug) return entry.data.slug;
  const segments = entry.id.split('/');
  const leaf = segments[segments.length - 1] ?? entry.id;
  return leaf.replace(/\.(md|mdx)$/i, '');
}

/**
 * Returns all published (non-draft) articles enriched with resolved category, author,
 * reading time, normalized tags, and canonical path, sorted newest first.
 */
export async function getPublishedArticles(): Promise<EnrichedArticle[]> {
  const now = new Date();
  const [rawArticles, categories, authors] = await Promise.all([
    getCollection('articles', ({ data }) => !data.draft && data.publishedAt <= now),
    getCollection('categories'),
    getCollection('authors'),
  ]);

  const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));
  const authorMap = new Map(authors.map((auth) => [auth.id, auth]));

  const enriched: EnrichedArticle[] = [];

  for (const entry of rawArticles) {
    const category = categoryMap.get(entry.data.category.id);
    const author = authorMap.get(entry.data.author.id);

    if (!category || !author) {
      throw new Error(
        `Article "${entry.id}" references missing category ("${entry.data.category.id}") or author ("${entry.data.author.id}").`
      );
    }

    const slug = resolveArticleSlug(entry);
    const readingTime = entry.data.readingTime ?? calculateReadingTime(entry.body);

    const seenTagSlugs = new Set<string>();
    const normalizedTags = entry.data.tags
      .map((rawTag) => ({
        slug: slugifyTag(rawTag),
        label: rawTag.includes('-') ? formatTagLabel(rawTag) : rawTag,
      }))
      .filter((tag) => {
        if (!tag.slug || seenTagSlugs.has(tag.slug)) return false;
        seenTagSlugs.add(tag.slug);
        return true;
      });

    enriched.push({
      entry,
      slug,
      url: `/articles/${slug}/`,
      category,
      author,
      readingTime,
      normalizedTags,
    });
  }

  const seenSlugs = new Set<string>();
  for (const article of enriched) {
    if (seenSlugs.has(article.slug)) {
      throw new Error(`Duplicate published article slug: "${article.slug}".`);
    }
    seenSlugs.add(article.slug);
  }

  return enriched.sort(
    (a, b) => b.entry.data.publishedAt.getTime() - a.entry.data.publishedAt.getTime()
  );
}

export async function getOrderedCategories(): Promise<CollectionEntry<'categories'>[]> {
  const categories = await getCollection('categories');
  return categories.sort((a, b) => a.data.order - b.data.order);
}

export function getFeaturedArticles(articles: EnrichedArticle[]): EnrichedArticle[] {
  return articles
    .filter((item) => item.entry.data.featured)
    .sort((a, b) => {
      const orderA = a.entry.data.featuredOrder ?? 99;
      const orderB = b.entry.data.featuredOrder ?? 99;
      if (orderA !== orderB) return orderA - orderB;
      return b.entry.data.publishedAt.getTime() - a.entry.data.publishedAt.getTime();
    });
}

export function getRelatedArticles(
  current: EnrichedArticle,
  allArticles: EnrichedArticle[],
  limit = 3
): EnrichedArticle[] {
  const currentTagSet = new Set(current.normalizedTags.map((t) => t.slug));

  return allArticles
    .filter((candidate) => candidate.slug !== current.slug)
    .map((candidate) => {
      let score = candidate.category.id === current.category.id ? 2 : 0;
      for (const tag of candidate.normalizedTags) {
        if (currentTagSet.has(tag.slug)) score += 3;
      }
      return { candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        b.candidate.entry.data.publishedAt.getTime() - a.candidate.entry.data.publishedAt.getTime()
      );
    })
    .slice(0, limit)
    .map((item) => item.candidate);
}

export interface TagSummary {
  slug: string;
  label: string;
  count: number;
  articles: EnrichedArticle[];
}

export function collectAllTags(articles: EnrichedArticle[]): TagSummary[] {
  const map = new Map<string, TagSummary>();

  for (const article of articles) {
    for (const tag of article.normalizedTags) {
      const existing = map.get(tag.slug);
      if (existing) {
        existing.count += 1;
        existing.articles.push(article);
      } else {
        map.set(tag.slug, {
          slug: tag.slug,
          label: tag.label,
          count: 1,
          articles: [article],
        });
      }
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
}
