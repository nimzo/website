# Workflow

## A change, start to finish

1. Read [AGENTS.md](../../AGENTS.md) and the doc for the area you touch.
2. Find the design: the Figma frame for that section (see [design.md](design.md)) and, for words, the Notion copy
   review (see [copy.md](copy.md)).
3. Make the smallest change that does the whole job. Reuse what exists: a page, a section or a component is built the
   way the [nimzo-ui skill](../../.claude/skills/nimzo-ui/SKILL.md) says.
4. Verify:
   - `npm run check` (lint and production build, which type-checks).
   - `npm run check:design` (after the build): text sizes, colours and side margins of the home page, one accent per
     heading, headings in order, controls with a name and room to tap, nothing hidden without a script, with reduced
     motion or after the Back button, a complete `<head>`.
   - `npm run check:layout` (after the build): no sideways scroll at 14 widths, nothing cut off by the edge of the
     screen, no page errors, the waitlist form fits the screen, reduced motion too.
   - Both open one page of each kind (`PATHS` at the top of each script): add a new kind of page to both. While you work
     on one page, check it alone, on the server you have running (`check:layout` takes the same two variables):
     `ORIGIN=http://localhost:3000 PATHS=/blog npm run check:design`.
   - Look at it at 1440×900 and 390px, with reduced motion too; at 768 and 1280px when the layout changes there; on a
     tall screen (1866×1300) when something moves. Scroll into the section and back out. For motion, watch it or record
     frames.
5. Update the docs in `docs/agents/` if a decision changed.
6. Commit with a plain message that says what changed and why. No AI attribution lines.

If something cannot be verified (no browser, no access to Figma or Notion), say so in your summary instead of
claiming it works.

## Deploying on Vercel

The site is a standard Next.js app. Its pages are static. It has one API route, `/api/waitlist`, and two
environment variables, both for the waitlist (see "The waitlist" below); without them the site deploys and works,
with the waitlist form off.

1. Import the repository in Vercel (or `npx vercel` from the project folder) under the Nimzo team.
2. Framework preset: Next.js. Build command `npm run build`, install command `npm install`, output handled by
   Vercel. Node.js 20 or newer.
3. Every push to the production branch deploys. Run `npm run check`, `npm run check:design` and `npm run check:layout`
   before pushing.

## Requests

Vercel counts every request its network answers for the site: pages, files, redirects, pages that do not exist, and the
short "not changed" answers too. A better server cache does not lower that number; a page that asks for less does.
On 29 December 2026 a first view of the home page went from 45 requests to the site's own address to 23, and the next
one from 27 to 4 (the analytics are 5 and 3 of them). What keeps it there:

- **Small drawings are written into the page.** An SVG imported with `?raw` comes as its text, and `svgUri()`
  (`src/lib/svg.ts`) turns it into the `src` of an `<img>`: the logo, and the mock-ups' icons, by file name, through
  `mockIcon()` (`src/components/mocks/icons.ts`). A new icon only has to be in `public/mocks/icons/`. This is for
  drawings of a few kilobytes that every visitor sees; anything larger is an image for `next/image`.
- **Links do not prefetch.** A link to a page of this site is an `ArrowLink` or a `<Link prefetch={false}>`. By default
  every card asks the server for its page as soon as it is on screen, clicked or not. The price is one round trip more
  on a click: 205 ms instead of 145 on fast 4G, 464 instead of 297 on a slow one.
- **One picture shown at two sizes asks for one width** (`sizes`), as the author's does in an article.
- **The browser keeps the icons and what is in `public/` for a day**, then checks in the background (`vercel.json`).
  A file that must change for everyone at once gets a new name.
- **An article is built once per deploy** (`cacheLife("max")` in `renderMarkdown`), not again every 15 minutes.

To count a page's requests, open the browser's Network panel and reload with "Disable cache" on, then with it off.

## Analytics

Three services, all loaded in `src/app/layout.tsx`. None of them sets a cookie.

| Service | What it tells | How it is loaded |
| --- | --- | --- |
| Plausible | visits, and the waitlist form's two events | a script in the `<head>` |
| Vercel Web Analytics | visits | a script in the `<head>`, on Vercel only |
| Vercel Speed Insights | how fast the pages load for real visitors | the `@vercel/speed-insights` package, on Vercel only |

- The two that count visits are plain scripts in the `<head>` because they must read the address before the `utm_*`
  tags are taken out of it. Speed Insights does not need that, and its package reports all articles under one route,
  `/blog/[slug]`.
