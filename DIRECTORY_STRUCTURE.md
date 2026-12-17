# Directory Structure & Routing Map

## 1. Repository Tree

The repository is structured for strict separation of concerns between **editorial content**, **typed configuration**, **reusable UI primitives**, **layouts**, and **file-based Astro routes**.

```text
earthwithai/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── article-pitch.md             # Editorial pitch template for contributors
│   │   └── bug-report.md                # Site/UI bug report template
│   ├── PULL_REQUEST_TEMPLATE.md         # Editorial & code PR checklist
│   └── workflows/
│       └── ci.yml                       # GitHub Actions: typecheck, build, Pagefind, link check
│
├── public/                              # Static files copied verbatim to dist/ (NO article images here)
│   ├── _headers                         # Cloudflare Pages HTTP caching & security headers
│   ├── _redirects                       # Cloudflare Pages 301 redirect rules
│   ├── favicon.svg                      # Vector favicon
│   ├── apple-touch-icon.png             # 180x180 touch icon
│   ├── site.webmanifest                 # Minimal PWA/browser metadata
│   └── og-default.png                   # Fallback Open Graph image (1200x630)
│
├── src/
│   ├── assets/                          # Build-time optimized assets processed by astro:assets (Sharp)
│   │   ├── images/
│   │   │   ├── articles/                # Co-located or year-bucketed cover/inline images
│   │   │   │   └── 2026/
│   │   │   └── authors/                 # Author avatar portraits
│   │   └── brand/
│   │       └── logo.svg                 # Editorial brand mark
│   │
│   ├── config/
│   │   ├── site.ts                      # Site title, tagline, canonical domain, social links, GA4 config
│   │   ├── navigation.ts                # Header primary nav, category shortcuts, footer link groups
│   │   └── editorial.ts                 # Pagination page sizes, featured limits, reading-time WPM
│   │
│   ├── content/                         # Astro Content Collections (Source of Truth)
│   │   ├── articles/                    # Markdown & MDX articles organized by year for scale
│   │   │   └── 2026/
│   │   │       └── example-article.mdx
│   │   ├── authors/                     # Author profiles (JSON)
│   │   │   └── editorial-team.json
│   │   └── categories/                  # 6 canonical category definitions (JSON)
│   │       ├── artificial-intelligence.json
│   │       ├── software-development.json
│   │       ├── cybersecurity.json
│   │       ├── technology.json
│   │       ├── innovation.json
│   │       └── tutorials-and-guides.json
│   │
│   ├── content.config.ts                # Astro 5 Content Layer API: glob loaders & Zod schemas
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── BaseHead.astro           # Charset, viewport, fonts, favicons, theme init script
│   │   │   ├── SeoHead.astro            # Title, meta description, canonical, OG, Twitter, JSON-LD
│   │   │   ├── Analytics.astro          # Deferred production-only GA4 loader
│   │   │   ├── Header.astro             # Sticky top nav, category bar, search trigger, theme toggle
│   │   │   ├── Footer.astro             # Multi-column footer, RSS link, legal links, copyright
│   │   │   ├── MobileMenu.astro         # Accessible slide-over / disclosure mobile navigation
│   │   │   ├── ThemeToggle.astro        # Light/dark toggle (~0.4 KB inline script)
│   │   │   ├── Breadcrumbs.astro        # Visual breadcrumbs + BreadcrumbList JSON-LD hook
│   │   │   └── Pagination.astro         # Accessible Prev/Next + numbered page links
│   │   │
│   │   ├── editorial/
│   │   │   ├── ArticleCard.astro        # Standard feed card (image, category badge, meta, excerpt)
│   │   │   ├── FeaturedHero.astro       # Homepage lead story hero + secondary featured grid
│   │   │   ├── CategoryBadge.astro      # Linked pill badge styled per category token
│   │   │   ├── TagList.astro            # Linked tag chips for article footer & archives
│   │   │   ├── AuthorByline.astro       # Avatar, author name/role, published & updated dates
│   │   │   ├── TableOfContents.astro    # Collapsible/sticky H2-H3 outline built from headings
│   │   │   ├── RelatedArticles.astro    # Deterministic tag/category-matched recommendations
│   │   │   ├── ShareLinks.astro         # Zero-tracking native share links (X, LinkedIn, Copy URL)
│   │   │   └── CategorySection.astro    # Homepage curated section per category
│   │   │
│   │   └── mdx/                         # Custom components available inside .mdx articles
│   │       ├── Callout.astro            # Note, Tip, Warning, Security Alert blocks
│   │       ├── Figure.astro             # Optimized image + figcaption + credit
│   │       ├── CodeTabs.astro           # Pure-CSS/minimal-JS multi-language code switcher
│   │       └── KeyTakeaways.astro       # Executive summary box at top of long-form articles
│   │
│   ├── layouts/
│   │   ├── BaseLayout.astro             # HTML shell: BaseHead + SeoHead + Header + main + Footer
│   │   ├── ArticleLayout.astro          # Article header, cover, TOC sidebar, prose body, related
│   │   ├── ArchiveLayout.astro          # Category/Tag archive header, article grid, pagination
│   │   └── StaticPageLayout.astro       # Clean narrow prose layout for About, Contact, Legal pages
│   │
│   ├── pages/                           # File-based Astro Routing
│   │   ├── index.astro                  # / (Homepage)
│   │   ├── articles/
│   │   │   └── [...slug].astro          # /articles/<slug>/ (Article detail page)
│   │   ├── category/
│   │   │   └── [category]/
│   │   │       └── [...page].astro      # /category/<slug>/ and /category/<slug>/2/
│   │   ├── tag/
│   │   │   └── [tag]/
│   │   │       └── [...page].astro      # /tag/<slug>/ and /tag/<slug>/2/
│   │   ├── search.astro                 # /search/ (Pagefind UI)
│   │   ├── about.astro                  # /about/
│   │   ├── contact.astro                # /contact/
│   │   ├── privacy-policy.astro         # /privacy-policy/
│   │   ├── terms-of-service.astro       # /terms-of-service/
│   │   ├── 404.astro                    # /404.html
│   │   ├── rss.xml.ts                   # /rss.xml (RSS 2.0 feed)
│   │   └── robots.txt.ts                # /robots.txt (Environment-aware indexing directive)
│   │
│   ├── styles/
│   │   └── global.css                   # Tailwind v4 @import, @theme tokens, typography prose styles
│   │
│   └── utils/
│       ├── articles.ts                  # Query published articles, sort, filter featured, exclude drafts
│       ├── taxonomy.ts                  # Normalize tag slugs, aggregate tag counts, related scoring
│       ├── reading-time.ts              # Deterministic WPM calculation + Remark plugin helper
│       ├── date.ts                      # ISO-8601 + human-readable UTC date formatters
│       └── seo.ts                       # JSON-LD builders & canonical URL helpers
│
├── astro.config.mjs                     # Astro config: site, static output, mdx, sitemap, trailingSlash
├── package.json                         # Dependencies & scripts (dev, check, build, postbuild pagefind)
├── tsconfig.json                        # Strict TypeScript extending astro/tsconfigs/strict
├── PROJECT_PLAN.md                      # Planning deliverables (root docs)
├── ARCHITECTURE.md
├── DIRECTORY_STRUCTURE.md
├── CONTENT_MODEL.md
├── TECHNICAL_SPECIFICATION.md
└── DEVELOPMENT_ROADMAP.md
```

