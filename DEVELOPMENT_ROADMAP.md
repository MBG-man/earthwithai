# Development Roadmap

## Overview

Delivery is structured into **five disciplined phases**, moving from foundation and content modeling through core pages, SEO/discovery systems, editorial polish, and production launch. Each phase has explicit deliverables and verification gates before advancing.

---

## Phase 1: Foundation, Tooling & Design System
**Goal:** Establish a clean, type-safe Astro + Tailwind CSS v4 project skeleton with CI validation and Cloudflare Pages preview deployments.

### Deliverables
- Initialize Astro (`output: 'static'`, `trailingSlash: 'always'`) with strict TypeScript (`astro/tsconfigs/strict`).
- Configure Tailwind CSS v4 (`@tailwindcss/vite`), `@tailwindcss/typography`, self-hosted `@fontsource` fonts, and light/dark CSS theme tokens (`src/styles/global.css`).
- Install and configure `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`, `lucide-astro`, and `pagefind`.
- Create configuration modules (`src/config/site.ts`, `src/config/navigation.ts`, `src/config/editorial.ts`).
- Build `BaseLayout.astro`, `BaseHead.astro`, `Header.astro`, `Footer.astro`, `MobileMenu.astro`, and `ThemeToggle.astro`.
- Configure `.github/workflows/ci.yml` (`astro check` + `build`) and connect GitHub repository to Cloudflare Pages.

### Exit Criteria
- `npx astro check` and `npm run build` pass with zero errors/warnings.
- Live Cloudflare Pages preview URL renders responsive header/footer and flash-free theme toggle.

---

## Phase 2: Content Model, Taxonomy & Editorial Pipeline
**Goal:** Implement strongly typed Content Collections and query utilities supporting all 6 categories, tags, authors, and MDX components.

### Deliverables
- Implement `src/content.config.ts` with Zod schemas for `categories`, `authors`, and `articles`.
- Populate all 6 canonical category JSON files in `src/content/categories/`.
- Create initial author profile(s) in `src/content/authors/`.
- Implement utility layer:
  - `src/utils/articles.ts` (draft filtering, chronological sorting, featured selection)
  - `src/utils/taxonomy.ts` (tag normalization, tag aggregation, related-article scoring)
  - `src/utils/reading-time.ts` (automated WPM reading-time calculation)
  - `src/utils/date.ts` (UTC formatting & ISO-8601 output)
- Build custom MDX editorial components (`Callout.astro`, `Figure.astro`, `KeyTakeaways.astro`, `CodeTabs.astro`).
- Seed 6–12 realistic sample articles (covering every category, code blocks, images, and featured flags) for realistic visual and pagination testing.

### Exit Criteria
- Schema validation catches invalid dates, missing alt text, unknown categories, and malformed frontmatter during `astro check`.
- Sample articles compile cleanly with Sharp image optimization and Shiki syntax highlighting.

---

## Phase 3: Core Pages & Archive Architecture
**Goal:** Implement all 10 required page types with responsive layouts, pagination, and zero unnecessary client JavaScript.

### Deliverables
- **Homepage (`src/pages/index.astro`):** `FeaturedHero`, latest articles grid, and curated category sections (`CategorySection.astro`).
- **Article Detail (`src/pages/articles/[...slug].astro` + `ArticleLayout.astro`):** Breadcrumbs, `AuthorByline`, optimized cover image, sticky/collapsible `TableOfContents`, prose styling, `TagList`, `ShareLinks`, and `RelatedArticles`.
- **Category Archives (`src/pages/category/[category]/[...page].astro`):** Category header/description, paginated `ArticleCard` grid (12/page), and `Pagination.astro`.
- **Tag Archives (`src/pages/tag/[tag]/[...page].astro`):** Normalized tag header, paginated grid, SEO thin-tag handling.
- **Static Editorial & Legal Pages (`StaticPageLayout.astro`):**
  - `/about/` (`src/pages/about.astro`)
  - `/contact/` (`src/pages/contact.astro`)
  - `/privacy-policy/` (`src/pages/privacy-policy.astro`)
  - `/terms-of-service/` (`src/pages/terms-of-service.astro`)
