# Technical Specification

## 1. Technology Stack & Tooling Baseline

| Layer | Technology | Configuration / Purpose |
| --- | --- | --- |
| **Framework** | Astro (`output: 'static'`) | Static MPA output (`build.format: 'directory'`, `trailingSlash: 'always'`) |
| **Language** | TypeScript (`astro/tsconfigs/strict`) | Compile-time type safety across configs, schemas, utilities, and templates |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) + `@tailwindcss/typography` | Utility CSS + editorial `.prose` styling, CSS custom properties for light/dark themes |
| **Content Engine** | Astro Content Collections (`glob` loader) + `@astrojs/mdx` | Markdown + MDX compilation, Shiki dual-theme syntax highlighting |
| **Icons** | `lucide-astro` | Build-time inline SVG icons (`0 KB` client JS) |
| **Search** | Build-time `search-index.json` + vanilla browser filtering | Static searchable archive with no hosted search dependency |
| **Syndication / SEO** | `@astrojs/sitemap`, `@astrojs/rss` | Automated XML sitemap index & RSS 2.0 feed |
| **Image Pipeline** | `astro:assets` + `sharp` | Build-time responsive AVIF/WebP generation & explicit dimensions |
| **Hosting & CDN** | Cloudflare Pages | Global edge CDN, PR preview environments, `_headers` & `_redirects` |
| **Analytics & Search Ops** | Google Analytics 4 + Google Search Console | Production-only deferred GA4 + GSC DNS verification & sitemap monitoring |

---

## 2. Reusable UI Component Specifications

### Common Layout & Navigation Components
- **`BaseHead.astro`**: Renders `<meta charset="utf-8">`, viewport meta, preloaded self-hosted WOFF2 fonts (`@fontsource/inter`, `@fontsource/jetbrains-mono`), favicon links, RSS auto-discovery `<link rel="alternate" type="application/rss+xml">`, and a tiny blocking inline script (`<300 bytes`) in `<head>` to apply the saved `dark`/`light` class before first paint (preventing theme flash / FOUC).
- **`SeoHead.astro`**: Accepts `title`, `description`, `canonical`, `ogImage`, `ogType` (`website` | `article`), `articleMeta` (published/modified/section/tags/authors), `noindex`, and `structuredData`. Outputs Open Graph, Twitter Card (`summary_large_image`), canonical `<link>`, `robots` meta, and `<script type="application/ld+json">`.
- **`Header.astro`**: Sticky top bar with brand logo, primary category navigation (6 categories or top categories + "More" / Search / About), Search link (`/search/` with `/` keyboard shortcut optional), `ThemeToggle.astro`, and `MobileMenu.astro` trigger.
- **`Footer.astro`**: Editorial brand summary, 6 category links, Company/Legal links (`About`, `Contact`, `Privacy Policy`, `Terms of Service`), RSS link (`/rss.xml`), and copyright notice.
- **`Breadcrumbs.astro`**: Accessible `<nav aria-label="Breadcrumb">` ordered list (`Home > Category > Current Page`) paired with `BreadcrumbList` JSON-LD generation.
- **`Pagination.astro`**: Previous/Next links with `rel="prev"` / `rel="next"`, current page indicator (`aria-current="page"`), and bounded page numbers.

### Editorial Components
- **`FeaturedHero.astro`**: Homepage above-the-fold layout showcasing the #1 featured article (high-priority `coverImage` with `loading="eager"` and `fetchpriority="high"`) alongside 2–3 secondary featured cards.
- **`ArticleCard.astro`**: Reusable card supporting variants (`default`, `compact`, `horizontal`). Displays 16:9 optimized cover image, `CategoryBadge`, title link, `description` (line-clamped cleanly), author name, `pubDate`, and `readingTime`.
- **`AuthorByline.astro`**: Displays author avatar(s), name, role, formatted `pubDate`, and `updatedDate` ("Updated on ...") when present.
- **`TableOfContents.astro`**: Filters Astro-extracted `headings` (`depth === 2 || depth === 3`), renders a sticky desktop sidebar and a native `<details>` collapsible panel on mobile (requiring `0 KB` JavaScript).
- **`RelatedArticles.astro`**: Renders up to 3 articles scored by shared tags and matching category.
- **`ShareLinks.astro`**: Static share URLs (`X`, `LinkedIn`, `Hacker News`) plus a progressive-enhancement "Copy Link" button (`<0.5 KB` inline JS).

### MDX Editorial Components (`src/components/mdx/`)
- **`Callout.astro`**: Props `type: 'note' | 'tip' | 'warning' | 'security'`, `title?: string`. Renders styled accessible aside block with Lucide icon.
- **`Figure.astro`**: Wraps `astro:assets` `<Picture />` with `<figure>`, `<figcaption>`, and optional attribution credit.
- **`KeyTakeaways.astro`**: Highlighted summary container placed at the start of deep technical posts.
- **`CodeTabs.astro`**: Pure CSS radio-tab or minimal progressive-enhancement switcher for multi-language code examples (e.g., TypeScript / Python / cURL).