- Vercel's scripts exist only on Vercel. `process.env.VERCEL` keeps them out of a build made anywhere else, where they
  would answer 404 and fail `check:layout`. They are served from the site's own address, and so is what they send, so
  the Content Security Policy in `vercel.json` needs no entry for them.
- Speed Insights was added on 22 December 2026, when the product owner asked for it. The results are on the project's
  Speed Insights page in Vercel. Each measurement carries the page, the country, the kind of device, the system, the
  browser and a device ID that Vercel changes every day; not the IP address.
- A page load sends about five of its events. Vercel's free tier (as of December 2026) shows one score and takes
  10,000 events over 30 days for the whole Vercel team; past that it stops collecting for at least 14 days, and the
  site itself is not affected. If that happens, send only a share of the events with the component's `sampleRate`.
  Speed Insights Plus, which shows each Core Web Vital, is paid: that is the owner's decision.

## The waitlist

Every "Join the waitlist" button, and any other link to `/#join`, opens a form (`src/components/waitlist/`). The
form posts to `/api/waitlist` (`src/app/api/waitlist/route.ts`), which checks the answers again, adds what the
request says about the visitor, and saves the sign-up (`src/lib/waitlist-store.ts`). Product rules for it are in
[product.md](product.md).

### Where sign-ups go

| Where the site runs | Sign-ups go to | The form |
| --- | --- | --- |
| Vercel, with both variables set | the Notion database | on |
| Vercel, without them | nowhere | off: the buttons are the plain links they were before the form existed |
| Your machine (`npm run dev`, or a build with `npm start`) | `.data/waitlist.jsonl`, one line of JSON each, not committed; or the Notion database, when both variables are in `.env.local` | on |

The variables, set in Vercel under Project > Settings > Environment Variables, then redeploy. Set them for
Production only, or every preview deployment writes to the same list:

- `WAITLIST_NOTION_TOKEN`: the API token of a Notion internal connection (what Notion used to call an internal
  integration). Create it in Notion's Developer portal (app.notion.com/developers/connections > New connection) and
  copy the token from its Configuration tab. Give it the **Insert content** capability only: the site adds rows and
  never needs to read the list, so a leaked token cannot read it either. Then give it the database: the connection's
  Content access tab, or the database's "..." menu > Add connections.
- `WAITLIST_NOTION_DATA_SOURCE`: the database's data source ID (the database's menu > Manage data sources > Copy
  data source ID).

Never put the token in a committed file; `.env*` files are ignored by git, and `.env.example` lists the names.

The database is "Nimzo website wait list" in the Brainboard Notion workspace, under Nimzo > Design partners list
(https://app.notion.com/p/433063b2a65f814da292eae992938129). It holds personal data, and everyone who can open that
page can read it: keep the page shared with the people who work the list, not with the whole workspace. Its columns are
filled by name (`columns()` in `waitlist-store.ts`). If a column is renamed, removed or retyped in Notion, sign-ups are still saved, as rows with
only a name, and the server log says which column Notion refused: fix the name on one side. Columns the site does
not fill (a status, notes, an owner) can be added freely. Each row's page holds the full record as JSON.

### What is recorded

From the form, all required: name, work email, role, number of developers, industry, infrastructure as code tool,
one or more clouds, and how they heard about Nimzo. In the database these are the columns Name, Email, Role,
Developers, Industry, Infrastructure as code, Cloud provider (a multi-select) and How you heard about Nimzo: the
first eight columns of the "All sign-ups" view, in the form's order. Four are not named like the form's labels
(Work email, Developers in your company, IaC, Cloud); each one's description in Notion gives the label. The database
has no other answer columns. Company and Cloud, from the form's first version (it asked for the company and for one
cloud), were deleted on 21 December 2026, when no row had a value in either.

A question that changes type gets a new column, not a retyped one (Cloud provider was added beside Cloud, and Cloud
was deleted ten days later). The site that is live keeps writing the old shape until the new one is deployed, and
Notion refuses a value of the wrong type, so retyping a column in place breaks one side or the other. Add the
column, deploy, then delete the old one.

Added by the site, without asking. The form does not mention them: its line about what is kept was removed on 12
December 2026 (see "The waitlist" in [product.md](product.md)).

