---
title: "Infrastructure factory"
accent: "factory"
slug: "infrastructure-factory"
description: "A cloud infrastructure factory takes a request and returns running infrastructure that meets your company's rules. What it is, what it adds and its limits."
date: 2026-12-23
updated: 2026-12-24
author: "Chafik Belhaoues"
tags: ["Platform engineering", "Policy as code", "Terraform"]
primary_keyword: "infrastructure factory"
featured: true
draft: false
---

## What's going on today?

No one disputes that AI coding tools write infrastructure code changes (Terraform, OpenTofu, Ansible, Kubernetes manifests...) in seconds. But who **decides whether they should ship**? Still a human.

Today's context:
- The platform team of a few people who are responsible for the safety of the infrastructure code going to production has to adapt to the new "fast" way of building and managing infrastructure.
- The recent security issues highlighted the asymmetry between the speed of attacks and how fast companies respond, whether patching systems or applying new configurations on existing infrastructure.

When changes arrive faster than your team can read them, a machine has to apply your rules: to every change, before it ships, whether a developer or an agent wrote it. That is what an infrastructure factory does, with a governance engine at its core.

## What is a cloud infrastructure factory?

A cloud infrastructure factory is a system that takes a request (or intent) for infrastructure and returns running infrastructure that meets the company's own rules, including security, cost and compliance. The request can come from a developer, an AI agent, a ticket or even a conversation on Slack or Teams.

The factory has to have a governance engine that checks the changes against the rules and policies, fixes what is not compliant, and routes real exceptions to a person or a team. The deployment can be done by the factory itself or handed to the CI/CD you already use.

![Every change gets the same check, and every decision is recorded](figure:factory "Cloud infrastructure factory · from request to cloud, with every decision recorded")

## Is it a decision system?

Mostly, yes. Writing infrastructure code, by hand or with AI, is not the hard part anymore, but deciding whether it may ship is. A factory is where that decision gets made, tracked and audited, the same way every time.

The process of making a decision should be deterministic, and no AI should be used to take that decision. This is the only way to guarantee that the rules and policies are respected: binary checks (pass, fail) with no guessing.

AI still does part of the work, before the decision. A model can turn a message into code, draft a rule from past reviews and draft a fix. Ask it twice and you may get different code. That is fine, because the model never decides: a person approves every rule, and the engine checks every change and every fix.

The decision system:

1. **Rules, policies and waivers definition:** People can define them or they can be learned from existing infrastructure reviews, or imported from cloud providers and compliance standards such as CIS, PCI DSS and NIST.
2. **Deterministic checks:** Every rule, policy or waiver is translated into deterministic code. At Nimzo we write rules in Rego, and OPA evaluates them deterministically against any code or request.
3. **Verdict and remediation:** The decision is binary, either pass or fail.
   - If a policy is violated, the reason and the fix are provided.
   - The same change and the same rule version always give the same verdict.
4. **Human in the loop:** A human can be involved in critical cases where only a person is allowed to approve a change.

**The engine decides each change:** ship, fix and check again, or route to a named approver.

## What does one request look like?

**The request:** an AI agent opens a pull request for a new production database. The first setting is the one to watch:

```hcl
resource "aws_db_instance" "orders" {
  region            = "us-east-1"
  identifier        = "orders"
  engine            = "postgres"
  instance_class    = "db.m7g.large"
  allocated_storage = 100
  storage_encrypted = true
  tags              = { env = "production" }
  # login and backup settings left out
}
```

**The plan:** `terraform plan` says 1 to add, 0 to change, 0 to destroy. The engine reads that plan, not the agent's description of it.

**The rule:** it is the company's own, and a person approved it.

```rego
package main

# Production databases stay in the EU.
# No env tag counts as production.
deny contains msg if {
  some rc in input.resource_changes
  rc.type == "aws_db_instance"
  region := object.get(rc.change.after, "region", "an unknown region")
  not region in {"eu-west-1", "eu-central-1"}
  env := object.get(rc.change.after, ["tags", "env"], "production")
  not env in {"dev", "staging"}
  msg := sprintf("%s: production cannot run in %s", [rc.address, region])
}
```

