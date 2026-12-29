---
title: "Nimzo vs OPA: the engine and what you build around it"
accent: "what you build around it"
slug: "nimzo-vs-opa"
description: "Nimzo runs on Open Policy Agent, so it is not either/or. See what OPA does for Terraform on its own, what you still build around it, and what Nimzo adds."
date: 2026-12-09
updated: 2026-12-24
author: "Chafik Belhaoues"
tags: ["Policy as code", "Terraform"]
primary_keyword: "nimzo vs opa"
compare: "Nimzo vs OPA"
compare_order: 2
draft: false
---

Nimzo and Open Policy Agent (OPA) are not alternatives, because OPA is the policy engine inside Nimzo. OPA evaluates a rule against a Terraform/OpenTofu plan and returns a decision. Nimzo is what a platform team otherwise builds around that engine: rules written in plain English or drafted from your repos, a check on every pull request, a fix when a change fails, and enforcement you turn on stack by stack.

## Nimzo vs OPA at a glance

|                       | OPA on its own                                       | Nimzo                                                                                               |
| --------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| What it is            | An open source, general-purpose policy engine        | Governance for IaC like Terraform and OpenTofu changes, with OPA as its engine                      |
| What decides          | OPA, evaluating your Rego                            | OPA as well: a deterministic engine, never a model                                                  |
| Where rules come from | You write them in Rego                               | Plain English, your existing Rego, or drafts from your infrastructure and your repos and PR reviews |
| Who can read a rule   | People who know Rego                                 | Anyone: a sentence, with an example that passes and one that fails                                  |
| Where it runs         | Usually in a CI                                      | As a check on every pull request                                                                    |
| When a change fails   | A deny message                                       | The verdict, the rule it broke, and a fix                                                           |
| Rolling it out        | Your own convention, such as `warn` and `deny` rules | Check only, Warn or Block, set per stack with auto-deploy when configured.                          |
| Code you already have | A script you write                                   | An audit when you connect a repo, by stack and by policy.                                           |

Both columns give the same change the same answer every time. The difference is everything before and after the decision.

## What OPA is

