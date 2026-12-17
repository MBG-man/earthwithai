export interface NavLink {
  label: string;
  href: string;
  shortLabel?: string;
  description?: string;
}

export const PRIMARY_CATEGORY_NAV: NavLink[] = [
  {
    label: 'Artificial Intelligence',
    shortLabel: 'AI',
    href: '/category/artificial-intelligence/',
    description: 'LLMs, agent architectures, inference & safety',
  },
  {
    label: 'Software Development',
    shortLabel: 'Software Dev',
    href: '/category/software-development/',
    description: 'Architecture, languages, tooling & reliability',
  },
  {
    label: 'Cybersecurity',
    shortLabel: 'Cybersecurity',
    href: '/category/cybersecurity/',
    description: 'AppSec, cloud security & threat engineering',
  },
  {
    label: 'Technology',
    shortLabel: 'Technology',
    href: '/category/technology/',
    description: 'Hardware, cloud infrastructure & silicon',
  },
  {
    label: 'Innovation',
    shortLabel: 'Innovation',
    href: '/category/innovation/',
    description: 'Emerging compute, photonics & R&D frontiers',
  },
  {
    label: 'Tutorials and Guides',
    shortLabel: 'Tutorials',
    href: '/category/tutorials-and-guides/',
    description: 'Step-by-step engineering playbooks & recipes',
  },
];

export const PUBLICATION_NAV: NavLink[] = [
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
  { label: 'Search Archive', href: '/search/' },
  { label: 'RSS Feed', href: '/rss.xml' },
];

export const LEGAL_NAV: NavLink[] = [
  { label: 'Privacy Policy', href: '/privacy-policy/' },
  { label: 'Terms of Service', href: '/terms-of-service/' },
];
