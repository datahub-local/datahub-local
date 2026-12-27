# Design

## Context

See `proposal.md` — Why. Current state that shapes the approach:

- opencode discovers **skills** at `.opencode/skills/<name>/SKILL.md` and
  **commands** at `.opencode/commands/<name>.md`; the existing `openspec-*`
  skills are the working example, and `.opencode/package.json` is gitignored.
- The site makes claims with two different evidence sources:
  - **content** — GitHub repositories (`datahub-local/*`, `alvsanand/*`) and the
    site tree, reachable with `gh`.
  - **platform / services** — the config-of-record and the live cluster:
    `datahub-local-bootstrap/inventory.yml` (hosts, roles, GPU flags),
    `datahub-local-core/values/_version.yaml` (container image and Helm chart
    versions), and the running cluster (`kubectl get nodes`, namespaces, deployed
    images and chart versions via `helm`).
- The pages that carry those claims: `architecture/overview.md` (node table,
  namespace table), `cluster_setup/hardware.md` (hardware components), and the
  `services/*` pages.
- `showcase-microsite` and `showcase-images` define the content structure and
  assets. `showcase-microsite` is archived and its capability now lives at
  `openspec/specs/project-showcase/spec.md`; `showcase-images` is still in
  planning and introduces the `showcase-image-generator` skill, whose script this
  change consumes.
- Precedent: the Sympozium `homelab-reviewer` ensemble runs a scheduled GitHub
  persona that may only comment. This design stays read-mostly and edits the
  site files directly in the working tree instead.
- The platform's standing rule is **"code gathers; the model writes"**.

## Goals / Non-Goals

**Goals:**

- Keep both content and platform facts true, with a separately runnable pass per
  domain and a combined run.
- Deterministic, verifiable inputs from GitHub, the record, and the cluster.
- Surface record-versus-cluster disagreements instead of hiding them.
- Safe by construction: edit this site repo only, leave changes uncommitted, and
  never create a branch, commit, push, or open a PR unless asked.
- Runnable manually now, by a scheduler later, with no definition change.

**Non-Goals:**

- Scheduling inside Sympozium (a follow-up change).
- Editing `datahub-local-bootstrap`, `datahub-local-core`, or any repository
  other than this site; drift found there is reported, not fixed.
- Committing, pushing, or opening pull requests by default; the owner decides
  whether to keep the working-tree edits as a commit.
- Inventing new site content beyond correcting what exists.
- A general-purpose GitHub or Kubernetes agent.

## Decisions

### D1 — Three domain skills plus an umbrella, sharing one gatherer

```
  .opencode/skills/site-maintenance/          umbrella + shared gatherer scripts
  .opencode/skills/site-content-maintainer/   content/portfolio checks
  .opencode/skills/platform-maintainer/       machines, hardware, topology
  .opencode/skills/service-maintainer/        services, versions, charts

  .opencode/commands/maintain-site.md         run all domains
  .opencode/commands/maintain-content.md
  .opencode/commands/maintain-platform.md
  .opencode/commands/maintain-services.md
```

Rationale: the domains have different evidence sources, different blast radii,
and different runtime requirements (cluster access for platform and services,
none for content). Separate skills keep each prompt to one job — the same reason
the Sympozium fleet splits personas — and let a domain run where its evidence
lives. Alternatives considered: one skill with subcommands (a single large
prompt and one runtime that must have both `gh` and `kubectl`) and a single
GitHub Action (cannot reason, and cannot reach the cluster safely).

### D2 — Two layers: a deterministic gatherer, then judgement

```
  gather (code)                              judge (model, via domain skill)
  -------------                              --------------------------------
  content:  gh repo list/view/release        compare facts to site pages
            link + image existence            decide drift vs. deliberate
  platform: inventory + kubectl nodes         edit the page in place
            namespaces, roles                 or report no-op
  services: _version.yaml + helm/images
  emit compact JSON facts per domain
```

A shared gatherer emits a compact fact bundle per domain; the domain skill
reasons only over that bundle and the page contents. Rationale: matches the
platform's division of labour, keeps prompts short, and makes every proposed edit
traceable to a fetched fact.

### D3 — Cross-check the record against the cluster

