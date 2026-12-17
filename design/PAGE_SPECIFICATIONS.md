# Page-by-Page Design Specifications

All pages share the unified `#F7F7F4` canvas, `1px solid #E7E9ED` editorial structure, `DM Serif Display` + `Inter` typography, and `TopHeader` / `SiteFooter` shell.

---

## 1. Homepage (`/`)

### Purpose
Establish editorial authority immediately, surface the strongest current story, provide fast topical entry points across the publication's core pillars, and convert engaged readers into newsletter subscribers.

### Vertical Section Cadence
1. **Header & Masthead:** Brand mark, 6 categories, About, Search trigger.
2. **Featured Editorial Story (`FeaturedHero`):**
   - Left (7 cols): Lead editorial cover (`16:10`), `#4263EB` uppercase category label, `52px` `DM Serif Display` headline, 2-line editorial deck, byline + reading time.
   - Right (5 cols): *"Editor's Briefing"* rail with 3 secondary featured stories separated by `1px solid #E7E9ED` rules.
3. **Latest Articles Grid (`LatestGrid`):**
   - Header bar: `2px solid #151A23` top rule, *"Latest Dispatches"* (`32px` serif), *"All stories →"* link.
   - 3-column × 2-row grid (6 articles) with clean `16:9` thumbnails, category labels, serif titles, concise 2-line summaries, and date/read-time metadata.
4. **AI & Technology Editorial Sections:**
   - Two-column asymmetric magazine spread divided by a vertical hairline:
     - **Artificial Intelligence** (left): 1 featured story with thumbnail + 2 crisp headline-only briefs.
     - **Technology** (right): 1 featured story with thumbnail + 2 crisp headline-only briefs.
   - Each column links to `/category/artificial-intelligence/` and `/category/technology/`.
5. **Software Development Section:**
   - Full-width section with top rule, *"Software Development"* heading, and 1 horizontal lead card + 3-column engineering cards below (highlighting architecture, languages, and production systems).
6. **Tutorials and Guides Section:**
   - Warm recessed band (`#EFEFE9`, `1px` top/bottom `#E7E9ED` rules) showcasing 4 numbered practical guides (`01`–`04`) with reading time, topic label, and direct arrow cue.
7. **Newsletter Subscription Area:**
   - Clean framed editorial invitation (*"The Weekly Systems Brief"*) with `#4263EB` top accent line, value statement, email field, `Subscribe` button, and privacy reassurance.
8. **Professional Footer:**
   - 4-column layout with brand mission, all 6 categories, publication links (`About`, `Contact`, `RSS`), and legal links (`Privacy Policy`, `Terms of Service`).

---

## 2. Article Detail Page (`/articles/<slug>/`)

### Reading Experience Architecture
1. **Top Header Block:**
   - Breadcrumbs (`Home / Category Name`).
   - Category eyebrow (`12px` uppercase `#4263EB`, clickable link to category archive).
   - Large `DM Serif Display` headline (`48px` desktop / `32px` mobile).
   - Editorial description / deck (`20px` `#4E5664`, `1.5` line-height).
   - Author & publication strip: `44px` circular avatar, author name + role, `Published Dec 16, 2026`, `Updated Dec 18, 2026` (when modified), and `8 min read`.
2. **Hero Cover Image:**
   - Framed up to `1080px` width, `16:9` ratio, crisp `2px` radius, below-image `<figcaption>` + credit in `13px` `#4E5664`.
3. **Body Layout (Sticky TOC + `68ch` Prose):**
   - Left `220px` sticky rail (desktop `>= 1080px`) or collapsible `<details>` box above body (tablet/mobile).
   - Prose elements:
     - `KeyTakeaways` optional executive summary box (`#FFFFFF` surface, `3px solid #4263EB` left border).
     - `DM Serif Display` `H2` subheadings (`28px`) with subtle `#` anchor link on hover.
     - Crisp `Inter` `H3` headings (`21px`, semi-bold).
     - Dark-slate code blocks (`#151A23` background, `#F7F7F4` text, language label + Copy button) distinct from warm paper prose.
     - Editorial blockquotes (`3px solid #4263EB` left bar, italic or clean `19px` serif/sans contrast).
     - Callouts (`Note`, `Tip`, `Warning`, `Security`) using restrained left-border + subtle tint styling.
