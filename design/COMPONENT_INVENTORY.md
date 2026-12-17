# Component Inventory & UI Specifications

Every component maps cleanly to Astro `.astro` partials (zero runtime framework overhead), using consistent tokens from [DESIGN_SYSTEM.md](file:///c:/Users/USER/Desktop/earthwithai/design/DESIGN_SYSTEM.md).

---

## 1. Global Shell & Navigation Components

| Component | Purpose | Key Elements & States | JS Footprint |
| --- | --- | --- | --- |
| **`TopHeader`** | Primary editorial masthead & navigation | Brand wordmark + geometric mark (`EarthWithAI`), 6 category links (or primary 5 + "More" on tablet), `Search` icon/button, `About` link, mobile `Menu` button. Sticky optional or clean static masthead with bottom `1px solid #E7E9ED` rule. | ~0.5 KB (mobile drawer toggle + `Esc` handler) |
| **`BrandMark`** | Original typographic + SVG emblem | Minimal geometric emblem (precision orbital/grid meridian in `#151A23` + `#4263EB` node) paired with `DM Serif Display` wordmark. | `0 KB` |
| **`MobileDrawer`** | Purpose-built mobile navigation | Full-height warm canvas overlay (`#F7F7F4`), quick search input at top, vertical list of all 6 categories with brief 1-line descriptions, secondary links (`About`, `Contact`, `RSS`), focus-trapped while open. | Shared with `TopHeader` |
| **`SiteFooter`** | Structured 4-column magazine footer | Col 1: Brand statement + RSS link. Col 2: Topics (all 6 categories). Col 3: Publication (`About`, `Contact`, `Editorial Standards`). Col 4: Legal (`Privacy Policy`, `Terms of Service`). Bottom rule with copyright. | `0 KB` |
| **`Breadcrumbs`** | Spatial hierarchy & SEO cue | `Home / Category Name / Current Article` using `/` hairline separators, `aria-current="page"` on terminal item (truncated cleanly on mobile). | `0 KB` |
| **`Pagination`** | Archive navigation | `← Newer` / page numbers / `Older →` with `1px solid #E7E9ED` frame, active page filled `#151A23` with `#F7F7F4` ink. | `0 KB` |

---

## 2. Homepage Editorial Modules

| Component | Visual Structure | Content Rules |
| --- | --- | --- |
| **`MastheadStrip`** (Optional subtle top bar) | Thin `36px` bar above nav (desktop only) | Left: Editorial tagline (*"Independent Reporting on AI, Software & Systems"*). Right: Latest issue date + `RSS` + `Newsletter` anchor link. Hidden on mobile to save vertical space. |
| **`FeaturedHero`** | Asymmetric 12-column editorial spread | **Desktop:** 7-col lead story (large `16:10` image, category eyebrow, `52px` DM Serif title, 2-sentence deck, author + date + reading time) + 5-col "Editor's Picks / Briefing" vertical stack of 3 text-first or thumbnail-right stories separated by `1px` rules. **Mobile:** Lead story image first, clean title/deck, followed by compact horizontal divider list. |
| **`LatestGrid`** | Section header + 3-column editorial grid | Section bar with `2px solid #151A23` top rule, `DM Serif Display` heading ("Latest Dispatches"), and `View all →` link. Grid displays 6 recent articles (`3 cols` desktop, `2 cols` tablet, `1 col` mobile). |
| **`EditorialFeatureBand`** | AI & Technology twin-pillar showcase | Dedicated asymmetric band: Left column highlights **Artificial Intelligence** (1 featured horizontal card + 2 concise headline rows); Right column highlights **Technology** (1 featured horizontal card + 2 concise headline rows), separated by a subtle vertical hairline rule on desktop. |
| **`SoftwareDevSection`** | Engineering-focused 4-up or 1+3 layout | Highlighted section for **Software Development** & **Cybersecurity** depth: crisp monospace tag accents, clean architecture thumbnails, and concise engineering decks. |
| **`TutorialsGuideStrip`** | Recessed `#EFEFE9` / bordered practical band | **Tutorials and Guides** presented as numbered or structured actionable playbooks (`01`, `02`, `03`, `04` index numbers in `DM Serif Display` or monospace) with explicit reading time & skill/topic label. |
| **`NewsletterBanner`** | Calm, high-trust subscription block | Full-width bordered editorial module (`#FFFFFF` card on `#F7F7F4` with `1px solid #CFD4DC` border, `#4263EB` top accent bar `3px`). Left: Editorial value prop (*"The Weekly Systems Brief"* + cadence *"Every Thursday. Zero spam."*). Right: Email input + `Subscribe` button + privacy note linking to `/privacy-policy/`. Static-first progressive form UI. |

---

## 3. Article Page Components

| Component | Placement & Behavior | Design Details |
| --- | --- | --- |
| **`ArticleHeader`** | Centered/aligned top block above cover | Breadcrumbs (`Home / Category`), Category label (`12px` uppercase `#4263EB`), `48px` `DM Serif Display` `<h1>`, `20px` editorial deck (`#4E5664`), and metadata row (Author avatar + name + role, `Published` & `Updated` dates, `X min read`). |
| **`ArticleCover`** | Full-container (`1040px`–`1120px`) wide frame | `16:9` high-res image, crisp `2px` radius, editorial `<figcaption>` + optional photo/diagram credit in `13px` `#4E5664`. |
| **`TableOfContents`** | **Desktop:** Sticky left/right rail (`240px`). **Mobile:** Collapsible `<details>` box above article body. | Lists `H2` and indented `H3` headings. Active section highlighted with `2px solid #4263EB` left border and `#151A23` semi-bold text (enhanced via tiny IntersectionObserver). |
| **`ProseBody`** | `68ch` centered/offset reading column | `18px` Inter (`1.72` line-height), `DM Serif Display` `H2` headings with top margin `48px`, `Inter` `600` `H3` headings, pull quotes with `3px solid #4263EB` left rule, clean code blocks with language badge + copy button, responsive tables with horizontal scroll wrapper. |
| **`ShareControls`** | End of article (and optional subtle rail on desktop) | Minimalist icon+label actions: `Copy link` (inline "Copied!" feedback), `Share on X`, `Share on LinkedIn`, `Email`. Zero third-party tracking widgets. |
| **`AuthorBioCard`** | Article footer above Related Articles | `1px` top/bottom rules (`#E7E9ED`), author avatar (`56px`), name, editorial role, 2-sentence bio, and external profile links. |
| **`RelatedArticles`** | 3-column shelf at bottom of article | "Continue Reading" header + 3 `ArticleCard` items matched by shared tags/category. |

---

## 4. Archive, Utility & Legal Page Components

| Page | Key Components |
| --- | --- |
| **Category Archive** | `ArchiveHeader` (category eyebrow, `DM Serif Display` title, editorial scope description, article count) + Featured category lead (optional on Page 1) + 3-col `ArticleCard` grid + `Pagination`. |
| **Tag Archive** | `ArchiveHeader` (`Tag: #slug`, article count, link back to related categories) + 3-col `ArticleCard` grid + `Pagination`. |
| **Search Results** | `SearchHero` (large accessible search input with instant clear button) + Category filter chips (`All`, plus the 6 categories) + Sort toggle (`Relevance` / `Newest`) + Editorial list-style results (thumbnail, category label, title, highlighted excerpt, date) + empty/zero-results helpful state. |
| **About** | Magazine-style single-column narrative (`68ch`), editorial principles grid (Accuracy, Independence, Depth), coverage areas list, and masthead/contributors block. |
| **Contact** | Clean 2-column layout: Left = Editorial desk & submission policy; Right = Structured contact directory cards (`Editorial & Pitches`, `Corrections & Fact-Checking`, `Security Disclosures`, `Partnerships`) with one-click copy email buttons. |
| **Privacy Policy & Terms** | Legal document layout (`68ch` prose) with effective/last-updated date banner, anchor-linked Table of Contents, and plain-English summary callouts alongside formal clauses. |
| **404 Page** | Dignified editorial error block (`404` in understated `DM Serif Display`), helpful message, embedded quick search bar, links to Homepage and the 6 categories. |
