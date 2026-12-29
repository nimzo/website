# Product truth

What Nimzo is, who the page is for, and what may and may not be claimed. Copy on the page must agree with this.
If the product changes, update this file first.

## Who the page is for

- **Primary:** the platform team lead (platform, DevOps or cloud lead) at a company that runs its infrastructure as
  code in Terraform or OpenTofu on GitHub. They own the company's infrastructure rules, review infrastructure changes
  today, and decide which governance tooling the team adopts. Their pain: developers and AI coding agents now write
  infrastructure changes faster than the platform team can review them.
- **Secondary:** application developers, and the AI agents they use (Copilot, Claude Code, Cursor, in-house agents),
  who meet Nimzo as a check on their pull requests.
- **Not for:** teams not yet on infrastructure as code, and security teams looking for a scanner.

## What it is

Nimzo is a cloud infrastructure factory with governance for platform teams. It lets developers and agents build
infrastructure within the company's standards without the platform team reviewing every change.

Success: compliant changes ship on their own, fixable changes come back fixed, and the platform team stops reviewing
every change.

The mechanism a scanner cannot claim: Nimzo decides whether a change ships and hands back the fix. A deterministic
policy engine (Open Policy Agent) decides, not a model, so the same change always gets the same verdict, whoever or
whatever wrote it. A model is used only to turn a request into code (the product owner confirmed it on 24 December
2026), to draft rules and to draft fixes. The code it writes is checked like any other change, a person approves every
rule with its passing and failing examples, and every fix is re-checked against the same rules before anyone sees it.

## How it works (the story the page tells)

1. A developer or an agent opens a pull request on a Terraform or OpenTofu stack.
2. Nimzo checks it against the company's rules: written in plain English, imported from Rego, or drafted by Nimzo
   from what the repos already do. It reads the Terraform plan, of the change and of its own fix (the product owner
   confirmed it on 24 December 2026).
3. The verdict is deterministic: same change, same rules, same verdict.
4. A change that breaks a rule gets a committable fix that names the rule; Nimzo re-checks its own fix.
5. It merges, and the customer's own pipeline applies it.

Enforcement is set per stack: Check only, Warn or Block. On day one, connecting a repo audits the existing code
against the policies, by stack and by policy.

Access: read access to Git repositories; write access only to commit a fix to a pull request; cloud access optional
and read-only. A customer who lets Nimzo deploy gives it the permissions their CI/CD has today, no more (the owner's
FAQ answer of 29 December 2026). Not settled yet: how the code of a request reaches the repository. If Nimzo opens the
pull request itself, "only to commit a fix" is out of date here, in the home FAQ and in `llms.txt`. Ask the owner.

Neighbours: Checkov, Conftest, Sentinel, OPA and Azure Policy are scanners and policy tools; Nimzo imports Rego and
keeps them. Spacelift, Scalr and HCP Terraform stay in place. Nimzo does not replace Terraform or OpenTofu. Nor CI/CD in
the current version, which takes a request as far as code that is ready to deploy; the customer's CI/CD deploys it. The
owner's FAQ answer says "Not yet" there (29 December 2026, until then "No"), and no longer names Spacelift, Scalr and
HCP Terraform: `llms.txt` still does.

Terminology: policy, rule, verdict, stack, space, bundle, waiver, Check only / Warn / Block.

## Principles

1. The verdict is deterministic. Never imply a model decides what ships.
2. Author-agnostic: a developer and an agent get the same gate and the same verdict.
3. Nothing to migrate: Terraform, CI/CD and existing tools stay as they are.
4. Show the real artifact (the pull request, the rule, the fix) rather than describe it.
5. State limits plainly; claim only what is built.

## Must not be fabricated

Customer names or logos, testimonials, case studies, usage or results metrics, certifications for Nimzo itself,
pricing. Example repositories, stacks, people and commits are illustrative; the footer line "Example data on this
page is illustrative." must stay on the homepage (it is hidden on the blog, where an article that shows example data
says so itself; the worked example in "Infrastructure factory" is the one exception, see [copy.md](copy.md)).

## The waitlist

The only call to action is "Join the waitlist". Every such button opens the waitlist form: the nav, the hero, the
closing card (at the end of the home page and of every blog page) and the card beside a blog article. So does a link to
`/#join` in an article's text. The team decided on 9 December 2026 (Notion, "Decisions taken") that it is a real form
saved to a database that can become the CRM later. It gauges interest: nobody has promised sign-ups a date, a place or a
conversation, so copy must not promise one either.

- **Asked:** eight questions, all required, in this order: name, work email, role, number of developers in the
  company, industry, IaC (the infrastructure as code tool), cloud, and how they heard about Nimzo. Name and email
  are typed. Cloud takes one or more answers (boxes to tick). The other five are lists to choose one from. The form
  does not ask for the company: the work email is what says where someone works. The choices are in
  `src/lib/waitlist.ts`, the labels in `WaitlistDialog.tsx`.
- **Recorded with each sign-up, without asking:** the button and the page it came from, the first page of the visit
  with its campaign tags, the address that led there, the IP address with the country and city it maps to, the kind
  of device, its operating system and browser, screen size, time zone and language. A visitor who does not send the
  form is only counted, and their page's speed measured, by the analytics, without a name or an IP address (see
  "Analytics" in [workflow.md](workflow.md)). Nothing is stored on their device.
