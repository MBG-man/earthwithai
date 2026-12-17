export function slugifyTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatTagLabel(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => {
      if (part === 'ai' || part === 'llm' || part === 'seo' || part === 'ci' || part === 'cd') {
        return part.toUpperCase();
      }
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(' ');
}