4. **End-of-Article Actions & Attribution:**
   - **Tag List:** Clean bordered tag links (`#ai-agents`, `#system-design`) linking to `/tag/<slug>/`.
   - **Share Controls:** `Copy link` (with instant confirmation state), `Share on X`, `Share on LinkedIn`, `Email`.
   - **Author Bio Card:** Horizontal rule-bounded bio block with avatar, role, short biography, and social links.
5. **Newsletter Band:** Compact variant of the subscription banner tailored to readers who finished the essay.
6. **Related Articles:** 3-column shelf (*"More from [Category] & Related Topics"*) using standard `ArticleCard`.

---

## 3. Archive & Utility Pages

### Category Archive (`/category/<slug>/`)
- **Archive Header:** Top `2px solid #151A23` editorial masthead rule, category eyebrow (`TOPIC ARCHIVE`), `44px` `DM Serif Display` category title, concise 2-line editorial scope statement, and article count (`42 articles`).
- **Quick Topic Switcher:** Clean horizontal underline tabs allowing 1-click jumps across all 6 categories.
- **Content Grid:** On Page 1, optional prominent horizontal lead card for the newest/featured article in that category, followed by a 3-column `ArticleCard` grid (12 per page).
- **Pagination:** Numbered page controls at bottom.

### Tag Archive (`/tag/<slug>/`)
- **Header:** Eyebrow `TAGGED`, `DM Serif Display` heading (`#typescript` or formatted label), article count, and breadcrumb back to Home.
- **Grid:** 3-column `ArticleCard` grid (12 per page) + Pagination.

### Search Results (`/search/`)
- **Search Masthead:** Clean `40px` `DM Serif Display` heading (*"Search the Archive"*), oversized `52px`-tall search input (`#FFFFFF` surface, `1px solid #CFD4DC`, `#4263EB` focus ring, `/` shortcut badge on desktop, clear `×` button).
- **Filter Bar:** Interactive category filter pills (`All`, `AI`, `Software Dev`, `Cybersecurity`, `Technology`, `Innovation`, `Tutorials`) + Sort selector (`Relevance` | `Newest`).
- **Results List:** Editorial vertical list (cleaner for scanning search snippets than a 3-column grid!): `160×100px` right-aligned thumbnail (hidden on small mobile), category eyebrow, `22px` serif title, highlighted match excerpt (`<mark>` styled in `#EDF2FF` with `#151A23` ink), and date.
- **Empty / Zero-Result State:** Suggestions for popular topics + direct links to the 6 categories.

### About Page (`/about/`)
- **Layout:** `68ch` centered editorial column with generous vertical rhythm.
- **Sections:**
  1. Editorial Mission (*"Why We Publish"* — independent clarity on complex technology).
  2. Editorial Standards (fact-checking, source transparency, corrections policy, zero paid-placement policy).
  3. What We Cover (structured 2-column summary of the 6 core verticals).
  4. Masthead / Editorial Team cards (`authors` collection entries).

### Contact Page (`/contact/`)
- **Layout:** 2-column split (`5/7` on desktop, stacked on mobile).
- **Left Column:** Editorial desk overview, pitch expectations (what makes a strong technical submission), and expected response window (2–3 business days).
- **Right Column:** 4 structured directory cards (`Editorial & Article Pitches`, `Corrections & Fact-Checking`, `Security & Vulnerability Disclosures`, `Partnerships & Press`) with `mailto:` links and instant "Copy email" buttons.

### Privacy Policy (`/privacy-policy/`) & Terms of Service (`/terms-of-service/`)
- **Layout:** `68ch` structured legal reading layout with sticky/top section anchor index (`Table of Contents`).
- **Header:** Effective date & Last Updated stamp, plus a concise **"Summary in Plain English"** callout box at the top (transparently explaining GA4 analytics, Cloudflare edge logs, and zero selling of personal data) before numbered legal sections.

### 404 Page (`/404.html`)
- **Layout:** Centered, dignified editorial layout (no cartoon mascots or meme graphics).
- **Elements:** Understated `404` eyebrow, `44px` `DM Serif Display` headline (*"This page could not be found"*), brief explanation, embedded search bar redirecting to `/search/?q=...`, primary *"Return to Homepage"* button, and quick links to the 6 core categories.
