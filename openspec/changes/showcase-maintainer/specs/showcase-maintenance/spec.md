# Spec Delta

## Purpose

Keep the whole showcase site — its portfolio content and its platform facts —
true to the underlying repositories and the running cluster by regularly
comparing them and applying corrections directly in the working tree, without a
human having to remember to sweep every page.

## ADDED Requirements

### Requirement: Domain-scoped maintenance passes

The maintainer SHALL expose separately runnable maintenance passes per domain —
content, platform, and services — and SHALL also expose a combined pass that runs
all domains. Running one domain SHALL NOT require running the others.

#### Scenario: A single domain is maintained

- **WHEN** the maintainer is invoked for one domain
- **THEN** it checks and edits corrections for that domain only
- **AND** it does not touch content owned by another domain

#### Scenario: The whole site is maintained

- **WHEN** the maintainer is invoked for all domains
- **THEN** each domain is checked and its corrections are applied in the working tree

### Requirement: Recurring maintenance run

A maintenance pass SHALL inspect the pages in its domain and the sources behind
them. When it finds corrections, it SHALL apply them directly in the working tree for
that domain. When it finds nothing, it SHALL report the domain as current and
SHALL change nothing.

#### Scenario: A domain has drifted

- **WHEN** a pass finds one or more corrections in its domain
- **THEN** it edits the site files directly with those corrections and summarizes
  what changed and why

#### Scenario: A domain is current

- **WHEN** a pass finds no corrections
- **THEN** it reports that the domain needs no changes
- **AND** no site file is changed

### Requirement: Evidence before judgement

Before applying any correction, the maintainer SHALL gather the relevant facts
deterministically from their sources. It SHALL NOT rely on values recalled from a
model or copied from prose.

#### Scenario: A fact is checked

- **WHEN** the maintainer evaluates a claim, version, count, node, or link on a
  site page
- **THEN** the value it compares against is fetched during the run from GitHub,
  the site tree, the config-of-record, or the live cluster as appropriate to the
  domain

### Requirement: Record-versus-cluster cross-check

For platform and service facts, the maintainer SHALL compare the
config-of-record against the live cluster. A disagreement between the two SHALL
be reported as a finding rather than silently resolved in favour of either side.

#### Scenario: The record and the cluster disagree

- **WHEN** a value in the config-of-record differs from the value observed in the
  live cluster
- **THEN** the pass summary reports the mismatch, naming both values and their
  sources
- **AND** the site is corrected to match the live cluster unless doing so would
  contradict another verified source

#### Scenario: The record cannot be read

- **WHEN** the config-of-record is unavailable
- **THEN** the pass states which facts could not be cross-checked rather than
  assuming they match

### Requirement: Repository drift detection

The content maintainer SHALL detect repositories that are new, renamed, archived,
or removed relative to the showcase catalogue, and SHALL edit the corresponding project cards in place.

#### Scenario: A new repository appears

- **WHEN** a repository relevant to the showcase exists but has no project card
- **THEN** the edit adds the project page, catalogue card, navigation entry, and
  imagery, or records why it was deliberately excluded

#### Scenario: A repository is archived

- **WHEN** a catalogued repository is archived or deleted
- **THEN** the edit marks or retires its card

### Requirement: Link and asset health

The maintainer SHALL check source links, documentation links, and image
references on site pages for dead targets and SHALL apply corrections in the
working tree.

#### Scenario: A reference is broken

- **WHEN** a link or image reference on a site page no longer resolves
- **THEN** the edit corrects it or removes the reference, and names the broken
  target in the summary

### Requirement: Content factual freshness

The maintainer SHALL detect content statements that have drifted from their
sources — including counts, statuses, and proof points — and SHALL apply
corrections in place, omitting any figure it cannot verify.

#### Scenario: A stated figure has changed

- **WHEN** a number or status on a site page no longer matches its source
- **THEN** the edit updates it to the verified value, or removes it when no source
  supports it

### Requirement: Platform facts maintenance

The platform maintainer SHALL keep the architecture and hardware pages true to
the cluster, covering nodes, hardware classes, roles, and namespace topology.

