---
description: "Maintain the whole site (content, platform, services) against GitHub and the live cluster"
---

Run a full maintenance pass over the site and update the content in place.

Use the `site-maintenance` skill for the shared contract, then run each domain
skill in turn: `site-content-maintainer`, `platform-maintainer`, and
`service-maintainer`.

Steps:

1. From the site repository root, run `uv run python
   .opencode/skills/site-maintenance/scripts/check.py --domain all`.
2. For each domain with findings, load that domain's skill and follow it.
   Edit the site files directly in the working tree.
3. Verify with `uv run mkdocs build --strict`.
4. Report a per-domain result: current, or the files changed and why.

Optional arguments: `--dry-run` to check without editing; a domain name to
limit the pass. Edit only files in this site repository. Do not create
branches, commit, push, or open pull requests unless the user explicitly asks.