**The verdict:** fail, with the resource and the reason.

```text
aws_db_instance.orders: production cannot run in us-east-1
```

**The fix:** one line, committed to the same pull request. The new plan goes through the same rule and passes, so nobody has to review it.

```diff
-  region            = "us-east-1"
+  region            = "eu-west-1"
```

**The record:** what you can look up later.

| On record                     | For this change                                                  |
| ----------------------------- | ---------------------------------------------------------------- |
| Who asked for what            | An AI agent, in a pull request: a production database for orders |
| Verdict, rule version and fix | Fail on version 4 of the region rule<br>Fix: `eu-west-1`<br>Pass |
| What was deployed and when    | The second plan, on 24 December 2026 at 14:07 UTC                |

**When a person decides:** now take a database that has been running for a year. The same fix gives a different plan:

```text
  # aws_db_instance.orders must be replaced
-/+ resource "aws_db_instance" "orders" {
      ~ region = "us-east-1" -> "eu-west-1" # forces replacement

Plan: 1 to add, 0 to change, 1 to destroy.
```

The region rule passes, but Terraform would destroy the database and create an empty one. A second rule [stops any plan that deletes a database](/blog/open-policy-agent-terraform), so the change goes to a named approver, who plans the move.

## Don't we have tools for this already?

Every step between a request and a running resource already has a tool that you need to maintain (or babysit) manually. In a 2025 survey of 1,100 organizations for HashiCorp, 97% used several tools to manage cloud, five on average [[1]].

![Every step keeps its own copy of the rules, or none](figure:toolchain "Toolchain · six steps, six places the rules are kept")

Each one does its job. The limit is where it stops.

| Approach                         | Examples                                                                                                           | What it does with a change                                                   | Where it stops                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Scanners and <br>policy checkers | Checkov, Conftest                                                                                                  | Reports the rules it breaks. A non-zero exit lets CI block the merge         | At the report. The author writes the fix                                          |
| Runners with <br>a policy step   | HCP Terraform, Spacelift, env0, Atlantis, Terrateam                                                        | Runs the deployment. A policy can warn, stop the run or hold it for approval | At the stacks it runs, with its own copy of the rules                                            |
| Portals and <br>vending          | Account Factory, subscription vending, Backstage templates, Crossplane compositions, HCP Terraform no-code modules | Turns a request into resources from an approved template                     | At the template's edge |
| Provider policy                  | AWS service control policies, Azure Policy                                                                         | Refuses the request at the cloud API                                         | At its own cloud, once the apply is already running                                 |

Each covers one stretch of the road: a runner governs what goes through that runner, a portal what fits its templates. And each has its own rule set, so the same standard is written several times or not at all.

A factory does nothing that was impossible before: the parts exist, and the novelty is **putting them together under one set of rules for the whole road, from intent to running infrastructure**.

## Who consumes the infrastructure?

Today, a request comes from one of four places.

- **A developer** who needs a queue or a database for a feature and would prefer not to learn the network layout.
- **An AI agent** that writes the change as one step in a larger task and opens the PR itself.
- **A ticket,** or another system: a drift report, a scheduled job.
- **A conversation** on Slack or Teams.

The platform team still reviews what all four produce.

None of the four wants Terraform or OpenTofu for its own sake. They want the resource, soon, and a reason if the answer is no. None of them can be expected to know every rule, least of all the ones nobody wrote down.

So a factory has to take the request where it starts, check every change against the same rules and explain a refusal by naming the rule it broke.

## Do we need governance?

Let's review how we are creating and managing infrastructure today and ask what is still unsolved:

- Writing the code: a model does it in seconds.
- Running the plan and the apply: CI/CD, or a runner.
- Finding known bad patterns: a scanner such as Checkov.
- Hosting: the provider.

Each is a product you can buy or an open source project you can install.

