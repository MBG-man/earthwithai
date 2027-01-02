import fs from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';

const distDir = path.resolve('dist');
const articlesDir = path.resolve('src/content/articles');

function walkFiles(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full, ext));
    else if (entry.name.endsWith(ext)) results.push(full);
  }
  return results;
}

function getDraftSlugs() {
  const mdFiles = [...walkFiles(articlesDir, '.md'), ...walkFiles(articlesDir, '.mdx')];
  const drafts = [];
  for (const file of mdFiles) {
    const raw = fs.readFileSync(file, 'utf-8');
    if (/^draft:\s*true\s*$/m.test(raw)) {
      const slugMatch = raw.match(/^slug:\s*["']?([^"'\r\n]+)["']?\s*$/m);
      const slug = slugMatch
        ? slugMatch[1].trim()
        : path.basename(file).replace(/\.(md|mdx)$/i, '');
      drafts.push(slug);
    }
  }
  return drafts;
}

function assert(condition, message, errors) {
  if (!condition) errors.push(message);
}

function readMeta(html, attribute, value) {
  const escapedValue = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `<meta\\s+[^>]*${attribute}="${escapedValue}"[^>]*content="([^"]*)"`,
    'i'
  );
  return html.match(pattern)?.[1] ?? null;
}

function readJsonLd(html) {
  return Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi))
    .map((match) => {
      try {
        return JSON.parse(match[1]);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function hasSchemaType(schemas, type) {
  return schemas.some((schema) => {
    if (Array.isArray(schema['@graph'])) {
      return hasSchemaType(schema['@graph'], type);
    }
    const types = Array.isArray(schema['@type']) ? schema['@type'] : [schema['@type']];
    return types.includes(type);
  });
}

const errors = [];
const htmlFiles = walkFiles(distDir, '.html');
assert(htmlFiles.length > 0, 'No HTML files found in dist/. Run build first.', errors);

const seenTitles = new Map();
const seenDescriptions = new Map();
const draftSlugs = getDraftSlugs();
const noindexPaths = new Set();
const brokenLinks = [];

for (const filePath of htmlFiles) {
  const relFile = path.relative(distDir, filePath).replace(/\\/g, '/');
  const html = fs.readFileSync(filePath, 'utf-8');

  // 1. Metadata assertions
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  const h1Matches = html.match(/<h1[\s>]/gi) ?? [];
  const headingLevels = Array.from(html.matchAll(/<h([1-6])[\s>]/gi)).map((match) =>
    Number(match[1])
  );
  const schemas = readJsonLd(html);
  const ogUrl = readMeta(html, 'property', 'og:url');
  const imageTags = html.match(/<img\b[^>]*>/gi) ?? [];

  assert(Boolean(titleMatch && titleMatch[1].trim()), `${relFile}: missing <title>`, errors);
  assert(Boolean(descMatch && descMatch[1].trim()), `${relFile}: missing meta description`, errors);
  assert(
    Boolean(canonMatch && canonMatch[1].startsWith('https://')),
    `${relFile}: invalid canonical URL`,
    errors
  );
  assert(h1Matches.length === 1, `${relFile}: expected 1 <h1>, found ${h1Matches.length}`, errors);
  assert(/<main\b/i.test(html), `${relFile}: missing semantic <main> landmark`, errors);
  assert(/<nav\b/i.test(html), `${relFile}: missing semantic <nav> landmark`, errors);
  assert(/<footer\b/i.test(html), `${relFile}: missing semantic <footer> landmark`, errors);
  for (let index = 1; index < headingLevels.length; index += 1) {
    assert(
      headingLevels[index] <= headingLevels[index - 1] + 1,
      `${relFile}: heading hierarchy skips from h${headingLevels[index - 1]} to h${headingLevels[index]}`,
      errors
    );
  }
  for (const [attribute, value] of [
    ['property', 'og:title'],
    ['property', 'og:description'],
    ['property', 'og:url'],
    ['property', 'og:image'],
    ['name', 'twitter:card'],
    ['name', 'twitter:title'],
    ['name', 'twitter:description'],
    ['name', 'twitter:image'],
  ]) {
    assert(Boolean(readMeta(html, attribute, value)), `${relFile}: missing ${value}`, errors);
  }
  if (canonMatch && ogUrl) {
    assert(ogUrl === canonMatch[1], `${relFile}: og:url does not match canonical URL`, errors);
  }
  for (const imageTag of imageTags) {
    assert(
      /\salt(?:="[^"]*"|\s|>)/i.test(imageTag),
      `${relFile}: image is missing an alt attribute`,
      errors
    );
  }

  if (relFile.startsWith('articles/')) {
    // MDX source must be compiled before it reaches the static HTML output.
    // Catch common leaks such as component imports, JSX wrappers, and frontmatter.
    for (const [pattern, label] of [
      [/^import\s+\w+\s+from\s+['"][^'"]+['"];?\s*$/m, 'MDX import statement'],
      [/<\/?(?:KeyTakeaways|Callout|Figure)(?:\s|\/?>)/, 'uncompiled MDX component'],
      [/^---\s*$/m, 'frontmatter delimiter'],
    ]) {
      assert(!pattern.test(html), `${relFile}: contains raw ${label}`, errors);
    }

    assert(
      hasSchemaType(schemas, 'Article') ||
        hasSchemaType(schemas, 'BlogPosting') ||
        hasSchemaType(schemas, 'TechArticle'),
      `${relFile}: missing Article/BlogPosting/TechArticle JSON-LD`,
      errors
    );
    assert(
      hasSchemaType(schemas, 'BreadcrumbList'),
      `${relFile}: missing BreadcrumbList JSON-LD`,
      errors
    );
    const articleSchema = schemas.find((schema) => {
      const types = Array.isArray(schema['@type']) ? schema['@type'] : [schema['@type']];
      return (
        types.includes('Article') || types.includes('BlogPosting') || types.includes('TechArticle')
      );
    });
    if (articleSchema && canonMatch) {
      assert(
        articleSchema['@context'] === 'https://schema.org',
        `${relFile}: Article JSON-LD has an invalid @context`,
        errors
      );
      assert(
        articleSchema.url === canonMatch[1],
        `${relFile}: Article JSON-LD URL does not match canonical URL`,
        errors
      );
      for (const field of ['headline', 'description', 'datePublished', 'dateModified', 'image']) {
        assert(Boolean(articleSchema[field]), `${relFile}: Article JSON-LD is missing ${field}`, errors);
      }
      assert(
        articleSchema.mainEntityOfPage?.['@type'] === 'WebPage' &&
          articleSchema.mainEntityOfPage?.['@id'] === canonMatch[1],
        `${relFile}: Article JSON-LD mainEntityOfPage does not match canonical URL`,
        errors
      );
      assert(
        Boolean(articleSchema.author?.name),
        `${relFile}: Article JSON-LD is missing author.name`,
        errors
      );
      assert(
        Boolean(articleSchema.publisher?.name),
        `${relFile}: Article JSON-LD is missing publisher.name`,
        errors
      );
    }

    const breadcrumbSchema = schemas.find((schema) => schema['@type'] === 'BreadcrumbList');
    assert(
      Boolean(breadcrumbSchema?.itemListElement?.length),
      `${relFile}: BreadcrumbList has no items`,
      errors
    );
    breadcrumbSchema?.itemListElement?.forEach((item, index) => {
      assert(
        item['@type'] === 'ListItem' && item.position === index + 1 && Boolean(item.name),
        `${relFile}: invalid BreadcrumbList item at position ${index + 1}`,
        errors
      );
    });

    const currentArticlePath = `/${relFile.replace(/\/index\.html$/, '')}/`;
    const articleLinks = Array.from(html.matchAll(/href="(\/articles\/[^"#?]*)"/g))
      .map((match) => match[1])
      .filter((href) => href !== currentArticlePath);
    assert(
      new Set(articleLinks).size >= 3,
      `${relFile}: expected at least 3 internal links to other articles`,
      errors
    );
  }
  if (relFile === 'index.html') {
    assert(
      hasSchemaType(schemas, 'Organization'),
      'index.html: missing Organization JSON-LD',
      errors
    );
    assert(hasSchemaType(schemas, 'WebSite'), 'index.html: missing WebSite JSON-LD', errors);
  }

  if (relFile !== '404.html') {
    const title = titleMatch?.[1].trim();
    const desc = descMatch?.[1].trim();
    if (title) {
      if (seenTitles.has(title)) {
        errors.push(`Duplicate <title> "${title}" in ${relFile} and ${seenTitles.get(title)}`);
      }
      seenTitles.set(title, relFile);
    }
    if (desc) {
      if (seenDescriptions.has(desc)) {
        errors.push(`Duplicate meta description in ${relFile} and ${seenDescriptions.get(desc)}`);
      }
      seenDescriptions.set(desc, relFile);
    }
  }

  if (robotsMatch && robotsMatch[1].includes('noindex') && canonMatch) {
    noindexPaths.add(new URL(canonMatch[1]).pathname);
  }

  // 2. Draft leak checks
  for (const draftSlug of draftSlugs) {
    assert(!html.includes(draftSlug), `${relFile}: leaked draft slug "${draftSlug}"`, errors);
  }

  // 3. Internal link checks
  const hrefRegex = /href="(\/[^"#?]*)"/g;
  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1];
    const normalized = href.replace(/^\//, '');
    const directTarget = path.join(distDir, normalized);
    const indexTarget = path.join(distDir, normalized, 'index.html');
    if (!fs.existsSync(directTarget) && !fs.existsSync(indexTarget)) {
      brokenLinks.push(`${relFile} -> ${href}`);
    }
  }
}

for (const link of new Set(brokenLinks)) {
  errors.push(`Broken internal link: ${link}`);
}

// 4. Sitemap checks
const sitemapPath = path.join(distDir, 'sitemap-0.xml');
assert(fs.existsSync(sitemapPath), 'Missing dist/sitemap-0.xml', errors);
if (fs.existsSync(sitemapPath)) {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf-8');
  for (const noindexPath of noindexPaths) {
    assert(
      !sitemapXml.includes(`<loc>https://earthwithai.com${noindexPath}</loc>`),
      `Sitemap includes noindex URL: ${noindexPath}`,
      errors
    );
  }
  for (const draftSlug of draftSlugs) {
    assert(!sitemapXml.includes(draftSlug), `Sitemap leaked draft slug "${draftSlug}"`, errors);
  }
}

// 5. RSS & search index draft checks
for (const feedFile of ['rss.xml', 'search-index.json']) {
  const full = path.join(distDir, feedFile);
  assert(fs.existsSync(full), `Missing dist/${feedFile}`, errors);
  if (fs.existsSync(full)) {
    const raw = fs.readFileSync(full, 'utf-8');
    for (const draftSlug of draftSlugs) {
      assert(!raw.includes(draftSlug), `${feedFile} leaked draft slug "${draftSlug}"`, errors);
    }
  }
}

if (errors.length > 0) {
  console.error('SEO & Build Verification Failed:');
  for (const err of errors) console.error(` - ${err}`);
  process.exit(1);
}

console.log(
  `SEO & Build Verification Passed: ${htmlFiles.length} HTML files checked, 0 broken internal links, 0 duplicate titles/descriptions, 0 noindex sitemap leaks, 0 draft leaks.`
);
