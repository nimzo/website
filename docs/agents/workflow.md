# Workflow

## A change, start to finish

1. Read [AGENTS.md](../../AGENTS.md) and the doc for the area you touch.
2. Find the design: the Figma frame for that section (see [design.md](design.md)) and, for words, the Notion copy
   review (see [copy.md](copy.md)).
3. Make the smallest change that does the whole job. Reuse what exists.
4. Verify:
   - `npm run check` (lint and production build, which type-checks).
   - `npm run check:layout` (after the build): no sideways scroll at 14 widths, no page errors, reduced motion too.
   - Look at it: 1440×900, a tall screen (1866×1300), 390px, and reduced motion. Scroll into the section and back
     out. For motion, watch it or record frames.
5. Update the docs in `docs/agents/` if a decision changed.
6. Commit with a plain message that says what changed and why. No AI attribution lines.

If something cannot be verified (no browser, no access to Figma or Notion), say so in your summary instead of
claiming it works.

## Deploying on Vercel

The site is a standard Next.js app with no environment variables, no API routes and no database.

1. Import the repository in Vercel (or `npx vercel` from the project folder) under the Nimzo team.
2. Framework preset: Next.js. Build command `npm run build`, install command `npm install`, output handled by
   Vercel. Node.js 20 or newer.
3. Every push to the production branch deploys. Run `npm run check` and `npm run check:layout` before pushing.

## Handing the project over as a zip

Leave out `node_modules/`, `.next/`, `.vercel/` (the link to the previous Vercel project) and any `.env*` file.
Keep `.git/` if you want the history. The receiver runs `npm install`, then `npm run dev`.

```bash
zip -r nimzo-homepage.zip . -x "node_modules/*" ".next/*" ".vercel/*" "*.tsbuildinfo" ".env*" ".DS_Store"
```

## Tools that help

- `playwright-core` is a dev dependency: use it (with Google Chrome installed) to screenshot or record the page.
  `scripts/check-layout.mjs` is a working example.
- Figma: the file key is `ehIJfBJlUor8ZlB5R7SpE9`. With the Figma MCP server, read a frame's design context and
  screenshot before building it.
- Notion: the copy review and FAQ pages linked in [copy.md](copy.md).
