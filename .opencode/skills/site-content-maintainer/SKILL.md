---
name: site-content-maintainer
description: Maintain and update the showcase portfolio content — catalogue drift, links and assets, factual freshness, roadmap and project status, image staleness, and consistency — by comparing the site against the GitHub organizations. Use when the user says "maintain content", "update the site content", "refresh the showcase", "check the project cards", or runs /maintain-content.
allowed-tools: Bash(uv:*), Bash(gh:*)
license: Apache-2.0
compatibility: Requires gh and uv with PyYAML. No cluster access needed.
metadata:
  author: datahub-local
  version: "1.0"
---

# Content maintainer

Keep the portfolio content true to the repositories. See `site-maintenance` for
the shared contract; this skill is the content domain only.

## Steps

1. Run the content checks from the site root:

   ```bash
   S=.opencode/skills/site-maintenance/scripts
   uv run python $S/check.py --domain content
   ```

2. For each finding, decide from the JSON whether it is real drift or
   deliberate. The finding carries its `source`; use `gather.py --domain content`
   when you need the wider fact bundle. Do not add a repository the scope
   excludes (forks, private, other orgs, or listed under `repositories.exclude`).

3. Make the smallest edit that fixes it:
   - `broken-link`: fix or remove the reference.
   - `repo-not-catalogued`: add the project end to end, or record why it is
     excluded in the repository map. For a real project:
     1. Add a case study at `docs/projects/<slug>.md` with the project meta
        pills, hero image, system flow, Problem, Approach, Technologies,
        Outcome, and Further reading sections.
     2. Add its card to `docs/projects/index.md` under the matching group, with
        a valid Material icon shortcode and cover image.
     3. Add the page to the `Projects` navigation in `mkdocs.yml`, update
        `extra.platform.projects`, and add a row to `docs/repositories.md` when
        the repository is new.
     4. Onboard the cover and hero through the `showcase-image-generator` skill
        (stored prompts plus generated assets); do not regenerate existing
        assets.
     5. Update `docs/index.md` and `extra.platform.featured_projects` only if
        the project is featured on the landing page.
   - `repo-archived`: mark the card archived.
   - `repo-renamed`: update the reference to the resolved repository name.
   - `repo-removed`: remove the reference or replace it with the surviving repo.
   - `duplicated-narrative`: keep one source and link to it.
   - `nav-target-missing`: point the navigation entry at an existing page or
     remove it.
   - `project-card-missing`: add the project's card to `docs/projects/index.md`
     under the matching group.
   - `project-nav-missing`: add the project page to the `Projects` navigation
     in `mkdocs.yml`.
   - `unknown-icon`: replace the shortcode with an icon that exists in the
     installed Material icon set, or remove it.
   - `stale-figure`: replace the count with the verified value from the site
     tree or source; delete the claim when no source supports it.
   - `status-stale`: verify the project status against the linked repositories
     and update it, or record why the status still holds. Check the Overview's
     "What's next" list in the same pass using the gathered releases and recent
     activity; do not guess a roadmap item.
   - `off-brand-color`: replace the colour with a brand token from
     `docs/stylesheets/tokens.css`, in both light and dark schemes where it
     applies.
   - `missing-image`: a catalogued project has no cover or hero in the site or
     the image catalog; add its catalog entry and assets through the
     `showcase-image-generator` skill. Never regenerate an existing project's
     image.
   - `image-manifest-missing` / `image-manifest-invalid`: report the broken
     image record; do not treat the pass as clean. Restore or regenerate only
     the named missing evidence.
   - `image-maybe-stale`: only if the image no longer represents the project;
     regenerate that named slug through the `showcase-image-generator` skill.
     Never regenerate routinely.
   - Freshness: replace an unsupported figure with the verified value, or remove
     it. Never guess.

4. Verify and leave the changes in the working tree:

   ```bash
   uv run mkdocs build --strict
   ```

   Do not create a branch, commit, push, or open a pull request unless the user
   explicitly asks.

## Rules

- Personal data never appears on a page or in a summary: describe method, schema,
  and aggregate outcomes only.
- A no-op run changes nothing and reports the domain as current.
- Never edit `datahub-local-*` repositories from here.
- Image generation is paid and opt-in. Onboard imagery only for a card that was
  just added, or regenerate a named slug that no longer represents its project.
  Never regenerate as part of a routine sweep.
- The image manifest lives at
  `.opencode/skills/showcase-image-generator/config/manifest.yaml` with one
  `images` entry per `<slug>/<surface>`.
