# Bodega shopping analytics

Turning supermarket invoices into a structured, queryable dataset and a weekly
spend digest, described by method, schema, and aggregate outcomes only.

<p class="project-meta" markdown="span">
  <span class="meta-pill meta-pill--area">Data &amp; Analytics</span>
  <span class="meta-pill meta-pill--privacy">No personal data</span>
  <a class="meta-pill meta-pill--github" href="https://github.com/datahub-local/datahub-local-ai">:fontawesome-brands-github: datahub-local-ai</a>
</p>

<figure markdown="span">
  ![A blank receipt arcing across a dark studio into a receding grid of tiles](../assets/img/showcase/data-analytics/bodega-hero.webp){ width="1024" }
</figure>

<p class="project-meta__note">Method, schema, and aggregates only; no shopping rows are published.</p>

<div class="system-flow" role="img" aria-label="System flow: Invoices + OCR, then S3 + Kafka, then dbt models, then Trino tables, then n8n digest.">
  <p class="system-flow__label">System flow</p>
  <ol class="system-flow__list">
    <li class="system-flow__node"><span class="system-flow__index">01</span><span class="system-flow__name">Invoices + OCR</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">02</span><span class="system-flow__name">S3 + Kafka</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">03</span><span class="system-flow__name">dbt models</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">04</span><span class="system-flow__name">Trino tables</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">05</span><span class="system-flow__name">n8n digest</span></li>
  </ol>
  <p class="system-flow__note">Invoices and receipts land from S3 or Kafka, dbt builds the Trino tables, and only aggregate marts reach n8n.</p>
</div>

## Problem

Household spending lives in invoice emails and paper receipts spread across
supermarket loyalty accounts and photo libraries. Individually they say little.
Together they could answer practical questions: which categories cost the most,
which products are rising fastest, and how this month compares with the last.

The hard part is not the analysis. It is building a reliable pipeline from
unstructured, personal documents without ever publishing the underlying rows.

## Approach

The pipeline treats invoices as an ingestion problem and keeps a strict line
between raw personal data and published output.

- **Sources**: invoices are fetched from supermarket email accounts, and
  receipts photographed into Google Photos are extracted with OCR. Parsed
  invoices land in **Garage S3** or arrive on a **Kafka** topic.
- **Transformation**: **dbt** models parse and normalize line items into a
  structured schema of store, product, category, quantity, unit price, line
  total, and purchase date.
- **Storage**: the landed data and resulting tables live on **Garage S3**, with
  **Iceberg** table data catalogued by **Apache Polaris** and exposed through
  **Trino**.
- **Modelling**: **dbt** models aggregate spend by category, product, and
  store over time, and compute period-over-period changes.
- **Delivery**: **n8n** queries the marts through Trino and sends a weekly
  digest highlighting current spend, the products whose price rose most, and
  changes in shopping patterns.

Only the aggregation layer and the digest are shared. Raw invoices, receipt
images, and line-item rows stay private.

## Technologies

- **Email fetch and OCR** for capturing invoices and receipts
- **S3** and **Kafka** through **Redpanda** as data sources
- **Garage S3**, **Iceberg**, and **Apache Polaris** for storage and catalog
- **dbt** for normalization, aggregation models, and tests
- **Trino** for the query surface used by delivery
- **n8n** for the weekly digest and notifications

## Outcome

The dataset turns scattered receipts into a consistent spending history and an
automatic weekly summary: spend by category for the current month, the products
whose prices moved most, and shopping-pattern shifts against previous months.
What this page reports is the method and the shape of the output, never the
household's rows.

## Further reading

- [Data Stack](../services/data.md): ingestion, storage, and transformation components
- [Semantic layer for agents](semantic-layer.md): the governed surface the digest reads
