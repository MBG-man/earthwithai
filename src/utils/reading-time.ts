import { EDITORIAL_CONFIG } from '../config/editorial';

/**
 * Computes deterministic reading time in minutes from raw Markdown/MDX body text.
 * Strips frontmatter, fenced code markers, JSX/MDX tags, and markdown punctuation.
 */
export function calculateReadingTime(rawBody: string | undefined): number {
  if (!rawBody) return 1;

  const cleaned = rawBody
    .replace(/```[\s\S]*?```/g, ' code ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`~>[\]()!|]/g, ' ')
    .trim();

  const words = cleaned ? cleaned.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / EDITORIAL_CONFIG.wordsPerMinute));
}