- the button that opened the form, the page it was sent from, the first page of the visit with its query string
  (the `utm_source`, `utm_medium` and `utm_campaign` tags get their own columns), the address that led to that page,
  the seconds spent on the site and in the form;
- the IP address, and the country, region and city Vercel derives from it (approximate; empty on your machine);
- the kind of device (computer, phone or tablet), operating system, browser, processor type, phone model when the
  browser gives one, screen and window size, time zone, languages, and the raw User-Agent.

The `utm_*` tags leave the address bar once Plausible and Vercel have counted the visit (`src/lib/strip-utm.ts`), so a
copied link does not carry them. The form still records them, from the address the page was requested with. After a
reload they are gone.

A browser never says whether a computer is a laptop or a desktop, nor its make. Deliberately not collected: anything
that fingerprints a browser (canvas, fonts, graphics card, memory), precise location, cookies or any identifier
stored on the device. For visitors who do not send the form there is only what the analytics record (see "Analytics"
above), which includes the form's two anonymous Plausible events, "Wait list opened" and "Wait list joined" (they
carry the button's place, never a person; add them as goals in Plausible to see them).

### Limits

- Only the site's own pages can post to the route (the `Origin` header must match), as JSON, 16 KB at most.
- A hidden field that people never see ("fax"): a script that fills it gets a normal answer and is not saved.
- Five sign-ups per IP address every ten minutes, counted per server instance. For a real flood, add a rate limit
  on `/api/waitlist` in Vercel's firewall.
- The IP address is the first one in `x-forwarded-for`, which Vercel sets itself. On another host, check that its
  proxy does the same, or a sender could write its own.
- The same email can sign up twice: the token cannot read the list, so duplicates are not detected. Sort the
  database by email to find them.
- If Notion cannot be reached or refuses, the visitor is told the details were not saved and can try again; the
  reason is in the server log without the visitor's details.
- The connection's token can expire: Notion lets it be set to expire after 7 days to 1 year, or never. Once it
  stops working Notion answers `401`, every visitor is told the details were not saved, and nothing is recorded
  until the new token is in Vercel and the site is redeployed. The date is on the connection's page in the
  Developer portal: put it in a calendar.

### Checking it

`check:layout` opens the form from the nav at every width and fails if it does not open or does not fit the screen.
It does not send it. After changing the form, send it once on your machine at 1440px and at 390px and read the new
line in `.data/waitlist.jsonl`.

After changing `waitlist-store.ts` or the database's columns, send one real sign-up to Notion and check the row. On
your machine: put the two variables in `.env.local` (git ignores it), restart `npm run dev`, send the form, and look
for the row in the database. The form thanks you wherever the sign-up went, so the row is the proof; a new line in
`.data/waitlist.jsonl` instead means the variables were not read. If Notion refuses, the form says the details were
not saved and the terminal gives Notion's reason: `401` is a wrong or expired token, `403` a connection without the
Insert content capability, `404` a connection that was not given the database or a wrong data source ID. Rows made
this way carry your machine's own address and no country or city: those come from Vercel, so check them with one
sign-up on the deployed site. Delete test rows in Notion by hand; the token cannot. While `.env.local` holds the
token, every sign-up sent on your machine lands in the real list, tests included: empty the token line when you are
done.

(To test the store's own logic, `WAITLIST_NOTION_API` points it at a stand-in server instead of api.notion.com. Never
set it in Vercel.)

## Handing the project over as a zip

Leave out `node_modules/`, `.next/`, `.vercel/` (the link to the previous Vercel project) and any `.env*` file.
Keep `.git/` if you want the history. The receiver runs `npm install`, then `npm run dev`.

```bash
zip -r nimzo-homepage.zip . -x "node_modules/*" ".next/*" ".vercel/*" "*.tsbuildinfo" ".env*" ".DS_Store"
```

## Tools that help

- `playwright-core` is a dev dependency: use it (with Google Chrome installed) to screenshot or record the page.
  `scripts/check-layout.mjs` is a working example, and `scripts/browser.mjs` starts the server and the browser. Start
  Chrome with its `launch()`: on a Mac with an Apple chip, the Intel build of Node would start Chrome as an Intel
  program too, and `check:layout` then took 9 to 28 minutes instead of one.
- Figma: the file key is `ehIJfBJlUor8ZlB5R7SpE9`. With the Figma MCP server, read a frame's design context and
  screenshot before building it.
- Notion: the copy review and FAQ pages linked in [copy.md](copy.md).
