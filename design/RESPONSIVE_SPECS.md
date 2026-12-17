# Responsive Layout Specifications

The mobile experience is designed specifically for **thumb-ergonomic navigation and distraction-free reading**, rather than simply shrinking desktop grids into tall, repetitive vertical stacks.

---

## 1. Breakpoint Strategy

| Tier | Viewport Width | Container Max-Width | Side Gutter | Grid Columns |
| --- | --- | --- | --- | --- |
| **Mobile** | `320px – 767px` | `100%` | `20px` | `1` (plus compact list rows) |
| **Tablet** | `768px – 1023px` | `100%` | `32px` | `2` (or `6`-col subgrid) |
| **Desktop** | `1024px – 1279px` | `100%` | `40px` | `12` |
| **Wide Desktop** | `>= 1280px` | `1280px` centered | `48px` | `12` |

---

## 2. Navigation & Header Adaptation

### Desktop (`>= 1024px`)
- Optional `36px` top utility bar (`MastheadStrip`): editorial positioning statement on left, `Newsletter` anchor & `RSS` link on right.
- Main `72px` header: `BrandMark` (left) | 6 Category links (`AI`, `Software Dev`, `Cybersecurity`, `Technology`, `Innovation`, `Tutorials`) centered/left-aligned | `About` + `Search` button (`40px` height) on right.
- Clean `1px solid #E7E9ED` bottom divider.

### Tablet (`768px – 1023px`)
- Utility strip hidden to preserve above-the-fold editorial content.
- Main `64px` header: `BrandMark` (left) | Top 4 Categories inline + `Topics ▾` or `Menu` button + `Search` icon button (right).

### Mobile (`< 768px`)
- Compact `60px` sticky header (`BrandMark` left, `44×44px` Search link + `44×44px` Menu button right).
- **Quick Category Rail:** Directly beneath the header on Homepage and Archive pages, a horizontally scrollable single-line category strip (`overflow-x: auto`, hidden scrollbar, subtle right fade) lets mobile readers switch between the 6 categories with one thumb tap—without opening a menu.
- **Mobile Drawer:** Full-viewport overlay (`#F7F7F4`) featuring:
  1. Prominent search bar (`48px` height, `16px` font size to prevent iOS auto-zoom).
  2. All 6 categories with short editorial subtitles (`48px+` row height).
  3. Secondary links (`About`, `Contact`, `RSS Feed`) and `Subscribe` anchor CTA pinned cleanly.

---

## 3. Homepage Responsive Behavior

| Section | Desktop (`>= 1024px`) | Tablet (`768px – 1023px`) | Mobile (`< 768px`) |
| --- | --- | --- | --- |
| **Featured Story** | **7/5 Split:** 7-col Lead Story (large `16:10` image + `52px` headline) + 5-col "Briefings" stack of 3 stories with hairline dividers. | **Stacked Spread:** Full-width Lead Story (`16:9`) on top + 3-column horizontal row of secondary briefings below. | **Editorial Lead + Compact List:** Lead story with edge-to-edge or full-width `16:10` cover + `34px` title, followed by 3 secondary briefings as **compact text-only or `76×76px` right-thumbnail rows** (saves ~700px of scroll!). |
| **Latest Articles** | 3-column grid (6 cards), `32px` gap. | 2-column grid (6 cards), `24px` gap. | First 2 stories as standard `16:9` cards; stories 3–6 switch to **horizontal compact rows** (`96×72px` thumbnail right, title + meta left) to keep page rhythm brisk. |
| **AI & Tech Sections** | 2-column split with center `1px` vertical divider (`AI` left, `Technology` right): 1 visual lead + 2 headline rows per column. | 2-column split (tighter `24px` gap) or stacked AI then Tech. | Tabbed/stacked clean sections: Lead card + 2 hairline-separated headline rows per category. |
| **Software Dev** | 1 featured horizontal card + 3 vertical cards below (or 4-col compact grid). | 2×2 grid. | 1 lead card + 3 compact headline rows. |
| **Tutorials & Guides** | 4-column numbered playbook strip (`01`–`04`) on `#EFEFE9` band. | 2×2 numbered grid on `#EFEFE9` band. | Vertical numbered list (`01`–`04`) with `1px` dividers—scannable in one viewport. |
| **Newsletter Area** | Horizontal 2-column card: Copy left (55%), inline email input + button right (45%). | Horizontal or stacked centered card (`max-width: 640px`). | Full-width stacked form (`48px` tall input, `16px` font, full-width `#4263EB` Subscribe button). |
| **Footer** | 4-column grid (`2fr 1fr 1fr 1fr`). | 2×2 column grid. | Brand summary on top + clean 2-column link grid (`Topics` | `Publication & Legal`) so footer stays concise. |

---

## 4. Article Page Responsive Behavior

### Desktop (`>= 1080px`)
```text
+-----------------------------------------------------------------------+
|  Top Header                                                           |
+-----------------------------------------------------------------------+
|        Breadcrumbs / Category Label                                   |
|        Large DM Serif Display Headline (max-width: 820px)             |
|        Editorial Deck / Description                                   |
|        [Avatar] Author · Role · Dec 16, 2026 · Updated · 8 min read   |
+-----------------------------------------------------------------------+
|  [                   16:9 Cover Image (max 1080px)                 ]  |
|  Caption & Credit                                                     |
+-----------------------------------------------------------------------+
|  Sticky TOC (220px)   |  Article Prose Column (68ch / ~680px)         |
|  - Introduction       |  Body paragraphs (18px, 1.72 lh)              |
|  - Architecture       |  DM Serif Display H2s                         |
|  - Failure Modes      |  Code blocks / Figures / Callouts             |
|  - Guardrails         |  Share Controls + Author Bio                  |
+-----------------------------------------------------------------------+
|  Newsletter Subscription Band                                         |
|  Related Articles (3-Column Grid)                                     |
|  Footer                                                               |
+-----------------------------------------------------------------------+
```

### Tablet (`768px – 1079px`)
- Header block, Cover image, and `68ch` prose column centered cleanly (`32px` side padding).
- Sticky left TOC collapses into an inline `<details>` box directly above the article body so prose never gets squeezed narrower than `58ch`.
- Related articles display as a 2-column grid (or 3-col compact row).

### Mobile (`< 768px`)
- **Typography:** Headline scales smoothly (`clamp(2rem, 6vw, 3rem)` → `32px`), body prose `17px` (`1.72` line-height) with `20px` horizontal gutters.
- **Metadata Hygiene:** Author avatar + name on line 1; `Published date · 8 min read` on line 2 (zero awkward wrapping).
- **Table of Contents:** Native `<details>` disclosure bar (`"In this article"` + chevron) directly above prose; collapsed by default to keep initial reading flow uninterrupted.
- **Code Blocks & Tables:** Full-bleed horizontal scroll (`-mx-5 px-5` or bordered `overflow-x: auto`) with subtle scroll shadow and sticky Copy button so wide code lines never break mobile viewport width.
- **Share Bar:** Clean horizontal pill/row (`Copy link`, `X`, `LinkedIn`) with `44px` tap targets below the article body.

---

## 5. Touch Targets, Tap Ergonomics & Scroll Hygiene

- Minimum interactive hit target across Mobile and Tablet: **`44×44px`** (implemented via padding even when visual icon is `18px–20px`).
- All form inputs use **`font-size >= 16px`** on mobile to prevent Safari/iOS viewport auto-zoom.
- Zero sticky floating bottom banners, chat bubbles, or popups obstructing reading on mobile.
