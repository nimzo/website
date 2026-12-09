---
title: "Nimzo vs Backstage: the portal and the pull request check"
slug: "nimzo-vs-backstage"
description: "Backstage gives developers a catalog, templates and docs. Nimzo checks every Terraform pull request against your rules. What each one covers, and how they fit."
date: 2026-12-09
author: "Nimzo team"
tags: ["Platform engineering", "Terraform"]
primary_keyword: "nimzo vs backstage"
compare: "Nimzo vs Backstage"
compare_order: 1
draft: false
---

Backstage and Nimzo do different jobs, and they work together. Backstage is an open source framework for building a developer portal: a catalog of your software, templates that start new projects the standard way, and documentation in one place. Nimzo checks every Terraform or OpenTofu pull request against your rules, whether it started from a Backstage template, an engineer or an AI agent, and hands back the fix when it fails. Backstage covers how something starts. Nimzo covers every change after that.

## What Backstage is

[Backstage](https://backstage.io/docs/overview/what-is-backstage) describes itself as "an open source framework for building developer portals". It was created at Spotify and is now a CNCF Incubation project. Out of the box it has three core features:

- **Software Catalog.** In the words of [its docs](https://backstage.io/docs/features/software-catalog/), "a centralized system that keeps track of ownership and metadata for all the software in your ecosystem", built from metadata YAML files stored with the code.
- **Software Templates.** According to [their docs](https://backstage.io/docs/features/software-templates/), templates "load skeletons of code, template in some variables, and then publish the template to some locations like GitHub or GitLab".
- **TechDocs.** A [docs-like-code solution](https://backstage.io/docs/features/techdocs/): engineers write Markdown next to their code, and Backstage turns it into a documentation site.

A plugin system adds the rest.

Backstage is a framework, not a hosted product. You [create your own Backstage app](https://backstage.io/docs/getting-started/), and that app is, in the [architecture docs](https://backstage.io/docs/overview/architecture-overview)' words, "customized and maintained by app developers, typically a productivity team within an organization". You also [deploy it yourself](https://backstage.io/docs/deployment/), "in the same way you deploy other software at your organization".

## Nimzo vs Backstage at a glance

|  | Backstage | Nimzo |
| --- | --- | --- |
| What it is | An open source framework for building a developer portal | A check on every Terraform and OpenTofu pull request, with your rules and the fix |
| Question it answers | Where is our software, who owns it, and how do I start something the standard way? | May this change ship, and if not, what is the fix? |
| How it keeps standards | By construction: a template produces the approved starting point | By checking: every change is evaluated against your rules |
| What it covers | What is in the catalog and what is created from templates | Every Terraform or OpenTofu pull request, whatever produced it |
| After creation | Later edits are ordinary pull requests | Later edits get the same check |
| What you adopt | Your own Backstage app, built, deployed and maintained by your team | A check on pull requests. Nothing to migrate |
| Where developers meet it | In the portal | On the pull request they already opened |
| Also gives you | A catalog, ownership, documentation, plugins | None of that |

## Where a template stops

A template applies a rule once, when something is created. That leaves four gaps.

**Requests that do not fit a template.** Templates clear the requests they were written for. Everything else goes back to a person for review, which is the queue the portal was meant to remove.

**Day two.** A template loads a skeleton, fills in the variables and publishes the result. After that, the repository changes through ordinary pull requests, and nothing in the template checks them. A bucket created private from a template can be made public by a later change.

**Changes that never touch Backstage.** Engineers still write Terraform by hand, and coding agents such as Copilot, Claude Code and Cursor now write it too. None of that passes through a template.

**The rule behind the template.** A template encodes a decision, such as "storage is private". Backstage holds the template, not the rule, so nothing applies that rule to code that came from anywhere else.

## What Nimzo does instead

[Nimzo](/) does not scaffold anything. It checks what arrives:

- **Every pull request, whoever wrote it.** A change from a developer, from a template or from an agent gets the same check and the same answer. A deterministic policy engine decides, not a model.
- **Your rules, in your words.** Write a rule in a sentence, bring your Rego, or let Nimzo draft rules from what your repos already do. You approve each one with an example that passes and one that fails.
- **The fix, not only the finding.** A change that breaks a rule gets a fix that names the rule, ready to commit. Nimzo checks that fix against the same rules first.
- **A rollout you control.** Enforcement is Check only, Warn or Block, set per stack. Connecting a repo audits the code you already have, by stack and by policy.

There is no portal to adopt. Developers and agents keep working where they already work, and the verdict arrives on the pull request.

## What Nimzo does not do

Nimzo is not a developer portal, and it does not try to be one:

- No software catalog, no ownership map, no documentation site.
- No templates or scaffolding to start a new service.
- Nothing outside Terraform and OpenTofu. Backstage spans every kind of software you register in it.

If your problem is that developers cannot find a service's owner, its docs or the standard way to start something, that is a portal problem, and Backstage is built for it.

## Using both

The two stack without overlapping:

1. A developer starts from a Backstage template. Its [GitHub actions](https://backstage.io/docs/features/software-templates/builtin-actions) either create a repository (`publish:github`) or open a pull request (`publish:github:pull-request`).
2. Nimzo checks a pull request from a template like any other change, and audits a repository's existing code when you connect it.
3. Later edits, hand-written changes and agent-written changes arrive as pull requests too, and get the same check.

The template says how to start. The rule says what must stay true.

Which one comes first depends on where your queue is. Backstage is something your team builds and runs. If your platform team is a handful of people and the pressing problem is that every infrastructure change waits for one of them to read it, a check on pull requests is the smaller thing to adopt. And if your setup already clears most changes without a person reading them, you may not need Nimzo at all.

Nimzo has a wait list. You can [join it here](/#join).

For the other comparisons, read [Nimzo vs OPA](/blog/nimzo-vs-opa) and [Nimzo vs Checkov](/blog/nimzo-vs-checkov). For the conventions a template usually encodes, see [Terraform best practices](/blog/terraform-best-practices).

## FAQ

### Is Nimzo a developer portal like Backstage?

No. Nimzo is an infrastructure factory with governance for platform teams: it checks every Terraform or OpenTofu pull request against your rules and hands back the fix. It has no software catalog, no templates and no documentation site. Backstage gives developers a standard way to find and start things. Nimzo checks what gets changed, whoever or whatever changes it.

### Does Nimzo replace Backstage?

No. They do different jobs, and you can run both. Backstage is where developers find services, owners, templates and documentation. Nimzo is a check on pull requests that decides whether a Terraform or OpenTofu change may ship. A change that starts from a Backstage template is checked like any other change.

### Can Nimzo check Terraform created by a Backstage template?

Yes. A template's output reaches your repository like any other code, and Nimzo checks every Terraform or OpenTofu pull request the same way, whoever or whatever wrote it. If the template creates a new repository instead of a pull request, connecting that repository to Nimzo audits the code already in it, by stack and by policy.

### If developers only use Backstage templates, do we need Nimzo?

Maybe not. If every change really goes through a template and nothing is edited afterwards, there is little left to check. In practice, repositories keep changing after they are created, and hand-written and agent-written changes arrive as ordinary pull requests. If your setup already clears most changes without a person reading them, you may not need Nimzo.