#### Scenario: The cluster changed

- **WHEN** a node is added, removed, renamed, or re-imaged, or a namespace or its
  contents change
- **THEN** the edit updates the affected node table, hardware list, topology
  diagram, or namespace table

#### Scenario: Hardware details drift

- **WHEN** a claimed hardware attribute (CPU, cores, memory, GPU, OS) no longer
  matches the cluster or the config-of-record
- **THEN** the edit corrects it, or reports the record-versus-cluster mismatch
  when the two sources disagree

### Requirement: Service and version maintenance

The service maintainer SHALL keep the service pages true to the deployed stack,
covering which services exist and their versions, including chart versions.

#### Scenario: A service version changed

- **WHEN** a deployed service or chart version differs from the version the site
  states, or from the config-of-record
- **THEN** the edit updates the stated version, or reports the mismatch when the
  record and the cluster disagree

#### Scenario: A service was added or removed

- **WHEN** a service is deployed that the site does not mention, or the site
  mentions a service that is no longer deployed
- **THEN** the edit adds or removes the corresponding entry

### Requirement: Roadmap and status upkeep

The maintainer SHALL review the Overview's forward-looking section and catalogued
project statuses against recent repository activity, and SHALL apply updates in
place when they no longer reflect reality.

#### Scenario: Work has moved on

- **WHEN** recent releases, merged work, or specs indicate a project's status has
  changed
- **THEN** the edit updates the affected status or forward-looking entry

### Requirement: Image refresh and onboarding

The content maintainer SHALL detect when a project's subject has changed enough
that its showcase image no longer represents it, and SHALL regenerate that named
image using the showcase image-generation path. When the catalogue gains a
project that has no cover or hero, it SHALL add that project's imagery through
the same path.

#### Scenario: A project changed meaningfully

- **WHEN** a project's scope or identity changes so its existing image is
  misleading
- **THEN** the edit regenerates the image through the documented generation path
  and updates the asset

#### Scenario: A new project has no image

- **WHEN** a catalogued project has no cover or hero
- **THEN** the edit adds the project's catalog entry and its generated imagery
  through the same path
- **AND** no existing project's image is regenerated

### Requirement: Consistency checks

The maintainer SHALL check the site for internal consistency — brand and style,
duplicated content across sections, and navigation integrity — and SHALL apply
corrections in the working tree.

#### Scenario: Content is duplicated

- **WHEN** the same narrative appears on more than one page
- **THEN** the edit replaces the duplicate with a link to the single source

### Requirement: In-place working-tree delivery

The maintainer SHALL apply its corrections directly to the working tree of this
site repository. It SHALL leave the changes uncommitted and SHALL NOT create a
branch, commit, push, or open a pull request unless the user explicitly asks. The
maintainer SHALL edit only this site repository and SHALL NOT modify the
repositories that hold the config-of-record.

#### Scenario: Changes are applied

- **WHEN** the maintainer has corrections to make
- **THEN** the affected site files are edited directly in the working tree
- **AND** the change is verified with `mkdocs build --strict`
- **AND** the files remain uncommitted for the owner to review
- **AND** no repository other than the site is written to

### Requirement: Verifiable and non-personal content

All content edits SHALL be verifiable against a source, and SHALL NOT include
real personal data such as shopping or banking rows. The maintainer SHALL NOT
invent figures, links, nodes, services, or projects to fill a gap.

#### Scenario: A gap cannot be filled

- **WHEN** the maintainer cannot verify a value or find a source
- **THEN** it leaves the content unchanged or removes the unsupported claim, and
  records the gap in the pass summary rather than guessing

### Requirement: Scheduler-agnostic execution

Each domain pass SHALL be runnable both on demand and by an external scheduler
without changes to its definition, so a scheduler (for example a Sympozium
persona) can drive any domain later without redesign.

#### Scenario: Run by a scheduler

- **WHEN** a domain pass is invoked non-interactively by a scheduler
- **THEN** it completes the same pass and applies the same edits or report as a
  manual run
