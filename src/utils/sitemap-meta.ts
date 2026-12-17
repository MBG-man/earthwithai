import fs from 'node:fs';
import path from 'node:path';
import { EDITORIAL_CONFIG } from '../config/editorial';
import { slugifyTag } from './taxonomy';

export interface SitemapMetadata {
  articleLastMod: Map<string, string>;
  excludedTagPaths: Set<string>;
  excludedArticlePaths: Set<string>;
}

function walkMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkMarkdownFiles(fullPath));
    } else if (/\.(md|mdx)$/i.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractFrontmatter(raw: string): string {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : '';
}

function readScalar(frontmatter: string, key: string): string | undefined {
  const regex = new RegExp(`^${key}:\\s*["']?([^"'\\r\\n]+)["']?\\s*$`, 'm');
  const match = frontmatter.match(regex);
  return match ? match[1].trim() : undefined;
}

function readTags(frontmatter: string): string[] {
  const blockMatch = frontmatter.match(/^tags:\s*\r?\n((?:\s+-\s+.*\r?\n?)*)/m);
  if (blockMatch) {
    return blockMatch[1]
      .split(/\r?\n/)
      .map((line) =>
        line
          .replace(/^\s+-\s+/, '')
          .replace(/^["']|["']$/g, '')
          .trim()
      )
      .filter(Boolean);
  }
  const inlineMatch = frontmatter.match(/^tags:\s*\[([^\]]*)\]/m);
  if (inlineMatch) {
    return inlineMatch[1]
      .split(',')
      .map((item) => item.replace(/^["'\s]+|["'\s]+$/g, ''))
      .filter(Boolean);
  }
  return [];
}

/**
 * Inspects article frontmatter at config load time so @astrojs/sitemap can attach
 * accurate <lastmod> timestamps and exclude noindex article/tag pages.
 */
export function loadSitemapMetadata(
  articlesDir = path.resolve('src/content/articles')
): SitemapMetadata {
  const files = walkMarkdownFiles(articlesDir);
  const articleLastMod = new Map<string, string>();
  const tagCounts = new Map<string, number>();
  const excludedArticlePaths = new Set<string>();

  for (const filePath of files) {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const fm = extractFrontmatter(raw);
    if (!fm) continue;

    const draftVal = readScalar(fm, 'draft');
    if (draftVal === 'true') continue;

    const noindexVal = readScalar(fm, 'noindex');
    const canonicalUrl = readScalar(fm, 'canonicalUrl');
    const explicitSlug = readScalar(fm, 'slug');
    const fileSlug = path.basename(filePath).replace(/\.(md|mdx)$/i, '');
    const slug = explicitSlug || fileSlug;

    if (noindexVal === 'true' || canonicalUrl) {
      excludedArticlePaths.add(`/articles/${slug}/`);
    }

    const updatedAt = readScalar(fm, 'updatedAt');
    const publishedAt = readScalar(fm, 'publishedAt');
    const lastModRaw = updatedAt ?? publishedAt;

    if (noindexVal !== 'true' && lastModRaw) {
      const parsed = new Date(lastModRaw);
      if (!Number.isNaN(parsed.getTime())) {
        articleLastMod.set(`/articles/${slug}/`, parsed.toISOString());
      }
    }

    for (const tag of readTags(fm)) {
      const tagSlug = slugifyTag(tag);
      if (tagSlug) {
        tagCounts.set(tagSlug, (tagCounts.get(tagSlug) ?? 0) + 1);
      }
    }
  }

  const excludedTagPaths = new Set<string>();
  for (const [tagSlug, count] of tagCounts.entries()) {
    if (count < EDITORIAL_CONFIG.minTagArticlesForIndex) {
      excludedTagPaths.add(`/tag/${tagSlug}/`);
    }
  }

  return { articleLastMod, excludedTagPaths, excludedArticlePaths };
}
