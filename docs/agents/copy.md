# Copy

## Where the words come from

- **Copy review (source of truth for the page's words):** Notion, "Nimzo homepage copy review" (Marketing). One
  table per section with Current, Proposed and Why columns.
  https://app.notion.com/p/brainboardco/Nimzo-homepage-copy-review-42b063b2a65f81898d11f19f6aea5877
- **FAQ questions and answers:** Notion, "Nimzo's Homepage FAQ" (Marketing). The FAQ on the page started from these
  seven Q&As word for word. Since 10 December 2026 the copy owner also edits answers on the page (`Faq.tsx`), and
  the first answer says "a cloud infrastructure factory with governance" where Notion says "infrastructure
  governance". On 29 December 2026 the owner rewrote three more: the question on CI/CD, whose answer now opens with
  "Not yet.", the access answer, in three points, and the waiver answer, which gives a waiver a time limit.
  Ask before copying either one over the other. https://app.notion.com/p/40e063b2a65f8012b586f8c50a343ed7
  On 24 December 2026 the owner had the answer on LLMs corrected: a model helps at three steps, not two. The words
  that say so ("turning a request into code", "That code is checked like any other change.") were chosen while making
  the correction, as were those in the OPA comparison and in `llms.txt`, and the owner has not read them yet.
- **Product facts:** [product.md](product.md).

When a request says "update X based on the review", read the matching section of the review and apply its
Proposed column. A "-" means keep the current text. "Maybe remove?" is a suggestion, not a decision: say what you
did with it.

## Voice

- Plain, short, factual sentences. Claims stated as mechanisms, not adjectives.
- Honest about limits ("If your setup already clears most changes without a person reading them, you may not need
  Nimzo." lives in the FAQ answer about Checkov, OPA and Azure Policy).
- Second person ("your rules", "your pipeline"). No hype words, no exclamation marks.
- FAQ answers: the first sentence is a complete answer on its own, and each answer stands alone in roughly 40 to 80
  words (answer engines lift these passages).

## The orange italic accent

Headings and the statement use one accent phrase each, set in Instrument Serif italic and orange by wrapping it in
`<em>` inside an element with the `display` class. One accent per heading, never more. When copy changes and the
new text has no obvious accent, ask which words get it rather than guessing; when you do guess, say so.

An article's title is a heading too. Its accent is the `accent` line of the article's frontmatter: the words exactly as
the title has them. A title without the line, or whose words no longer match it, has no accent, and `npm run
check:design` says so for the page it looks at.

## Where each piece of copy lives

| Section | File |
| --- | --- |
| Nav links, button | `src/components/sections/Nav.tsx` |
| Nav Resources menu ("Blog", the "Compare" label) | `src/components/sections/ResourcesMenu.tsx`; each comparison's label and place are the article's `compare` and `compare_order` frontmatter |
| The "Nimzo vs …" comparison articles | `content/blog/nimzo-vs-*.md`; rules in [seo.md](seo.md) |
| Hero headline, lead, button, meta line | `src/components/sections/Hero.tsx` |
| Hero drawing: its two labels and three chips | `src/components/sections/Hero.tsx` (the `Leader` labels, `SOURCES`, `VERDICTS`, `CLOUDS`) |
| "Works with" logos | `src/components/sections/WorksWith.tsx` |
| Statement paragraph (word-by-word reveal) | `src/components/sections/Statement.tsx` |
| How it works: heading, the five stations | `src/components/sections/FastLane.tsx` (`STATIONS`) |
| Mock-up text inside the stations | `src/components/mocks/*.tsx` |
| Bento heading and the six cards | `src/components/sections/Bento.tsx`, chips in `illos/BentoIllo.tsx` |
| FAQ | `src/components/sections/Faq.tsx` (`ITEMS`) |
| Closing card | `src/components/sections/Closing.tsx` |
| Footer | `src/components/sections/Footer.tsx` |
| Waitlist form: heading, labels, the confirmation | `src/components/waitlist/WaitlistDialog.tsx` |
| Waitlist form: the choices of each question, the messages under a field | `src/lib/waitlist.ts` |
| Waitlist form: the two messages when a sign-up cannot be saved | `src/app/api/waitlist/route.ts` (the first is also in `WaitlistDialog.tsx`) |
| Page titles and descriptions (search results, social cards) | `src/lib/site.ts`; rules in [seo.md](seo.md) |
| Blog index heading and lead | `src/app/blog/page.tsx` |
| An article, its title and the title's accent | `content/blog/*.md` |
| The words in an article's diagrams | `src/components/blog/ArticleFigure.tsx`; a diagram's title and caption are in the article |
| The card beside an article (it repeats the closing card) | `src/components/blog/ArticleCta.tsx` |
| "Read next." under an article | `src/components/blog/ReadNext.tsx` |
| 404 page | `src/app/not-found.tsx` |

## Decisions already made (do not undo without asking)

- No eyebrow above the hero headline. No eyebrow ("Open the lane") on the closing card.
- Hero has one button only ("Join the waitlist"); "See how it works" was removed.
- "How it works" has its eyebrow and heading ("From intention to production.") but no intro paragraph.
- Bento: eyebrow "What it runs on", heading "The assembly line." with the accent on "assembly", no intro paragraph.
  The product owner wrote the heading by hand on 15 December 2026; until then it was "Everything Nimzo runs on.",
  which the Notion copy review still has.
- FAQ heading "Questions, answered."; the seven Notion Q&As; no intro line next to the heading.
- Closing card: "From request to running infrastructure." / "With your rules applied at every step." No founder line.
- Nav: How it works, Resources (a menu: Blog, then Compare with Nimzo vs Backstage, Nimzo vs OPA and Nimzo vs Checkov,
  in that order), FAQ. Footer: tagline "Cloud infrastructure factory with governance"; columns Product (How it works,
  FAQ) and Resources (Blog); "Built by the team behind Brainboard"; the illustrative-data line, on the home page
  only.
- Nimzo is "a cloud infrastructure factory with governance" wherever the site says what it is: the footer tagline,
  the home title and share image, the meta descriptions of the home page and the blog index,
  the first FAQ answer, the "What it is" rows of the Backstage and Checkov comparisons, and the "What it is" line of
  [product.md](product.md), which feeds the organisation description (structured data, `llms.txt`, the manifest).
  The copy owner settled this on 10 December 2026, after "Infrastructure governance" and "Infrastructure factory
  with governance" earlier that day. Do not change it without asking. One place is shorter, by the owner's own hand:
  since 16 December 2026 the hero lead opens with "Nimzo is an infrastructure factory." Do not shorten the phrase
  anywhere else.
- Waitlist form (written with the form on 11 December 2026; not in the Notion copy review, and not yet read by
  the copy owner): heading "Join the waitlist." with the accent on "waitlist."; no lead under it (the product owner removed
  "Tell us who you are. We'll write when we open access." on 16 December 2026; do not put it back without asking);
  confirmation "You're on the list." with the accent on "the list.", then "We'll write to (their email) when we open
  access." Both accents are a guess. It promises no date and no place: see "The waitlist" in [product.md](product.md).
- Waitlist form, the labels: the product owner dictated them on 11 December 2026, in this order and all required:
  "Name", "Work email", "Role", "Developers in your company", "Industry", "IaC", "Cloud", "How you heard about
  Nimzo". They are the owner's words: do not spell out "IaC", reword a label or reorder the questions without
  asking. (The fourth was "# of developers in your company" at first; the owner shortened it the same day.) The
  messages under an empty field follow the labels ("Choose your IaC tool."). Cloud takes several answers (the
  owner's decision, the same day), so its message is "Choose at least one cloud." and its list has no "More than
  one"; its last choice is "Other", short enough to sit beside "Google Cloud" on a phone.
- Waitlist form, no line about what is recorded: until 12 December 2026 the form said, above its button, "Nimzo
  keeps your answers with your IP address, approximate location, browser and device details, and how you reached
  this form, to manage the waitlist." The product owner had it removed. Do not put it back, or write another line
  in its place, without asking. What the site records did not change: see "The waitlist" in
  [product.md](product.md).
- Statement ("Why Nimzo"): the product owner rewrote it by hand on 15 December 2026. The words are the owner's and
  live in `Statement.tsx`; they are not repeated here because the owner edits them there. It is three sentences, each
  starting on its own line with half an em between them (the layout the owner asked for), and one accent, which the
  owner places. The Notion copy review still has the earlier statement ("Developers and agents now write
  infrastructure faster than anyone can review it. Nimzo keeps up. …"): ask before copying either one over the other.
- Hero lead and meta line, and the bodies of stations 01 to 03: the product owner rewrote them by hand on 15
  December 2026. The words are the owner's and live in `Hero.tsx` and `FastLane.tsx` (`STATIONS`). The owner
  changed the lead and the meta line again on 16 December 2026: the lead opens with "Nimzo is an infrastructure
  factory." and ends "deterministically checked against your rules and fixed where needed", and the engine moved
  to the meta line. Since later that day the meta line is two lines: "IaC on GitHub · Nothing to migrate" above
  "Runs on OPA · No Rego required". Station 01 says "An IaC stack is created",
  station 02 adds "turned into policies", and station 03 says "A deterministic policy engine decides, not a
  model." "IaC" stands where the first station named Terraform and OpenTofu:
  do not put the two names back, or reword these lines, without asking. The Notion copy review still has the
  earlier text of all of them: ask before copying either one over the other.
- Hero drawing, its labels and chips: on 22 December 2026 the product owner asked for the drawing to show the whole
  line: requests captured from a ticketing system, the IDE, or Slack or Teams; code generated and scanned; passed
  code deployed to cloud providers, and failed code fixed. Later that day the owner asked for it to "highlight the
  deterministic policy enforcement" and to "make it visible that the non compliant code is rejected and
  auto-fixed". The labels are "Code" and "Production". Three chips name the steps:
  - "Request captured" over "Ticket · IDE · Slack · Teams";
  - at the gate, the one dark chip: "Deterministic policy check" over "Rejected · Auto-fixed · Passed", in the
    order a block that breaks a rule lives them. It replaces the label "Your rules";
  - "Deployed" over "AWS · Azure · Google Cloud", the three clouds of the "Works with" row and of the waitlist
    form.

  They replace "Change", "Cleared", "PR #1287 / opened by Claude Code" and "Fix committed / cleared to merge". The
  owner named the sources and asked for the steps; "rejected" and "auto-fixed" are the owner's words ("auto-fixed"
  is also in the statement). The rest of the wording (the labels, the chips' titles, "Passed") and the choice to
  name the three clouds were made with the drawing and have not been read by the copy owner yet. One thing is not
  settled: station 03's mock-up calls the same verdict "Blocked", and the product's own word for the mode is
  "Block", so the page now has two words for a change the gate stops. Ask the owner before changing either.
- Blog index: heading "The infrastructure factory blog." with the accent on "factory", and lead "Practical guides on
  IaC, policy as code and running infrastructure safely." The words are the product owner's (23 December 2026); the
  accent stayed on the word it was on in "Practical guides on infrastructure factory.", the heading until then. The
  page's search title and description and its share image have words of their own. In the description, "running a" was
  put before "cloud infrastructure factory with governance" on 29 December 2026, because the phrase had no article;
  the owner has not read it yet.
- Blog, the accents and one heading (23 December 2026, when the blog took the home page's design): the accent of each
  article's title, and "Read next." as a heading, with the accent on "next." and the eyebrow "Blog" above it. All of
  them are a guess, and the copy owner has not read them yet. No other word of the blog or the 404 changed.
- "Infrastructure factory", the blog's featured article (23 December 2026): the product owner's own text, with only its
  slips of spelling and grammar corrected, and the owner's own two diagrams. Do not reword either without asking. These
  words were added with it and the owner has not read them yet: the accent on "factory", the description, the three
  tags, and "cleared or approved" on the first diagram's last arrow, which only a phone shows. Its card said "Featured"
  for a few hours; the owner had the word removed. Do not put it back without asking.
  On 24 December 2026 the owner had a list of line edits made in it. Since then it says "infrastructure code", not "IaC
  code" ("IaC" alone in the second diagram, whose box is too narrow for more); a small count is a word, and a measured
  figure keeps its digits ("3 days"); and a request comes from the same four places in the text as in the first
  diagram. Two phrases were chosen while making the edits and the owner has not read them yet: "A conversation on Slack
  or Teams" and "for its own sake". The section "What does one
  request look like?" was drafted for the owner, who read it and had it added the same day. The owner then took out the
  line under it that said the pull request, the database and the record were made up: any reader can see that it is an
  example. Do not put it back.
  Also that day, the introduction stopped claiming that safety "can only be guaranteed by an infrastructure factory",
  because the article itself says that the parts exist and that a good runner is a factory "under another name". Do not
  put the claim back without asking. The owner then rewrote by hand the end of the introduction, the definition (its
  heading is "What is an infrastructure factory?", without "cloud") and the line on where rules come from, which names
  "compliance frameworks such as SOC 2, CIS, PCI DSS and NIST".
  The owner also had a step added to the first diagram, "Code written" ("By a person, an agent or a model"), between the
  request and the engine, and its title changed from "Every request gets the same check" to "Every change gets the same
  check": the same request can come out as different code, and what gets the same verdict every time is the same change.
- Blog, the author: every article is signed by the same person, with their picture, as the product owner asked on 23
  December 2026. Until then they were by "Nimzo team".
- The general term "infrastructure governance" can still appear in running text where it does not name Nimzo (one
  sentence in `what-is-policy-as-code`). Leave it.