---

## 3. SEO & Structured Data Architecture

### URL & Canonical Rules
- **Trailing Slashes:** Enforced globally (`trailingSlash: 'always'`). Cloudflare Pages handles trailing slash normalization consistently to avoid duplicate `/articles/foo` vs `/articles/foo/` indexing.
- **Canonical URLs:** Every page emits `<link rel="canonical" href="...">` resolved against `Astro.site` (overridable via article `canonicalUrl` for syndicated content).
- **Robots Indexing Directives:**
  - Standard pages & articles: `index, follow, max-image-preview:large`
  - `/search/` and `/404.html`: `noindex, follow`
  - Thin tag archives (e.g., `< 2` articles) & preview deployments: `noindex, nofollow` (preview deployments also serve `robots.txt` disallowing all crawlers).

### JSON-LD Structured Data Graph (`src/utils/seo.ts`)
1. **Homepage (`/`):** `WebSite` schema with `SearchAction` (`urlTemplate: https://<domain>/search/?q={search_term_string}`) + `Organization` (`Publisher`) schema.
2. **Article Pages (`/articles/<slug>/`):**
   - `TechArticle` (for `tutorials-and-guides`, `software-development`, `cybersecurity`, `artificial-intelligence`) or `Article` (general tech/innovation), including `headline`, `description`, `image` (1200×630+), `datePublished`, `dateModified`, `author` (`Person` objects), `publisher` (`Organization`), `articleSection` (category name), and `keywords` (tags).
   - `BreadcrumbList` (`Home` → `Category` → `Article Title`).
3. **Archive Pages (`/category/...`, `/tag/...`):** `CollectionPage` + `BreadcrumbList`.

### Sitemap, `robots.txt`, and RSS
- **Sitemap (`@astrojs/sitemap`):**
  - Emits `/sitemap-index.xml` and `/sitemap-0.xml` at build time.
  - Excludes `/404/`, `/search/`, explicit `noindex: true` articles, externally canonicalized articles, thin tag pages, and draft/future-dated articles via the `filter` callback and route generation.
  - Sets `lastmod` on article entries from `updatedDate ?? pubDate`.
- **`robots.txt` (`src/pages/robots.txt.ts`):**
  - Production (`CF_PAGES_BRANCH === 'main'` or `SITE_ENV === 'production'`):
    ```text
    User-agent: *
    Allow: /
    Disallow: /search/
    Sitemap: https://<domain>/sitemap-index.xml
    ```
  - Non-production / Cloudflare preview branches:
    ```text
    User-agent: *
    Disallow: /
    ```
- **RSS Feed (`src/pages/rss.xml.ts`):**
  - Uses `@astrojs/rss` to publish the 50 most recent non-draft articles with title, link, `pubDate`, `description`, `categories` (primary category + tags), and author attribution.

---

## 4. Search Architecture (Static JSON)

### Build Integration
`src/pages/search-index.json.ts` queries the same published article collection used by the static routes and emits a compact JSON record for each article. The search page loads it only when `/search/` is opened.

### Indexing Contract
- The record contains title, description, URL, category, normalized tags, author, publication date, and reading time.
- Matching and relevance scoring run in small vanilla JavaScript on `/search/`; article text, metadata, and links remain present in crawlable static HTML elsewhere.
- The search page supports `?q=` query parameters, category filtering, relevance/newest sorting, loading/error states, and accessible live result counts.
- If the archive grows enough for the JSON payload to become material, the upgrade path is Pagefind or another chunked static index.

### Runtime Behavior
- Zero search JavaScript or index bytes are loaded on the homepage, articles, or archives.
- Only `/search/` fetches `/search-index.json`; this route progressively enhances a static page and does not gate article crawlability.

---

## 5. Image Optimization Pipeline

- **Format & Compression:** `astro:assets` `<Picture />` configured with `formats={['avif', 'webp']}` and JPEG/PNG fallback.
- **Responsive Breakpoints:**
  - Hero Cover: `widths={[480, 800, 1200, 1600]}`, `sizes="(max-width: 768px) 100vw, 1200px"`
  - Grid Cards: `widths={[360, 640, 800]}`, `sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"`
- **LCP & CLS Controls:**
  - All images emit explicit `width` and `height` attributes (`aspect-video` / `16:9` container enforcement).
  - Above-the-fold hero cover uses `loading="eager"` and `fetchpriority="high"`; all card/inline images use `loading="lazy"` and `decoding="async"`.
- **Open Graph Images:** Cover images are validated or resized via Sharp / static OG sizing (`1200×630`) so social shares on X, LinkedIn, Slack, and Google Discover render crisp thumbnails.

---

## 6. Accessibility (WCAG 2.1 Level AA)

