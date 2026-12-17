# Content Model & Editorial Taxonomy

## 1. Content Collections Overview

Using Astro's Content Layer API (`src/content.config.ts`), the site defines three strongly typed collections validated at compile time with **Zod**:

1. **`categories`** — Canonical top-level editorial verticals (6 fixed primary categories).
2. **`authors`** — Contributor profiles, bios, roles, avatars, and social links.
3. **`articles`** — Long-form Markdown (`.md`) and MDX (`.mdx`) editorial content.

---

## 2. Category Taxonomy (6 Core Verticals)

Every article belongs to **exactly one primary category** (`reference('categories')`). This enforces clean editorial hierarchy, unambiguous breadcrumbs, and structured topical authority for Google Search.

| Slug (ID) | Display Name | Editorial Focus | Default Accent Token |
| --- | --- | --- | --- |
| `artificial-intelligence` | Artificial Intelligence | LLMs, agents, ML engineering, inference, AI safety, research breakthroughs | `--color-cat-ai` (Indigo) |
| `software-development` | Software Development | Architecture, TypeScript/Rust/Go/Python, testing, DevOps, system design | `--color-cat-dev` (Blue) |
| `cybersecurity` | Cybersecurity | AppSec, cloud security, vulnerability research, zero-trust, cryptography | `--color-cat-sec` (Rose/Red) |
| `technology` | Technology | Hardware, cloud platforms, semiconductors, infrastructure, industry analysis | `--color-cat-tech` (Slate/Cyan) |
| `innovation` | Innovation | Emerging tech, robotics, quantum, climate tech, R&D frontiers | `--color-cat-innov` (Emerald) |
| `tutorials-and-guides` | Tutorials and Guides | Step-by-step hands-on walkthroughs, playbooks, production recipes | `--color-cat-guides` (Amber) |

### Category Schema (`categories` collection)
Stored as JSON files in `src/content/categories/<slug>.json`:

```typescript
const categories = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/categories' }),
  schema: z.object({
    name: z.string().min(2).max(50),
    description: z.string().min(20).max(200),
    seoTitle: z.string().min(10).max(70),
    seoDescription: z.string().min(50).max(160),
    order: z.number().int().min(1),
    icon: z.enum([
      'brain-circuit',
      'code-2',
      'shield-check',
      'cpu',
      'sparkles',
      'book-open-check',
    ]),
    accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }),
});
```

---

## 3. Tagging Strategy (Cross-Cutting Discovery)

While **categories** are mutually exclusive and limited to 6 verticals, **tags** provide flexible cross-cutting discovery (e.g., `astro`, `llm-agents`, `kubernetes`, `owasp`, `typescript`).

### Tag Rules & Governance
- **Normalization:** Tags are authored in lowercase kebab-case (e.g., `large-language-models`) or normalized via a deterministic `slugifyTag()` helper so `AI Agents` and `ai-agents` never produce duplicate tag archives.
- **Cardinality Limit:** Minimum 1 tag, maximum 6 tags per article to prevent tag spam and thin SEO archive bloat.
- **SEO Hygiene:** Tag archive pages with fewer than 2–3 published articles can optionally emit `noindex, follow` (configurable in `src/config/editorial.ts`) until sufficient topical depth exists, protecting crawl budget.

---

## 4. Author Schema (`authors` collection)

Stored as JSON files in `src/content/authors/<id>.json`:

```typescript
const authors = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/authors' }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(2).max(80),
      role: z.string().min(2).max(80),          // e.g., "Senior AI Systems Editor"
      bio: z.string().min(20).max(320),
      avatar: image(),                           // Validated & optimized by astro:assets
      email: z.string().email().optional(),
      social: z
        .object({
          x: z.string().url().optional(),
          github: z.string().url().optional(),
          linkedin: z.string().url().optional(),
          website: z.string().url().optional(),
        })
        .default({}),
      isEditorialTeam: z.boolean().default(false),
    }),
});
```

