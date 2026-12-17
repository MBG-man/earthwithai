# Design System — Editorial Visual Language

> **Publication Aesthetic:** Independent Print-Inspired Technology Magazine  
> **Reference Archetypes:** *Works in Progress*, *MIT Technology Review*, *Quanta Magazine*, *Stripe Press*  
> **Anti-Patterns Rejected:** Generic SaaS dashboards, neon gradients, floating pill clutter, glassmorphism, heavy drop shadows

---

## 1. Visual Philosophy & Editorial Principles

1. **Paper-First Warmth, Not Stark White:** The `#F7F7F4` warm off-white canvas reduces eye fatigue during long-form reading and evokes archival print paper paired with crisp digital ink (`#151A23`).
2. **Typographic Authority Over Decoration:** Hierarchy comes from dramatic scale shifts between `DM Serif Display` editorial headlines and disciplined `Inter` UI/body text—not from background boxes or colorful badges everywhere.
3. **Structural Hairlines Over Shadows:** Sections, grids, and editorial modules are separated by deliberate `1px` rules (`#E7E9ED`) and generous negative space rather than card shadows or heavy borders.
4. **Restrained Accent Discipline:** `#4263EB` is reserved strictly for interactive affordances (primary links, active category indicator, primary newsletter CTA, focus rings, and reading progress/current section state).
5. **Calm Information Density:** Maximum 3–4 metadata points per article card (`Category`, `Title`, `1–2 line summary`, `Author · Date · Read Time`). Never stack tags, view counts, or reaction counters on feed cards.

---

## 2. Color System & Contrast Verification

### Core Brand & Surface Tokens

| Token | Hex | Role | Usage Rules |
| --- | --- | --- | --- |
| `--bg-canvas` | `#F7F7F4` | Primary page background | Body background across all pages |
| `--bg-surface` | `#FFFFFF` | Elevated editorial surface | Subtle contrast for feature callouts, search input, code/newsletter cards |
| `--bg-subtle` | `#EFEFE9` | Warm recessed surface | Secondary promo bands, blockquote/callout tint, hover fill |
| `--border-hairline` | `#E7E9ED` | Primary structural divider | 1px section rules, card dividers, header/footer borders |
| `--border-strong` | `#CFD4DC` | Interactive border | Form inputs, secondary button borders, active input outlines |
| `--ink-primary` | `#151A23` | Primary ink (Charcoal) | Headlines, article body copy, primary nav, strong labels |
| `--ink-secondary` | `#4E5664` | Secondary editorial ink | Deck/descriptions, author roles, timestamps, captions |
| `--ink-muted` | `#646D7C` | Tertiary UI ink | Breadcrumb separators, subtle labels (`>= 14px` or bold) |
| `--accent-primary` | `#4263EB` | Editorial Blue | Active links, primary CTA buttons, focus rings, section markers |
| `--accent-hover` | `#364FC7` | Hover / active blue | Hover state for primary buttons & inline links |
| `--accent-tint` | `#EDF2FF` | Soft blue wash | Active TOC item highlight, selection tint, subtle info callout |

### Semantic Status Tokens (Callouts, Forms, Alerts)

| Token | Hex | Contrast Pairing | Usage |
| --- | --- | --- | --- |
| `--status-info` | `#4263EB` | Ink `#151A23` on `#EDF2FF` | Technical notes, editorial context |
| `--status-tip` | `#0F766E` | Ink `#115E59` on `#F0FDFA` | Best practices, tutorial tips |
| `--status-warn` | `#B45309` | Ink `#92400E` on `#FFFBEB` | Deprecation warnings, caveats |
| `--status-security` | `#BE123C` | Ink `#9F1239` on `#FFF1F2` | Security advisories, breaking alerts |

### WCAG 2.1 Contrast Verification (Light Baseline)
- `#151A23` on `#F7F7F4`: **16.26:1** (Passes AAA)
- `#151A23` on `#E7E9ED`: **14.3:1** (Passes AAA)
- `#4E5664` on `#F7F7F4`: **6.8:1** (Passes AAA for large, AA+ for small metadata)
- `#4263EB` on `#F7F7F4`: **4.65:1** (Passes AA for normal & large text)
- `#FFFFFF` on `#4263EB`: **4.99:1** (Passes AA for button labels)

*(Dark Mode tokens are supported as a reader preference in `ThemeToggle` using deep slate `#10141C` canvas, `#171C26` surface, `#262D3B` hairline, `#F1F2EE` warm off-white ink, and `#748FFC` accessible blue—preserving the exact editorial contrast ratios while keeping Light `#F7F7F4` as the signature default.)*

---

## 3. Typography System

### Font Stack
1. **Editorial Display (`--font-serif`):** `'DM Serif Display', Georgia, 'Times New Roman', serif`
   - Used exclusively for page titles, hero headlines, article `<h1>`, section headers (`<h2>` on homepage/archives), and pull quotes.
   - **Rule:** Never set all-caps tracking on `DM Serif Display`; its high-contrast serifs perform best in sentence/title case with tight display tracking (`-0.02em` to `-0.01em`).
