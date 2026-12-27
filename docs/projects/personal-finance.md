# Personal finance datalake

A private analytics pipeline over personal documents such as bank exports,
statements, and spreadsheets, with a governed SQL surface and no source rows
published.

<p class="project-meta" markdown="span">
  <span class="meta-pill meta-pill--area">Data &amp; Analytics</span>
  <span class="meta-pill meta-pill--privacy">No personal data</span>
  <a class="meta-pill meta-pill--github" href="https://github.com/datahub-local/datahub-local-ai">:fontawesome-brands-github: datahub-local-ai</a>
</p>

<figure markdown="span">
  ![A wall of closed frosted drawers in a dark room, one lit from within](../assets/img/showcase/data-analytics/personal-finance-hero.webp){ width="1024" }
</figure>

<p class="project-meta__note">Method, schema, and aggregates only; no transactions or balances are published.</p>

<div class="system-flow" role="img" aria-label="System flow: Drive sync, then Garage S3, then dbt models, then Trino tables, then Trino + Superset.">
  <p class="system-flow__label">System flow</p>
  <ol class="system-flow__list">
    <li class="system-flow__node"><span class="system-flow__index">01</span><span class="system-flow__name">Drive sync</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">02</span><span class="system-flow__name">Garage S3</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">03</span><span class="system-flow__name">dbt models</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">04</span><span class="system-flow__name">Trino tables</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">05</span><span class="system-flow__name">Trino + Superset</span></li>
  </ol>
  <p class="system-flow__note">A Google Drive gateway lands documents in Garage S3, and dbt transforms them into Trino tables.</p>
</div>

## Problem

Personal finance data is sensitive, inconsistent, and spread across formats:
bank exports, statements, and hand-maintained spreadsheets. Existing tools
either require handing the data to a third party or lock analysis behind a
closed product. The goal was to own the pipeline end to end and keep the data
inside the cluster.

The privacy constraint shapes every decision. The pipeline must be useful for
questions about trends and categories while guaranteeing that no individual
transaction is ever published.

## Approach

The pipeline treats personal documents as another data source and applies the
same lakehouse discipline used for the platform's workloads.

- **Sources**: a gateway syncs files from personal Google Drive into Garage S3
  object storage, alongside exported statement files.
- **Transformation**: **dbt** models parse and normalize the landed files,
  standardizing dates, descriptions, amounts, categories, and accounts while
  preserving a link back to the source document.
- **Storage**: the files and resulting tables live on **Garage S3**, with
  **Iceberg** table data catalogued by **Apache Polaris** so history is retained.
- **Modelling**: **dbt** builds categories, monthly aggregates, and
  period-over-period comparisons on top of the transaction grain.
- **Access**: **Trino** and **Superset** provide SQL and dashboards over the
  Trino tables, while the raw grain stays behind the privacy boundary.

As with [Bodega](bodega.md), the published artifacts describe the method and the
schema. No transactions, balances, or account details appear on this site or in
its assets.

## Technologies

- **S3-GDrive gateway** for getting personal documents into Garage S3
- **Garage S3** for source landing and **Iceberg** table storage
- **Apache Polaris** for the table catalog
- **dbt** for ingestion normalization, modeled aggregates, and tests
- **Trino** and **Apache Superset** for the query and dashboard surface

## Outcome

Personal finance analysis now runs on the same platform as the rest of the data
estate: versioned transformations, a governed query surface, and dashboards that
answer category and trend questions. The system shows that a sensitive workload
can be analysed rigorously without the data leaving the cluster and without any
of it being published.

## Further reading

- [Data Stack](../services/data.md): the platform components used here
- [Semantic layer for agents](semantic-layer.md): how the governed surface is built
