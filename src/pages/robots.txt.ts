import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';

export const GET: APIRoute = ({ site }) => {
  const siteBase = (site?.toString() ?? SITE_CONFIG.url).replace(/\/$/, '');
  const isPreviewBranch =
    (import.meta.env.CF_PAGES_BRANCH && import.meta.env.CF_PAGES_BRANCH !== 'master') ||
    import.meta.env.SITE_ENV === 'preview';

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