---

## 2. Astro Routing Table

With `trailingSlash: 'always'` and `build.format: 'directory'` configured in `astro.config.mjs`, every page resolves cleanly to `dist/<route>/index.html` (except `404.html`, `rss.xml`, `robots.txt`, and `sitemap-index.xml`).

| Page / Endpoint | Source File | Output URL Pattern | Data Source / Build Behavior |
| --- | --- | --- | --- |
| **Homepage** | `src/pages/index.astro` | `/` | Featured stories + latest articles + category blocks |
| **Article Detail** | `src/pages/articles/[...slug].astro` | `/articles/<slug>/` | `getStaticPaths()` over published `articles` collection |
| **Category Archive** | `src/pages/category/[category]/[...page].astro` | `/category/<category>/`, `/category/<category>/<page>/` | `paginate()` per category (12 articles/page) |
| **Tag Archive** | `src/pages/tag/[tag]/[...page].astro` | `/tag/<tag>/`, `/tag/<tag>/<page>/` | `paginate()` per normalized tag slug (12 articles/page) |
| **Search Page** | `src/pages/search.astro` | `/search/` | Static shell + lazy-loaded Pagefind UI & index |
| **About Page** | `src/pages/about.astro` | `/about/` | Editorial mission, standards, team overview |
| **Contact Page** | `src/pages/contact.astro` | `/contact/` | Editorial/press/corrections channels & submission guide |
| **Privacy Policy** | `src/pages/privacy-policy.astro` | `/privacy-policy/` | Legal privacy disclosure (GA4, Cloudflare logs, cookies) |
| **Terms of Service** | `src/pages/terms-of-service.astro` | `/terms-of-service/` | Content licensing, disclaimers, acceptable use |
| **404 Error Page** | `src/pages/404.astro` | `/404.html` | Helpful recovery links + search shortcut + latest posts |
| **RSS Feed** | `src/pages/rss.xml.ts` | `/rss.xml` | `@astrojs/rss` emitting latest 50 published articles |
| **Robots Directive** | `src/pages/robots.txt.ts` | `/robots.txt` | Allows crawling in production; disallows on preview deploys |
| **XML Sitemap** | `@astrojs/sitemap` integration | `/sitemap-index.xml` | Auto-generated from all static routes (excluding `/404` & `/search`) |

---

## 3. Structural Conventions & Rationale

1. **Year-Bucketed Article Folders (`src/content/articles/2026/<slug>.mdx`):**
   - Prevents a single flat directory from becoming unmanageable once the site reaches 500+ articles.
   - Using an explicit URL slug or stripping the year prefix in `getStaticPaths()` ensures the public URL stays `/articles/<slug>/` even while files are organized by year on disk.
2. **Separation of `public/` vs. `src/assets/`:**
   - `public/` is reserved strictly for root-level files (`_headers`, `_redirects`, favicons, fallback OG image) that must keep exact paths without hashing.
   - All article cover images, inline figures, and author avatars belong in `src/assets/images/` so Astro + Sharp optimize, resize, and fingerprint them automatically.
3. **Configuration Isolation (`src/config/`):**
   - Branding, domain, GA4 IDs, navigation menus, and pagination constants live in `src/config/`, never hardcoded across `.astro` templates.
