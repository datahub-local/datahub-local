---
name: site-maintenance
description: Shared foundation and umbrella for maintaining the DataHub.local showcase site. Use when the user asks to maintain, refresh, or audit the whole site, or to keep the portfolio content, platform facts (nodes, hardware, topology), and service versions true to GitHub and the live cluster. Also use when the user says "maintain site", "maintain the showcase", or runs /maintain-site.
allowed-tools: Bash(uv:*), Bash(gh:*), Bash(kubectl:*), Bash(helm:*)
license: Apache-2.0
compatibility: Requires gh, kubectl, helm, and uv with PyYAML (from the project's mkdocs dependencies).
metadata:
  author: datahub-local
  version: "1.0"
---

# Site maintenance

Keep the whole site true to its sources. This skill is the **umbrella**: it owns
the shared scripts and the contract, and delegates each domain to its own skill.

## The rule

**Code gathers; the model writes.** Every fact compared against the site must
come from `scripts/gather.py` or `scripts/check.py` output — never from memory,
never from prose on another page. If the scripts did not fetch it, it is not
evidence.

## Domains

| Domain   | Skill                      | Evidence                                             |
| -------- | -------------------------- | ---------------------------------------------------- |
| content  | `site-content-maintainer`  | GitHub organizations + the site tree                 |
| platform | `platform-maintainer`      | `inventory.yml` and the live cluster (nodes, ns)     |
| services | `service-maintainer`       | `values/_version.yaml` and the live cluster          |

## Running a pass

Run from the site repository root. The scripts are read-only; the model edits
the site files directly in the working tree.

```bash
S=.opencode/skills/site-maintenance/scripts
uv run python $S/check.py --domain content     # findings as JSON
uv run python $S/check.py --domain platform
uv run python $S/check.py --domain services
uv run python $S/selftest.py                   # synthetic-drift tests
```

`check.py --domain all` runs every domain. `gather.py --domain <d>` prints the
raw fact bundle when a finding needs its source.

For each pending finding, edit the smallest page change in the working tree
that makes the site match the verified value, then verify:

```bash
uv run mkdocs build --strict
```

Leave the changes in the working tree. Do not create a branch, commit, push, or
open a pull request unless the user explicitly asks.

## Contract

- **Cite a source** for every change: the finding's `source`, plus the value.
- **Never invent** a figure, link, node, service, or project. Leave the content
  unchanged and report the gap when a value cannot be verified.
- **Record vs cluster**: when `inventory.yml` or `_version.yaml` disagrees with
  the cluster, report the mismatch in the final summary; the site follows the
  cluster only where the two agree. Edit only this repository.
- **Privacy**: never put real personal data on a page or in a summary (shopping
  invoices, bank rows).
- **No-op is success**: a domain with no findings changes nothing and says so.
- **Non-interactive safe**: no prompts; every choice is a parameter.

## Reasoning lives in the change, not here

Why the domains are split and the record-vs-cluster rule are recorded in
`openspec/changes/showcase-maintainer/`. Do not restate them in a prompt or a
page.
