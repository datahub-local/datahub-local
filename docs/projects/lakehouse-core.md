# Lakehouse core stack

An end-to-end data lakehouse for ingestion, object storage, catalog, query,
transformation, and visualization, assembled and operated at home.

<p class="project-meta" markdown="span">
  <span class="meta-pill meta-pill--area">Data &amp; Analytics</span>
  <span class="meta-pill meta-pill--status">Running</span>
  <a class="meta-pill meta-pill--github" href="https://github.com/datahub-local/datahub-local-core">:fontawesome-brands-github: datahub-local-core</a>
  <a class="meta-pill meta-pill--github" href="https://github.com/datahub-local/datahub-local-ai">:fontawesome-brands-github: datahub-local-ai</a>
</p>

<figure markdown="span">
  ![A wide dark lake surface with a wall of translucent layered strata rising from it](../assets/img/showcase/data-analytics/lakehouse-core-hero.webp){ width="1024" }
</figure>

<div class="system-flow" role="img" aria-label="System flow: S3 and Kafka sources, then dbt models, then Polaris catalog, then Trino, then Superset.">
  <p class="system-flow__label">System flow</p>
  <ol class="system-flow__list">
    <li class="system-flow__node"><span class="system-flow__index">01</span><span class="system-flow__name">S3 + Kafka sources</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">02</span><span class="system-flow__name">dbt models</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">03</span><span class="system-flow__name">Polaris catalog</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">04</span><span class="system-flow__name">Trino</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">05</span><span class="system-flow__name">Superset</span></li>
  </ol>
  <p class="system-flow__note">Data lands from S3 or Kafka, dbt builds the tables, and Trino serves them to Superset.</p>
</div>

## Problem

A data platform is a set of capabilities that only work together: a place to
land raw data, a format that supports analytics, a catalog that knows what
tables exist, an engine that can query across sources, and a transformation
layer that turns raw tables into something trustworthy. Assembling this on cloud
infrastructure is a procurement exercise. Assembling it at home means choosing
components that fit a heterogeneous cluster and wiring them so each one is
replaceable.

The goal was a lakehouse that behaves like a managed data platform. New
pipelines can be added without redesigning storage or query, and the whole thing
stays small enough to run in a home rack.

## Approach

The stack is built in layers, each with a single responsibility and a stable
interface to the next.

- **Sources and landing**: data lands in **Garage S3** as files or arrives on
  **Redpanda** Kafka topics, ready for transformation.
- **Storage**: **Garage** provides S3-compatible object storage, and lakehouse
  table data is stored as **Iceberg** so schema and snapshots are managed rather
  than treated as files.
- **Catalog**: **Apache Polaris** tracks the lakehouse tables and their versions
  through Trino's Iceberg catalog, giving Trino a consistent view.
- **Transformation**: **dbt** models and tests build staging and mart tables in
  **Trino** from the landed S3 and Kafka data.
- **Query**: **Trino** serves the tables and federates across relational data, so
  a single SQL query can join lakehouse and PostgreSQL tables without moving
  data.
- **Serving**: **Apache Superset** provides dashboards and SQL Lab over Trino,
  and **CloudNative PostgreSQL** backs the metadata-heavy services.

## Technologies

- **Garage S3**, **Iceberg**, and **Apache Polaris** for storage and catalog
- **S3** files and **Kafka** topics through **Redpanda** as data sources
- **dbt** for transformation models and tests
- **Trino** for SQL and federated queries
- **Apache Superset**, **CloudNative PostgreSQL**, and **Valkey** for serving and backing services

## Outcome

The lakehouse is the foundation the other data projects build on. Pipelines can
land raw data from S3 or Kafka, transform it with tested, versioned dbt models
into Trino tables, and expose it to BI and to agents through the same SQL
surface, all on hardware owned outright. It is the clearest expression of the
site's claim: an enterprise data platform is a set of practices, not a vendor.

## Further reading

- [Data Stack](../services/data.md): the full component descriptions
- [Semantic layer for agents](semantic-layer.md): the governed surface on top
- [Data quality & lineage](data-quality-lineage.md): how trust is enforced
