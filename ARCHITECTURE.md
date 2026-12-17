# System Architecture — Static-First Editorial Platform

## 1. Architectural Philosophy

The platform adopts a **Jamstack / Static-First Multi-Page Application (MPA)** architecture powered by Astro. Every route—including articles, paginated category and tag archives, legal pages, RSS feeds, and sitemaps—is pre-rendered to static HTML, CSS, and optimized assets at build time and served directly from Cloudflare's global edge network.

### Core Architectural Tenets
1. **Zero Runtime Server:** No Node.js server, no SSR compute, no cold starts, no database connection pools.
2. **Zero-JS by Default:** Astro strips all component JavaScript at build time. Interactivity is limited strictly to tiny progressive-enhancement scripts (mobile nav drawer, copy-code button, table-of-contents highlighting, newsletter status) and the dedicated Search page.
3. **Content as Code:** All editorial content lives in Git as typed Markdown/MDX files validated at build time against Zod schemas.
4. **Edge-First Distribution:** Cloudflare Pages serves pre-compressed assets from 300+ global edge PoPs, achieving single-digit millisecond TTFB.

---

## 2. High-Level System Diagram

```mermaid
flowchart LR
    subgraph Authoring["Editorial & Source Control (GitHub)"]
        MDX["Markdown / MDX Articles\n(src/content/articles/)"]
        JSON["Authors & Categories\n(src/content/authors, categories)"]
        CFG["Site Config & Code\n(src/config/, src/components/)"]
    end

    subgraph CI["Build & Quality Pipeline (GitHub Actions + Cloudflare Pages)"]
        CHECK["Type & Schema Check\n(astro check + Zod)"]
        BUILD["Static Site Generator\n(astro build + Sharp)"]
        INDEX["Static Search JSON\n(search-index.json)"]
    end

    subgraph Edge["Global Delivery (Cloudflare Pages Edge CDN)"]
        HTML["Static HTML + CSS\n+ Immutable /_astro/*"]
        PF["Static Search Data\n(/search-index.json)"]
        META["SEO Endpoints\n(/sitemap-index.xml, /rss.xml, /robots.txt)"]
    end

    subgraph External["Observability & Discovery"]
        GA4["Google Analytics 4\n(Deferred Client Beacon)"]
        GSC["Google Search Console\n(Sitemap & Indexing)"]
        READER["Global Readers\n(Desktop & Mobile Browsers)"]
    end

    MDX --> CHECK
    JSON --> CHECK
    CFG --> CHECK
    CHECK --> BUILD
    BUILD --> INDEX
    INDEX --> HTML
    INDEX --> PF
    BUILD --> META

    HTML --> READER
    PF --> READER
    META --> GSC
    READER --> GA4
```

---

## 3. Request & Rendering Flow

1. **Authoring:** An editor creates a feature branch (`article/my-topic`), adds an `.md` or `.mdx` file with frontmatter and local images, and opens a Pull Request on GitHub.
2. **Preview & Validation:** GitHub Actions runs type checking and build validation; Cloudflare Pages builds an isolated preview URL (`https://<branch>.<project>.pages.dev`) with `X-Robots-Tag: noindex` (or `robots.txt` disallow) to prevent staging content from entering Google's index.
3. **Production Build:** Merging to `main` triggers Cloudflare Pages:
   - `astro build` compiles Content Collections, optimizes images to AVIF/WebP via Sharp, generates static HTML for all pages, builds `/rss.xml`, and emits `/sitemap-index.xml`.
   - Astro emits `dist/search-index.json`, containing only the fields needed by the accessible client-side archive search.
4. **Edge Serving:** Readers hit Cloudflare Edge directly. Static assets under `/_astro/*` are cached for 1 year (`immutable`), while HTML pages use short edge caching + automatic invalidation on every deploy.

---

## 4. Key Architectural Decisions & Trade-Offs

### Decision 1: Static Output (`output: 'static'`) vs. Server-Side Rendering (SSR)
- **Choice:** Pure static generation (`output: 'static'`).
- **Rationale:** Editorial articles change only when published or updated in Git. Static HTML gives the highest possible TTFB, zero runtime failure modes, and effortless scaling under viral traffic spikes (e.g., Hacker News / social front page).
- **Trade-Off:** Publishing a new article requires a full static rebuild (~15–60 seconds for hundreds of articles). Mitigated by fast Astro builds and Cloudflare Pages automatic incremental deployment. If the site later requires dynamic user personalization, individual routes could opt into SSR via `@astrojs/cloudflare` without rewriting existing static routes.

### Decision 2: Immutable Article URLs (`/articles/<slug>/`) vs. Category-Prefixed URLs (`/<category>/<slug>/`)
- **Choice:** Flat article namespace `/articles/<slug>/` (with category displayed prominently in UI, breadcrumbs, and structured data).
- **Rationale:**
  - If an editor reclassifies an article from `Technology` to `Artificial Intelligence`, `/articles/<slug>/` never breaks existing backlinks, bookmarks, or Google Search indexing.
  - Prevents route collisions with top-level pages (`/about/`, `/contact/`, `/search/`).
  - Keeps URLs concise and readable.
