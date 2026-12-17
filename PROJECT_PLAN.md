# Project Plan — Global Technology Publication Platform

> **Status:** Planning / Pre-Implementation  
> **Working Brand Identifier:** EarthWithAI (derived from workspace `earthwithai`; fully configurable via `src/config/site.ts`)  
> **Target Audience:** Global English-speaking technology professionals, engineers, researchers, and decision-makers  
> **Architecture Paradigm:** Static-First Editorial Web Platform (Astro + Cloudflare Pages + GitHub)

---

## 1. Executive Summary

This project establishes a modern, high-speed, SEO-engineered global technology publication covering **Artificial Intelligence**, **Software Development**, **Cybersecurity**, **Technology**, **Innovation**, and **Tutorials and Guides**.

The platform is intentionally designed around a **static-first, Git-backed publishing architecture** using Astro, TypeScript, Tailwind CSS, Content Collections (Markdown/MDX), and Cloudflare Pages. By eliminating databases, runtime APIs, authentication servers, and heavy client-side JavaScript frameworks, the publication achieves near-instant page loads globally, negligible operating costs, strong security posture, and long-term maintainability without architectural rewrites.

---

## 2. Project Objectives & Success Criteria

| Objective | Measurable Target / Success Criterion |
| --- | --- |
| **High-Quality Editorial Publishing** | Support rich long-form Markdown/MDX articles with code highlighting, callouts, responsive diagrams/images, author attribution, and reading time. |
| **Core Topical Coverage** | Structured taxonomy across 6 primary categories plus cross-cutting tags, featured slots, and series readiness. |
| **Google Search Excellence (SEO)** | Automated XML sitemap, canonical URLs, JSON-LD structured data (`TechArticle`/`Article`, `BreadcrumbList`, `Organization`, `WebSite`), semantic HTML5, and clean URL hierarchy. |
| **Global Speed & Core Web Vitals** | Lighthouse scores ≥ 98 Performance, 100 Accessibility, 100 Best Practices, 100 SEO; LCP < 1.5s, CLS < 0.05, INP < 100ms on mobile and desktop. |
| **GitHub-Native Content Workflow** | Authors draft and review articles as `.md`/`.mdx` files via Git branches and Pull Requests with live Cloudflare Pages preview URLs. |
| **Long-Term Scalability** | Clean separation between content, schema, UI components, and configuration so the site scales from 10 to 5,000+ articles without a rewrite. |
| **Low Cost & Operational Simplicity** | $0–$20/month infrastructure footprint (Cloudflare Pages free/pro edge hosting + GitHub repository); zero database maintenance or server patching. |

---

## 3. Target Audience & Editorial Positioning

### Primary Personas
1. **Software Engineers & Architects:** Seeking deep technical tutorials, architecture breakdowns, language/framework analyses, and production postmortems.
2. **AI/ML Practitioners & Technical Leaders:** Tracking applied AI engineering, model capabilities, tooling workflows, and industry shifts.
3. **Security Engineers & Builders:** Following vulnerability analyses, secure-by-design patterns, and cloud/application security practices.
4. **Global Tech Readers & Founders:** Reading accessible explainers on emerging innovation, hardware/cloud trends, and strategic technology shifts.

### Editorial Tone & Global Standards
- **Language:** International English (`en-US` / `en` locale baseline, clear prose free of regional jargon).
- **Formatting:** Scannable headings, executive summaries/key takeaways, verified code snippets, explicit publication and last-updated dates for freshness signals.

---

## 4. Scope Definition