What you cannot install is your own rules, **written once and applied at every step**: when the request is made, while the code is generated and when the infrastructure drifts.

Which regions production data may live in. Which instance sizes a dev environment may use. Who may open a port, and who signs off when someone needs to. Some of that is written in Rego. More of it sits in a wiki, a review comment or the head of the engineer who has been there longest.

The Cloud Security Alliance surveyed 515 IT and security professionals in 2026, in a study paid for by AlgoSec. Of those, 9% had fully integrated security policy management into how they build and deploy, and 61% relied on manual or reactive approaches [[2]]. Liquibase surveyed 426 people from its community the same year. Of those, 7.7% reported fully automated governance of database changes using policy as code [[3]]. In a Harris Poll for GitLab, 80% of 1,528 developers and technology buyers said their organization adopted AI tools faster than the policies to govern them [[4]]. None of the three asks about infrastructure code itself.

That is the work a factory is built around. Get the rules out of heads and documents. Put them in a form a machine can apply, each with an example that passes and one that fails. Keep them current as threats and requirements change. The rest is plumbing between tools that already work.

## After all, we have a platform team

A platform team exists to hold the standard, so that others do not have to. In practice it holds it by reading PRs. That worked while changes arrived at the speed people type.

A factory keeps the reason platform teams exist and changes how the job is done. The team writes the standard down once, as rules. The factory applies it to every change. The team reviews what is new.

## A proactive defense system? What are the limitations?

Security teams have tools that find problems. The harder part is fixing them before attackers use them or ideally preventing them in the first place.

Rapid7 measured an average of 3 days between a high-severity vulnerability becoming public and its exploitation in the third quarter of 2026 [[5]]. Verizon's 2026 breach report found exploitation of vulnerabilities to be the most common way in, at about 31% of breaches. It put the median time to fully patch at 43 days, up from 32 [[6]]. Google Cloud found misconfiguration behind 21% of the incidents it analyzed for the second half of 2025, down from 29.4% [[7]]. All three are vendor numbers. They describe the same gap: days to attack, weeks to fix.

A fix to the application takes the time it takes. The infrastructure around it can often move first. Take a server-side request forgery bug in a service on EC2. Version 2 of the instance metadata service puts a session token in front of instance credentials, which blocks most requests of that kind [[8]]. Requiring it is one setting per instance [[9]], once nothing on it still uses version 1. AWS can make it the default for new instances, but not for the ones already running [[10]].

A factory lets you put that setting in place before anyone attacks. You write the defense once, as a rule: EC2 instances require version 2. The rule then works in two directions.

- **On what comes next.** A change that would create an exposed instance is fixed or stopped before it reaches the cloud, whoever or whatever wrote it.
- **On what already runs.** The factory checks your existing infrastructure against the rule and drafts a fix for each instance that breaks it. People decide only on the ones with no safe fix.

The rule stays after the alert is over. A later change, a copied module or an agent working from old examples cannot bring the same weakness back through the factory.

You still need security tools and people to tell you which rule to write. The factory makes that knowledge the default for every change after it.

It has limits. A factory fixes what a rule can express, it does not patch your application, and a fix shipped to every stack at once can break every stack at once, so observe, warn, then block still applies, in hours instead of weeks.

**Important note:** A change made by hand is found after it is live, not before. So in production, give write access only to the role that deploys. People get read access, plus a break-glass role for incidents. After an incident, a person decides whether the change goes into the code or is undone.

## What does a factory need to be trusted?

A platform lead will not hand over the merge on a promise. These are the conditions that are baked into the factory to earn trust:

- **The same verdict every time:** Same change, same rule version, same answer, whoever or whatever wrote it. That rules out a model as the judge.
- **A reason with every refusal:** The rule, its version and the resource it failed on. A block nobody can explain gets bypassed.
- **Pass/fail examples on approval:** A rule drafted from past PRs can turn an old habit into law, and a deterministic engine will enforce it faithfully. Each rule needs an example that passes and one that fails.
- **Observe before block:** Rules applied to old code fail in bulk on day one. Observe first, then warn, then block, one stack at a time.
- **An owner for every rule and every waiver:** If getting a waiver is easier than fixing the problem, people will ask for waivers instead of fixes. Who approves a waiver is your team's decision; no tool makes it for you.
- **A limit on automatic fixes:** A fix can pass its rule and still destroy a database, as in the example above. So a fix ships on its own only if its plan deletes or replaces nothing that holds data, and if the rule's owner allows it. Every other fix waits for a person.
- **Numbers that prove the value:** We would track first-pass yield (changes that clear with no fix and no person), rework rate, human-touch rate by reason, escape rate and overturned verdicts.
- **Rules you can take with you:** If the rules live in a vendor's format, so does your standard. Ask what language they are stored in and whether they run without the vendor.

## Who is it not for?

An infrastructure factory is not for you if:
- Your team can comfortably read every infrastructure PR it gets. Review is cheaper than rules.
- Most of your changes already clear a runner's policy step without a person. You have a factory under another name.
- Most of your work is one-off: migrations, new architectures, incident repair.
- Nobody can say who owns a rule or who approves a waiver.

## Sources

1. HashiCorp, "[2025 Cloud Complexity Report][1]", survey of 1,100 organizations by Vanson Bourne, 2025.
2. Cloud Security Alliance, "[The State of Hybrid and Multi-Cloud Security Policy Management][2]", commissioned by AlgoSec, 18 August 2026.
3. Liquibase, "[2026 State of Database Change Governance Report][3]", March 2026.
4. GitLab, "[AI Accountability Report][4]", survey by The Harris Poll, 23 June 2026.
5. Rapid7, "[Q3 2026 Threat Update: Attackers Are Exploiting Vulnerabilities Within 3 Days][5]", 21 October 2026.
6. Verizon, "2026 Data Breach Investigations Report", as reported by [SecurityWeek][6], 19 May 2026.
7. Google Cloud, "[Cloud Threat Horizons Report H1 2026][7]", 2026.
8. Amazon Web Services, "[Add defense in depth against open firewalls, reverse proxies, and SSRF vulnerabilities with enhancements to the EC2 Instance Metadata Service][8]", AWS Security Blog, 19 November 2019.
9. Datadog documentation, "[IMDSv1 enabled][9]", Terraform rule for `aws_instance`, read December 2026.
10. Amazon Web Services documentation, "[Configure instance metadata options for new instances][10]", Amazon EC2 User Guide, read December 2026.

[1]: https://www.hashicorp.com/blog/how-do-you-overcome-cloud-complexity-find-out-in-our-2025-cloud-complexity-report
[2]: https://cloudsecurityalliance.org/press-releases/2026/08/18/legacy-operating-models-can-t-keep-pace-with-it-complexity-cloud-security-alliance-survey-finds
[3]: https://www.businesswire.com/news/home/20260311497754/en/Liquibase-2026-Report-Finds-AI-Now-Interacts-With-Production-Databases-in-96.5-of-Organizations-as-Governance-Automation-Lags
[4]: https://about.gitlab.com/press/releases/2026-06-23-gitlab-research-reveals-organizations-are-generating-ai-code-faster-than-they-can-control-it/
[5]: https://www.rapid7.com/blog/post/tr-q3-2026-threat-update-attackers-exploiting-vulnerabilities-within-3-days/
[6]: https://www.securityweek.com/verizon-dbir-2026-vulnerability-exploitation-overtakes-credential-theft-as-top-breach-vector/
[7]: https://services.google.com/fh/files/misc/cloud_threat_horizons_report_h12026.pdf
[8]: https://aws.amazon.com/blogs/security/defense-in-depth-open-firewalls-reverse-proxies-ssrf-vulnerabilities-ec2-instance-metadata-service/
[9]: https://docs.datadoghq.com/security/code_security/iac_security/iac_rules/terraform-aws-imdsv1-is-enabled/
[10]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-new-instances.html