1. **Semantic Landmarks:** Single `<header>`, `<nav>`, `<main id="main-content">`, `<article>`, `<aside>`, and `<footer>` per page; strict single `<h1>` per page with sequential `<h2>`–`<h4>` hierarchy.
2. **Keyboard & Skip Navigation:** Visible-on-focus "Skip to main content" link as the first focusable element; full keyboard operability for mobile menu (`Esc` closes, focus returns to trigger) and theme toggle (`aria-pressed`).
3. **Color Contrast:** Minimum 4.5:1 text contrast (and 3:1 for large text/UI controls) verified across both light and dark themes, including category badges and code syntax themes.
4. **Media & Icons:** Mandatory non-empty `coverImage.alt` enforced by Zod schema; decorative Lucide icons carry `aria-hidden="true"`, while icon-only buttons require `aria-label`.
5. **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` for transitions and smooth scrolling.

---

## 7. Performance Optimization Budget

| Metric / Budget | Target | Enforcement Mechanism |
| --- | --- | --- |
| **Lighthouse Performance** | ≥ 98 (Mobile & Desktop) | Static HTML, zero framework runtime, AVIF/WebP images |
| **LCP (Largest Contentful Paint)** | < 1.5s | Preloaded self-hosted body font, `fetchpriority="high"` hero image, Cloudflare Edge |
| **CLS (Cumulative Layout Shift)** | < 0.05 | Explicit image dimensions, `font-display: swap` with metric-matched fallback |
| **INP (Interaction to Next Paint)** | < 100ms | No heavy JS hydration; minimal vanilla event listeners |
| **Page Weight (JS per article)** | < 5 KB gzipped (excluding optional GA4) | Native Astro templates + `<details>` TOC + optional tiny copy/theme script |
| **Font Payload** | < 100 KB total WOFF2 | Subset Latin WOFF2 (`@fontsource-variable/inter` or `inter` weights 400/600/700 + `jetbrains-mono` 400/500) |

---

## 8. Analytics & Google Search Console Integration

### Google Analytics 4 (`Analytics.astro`)
- Configured via `PUBLIC_GA_MEASUREMENT_ID` environment variable in Cloudflare Pages (production environment only).
- Guarded so GA4 **never fires** on `localhost`, `.pages.dev` preview URLs (unless explicitly enabled), or when `Do Not Track` is respected if configured.
- Loaded asynchronously after initial render (`defer` / `requestIdleCallback` wrapper around `gtag.js`) to ensure zero impact on LCP and TBT.
- Custom clean event tracking (optional, zero-bloat): `article_category` dimension or outbound/copy-code events if desired later.

### Google Search Console
1. **Verification:** DNS `TXT` record in Cloudflare DNS (preferred—survives all deploys and covers entire domain property `sc-domain:<domain>`).
2. **Sitemap Registration:** Submit `https://<domain>/sitemap-index.xml` in GSC immediately after production launch.
3. **Monitoring Cadence:** Track Core Web Vitals field data, index coverage, structured data (`Article`/`BreadcrumbList`) validity, and crawl stats.

---

## 9. Cloudflare Pages Deployment & GitHub Publishing Workflow

### Cloudflare Pages Build Settings
- **Repository Connection:** Direct GitHub integration.
- **Production Branch:** `main` (auto-deploys on push/merge).
- **Preview Deployments:** Enabled for all Pull Requests (`*.pages.dev`).
- **Build Command:** `npm run build` (`astro check && astro build`)
- **Build Output Directory:** `dist`
- **Environment Variables:**
  - Production: `NODE_VERSION=22`, `SITE_ENV=production`, `PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX`
  - Preview: `NODE_VERSION=22`, `SITE_ENV=preview` (no GA4 ID, `robots.txt` disallows indexing)

### Caching & Security Headers (`public/_headers`)
```text
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/search-index.json
  Cache-Control: public, max-age=3600, stale-while-revalidate=86400

/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none';
```
*(Note: `'unsafe-inline'` for `script-src` covers the inline theme-init and GA4 loader; if stricter CSP is desired later, externalize scripts or generate SRI hashes at build time.)*

### GitHub Editorial & Engineering Workflow
1. **Branching:** `main` is protected. Authors create `content/<slug>` branches; engineers create `feat/<name>` or `fix/<name>` branches.
2. **Authoring:** Writer creates `src/content/articles/2026/<slug>.mdx`, adds images to `src/assets/images/articles/2026/`, sets `draft: false` when ready for review.
3. **Automated CI (`.github/workflows/ci.yml`):**
   - Runs `npm ci`
   - Runs `npx astro check` (validates TypeScript + Content Collection Zod schemas)
   - Runs `npm run build` (verifies Astro build + Sharp image processing + static search index generation)
   - Runs automated broken-internal-link check against `dist/`
4. **Editorial Review:** Reviewer inspects the Cloudflare Pages PR preview URL for formatting, image rendering, mobile layout, and SEO metadata.
5. **Publish:** Squash-and-merge to `main` → Cloudflare Pages deploys globally in ~30–60 seconds → sitemap updates automatically.
