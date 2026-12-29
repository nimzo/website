import { ITEMS as FAQ_ITEMS } from "@/components/sections/Faq";
import { figuresInWords, formatDate, getPosts } from "@/lib/posts";
import { ORG_DESCRIPTION, SITE_URL, abs } from "@/lib/site";

/**
 * The plain-text summary that /llms.txt and /llms-full.txt give AI answer engines. Every fact here comes from
 * docs/agents/product.md and must stay true to it: claim only what is built, never a metric, customer or price.
 */
const SUMMARY = `# Nimzo

> ${ORG_DESCRIPTION}

Nimzo checks every Terraform or OpenTofu pull request against the company's rules, whoever or whatever wrote it: an engineer, GitHub Copilot, Claude Code, Cursor or an in-house agent. Compliant changes ship on their own, fixable changes come back fixed, and the platform team stops reviewing every change.

- A deterministic policy engine (Open Policy Agent) decides whether a change ships, not a model. The same change always gets the same verdict.
- A model is used only to turn a plain-English request into code, to draft rules and to draft fixes. The code it writes is checked like any other change. A person approves every rule, with a passing and a failing example.
- Rules are written in plain English, imported from existing Rego, or drafted by Nimzo from what the repositories already do.
- A change that breaks a rule gets a committable fix that names the rule. Nimzo checks its own fix against the same rules before offering it.
- Enforcement is set per stack: Check only, Warn or Block. Connecting a repository audits the existing code against the policies, by stack and by policy.
- Access: read access to Git repositories, write access only to commit a fix to a pull request, and optional read-only cloud access. If you let it deploy, it needs the permissions your CI/CD has today, no more.
- Nothing to migrate: Terraform, OpenTofu, CI/CD and tools such as Spacelift, Scalr or HCP Terraform stay in place. Nimzo imports Rego, so Checkov, Conftest, OPA and Azure Policy can stay too.
- Not for teams that are not on infrastructure as code yet, or for security teams looking for a scanner.
- Nimzo works with Terraform and OpenTofu on GitHub. It has a waitlist: ${SITE_URL}/#join
- Built by the team behind Brainboard (https://www.brainboard.co/).`;

export function llmsTxt() {
  const posts = getPosts();
  return `${SUMMARY}

## Pages

- [Home](${abs("/")}): what Nimzo is, how a pull request goes through it, and answers to common questions
- [Blog](${abs("/blog")}): practical guides on Terraform and policy as code

## Articles

${posts.map((p) => `- [${p.title}](${abs(`/blog/${p.slug}`)}): ${p.description}`).join("\n")}

## Optional

- [Full text of the home page answers and every article](${abs("/llms-full.txt")})
- [RSS feed](${abs("/blog/rss.xml")})
`;
}

export function llmsFullTxt() {
  const posts = getPosts();
  const faq = FAQ_ITEMS.map((f) => `### ${f.q}\n\n${f.a.join("\n\n")}`).join("\n\n");
  const articles = posts
    .map((p) => `# ${p.title}\n\nURL: ${abs(`/blog/${p.slug}`)}\nPublished: ${formatDate(p.date)}\n\n${figuresInWords(p.body.trim())}`)
    .join("\n\n---\n\n");
  return `${SUMMARY}

## Questions about Nimzo

${faq}

---

${articles}
`;
}