- **Trade-Off:** The category slug does not appear directly in the article URL string. Mitigated by rendering explicit breadcrumbs (`Home > Category > Article`) and `BreadcrumbList` JSON-LD so Google understands the exact topical hierarchy.

### Decision 3: Client JSON Search vs. Hosted Search (Algolia)
- **Choice:** A small **build-time static JSON search index**.
- **Rationale:**
  - It keeps the current publication dependency-free and makes the search index inspectable, cacheable, and easy to regenerate at build time.
  - Unlike Algolia or Meilisearch, it requires zero external accounts, zero API keys, and zero monthly SaaS cost.
- **Trade-Off:** The browser downloads the complete compact index on `/search/`, so a very large archive may eventually justify Pagefind or another chunked index. Search remains isolated to one route and does not affect article crawlability.

### Decision 4: Git-Based Markdown/MDX + Content Collections vs. Headless CMS
- **Choice:** Astro Content Collections (`src/content.config.ts`) backed by GitHub.
- **Rationale:** Zero vendor lock-in, zero CMS subscription costs, native version history, PR-based editorial review, and compile-time TypeScript/Zod safety.
- **Trade-Off:** Non-technical contributors must either learn basic GitHub web-editor PR workflows or use a lightweight Git-backed UI (e.g., Pages CMS / Decap CMS) later. Because content lives in standard Markdown/MDX with clean frontmatter, any Git-compatible UI can be added later with zero code rewrite.

### Decision 5: Tailwind CSS v4 + Zero-JS Islands vs. React/Component Library
- **Choice:** Native `.astro` components styled with Tailwind CSS v4 (`@tailwindcss/vite`) + `@tailwindcss/typography`, using Lucide SVG icons rendered at build time.
- **Rationale:** Ships zero framework runtime JS (`0 KB` React/Vue overhead), ensures crisp editorial typography, and keeps DOM size minimal.
- **Trade-Off:** Interactive widgets inside MDX articles (if needed in the future, e.g., an interactive calculator) would require adding a lightweight island integration or vanilla Web Component/script. Normal editorial components (callouts, tabs, code blocks, figures) work cleanly with pure Astro + CSS or <1 KB vanilla JS.

### Decision 6: Static Contact Channels vs. Backend Contact API
- **Choice:** Pure static Contact page featuring categorized `mailto:` addresses (Editorial, Corrections, Partnerships, Security) and editorial submission guidelines.
- **Rationale:** Eliminates backend APIs, spam-filtering servers, and database storage of PII.
- **Trade-Off:** Users without a configured desktop/mobile mail client must copy the email address (mitigated with a one-click "Copy email" enhancement). If an embedded form is ever desired later, a zero-backend static endpoint + Cloudflare Turnstile can be added without changing the architecture.

### Decision 7: Self-Hosted Fonts (`@fontsource`) vs. External Font CDN
- **Choice:** Self-hosted WOFF2 fonts via `@fontsource` (or system font stack fallback) bundled into `/_astro/`.
- **Rationale:** Eliminates extra DNS lookups and third-party network waterfalls to `fonts.googleapis.com` / `fonts.gstatic.com`, improving LCP and privacy compliance (GDPR-friendly—zero visitor IP leakage to external font CDNs).
- **Trade-Off:** Slightly increases build asset count by 2–4 small `.woff2` files (~40–80 KB total subsetted), which are cached immutably by Cloudflare.

---

## 5. Security & Compliance Posture

- **Minimal Attack Surface:** No server runtime, database, admin login endpoint, or dynamic query engine to exploit.
- **HTTP Security Headers (`public/_headers`):**
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - Strict `Content-Security-Policy` tailored to allow self-hosted assets and GA4 (`googletagmanager.com` / `google-analytics.com`).
- **Editorial Supply Chain:** GitHub branch protection on `main`, required CI status checks, and Dependabot alerts for npm dependencies.
- **Legal & Privacy Baseline:** Dedicated `/privacy-policy/` and `/terms-of-service/` pages, minimal data collection (only aggregated analytics when GA4 is enabled), and preview-environment indexing blocks.

---

## 6. Long-Term Scalability & Evolution Path

This architecture supports natural growth across multiple horizons without rewriting core code:
- **0 → 100 Articles:** Current single-repo setup builds in <15 seconds.
- **100 → 1,000+ Articles:** Organize `src/content/articles/` by year (`2026/`, `2027/`), consider a chunked search index if the JSON payload becomes large, add category-specific RSS feeds (`/category/[category]/rss.xml`), and add author profile pages (`/authors/[slug]/`).
- **Multi-Author Editorial Team:** Add a Git-based editorial UI (e.g., Pages CMS) directly on top of the existing `src/content/` files without changing schemas or templates.
- **Newsletter / Syndication:** Add an external newsletter embed (Buttondown / Beehiiv / ConvertKit) as a static form action in the footer/article endcap—no backend required.