OPA is an open source, general-purpose policy engine and a graduated CNCF project. Its [documentation](https://www.openpolicyagent.org/docs) puts the design in one sentence: "OPA decouples policy decision-making from policy enforcement." Your software sends OPA structured data, OPA evaluates it against policies written in a language called Rego, and it returns a decision.

That design is why the same engine works for Kubernetes admission control, API authorization, CI pipelines and Terraform. For Terraform, the input is the plan, exported as JSON. The [OPA Terraform docs](https://www.openpolicyagent.org/docs/terraform) name three uses: a first-pass review for developers, auto-approving routine changes to reduce the burden of peer review, and enforcing organizational rules. Our [OPA for Terraform guide](/blog/open-policy-agent-terraform) covers the setup step by step.

Other projects fill in around the engine. [Conftest](https://www.conftest.dev/) runs Rego against configuration files in CI. [Regal](https://www.openpolicyagent.org/projects/regal) is a linter and language server for Rego. The [OPA Control Plane](https://www.openpolicyagent.org/docs/ocp) builds policy bundles from Git and distributes them to OPA instances.

## What OPA leaves to you

"Decoupled from enforcement" has a consequence. OPA answers the question, and everything around the question is yours to build. For Terraform pull requests, that means:

1. **Writing the rules.** Every convention becomes Rego, and every rule needs tests.
2. **Producing the input.** A pipeline step plans each affected stack and converts the plan to JSON.
3. **Running the check.** Conftest or `opa exec` evaluates the plan and fails the job.
4. **Reporting.** Something turns the deny messages into a comment or an annotation the author will see.
5. **Deciding what blocks.** Which rules warn, which block, and on which stacks is a convention you define and keep consistent.
6. **Fixing.** OPA returns a message. The author, or a reviewer, works out the change.
7. **Keeping it current.** Rules reach into provider and module attributes, so they need updates when those change.

Here is one rule the way OPA needs it. It denies S3 bucket ACLs that let people outside your account in:

```rego
package main

# Canned ACLs that let people outside your account read or write the bucket.
open_acls := {"public-read", "public-read-write", "authenticated-read"}

deny contains msg if {
  some rc in input.resource_changes
  rc.type == "aws_s3_bucket_acl"
  rc.change.after.acl in open_acls
  msg := sprintf("%s: acl %q opens the bucket", [rc.address, rc.change.after.acl])
}
```

Its tests, one that must fail the rule and one that must pass it:

```rego
package main

acl_change(acl) := {"resource_changes": [{
  "address": "aws_s3_bucket_acl.invoices",
  "type": "aws_s3_bucket_acl",
  "change": {"actions": ["create"], "after": {"acl": acl}},
}]}

test_public_acl_is_denied if {
  count(deny) == 1 with input as acl_change("public-read")
}

test_private_acl_passes if {
  count(deny) == 0 with input as acl_change("private")
}
```

And the commands a pipeline runs for it:

```shell
opa test policy/ -v
terraform plan -input=false -out=tfplan
terraform show -json tfplan > tfplan.json
conftest test tfplan.json
```

That is one rule, and it is not finished. It misses a bucket opened by a bucket policy, a public access block that has been switched off, and the deprecated inline `acl` argument on `aws_s3_bucket`. Each of those is more Rego and more fixtures.

This is where many teams stall. In the [2025 OPA Community Survey](https://www.openpolicyagent.org/survey/2025), the adoption stories grouped under learning curve challenges include "teams have a hard time learning Rego". The people who know your conventions are rarely the people who write Rego, so many rules never become checks.

None of this is a flaw in OPA. It is an engine, and it does that job well. But until someone builds and maintains the rest, a person still reads every change.

## What Nimzo adds around the same engine

[Nimzo](/) keeps the part OPA is good at. A deterministic policy engine, Open Policy Agent, decides whether a change ships, so the same change gets the same verdict whoever or whatever wrote it. Around that decision, Nimzo supplies what the list above asks you to build:

- **Rules from what you already have.** Write a rule in a sentence, bring your Rego, or let Nimzo draft rules from what your repos already do. Each rule comes with an example that passes and one that fails, and a person approves every rule.
- **A check on every pull request.** Nimzo runs as a check on the pull request and finds your stacks as they are. No wrappers, no new folder structure, no Nimzo syntax in your Terraform.
- **The fix.** A change that breaks a rule gets a fix that names the rule, ready to commit. Nimzo checks its own fix against the same rules before you see it.
- **Enforcement per stack.** Check only, Warn or Block. Start by watching, and turn on blocking stack by stack when you are ready.
- **An audit of the code you already have.** Connect a repo and see what breaks your rules today, by stack and by policy.

A model helps at three steps only: turning a plain-English request into code, drafting a rule, and drafting a fix. It never decides, and the code it writes is checked like any other change. That split matters with Rego in particular, because the same survey reports that "generative models still struggle with the Rego syntax". So a drafted rule counts only once you have approved it with its examples, and a drafted fix only once the engine has cleared it.

## The same rule, both ways

Take the rule above: S3 buckets are not public.

**With OPA**, you write the Rego and its tests, add the plan and Conftest steps to each pipeline, and decide whether the rule is a `warn` or a `deny`. When a pull request sets `acl = "public-read"`, the job fails with your message. The author reads it, finds the line and pushes a new commit. If they switch to `authenticated-read`, which lets any AWS account read the bucket, the rule catches it only because someone thought to list that value.

**With Nimzo**, the rule is the sentence itself. You approve it with an example that passes and one that fails. The same pull request gets a verdict that names the rule, and a fix:

```diff
-  acl                = "public-read"
+  acl                = "private"
+  block_public_acls  = true
+  ignore_public_acls = true
```

Nimzo checks that fix against the same rule before the author sees it, and the check runs again on the commit. This mirrors the example on the [home page](/#how-it-works), and like every example there it is illustrative.

Both setups give the same verdict on the same change, every time. Only one of them asked you to write Rego, maintain pipeline steps and work out the fix by hand.

## What you keep

- **Your Rego.** Nimzo imports Rego, so existing policies become Nimzo rules without a rewrite.
- **OPA everywhere else.** Nimzo checks Terraform and OpenTofu changes only. Kubernetes admission control with [Gatekeeper](https://open-policy-agent.github.io/gatekeeper/website/), API authorization and every other use of OPA stay exactly as they are.
- **Your pipeline and tools.** Terraform or OpenTofu, Git, CI/CD and your state backend do not change. Neither do Spacelift, Scalr or HCP Terraform if you run them. Your Conftest step can keep running too.

## When OPA alone is enough

If your setup already clears most changes without a person reading them, you may not need Nimzo. That is usually the case when:

- someone on the team writes Rego comfortably and has the time to keep rules and tests current
- your conventions are already written as policies, not kept in a wiki, in review comments or in people's heads
- the pipeline wiring exists, and authors can act on a deny message without asking the platform team
- what you need is policy outside Terraform, such as Kubernetes admission or API authorization, which Nimzo does not cover

Nimzo fits the opposite case. Developers and AI agents open infrastructure changes faster than the platform team can read them, the rules live in heads and wikis, nobody has the time for Rego, and a failed check still ends with a platform engineer explaining the fix. It is not for teams that are not on infrastructure as code yet, or for security teams looking for a scanner.

## Trying Nimzo next to OPA

Nothing has to be switched off first. Import the Rego you have, so the rules you already wrote carry over. Add the rules nobody codified, in plain English or drafted from your repos, and approve each one with its examples. Read the audit of your existing code to see where you stand, by stack and by policy. Then start in Check only, and move a stack to Warn and to Block when you are ready.

Nimzo has a waitlist. You can [join it here](/#join).

For the wider picture, see [what is policy as code](/blog/what-is-policy-as-code). For the other comparisons, read [Nimzo vs Backstage](/blog/nimzo-vs-backstage) and [Nimzo vs Checkov](/blog/nimzo-vs-checkov).

## FAQ

### Does Nimzo replace OPA?

No. Nimzo runs on OPA: a deterministic policy engine gives every verdict. What Nimzo replaces is the work around the engine, which is writing each rule in Rego, wiring the checks into every pipeline and working out the fix by hand. OPA keeps running wherever else you use it, such as Kubernetes admission control or API authorization.

### Can Nimzo use my existing Rego policies?

Yes. Nimzo imports Rego, so existing policies become Nimzo rules without a rewrite, and Conftest or OPA can keep running in your pipeline. Rules you never codified can be written in plain English or drafted by Nimzo from what your repos already do. A person approves each one with an example that passes and one that fails.

### Do I need to know Rego to use Nimzo?

No. A rule can be written as a plain-English sentence, and it comes with an example that passes and one that fails, so anyone on the team can read what it does. Rego stays an option: if you already have policies, you import them instead of rewriting them.

### Is a Nimzo verdict as deterministic as an OPA decision?

Yes, because it is one. A deterministic policy engine, Open Policy Agent, gives the verdict, so the same change checked against the same rules gets the same answer every time. A model only turns a plain-English request into code and drafts rules and fixes. That code is checked like any other change, a person approves every rule, and every fix is checked against the same rules before you see it.

### Does Nimzo cover Kubernetes or API policies the way OPA does?

No. Nimzo checks Terraform and OpenTofu changes on pull requests. OPA is a general-purpose engine that also handles Kubernetes admission control, API authorization and other decisions. Keep OPA, Gatekeeper or Kyverno for those. The two do not overlap there, and nothing about Nimzo requires changing them.