### In-Scope (MVP / v1.0)
- **Pages:** Homepage, Article Detail, Category Archives (6 categories, paginated), Tag Archives (paginated), Search page, About, Contact, Privacy Policy, Terms of Service, and custom 404.
- **Content Engine:** Astro Content Collections with strict Zod validation for Articles, Authors, and Categories; Markdown and MDX support.
- **Discovery & Syndication:** Static full-text search (Pagefind), XML Sitemap, `robots.txt`, and RSS 2.0 feed (`/rss.xml`).
- **Design & UX:** Responsive editorial typography, light/dark reading mode (zero-flash), Lucide SVG icons, accessible navigation, related articles, and table of contents.
- **SEO & Analytics:** Open Graph, Twitter/X cards, JSON-LD schema, Google Analytics 4 (production-only, deferred), Google Search Console verification & sitemap submission.
- **Delivery Pipeline:** GitHub repository, CI validation checks (`astro check`, build, schema validation), and automated Cloudflare Pages deployment with PR previews.

### Out-of-Scope (Explicitly Excluded by Architectural Principles)
- Custom backend APIs or microservices.
- Relational or NoSQL runtime databases.
- User accounts, authentication, paywalls, or subscriber portals.
- Headless/paid SaaS CMS platforms (e.g., Contentful, Sanity) — Git + Markdown/MDX is the CMS.
- Heavy SPA frameworks (React/Vue/Angular) for page rendering or routing.
- Dynamic comment systems requiring server moderation databases (may be evaluated later via static/external embeds if ever needed, excluded from v1).

---

## 5. Key Assumptions & Configurable Decisions

To avoid unnecessary delays while keeping business branding flexible, the following defaults are adopted and isolated in a single configuration module (`src/config/site.ts`):

1. **Publication Name & Domain:** Defaults to `EarthWithAI` / `https://earthwithai.com` (inferred from workspace name). Can be updated in one file prior to launch.
2. **Contact Mechanism:** To honor the zero-backend requirement, the Contact page uses structured editorial/press/corrections email links (`mailto:`) and transparent response guidelines rather than a server-hosted form handler. (A zero-backend static form relay such as Cloudflare Turnstile + Web3Forms/Formspree can optionally be layered in later without changing site architecture.)
3. **Analytics Privacy Posture:** GA4 is gated behind an environment variable (`PUBLIC_GA_MEASUREMENT_ID`) and enabled only in production builds. Cookie/consent requirements for EU/UK visitors are addressed cleanly in the Privacy Policy and optional lightweight consent gate.
4. **URL Permanence Strategy:** Articles use `/articles/<slug>/` rather than `/<category>/<slug>/` so editorial recategorization never breaks backlinks or search rankings.

---

## 6. Risk Register & Mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| **Build times grow as article count hits thousands** | Medium | Medium | Use static image optimization caching in CI/Cloudflare, avoid oversized unoptimized PNGs, keep MDX components lean, and leverage Astro Content Layer caching. |
| **Broken frontmatter or invalid links pushed by contributors** | High | Medium | Enforce strict Zod schemas in `src/content.config.ts` and run `astro check && astro build` in GitHub Actions on every PR before merge. |
| **Client-side search payload becomes too large** | Medium | High | Use **Pagefind** instead of shipping a monolithic JSON index; Pagefind splits the index into tiny lazy-loaded chunks fetched only on search queries. |
| **Duplicate content or SEO dilution across tags/pagination** | Medium | Medium | Implement strict canonical tags, `noindex, follow` on thin/deep tag or paginated pages where appropriate, and clean breadcrumb hierarchy. |
| **GA4 scripts degrade Core Web Vitals (LCP / INP)** | Medium | Medium | Defer GA4 initialization until after page hydration/idle (`requestIdleCallback` / async) and disable completely in dev/preview builds. |
| **Broken URLs during category reorganization** | Low | High | Decouple article URLs (`/articles/<slug>/`) from category names and manage permanent `301` redirects via Cloudflare Pages `public/_redirects`. |

---

## 7. Governance & Review Gate

Implementation begins **only after** the six planning deliverables (`PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DIRECTORY_STRUCTURE.md`, `CONTENT_MODEL.md`, `TECHNICAL_SPECIFICATION.md`, `DEVELOPMENT_ROADMAP.md`) are reviewed and approved.
