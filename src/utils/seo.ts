import { SITE_CONFIG } from '../config/site';
import type { EnrichedArticle } from './articles';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function resolveCanonicalUrl(pathnameOrUrl: string, siteUrl = SITE_CONFIG.url): string {
  try {
    return new URL(pathnameOrUrl, siteUrl).toString();
  } catch {
    return `${siteUrl.replace(/\/$/, '')}${pathnameOrUrl.startsWith('/') ? pathnameOrUrl : `/${pathnameOrUrl}`}`;
  }
}

export function buildWebsiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_CONFIG.url}/#organization`,
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        description: SITE_CONFIG.description,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_CONFIG.url}/og-default.png`,
        },
        sameAs: Object.values(SITE_CONFIG.social).filter(Boolean),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_CONFIG.url}/#website`,
        url: SITE_CONFIG.url,
        name: SITE_CONFIG.name,
        inLanguage: SITE_CONFIG.language,
        publisher: { '@id': `${SITE_CONFIG.url}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_CONFIG.url}/search/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      ...(item.href ? { item: resolveCanonicalUrl(item.href) } : {}),
    })),
  };
}

export function buildArticleJsonLd(
  article: EnrichedArticle,
  imageUrl = '/og-default.png',
  canonicalOverride?: string
): Record<string, unknown> {
  const isTechnical = [
    'artificial-intelligence',
    'software-development',
    'cybersecurity',
    'tutorials-and-guides',
  ].includes(article.category.id);

  const canonical = resolveCanonicalUrl(canonicalOverride ?? article.url);

  return {
    '@context': 'https://schema.org',
    '@type': isTechnical ? 'TechArticle' : 'Article',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical,
    },
    headline: article.entry.data.title,
    description: article.entry.data.description,
    url: canonical,
    datePublished: article.entry.data.publishedAt.toISOString(),
    dateModified: (article.entry.data.updatedAt ?? article.entry.data.publishedAt).toISOString(),
    articleSection: article.category.data.name,
    keywords: article.normalizedTags.map((t) => t.label).join(', '),
    image: [resolveCanonicalUrl(imageUrl)],
    inLanguage: SITE_CONFIG.language,
    isAccessibleForFree: true,
    wordCount: article.entry.body?.split(/\s+/).filter(Boolean).length,
    author: {
      '@type': 'Person',
      name: article.author.data.name,
      jobTitle: article.author.data.role,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      logo: {
        '@type': 'ImageObject',
        url: resolveCanonicalUrl('/og-default.png'),
      },
    },
  };
}