- **Error Recovery (`src/pages/404.astro`):** Branded 404 page with search link, category shortcuts, and recent articles.

### Exit Criteria
- Every route resolves cleanly at `/<route>/` (and `/404.html`).
- Zero horizontal overflow across 320px mobile, tablet, and desktop viewports.

---

## Phase 4: Search, SEO, Syndication & Performance Hardening
**Goal:** Complete discoverability, search indexing, structured data, analytics, and Core Web Vitals optimization.

### Deliverables
- **Search (`src/pages/search.astro`):** Integrate Pagefind post-build indexing (`data-pagefind-body`, category filters, date sort) and styled Pagefind UI with `?q=` support.
- **SEO & Structured Data (`SeoHead.astro` + `src/utils/seo.ts`):** Canonical URLs, Open Graph, Twitter Cards, `WebSite`, `Organization`, `TechArticle`/`Article`, `Person`, and `BreadcrumbList` JSON-LD.
- **Technical Endpoints:**
  - `/sitemap-index.xml` via `@astrojs/sitemap`
  - `/robots.txt` via `src/pages/robots.txt.ts` (environment-aware)
  - `/rss.xml` via `src/pages/rss.xml.ts`
- **Cloudflare Config:** Finalize `public/_headers` (immutable caching + CSP/security headers) and `public/_redirects`.
- **Analytics (`Analytics.astro`):** Production-only deferred Google Analytics 4 snippet.
- **QA & Auditing:**
  - Lighthouse audits (target ≥ 98 Perf, 100 A11y, 100 Best Practices, 100 SEO).
  - Google Rich Results Test validation on article & homepage JSON-LD.
  - Broken-link crawl across `dist/` and keyboard-only accessibility walkthrough.

### Exit Criteria
- Pagefind returns accurate instant results and category filters on `/search/`.
- Rich Results Test validates `Article`/`TechArticle` and `BreadcrumbList` with zero errors.
- Lighthouse targets met on throttled mobile emulation.

---

## Phase 5: Production Launch & Post-Launch Growth
**Goal:** Deploy to custom domain, configure search indexing & analytics, and enable sustainable editorial operations.

### Launch Checklist
1. Configure custom domain and HTTPS/TLS (Full Strict) on Cloudflare Pages.
2. Verify domain ownership in **Google Search Console** via Cloudflare DNS `TXT` record.
3. Submit `https://<domain>/sitemap-index.xml` in Google Search Console.
4. Set `PUBLIC_GA_MEASUREMENT_ID` and `SITE_ENV=production` in Cloudflare Pages production environment; verify real-time events in GA4.
5. Verify `/rss.xml`, `/robots.txt`, `/404.html`, and social share previews (X Card Validator / LinkedIn Post Inspector / OpenGraph).
6. Enable GitHub branch protection rules requiring passing CI checks before merging to `main`.

### Post-Launch Evolution (v1.1+ / Future Horizons — Only When Needed)
- **Author Profile Pages (`/authors/[slug]/`):** Dedicated bio & article archive per contributor once editorial roster grows.
- **Category-Specific RSS Feeds (`/category/[category]/rss.xml`):** Let readers subscribe to individual topics (e.g., AI-only or Cybersecurity-only feeds).
- **Editorial Series Landing Pages (`/series/[slug]/`):** Multi-part deep-dive tutorial navigation.
- **Static Newsletter Capture:** Embed an external newsletter provider form (e.g., Buttondown/Beehiiv) with zero backend APIs.
- **Git-Based Editorial UI:** Optional Pages CMS / Decap CMS config over `src/content/` for non-Git writers without changing code or schemas.