- **The form does not say so.** Until 12 December 2026 a line above its button named what is kept. The product
  owner had it removed that day; what the site records did not change. Nothing on the site now tells a visitor what
  is recorded (see "Privacy policy" under the open questions). Do not put the line back, and do not record anything
  more, without asking.
- **Where it goes:** the Notion database "Nimzo website wait list". Setup, and the full list of what is recorded,
  are in [workflow.md](workflow.md).

## Open questions (do not settle them in copy on your own)

- **Waivers:** nimzo.com has marked waivers as planned, while the FAQ answers (from the Notion FAQ doc) describe
  them as working. Confirm with the product owner before adding more waiver claims. The owner's article "Infrastructure
  factory" (23 December 2026) counts waivers among what a factory defines and checks, and since 29 December the owner's
  FAQ answer says that a waiver has a time limit.
- **Privacy policy:** the waitlist form records personal data (see "The waitlist") and the site has no privacy
  policy page. Since 12 December 2026 the form does not say what is kept either (the owner removed its line), so
  nothing on the site tells a visitor that their IP address, location and device details are saved with their
  answers. Whether the site should say it, and where, is the owner's call. A policy page needs facts only the owner
  has (the company's legal name, a contact for requests, how long sign-ups are kept): do not invent them. It would
  also have to name the three analytics services.
- **Waitlist choices:** the product owner set the form's eight questions, their labels and their order on 11
  December 2026, made every one required (the company question was dropped then), and made cloud a question with
  several answers. The choices under each question are still the draft written with the form, and the choices for
  "How you heard about Nimzo" were drafted the same day without a list from the owner. The Notion decision says the
  copy owner and Lucia draft the form, and they have not reviewed the choices yet.
- **Resources:** the nav's "Resources" menu (Blog, and under Compare the "Nimzo vs …" articles) and the footer's
  "Blog" link go to `/blog`, the in-site blog (articles are markdown files in `content/blog/`, imported from the old
  `blog` branch). Compare lists three articles, in this order: Nimzo vs Backstage, Nimzo vs OPA and Nimzo vs
  Checkov; see "Comparison articles" in [seo.md](seo.md).
- **Wider scope in the owner's copy:** on 10 December 2026 the product owner edited the home FAQ and the three
  comparison articles by hand. They now say that Nimzo takes infrastructure requests from an engineer, a ticketing
  system, the IDE, Slack or Teams, or an AI agent; creates the infrastructure code from the team's templates,
  modules and conventions; imports cloud provider policies as well as Rego; drafts rules from pull request reviews
  and cloud providers as well as repos; deploys automatically when configured; and can replace a developer portal.
  On 15 December 2026 the owner rewrote the home page statement ("Why Nimzo") by hand in the same direction: every
  infrastructure request is captured, and Nimzo, "the factory", ships a change or fixes it. The same day the owner
  rewrote the hero lead the same way ("A request goes in. Running infrastructure comes out…") and wrote "IaC" where
  the hero's meta line and the first station named Terraform and OpenTofu. On 16 December 2026 the owner replaced
  the meta line with "Powered by OPA · No Rego required" (later that day it became two lines, "IaC on GitHub ·
  Nothing to migrate" and "Runs on OPA · No Rego required") and shortened the statement's last sentence to "ships it
  if safe, or fixes it if needed". On 22 December 2026 the owner asked for the hero drawing to show the same
  story: requests captured from a ticketing system, the IDE, or Slack or Teams; code generated, then scanned;
  passed code deployed to cloud providers, and failed code fixed. The drawing's chips now name those sources, and
  AWS, Azure and Google Cloud as where code is deployed (see "Hero drawing" in [copy.md](copy.md)). Later that day
  the owner asked for the drawing to highlight the deterministic policy enforcement and to show non-compliant code
  being rejected and auto-fixed: the gate's chip says "Deterministic policy check", and a rejected block is fixed
  and then read by the same gate again before it passes. That second reading is principle 1 above, drawn: the gate
  decides, the fix does not. The "Nothing to migrate." card and `llms.txt` still name the two tools, and the OPA
  comparison still says Nimzo checks Terraform and OpenTofu changes only.
  On 23 December 2026 the owner's article "Infrastructure factory" went on the blog. It says a cloud infrastructure
  factory takes its requests from a developer, an AI agent, a ticket, Slack or Teams; can import its rules from cloud
  providers and compliance frameworks (SOC 2, CIS, PCI DSS, NIST); applies them when a request is made, while code is
  generated and when infrastructure drifts; checks existing code and drafts its fixes; and deploys by itself or through
  the customer's CI/CD. It says so of factories in general and names Nimzo once, for its use of Rego and OPA. Its worked
  example stays within what is described above: it starts from a pull request, and the fix is committed to it.
  Since 24 December its conditions for trust include one on automatic fixes: a fix ships on its own only if its plan
  deletes or replaces nothing that holds data and the rule's owner allows it. Its first diagram has the code written "by
  a person, an agent or a model" before the engine checks it. The owner confirmed the same day that Nimzo's model does
  write the code of a request, and had the home FAQ, the OPA comparison and `llms.txt` corrected: until then they said
  that a model drafts rules and fixes only.
  "What it is" and "How it works" above still describe the pull request check on Terraform and OpenTofu stacks only.
  Keep the owner's wording where it is, and do not repeat these claims on other pages until this file is rewritten
  with the owner.
