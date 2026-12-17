export const EDITORIAL_CONFIG = {
  /** Words per minute used for deterministic reading-time estimation */
  wordsPerMinute: 225,
  /** Articles per page on category and tag archives */
  archivePageSize: 9,
  /** Number of articles shown in homepage Latest Dispatches */
  homepageLatestCount: 6,
  /** Number of secondary briefings next to lead hero */
  homepageBriefingCount: 3,
  /** Minimum published articles for a tag archive to be indexed by search engines */
  minTagArticlesForIndex: 2,
  /** Number of items in RSS feed */
  rssLimit: 50,
} as const;
