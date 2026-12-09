---
title: "Nimzo vs CI/CD: who runs the change and who decides"
slug: "nimzo-vs-ci-cd"
description: "Nimzo does not replace CI/CD. Your pipeline still plans and applies Terraform. Nimzo decides on the pull request whether a change may ship, and drafts the fix."
date: 2026-12-09
author: "Nimzo team"
tags: ["CI/CD", "Terraform"]
primary_keyword: "terraform ci/cd"
compare: "Nimzo vs CI/CD"
compare_order: 3
draft: false
---

Nimzo does not replace CI/CD. Your pipeline keeps running `terraform plan` and `terraform apply`, whether that is GitHub Actions or a platform such as Spacelift, Scalr or HCP Terraform. Nimzo is a check on the pull request: it decides against your rules whether the change may ship, and hands back the fix when it may not. The pipeline runs the change. Nimzo decides whether it should merge.

## What CI/CD does for Terraform

A pipeline runs steps when something happens in Git. The common shape, as in HashiCorp's [GitHub Actions tutorial](https://developer.hashicorp.com/terraform/tutorials/automation/github-actions), is a plan for every commit on a pull request and an apply when the pull request merges to main. Tools such as [Atlantis](https://www.runatlantis.io/) run the same steps from pull request comments.

Around those steps, the pipeline provides two more things:

- **Credentials.** It holds the access to your cloud and your state, which is why plans and applies run there.
- **Gates.** On GitHub, [required status checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) "must pass before collaborators can merge changes into the protected branch", and [environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) can name people who must approve a job before it runs.

## What a pipeline does not know

A green pipeline means every step exited successfully. The code is formatted, it is valid Terraform, and a plan was produced. Whether that plan is acceptable is a judgment the pipeline does not have. Teams add it in one of two ways.

**A person reads the plan.** An approval step or a required review puts a platform engineer in front of every change. That works until developers and AI agents open changes faster than those few people can read them.

**Scripted checks.** Checkov, TFLint and Conftest steps fail the job when a rule is broken. See [validate vs TFLint vs policy checks](/blog/terraform-validate-vs-tflint) for where each one fits. This is a real improvement, with familiar limits: a scanner reports and the author works out the fix, your own conventions need Rego before they become checks, each repository carries its own glue, and rules that were never written down are not checked at all.

Either way, the pipeline is doing its job. It runs what you give it. The rules, the verdict and the fix have to come from somewhere else.

## Nimzo vs CI/CD at a glance

|  | CI/CD pipeline | Nimzo |
| --- | --- | --- |
| Job | Runs the steps: format, validate, plan, apply | Decides whether the change may ship, and drafts the fix |
| Knows your rules | Only the checks you script into it | Yes: written in plain English, imported from Rego, or drafted from your repos |
| When a change fails | A red job and a log | The verdict, the rule it broke, and a fix ready to commit |
| Applies the change | Yes | Your pipeline does, after the merge |
| Access it needs | Write access to your cloud and state | Read access to Git, and write access only to commit a fix. Cloud access is optional and read-only |
| Stops a merge | When a required check fails | Per stack: Check only, Warn or Block |

## How they fit together

1. A developer or an agent opens a pull request on a Terraform or OpenTofu stack.
2. Your pipeline runs its usual steps.
3. [Nimzo](/) checks the change against your rules and puts the verdict on the pull request. A deterministic policy engine decides, not a model, so the same change always gets the same verdict.
4. If the change breaks a rule, the author gets a fix that names the rule, ready to commit. Nimzo has already checked that fix against the same rules.
5. The pull request merges.
6. Your pipeline applies it, exactly as it does today.

Nothing in the pipeline has to change for this. Nimzo finds your stacks as they are: no wrappers, no new folder structure, no Nimzo syntax in your Terraform. Your scanner steps can stay.

What changes is who reads the change. A change that passes your rules no longer waits for a platform engineer to read it.

## Where the rules come from

A pipeline step can only run rules that someone has already written. Nimzo starts earlier:

- Write a rule in a sentence.
- Bring the Rego you already have. Nimzo imports it, so existing policies become rules without a rewrite.
- Let Nimzo draft rules from what your repos already do.

You approve each rule with an example that passes and one that fails. Enforcement is then set per stack: Check only to watch, Warn to flag a failure without stopping it, Block to stop the merge. Connecting a repo also audits the code you already have, by stack and by policy. A pipeline only sees the changes that pass through it.

## When your pipeline is enough

If your pipeline's own checks already clear most changes without a person reading them, you may not need Nimzo. The same is true if infrastructure changes are rare enough that reading each one costs little.

Nimzo is for the other case: a small platform team, rules that live in heads and wikis, and more pull requests from developers and agents than anyone can review. It works with Terraform and OpenTofu on GitHub, and it has a wait list you can [join here](/#join).

For the other comparisons, read [Nimzo vs OPA](/blog/nimzo-vs-opa) and [Nimzo vs an internal developer platform](/blog/nimzo-vs-idp). For reading a plan by hand, see [how to review a Terraform plan](/blog/how-to-review-terraform-plan).

## FAQ

### Does Nimzo replace GitHub Actions or our CI/CD?

No. Nimzo replaces the person reading every change, not your tools. Terraform or OpenTofu, Git, CI/CD and your state backend stay as they are, and so do Spacelift, Scalr or HCP Terraform if you run them. Nimzo runs as a check on the pull request and clears what passes to merge through your own pipeline.

### Who runs terraform apply when we use Nimzo?

Your pipeline does. Nimzo gives its verdict on the pull request. When the pull request merges, your own pipeline applies the change the way it does today, and nothing about that step changes. Nimzo never needs write access to your cloud to give a verdict.

### We already run Checkov and Conftest in CI. What does Nimzo add?

The part after the check. Keep those steps: Nimzo imports Rego, so existing policies become Nimzo rules without a rewrite. A scanner reports, and the author works out the fix. Nimzo decides whether the change ships before it merges, hands back a fix with the rule attached, and drafts the rules you never codified from your own repos.

### What access does Nimzo need compared with a pipeline?

Less. A pipeline that applies Terraform needs write access to your cloud. Nimzo needs read access to your Git repositories, and write access only to commit a fix to a pull request. Cloud access is optional and read-only, used to compare your code with what is running.

### Does Nimzo work with Spacelift, Scalr or HCP Terraform?

Yes. Those platforms stay in place. Nimzo runs as a check on the pull request, so whatever plans and applies your Terraform keeps doing it. There are no wrappers to add, no new folder structure and no Nimzo syntax in your Terraform.
