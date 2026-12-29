---
title: "Nimzo vs Checkov: the report and the decision"
accent: "the decision"
slug: "nimzo-vs-checkov"
description: "Checkov scans infrastructure code against 1,000+ built-in policies and reports. Nimzo decides whether a change ships under your own rules, and drafts the fix."
date: 2026-12-09
updated: 2026-12-10
author: "Chafik Belhaoues"
tags: ["Security", "Terraform"]
primary_keyword: "nimzo vs checkov"
compare: "Nimzo vs Checkov"
compare_order: 3
draft: false
---

Checkov and Nimzo answer different questions. Checkov is an open source scanner: it compares your infrastructure code with a library of more than a thousand built-in security and compliance policies and reports what fails. Nimzo deterministically decides whether a Terraform or OpenTofu change ships under your own rules, and hands back the fix when it does not.

A scanner gives you the report. Nimzo gives you the decision.

## What Checkov is

[Checkov](https://github.com/bridgecrewio/checkov) is, in its README's words, "a static code analysis tool for infrastructure as code (IaC) and also a software composition analysis (SCA) tool for images and open source packages". It is open source under the Apache 2.0 license and maintained by the Prisma Cloud team at Palo Alto Networks.

What it brings:

- **A large library.** The README lists "Over 1000 built-in policies" that "cover security and compliance best practices for AWS, Azure and Google Cloud". Its [docs](https://www.checkov.io/1.Welcome/What%20is%20Checkov.html) add compliance checks for standards such as the CIS benchmarks.
- **Wide coverage.** Terraform, Terraform plans, OpenTofu, CloudFormation, Kubernetes, Helm, Dockerfiles and CI workflow files, plus secrets detection.
- **Custom policies.** Written [in Python or YAML](https://www.checkov.io/3.Custom%20Policies/YAML%20Custom%20Policies.html).
- **Controls for noise.** [Inline suppressions](https://www.checkov.io/2.Basics/Suppressing%20and%20Skipping%20Policies.html) with a reason, skip lists, and [soft and hard fail](https://www.checkov.io/2.Basics/Hard%20and%20soft%20fail.html) to choose which failures break the build.

For how it compares with KICS and Trivy, see [IaC scanning compared](/blog/iac-security-scanners-compared).

## What a Checkov run looks like

Take a two-resource file: a bucket, and an ACL that makes it public.

```hcl
resource "aws_s3_bucket" "invoice_exports" {
  bucket = "invoice-exports"
}

resource "aws_s3_bucket_acl" "invoice_exports" {
  bucket = aws_s3_bucket.invoice_exports.id
  acl    = "public-read"
}
```

```shell
checkov -d . --framework terraform --compact --quiet
```

Checkov 3.4.14 answers with eight failed checks. This is its output, trimmed to the check names:

```text
Passed checks: 5, Failed checks: 8, Skipped checks: 0

CKV_AWS_20:  "S3 Bucket has an ACL defined which allows public READ access."
CKV2_AWS_62: "Ensure S3 buckets should have event notifications enabled"
CKV2_AWS_6:  "Ensure that S3 bucket has a Public Access block"
CKV2_AWS_61: "Ensure that an S3 bucket has a lifecycle configuration"
CKV_AWS_18:  "Ensure the S3 bucket has access logging enabled"
CKV_AWS_145: "Ensure that S3 buckets are encrypted with KMS by default"
CKV_AWS_144: "Ensure that S3 bucket has cross-region replication enabled"
CKV_AWS_21:  "Ensure all data stored in the S3 bucket have versioning enabled"
```

The first finding is the one a reviewer would have stopped. Checkov catches it, and it also catches `authenticated-read`, which a hand-written rule can easily miss. The other seven are sound general advice that may or may not be your rule: not every team replicates every bucket to another region, or wants an event notification on each one. Change the ACL to `private`, and the same file still fails seven checks.

Each finding names the check, the resource and the file, and links to a guide. The process exits with code 1, so the pipeline job fails.

## What Checkov leaves to you

A scanner's job ends at the report. Three things remain yours.

**Deciding which findings block.** Before Checkov can gate a merge, someone has to choose which of its checks are your rules. That means a skip list, the `--soft-fail-on` and `--hard-fail-on` flags, or suppressions in the code:

```hcl
resource "aws_s3_bucket" "invoice_exports" {
  #checkov:skip=CKV_AWS_144:Exports are regenerated nightly, no replication needed
  bucket = "invoice-exports"
}
```

Those choices live in pipeline flags and code comments, repository by repository.

**Your own conventions.** The checks that matter most are often your own: approved modules only, allowed regions, required tags, naming. None of them is in a library, so each one is a custom policy that someone writes and maintains. A tag rule in Checkov's YAML format:

```yaml
metadata:
  id: "CKV2_ORG_1"
  name: "S3 buckets have an owner tag"
  category: "CONVENTION"
definition:
  cond_type: "attribute"
  resource_types:
    - "aws_s3_bucket"
  attribute: "tags.owner"
  operator: "exists"
```

```shell
checkov -d . --external-checks-dir policies/
```

Rules that nobody wrote down stay unchecked.

**The fix.** Open source Checkov tells the author what failed and where to read about it. It does not change the code. The author, or a platform engineer, works out the change and pushes again.

## Nimzo vs Checkov at a glance

|                     | Checkov                                                                                   | Nimzo                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| What it is          | An open source scanner for infrastructure code                                            | Cloud infrastructure factory with governance as a core component                                                        |
| Rules               | 1,000+ built-in security and compliance policies, plus your custom ones in Python or YAML | Your own: written in plain English, imported from Rego, or drafted from your repos, PR reviews or cloud providers |
| What decides        | Checkov's Python and graph-based checks                                                   | A deterministic policy engine using OPA (Open Policy Agent). Never a model                                        |
| When a change fails | A list of failed checks, each with a link to a guide                                      | The verdict, the rule it broke, and a fix                                                                         |
| What stops a merge  | Your flags: skip lists, soft fail and hard fail                                           | Your decision: Check only, Warn or Block, set per stack                                                           |
| Coverage            | Terraform, CloudFormation, Kubernetes, Helm, Dockerfiles, CI files and more               | Terraform and OpenTofu changes on GitHub                                                                          |
| Best at             | A broad security baseline you did not have to write                                       | Your team's own rules, applied the same way to every author                                                       |

## The same change, both ways

Take the public bucket again.

**With Checkov**, the pull request gets the eight findings above. The author works out which ones matter here, changes the ACL by hand and pushes. Unless someone has tuned the skip list, the job still fails on the other seven.

**With Nimzo**, your rule is the sentence "S3 buckets are not public", approved with an example that passes and one that fails. The pull request gets one verdict that names that rule, and a fix:

```diff
-  acl                = "public-read"
+  acl                = "private"
+  block_public_acls  = true
+  ignore_public_acls = true
```

[Nimzo](/) checks that fix against the same rule before the author sees it, and the check runs again on the commit. This mirrors the example on the [home page](/#how-it-works), and like every example there it is illustrative.

Nimzo checks the rules you have adopted and nothing else. If cross-region replication matters to you, it becomes one of your rules. If it does not, nobody has to suppress it.

## When Checkov alone is enough

If your setup already clears most changes without a person reading them, you may not need Nimzo. That is usually the case when:

- the findings that block are already tuned, and authors fix them without asking the platform team
- your conventions are already written as custom policies, and someone keeps them current
- what you need is a security baseline across many kinds of infrastructure code, owned by a security team

Nimzo fits the other case: the checks that hold up reviews are your own conventions, a failed check still ends with a platform engineer explaining the fix, and developers and AI agents open more changes than anyone can read.

For the other comparisons, read [Nimzo vs Backstage](/blog/nimzo-vs-backstage) and [Nimzo vs OPA](/blog/nimzo-vs-opa).

## FAQ

### Does Nimzo replace Checkov?

No. Keep Checkov. It is a scanner with a large library of security and compliance checks across many kinds of infrastructure code, and Nimzo is not a scanner. Nimzo adds the part after the check: it decides whether a Terraform or OpenTofu change ships under your own rules, and hands back a fix that names the rule.

### Is Nimzo a security scanner?

No. Nimzo is not for security teams looking for a scanner. It checks every Terraform or OpenTofu pull request against the rules your team has written, imported or approved, and gives a verdict and a fix. For a broad library of prebuilt security checks, use a scanner such as Checkov alongside it.

### Can Nimzo import my Checkov custom policies?

No. Nimzo imports Rego, and Checkov's custom policies are written in Python or YAML. You can keep running those policies in Checkov, or write the same convention as a Nimzo rule in plain English and approve it with an example that passes and one that fails.

### Does Checkov fix what it finds?

No. Open source Checkov reports each failed check with the resource, the file and a link to a guide, and leaves the change to the author. Nimzo hands back a fix that names the rule, ready to commit, and checks that fix against the same rules before you see it.

### Can Checkov and Nimzo run on the same pull request?

Yes. They do not conflict. Checkov runs as a step in your pipeline and reports on its library of checks. Nimzo runs as a check on the pull request and decides on your rules. Your Terraform, your pipeline and your other tools stay as they are.
