export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  language: string;
  contact: {
    editorial: string;
    corrections: string;
    security: string;
    partnerships: string;
  };
  analytics: {
    gaMeasurementId: string | undefined;
  };
  newsletter: {
    title: string;
    description: string;
    cadence: string;
    /** Set PUBLIC_NEWSLETTER_ACTION_URL to /api/newsletter for the Brevo Pages Function. */
    actionUrl: string | null;
  };
  social: {
    x?: string;
    github?: string;
    linkedin?: string;
  };
}

export const SITE_CONFIG: SiteConfig = {
  name: 'EarthWithAI',
  tagline: 'Independent Reporting on AI, Software & Systems',
  description:
    'An independent global technology publication covering artificial intelligence, software development, cybersecurity, innovation, and practical engineering guides.',
  url: 'https://earthwithai.com',
  locale: 'en_US',
  language: 'en',
  contact: {
    editorial: 'editorial@earthwithai.com',
    corrections: 'corrections@earthwithai.com',
    security: 'security@earthwithai.com',
    partnerships: 'partnerships@earthwithai.com',
  },
  analytics: {
    gaMeasurementId: import.meta.env.PUBLIC_GA_MEASUREMENT_ID,
  },
  newsletter: {
    title: 'The Weekly Systems Brief',
    description:
      'Receive one curated digest of engineering essays, security analyses, and practical technical guides. Zero sponsored noise.',
    cadence: 'Published weekly on Thursdays.',
    actionUrl: import.meta.env.PUBLIC_NEWSLETTER_ACTION_URL?.trim() || null,
  },
  social: {
    github: 'https://github.com/earthwithai',
  },
};
