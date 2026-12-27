# Semantic layer for agents

A catalogued, versioned SQL surface over the lakehouse, so dashboards and AI
agents query the same governed definitions instead of raw object storage.

<p class="project-meta" markdown="span">
  <span class="meta-pill meta-pill--area">Data &amp; Analytics</span>
  <span class="meta-pill meta-pill--status">Running</span>
  <a class="meta-pill meta-pill--github" href="https://github.com/datahub-local/datahub-local-ai">:fontawesome-brands-github: datahub-local-ai</a>
</p>

<figure markdown="span">
  ![Many light beams converging through a brass lens onto one illuminated plane](../assets/img/showcase/data-analytics/semantic-layer-hero.webp){ width="1024" }
</figure>

<div class="system-flow" role="img" aria-label="System flow: S3 and Kafka sources, then dbt marts, then Polaris, then Trino, then Superset + agents.">
  <p class="system-flow__label">System flow</p>
  <ol class="system-flow__list">
    <li class="system-flow__node"><span class="system-flow__index">01</span><span class="system-flow__name">S3 + Kafka sources</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">02</span><span class="system-flow__name">dbt marts</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">03</span><span class="system-flow__name">Polaris</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">04</span><span class="system-flow__name">Trino</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">05</span><span class="system-flow__name">Superset + agents</span></li>
  </ol>
  <p class="system-flow__note">Data lands from S3 or Kafka, dbt defines the marts, Polaris versions the tables, and Trino serves the same SQL surface to BI and agents.</p>
</div>

## Problem

Raw source files in S3 and Kafka topics are a poor interface. Column names
drift, transformation logic is duplicated between pipelines, and anything
querying the lakehouse, whether a dashboard, a notebook, or an agent, has to
know the physical layout. AI agents make this worse: they have no tolerance for
ambiguity in a schema, and an incorrect assumption produces a confident wrong
answer.

The platform needed one stable, documented query surface that sits above
storage and below consumers.

## Approach

The semantic layer is built from existing lakehouse components rather than a new
product. Models define the meaning, a catalog tracks the state, and a query
engine serves it.

- **Sources**: data lands from **S3** or **Kafka**, while **dbt** models turn the
  raw and staging tables into Trino marts with explicit names and tests, so the
  transformation from source to metric is version-controlled.
- **Apache Polaris** catalogs the Iceberg tables and versions their state, which
  allows changes to be branched and traced rather than applied in place.
- **Trino** serves the resulting tables over SQL and federates them with
  relational sources, so a consumer joins lakehouse and database tables in one
  query.
- An **MCP Trino tool** lets agents run bounded SQL against the same surface,
  closing the loop through the [Agent API gateway](agent-api-gateway.md).

## Technologies

- **dbt** for modeled, tested transformations into Trino tables
- **Apache Polaris** and **Iceberg** for catalog and table versioning
- **Trino** for federated SQL
- **Apache Superset** for BI on the same tables
- **S3** and **Kafka** as data sources

## Outcome

Consumers now address the data by name and meaning, not by storage path. BI
dashboards and AI agents share one surface, table history is versioned through
the catalog, and a model change is a reviewed commit rather than a manual
correction. The layer is the reason the other data projects, including
[Bodega](bodega.md) and [personal finance](personal-finance.md), can expose
results without exposing their pipelines.

## Further reading

- [Data Stack](../services/data.md): the full lakehouse this layer sits on
- [Data quality & lineage](data-quality-lineage.md): how tests and versioning are applied
