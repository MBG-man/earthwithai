# Editorial Publishing Guide (GitHub Workflow)

Articles are stored as Markdown (`.md`) or MDX (`.mdx`) files in `src/content/articles/` and validated at build time by Astro Content Collections (`src/content.config.ts`). A non-draft article whose `publishedAt` is in the future is also held out of public routes until that date.

---

## 1. Directory & File Naming Convention

Place new articles under the current publication year directory using lowercase kebab-case filenames:

```text
src/content/articles/2026/your-article-slug.mdx
```

- **URL Resolution:** By default, the public URL is `/articles/<filename-without-extension>/` (year folders are stripped automatically by `resolveArticleSlug()`).
- **Explicit Slug Override:** You may optionally set `slug: "custom-url-slug"` in frontmatter, though matching the filename is preferred.

---

## 2. Step-by-Step Publishing Workflow

1. **Create a Branch:**
   ```bash
   git checkout main
   git pull origin main
   git checkout -b content/your-article-slug
   ```
2. **Prepare Cover & Inline Images:**
   - Save cover/inline images in `src/assets/images/articles/2026/`.
   - Follow [IMAGE_GUIDELINES.md](file:///c:/Users/USER/Desktop/earthwithai/IMAGE_GUIDELINES.md).
3. **Create the Article File:**
   - Copy the frontmatter structure from [ARTICLE_TEMPLATE.md](file:///c:/Users/USER/Desktop/earthwithai/ARTICLE_TEMPLATE.md).
   - Reference an existing category ID from `src/content/categories/` and an existing author ID from `src/content/authors/`.
4. **Preview & Validate Locally:**
   ```bash
   npm run dev          # Preview at http://localhost:4321
   npm run check        # Validate TypeScript & Zod frontmatter schemas
   npm run build        # Build static output
   npm run verify:seo   # Verify links, sitemap, metadata, and zero draft leaks
   ```
5. **Open a Pull Request on GitHub:**
   - Push your branch and open a PR against `main`.
   - GitHub Actions (`.github/workflows/ci.yml`) automatically runs `check`, `lint`, `build`, and `verify:seo`.
   - Inspect the Cloudflare Pages PR preview URL (`robots.txt` blocks search engines on preview branches).
6. **Publish:**
   - Ensure `draft: false` is set, then merge the PR into `main`. Cloudflare Pages rebuilds and deploys automatically.

### Newsletter setup

The newsletter form submits to a Cloudflare Pages Function, which adds the email directly to a Brevo
list. This lets you build the list before a double-opt-in email template or custom sending domain is
ready. The Brevo API key remains server-side. Set `PUBLIC_NEWSLETTER_ACTION_URL` in the Cloudflare
Pages production environment to:

```text
/api/newsletter
```

Set these additional runtime variables in Cloudflare Pages Settings > Variables and Secrets:

- `BREVO_API_KEY`: a Brevo v3 API key with contact permissions.
- `BREVO_LIST_ID`: the numeric Brevo list that should receive subscribers.

This initial flow is single opt-in: it stores the address in the selected list and does not send an
email. Before sending campaigns, configure a verified sender and consider switching back to a
double-opt-in flow with a Brevo confirmation template.

The public variable is read at build time; the Brevo variables are read by the Pages Function at
request time. Do not commit a personal `.env` file. Until the public action URL is configured, the
form stays disabled and directs readers to RSS instead of collecting addresses.

---

## 3. Validation Rules Enforced at Build Time

| Field                              | Validation Rule                                                                                                                                                                    |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`category`**                     | Must match one of the 6 IDs in `src/content/categories/`: `artificial-intelligence`, `software-development`, `cybersecurity`, `technology`, `innovation`, `tutorials-and-guides`.  |
| **`author`**                       | Must match a valid profile ID in `src/content/authors/` (e.g., `editorial-desk`, `systems-desk`).                                                                                  |
| **`tags`**                         | Array of `1` to `6` strings (`2`–`40` chars), with no duplicates after lowercase kebab-case normalization.                                                                         |
| **`publishedAt` / `updatedAt`**    | Coerced dates (`YYYY-MM-DD`). `updatedAt` must be on or after `publishedAt`.                                                                                                       |
| **`draft`**                        | Boolean (default `false`). When `true`, excluded from Homepage, archives, RSS, search index, and sitemap. Future-dated articles follow the same rule until their publication date. |
| **`coverImage` / `coverImageAlt`** | Optional, but if `coverImage` is supplied, `coverImageAlt` is mandatory.                                                                                                           |
| **`readingTime`**                  | Optional positive integer (minutes). Automatically computed from word count (~225 WPM) when omitted.                                                                               |

---

## 4. Updating Existing Articles

When making substantive technical updates or corrections to a published article:

1. Edit the `.md`/`.mdx` file on a new branch.
2. Add or update `updatedAt: YYYY-MM-DD` in frontmatter (keeping `publishedAt` unchanged).
3. The article header, `TechArticle` JSON-LD `dateModified`, and XML sitemap `<lastmod>` update automatically on merge.
