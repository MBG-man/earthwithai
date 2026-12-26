import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';

export const GET: APIRoute = ({ site }) => {
  const siteBase = (site?.toString() ?? SITE_CONFIG.url).replace(/\/$/, '');
  // Cloudflare Pages uses `master` as this site's production branch. Keep the
  // production domain indexable even if a stale SITE_ENV=preview variable is
  // still present in the Pages project settings.
  const isPreviewBranch =
    Boolean(import.meta.env.CF_PAGES_BRANCH) && import.meta.env.CF_PAGES_BRANCH !== 'master';

  const body = isPreviewBranch
    ? ['User-agent: *', 'Disallow: /'].join('\n')
    : [
        'User-agent: *',
        'Allow: /',
        'Disallow: /search/',
        `Sitemap: ${siteBase}/sitemap-index.xml`,
      ].join('\n');

  return new Response(`${body}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