```
  config-of-record            live cluster
  inventory.yml        <-->   kubectl get nodes / namespaces
  values/_version.yaml <-->   helm list / deployed image tags
              \                      /
               +-- mismatch -> finding (reported)
               +-- agreement -> site corrected to the agreed value
```

The site is corrected to match the live cluster when the sources agree; when they
disagree, the mismatch is reported as a finding naming both values and their
sources. The maintainer writes only to this site repository, so record drift in
another repository is surfaced, never fixed here.

### D4 — Scope is defined by data, not by prose

The repository set and its mapping to catalogue cards are read from the
catalogue plus the two organizations, with an explicit include/exclude list for
forks, archived repositories, and deliberate omissions. Platform scope comes
from the inventory and the live node list; service scope from `_version.yaml` and
the deployed releases. The maintainer fails loudly when a catalogued repository
or a referenced service no longer exists.

### D5 — In-place edits, idempotent, one domain at a time

```
  edit directly in this checkout's working tree for the domain being run
  if there are no corrections -> change nothing; report and exit 0
  leave changes uncommitted; no branch, commit, push, or pull request
  unless the user explicitly asks for them
```

Rationale: the owner maintains the site from this checkout and wants the
corrections applied directly; the per-domain split keeps the diff easy to
review, and no-op runs leave the tree untouched.

### D6 — Image refresh stays conservative and delegated

Image refresh is part of the content domain and reuses the
`showcase-image-generator` skill and its script. It has two triggers, both
narrow: onboarding a project whose card was just added and has no cover or hero,
and regenerating one named slug whose subject changed enough to make its image
misleading. The skill's default intent is onboarding, so a maintainer pass never
refreshes the set wholesale. Generation is paid and non-deterministic, so churn
here defeats the "one family" goal; the decision is recorded in the pass
summary. The manifest the generator writes under its own `config/` is the record
of generation dates the freshness check reads.

### D7 — Facts, not guesses; privacy is a hard boundary

No invented figure, link, node, service, or project. When a value cannot be
verified it is left unchanged or the unsupported claim removed, and the gap is
recorded. Real personal data (shopping, banking) never appears on the site or in
a summary.

### D8 — Credentials from the environment, least privilege

`gh` authenticates from the environment (an authenticated identity or
`GH_TOKEN`); the cluster is read through the ambient kubeconfig. No committed
secret. The token needs repository read access on the target organizations, and
the kubeconfig needs read-only access, which the platform and service domains
require and the content domain does not.

## Risks / Trade-offs

- **The model edits an incorrect change** → Every edit cites a fetched fact and
  stays in the working tree for the owner to review as a diff.
- **A domain pass could leave partial edits** → Per-domain idempotency and quiet
  no-op runs; a combined run reports which domains were current.
- **The cluster is unreachable where a domain runs** → The platform and service
  passes fail loudly and name the unreachable source rather than reporting the
  site as correct.
- **Record-versus-cluster disagreement mis-scoped** → Reported, not fixed; the
  site follows the cluster only where sources agree.
- **Token or kubeconfig scope too broad** → Read only; cluster access is
  read-only.
- **False content drift from forks, archived, or private repos** → Explicit
  include/exclude list.
- **Site changes break the build** → The relevant skill runs `mkdocs build
  --strict` and reports a failure.
- **Later scheduler lacks interactive context** → Domain skills take no
  interactive input; orgs, paths, and dry-run are parameters.

## Migration Plan

1. Add the shared gatherer and the umbrella skill.
2. Add the content, platform, and service skills and their commands.
3. Dry-run each domain: gather facts, list proposed corrections, write nothing.
4. Run each domain for real; confirm only intended files changed and the site
   builds.
5. Rollback: restore the working-tree files; no branch or remote ref changed.

## Open Questions

- The exact include/exclude repository list once the catalogue exists.
- Whether the gatherer is shell or Python, and how it obtains cluster facts
  (`kubectl` vs. the `mcp-k8s` server used by the agents).
- The intended cadence (proposed weekly) and which domains a Sympozium schedule
  should own first.
- Whether an umbrella run should ever combine domains into a single pass.
- How to route reported record-versus-cluster drift to the owning repository
  (for example, an issue rather than only a summary).
