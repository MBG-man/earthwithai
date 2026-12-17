# Technical SEO & Core Web Vitals Guide

This guide documents the build-time SEO architecture, structured data, indexing rules, and Core Web Vitals safeguards implemented in the EarthWithAI Astro publication.

---

## 1. Build-Time Technical SEO Checklist

All critical metadata is rendered into static HTML at build time—zero client-side JavaScript is required for search engines to read titles, descriptions, canonicals, structured data, or article text.

| Feature | Implementation Location | Behavior |
| --- | --- | --- |
| **Unique `<title>` & Meta Description** | `src/components/common/SeoHead.astro` | Enforced on every route; `scripts/verify-dist.mjs` fails CI on missing or duplicate titles/descriptions. |
| **Canonical URLs** | `src/components/common/SeoHead.astro`, `src/utils/seo.ts` | Absolute canonical resolved against `Astro.site` (`trailingSlash: 'always'`), overridable via article `canonicalUrl`. |
| **XML Sitemap** | `astro.config.mjs`, `src/utils/sitemap-meta.ts` | Generates `/sitemap-index.xml` and `/sitemap-0.xml`; 
automatically excludes `/404/`, `/search/`, draft or future-dated articles, explicit `noindex: true` articles, externally canonicalized articles, and thin tag pages, while attaching `<lastmod>` from `updatedAt ?? publishedAt`. |

| **`robots.txt`** | `src/pages/robots.txt.ts` | Production allows crawling (`Disallow: /search/`, `Sitemap: .../sitemap-index.xml`); Cloudflare preview branches disallow all crawlers (`Disallow: /`). |
| **Open Graph & Twitter/X Cards** | `src/components/common/SeoHead.astro` | Emits `og:type` (`website` / `article`), canonical `og:url`, image alt/dimensions, article times/section/tags, and `summary_large_image` cards with `/og-default.png` fallback. |
| **Pagination SEO** | `src/components/common/SeoHead.astro`, `src/components/common/Pagination.astro` | Self-canonicalizes each paginated archive page and emits `<link rel="prev">` / `<link rel="next">` in `<head>` and anchor elements. |
| **Semantic HTML & Headings** | `src/layouts/*.astro` | Single `<h1>` per page, `<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, and `<footer>` landmarks, plus sequential `<h2>`–`<h3>` prose hierarchy. |
| **Breadcrumbs & Internal Linking** | `src/components/common/Breadcrumbs.astro`, `RelatedArticles.astro` | Visible breadcrumb trails, category badges, tag links, and deterministic related-article links. |
| **Automated Verification** | `scripts/verify-dist.mjs` (`npm run verify:seo`) | Scans `dist/` for broken internal links, duplicate titles/descriptions, missing metadata, image alt attributes, heading issues, invalid/mismatched JSON-LD, `noindex` sitemap leaks, and leaked drafts. |

---

## 2. Structured Data (JSON-LD)

Generated at build time via `src/utils/seo.ts`:
- **Homepage (`/`):** `Organization` (with `logo` `ImageObject`) + `WebSite` (with `SearchAction` pointing to `/search/?q={search_term_string}`).
- **Article Pages (`/articles/<slug>/`):**
  - `TechArticle` (for technical categories) or `Article` (for general technology and innovation), including `mainEntityOfPage`, `headline`, `description`, `image`, `datePublished`, `dateModified`, `articleSection`, `keywords`, `author` (`Person`), and `publisher` (`Organization`).
  - `BreadcrumbList` (`Home` → `Category` → `Article Title`).
- **Archive & Static Pages:** `BreadcrumbList`.

**Integrity Policy:** Author and publisher fields map strictly from `src/content/authors/` and `src/config/site.ts`. Never add synthetic `aggregateRating`, fake `Review`, or unverified author credentials.

---

## 3. Core Web Vitals & Performance Engineering

- **Largest Contentful Paint (LCP):**
  - Static HTML served directly from Cloudflare Edge with zero SSR wait time.
  - Hero cover images use `loading="eager"`, `fetchpriority="high"`, and `<Picture formats={['avif', 'webp']}>`.
  - Body and heading fonts are self-hosted via `@fontsource` (zero external font CDN round-trips).
- **Cumulative Layout Shift (CLS):**
  - Every `astro:assets` `<Picture />` and `<Image />` emits explicit `width` and `height` attributes inside fixed `aspect-video` / `aspect-[16/10]` containers.
  - Missing-image fallbacks preserve identical aspect ratios.
- **Interaction to Next Paint (INP) & JavaScript Budget:**
  - Static pages ship zero frontend framework runtimes (`0 KB` React/Vue/Svelte).
  - Client-side scripts are small progressive enhancements (mobile drawer toggle, copy-link, copy-code, TOC scroll-spy, and client-side search solely on `/search/`).
  - Google Analytics 4 (`src/components/common/Analytics.astro`) loads only in production (`import.meta.env.PROD && PUBLIC_GA_MEASUREMENT_ID`) via deferred `requestIdleCallback` after `window.load`.
- The repository provides a build-time performance safeguard, but it cannot produce real LCP, INP, or CLS field measurements before deployment. Validate those metrics with Lighthouse/PageSpeed Insights and Search Console after the production domain is live.

---

## 4. What Requires External Verification After Launch

Technical SEO implementation in this repository ensures the site is crawlable, valid, and fast, **but does not itself confirm Google indexing or search rankings**. After deploying to your custom domain on Cloudflare Pages:

1. **Google Search Console Verification:** Add the domain property (`sc-domain:yourdomain.com`) in Google Search Console and verify ownership via a Cloudflare DNS `TXT` record.
2. **Submit XML Sitemap:** Submit `https://yourdomain.com/sitemap-index.xml` in Search Console → *Sitemaps*.
3. **Validate Live URLs:** Run *URL Inspection* on the homepage and sample articles, and test live URLs in Google's Rich Results Test and PageSpeed Insights for field Core Web Vitals data.