**Scalability Note:** Supporting `authors` as a first-class collection enables E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) structured `Person` JSON-LD on every article today, and allows adding `/authors/[slug]/` profile pages later without migrating article frontmatter.

---

## 5. Article Frontmatter Schema (`articles` collection)

Stored as `.md` or `.mdx` files in `src/content/articles/<year>/<slug>.mdx`.

### Zod Schema Specification

```typescript
const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: ({ image }) =>
    z.object({
      // Core Identity & SEO
      title: z.string().min(15).max(110),
      description: z.string().min(50).max(165),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(), // Optional explicit URL slug

      // Taxonomy & Attribution
      category: reference('categories'),
      tags: z
        .array(z.string().min(2).max(40))
        .min(1)
        .max(6),
      authors: z.array(reference('authors')).min(1).max(4),

      // Lifecycle Dates
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),

      // Editorial Flags
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
      featuredOrder: z.number().int().min(1).max(10).optional(),

      // Media (Optimized via astro:assets)
      coverImage: z.object({
        src: image(),
        alt: z.string().min(10).max(160),
        caption: z.string().max(200).optional(),
        credit: z.string().max(120).optional(),
      }),

      // Reading Experience & Metadata
      readingTime: z.number().int().positive().optional(), // Auto-computed if omitted
      toc: z.boolean().default(true),
      series: z
        .object({
          name: z.string().min(3).max(80),
          order: z.number().int().min(1),
        })
        .optional(),

      // Advanced SEO Controls
      seoTitle: z.string().max(70).optional(),      // Overrides <title> if shorter headline needed
      canonicalUrl: z.string().url().optional(),   // For syndicated/republished pieces
      noindex: z.boolean().default(false),
    })
    .refine(
      (data) => !data.updatedDate || data.updatedDate >= data.pubDate,
      { message: 'updatedDate must be on or after pubDate', path: ['updatedDate'] }
    ),
});
```

### Example Article Frontmatter

```yaml
---
title: "Designing Fault-Tolerant Agentic Workflows in Production"
description: "A practical engineering blueprint for deterministic retries, state checkpointing, and cost guardrails when running autonomous LLM pipelines."
category: "artificial-intelligence"
tags:
  - "ai-agents"
  - "system-design"
  - "reliability"
  - "typescript"
authors:
  - "editorial-team"
pubDate: 2026-12-16
updatedDate: 2026-12-18
draft: false
featured: true
featuredOrder: 1
coverImage:
  src: "../../../assets/images/articles/2026/agentic-workflows-cover.png"
  alt: "Diagram illustrating checkpointed state transitions in an AI agent pipeline"
  caption: "Checkpointed state machines isolate LLM non-determinism from side effects."
toc: true
---
```

---

## 6. Derived & Automated Fields

| Field | Generation Strategy | Purpose |
| --- | --- | --- |
| **URL Slug** | Derived from filename (stripping leading `YYYY/` folder prefix) unless `frontmatter.slug` is set. | Keeps URLs permanent (`/articles/<slug>/`) even when organized into year subdirectories. |
| **Reading Time** | Remark plugin / utility calculates `Math.max(1, Math.ceil(wordCount / 225))` at build time; frontmatter `readingTime` overrides if supplied. | Consistent reading-time estimates without forcing authors to count words manually. |
| **Excerpt / Summary** | Uses `description` in cards and feeds. | Guarantees crisp, consistent card heights and meta descriptions. |
| **Related Articles** | Deterministic build-time scoring: `+3` points per shared tag, `+2` points for matching category, broken by newest `pubDate`, returning top 3. | Zero runtime compute; high-relevance internal linking for SEO and session depth. |
| **Draft Filtering** | `getPublishedArticles()` filters out `draft === true` and future `pubDate > now` (optional scheduling flag) in production builds while allowing preview in `dev`. | Safe editorial staging in Git without accidental leaks to production or RSS/sitemap. |
