# Image & Visual Asset Guidelines

All editorial images are processed at build time by `astro:assets` (Sharp) into responsive **AVIF** and **WebP** variants with explicit dimensions to prevent Cumulative Layout Shift (CLS).

---

## 1. Where to Store Images

- **Article Cover & Inline Images:** `src/assets/images/articles/<YYYY>/`
  - Reference via relative paths in frontmatter (e.g., `../../../assets/images/articles/2026/diagram.png`) or ES imports in `.mdx` files (`import diagram from '../../../assets/images/articles/2026/diagram.png'`).
  - **Do not** place article images in `public/`—files in `public/` bypass Astro's AVIF/WebP resizing pipeline.
- **Author Avatars:** `src/assets/images/authors/`
- **Site-Wide Fallbacks:** `public/og-default.png` (`1200×630` PNG fallback for social shares when an article omits `coverImage`).

---

## 2. Dimensions, Aspect Ratios & Formats

| Asset Type | Recommended Size | Aspect Ratio | Preferred Source Format |
| --- | --- | --- | --- |
| **Article Cover Image** | `1600×900` or `1200×675` (min `1200px` wide) | `16:9` (or `16:10`) | `.png`, `.webp`, or `.jpg` |
| **Inline Diagrams / Screenshots** | `1200px`–`1600px` wide | Flexible (`16:9` / `4:3`) | `.png` (diagrams/UI), `.jpg`/`.webp` (photos) |
| **Author Avatar** | `240×240` | `1:1` | `.png`, `.webp`, `.jpg`, or `.svg` |

### Why Raster PNG/WebP for Cover Images?
While `.svg` is supported for inline vector diagrams and icons, cover images used for Open Graph (`og:image`, `twitter:image`) and `astro:assets` `<Picture />` responsive breakpoints work best as high-resolution `.png`, `.webp`, or `.jpg` files (`>= 1200px` wide), as social crawlers do not reliably render `.svg` social cards.

---

## 3. Accessibility & Alt Text Rules

- `coverImageAlt` is **enforced by Zod** whenever `coverImage` is present (`src/content.config.ts`).
- Every generated `<img>` is checked by `npm run verify:seo` for an explicit `alt` attribute; use an empty value only for genuinely decorative imagery.
- Write descriptive alt text stating what the diagram or photo conveys (e.g., `"Architecture diagram showing checkpointed state transitions between LLM planner and tool executor"`), avoiding redundant prefixes like `"Image of..."` or `"Picture of..."`.
- Use `<Figure src={img} alt="..." caption="..." />` in MDX articles when an image benefits from a visible caption or source credit.

---

## 4. Missing Cover Image Fallback

If an article intentionally omits `coverImage` (e.g., short text-only notes):
- `ArticleCard.astro` renders a clean framed typographic fallback matching the card aspect ratio.
- `ArticleLayout.astro` omits the hero figure cleanly with zero broken `<img>` elements.
- `SeoHead.astro` and JSON-LD fall back automatically to `/og-default.png`.
