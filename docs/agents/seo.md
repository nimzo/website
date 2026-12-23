# SEO and answer engines

How the site describes itself to search engines and to AI answer engines (ChatGPT, Claude, Perplexity, Google AI
Overviews). Everything here must stay true to [product.md](product.md): structured data and `llms.txt` are claims
like any other copy.

## What exists and where

| Piece | File | Notes |
| --- | --- | --- |
| Site facts: URL, name, titles, descriptions, organisation | `src/lib/site.ts` | One place; pages, feeds and JSON-LD read from it |
| Per-page title, description, canonical, Open Graph, Twitter card, robots | `pageMetadata()` in `src/lib/site.ts` | Every page calls it; the layout only holds defaults |
| Structured data (schema.org JSON-LD) | `<JsonLd graph={…} />`, `src/components/seo/JsonLd.tsx` | One `@graph` per page |
| Share images (1200×630) | `src/app/opengraph-image.tsx`, `src/app/blog/opengraph-image.tsx`, `src/app/blog/[slug]/opengraph-image.tsx`, drawn by `src/lib/og.tsx` | Prerendered at build, fonts in `assets/fonts/` |
| robots.txt, sitemap.xml, manifest | `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/manifest.ts` | |
| RSS feed | `src/app/blog/rss.xml/route.ts` | Linked from every page's `<head>` |
| llms.txt, llms-full.txt | `src/app/llms.txt/route.ts`, `src/app/llms-full.txt/route.ts`, text in `src/lib/llms.ts` | Full text is `noindex` (it repeats indexed pages) |
| Icons | `src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/favicon.ico`, `public/brand/nimzo-mark-{192,512}.png` | PNGs are renders of `public/brand/nimzo-mark.svg` |
| Old Astro sitemap URLs | `redirects()` in `next.config.ts` | `/sitemap-index.xml`, `/sitemap-0.xml`, `/blog-sitemap.xml` → `/sitemap.xml` |
| 404 page | `src/app/not-found.tsx` | `noindex`, links back to the blog and home |

## Structured data per page

