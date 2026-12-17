# Article Frontmatter & MDX Template

Copy this template into `src/content/articles/2026/<your-slug>.mdx` (or `.md` if no MDX components are needed).

---

## Standard MDX Article Template

```mdx
---
title: "Clear, Specific Headline Between 10 and 120 Characters"
description: "Concise summary (preferably 50–160 chars) displayed on cards, search snippets, and meta descriptions."
category: "software-development"
tags:
  - "architecture"
  - "typescript"
author: "editorial-desk"
publishedAt: 2026-12-16
# updatedAt: 2026-12-20          # Uncomment when revising a published article
featured: false                  # Set true to promote to Featured / Editor's Briefing
# featuredOrder: 1               # Optional priority (1 = primary lead story)
draft: true                      # Set false when ready to publish
coverImage: "../../../assets/images/articles/2026/your-cover-image.png"
coverImageAlt: "Descriptive alternative text explaining the diagram or photograph"
# coverImageCaption: "Optional caption shown beneath the hero figure."
# readingTime: 8                 # Optional override; auto-calculated if omitted
# toc: true                      # Defaults to true (H2/H3 outline generated automatically)
# seoTitle: "Optional Shorter <title> Tag (<= 75 chars)"
# canonicalUrl: "https://example.com/original-source/"
# noindex: false             # Set true only for intentionally non-indexable published content
---
import KeyTakeaways from '../../../components/mdx/KeyTakeaways.astro';
import Callout from '../../../components/mdx/Callout.astro';

<KeyTakeaways>
  <ul>
    <li>First core engineering insight or outcome from the article.</li>
    <li>Second concrete takeaway readers can apply immediately.</li>
  </ul>
</KeyTakeaways>

Opening paragraph introducing the technical problem, context, and scope without hype.

## First Major Section (Included in Table of Contents)

Body prose using clear paragraphs (`68ch` reading measure).

### Subsection (Nested in Table of Contents)

Explain implementation details or trade-offs.

<Callout type="note" title="Optional Callout Title">
  Highlight an important caveat, tip (`type="tip"`), warning (`type="warning"`), or security note (`type="security"`).
</Callout>

```typescript
// Fenced code blocks are syntax-highlighted at build time with a Copy button.
export function example(input: string): string {
  return input.trim();
}
```

## Summary

Conclude with concrete next steps or verification guidance.
```

---

## Allowed Values Quick Reference

- **Categories:** `artificial-intelligence`, `software-development`, `cybersecurity`, `technology`, `innovation`, `tutorials-and-guides`.
- **Authors:** Check filenames in `src/content/authors/` (currently `editorial-desk`, `systems-desk`).
- **Callout Types:** `note`, `tip`, `warning`, `security`.
