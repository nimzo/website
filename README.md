# Nimzo homepage

The marketing homepage for Nimzo, a cloud infrastructure factory with governance for platform teams. One page, designed
in Figma (file `ehIJfBJlUor8ZlB5R7SpE9`, option "C - Fast lane, paper", frame `52:1144`), and a blog made of the same
parts.

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, GSAP 3 (ScrollTrigger, SplitText, CustomEase,
DrawSVG) and Lenis.

## Run

```bash
npm install
npm run dev            # http://localhost:3000
npm run check          # lint + production build
npm run check:design   # after a build: one page of each kind, made of the home page's sizes, colours and parts
npm run check:layout   # after a build: no sideways scroll or cut-off content at any width, no page errors
```

The last two use Google Chrome; without it, run `npx playwright install chromium` once.

The waitlist form works on your machine with no setup: sign-ups are written to `.data/waitlist.jsonl`. On Vercel it
needs the two variables listed in `.env.example`; see "The waitlist" in
[docs/agents/workflow.md](docs/agents/workflow.md).

## Before you change anything

Read [AGENTS.md](AGENTS.md). It is the entry point for people and for coding agents (Claude Code, Codex, Cursor,
Copilot), and it links to the docs in [docs/agents/](docs/agents/): product truth, copy, design, motion,
illustrations, mock-ups, and the workflow for verifying and deploying a change. How a page, a section or a component is
built is in [.claude/skills/nimzo-ui/SKILL.md](.claude/skills/nimzo-ui/SKILL.md).
