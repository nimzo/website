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
| Addresses that no longer exist | `redirects()` and `rewrites()` in `next.config.ts` | The three Astro sitemaps → `/sitemap.xml`; `/blog/nimzo-vs-idp` → the Backstage comparison that replaced it; `/og.png` and `/favicon.svg` answer with today's share image and icon. Never remove or rename a page's address without a line here |
| 404 page | `src/app/not-found.tsx` | `noindex`, links back to the blog and home |

## Structured data per page

- **Home:** Organization, WebSite, WebPage, FAQPage (the seven FAQ answers, word for word from `Faq.tsx`).
- **Blog index:** Organization, Blog (with every article), BreadcrumbList.
- **Article:** Organization, Blog, BlogPosting, BreadcrumbList, and FAQPage when the article has a `## FAQ` section.

Never add ratings, reviews, prices, offers, customer names or usage numbers to structured data: none exist, and
[product.md](product.md) forbids fabricating them. For the same reason there is no `SoftwareApplication` or
`Product` node: Google expects ratings or offers on those. Nodes point to each other by `@id`; a page includes every
node it points to.

The organisation names the company's LinkedIn page (`sameAs` in `site.ts`): other companies and a chess opening are
called Nimzo too, and the page says what ours is in the words of the first FAQ answer. Name another profile there only
when the company runs it and it describes Nimzo the same way.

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
`dateModified`, the sitemap and the feed, and the page shows it as "Updated …" in place of the first date), `author`
and `featured` (below), `tags`, `primary_keyword`, `draft`, and on
"Nimzo vs …" comparisons only, `compare` (the short label that lists the article under Compare in the nav's Resources
menu) with `compare_order` (its place in that list, lowest first).

`author` is the name of the person who signs the article. All of them have had the same one since 23 December 2026, when
the product owner asked for it: give a new article the same line, unless someone else wrote it. The person's picture is
in `PICTURES` in `src/components/blog/Author.tsx`; someone who is not there gets their initials. The file goes in
`public/authors/`: square, 256px or more, and trimmed so that the circle does not cut through a logo. Sign with
someone's name, and show their face, only when they ask for it. An article without the line is by "Nimzo team", the
company: its mark, and the organisation in the structured data.

`featured: true` puts an article first on the blog index, on the large card, and keeps it there when newer ones come
out. One article has it at a time: to feature another, move the line. (If two have it, the newer one leads. If none has
it, the newest article does.) It changes the index only: the sitemap, the feed and `llms.txt` stay in the order of the
dates.

The first of the `tags` counts most: it is the article's section for search engines, and it picks the drawing on the
card that leads the index (`DRAWINGS` in `PostCards.tsx`; a tag with no line there gets the drawing of a request). All
of them are the article's keywords, its share image names those that fit beside the site's address, and "Read next"
shows the articles that share the most of them. Write a tag exactly as the other articles do. When several articles
share as many, "Read next" takes the ones that come after this one in the list, going round, which shares the links out.
Until 29 December 2026 it took the newest, and five of the older articles were under no other one.

- Open with a complete answer to the title's question in the first paragraph; answer engines quote it.
- End with `## FAQ` and one `### Question` per entry. The page shows them under an h2 "FAQ" as the FAQ accordion
  (the landing page's), and in FAQPage data.
  Each answer starts with a sentence that answers on its own and stands alone in roughly 40 to 80 words.
  An article without that section has no accordion and no FAQPage data.
- Link to other articles with relative URLs (`/blog/slug`), never `https://nimzo.com/...` (that redirects), on words
  that say what the other article is about. Search engines find and rank an article by the links to it: when you
  publish one, also link to it from the text of one or two older articles.
- Write plain markdown links. They open in a new tab on their own when the article is rendered (see "Links" in
  [design.md](design.md)); a `#section` link to the same article scrolls in place.
- `h2` and `h3` headings get ids from their text, so `/blog/slug#section` links work; renaming a heading changes
  its id.
- Fenced code is highlighted for `hcl`, `json`, `rego`, `shell`, `yaml` and `diff`; any other language renders as
  plain text.
- **A diagram** is a line of its own, written like an image: `![Its title](figure:factory "Its caption")`. The name is
  one of `FIGURES` in `src/components/blog/ArticleFigure.tsx`, where the words in its boxes are too; a name that is not
  there stops the build. A new one is drawn there as text in boxes, not as a picture: search engines and screen readers
  read it, and it changes shape on a phone. `llms-full.txt` gets its title and its caption.
- **Numbered sources:** `[[1]]` in the text, and its address once at the end of the file, `[1]: https://…`. It comes out
  as a link, `[1]`. List the same sources under a last `## Sources`, with the title of each as the link.
- A table's first column never wraps, so a long label there takes the width of the others. Put a `<br>` where it may be
  cut (`Scanners and <br>policy checkers`); a phone ignores it and wraps the label by itself.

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

### "Infrastructure factory"

The featured article since 23 December 2026. The text and the words of its two diagrams are the product owner's, copied
that day from the owner's own document with its slips corrected, then edited in the file, by the owner and at the
owner's request: the file is the one to follow, not the document. Ask before you reword it. It has no FAQ because the
owner's text has none. What it says a factory does goes further than [product.md](product.md): see "Wider scope in the
owner's copy" there, and do not repeat it on other pages.

The code of its worked example ("What does one request look like?") was run before it was published, on 24 December
2026: three plans with Terraform 1.14.9 and the AWS provider 6.75.0 (a `region` on the resource needs version 6), and
the rule on each of them with OPA 1.19.1, which also passes `opa check --strict`. The verdict and the plan in the text
are that output, shortened. Change one line of it and you run all of it again. The versions are named only here.
The rule gives a missing region the name "an unknown region", so that it fails. Do not shorten that line to
`rc.change.after.region`: version 5 of the provider (5.100.0 was tried) puts no region in the plan, and the shorter
rule let a production database through.

Its sources were opened and compared with the text, the first nine on 23 December 2026 and the tenth the day after. Do
it again when the article is updated: reports get new figures and addresses move (the address of one source had, by
that day).

## Share images

`src/lib/og.tsx` renders the site's paper theme with the wordmark. The renderer (satori, inside `next/og`) measures
words without GPOS kerning but draws them with it, which leaves wide gaps after words such as "Terraform"; the
font loader renames the GPOS table in memory to keep spacing even. It reads files synchronously: async reads count as
uncached data under Cache Components and would stop the images from being prerendered.

## Crawlers

`robots.txt` allows every crawler, AI crawlers included, and points to the sitemap. The sitemap lists only dates
that mean something: an article's last edit, the latest of those for the blog index, and no `lastmod` on the home page
rather than a build time that changes on every deploy.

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