- **Home:** Organization, WebSite, WebPage, FAQPage (the seven FAQ answers, word for word from `Faq.tsx`).
- **Blog index:** Organization, Blog (with every article), BreadcrumbList.
- **Article:** Organization, Blog, BlogPosting, BreadcrumbList, FAQPage (from the article's `## FAQ` section).

Never add ratings, reviews, prices, offers, customer names or usage numbers to structured data: none exist, and
[product.md](product.md) forbids fabricating them. For the same reason there is no `SoftwareApplication` or
`Product` node: Google expects ratings or offers on those. Nodes point to each other by `@id`; a page includes every
node it points to.

## Titles and descriptions

- Home: "Nimzo · Cloud infrastructure factory with governance for platform teams", the footer tagline and the
  "What it is" line of product.md. At 71 characters it is the one title over the limit below, by choice; Google
  may cut "for platform teams".
- Titles stay under 60 characters. Articles get " · Nimzo" appended only when the result still fits and the title
  does not already name Nimzo.
- Descriptions are 140 to 160 characters and say what the page answers, in the voice of [copy.md](copy.md).
  A description that says what Nimzo is calls it "a cloud infrastructure factory with governance" (the home page;
  the blog index names it too); see the decisions in copy.md.
- Social cards use the title without the suffix; the card shows the site name.

## Writing an article (content/blog/*.md)

Frontmatter: `title`, `accent` (the words of the title set in the orange serif, see "The orange italic accent" in
[copy.md](copy.md)), `slug`, `description`, `date`, optional `updated` (set it when you revise an article; it feeds
`dateModified`, the sitemap and the feed), `author` (default "Nimzo team", shown as the company), `tags`,
`primary_keyword`, `draft`, and on "Nimzo vs …" comparisons only, `compare` (the short label that lists the article
under Compare in the nav's Resources menu) with `compare_order` (its place in that list, lowest first).

The first of the `tags` counts most: it is the article's section for search engines, and it picks the drawing on the
newest article's card (`DRAWINGS` in `PostCards.tsx`; a tag with no line there gets the drawing of a request). All of
them are the article's keywords and the label of its share image, and "Read next" shows the articles that share the most
of them. Write a tag exactly as the other articles do.

- Open with a complete answer to the title's question in the first paragraph; answer engines quote it.
- End with `## FAQ` and one `### Question` per entry. The page shows them under an h2 "FAQ" as the FAQ accordion
  (the landing page's), and in FAQPage data.
  Each answer starts with a sentence that answers on its own and stands alone in roughly 40 to 80 words.
- Link to other articles with relative URLs (`/blog/slug`), never `https://nimzo.com/...` (that redirects).
- Write plain markdown links. They open in a new tab on their own when the article is rendered (see "Links" in
  [design.md](design.md)); a `#section` link to the same article scrolls in place.
- `h2` and `h3` headings get ids from their text, so `/blog/slug#section` links work; renaming a heading changes
  its id.
- Fenced code is highlighted for `hcl`, `json`, `rego`, `shell`, `yaml` and `diff`; any other language renders as
  plain text.

### Comparison articles ("Nimzo vs …")

`nimzo-vs-backstage`, `nimzo-vs-opa` and `nimzo-vs-checkov` are the Compare list of the Resources menu, in that
order (`compare_order` 1, 2, 3).

- Every claim about Nimzo comes from [product.md](product.md) or the home page FAQ. No customers, numbers or prices,
  and nothing product.md leaves open. The product owner's own edits of 10 December 2026 go further (requests from
  tickets and chat, generated code, automatic deployment); they stay as written and are listed under "Wider scope
  in the owner's copy" in product.md. Do not add to them.
- Every claim about the other side is checked against its own documentation and linked, and quotes are exact.
  Code is run before it is published: the Rego in `nimzo-vs-opa` passes `opa test` and `opa check --strict`, and
  the output, custom policy and suppression in `nimzo-vs-checkov` come from Checkov 3.4.14 (name the version when
  you quote a tool's output, and re-run it when you update the article).
- Say when the other tool is enough. Each article carries the limit from the FAQ: "If your setup already clears
  most changes without a person reading them, you may not need Nimzo."
- An example of a Nimzo verdict or fix is the home page's own example (S3 buckets are not public), and is called
  illustrative.
- Nimzo imports Rego, and the owner's FAQ answer adds cloud provider policies. Never say it imports a scanner's
  policies (Checkov's are Python or YAML).

## Share images

`src/lib/og.tsx` renders the site's paper theme with the wordmark. The renderer (satori, inside `next/og`) measures
words without GPOS kerning but draws them with it, which leaves wide gaps after words such as "Terraform"; the
font loader renames the GPOS table in memory to keep spacing even. It reads files synchronously: async reads count as
uncached data under Cache Components and would stop the images from being prerendered.

## Crawlers

`robots.txt` allows every crawler, AI crawlers included, and points to the sitemap. The sitemap lists only dates
that mean something: no `lastmod` on the home page rather than a build time that changes on every deploy.

## Known trade-off, not changed

The hero headline, lead and product window stay hidden by CSS until the page hydrates and the intro animation runs
(see [motion.md](motion.md)). That delays Largest Contentful Paint, a Core Web Vitals signal. Changing it is a motion
decision for the design owner.

## Checking

`npm run check:design` reads the `<head>` of one page of each kind: a title of 60 characters at most (the home page's
excepted), a description of 140 to 160, a canonical address, a share image, and structured data with a breadcrumb.

After `npm run build`, start `npx next start` and check `/robots.txt`, `/sitemap.xml`, `/blog/rss.xml`, `/llms.txt`,
the `<head>` of `/`, `/blog` and one article, and the three `opengraph-image` URLs. Validate structured data with
https://validator.schema.org and https://search.google.com/test/rich-results. In Google Search Console, submit
`https://www.nimzo.com/sitemap.xml`.