2. **UI & Body (`--font-sans`):** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
   - Used for all body paragraphs, navigation, metadata, buttons, category labels, TOC, and form controls.
   - **Editorial Uppercase Eyebrows:** `Inter` `11px–12px`, weight `600`, uppercase, `letter-spacing: 0.08em`.
3. **Code & Technical Tokens (`--font-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, monospace`
   - Used for inline `<code>`, fenced code blocks, CLI flags, and keyboard shortcuts.

### Type Scale & Measure

| Role | Font | Desktop Size | Mobile Size | Line Height | Weight | Tracking |
| --- | --- | --- | --- | --- | --- | --- |
| **Lead Hero Title** | DM Serif Display | `3.25rem` (52px) | `2.125rem` (34px) | `1.08` | 400 | `-0.02em` |
| **Article `<h1>`** | DM Serif Display | `3rem` (48px) | `2rem` (32px) | `1.10` | 400 | `-0.02em` |
| **Section `<h2>` (Index)** | DM Serif Display | `2rem` (32px) | `1.625rem` (26px) | `1.18` | 400 | `-0.015em` |
| **Article Prose `<h2>`** | DM Serif Display | `1.75rem` (28px) | `1.5rem` (24px) | `1.24` | 400 | `-0.01em` |
| **Card Title (`<h3>`)** | DM Serif Display | `1.375rem` (22px) | `1.25rem` (20px) | `1.26` | 400 | `-0.01em` |
| **Prose `<h3>` / Lead Deck** | Inter | `1.25rem` (20px) | `1.125rem` (18px) | `1.50` | 500 / 400 | `-0.005em` |
| **Article Body Copy** | Inter | `1.125rem` (18px) | `1.0625rem` (17px) | `1.72` | 400 | `0` |
| **UI / Card Summary** | Inter | `0.9375rem` (15px) | `0.9375rem` (15px) | `1.55` | 400 | `0` |
| **Metadata / Byline** | Inter | `0.8125rem` (13px) | `0.8125rem` (13px) | `1.40` | 500 | `0` |
| **Category Eyebrow** | Inter | `0.75rem` (12px) | `0.75rem` (12px) | `1.20` | 600 | `0.08em` (uppercase) |

- **Reading Measure:** Article prose column is strictly capped at `max-width: 68ch` (~`680px` at `18px` body text) for optimal saccadic eye tracking.

---

## 4. Layout Grid & Spacing Rhythm

### Spacing Scale (8px Base + 4px Micro Steps)
`4px` (`0.25rem`), `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`, `96px`.

### Container Geometry
- **Site Max Width (`--container-xl`):** `1280px` (`80rem`), horizontal padding `20px` (mobile), `32px` (tablet), `48px` (desktop).
- **12-Column Editorial Grid:** `gap: 32px` (desktop), `gap: 24px` (tablet), single-column stack with `20px–24px` rhythm (mobile).
- **Editorial Hairline Borders:** Sections open with a top rule (`1px solid #E7E9ED` or `2px solid #151A23` for major issue-style section headers) and generous `48px–64px` vertical breathing room.

---

## 5. Iconography & Imagery Treatment

### Lucide Icons
- Stroke width: `1.75px` (`stroke-width="1.75"`), `16px` inline with metadata/buttons, `20px` in header actions.
- Used sparingly for functional clarity: Search magnifier, Menu/Close, ArrowRight ("Read all"), Clock/Calendar (if used, or clean typographic dot separators), Copy/Check, Share, ChevronDown/Right.

### Editorial Photography & Diagrams
- **Aspect Ratios:**
  - Lead Hero / Article Cover: `16:9` (or `3:2` editorial print ratio—`16:10` / `16:9` recommended for consistent OG + web crop).
  - Standard Grid Cards: `16:10` or `16:9`.
  - Author Avatar: `1:1` circular (`40px` or `48px`), crisp border `1px solid #E7E9ED`.
- **Corner Radius:** Sharp or near-sharp editorial corners (`2px`–`4px` max radius on images and buttons). Avoid `16px–24px` rounded bubbly cards typical of generic templates.

---

## 6. Motion, Focus & Interactive Feedback

- **Focus Ring Standard:** All interactive elements (`a`, `button`, `input`, `summary`) show `:focus-visible { outline: 2px solid #4263EB; outline-offset: 3px; border-radius: 2px; }`. Never remove focus outlines.
- **Hover Transitions:** `150ms ease-out` color or underline-offset transitions only. No bouncy scale transforms on cards.
- **Editorial Link Underline:** Inline prose links use `text-decoration: underline; text-decoration-color: rgba(66, 99, 235, 0.35); text-underline-offset: 3px;` transitioning to solid `#4263EB` on hover.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables smooth scroll and transitions.
