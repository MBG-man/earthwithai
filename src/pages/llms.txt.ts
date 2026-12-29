import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';
import { getPublishedArticles } from '../utils/articles';

export const GET: APIRoute = async ({ site }) => {
  const siteBase = (site?.toString() ?? SITE_CONFIG.url).replace(/\/$/, '');
  const articles = await getPublishedArticles();

  const articleLinks = articles.map(
    ({ entry, url }) => `- [${entry.data.title}](${siteBase}${url}): ${entry.data.description}`
  );

  const body = [
    `# ${SITE_CONFIG.name}`,
    '',
    `> ${SITE_CONFIG.description}`,
    '',
    '## About',
    '',
    `- [About ${SITE_CONFIG.name}](${siteBase}/about/): Publication mission, editorial approach, and background.`,
    `- [Contact](${siteBase}/contact/): Contact the editorial team.`,
    `- [RSS feed](${siteBase}/rss.xml): Subscribe to new articles.`,
    `- [Sitemap](${siteBase}/sitemap-index.xml): Discover the public site URLs.`,
    '',
    '## Topics',
    '',
    `- [Artificial intelligence](${siteBase}/category/artificial-intelligence/): AI, machine learning, language models, agents, and safety.`,
    `- [Software development](${siteBase}/category/software-development/): Software engineering, architecture, and developer tools.`,
    `- [Cybersecurity](${siteBase}/category/cybersecurity/): Security concepts, practices, and analysis.`,
    `- [Technology](${siteBase}/category/technology/): Computing hardware, systems, and infrastructure.`,
    `- [Innovation](${siteBase}/category/innovation/): Emerging technologies and research.`,
    `- [Tutorials and guides](${siteBase}/category/tutorials-and-guides/): Practical step-by-step technical guides.`,
    '',
    '## Published articles',
    '',
    ...articleLinks,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
