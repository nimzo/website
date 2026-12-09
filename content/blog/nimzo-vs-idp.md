---
title: "Nimzo vs an internal developer platform (IDP)"
slug: "nimzo-vs-idp"
description: "An internal developer platform paves the road with templates and a portal. Nimzo checks every Terraform change, on or off that road. How they differ and fit."
date: 2026-12-09
author: "Nimzo team"
tags: ["Platform engineering", "Terraform"]
primary_keyword: "internal developer platform"
compare: "Nimzo vs IDP"
compare_order: 2
draft: false
---

An internal developer platform (IDP) and Nimzo cover different halves of self-service. An IDP paves the road: templates, a catalog and usually a portal for the things your platform team has standardized. Nimzo checks every Terraform or OpenTofu change against your rules on the pull request, whether it came from a template, an engineer or an AI agent, and hands back the fix when it fails. The platform covers what fits a template. The check covers everything else.

## What an internal developer platform is

[internaldeveloperplatform.org](https://internaldeveloperplatform.org/what-is-an-internal-developer-platform/) defines an IDP as something "built by a platform team to build golden paths and enable developer self-service". The CNCF's [platforms white paper](https://tag-app-delivery.cncf.io/whitepapers/platforms/) describes the same idea as a collection of capabilities offered through "Web portals, project templates, and self-service APIs".

Two things share the abbreviation:

- The **platform** is the whole layer: golden paths, templates, approved modules, pipelines and the APIs behind them.
- The **portal** is one interface to it. [Backstage](https://backstage.io/docs/overview/what-is-backstage) describes itself as "an open source framework for building developer portals", with a software catalog, software templates and documentation. Port is a commercial product in the same space, and many teams run a home-grown catalog of approved modules instead.

This article uses IDP for the platform and its portal together.

## Nimzo vs an IDP at a glance

|  | Internal developer platform | Nimzo |
| --- | --- | --- |
| Question it answers | How does a developer get something standard without asking? | May this change ship, and if not, what is the fix? |
| How it governs | By construction: developers pick from approved templates and modules | By checking: every change is evaluated against your rules |
| What it covers | Requests that go through the platform | Every Terraform or OpenTofu pull request, whatever produced it |
| After the first day | Later edits are ordinary pull requests | Later edits get the same check |
| What you adopt | A platform and a portal to build, roll out and maintain | A check on pull requests. Nothing to migrate |
| Where developers meet it | In the portal, its API or its CLI | On the pull request they already opened |
| Also gives you | A service catalog, ownership, documentation | None of that |

## Where templates stop

A template applies a rule once, when something is created. That leaves four gaps.

**Requests that do not fit a template.** Templates clear the requests they were written for. Everything else goes back to a person for review, which is the queue the platform was meant to remove.

**Day two.** Backstage's [software templates](https://backstage.io/docs/features/software-templates/) "load skeletons of code, template in some variables, and then publish the template to some locations like GitHub or GitLab". After that, the repository changes through ordinary pull requests, and nothing in the template checks them. A bucket created private from a template can be made public by a later change.

**Changes that never touch the portal.** Engineers still write Terraform by hand, and coding agents such as Copilot, Claude Code and Cursor now write it too. None of that passes through a template.

**The rule behind the template.** A template encodes a decision, such as "storage is private". The portal holds the template, not the rule, so nothing applies that rule to code that came from anywhere else.

## What Nimzo does instead

[Nimzo](/) does not pave a road. It checks what arrives:

- **Every pull request, whoever wrote it.** A change from a developer, from a template or from an agent gets the same check and the same answer. A deterministic policy engine decides, not a model.
- **Your rules, in your words.** Write a rule in a sentence, bring your Rego, or let Nimzo draft rules from what your repos already do. You approve each one with an example that passes and one that fails.
- **The fix, not only the finding.** A change that breaks a rule gets a fix that names the rule, ready to commit. Nimzo checks that fix against the same rules first.
- **A rollout you control.** Enforcement is Check only, Warn or Block, set per stack. Connecting a repo audits the code you already have, by stack and by policy.

There is no portal to adopt. Developers and agents keep working where they already work, and the verdict arrives on the pull request.

## What Nimzo does not do

Nimzo is not a developer portal, and it does not try to be one:

- No service catalog, no ownership map, no documentation hub.
- No templates or scaffolding to start a new service.
- Nothing outside Terraform and OpenTofu. An IDP usually also covers application delivery, environments and the pipelines themselves.

If your problem is that developers cannot find the standard way to start something, that is a platform problem, and a portal is the right tool for it.

## Using both

The two stack without overlapping:

1. A developer starts from a template in the portal, which creates a repository or opens a pull request.
2. Nimzo checks pull requests from a template like any other change, and audits a repository's existing code when you connect it.
3. Later edits, hand-written changes and agent-written changes arrive as pull requests too, and get the same check.

The template says how to start. The rule says what must stay true.

Which one comes first depends on where your queue is. A portal is a product to build and run: Backstage is a framework, so someone builds and operates your instance. If your platform team is a handful of people and the pressing problem is that every infrastructure change waits for one of them to read it, a check on pull requests is the smaller thing to adopt. And if your setup already clears most changes without a person reading them, you may not need Nimzo at all.

Nimzo has a wait list. You can [join it here](/#join).

For the other comparisons, read [Nimzo vs OPA](/blog/nimzo-vs-opa) and [Nimzo vs CI/CD](/blog/nimzo-vs-ci-cd). For the conventions a template usually encodes, see [Terraform best practices](/blog/terraform-best-practices).

## FAQ

### Is Nimzo an internal developer platform?

No. Nimzo is an infrastructure factory with governance for platform teams: it checks every Terraform or OpenTofu pull request against your rules and hands back the fix. It has no service catalog, no templates and no portal. An internal developer platform gives developers a standard way to start. Nimzo checks what gets changed, whoever or whatever changes it.

### Does Nimzo replace Backstage or Port?

No. They do different jobs, and you can run both. A portal is where developers find templates, services and documentation. Nimzo is a check on pull requests that decides whether a Terraform or OpenTofu change may ship. A change that starts from a portal template is checked like any other change.

### If developers only use approved templates and modules, do we need Nimzo?

Maybe not. If every change really goes through a template and nothing is edited afterwards, there is little left to check. In practice, repositories keep changing after they are created, and hand-written and agent-written changes arrive as ordinary pull requests. If your setup already clears most changes without a person reading them, you may not need Nimzo.

### Can Nimzo check Terraform that an AI agent wrote outside the portal?

Yes. Nimzo checks every change the same way whoever or whatever wrote it: Copilot, Claude Code, Cursor, an in-house agent or an engineer. The change goes through the same rules and gets the same verdict and the same fix. You do not have to trust the agent. You trust the verdict, and you can trace it to the rule.
